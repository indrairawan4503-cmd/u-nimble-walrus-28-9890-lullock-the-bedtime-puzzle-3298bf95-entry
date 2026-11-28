// Input: mouse drag turns a piece by the pointer's own turn around the disc, arrow keys
// nudge the selected piece, and Space / Enter / R / M do the quiet jobs. Every action is
// reported as a small event the main loop reads once per frame.

import { DISC, NUDGE_DEGREES } from './config.js';

export const ACTION_BEGIN = 1;
export const ACTION_RESTART = 2;
export const ACTION_MUTE = 4;
export const ACTION_NUDGE_LEFT = 8;
export const ACTION_NUDGE_RIGHT = 16;

/** Listen on `canvas` and report the player's actions. `toLogical` maps a pointer to the field. */
export function createInput(canvas, toLogical) {
  let actions = 0;
  let dragging = null;
  let lastPointerAngle = 0;
  const dragMoves = [];

  function pointerAngle(event) {
    const point = toLogical(event.clientX, event.clientY);
    return Math.atan2(point.y - DISC.y, point.x - DISC.x);
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event.clientX, event.clientY);
    dragging = { x: point.x, y: point.y };
    lastPointerAngle = pointerAngle(event);
    dragMoves.length = 0;
    dragMoves.push({ x: point.x, y: point.y, angle: lastPointerAngle });
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    const point = toLogical(event.clientX, event.clientY);
    dragMoves.push({ x: point.x, y: point.y, fromAngle: lastPointerAngle, toAngle: angle });
    lastPointerAngle = angle;
  });

  function endDrag() {
    dragging = null;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.repeat && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_BEGIN;
      event.preventDefault();
    } else if (event.key === 'r' || event.key === 'R') {
      actions |= ACTION_RESTART;
    } else if (event.key === 'm' || event.key === 'M') {
      actions |= ACTION_MUTE;
    } else if (event.key === 'ArrowLeft') {
      actions |= ACTION_NUDGE_LEFT;
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      actions |= ACTION_NUDGE_RIGHT;
      event.preventDefault();
    }
  });

  return {
    /** The actions since the last read, cleared by reading. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The drag segments since the last read, cleared by reading. */
    takeDragMoves() {
      const taken = dragMoves.splice(0, dragMoves.length);
      return taken;
    },
    /** True while the pointer is held down on the canvas. */
    isDragging() {
      return dragging !== null;
    },
    /** The key that turns a piece by one gentle nudge, in degrees. */
    nudgeDegrees: NUDGE_DEGREES,
  };
}
