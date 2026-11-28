// Dimming: the session's slow sink from dusk into deep blue night. The light level follows
// the settled pieces first, and the passing minutes second, so the scene only ever grows
// darker — smoothly, never in a jump — and the sound quiets along with it.

import { DIM } from './config.js';

/** The dim level, 0 for the bright opening and 1 for the deep-blue end. */
export function dimLevelFor(settledPieces, totalPieces, elapsedSeconds) {
  const fromPieces = totalPieces === 0 ? 0 : (settledPieces / totalPieces) * DIM.fromPieces;
  const fromTime = Math.min(1, elapsedSeconds / DIM.timeSeconds) * DIM.fromTime;
  return Math.min(1, fromPieces + fromTime);
}

/** Blend two hex colours by `amount` (0 keeps `from`, 1 takes `to`). */
export function blendColour(from, to, amount) {
  const f = parseHex(from);
  const t = parseHex(to);
  const mix = (a, b) => Math.round(a + (b - a) * amount);
  return `rgb(${mix(f[0], t[0])}, ${mix(f[1], t[1])}, ${mix(f[2], t[2])})`;
}

function parseHex(hex) {
  const clean = hex.replace('#', '');
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

/** How loud the room is at this dim level: full at the opening, a hush by the end. */
export function volumeFor(dim) {
  return 1 - dim * 0.72;
}

/** How bright the stars are at this dim level: none at the opening, out by the end. */
export function starAlphaFor(dim) {
  return Math.max(0, dim - 0.25) / 0.75;
}
