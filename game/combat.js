// combat.js — turn engine for Blackwater Descent. One damage calculation
// (previewHit) serves the card preview, the intent label and resolution, so
// what the player reads is what lands. Order per hit: base + Strength +
// Wick bonus, then Weak x0.75 (floor), then Vulnerable x1.5 (floor), then Block.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  ED.previewHit = function previewHit(base, strength, attackerWeak, targetVuln) {
    var v = base + (strength || 0);
    if (attackerWeak > 0) v = Math.floor(v * 0.75);
    if (targetVuln > 0) v = Math.floor(v * 1.5);
    return Math.max(0, v);
  };

  function log(run, line) {
    run.combat.log.push(line);
    if (run.combat.log.length > 40) run.combat.log.shift();
  }
  function floater(run, target, text, cls) {
    run.combat.floaters.push({ target: target, text: text, cls: cls || '' });
  }
  ED.combatLog = log;

  ED.startCombat = function startCombat(run, foeIds, kind) {
    var c = {
      kind: kind, floor: run.floor, turn: 1, energy: 3, maxEnergy: 3,
      wick: ED.hasRelic(run, 'sealed-lens') ? 1 : 0,
      block: ED.hasRelic(run, 'rivet-charm') ? 5 : 0,
      strength: ED.hasRelic(run, 'coal-medal') ? 1 : 0,
      weak: 0, vuln: 0,
      powers: { emberEngine: 0, ironLining: 0, furnaceOath: 0 },
      firstSkillUsed: false, oilskinUsed: false,
      foes: foeIds.map(ED.spawnEnemy),
      drawPile: ED.shuffle(run, run.deck.slice()),
      hand: [], discard: [], exhaustPile: [],
      over: null, log: [], floaters: [], selected: -1, lastHit: null,
    };
    run.combat = c;
    run.screen = 'combat';
    var draw = 5 + (ED.hasRelic(run, 'brass-compass') ? 1 : 0);
    ED.drawCards(run, draw);
    log(run, kind === 'boss' ? 'The Hollow King rises from the black water.'
      : kind === 'elite' ? 'An elite foe blocks the shaft!' : 'Something moves in the floodwater…');
    return c;
  };

  ED.drawCards = function drawCards(run, n) {
    var c = run.combat, drawn = 0;
    while (drawn < n && c.hand.length < 8) {
      if (!c.drawPile.length) {
        if (!c.discard.length) break;
        c.drawPile = ED.shuffle(run, c.discard);
        c.discard = [];
      }
      c.hand.push(c.drawPile.pop());
      drawn++;
    }
    return drawn;
  };

  // Apply Burn with the Oilskin hook: first application each turn is +1.
  ED.applyBurn = function applyBurn(run, foe, amount) {
    if (amount <= 0 || !foe.alive) return 0;
    var total = amount;
    if (ED.hasRelic(run, 'oilskin') && !run.combat.oilskinUsed) {
      total += 1;
      run.combat.oilskinUsed = true;
    }
    foe.burn += total;
    floater(run, foe, 'BURN +' + total, 'burn');
    return total;
  };

  function hurtFoe(run, foe, amount) {
    var blocked = Math.min(foe.block, amount);
    foe.block -= blocked;
    var through = amount - blocked;
    foe.hp -= through;
    run.combat.lastHit = foe;
    floater(run, foe, blocked && !through ? 'BLOCKED' : '-' + through, through ? 'dmg' : 'blocked');
    if (foe.hp <= 0 && foe.alive) {
      foe.hp = 0; foe.alive = false;
      log(run, foe.name + ' goes under.');
      floater(run, foe, 'DOWN', 'down');
      return;
    }
    // Hollow King phase II: once, at HP <= 70, no free attack.
    var def = ED.enemyById(foe.id);
    if (def.phaseAt && foe.phase === 1 && foe.hp <= def.phaseAt) {
      foe.phase = 2;
      foe.block = 0;
      foe.intentIndex = 0;
      log(run, 'The Hollow King cracks open — PHASE II!');
      floater(run, foe, 'PHASE II', 'phase');
      if (ED.audio) ED.audio.phase();
    }
  }

  function hurtHero(run, amount) {
    var c = run.combat;
    var blocked = Math.min(c.block, amount);
    c.block -= blocked;
    var through = amount - blocked;
    run.hp -= through;
    floater(run, 'hero', blocked && !through ? 'BLOCKED' : '-' + through, through ? 'hurt' : 'blocked');
    if (run.hp <= 0) { run.hp = 0; }
    return through;
  }

  // What a card would do to one foe right now: per-hit numbers and total.
  ED.previewAttack = function previewAttack(run, entry, foe) {
    var c = run.combat, card = ED.cardById(entry.id), fx = ED.cardFx(entry);
    if (!fx.dmg) return { hits: [], total: 0 };
    var hits = fx.hits || 1;
    if (card.cost === 'X') hits = c.energy;
    var base = fx.dmg;
    if (fx.intentBonus && foe && ED.intentIsAttack(foe)) base += fx.intentBonus;
    if (fx.ramBlock) base += c.block;
    var burst = card.type === 'Attack' && c.wick >= 3;
    var per = [], total = 0;
    for (var i = 0; i < hits; i++) {
      var b = base + (burst && i === 0 ? 4 : 0);
      var v = ED.previewHit(b, c.strength, c.weak, foe ? foe.vuln : 0);
      per.push(v); total += v;
    }
    return { hits: per, total: total, burst: burst };
  };

  ED.cardPlayable = function cardPlayable(run, entry) {
    var card = ED.cardById(entry.id);
    if (card.cost === 'X') return true;
    return card.cost <= run.combat.energy;
  };

  // Play hand[handIndex] at foes[targetIndex] (target ignored for self/all).
  ED.playCard = function playCard(run, handIndex, targetIndex) {
    var c = run.combat;
    if (!c || c.over) return { ok: false, reason: 'no combat' };
    var entry = c.hand[handIndex];
    if (!entry) return { ok: false, reason: 'no card' };
    var card = ED.cardById(entry.id), fx = ED.cardFx(entry);
    if (!ED.cardPlayable(run, entry)) return { ok: false, reason: 'not enough energy' };
    var targets = [];
    if (card.target === 'enemy') {
      var t = c.foes[targetIndex];
      if (!t || !t.alive) return { ok: false, reason: 'pick a living foe' };
      targets = [t];
    } else if (card.target === 'all') {
      targets = c.foes.filter(function (f) { return f.alive; });
    }
    var primary = targets[0] || null;
    var wasBurning = primary ? primary.burn > 0 : false;

    c.hand.splice(handIndex, 1);
    c.selected = -1;
    var xValue = card.cost === 'X' ? c.energy : 0;
    c.energy -= card.cost === 'X' ? c.energy : card.cost;

    var burst = card.type === 'Attack' && c.wick >= 3;
    if (burst) { c.wick = 0; log(run, 'Wick bursts! The lantern flares.'); }
    log(run, 'You play ' + ED.cardName(entry) + (primary && card.target === 'enemy' ? ' on ' + primary.name : '') + '.');
    if (ED.audio) ED.audio.card(card.type);

    // Damage, hit by hit, so Block and phase changes land in order.
    if (fx.dmg) {
      targets.forEach(function (foe) {
        var hits = card.cost === 'X' ? xValue : (fx.hits || 1);
        var base = fx.dmg;
        if (fx.intentBonus && ED.intentIsAttack(foe)) base += fx.intentBonus;
        if (fx.ramBlock) base += c.block;
        for (var i = 0; i < hits && foe.alive; i++) {
          var b = base + (burst && foe === primary && i === 0 ? 4 : 0);
          hurtFoe(run, foe, ED.previewHit(b, c.strength, c.weak, foe.vuln));
        }
      });
      if (ED.audio) ED.audio.hit();
    }
    if (fx.burn && primary) ED.applyBurn(run, primary, fx.burn);
    if (fx.burnIfBurning && primary && wasBurning) ED.applyBurn(run, primary, fx.burnIfBurning);
    if (fx.vuln) targets.forEach(function (f) { if (f.alive) { f.vuln += fx.vuln; floater(run, f, 'VULN +' + fx.vuln, 'vuln'); } });
    if (fx.weak) targets.forEach(function (f) { if (f.alive) { f.weak += fx.weak; floater(run, f, 'WEAK +' + fx.weak, 'weak'); } });
    if (fx.block) { c.block += fx.block; floater(run, 'hero', '+' + fx.block + ' BLOCK', 'block'); }
    if (fx.draw) ED.drawCards(run, fx.draw);
    if (fx.energy) c.energy += fx.energy;
    if (fx.heal) {
      var healed = Math.min(run.maxHp - run.hp, fx.heal);
      run.hp += healed;
      floater(run, 'hero', '+' + healed + ' HP', 'heal');
    }
    if (fx.selfDmg) { run.hp -= fx.selfDmg; floater(run, 'hero', '-' + fx.selfDmg + ' HP', 'hurt'); if (run.hp < 0) run.hp = 0; }
    if (fx.strength) { c.strength += fx.strength; floater(run, 'hero', 'STR +' + fx.strength, 'str'); }
    if (fx.power) {
      c.powers[fx.power] = (c.powers[fx.power] || 0) + (fx.powerValue || 0);
      log(run, ED.cardName(entry) + ' takes hold.');
    }

    // Wick: Skills prime the lantern; a burst leaves Burn on the main target.
    if (card.type === 'Skill') {
      if (!c.firstSkillUsed && c.powers.ironLining) {
        c.block += c.powers.ironLining;
        floater(run, 'hero', '+' + c.powers.ironLining + ' BLOCK', 'block');
      }
      c.firstSkillUsed = true;
      if (c.wick < 3) c.wick += 1;
    }
    if (burst && primary && primary.alive) {
      ED.applyBurn(run, primary, 2 + (c.powers.emberEngine || 0));
    }

    if (card.type === 'Power' || card.exhaust) {
      c.exhaustPile.push(entry);
      if (card.exhaust && c.powers.furnaceOath) {
        c.block += c.powers.furnaceOath;
        floater(run, 'hero', '+' + c.powers.furnaceOath + ' BLOCK', 'block');
      }
    } else {
      c.discard.push(entry);
    }
    run.stats.cardsPlayed += 1;
    ED.checkCombatEnd(run);
    return { ok: true };
  };

  ED.checkCombatEnd = function checkCombatEnd(run) {
    var c = run.combat;
    if (!c || c.over) return;
    if (run.hp <= 0) {
      c.over = 'lost';
      ED.onRunLost(run);
    } else if (c.foes.every(function (f) { return !f.alive; })) {
      c.over = 'won';
      ED.onCombatWon(run);
    }
  };

  // Total attack damage the foes intend this turn, before your Block.
  ED.incomingDamage = function incomingDamage(run) {
    var c = run.combat, total = 0;
    c.foes.forEach(function (foe) {
      if (!foe.alive) return;
      var it = ED.enemyIntent(foe);
      if (it.kind === 'attack' || it.kind === 'drain') {
        total += ED.previewHit(it.dmg, foe.strength, foe.weak, c.vuln) * (it.hits || 1);
      }
    });
    return total;
  };

  // End the player turn: discard, foe actions, Burn ticks, status decay,
  // then a fresh player turn. Synchronous — animation is CSS on top.
  ED.endTurn = function endTurn(run) {
    var c = run.combat;
    if (!c || c.over) return { ok: false };
    c.discard = c.discard.concat(c.hand);
    c.hand = [];
    c.selected = -1;
    if (c.weak > 0) c.weak -= 1;
    if (c.vuln > 0) c.vuln -= 1;
    log(run, '— Foes act —');

    for (var i = 0; i < c.foes.length; i++) {
      var foe = c.foes[i];
      if (!foe.alive) continue;
      foe.block = 0; // a foe's Block drops before it acts
      var it = ED.enemyIntent(foe);
      if (it.kind === 'attack' || it.kind === 'drain') {
        for (var h = 0; h < (it.hits || 1); h++) {
          hurtHero(run, ED.previewHit(it.dmg, foe.strength, foe.weak, c.vuln));
          if (run.hp <= 0) break;
        }
        log(run, foe.name + ' uses ' + it.name + '.');
        if (it.kind === 'drain' && foe.alive) {
          foe.hp = Math.min(foe.maxHp, foe.hp + it.heal);
          floater(run, foe, '+' + it.heal + ' HP', 'heal');
        }
        if (ED.audio) ED.audio.hurt();
      } else if (it.kind === 'guard') {
        foe.block += it.block;
        floater(run, foe, '+' + it.block + ' BLOCK', 'block');
        log(run, foe.name + ' guards.');
      } else if (it.kind === 'hex') {
        c.weak += it.weak;
        floater(run, 'hero', 'WEAK +' + it.weak, 'weak');
        log(run, foe.name + ' hexes you: Weak ' + it.weak + '.');
      }
      if (run.hp <= 0) { ED.checkCombatEnd(run); return { ok: true }; }
      // Burn ticks after the foe's action, then decays by 1.
      if (foe.alive && foe.burn > 0) {
        foe.hp -= foe.burn;
        floater(run, foe, 'BURN -' + foe.burn, 'burn');
        log(run, foe.name + ' burns for ' + foe.burn + '.');
        foe.burn -= 1;
        if (foe.hp <= 0) { foe.hp = 0; foe.alive = false; log(run, foe.name + ' burns out.'); }
        else {
          var def = ED.enemyById(foe.id);
          if (def.phaseAt && foe.phase === 1 && foe.hp <= def.phaseAt) {
            foe.phase = 2; foe.block = 0; foe.intentIndex = -1; // advance below lands on 0
            log(run, 'The Hollow King cracks open — PHASE II!');
            floater(run, foe, 'PHASE II', 'phase');
          }
        }
      }
      if (foe.weak > 0) foe.weak -= 1;
      if (foe.vuln > 0) foe.vuln -= 1;
      foe.intentIndex += 1;
      ED.checkCombatEnd(run);
      if (c.over) return { ok: true };
    }

    c.turn += 1;
    c.block = 0; // your Block drops as your turn begins
    c.energy = c.maxEnergy;
    c.firstSkillUsed = false;
    c.oilskinUsed = false;
    ED.drawCards(run, 5);
    log(run, 'Turn ' + c.turn + '.');
    return { ok: true };
  };
})();
