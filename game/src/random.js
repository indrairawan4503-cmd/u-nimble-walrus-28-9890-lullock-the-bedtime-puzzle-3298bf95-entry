// A small seeded random source, so one seed always shuffles the tide the same way.
// Mulberry32: short, deterministic, and good enough for a bedtime puzzle.

/** Create a random-number source from an integer seed. */
export function createRandom(seed) {
  let state = seed >>> 0;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }
  return {
    /** A float in [0, 1). */
    next,
    /** A float in [min, max). */
    range(min, max) {
      return min + next() * (max - min);
    },
    /** An integer in [min, max). */
    integer(min, max) {
      return min + Math.floor(next() * (max - min));
    },
  };
}
