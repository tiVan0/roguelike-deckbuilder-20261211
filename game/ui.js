// ui.js — renders every screen (title, route map, combat with mini-map,
// reward, shop, rest, treasure, event, result) and routes mouse + keyboard
// input into the engine. The cover shot is combat: hero, foes with intents,
// hand, energy, Wick and the route to the King in one frame.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};
  ED.game = { run: null, showDeck: false, showHelp: false };

  function run() { return ED.game.run; }
  function el(id) { return document.getElementById(id); }

  // ---------- shared pieces ----------
  function hpBar(hp, maxHp, cls) {
    var pct = Math.max(0, Math.round((hp / maxHp) * 100));
    return '<div class="hpbar ' + (cls || '') + '"><div class="hpfill" style="width:' + pct + '%"></div>' +
      '<span class="hptext">' + hp + '/' + maxHp + ' HP</span></div>';
  }

  function statusChips(burn, vuln, weak, strength, block) {
    var chips = '';
    if (block > 0) chips += '<span class="chip chip-block">⛨ BLOCK ' + block + '</span>';
    if (burn > 0) chips += '<span class="chip chip-burn">🔥 BURN ' + burn + '</span>';
    if (vuln > 0) chips += '<span class="chip chip-vuln">✦ VULN ' + vuln + '</span>';
    if (weak > 0) chips += '<span class="chip chip-weak">☁ WEAK ' + weak + '</span>';
    if (strength > 0) chips += '<span class="chip chip-str">✊ STR +' + strength + '</span>';
    return chips ? '<div class="chips">' + chips + '</div>' : '';
  }

  function wickMeter(wick) {
    var segs = '';
    for (var i = 0; i < 3; i++) segs += '<span class="wick-seg' + (i < wick ? ' lit' : '') + '"></span>';
    var label = wick >= 3 ? 'WICK 3/3 — PRIMED! Next Attack bursts +4 & Burn'
      : 'WICK ' + wick + '/3 — ' + (wick === 2 ? 'next Skill primes your lantern' : 'Skills prime your lantern');
    return '<div class="wick-meter' + (wick >= 3 ? ' primed' : '') + '">' + segs +
      '<span class="wick-label">' + label + '</span></div>';
  }

  ED.cardHtml = function cardHtml(entry, opts) {
    opts = opts || {};
    var card = ED.cardById(entry.id);
    var cls = 'card rarity-' + card.rarity.toLowerCase() + ' type-' + card.type.toLowerCase() +
      (opts.cls ? ' ' + opts.cls : '') + (entry.up ? ' upgraded' : '');
    var cost = card.cost === 'X' ? 'X' : card.cost;
    return '<div class="' + cls + '"' + (opts.onclick ? ' onclick="' + opts.onclick + '"' : '') +
      (opts.title ? ' title="' + opts.title + '"' : '') + '>' +
      '<div class="card-cost">' + cost + '</div>' +
      '<div class="card-name">' + ED.cardName(entry) + '</div>' +
      '<div class="card-art">' + ED.cardMotif(card.art) + '</div>' +
      '<div class="card-type">' + card.type + ' · ' + card.rarity + (card.exhaust ? ' · Exhaust' : '') + '</div>' +
      '<div class="card-text">' + ED.cardText(entry) + '</div></div>';
  };

  function relicRow(r) {
    if (!r.relics.length) return '<div class="relic-none">No relics yet</div>';
    return r.relics.map(function (id) {
      var relic = ED.relicById(id);
      return '<span class="relic-chip" title="' + relic.name + ': ' + relic.text + '">' +
        ED.cardMotif(relic.icon) + '<span>' + relic.name + '</span></span>';
    }).join('');
  }

  function headerHtml(r) {
    var c = r.combat;
    var piles = c
      ? 'DECK ' + r.deck.length + ' · DRAW ' + c.drawPile.length + ' · DISCARD ' + c.discard.length + ' · EXHAUST ' + c.exhaustPile.length
      : 'DECK ' + r.deck.length + ' cards';
    return '<header class="topbar">' +
      '<div class="brand">🏮 Lantern of Emberdeep <span>BLACKWATER DESCENT</span></div>' +
      '<div class="top-stats">' +
      '<span class="stat stat-hp">❤ ' + r.hp + '/' + r.maxHp + '</span>' +
      '<span class="stat stat-gold">🪙 ' + r.gold + ' gold</span>' +
      '<span class="stat">⛏ Floor ' + Math.max(1, r.floor) + '/9</span>' +
      '<span class="stat stat-piles">' + piles + '</span>' +
      '<span class="stat stat-seed">Seed ' + r.seed + '</span></div>' +
      '<div class="top-actions">' +
      '<button class="btn btn-small" onclick="ED.ui.toggleDeck()">Deck</button>' +
      '<button class="btn btn-small" onclick="ED.ui.toggleHelp()">How to play</button>' +
      '<button class="btn btn-small" onclick="ED.ui.toggleSound()">' + (ED.audio.isMuted() ? '🔇 Sound' : '🔊 Sound') + '</button>' +
      '<button class="btn btn-small" onclick="ED.ui.newRun()">New run</button>' +
      '</div></header>' +
      '<div class="relic-bar">' + relicRow(r) + '</div>';
  }

  function deckOverlayHtml(r) {
    if (!ED.game.showDeck) return '';
    var sorted = r.deck.slice().sort(function (a, b) { return ED.cardName(a).localeCompare(ED.cardName(b)); });
    return '<div class="overlay" onclick="if(event.target===this)ED.ui.toggleDeck()">' +
      '<div class="overlay-panel wide"><h2>Your deck — ' + r.deck.length + ' cards</h2>' +
      '<div class="deck-grid">' + sorted.map(function (e) { return ED.cardHtml(e, { cls: 'card-small' }); }).join('') + '</div>' +
      '<button class="btn" onclick="ED.ui.toggleDeck()">Close</button></div></div>';
  }

  function helpOverlayHtml() {
    if (!ED.game.showHelp) return '';
    return '<div class="overlay" onclick="if(event.target===this)ED.ui.toggleHelp()">' +
      '<div class="overlay-panel"><h2>How to play</h2>' +
      '<p>You are <b>The Wickkeeper</b>. Descend 9 floors of the flooded mine and ' +
      'kill the <b>Hollow King</b> before your lantern dies.</p>' +
      '<p><b>Combat:</b> 3 Energy a turn, draw 5. Click a card, then click a foe ' +
      '(keys 1–8 pick a card, E ends the turn, Esc cancels). Foes show their ' +
      '<b>intent</b> — plan around it. Block stops damage, then drops next turn.</p>' +
      '<p><b>Wick:</b> every Skill you play primes your lantern (+1 Wick, max 3). ' +
      'At 3 Wick your next Attack bursts: +4 damage on the first hit and Burn 2.</p>' +
      '<p><b>Statuses:</b> Burn ticks after the foe acts, then decays. Vulnerable ' +
      'takes ×1.5 attack damage. Weak deals ×0.75. Strength adds to every hit.</p>' +
      '<p><b>The route:</b> battle, elite, shop, rest, treasure and events. Win ' +
      'cards, relics and gold; rest to heal or upgrade. Floor 9 ends the run.</p>' +
      '<button class="btn" onclick="ED.ui.toggleHelp()">Close</button></div></div>';
  }

  // ---------- title ----------
  function titleHtml() {
    return '<div class="title-screen">' + ED.mineBackdrop() +
      '<div class="title-hero">' + ED.drawWickkeeper(3) + '</div>' +
      '<div class="title-panel">' +
      '<h1>Lantern of Emberdeep</h1><h2>BLACKWATER DESCENT</h2>' +
      '<p class="title-sub">A roguelike deckbuilder in a drowned coal mine. ' +
      'Prime your lantern with Skills, burst it with Attacks, and seal the flood.</p>' +
      '<div class="title-counts"><span><b>24</b> Cards + Upgrades</span><span><b>8</b> Relics</span>' +
      '<span><b>11</b> Foes</span><span><b>9</b>-Floor Mine</span><span><b>Two-Phase</b> King</span></div>' +
      '<div class="title-arch"><span>🔥 Oil / Burn</span><span>⛨ Bulkhead / Block</span><span>☀ Last-Light Burst</span></div>' +
      '<div class="title-start"><label>Seed <input id="seed-input" type="number" placeholder="random"></label>' +
      '<button class="btn btn-big" onclick="ED.ui.begin()">🏮 Begin the descent</button>' +
      '<button class="btn" onclick="ED.ui.toggleHelp()">How to play</button></div>' +
      '<p class="title-keys">Mouse or keys 1–8 + E · Same seed, same run</p>' +
      '</div></div>' + helpOverlayHtml();
  }

  // ---------- route map ----------
  function routeHtml(r, mini) {
    var legal = ED.legalNextRooms(r).map(function (x) { return x.id; });
    var rows = r.route.floors.map(function (rooms, i) {
      var floor = i + 1;
      var nodes = rooms.map(function (room) {
        var visited = r.path.indexOf(room.id) >= 0;
        var isLegal = legal.indexOf(room.id) >= 0 && r.screen === 'map';
        var passed = floor <= r.floor && !visited;
        var cls = 'room-node kind-' + room.kind + (visited ? ' visited' : '') +
          (isLegal ? ' legal' : '') + (passed ? ' passed' : '') +
          (room.kind === 'boss' ? ' boss-node' : '');
        var label = room.kind === 'boss' ? '9 · FINAL — END THE FLOOD'
          : floor + ' · ' + ED.ROOM_LABEL[room.kind];
        var click = isLegal && !mini ? ' onclick="ED.ui.enterRoom(\'' + room.id + '\')"' : '';
        return '<button class="' + cls + '"' + click + (isLegal ? '' : ' disabled') + '>' +
          ED.roomIcon(room.kind) + '<span>' + label + '</span></button>';
      }).join('');
      return '<div class="route-floor' + (floor === r.floor + 1 ? ' next-floor' : '') + '">' + nodes + '</div>' +
        (floor < 9 ? '<div class="route-link"></div>' : '');
    }).join('');
    return '<div class="route' + (mini ? ' route-mini' : '') + '">' +
      (mini ? '<div class="route-title">ROUTE TO THE KING</div>' : '') + rows + '</div>';
  }

  function mapHtml(r) {
    return headerHtml(r) + '<div class="map-screen">' + ED.mineBackdrop() +
      '<aside class="map-side"><div class="map-hero">' + ED.drawWickkeeper(2) + '</div>' +
      '<h3>The Wickkeeper</h3>' + hpBar(r.hp, r.maxHp) +
      '<div class="side-stats"><span>🪙 ' + r.gold + ' gold</span><span>🂡 Deck ' + r.deck.length + '</span>' +
      '<span>⛏ Floor ' + Math.max(1, r.floor) + '/9</span><span>Seed ' + r.seed + '</span></div>' +
      '<h4>Relics (' + r.relics.length + '/8)</h4><div class="relic-list">' +
      r.relics.map(function (id) {
        var relic = ED.relicById(id);
        return '<div class="relic-line">' + ED.cardMotif(relic.icon) +
          '<div><b>' + relic.name + '</b><small>' + relic.text + '</small></div></div>';
      }).join('') + '</div>' +
      (r.message ? '<p class="run-message">' + r.message + '</p>' : '') +
      '</aside>' +
      '<section class="map-main"><h2>Choose your next room</h2>' +
      '<p class="map-hint">Gold route = travelled · cyan halo = you may enter · the King waits at floor 9</p>' +
      routeHtml(r, false) + '</section></div>' + deckOverlayHtml(r) + helpOverlayHtml();
  }

  // ---------- combat ----------
  function foeHtml(r, foe, index) {
    var c = r.combat;
    var intent = ED.intentLabel(foe);
    var intentCls = ED.intentIsAttack(foe) ? 'intent-attack' : 'intent-calm';
    var preview = '';
    if (c.selected >= 0 && foe.alive) {
      var p = ED.previewAttack(r, c.hand[c.selected], foe);
      if (p.total > 0) {
        preview = '<div class="preview-badge' + (p.total >= foe.hp + foe.block ? ' lethal' : '') + '">' +
          '−' + p.total + (p.hits.length > 1 ? ' (' + p.hits.join('+') + ')' : '') +
          (p.total >= foe.hp + foe.block ? ' LETHAL' : '') + '</div>';
      }
    }
    var phase = foe.tier === 'boss'
      ? '<div class="boss-phase">HOLLOW KING · PHASE ' + (foe.phase === 2 ? 'II' : 'I') + '</div>' : '';
    return '<div class="foe' + (foe.alive ? '' : ' foe-dead') + (c.selected >= 0 && foe.alive ? ' foe-targetable' : '') +
      (c.lastHit === foe ? ' foe-hit' : '') + '" onclick="ED.ui.clickFoe(' + index + ')">' +
      phase +
      '<div class="intent ' + intentCls + '">' + (ED.intentIsAttack(foe) ? '⚔ ' : '◆ ') + intent + '</div>' +
      preview +
      '<div class="foe-art">' + ED.drawEnemy(foe) + '</div>' +
      '<div class="foe-name">' + foe.name + (foe.tier === 'elite' ? ' <span class="elite-tag">ELITE</span>' : '') + '</div>' +
      hpBar(foe.hp, foe.maxHp, 'foe-hp') +
      statusChips(foe.burn, foe.vuln, foe.weak, foe.strength, foe.block) +
      '</div>';
  }

  function combatHtml(r) {
    var c = r.combat;
    var incoming = ED.incomingDamage(r);
    var floaters = c.floaters.map(function (f, i) {
      var left = f.target === 'hero' ? 16 : 52 + c.foes.indexOf(f.target) * 22;
      return '<div class="floater floater-' + f.cls + '" style="left:' + left + '%;animation-delay:' +
        (i * 0.07) + 's">' + f.text + '</div>';
    }).join('');
    var hand = c.hand.map(function (entry, i) {
      var playable = ED.cardPlayable(r, entry);
      return ED.cardHtml(entry, {
        cls: 'hand-card' + (playable ? '' : ' unplayable') + (c.selected === i ? ' selected' : ''),
        onclick: 'ED.ui.clickCard(' + i + ')',
        title: 'Key ' + (i + 1),
      });
    }).join('');
    var powers = [];
    if (c.powers.emberEngine) powers.push('Ember Engine +' + c.powers.emberEngine);
    if (c.powers.ironLining) powers.push('Iron Lining +' + c.powers.ironLining);
    if (c.powers.furnaceOath) powers.push('Furnace Oath +' + c.powers.furnaceOath);
    return headerHtml(r) +
      '<div class="combat-main"><section class="arena">' + ED.mineBackdrop() +
      '<div class="arena-top"><span class="floor-tag">FLOOR ' + c.floor + '/9 · ' +
      (c.kind === 'boss' ? 'FINAL BOSS' : c.kind === 'elite' ? 'ELITE' : 'BATTLE') +
      ' · TURN ' + c.turn + '</span>' +
      (incoming > 0 ? '<span class="incoming">⚠ Incoming ' + incoming + ' damage</span>' : '') + '</div>' +
      '<div class="hero-zone"><div class="hero-art">' + ED.drawWickkeeper(c.wick) + '</div>' +
      '<div class="hero-name">The Wickkeeper</div>' + hpBar(r.hp, r.maxHp, 'hero-hp') +
      statusChips(0, c.vuln, c.weak, c.strength, c.block) +
      (powers.length ? '<div class="powers">' + powers.join(' · ') + '</div>' : '') +
      '</div>' +
      '<div class="foes-zone">' + c.foes.map(function (foe, i) { return foeHtml(r, foe, i); }).join('') + '</div>' +
      '<div class="floaters">' + floaters + '</div>' +
      '<div class="combat-log">' + c.log.slice(-2).join('<br>') + '</div>' +
      '</section>' +
      '<aside class="minimap">' + routeHtml(r, true) + '</aside></div>' +
      '<div class="handbar">' +
      '<div class="energy-orb"><b>' + c.energy + '/' + c.maxEnergy + '</b><span>ENERGY</span></div>' +
      '<div class="hand-zone"><div class="hand">' + hand + '</div>' + wickMeter(c.wick) + '</div>' +
      '<div class="turn-zone"><div class="pile-counts">DECK ' + r.deck.length +
      ' · DRAW ' + c.drawPile.length +
      ' · DISCARD ' + c.discard.length + ' · EXHAUST ' + c.exhaustPile.length + '</div>' +
      '<button class="btn btn-endturn" onclick="ED.ui.endTurn()">End Turn ⏎</button>' +
      '<div class="turn-hint">' + (c.selected >= 0 ? 'Click a foe to strike · Esc cancels' : 'Click a card · keys 1–8 · E ends turn') + '</div>' +
      '</div></div>' + deckOverlayHtml(r) + helpOverlayHtml();
  }

  // ---------- rooms & reward ----------
  function panelScreen(r, inner) {
    return headerHtml(r) + '<div class="panel-screen">' + ED.mineBackdrop() +
      '<section class="room-panel">' + inner + '</section>' +
      '<aside class="minimap panel-mini">' + routeHtml(r, true) + '</aside></div>' +
      deckOverlayHtml(r) + helpOverlayHtml();
  }

  function deckPickHtml(r, action, filter) {
    var cards = r.deck.map(function (entry, i) {
      if (filter && !filter(entry)) return '';
      return ED.cardHtml(entry, { cls: 'card-small pickable', onclick: 'ED.ui.' + action + '(' + i + ')' });
    }).join('');
    return '<div class="deck-grid">' + cards + '</div>';
  }

  function rewardHtml(r) {
    var rw = r.reward;
    var inner = '<h2>' + (rw.elite ? 'Elite felled!' : 'Victory!') + '</h2>' +
      '<p class="reward-line">🪙 +' + rw.gold + ' gold' +
      (rw.healed ? ' · ❤ +' + rw.healed + ' HP (Pump Seal)' : '') +
      (rw.relic ? ' · Relic: <b>' + rw.relic.name + '</b> — ' + rw.relic.text : '') + '</p>' +
      '<p>Choose 1 card for your deck (' + r.deck.length + ' cards), or skip:</p>' +
      '<div class="reward-cards">' + rw.cards.map(function (entry, i) {
        return ED.cardHtml(entry, { cls: 'reward-card pickable', onclick: 'ED.ui.takeReward(' + i + ')' });
      }).join('') + '</div>' +
      '<button class="btn" onclick="ED.ui.takeReward(-1)">Skip — take no card</button>';
    return panelScreen(r, inner);
  }

  function shopHtml(r) {
    var room = r.room;
    if (room.picking === 'remove') {
      return panelScreen(r, '<h2>Cut one card from your deck</h2><p>Removal costs ' +
        ED.REMOVE_PRICE + ' gold. Deck: ' + r.deck.length + ' cards.</p>' +
        deckPickHtml(r, 'shopRemovePick') +
        '<button class="btn" onclick="ED.ui.cancelPick()">Back</button>');
    }
    var cards = room.cards.map(function (item, i) {
      return '<div class="shop-item">' + ED.cardHtml(item.entry, { cls: 'card-small' }) +
        '<button class="btn" ' + (item.sold || r.gold < item.price ? 'disabled' : '') +
        ' onclick="ED.ui.shopBuyCard(' + i + ')">' + (item.sold ? 'SOLD' : '🪙 ' + item.price) + '</button></div>';
    }).join('');
    var relic = room.relic
      ? '<div class="shop-item relic-item"><div class="relic-big">' + ED.cardMotif(ED.relicById(room.relic.id).icon) +
        '<b>' + ED.relicById(room.relic.id).name + '</b><small>' + ED.relicById(room.relic.id).text + '</small></div>' +
        '<button class="btn" ' + (room.relic.sold || r.gold < room.relic.price ? 'disabled' : '') +
        ' onclick="ED.ui.shopBuyRelic()">' + (room.relic.sold ? 'SOLD' : '🪙 ' + room.relic.price) + '</button></div>'
      : '<div class="shop-item relic-item"><div class="relic-big"><b>No relics left</b><small>You hold them all.</small></div></div>';
    return panelScreen(r, '<h2>Quartermaster’s Shop</h2>' +
      '<p>' + r.message + ' You have 🪙 <b>' + r.gold + ' gold</b>.</p>' +
      '<div class="shop-row">' + cards + relic + '</div>' +
      '<div class="shop-actions"><button class="btn" ' +
      (room.removeUsed || r.gold < ED.REMOVE_PRICE ? 'disabled' : '') +
      ' onclick="ED.ui.shopRemoveStart()">✂ Remove a card — 🪙 ' + ED.REMOVE_PRICE + '</button>' +
      '<button class="btn btn-big" onclick="ED.ui.leaveRoom()">Leave shop →</button></div>');
  }

  function restHtml(r) {
    if (r.room.picking === 'upgrade') {
      return panelScreen(r, '<h2>Upgrade one card</h2><p>The whetstone sings. Pick a card:</p>' +
        deckPickHtml(r, 'restUpgradePick', function (e) { return !e.up; }) +
        '<button class="btn" onclick="ED.ui.cancelPick()">Back</button>');
    }
    return panelScreen(r, '<h2>Rest by the pump</h2>' +
      '<p>The water is quiet here. Heal, or sharpen one card — not both.</p>' +
      '<div class="choice-row">' +
      '<button class="btn btn-choice" onclick="ED.ui.restHeal()">❤ Heal ' + ED.restHealAmount(r) +
      ' HP<small>' + r.hp + '/' + r.maxHp + ' → ' + Math.min(r.maxHp, r.hp + ED.restHealAmount(r)) + '/' + r.maxHp + '</small></button>' +
      '<button class="btn btn-choice" onclick="ED.ui.restUpgradeStart()">⬆ Upgrade a card<small>Every card has a stronger + form</small></button>' +
      '</div>');
  }

  function treasureHtml(r) {
    var room = r.room;
    return panelScreen(r, '<h2>Treasure</h2><div class="treasure-art">' + ED.roomIcon('treasure') + '</div>' +
      '<p>' + r.message + '</p><p class="reward-line">🪙 ' + room.gold + ' gold' +
      (room.relic ? ' · Relic: <b>' + room.relic.name + '</b> — ' + room.relic.text : '') + '</p>' +
      '<button class="btn btn-big" onclick="ED.ui.claimTreasure()">Take it all →</button>');
  }

  function eventHtml(r) {
    var room = r.room, ev = room.event;
    if (room.picking === 'event-upgrade') {
      return panelScreen(r, '<h2>' + ev.name + '</h2><p>Upgrade one card:</p>' +
        deckPickHtml(r, 'eventUpgradePick', function (e) { return !e.up; }) +
        '<button class="btn" onclick="ED.ui.cancelPick()">Back</button>');
    }
    var choices = ev.choices.map(function (choice, i) {
      var afford = !(choice.gold && choice.gold < 0 && r.gold < -choice.gold);
      return '<button class="btn btn-choice" ' + (afford ? '' : 'disabled') +
        ' onclick="ED.ui.resolveEvent(' + i + ')">' + choice.label +
        (afford ? '' : '<small>Not enough gold</small>') + '</button>';
    }).join('');
    return panelScreen(r, '<h2>' + ev.name + '</h2><p class="event-text">' + ev.text + '</p>' +
      '<p>❤ ' + r.hp + '/' + r.maxHp + ' · 🪙 ' + r.gold + ' gold</p>' +
      '<div class="choice-row">' + choices + '</div>');
  }

  function resultHtml(r) {
    var won = r.result === 'won';
    var build = r.deck.slice().sort(function (a, b) {
      var rank = { Rare: 3, Uncommon: 2, Common: 1 };
      return rank[ED.cardById(b.id).rarity] - rank[ED.cardById(a.id).rarity];
    }).slice(0, 3);
    var inner = '<div class="result-banner ' + (won ? 'won' : 'lost') + '">' +
      (won ? 'FLOOD SEALED — RUN WON' : 'THE LANTERN DIES — RUN LOST') + '</div>' +
      '<p>' + (won
        ? 'The Hollow King sinks, and the black water stills. The mine can breathe again.'
        : 'The flood takes another keeper on floor ' + r.floor + ' of 9.') + '</p>' +
      '<div class="result-stats">' +
      '<span>⛏ Floor <b>' + r.floor + '/9</b></span><span>❤ HP <b>' + r.hp + '/' + r.maxHp + '</b></span>' +
      '<span>🂡 Deck <b>' + r.deck.length + ' cards</b></span><span>🏺 Relics <b>' + r.relics.length + '/8</b></span>' +
      '<span>🪙 Gold earned <b>' + r.stats.goldEarned + '</b></span><span>⚔ Foes down <b>' + r.stats.foesDown + '</b></span>' +
      '<span>🃏 Cards played <b>' + r.stats.cardsPlayed + '</b></span><span>Seed <b>' + r.seed + '</b></span></div>' +
      '<h3>Your build</h3><div class="reward-cards">' +
      build.map(function (e) { return ED.cardHtml(e, { cls: 'reward-card' }); }).join('') + '</div>' +
      '<div class="result-actions"><button class="btn btn-big" onclick="ED.ui.newRun()">🏮 New run</button>' +
      '<button class="btn" onclick="ED.ui.retrySeed()">Retry seed ' + r.seed + '</button></div>';
    return headerHtml(r) + '<div class="panel-screen">' + ED.mineBackdrop() +
      '<section class="room-panel result-panel">' + inner + '</section>' +
      '<aside class="minimap panel-mini">' + routeHtml(r, true) + '</aside></div>' +
      deckOverlayHtml(r) + helpOverlayHtml();
  }

  // ---------- render + actions ----------
  ED.render = function render() {
    var r = run(), html;
    if (!r) html = titleHtml();
    else if (r.screen === 'map') html = mapHtml(r);
    else if (r.screen === 'combat') html = combatHtml(r);
    else if (r.screen === 'reward') html = rewardHtml(r);
    else if (r.screen === 'shop') html = shopHtml(r);
    else if (r.screen === 'rest') html = restHtml(r);
    else if (r.screen === 'treasure') html = treasureHtml(r);
    else if (r.screen === 'event') html = eventHtml(r);
    else if (r.screen === 'result') html = resultHtml(r);
    else html = mapHtml(r);
    el('app').innerHTML = html;
    if (r && r.combat && r.combat.floaters.length) {
      var combat = r.combat;
      setTimeout(function () {
        combat.floaters = []; combat.lastHit = null;
        if (ED.game.run && ED.game.run.combat === combat && ED.game.run.screen === 'combat') ED.render();
      }, 850);
    }
  };

  ED.ui = {
    begin: function () {
      var input = el('seed-input');
      var seed = input && input.value ? parseInt(input.value, 10) : Math.floor(Math.random() * 900000) + 100000;
      ED.game.run = ED.startSeededRun(seed);
      ED.audio.click();
      ED.render();
    },
    newRun: function () {
      ED.game.run = ED.startSeededRun(Math.floor(Math.random() * 900000) + 100000);
      ED.game.showDeck = false;
      ED.render();
    },
    retrySeed: function () {
      ED.game.run = ED.startSeededRun(run().seed);
      ED.render();
    },
    toggleDeck: function () { ED.game.showDeck = !ED.game.showDeck; ED.render(); },
    toggleHelp: function () { ED.game.showHelp = !ED.game.showHelp; ED.render(); },
    toggleSound: function () { ED.audio.toggleMute(); ED.render(); },
    enterRoom: function (id) { ED.enterRoom(run(), id); ED.audio.click(); ED.render(); },
    leaveRoom: function () { ED.backToMap(run()); ED.render(); },
    cancelPick: function () { if (run().room) run().room.picking = null; ED.render(); },

    clickCard: function (index) {
      var r = run(), c = r.combat;
      if (!c || c.over) return;
      var entry = c.hand[index];
      if (!entry) return;
      if (!ED.cardPlayable(r, entry)) {
        c.log.push('Not enough Energy for ' + ED.cardName(entry) + '.');
        ED.render();
        return;
      }
      var card = ED.cardById(entry.id);
      if (card.target === 'enemy') {
        c.selected = c.selected === index ? -1 : index;
        ED.audio.click();
        ED.render();
      } else {
        ED.playCard(r, index, -1);
        ED.render();
      }
    },
    clickFoe: function (index) {
      var r = run(), c = r.combat;
      if (!c || c.selected < 0) return;
      ED.playCard(r, c.selected, index);
      ED.render();
    },
    endTurn: function () {
      var r = run();
      if (!r.combat || r.combat.over) return;
      ED.endTurn(r);
      ED.render();
    },
    takeReward: function (i) { ED.takeReward(run(), i); ED.render(); },
    shopBuyCard: function (i) { ED.shopBuyCard(run(), i); ED.render(); },
    shopBuyRelic: function () { ED.shopBuyRelic(run()); ED.render(); },
    shopRemoveStart: function () { ED.shopRemove(run()); ED.render(); },
    shopRemovePick: function (i) { ED.shopRemove(run(), i); ED.render(); },
    restHeal: function () { ED.restHeal(run()); ED.render(); },
    restUpgradeStart: function () { ED.restUpgrade(run()); ED.render(); },
    restUpgradePick: function (i) { ED.restUpgrade(run(), i); ED.render(); },
    claimTreasure: function () { ED.claimTreasure(run()); ED.render(); },
    resolveEvent: function (i) { ED.resolveEvent(run(), i); ED.render(); },
    eventUpgradePick: function (i) {
      var room = run().room;
      ED.resolveEvent(run(), room.pendingChoice, i);
      ED.render();
    },
  };

  document.addEventListener('keydown', function (ev) {
    var r = run();
    if (!r) return;
    if (ev.key === 'Escape') {
      if (ED.game.showDeck) ED.game.showDeck = false;
      else if (ED.game.showHelp) ED.game.showHelp = false;
      else if (r.combat) r.combat.selected = -1;
      ED.render();
      return;
    }
    if (r.screen !== 'combat' || !r.combat || r.combat.over) return;
    if (ev.key >= '1' && ev.key <= '8') ED.ui.clickCard(parseInt(ev.key, 10) - 1);
    else if (ev.key === 'e' || ev.key === 'E' || ev.key === 'Enter') ED.ui.endTurn();
  });

  // Boot: ?seed=N&autostart=1 lets screenshots and tests deal a known run.
  ED.boot = function boot() {
    var params = new URLSearchParams(globalThis.location ? location.search : '');
    if (params.get('autostart') === '1') {
      var seed = parseInt(params.get('seed') || '7', 10);
      ED.game.run = ED.startSeededRun(seed);
    }
    ED.render();
  };
})();
