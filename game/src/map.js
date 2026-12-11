// The floor map: rows of rooms the run walks through, ending at the boss.
// A map is plain data: rows of nodes, each node knowing which nodes of the
// next row it reaches. The player stands on one node and may only move to
// a node the current one reaches.

import { MAP_ROWS } from './config.js';
import { makeRng, pick } from './random.js';

// One room. `row`/`col` place it in the grid; `next` lists node ids of the
// following row this room connects to; `visited` marks the road taken.
export function makeMap(seed) {
  const rng = makeRng(seed);
  const rows = MAP_ROWS.map((types, row) =>
    types.map((type, col) => ({
      id: `r${row}c${col}`,
      row,
      col,
      type,
      next: [],
      visited: false,
    })),
  );
  // Link each node to one or two nodes of the next row, within one column.
  for (let row = 0; row < rows.length - 1; row++) {
    const below = rows[row + 1];
    for (const node of rows[row]) {
      // Nodes within one column; when the next row is narrower (the boss
      // row has a single node), fall back to the nearest node of that row.
      let near = below.filter((b) => Math.abs(b.col - node.col) <= 1);
      if (near.length === 0) {
        const closest = Math.min(...below.map((b) => Math.abs(b.col - node.col)));
        near = below.filter((b) => Math.abs(b.col - node.col) === closest);
      }
      const first = pick(rng, near);
      node.next.push(first.id);
      // A second link half the time, so the map branches instead of forcing
      // a single road.
      if (near.length > 1 && rng() < 0.5) {
        const second = pick(rng, near.filter((b) => b.id !== first.id));
        node.next.push(second.id);
      }
    }
    // Every node of the next row must be reachable from somewhere, or the
    // map would strand the player: link orphans back to a node above.
    for (const node of below) {
      const reached = rows[row].some((n) => n.next.includes(node.id));
      if (!reached) {
        const above = rows[row].filter((n) => Math.abs(n.col - node.col) <= 1);
        pick(rng, above).next.push(node.id);
      }
    }
  }
  return { rows, currentId: null };
}

// The rooms the player may enter next: every room of the first row while
// the run has not started, else the rooms the current room reaches.
export function availableRooms(map) {
  if (map.currentId === null) return map.rows[0].slice();
  const current = findNode(map, map.currentId);
  return current.next.map((id) => findNode(map, id));
}

// Step onto a room; returns the room entered.
export function enterRoom(map, nodeId) {
  const node = findNode(map, nodeId);
  node.visited = true;
  map.currentId = nodeId;
  return node;
}

export function findNode(map, nodeId) {
  for (const row of map.rows) {
    for (const node of row) if (node.id === nodeId) return node;
  }
  return null;
}

// How far through the floor the run is (0 = just started, 1 = boss done).
export function mapProgress(map) {
  if (map.currentId === null) return 0;
  const node = findNode(map, map.currentId);
  return (node.row + 1) / map.rows.length;
}
