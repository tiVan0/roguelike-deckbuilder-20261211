// Seeded random numbers (mulberry32). The game takes its seed from the
// run, so a run can be replayed exactly; screenshots use a fixed seed.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Whole number in [min, max] from rng().
export function rollInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// Pick one entry of `items` (plain array) using rng().
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

// Pick one entry of a weighted table [{w, ...}, ...] using rng().
export function pickWeighted(rng, table) {
  let total = 0;
  for (const row of table) total += row.w;
  let at = rng() * total;
  for (const row of table) {
    at -= row.w;
    if (at < 0) return row;
  }
  return table[table.length - 1];
}

// Fisher-Yates shuffle of a copy; the input array is left alone.
export function shuffled(rng, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
