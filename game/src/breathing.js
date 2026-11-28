// The breathing cue that closes the session: slow breaths in and out, paced at four seconds
// in and six seconds out, for three breaths. The circle grows as the player breathes in and
// shrinks as they breathe out; the words say which, so the cue is clear without sound.

import { BREATH_CYCLES, BREATH_IN, BREATH_OUT } from './config.js';

/** The length of one full breath, in seconds. */
export const BREATH_CYCLE = BREATH_IN + BREATH_OUT;

/** A fresh breathing cue, at the very start of its first breath in. */
export function createBreathing() {
  return { elapsed: 0, cyclesDone: 0, finished: false };
}

/**
 * Advance the cue by `dt` seconds and describe this moment: whether to breathe in or out,
 * how full the circle should be (0 empty, 1 full), and which breath this is.
 */
export function stepBreathing(breath, dt) {
  if (breath.finished) return describeBreath(breath);
  breath.elapsed += dt;
  const cycleTime = breath.elapsed % BREATH_CYCLE;
  const cycleIndex = Math.floor(breath.elapsed / BREATH_CYCLE);
  if (cycleIndex >= BREATH_CYCLES) {
    breath.finished = true;
    breath.cyclesDone = BREATH_CYCLES;
    return describeBreath(breath);
  }
  breath.cyclesDone = cycleIndex;
  return describeBreath(breath, cycleTime);
}

function describeBreath(breath, cycleTime = 0) {
  if (breath.finished) {
    return { breathingIn: false, fullness: 0.15, label: 'Goodnight', breathNumber: BREATH_CYCLES, finished: true };
  }
  if (cycleTime < BREATH_IN) {
    return {
      breathingIn: true,
      fullness: 0.15 + 0.85 * (cycleTime / BREATH_IN),
      label: 'Breathe in',
      breathNumber: breath.cyclesDone + 1,
      finished: false,
    };
  }
  const outTime = cycleTime - BREATH_IN;
  return {
    breathingIn: false,
    fullness: 1 - 0.85 * (outTime / BREATH_OUT),
    label: 'Breathe out',
    breathNumber: breath.cyclesDone + 1,
    finished: false,
  };
}

/** The pace line shown under the breathing circle, so the timing is plain to read. */
export function breathPaceText() {
  return `${BREATH_IN} seconds in · ${BREATH_OUT} seconds out · ${BREATH_CYCLES} slow breaths`;
}
