// The screenshot scenes behind ?shot=start|dimmed|breathing. Each one sets the real game
// state to a moment of the session — the bright opening, the dimmed middle with most pieces
// resting, and the closing breathing cue — so the frame is what a real session looks like,
// and the same seed always gives the same frame.

import { PIECES } from './config.js';
import { createBreathing } from './breathing.js';
import { SCREEN_BREATHING, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Set the game to the named scene and return the screen and breathing state to draw.
 * Any other name is the start.
 */
export function stageShot(name, game) {
  game.reset();
  if (name === 'dimmed') {
    // Four pieces resting, two still turned: the tide half-settled, the light well dimmed.
    for (let index = 0; index < PIECES; index += 1) {
      const piece = game.pieces[index];
      if (index < 4) {
        piece.angle = 0;
        piece.target = 0;
        piece.settled = true;
      } else {
        piece.angle = 0.7;
        piece.target = 0.7;
      }
    }
    game.elapsed = 150;
    game.screen = SCREEN_PLAY;
    return { screen: SCREEN_PLAY, breath: createBreathing() };
  }
  if (name === 'breathing') {
    // Every piece resting, the cue halfway through its first slow breath in.
    for (const piece of game.pieces) {
      piece.angle = 0;
      piece.target = 0;
      piece.settled = true;
    }
    game.elapsed = 220;
    game.screen = SCREEN_BREATHING;
    const breath = createBreathing();
    breath.elapsed = 2;
    return { screen: SCREEN_BREATHING, breath };
  }
  game.elapsed = 0;
  game.screen = SCREEN_TITLE;
  return { screen: SCREEN_TITLE, breath: createBreathing() };
}
