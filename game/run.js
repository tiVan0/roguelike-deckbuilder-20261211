// run.js — one seeded descent: hero state, deck, gold, relics, the route,
// rewards, and the run's end (RUN WON at the King, RUN LOST at 0 HP).
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  // mulberry32: small deterministic RNG; the seed is shown on screen and the
  // same seed always deals the same run.
  ED.seededRng = function seededRng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  ED.shuffle = function shuffle(run, arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(run.rng() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  };

  ED.startSeededRun = function startSeededRun(seed) {
    var run = {
      seed: seed,
      rng: ED.seededRng(seed),
      hp: 64, maxHp: 64, gold: 40,
      deck: ED.startingDeck(),
      relics: ['brass-compass'],
      route: ED.generateMineRoute(),
      floor: 0, path: [],
      screen: 'map', combat: null, reward: null, room: null, result: null,
      stats: { cardsPlayed: 0, foesDown: 0, goldEarned: 0, turns: 0 },
      message: 'The pump house door seals behind you. Nine floors down, the Hollow King holds the flood.',
    };
    return run;
  };

  // Enter a legal next room and open whatever it holds.
  ED.enterRoom = function enterRoom(run, roomId) {
    var legal = ED.legalNextRooms(run);
    var room = null;
    legal.forEach(function (r) { if (r.id === roomId) room = r; });
    if (!room) return { ok: false, reason: 'not a legal next room' };
    run.floor = room.floor;
    run.path.push(room.id);
    run.message = '';
    if (room.kind === 'battle' || room.kind === 'elite' || room.kind === 'boss') {
      var pool = ED.ENCOUNTERS[room.floor + '-' + room.kind];
      var group = pool[Math.floor(run.rng() * pool.length)];
      ED.startCombat(run, group, room.kind);
    } else if (room.kind === 'shop') {
      ED.openShop(run);
    } else if (room.kind === 'rest') {
      run.screen = 'rest'; run.room = { kind: 'rest', done: false };
    } else if (room.kind === 'treasure') {
      ED.openTreasure(run);
    } else if (room.kind === 'event') {
      ED.openEvent(run);
    }
    return { ok: true, room: room };
  };

  function rollRarity(run, weights) {
    var r = run.rng() * 100;
    if (r < weights[0]) return 'Common';
    if (r < weights[0] + weights[1]) return 'Uncommon';
    return 'Rare';
  }

  // Three different cards, rarity rolled per slot.
  ED.rollCardReward = function rollCardReward(run, elite) {
    var weights = elite ? [30, 50, 20] : [70, 25, 5];
    var picks = [], guard = 0;
    while (picks.length < 3 && guard++ < 200) {
      var rarity = rollRarity(run, weights);
      var pool = ED.CARD_CATALOG.filter(function (c) {
        return c.rarity === rarity && picks.indexOf(c.id) < 0;
      });
      if (!pool.length) continue;
      picks.push(pool[Math.floor(run.rng() * pool.length)].id);
    }
    return picks.map(function (id) { return ED.makeCard(id); });
  };

  ED.onCombatWon = function onCombatWon(run) {
    var c = run.combat;
    run.stats.foesDown += c.foes.length;
    run.stats.turns += c.turn;
    if (c.kind === 'boss') {
      run.result = 'won';
      run.screen = 'result';
      run.message = 'FLOOD SEALED — RUN WON';
      if (ED.audio) ED.audio.victory();
      return;
    }
    var gold = c.kind === 'elite' ? 35 : 20;
    if (ED.hasRelic(run, 'salvage-bell')) gold += 8;
    run.gold += gold;
    run.stats.goldEarned += gold;
    var healed = 0;
    if (ED.hasRelic(run, 'pump-seal')) {
      healed = Math.min(run.maxHp - run.hp, 3);
      run.hp += healed;
    }
    var relic = null;
    if (c.kind === 'elite') {
      relic = ED.randomUnownedRelic(run);
      if (relic) ED.grantRelic(run, relic);
    }
    run.reward = {
      gold: gold, healed: healed, relic: relic,
      cards: ED.rollCardReward(run, c.kind === 'elite'),
      elite: c.kind === 'elite',
    };
    run.screen = 'reward';
    if (ED.audio) ED.audio.reward();
  };

  // Take reward card i (or -1 to skip); it enters the deck at once.
  ED.takeReward = function takeReward(run, index) {
    if (run.screen !== 'reward' || !run.reward) return { ok: false };
    if (index >= 0 && run.reward.cards[index]) {
      run.deck.push(run.reward.cards[index]);
      run.message = ED.cardName(run.reward.cards[index]) + ' joins your deck (' + run.deck.length + ' cards).';
    } else {
      run.message = 'You leave the cards in the water.';
    }
    run.reward = null;
    run.combat = null;
    run.screen = 'map';
    return { ok: true };
  };

  ED.onRunLost = function onRunLost(run) {
    run.result = 'lost';
    run.screen = 'result';
    run.message = 'THE LANTERN DIES — RUN LOST';
    if (run.combat) run.stats.turns += run.combat.turn;
    if (ED.audio) ED.audio.defeat();
  };

  ED.backToMap = function backToMap(run) {
    run.room = null;
    run.combat = null;
    run.screen = 'map';
  };
})();
