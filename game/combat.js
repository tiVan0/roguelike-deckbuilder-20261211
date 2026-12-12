// combat.js — turn engine for Blackwater Descent. One damage calculation
// (calculateAttackDamage) serves the card preview, the intent label and
// resolution, so what the player reads is what lands:
//   floor((base + Strength + bonuses) x Weak 0.75 x Vulnerable 1.5),
// rounded once at the end, then Block absorbs. Burn ticks at the START
// of the burning foe's turn, through Block, then decays by 1.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  ED.calculateAttackDamage = function calculateAttackDamage(base, strength, attackerWeak, targetVuln) {
    var v = base + (strength || 0);
    if (attackerWeak > 0) v = v * 0.75;
    if (targetVuln > 0) v = v * 1.5;
    return Math.max(0, Math.floor(v));
  };
  ED.previewHit = ED.calculateAttackDamage;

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
      wick: ED.hasRelic(run, 'brass-matchbox') ? 1 : 0,
      block: ED.hasRelic(run, 'iron-thimble') ? 8 : 0,
      strength: 0, weak: 0, vuln: 0,
      powers: { oilheart: 0, rivetedCoat: 0, brightFilament: 0, coalMemory: 0, furnaceRhythm: 0 },
      firstSkillUsed: false, firstAttackUsed: false,
      foes: foeIds.map(function (id) { return ED.spawnEnemy(id, run.floor); }),
      drawPile: ED.shuffle(run, run.deck.slice()),
      hand: [], discard: [], exhaustPile: [],
      over: null, log: [], floaters: [], selected: -1, lastHit: null,
    };
    run.combat = c;
    run.screen = 'combat';
    if (ED.hasRelic(run, 'spare-filament')) c.energy += 1;
    if (ED.hasRelic(run, 'soot-filter')) {
      c.foes.forEach(function (foe) { foe.weak += 1; });
    }
    ED.drawCards(run, 5);
    log(run, kind === 'boss'
      ? (c.foes[0].id === 'bell-warden'
        ? 'The Bell Warden hangs over the shaft. Its toll shakes the water.'
        : 'The Hollow King rises from the black water.')
      : kind === 'elite' ? 'An elite foe blocks the shaft!' : 'Something moves in the floodwater…');
    return c;
  };

  ED.drawCards = function drawCards(run, n) {
    var c = run.combat, drawn = 0;
    while (drawn < n && c.hand.length < 10) {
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

  // Apply Burn. The Oilskin Lens adds +1 to Burn from cards and Wick
  // bursts; Power Burn (Oilheart) gets no bonus.
  ED.applyBurn = function applyBurn(run, foe, amount, source) {
    if (amount <= 0 || !foe.alive) return 0;
    var total = amount;
    if (source !== 'power' && ED.hasRelic(run, 'oilskin-lens')) total += 1;
    foe.burn += total;
    floater(run, foe, 'BURN +' + total, 'burn');
    return total;
  };

  function checkPhase(run, foe) {
    var def = ED.enemyById(foe.id);
    if (def.phaseAt && foe.phase === 1 && foe.alive && foe.hp <= def.phaseAt) {
      foe.phase = 2;
      foe.block = 0;
      foe.strength += 2;
      foe.intentIndex = 0;
      log(run, 'The Hollow King cracks open — PHASE II!');
      floater(run, foe, 'PHASE II', 'phase');
      if (ED.audio) ED.audio.phase();
      return true;
    }
    return false;
  }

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
    checkPhase(run, foe);
  }

  function hurtHero(run, amount) {
    var c = run.combat;
    var blocked = Math.min(c.block, amount);
    c.block -= blocked;
    var through = amount - blocked;
    run.hp -= through;
    floater(run, 'hero', blocked && !through ? 'BLOCKED' : '-' + through, through ? 'hurt' : 'blocked');
    if (run.hp < 0) run.hp = 0;
    return through;
  }

  // Base damage of a card against one foe before Strength/status, with
  // the conditional bonuses (half Block, Burn count, low HP) included.
  function cardBase(run, fx, foe) {
    var base = fx.dmg || 0;
    if (fx.halfBlock) base += Math.floor(run.combat.block / 2);
    if (fx.burnPlusBurn && foe) base += foe.burn;
    if (fx.lowHpBonus && run.hp <= 40) base += fx.lowHpBonus;
    return base;
  }

  function primaryFoe(run) {
    var foes = run.combat.foes;
    for (var i = 0; i < foes.length; i++) if (foes[i].alive) return foes[i];
    return null;
  }

  // What a card would do to one foe right now: per-hit numbers and total.
  // Wick burst and the Bell Clapper land on the first hit of the primary
  // (leftmost living) foe only.
  ED.previewAttack = function previewAttack(run, entry, foe) {
    var c = run.combat, card = ED.cardById(entry.id), fx = ED.cardFx(entry);
    if (!fx.dmg) return { hits: [], total: 0, burst: false };
    var isPrimary = foe && foe === primaryFoe(run);
    var burst = card.type === 'Attack' && c.wick >= 3;
    var clapper = card.type === 'Attack' && !c.firstAttackUsed &&
      ED.hasRelic(run, 'bell-clapper');
    var base = cardBase(run, fx, foe);
    var per = [], total = 0;
    for (var i = 0; i < (fx.hits || 1); i++) {
      var b = base + (isPrimary && i === 0 ? (burst ? 4 : 0) + (clapper ? 5 : 0) : 0);
      var v = ED.calculateAttackDamage(b, c.strength, c.weak, foe ? foe.vuln : 0);
      per.push(v); total += v;
    }
    return { hits: per, total: total, burst: burst };
  };

  ED.cardPlayable = function cardPlayable(run, entry) {
    return ED.cardById(entry.id).cost <= run.combat.energy;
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
    c.energy -= card.cost;

    var burst = card.type === 'Attack' && c.wick >= 3;
    var clapper = card.type === 'Attack' && !c.firstAttackUsed &&
      ED.hasRelic(run, 'bell-clapper');
    if (card.type === 'Attack') c.firstAttackUsed = true;
    if (burst) {
      c.wick = 0;
      log(run, 'Wick bursts! The lantern flares.');
      if (c.powers.brightFilament) {
        c.block += c.powers.brightFilament;
        floater(run, 'hero', '+' + c.powers.brightFilament + ' BLOCK', 'block');
      }
      if (ED.hasRelic(run, 'charred-ledger')) ED.drawCards(run, 1);
    }
    log(run, 'You play ' + ED.cardName(entry) +
      (primary && card.target === 'enemy' ? ' on ' + primary.name : '') + '.');
    if (ED.audio) ED.audio.card(card.type);

    // Damage, hit by hit, so Block and phase changes land in order.
    if (fx.dmg) {
      targets.forEach(function (foe) {
        var base = cardBase(run, fx, foe);
        for (var i = 0; i < (fx.hits || 1) && foe.alive; i++) {
          var b = base + (foe === primary && i === 0
            ? (burst ? 4 : 0) + (clapper ? 5 : 0) : 0);
          hurtFoe(run, foe, ED.calculateAttackDamage(b, c.strength, c.weak, foe.vuln));
        }
      });
      if (ED.audio) ED.audio.hit();
    }
    if (fx.burn && primary) ED.applyBurn(run, primary, fx.burn, 'card');
    if (fx.burnAll) {
      targets.forEach(function (foe) { ED.applyBurn(run, foe, fx.burnAll, 'card'); });
    }
    if (fx.vuln) {
      targets.forEach(function (f) {
        if (f.alive) { f.vuln += fx.vuln; floater(run, f, 'VULN +' + fx.vuln, 'vuln'); }
      });
    }
    if (fx.weak) {
      targets.forEach(function (f) {
        if (f.alive) { f.weak += fx.weak; floater(run, f, 'WEAK +' + fx.weak, 'weak'); }
      });
    }
    if (fx.weakAll) {
      targets.forEach(function (f) {
        if (f.alive) { f.weak += fx.weakAll; floater(run, f, 'WEAK +' + fx.weakAll, 'weak'); }
      });
    }
    if (fx.block) { c.block += fx.block; floater(run, 'hero', '+' + fx.block + ' BLOCK', 'block'); }
    if (fx.draw) ED.drawCards(run, fx.draw);
    if (fx.drawIfBurning && wasBurning) ED.drawCards(run, fx.drawIfBurning);
    if (fx.energy) c.energy += fx.energy;
    if (fx.setWick !== undefined) c.wick = fx.setWick;
    if (fx.wick) c.wick = Math.min(3, c.wick + fx.wick);
    if (fx.strength) { c.strength += fx.strength; floater(run, 'hero', 'STR +' + fx.strength, 'str'); }
    if (fx.power) {
      c.powers[fx.power] = (c.powers[fx.power] || 0) + (fx.powerValue || 0);
      log(run, ED.cardName(entry) + ' takes hold.');
    }

    // Skills prime the lantern after they resolve; first-Skill hooks ride
    // along. Powers never raise Wick.
    if (card.type === 'Skill') {
      if (!c.firstSkillUsed) {
        var bonus = (ED.hasRelic(run, 'rivet-charm') ? 3 : 0) + (c.powers.furnaceRhythm || 0);
        if (bonus) {
          c.block += bonus;
          floater(run, 'hero', '+' + bonus + ' BLOCK', 'block');
        }
      }
      c.firstSkillUsed = true;
      if (c.wick < 3) c.wick += 1;
    }
    if (burst && primary && primary.alive) {
      ED.applyBurn(run, primary, 2, 'wick');
    }

    if (card.type === 'Power' || card.exhaust) c.exhaustPile.push(entry);
    else c.discard.push(entry);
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

  // Attack damage the foes intend this turn, before your Block. A foe
  // that will burn out at the start of its turn never swings, so its
  // intent is not counted.
  ED.incomingDamage = function incomingDamage(run) {
    var c = run.combat, total = 0;
    c.foes.forEach(function (foe) {
      if (!foe.alive || ED.foeBurnsOut(foe)) return;
      var it = ED.enemyIntent(foe);
      if (it.kind === 'attack' || it.kind === 'guardAttack') {
        total += ED.calculateAttackDamage(it.dmg, foe.strength, foe.weak, c.vuln) * (it.hits || 1);
      }
    });
    return total;
  };

  // End the player turn: discard, hero statuses decay, each foe's Block
  // drops, Burn ticks, the foe acts, its statuses decay; then a fresh
  // player turn with Power triggers and a new hand.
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
      foe.block = 0; // a foe's Block drops as its turn begins
      // Burn ticks before the foe acts, through Block, then decays.
      if (foe.burn > 0) {
        foe.hp -= foe.burn;
        floater(run, foe, 'BURN -' + foe.burn, 'burn');
        log(run, foe.name + ' burns for ' + foe.burn + '.');
        foe.burn -= 1;
        if (foe.hp <= 0) {
          foe.hp = 0; foe.alive = false;
          log(run, foe.name + ' burns out.');
          floater(run, foe, 'DOWN', 'down');
          ED.checkCombatEnd(run);
          if (c.over) return { ok: true };
          continue;
        }
        checkPhase(run, foe); // may swap the intent it is about to use
      }
      var it = ED.enemyIntent(foe);
      if (it.kind === 'guard' || it.kind === 'guardAttack') {
        foe.block += it.block;
        floater(run, foe, '+' + it.block + ' BLOCK', 'block');
        if (it.strengthAfter) {
          foe.strength += it.strengthAfter;
          floater(run, foe, 'STR +' + it.strengthAfter, 'str');
        }
        log(run, foe.name + ' guards.');
      }
      if (it.kind === 'attack' || it.kind === 'guardAttack') {
        for (var h = 0; h < (it.hits || 1); h++) {
          hurtHero(run, ED.calculateAttackDamage(it.dmg, foe.strength, foe.weak, c.vuln));
          if (run.hp <= 0) break;
        }
        log(run, foe.name + ' uses ' + it.name + '.');
        if (run.hp > 0 && it.weakAfter) {
          c.weak += it.weakAfter;
          floater(run, 'hero', 'WEAK +' + it.weakAfter, 'weak');
        }
        if (run.hp > 0 && it.vulnAfter) {
          c.vuln += it.vulnAfter;
          floater(run, 'hero', 'VULN +' + it.vulnAfter, 'vuln');
        }
        if (ED.audio) ED.audio.hurt();
      } else if (it.kind === 'hex') {
        if (it.weak) { c.weak += it.weak; floater(run, 'hero', 'WEAK +' + it.weak, 'weak'); }
        if (it.vuln) { c.vuln += it.vuln; floater(run, 'hero', 'VULN +' + it.vuln, 'vuln'); }
        log(run, foe.name + ' hexes you.');
      } else if (it.kind === 'strength') {
        foe.strength += it.strength;
        floater(run, foe, 'STR +' + it.strength, 'str');
        log(run, foe.name + ' stokes its furnace.');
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
    if (c.powers.oilheart) {
      c.foes.forEach(function (foe) { ED.applyBurn(run, foe, c.powers.oilheart, 'power'); });
    }
    if (c.powers.rivetedCoat) {
      c.block += c.powers.rivetedCoat;
      floater(run, 'hero', '+' + c.powers.rivetedCoat + ' BLOCK', 'block');
    }
    if (c.powers.coalMemory) c.wick = Math.min(3, c.wick + c.powers.coalMemory);
    ED.drawCards(run, 5);
    log(run, 'Turn ' + c.turn + '.');
    return { ok: true };
  };
})();
