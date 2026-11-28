// The tide pieces: six torn-paper wedges that make one calm shoreline. Each wedge stays in
// its own home sector, so the disc is always whole; what turns is the wave printed on it —
// a segment of one spiral round the disc, with a foam dot riding it. Each piece starts
// turned away from home, and the player turns it back. When a piece's turn is close enough
// to home it settles: it locks softly, its wave joins the ring, and the session grows a
// little dimmer and quieter. There is no wrong move and no fail state.

import { DISC, PALETTE, PIECES, SETTLE_DEGREES, WEDGE } from './config.js';

/** How many torn-edge wobbles each wedge's outer edge carries. */
const EDGE_POINTS = 14;
/** The spiral wave drawn on every piece: one segment of a single spiral round the disc. */
const SPIRAL_TURNS = 1;

/** Turn an angle in degrees into radians. */
export function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/** The smallest signed turn, in degrees, from `from` to `to` (between -180 and 180). */
export function angleDifference(from, to) {
  let diff = (to - from) % 360;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff;
}

/** Build the six pieces, each turned away from home by a seeded shuffle. */
export function createTidePieces(random) {
  const pieces = [];
  for (let index = 0; index < PIECES; index += 1) {
    // Every piece starts turned by a generous, unhurried amount: never home already, yet
    // never so far that its wave leaves its own sector entirely.
    let startTurn = random.range(22, 40) * (random.next() < 0.5 ? -1 : 1);
    // A fixed torn edge per piece, so its paper edge never changes shape as it turns.
    const edge = [];
    for (let point = 0; point <= EDGE_POINTS; point += 1) {
      edge.push(random.range(-7, 7));
    }
    // One foam dot per piece, riding at a fixed local angle: at home the six dots sit in a
    // neat ring; turned away, the ring is broken.
    pieces.push({
      index,
      homeAngle: index * WEDGE,
      angle: toRadians(startTurn),
      target: toRadians(startTurn),
      settled: false,
      colour: PALETTE.piece[index % PALETTE.piece.length],
      settledColour: PALETTE.pieceSettled[index % PALETTE.pieceSettled.length],
      edge,
      foamAngle: WEDGE * 0.5,
      foamRadius: DISC.shore - 34,
    });
  }
  return pieces;
}

/** How far, in degrees, a piece still is from home. */
export function degreesFromHome(piece) {
  return Math.abs(angleDifference((piece.angle * 180) / Math.PI, 0));
}

/** Settle every piece close enough to home: snap it home, lock it, and say which settled. */
export function settlePieces(pieces) {
  const settledNow = [];
  for (const piece of pieces) {
    if (piece.settled) continue;
    if (degreesFromHome(piece) <= SETTLE_DEGREES) {
      piece.angle = 0;
      piece.target = 0;
      piece.settled = true;
      settledNow.push(piece);
    }
  }
  return settledNow;
}

/** How many pieces are resting. */
export function settledCount(pieces) {
  let count = 0;
  for (const piece of pieces) if (piece.settled) count += 1;
  return count;
}

/** True when every piece has settled and the tide is still. */
export function allSettled(pieces) {
  return settledCount(pieces) === pieces.length;
}

/** The piece under a point on the disc, or null when the point is off the tide. Each wedge
 *  keeps its home sector, so the piece is found by the sector the point sits in. */
export function pieceAtPoint(pieces, x, y) {
  const dx = x - DISC.x;
  const dy = y - DISC.y;
  const distance = Math.hypot(dx, dy);
  if (distance < DISC.island || distance > DISC.shore + 14) return null;
  let pointerAngle = Math.atan2(dy, dx);
  if (pointerAngle < 0) pointerAngle += Math.PI * 2;
  for (const piece of pieces) {
    const rel = (((pointerAngle - piece.homeAngle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (rel < WEDGE) return piece;
  }
  return null;
}

/** The spiral wave's radius at a local angle inside a wedge, so settled pieces join one spiral. */
export function spiralRadius(localAngle) {
  const fraction = localAngle / WEDGE;
  return DISC.island + 26 + fraction * (DISC.shore - DISC.island - 52) * SPIRAL_TURNS;
}
