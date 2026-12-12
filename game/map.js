// map.js — the 12-floor branching mine: 30 rooms in three columns
// (L/C/R), one room visited per floor, steps to the same or a neighbouring
// column. The Bell Warden waits at floor 6, the Hollow King at floor 12;
// both are visible from the first step, so the road ahead is always known.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  // null = no room in that column. Columns are 0 (L), 1 (C), 2 (R).
  ED.ROUTE_PLAN = [
    ['battle', 'battle', 'battle'],      // 1
    ['event', 'battle', 'event'],        // 2
    ['battle', 'shop', 'elite'],         // 3
    ['treasure', 'event', 'treasure'],   // 4
    ['rest', 'rest', 'rest'],            // 5
    [null, 'boss', null],                // 6  Bell Warden
    ['battle', 'event', 'battle'],       // 7
    ['shop', 'elite', 'shop'],           // 8
    ['battle', 'battle', 'battle'],      // 9
    ['treasure', 'battle', 'treasure'],  // 10
    [null, 'rest', null],                // 11
    [null, 'boss', null],                // 12 Hollow King
  ];

  ED.ROOM_LABEL = {
    battle: 'Battle', elite: 'ELITE', event: 'Event', shop: 'Shop',
    treasure: 'Treasure', rest: 'Rest', boss: 'BOSS',
  };

  ED.buildTwelveFloorMap = function buildTwelveFloorMap() {
    var floors = ED.ROUTE_PLAN.map(function (kinds, i) {
      var rooms = [];
      kinds.forEach(function (kind, col) {
        if (!kind) return;
        rooms.push({
          floor: i + 1, col: col, kind: kind, id: (i + 1) + '-' + col,
          bossId: kind === 'boss' ? (i + 1 === 6 ? 'bell-warden' : 'hollow-king') : null,
        });
      });
      return rooms;
    });
    var nodes = 0;
    floors.forEach(function (f) { nodes += f.length; });
    return { floors: floors, totalFloors: floors.length, nodes: nodes };
  };
  ED.generateMineRoute = ED.buildTwelveFloorMap;

  // Rooms the player may enter next: next floor, same or neighbouring
  // column (a lone centre room joins every column, and vice versa).
  ED.legalNextRooms = function legalNextRooms(run) {
    var next = run.floor + 1;
    if (next > run.route.totalFloors) return [];
    var rooms = run.route.floors[next - 1];
    if (!run.path.length) return rooms.slice();
    var here = ED.roomById(run, run.path[run.path.length - 1]);
    return rooms.filter(function (room) {
      return Math.abs(room.col - here.col) <= 1;
    });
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
