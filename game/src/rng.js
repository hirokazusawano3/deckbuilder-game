// rng.js — deterministic seeded randomness for SCRAPFORGE.
//
// Every run is built from one seed string: the map, the encounters,
// the card rewards and the shop stock all draw from streams derived
// from that seed, so a seed always replays the same run and the title
// screen can offer a "daily seed" and seed sharing.

/** Hash a seed string into a 32-bit integer (FNV-1a). */
export function hashSeed(text) {
  let h = 0x811c9dc5;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: a small, fast, good-enough PRNG stream. */
export function makeStream(seedText) {
  let a = hashSeed(seedText);
  const next = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    /** Float in [0, 1). */
    float: next,
    /** Integer in [min, max] inclusive. */
    int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    },
    /** True with probability p. */
    chance(p) {
      return next() < p;
    },
    /** One element of arr. */
    pick(arr) {
      return arr[Math.floor(next() * arr.length)];
    },
    /** n distinct elements of arr (or fewer if arr is short). */
    sample(arr, n) {
      const pool = [...arr];
      const out = [];
      while (pool.length > 0 && out.length < n) {
        out.push(pool.splice(Math.floor(next() * pool.length), 1)[0]);
      }
      return out;
    },
    /** A weighted pick: entries are [value, weight] pairs. */
    weighted(pairs) {
      let total = 0;
      for (const [, w] of pairs) total += w;
      let roll = next() * total;
      for (const [value, w] of pairs) {
        roll -= w;
        if (roll <= 0) return value;
      }
      return pairs[pairs.length - 1][0];
    },
    /** In-place Fisher–Yates shuffle; returns the array. */
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
  };
}

/** The seed for today's daily run, e.g. "FORGE-2026-12-13". */
export function dailySeed(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `FORGE-${y}-${m}-${d}`;
}
