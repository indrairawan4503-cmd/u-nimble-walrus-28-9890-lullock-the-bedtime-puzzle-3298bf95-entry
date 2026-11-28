// Boot and the one loop: input is read every frame, the tide advances in fixed 1/60 s
// steps, and the renderer paints what is there. One session, one puzzle: title, then the
// slow turning, then the breathing cue, then goodnight. No score, no timer, no fail state.
//
// ?seed=N fixes the tide's shuffle. ?shot=start|dimmed|breathing (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady.

import { FIELD, PIECES, SETTLE_PAUSE, STEP } from './config.js';
import { createRandom } from './random.js';
import { allSettled, createTidePieces, pieceAtPoint, settledCount, settlePieces } from './pieces.js';
import { dragPieceTarget, easeAllRotations, turnPieceTarget } from './rotation.js';
import { dimLevelFor } from './dimming.js';
import { createTideAudio } from './audio.js';
import { createBreathing, stepBreathing } from './breathing.js';
import { ACTION_BEGIN, ACTION_MUTE, ACTION_NUDGE_LEFT, ACTION_NUDGE_RIGHT, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_BREATHING, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createTideAudio();
const renderer = createRenderer(canvas);

/** Map a pointer on the page to the 1280x720 field the game thinks in. */
function toLogical(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

/** The whole session in one object, so the shots can stage it and the loop can run it. */
const game = {
  pieces: [],
  selected: null,
  screen: SCREEN_TITLE,
  elapsed: 0,
  dim: 0,
  breath: createBreathing(),
  breathState: null,
  settleTimer: 0,
  muted: false,

  reset() {
    this.pieces = createTidePieces(createRandom(seed));
    this.selected = this.pieces[0] ?? null;
    this.screen = SCREEN_TITLE;
    this.elapsed = 0;
    this.dim = 0;
    this.breath = createBreathing();
    this.breathState = null;
    this.settleTimer = 0;
  },

  /** What the renderer needs, in one plain object. */
  view() {
    return {
      pieces: this.pieces,
      selected: this.selected,
      screen: this.screen,
      elapsed: this.elapsed,
      dim: this.dim,
      settled: settledCount(this.pieces),
      muted: this.muted,
      breath: this.breathState ?? { breathingIn: true, fullness: 0.15, label: 'Breathe in', breathNumber: 1, finished: false },
    };
  },
};

game.reset();

function announce(message) {
  status.textContent = message;
}

function refreshDim() {
  game.dim = dimLevelFor(settledCount(game.pieces), PIECES, game.elapsed);
  audio.setDim(game.dim);
}

function beginSession() {
  if (game.screen !== SCREEN_TITLE) return;
  audio.ensure();
  game.screen = SCREEN_PLAY;
  announce('The tide is yours. Drag a piece to turn it, gently.');
}

function restartSession() {
  audio.ensure();
  game.reset();
  game.screen = SCREEN_PLAY;
  announce('A new tide. Turn each piece until its wave joins the spiral.');
}

function runShot(name) {
  const staged = stageShot(name, game);
  game.screen = staged.screen;
  game.breath = staged.breath;
  game.breathState = stepBreathing(game.breath, 0);
  refreshDim();
  // The breathing shot staged its cue mid-breath; hold that exact moment for the picture.
  if (name === 'breathing') game.breathState = stepBreathing(game.breath, 0);
  let painted = 0;
  function paint() {
    renderer.draw(game.view());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, toLogical);
  let dragPiece = null;
  let accumulator = 0;
  let last = performance.now();

  function selectPieceAt(x, y) {
    const found = pieceAtPoint(game.pieces, x, y);
    if (found && !found.settled) game.selected = found;
    return found;
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      game.muted = audio.toggleMuted();
      announce(game.muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_BEGIN) {
      audio.ensure();
      if (game.screen === SCREEN_TITLE) beginSession();
    }
    if (actions & ACTION_RESTART) {
      if (game.screen === SCREEN_GOODNIGHT || game.screen === SCREEN_BREATHING) restartSession();
    }
    if (actions & ACTION_NUDGE_LEFT && game.selected) {
      audio.ensure();
      if (game.screen === SCREEN_TITLE) beginSession();
      turnPieceTarget(game.selected, -input.nudgeDegrees);
    }
    if (actions & ACTION_NUDGE_RIGHT && game.selected) {
      audio.ensure();
      if (game.screen === SCREEN_TITLE) beginSession();
      turnPieceTarget(game.selected, input.nudgeDegrees);
    }
  }

  function handleDrag() {
    for (const move of input.takeDragMoves()) {
      // A move without a previous angle is the grab: pick up the piece under the pointer.
      if (move.fromAngle === undefined) {
        audio.ensure();
        if (game.screen === SCREEN_TITLE) beginSession();
        dragPiece = selectPieceAt(move.x, move.y);
        continue;
      }
      if (dragPiece && game.screen === SCREEN_PLAY) {
        dragPieceTarget(dragPiece, move.fromAngle, move.toAngle);
      }
    }
    if (!input.isDragging()) dragPiece = null;
  }

  function step() {
    game.elapsed += STEP;
    if (game.screen === SCREEN_PLAY) {
      easeAllRotations(game.pieces, STEP);
      const settledNow = settlePieces(game.pieces);
      for (const piece of settledNow) {
        void piece;
        audio.chime();
      }
      if (settledNow.length > 0) {
        const resting = settledCount(game.pieces);
        announce(resting === PIECES ? 'Every piece is resting. The tide is still.' : `${resting} of ${PIECES} pieces resting.`);
      }
      refreshDim();
      if (allSettled(game.pieces)) {
        game.settleTimer += STEP;
        if (game.settleTimer >= SETTLE_PAUSE) {
          game.screen = SCREEN_BREATHING;
          game.breath = createBreathing();
          game.breathState = stepBreathing(game.breath, 0);
          announce('The tide is still. Breathe in, slowly, for four seconds. Breathe out for six.');
        }
      }
    } else if (game.screen === SCREEN_BREATHING) {
      game.breathState = stepBreathing(game.breath, STEP);
      refreshDim();
      if (game.breath.finished) {
        game.screen = SCREEN_GOODNIGHT;
        announce('Goodnight. The tide is still. Sleep well.');
      }
    } else {
      refreshDim();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleDrag();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw(game.view());
  }

  // Leaving the tab simply lets the tide wait; nothing here is timed or lost.
  announce('Lullock. Press Space or click to begin the tide.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
