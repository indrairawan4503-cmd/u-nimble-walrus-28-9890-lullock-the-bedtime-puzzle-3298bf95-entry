// Gentle rotation: a piece never snaps or spins. It eases toward where the player turned
// it, at a slow capped speed, so every turn feels unhurried and nothing ever startles.

import { TURN_SPEED } from './config.js';
import { angleDifference, toRadians } from './pieces.js';

/** Ease one piece toward its target angle over `dt` seconds, at the gentle capped speed. */
export function easePieceRotation(piece, dt) {
  const currentDegrees = (piece.angle * 180) / Math.PI;
  const targetDegrees = (piece.target * 180) / Math.PI;
  const diff = angleDifference(currentDegrees, targetDegrees);
  if (diff === 0) return;
  const step = Math.sign(diff) * Math.min(Math.abs(diff), TURN_SPEED * dt);
  piece.angle = toRadians(currentDegrees + step);
}

/** Ease every unsettled piece toward its target. Settled pieces are locked and never move. */
export function easeAllRotations(pieces, dt) {
  for (const piece of pieces) {
    if (!piece.settled) easePieceRotation(piece, dt);
  }
}

/** Turn a piece's target by `degrees` (positive turns clockwise), unless it has settled. */
export function turnPieceTarget(piece, degrees) {
  if (piece.settled) return;
  piece.target = toRadians(((piece.target * 180) / Math.PI + degrees) % 360);
}

/** Drag a piece by the pointer's own turn around the disc centre. */
export function dragPieceTarget(piece, fromAngle, toAngle) {
  if (piece.settled) return;
  const delta = angleDifference((fromAngle * 180) / Math.PI, (toAngle * 180) / Math.PI);
  turnPieceTarget(piece, delta);
}
