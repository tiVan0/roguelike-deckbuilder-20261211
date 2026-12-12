// enemies.js — the 11 foes of the flooded mine: 8 normal, 2 elite, and the
// Hollow King, a two-phase boss. Each foe repeats a readable intent cycle;
// the intent shown is always the action it will take next.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  function atk(dmg, hits, name) { return { kind: 'attack', dmg: dmg, hits: hits || 1, name: name || 'STRIKE' }; }
  function grd(block, name) { return { kind: 'guard', block: block, name: name || 'GUARD' }; }
  function hex(weak) { return { kind: 'hex', weak: weak, name: 'HEX' }; }
  function drain(dmg, heal) { return { kind: 'drain', dmg: dmg, hits: 1, heal: heal, name: 'DRAIN' }; }

  ED.ENEMY_CATALOG = [
    { id: 'gloom-mite', name: 'Gloom Mite', tier: 'normal', hp: 18, art: 'mite',
      cycle: [atk(5, 1, 'NIP'), atk(7, 1, 'BITE')] },
    { id: 'coal-rat', name: 'Coal Rat', tier: 'normal', hp: 22, art: 'rat',
      cycle: [atk(6, 1, 'GNASH'), grd(5, 'BURROW')] },
    { id: 'rust-warden', name: 'Rust Warden', tier: 'normal', hp: 34, art: 'warden',
      cycle: [grd(8, 'PLATE UP'), atk(10, 1, 'HAMMER')] },
    { id: 'drowned-miner', name: 'Drowned Miner', tier: 'normal', hp: 30, art: 'miner',
      cycle: [atk(8, 1, 'SWING'), hex(1)] },
    { id: 'soot-bat', name: 'Soot Bat', tier: 'normal', hp: 24, art: 'bat',
      cycle: [atk(3, 2, 'FLURRY'), grd(6, 'ROOST')] },
    { id: 'pump-leech', name: 'Pump Leech', tier: 'normal', hp: 30, art: 'leech',
      cycle: [drain(7, 3), atk(9, 1, 'LATCH')] },
    { id: 'chain-diver', name: 'Chain Diver', tier: 'normal', hp: 42, art: 'diver',
      cycle: [atk(10, 1, 'CHAIN LASH'), grd(10, 'ANCHOR'), atk(14, 1, 'HARPOON')] },
    { id: 'slag-eel', name: 'Slag Eel', tier: 'normal', hp: 38, art: 'eel',
      cycle: [hex(1), atk(6, 2, 'COIL SNAP')] },
    { id: 'bell-diver', name: 'Bell Diver', tier: 'elite', hp: 72, art: 'belldiver',
      cycle: [atk(12, 1, 'BELL TOLL'), grd(10, 'SEALED'), atk(18, 1, 'DEPTH CHARGE')] },
    { id: 'boiler-widow', name: 'Boiler Widow', tier: 'elite', hp: 82, art: 'widow',
      cycle: [atk(4, 3, 'STEAM JETS'), grd(12, 'IRON SKIRT'), atk(16, 1, 'SCALD')] },
    { id: 'hollow-king', name: 'Hollow King', tier: 'boss', hp: 140, art: 'king',
      phaseAt: 70,
      cycle: [atk(12, 1, 'CROWN SWEEP'), grd(12, 'FLOODGATE'), atk(5, 3, 'CHAIN RAIN')],
      cycle2: [atk(18, 1, 'CROWN CRUSH'), grd(8, 'BLACK TIDE'), atk(7, 3, 'DROWNING COURT')] },
  ];

  ED.enemyById = function enemyById(id) {
    for (var i = 0; i < ED.ENEMY_CATALOG.length; i++) {
      if (ED.ENEMY_CATALOG[i].id === id) return ED.ENEMY_CATALOG[i];
    }
    return null;
  };

  // Encounter pools by floor and room kind. Each entry is one possible foe
  // group; the run's seeded RNG picks one.
  ED.ENCOUNTERS = {
    '1-battle': [['gloom-mite'], ['coal-rat']],
    '2-battle': [['rust-warden'], ['drowned-miner']],
    '4-battle': [['soot-bat', 'gloom-mite'], ['pump-leech']],
    '4-elite': [['bell-diver']],
    '6-battle': [['chain-diver', 'gloom-mite'], ['slag-eel', 'coal-rat']],
    '7-battle': [['rust-warden', 'pump-leech']],
    '7-elite': [['boiler-widow']],
    '9-boss': [['hollow-king']],
  };

  ED.spawnEnemy = function spawnEnemy(id) {
    var def = ED.enemyById(id);
    return {
      id: def.id, name: def.name, tier: def.tier, art: def.art,
      hp: def.hp, maxHp: def.hp, block: 0,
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
  ED.intentLabel = function intentLabel(foe) {
    var it = ED.enemyIntent(foe);
    if (it.kind === 'attack' || it.kind === 'drain') {
      var per = ED.previewHit(it.dmg, foe.strength, foe.weak, 0);
      return it.name + ' ' + per + (it.hits > 1 ? '×' + it.hits : '');
    }
    if (it.kind === 'guard') return it.name + ' ' + it.block;
    if (it.kind === 'hex') return it.name + ' · WEAK ' + it.weak;
    return it.name;
  };

  ED.intentIsAttack = function intentIsAttack(foe) {
    var k = ED.enemyIntent(foe).kind;
    return k === 'attack' || k === 'drain';
  };
})();
