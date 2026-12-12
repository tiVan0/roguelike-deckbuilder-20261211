// relics.js — the 8 relics of Blackwater Descent. No duplicates in a run.
// Each hooks one simple moment: combat start, applying Burn, victory, rest.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  ED.RELIC_CATALOG = [
    { id: 'brass-compass', name: 'Brass Compass', icon: 'compass', start: true,
      text: 'Draw +1 card on the first turn of each combat.' },
    { id: 'sealed-lens', name: 'Sealed Lens', icon: 'lens',
      text: 'Start each combat with 1 Wick.' },
    { id: 'rivet-charm', name: 'Rivet Charm', icon: 'rivet',
      text: 'Start each combat with 5 Block.' },
    { id: 'coal-medal', name: 'Coal Medal', icon: 'medal',
      text: 'Start each combat with 1 Strength.' },
    { id: 'oilskin', name: 'Oilskin', icon: 'drop',
      text: 'The first Burn you apply each turn applies +1 Burn.' },
    { id: 'salvage-bell', name: 'Salvage Bell', icon: 'bell',
      text: 'Combat victory grants +8 Gold.' },
    { id: 'pump-seal', name: 'Pump Seal', icon: 'seal',
      text: 'Heal 3 HP after each combat victory.' },
    { id: 'glass-reservoir', name: 'Glass Reservoir', icon: 'flask',
      text: 'Resting heals +6 extra HP.' },
  ];

  ED.relicById = function relicById(id) {
    for (var i = 0; i < ED.RELIC_CATALOG.length; i++) {
      if (ED.RELIC_CATALOG[i].id === id) return ED.RELIC_CATALOG[i];
    }
    return null;
  };

  ED.hasRelic = function hasRelic(run, id) {
    return run.relics.indexOf(id) >= 0;
  };

  // A random relic the run does not own yet, or null when all 8 are held.
  ED.randomUnownedRelic = function randomUnownedRelic(run) {
    var pool = ED.RELIC_CATALOG.filter(function (r) { return !ED.hasRelic(run, r.id); });
    if (!pool.length) return null;
    return pool[Math.floor(run.rng() * pool.length)];
  };

  ED.grantRelic = function grantRelic(run, relic) {
    if (!relic || ED.hasRelic(run, relic.id)) return false;
    run.relics.push(relic.id);
    return true;
  };
})();
