// map.js — the 9-floor mine route: 16 rooms, at most two choices a floor,
// every room joined to both choices below it, the Hollow King at the bottom.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  ED.ROUTE_PLAN = [
    ['battle'],
    ['battle', 'event'],
    ['shop', 'treasure'],
    ['elite', 'battle'],
    ['rest', 'treasure'],
    ['battle', 'event'],
    ['elite', 'battle'],
    ['rest'],
    ['boss'],
  ];

  ED.ROOM_LABEL = {
    battle: 'Battle', elite: 'ELITE', event: 'Event', shop: 'Shop',
    treasure: 'Treasure', rest: 'Rest', boss: 'HOLLOW KING',
  };

  ED.generateMineRoute = function generateMineRoute() {
    var floors = ED.ROUTE_PLAN.map(function (kinds, i) {
      return kinds.map(function (kind, col) {
        return { floor: i + 1, col: col, kind: kind, id: (i + 1) + '-' + col };
      });
    });
    return { floors: floors, totalFloors: floors.length };
  };

  // Rooms the player may enter next: the whole next floor, nothing else.
  ED.legalNextRooms = function legalNextRooms(run) {
    var next = run.floor + 1;
    if (next > run.route.totalFloors) return [];
    return run.route.floors[next - 1];
  };

  ED.roomById = function roomById(run, id) {
    for (var f = 0; f < run.route.floors.length; f++) {
      for (var c = 0; c < run.route.floors[f].length; c++) {
        if (run.route.floors[f][c].id === id) return run.route.floors[f][c];
      }
    }
    return null;
  };
})();
