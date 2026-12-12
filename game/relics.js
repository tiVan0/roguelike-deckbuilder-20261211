// relics.js — the 12 relics of Blackwater Descent: 1 starter the
// Wickkeeper carries down, 11 to find. No duplicates in a run; when the
// pool runs dry a relic reward becomes 40 gold instead.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  ED.RelicCatalog = [
    { id: 'wickkeepers-lantern', name: 'Wickkeeper’s Lantern', icon: 'lantern', start: true,
      text: 'Starter. Heal 3 HP after each combat victory.' },
    { id: 'brass-matchbox', name: 'Brass Matchbox', icon: 'match',
      text: 'Start each combat with 1 Wick.' },
    { id: 'oilskin-lens', name: 'Oilskin Lens', icon: 'lens',
      text: 'Burn from your cards and Wick bursts applies +1.' },
    { id: 'iron-thimble', name: 'Iron Thimble', icon: 'plate',
      text: 'Start each combat with 8 Block.' },
    { id: 'miners-purse', name: 'Miner’s Purse', icon: 'medal',
      text: 'Combat gold rewards +10.' },
    { id: 'spare-filament', name: 'Spare Filament', icon: 'sun',
      text: 'Turn 1 of each combat: +1 Energy.' },
    { id: 'charred-ledger', name: 'Charred Ledger', icon: 'compass',
      text: 'When Wick bursts, draw 1 card.' },
    { id: 'soot-filter', name: 'Soot Filter', icon: 'veil',
      text: 'Start each combat: Weak 1 to ALL foes.' },
    { id: 'rivet-charm', name: 'Rivet Charm', icon: 'rivet',
      text: 'Your first Skill each turn gains +3 Block.' },
    { id: 'ember-glass', name: 'Ember Glass', icon: 'flask',
      text: '+10 Max HP and heal 10 when gained.' },
    { id: 'bell-clapper', name: 'Bell Clapper', icon: 'bell',
      text: 'Your first Attack each combat: +5 damage on the first hit.' },
    { id: 'blackwater-pearl', name: 'Blackwater Pearl', icon: 'drop',
      text: 'Heal +6 after elite and boss victories.' },
  ];
  ED.RELIC_CATALOG = ED.RelicCatalog;

  ED.relicById = function relicById(id) {
    for (var i = 0; i < ED.RelicCatalog.length; i++) {
      if (ED.RelicCatalog[i].id === id) return ED.RelicCatalog[i];
    }
    return null;
  };

  ED.hasRelic = function hasRelic(run, id) {
    return run.relics.indexOf(id) >= 0;
  };

  // A random relic the run does not own yet, or null when all 12 are held.
  ED.randomUnownedRelic = function randomUnownedRelic(run) {
    var pool = ED.RelicCatalog.filter(function (r) { return !ED.hasRelic(run, r.id); });
    if (!pool.length) return null;
    return pool[Math.floor(run.rng() * pool.length)];
  };

  ED.grantRelic = function grantRelic(run, relic) {
    if (!relic || ED.hasRelic(run, relic.id)) return false;
    run.relics.push(relic.id);
    if (relic.id === 'ember-glass') {
      run.maxHp += 10;
      run.hp = Math.min(run.maxHp, run.hp + 10);
    }
    return true;
  };
})();
