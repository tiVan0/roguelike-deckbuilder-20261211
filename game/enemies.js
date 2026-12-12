// enemies.js — the 14 foes of the flooded mine: 10 normal, 2 elite, and
// two bosses (the Bell Warden at floor 6, the two-phase Hollow King at
// floor 12). Each foe repeats a readable intent cycle; the intent shown
// is always the action it will take next, numbers included.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  function atk(dmg, hits, name, after) {
    var it = { kind: 'attack', dmg: dmg, hits: hits || 1, name: name || 'ATTACK' };
    if (after) { it.weakAfter = after.weak || 0; it.vulnAfter = after.vuln || 0; }
    return it;
  }
  function grd(block, name, strengthAfter) {
    return { kind: 'guard', block: block, name: name || 'GUARD', strengthAfter: strengthAfter || 0 };
  }
  function hexWeak(n, name) { return { kind: 'hex', weak: n, name: name || 'HEX' }; }
  function hexVuln(n, name) { return { kind: 'hex', vuln: n, name: name || 'HEX' }; }
  function buff(n, name) { return { kind: 'strength', strength: n, name: name || 'STOKE' }; }
  function grdAtk(block, dmg, name) {
    return { kind: 'guardAttack', block: block, dmg: dmg, hits: 1, name: name || 'TOLL' };
  }

  ED.EnemyCatalog = [
    { id: 'soot-mite', name: 'Soot Mite', tier: 'normal', hp: 18, art: 'mite',
      cycle: [atk(5, 1, 'NIP'), atk(7, 1, 'BITE')] },
    { id: 'drowned-rat', name: 'Drowned Rat', tier: 'normal', hp: 22, art: 'rat',
      cycle: [atk(4, 2, 'GNASH'), grd(6, 'BURROW'), atk(9, 1, 'LUNGE')] },
    { id: 'wick-leech', name: 'Wick Leech', tier: 'normal', hp: 26, art: 'leech',
      cycle: [atk(6, 1, 'LATCH'), atk(4, 1, 'SIPHON', { weak: 1 }), atk(8, 1, 'DRAIN')] },
    { id: 'rust-diver', name: 'Rust Diver', tier: 'normal', hp: 30, art: 'diver',
      cycle: [grd(8, 'SEALED'), atk(11, 1, 'HARPOON'), atk(7, 1, 'CHAIN LASH')] },
    { id: 'oil-husk', name: 'Oil Husk', tier: 'normal', hp: 34, art: 'husk',
      cycle: [atk(8, 1, 'SWING'), atk(6, 1, 'SLICK', { vuln: 1 }), atk(12, 1, 'CRUSH')] },
    { id: 'bell-bat', name: 'Bell Bat', tier: 'normal', hp: 24, art: 'bat',
      cycle: [atk(3, 3, 'FLURRY'), grd(5, 'ROOST'), atk(10, 1, 'DIVE')] },
    { id: 'chain-dredger', name: 'Chain Dredger', tier: 'normal', hp: 42, art: 'dredger',
      cycle: [atk(12, 1, 'ANCHOR DROP'), grd(10, 'HAUL IN'), atk(7, 2, 'CHAIN SWEEP')] },
    { id: 'lantern-eel', name: 'Lantern Eel', tier: 'normal', hp: 36, art: 'eel',
      cycle: [atk(10, 1, 'LURE BITE'), hexWeak(1, 'DARKEN'), atk(6, 2, 'COIL SNAP')] },
    { id: 'crown-scavenger', name: 'Crown Scavenger', tier: 'normal', hp: 44, art: 'scavenger',
      cycle: [grd(10, 'HOARD', 1), atk(13, 1, 'SCEPTER'), atk(8, 2, 'SCRABBLE')] },
    { id: 'blackwater-choir', name: 'Blackwater Choir', tier: 'normal', hp: 40, art: 'choir',
      cycle: [hexVuln(1, 'DIRGE'), atk(5, 3, 'CRESCENDO'), grd(12, 'HARMONY')] },
    { id: 'iron-undertaker', name: 'Iron Undertaker', tier: 'elite', hp: 82, art: 'undertaker',
      cycle: [grd(14, 'COFFIN LID'), atk(16, 1, 'SHOVEL'), atk(6, 3, 'NAIL DOWN'), atk(12, 1, 'LAST RITES', { weak: 1 })] },
    { id: 'furnace-widow', name: 'Furnace Widow', tier: 'elite', hp: 88, art: 'widow',
      cycle: [atk(10, 1, 'SCALD', { vuln: 1 }), atk(7, 2, 'STEAM JETS'), buff(2, 'STOKE'), atk(19, 1, 'BOILER BURST')] },
    { id: 'bell-warden', name: 'Bell Warden', tier: 'boss', hp: 90, art: 'bellwarden',
      cycle: [grd(12, 'MUFFLED'), atk(12, 1, 'TOLL'), atk(5, 3, 'PEAL'), atk(18, 1, 'DEATH KNELL')] },
    { id: 'hollow-king', name: 'Hollow King', tier: 'boss', hp: 140, art: 'king',
      phaseAt: 70,
      cycle: [atk(12, 1, 'CROWN SWEEP'), grd(14, 'FLOODGATE'), atk(7, 2, 'CHAIN RAIN'), atk(17, 1, 'SOVEREIGN')],
      cycle2: [atk(6, 3, 'DROWNING COURT'), grdAtk(12, 10, 'BLACK TIDE'), atk(21, 1, 'CROWN CRUSH')] },
  ];
  ED.ENEMY_CATALOG = ED.EnemyCatalog;

  ED.enemyById = function enemyById(id) {
    for (var i = 0; i < ED.EnemyCatalog.length; i++) {
      if (ED.EnemyCatalog[i].id === id) return ED.EnemyCatalog[i];
    }
    return null;
  };

  // Encounter groups by room key "floor-col"; "/" options in the design
  // are the arrays here, picked once by the run's seeded RNG. Normal foes
  // on floors 7-10 gain +4 HP (hpBonus), applied at spawn.
  ED.ENCOUNTERS = {
    '1-0': [['soot-mite', 'drowned-rat'], ['wick-leech']],
    '1-1': [['soot-mite', 'drowned-rat'], ['wick-leech']],
    '1-2': [['soot-mite', 'drowned-rat'], ['wick-leech']],
    '2-1': [['rust-diver'], ['soot-mite', 'bell-bat']],
    '3-0': [['oil-husk', 'soot-mite'], ['rust-diver', 'bell-bat']],
    '3-2': [['iron-undertaker']],
    '6-1': [['bell-warden']],
    '7-0': [['chain-dredger', 'bell-bat'], ['lantern-eel', 'oil-husk']],
    '7-2': [['chain-dredger', 'bell-bat'], ['lantern-eel', 'oil-husk']],
    '8-1': [['furnace-widow']],
    '9-0': [['chain-dredger', 'soot-mite', 'bell-bat']],
    '9-1': [['crown-scavenger', 'lantern-eel']],
    '9-2': [['blackwater-choir', 'oil-husk']],
    '10-1': [['crown-scavenger', 'blackwater-choir']],
    '12-1': [['hollow-king']],
  };

  ED.spawnEnemy = function spawnEnemy(id, floor) {
    var def = ED.enemyById(id);
    var bonus = def.tier === 'normal' && floor >= 7 && floor <= 10 ? 4 : 0;
    return {
      id: def.id, name: def.name, tier: def.tier, art: def.art,
      hp: def.hp + bonus, maxHp: def.hp + bonus, block: 0,
      burn: 0, vuln: 0, weak: 0, strength: 0,
      intentIndex: 0, phase: 1, alive: true,
    };
  };

  ED.enemyIntent = function enemyIntent(foe) {
    var def = ED.enemyById(foe.id);
    var cycle = (foe.phase === 2 && def.cycle2) ? def.cycle2 : def.cycle;
    return cycle[foe.intentIndex % cycle.length];
  };

  // One-line intent label with the numbers the player must plan around.
  // Attack numbers already include the foe's Strength and Weak.
  ED.intentLabel = function intentLabel(foe) {
    var it = ED.enemyIntent(foe);
    if (it.kind === 'attack' || it.kind === 'guardAttack') {
      var per = ED.previewHit(it.dmg, foe.strength, foe.weak, 0);
      var label = 'ATTACK ' + per + (it.hits > 1 ? '×' + it.hits : '');
      if (it.kind === 'guardAttack') label = 'GUARD ' + it.block + ' · ' + label;
      if (it.weakAfter) label += ' · WEAK ' + it.weakAfter;
      if (it.vulnAfter) label += ' · VULN ' + it.vulnAfter;
      return label;
    }
    if (it.kind === 'guard') {
      return 'GUARD ' + it.block + (it.strengthAfter ? ' · STR +' + it.strengthAfter : '');
    }
    if (it.kind === 'hex') {
      return it.weak ? 'HEX · WEAK ' + it.weak : 'HEX · VULN ' + it.vuln;
    }
    if (it.kind === 'strength') return 'STR +' + it.strength;
    return it.name;
  };

  ED.intentIsAttack = function intentIsAttack(foe) {
    var k = ED.enemyIntent(foe).kind;
    return k === 'attack' || k === 'guardAttack';
  };

  // True when Burn will kill this foe at the start of its turn, before
  // it can act — the UI strikes its intent through ("BURNS OUT").
  ED.foeBurnsOut = function foeBurnsOut(foe) {
    return foe.alive && foe.burn >= foe.hp && foe.burn > 0;
  };
})();
