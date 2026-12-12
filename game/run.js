// run.js — one seeded descent: hero state, deck, gold, relics, the route,
// rewards, and the run's end (RUN WON at the Hollow King on floor 12,
// RUN LOST at 0 HP). The Bell Warden at floor 6 is a boss you must pass,
// not the end of the run.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  // mulberry32: small deterministic RNG; the seed is shown on screen and
  // the same seed always deals the same run.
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

  ED.createSeededRun = function createSeededRun(seed) {
    var run = {
      seed: seed,
      rng: ED.seededRng(seed),
      hp: 80, maxHp: 80, gold: 50,
      deck: ED.startingDeck(),
      relics: ['wickkeepers-lantern'],
      route: ED.buildTwelveFloorMap(),
      floor: 0, path: [],
      screen: 'map', combat: null, reward: null, room: null, result: null,
      eventBag: [],
      stats: { cardsPlayed: 0, foesDown: 0, goldEarned: 0, turns: 0, bossesDown: 0 },
      message: 'The pump house door seals behind you. Twelve floors down, ' +
        'the Hollow King holds the flood — and the Bell Warden tolls at floor 6.',
    };
    return run;
  };
  ED.startSeededRun = ED.createSeededRun;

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
      var pool = ED.ENCOUNTERS[room.id];
      var group = pool[Math.floor(run.rng() * pool.length)];
      ED.startCombat(run, group, room.kind);
    } else if (room.kind === 'shop') {
      ED.openShop(run);
    } else if (room.kind === 'rest') {
      run.screen = 'rest'; run.room = { kind: 'rest', done: false, picking: null };
    } else if (room.kind === 'treasure') {
      ED.openTreasure(run);
    } else if (room.kind === 'event') {
      ED.openEvent(run);
    }
    return { ok: true, room: room };
  };

  function pickOfRarity(run, rarity, taken) {
    var pool = ED.CardCatalog.filter(function (c) {
      return c.rarity === rarity && taken.indexOf(c.id) < 0;
    });
    if (!pool.length) return null;
    return pool[Math.floor(run.rng() * pool.length)].id;
  }

  // Three different cards. Battle: Common / Uncommon / 75% Uncommon or
  // 25% Rare. Elite: two Uncommon + one Rare. Bell Warden: three Rare.
  ED.rollCardReward = function rollCardReward(run, kind) {
    var slots;
    if (kind === 'boss') slots = ['Rare', 'Rare', 'Rare'];
    else if (kind === 'elite') slots = ['Uncommon', 'Uncommon', 'Rare'];
    else slots = ['Common', 'Uncommon', run.rng() < 0.75 ? 'Uncommon' : 'Rare'];
    var picks = [];
    slots.forEach(function (rarity) {
      var id = pickOfRarity(run, rarity, picks);
      if (id) picks.push(id);
    });
    return picks.map(function (id) { return ED.makeCard(id); });
  };

  function heal(run, amount) {
    var healed = Math.min(run.maxHp - run.hp, amount);
    run.hp += healed;
    return healed;
  }
  ED.healRun = heal;

  ED.resolveRoomReward = function resolveRoomReward(run) {
    var c = run.combat;
    run.stats.foesDown += c.foes.length;
    run.stats.turns += c.turn;
    var isKing = c.kind === 'boss' && c.foes[0].id === 'hollow-king';
    var isBell = c.kind === 'boss' && c.foes[0].id === 'bell-warden';
    if (c.kind === 'boss') run.stats.bossesDown += 1;
    // Victory heals fire exactly once, whatever the room.
    var healed = 0;
    if (ED.hasRelic(run, 'wickkeepers-lantern')) healed += heal(run, 3);
    if ((c.kind === 'elite' || c.kind === 'boss') &&
        ED.hasRelic(run, 'blackwater-pearl')) healed += heal(run, 6);
    if (isKing) {
      run.result = 'won';
      run.screen = 'result';
      run.message = 'FLOOD SEALED — RUN WON';
      if (ED.audio) ED.audio.victory();
      return;
    }
    var gold = isBell ? 50 : c.kind === 'elite' ? 35 : 20;
    if (ED.hasRelic(run, 'miners-purse')) gold += 10;
    run.gold += gold;
    run.stats.goldEarned += gold;
    if (isBell) healed += heal(run, 20);
    var relic = null, relicGold = 0;
    if (c.kind === 'elite' || isBell) {
      relic = ED.randomUnownedRelic(run);
      if (relic) ED.grantRelic(run, relic);
      else { relicGold = 40; run.gold += 40; run.stats.goldEarned += 40; }
    }
    run.reward = {
      gold: gold, healed: healed, relic: relic, relicGold: relicGold,
      cards: ED.rollCardReward(run, c.kind),
      elite: c.kind === 'elite', bell: isBell,
    };
    run.screen = 'reward';
    if (ED.audio) ED.audio.reward();
  };
  ED.onCombatWon = ED.resolveRoomReward;

  // Take reward card i (or -1 to skip); it enters the deck at once.
  ED.takeReward = function takeReward(run, index) {
    if (run.screen !== 'reward' || !run.reward) return { ok: false };
    var wasBell = run.reward.bell;
    if (index >= 0 && run.reward.cards[index]) {
      run.deck.push(run.reward.cards[index]);
      run.message = ED.cardName(run.reward.cards[index]) +
        ' joins your deck (' + run.deck.length + ' cards).';
    } else {
      run.message = 'You leave the cards in the water.';
    }
    if (wasBell) {
      run.message = 'THE BELL FALLS. ' + run.message +
        ' Six floors remain, and the King is listening.';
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
