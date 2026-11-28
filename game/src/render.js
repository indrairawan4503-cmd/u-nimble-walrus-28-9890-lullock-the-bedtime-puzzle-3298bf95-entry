// Painting: the whole scene is drawn on one canvas — the dusk sky, the stars, the moon,
// the torn-paper tide disc with its spiral wave, and the words on every screen. Nothing here
// decides rules; it only shows the state the game hands it, at the current dim level.

import { DISC, FIELD, FONT, PALETTE, PIECES, WEDGE } from './config.js';
import { blendColour, starAlphaFor } from './dimming.js';
import { createRandom } from './random.js';
import { breathPaceText } from './breathing.js';
import { spiralRadius } from './pieces.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHING = 'breathing';
export const SCREEN_GOODNIGHT = 'goodnight';

/** Build a renderer for `canvas`, with its own fixed star field. */
export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const stars = [];
  const random = createRandom(20261129);
  for (let index = 0; index < 110; index += 1) {
    stars.push({
      x: random.range(20, FIELD.width - 20),
      y: random.range(16, 300),
      radius: random.range(0.8, 2.2),
      twinkle: random.range(0, Math.PI * 2),
    });
  }

  function fitCanvas() {
    const ratio = window.devicePixelRatio || 1;
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale * ratio);
    canvas.height = Math.round(FIELD.height * scale * ratio);
    canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
    context.setTransform((canvas.width / FIELD.width) * 1, 0, 0, canvas.height / FIELD.height, 0, 0);
  }

  function drawSky(dim, time) {
    const top = blendColour(PALETTE.skyTopBright, PALETTE.skyTopDim, dim);
    const bottom = blendColour(PALETTE.skyBottomBright, PALETTE.skyBottomDim, dim);
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);

    // Stars come out only as the session dims, and twinkle slowly, never flash.
    const starAlpha = starAlphaFor(dim);
    if (starAlpha > 0.01) {
      for (const star of stars) {
        const twinkle = 0.75 + 0.25 * Math.sin(time * 0.6 + star.twinkle);
        context.globalAlpha = starAlpha * twinkle;
        context.fillStyle = '#e8ecf7';
        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    }

    // A low, pale moon that the dimming never hides.
    context.globalAlpha = 0.95;
    context.fillStyle = PALETTE.moon;
    context.beginPath();
    context.arc(1120, 96, 44, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 0.18;
    context.beginPath();
    context.arc(1120, 96, 62, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
  }

  function drawWedge(piece, dim) {
    // The paper wedge itself stays in its home sector, so the disc is always whole; only
    // its printed wave turns. Build the wedge path once and reuse it as a clip for the wave.
    const start = piece.homeAngle;
    const steps = piece.edge.length - 1;
    const wedgePath = new Path2D();
    for (let point = 0; point <= steps; point += 1) {
      const angle = start + (point / steps) * WEDGE;
      const radius = DISC.shore + piece.edge[point];
      const x = DISC.x + Math.cos(angle) * radius;
      const y = DISC.y + Math.sin(angle) * radius;
      if (point === 0) wedgePath.moveTo(x, y);
      else wedgePath.lineTo(x, y);
    }
    for (let point = steps; point >= 0; point -= 1) {
      const angle = start + (point / steps) * WEDGE;
      const x = DISC.x + Math.cos(angle) * DISC.island;
      const y = DISC.y + Math.sin(angle) * DISC.island;
      wedgePath.lineTo(x, y);
    }
    wedgePath.closePath();
    context.fillStyle = piece.settled
      ? blendColour(piece.settledColour, PALETTE.seaDim, dim * 0.55)
      : blendColour(piece.colour, PALETTE.seaDim, dim * 0.55);
    context.fill(wedgePath);
    context.strokeStyle = 'rgba(244, 239, 230, 0.35)';
    context.lineWidth = 1.5;
    context.stroke(wedgePath);

    // The spiral wave and foam dot turn with the piece, clipped to its own sector: turned
    // away, the wave is cut short at the sector's edge; at home, it joins its neighbours.
    const waveStart = piece.homeAngle + piece.angle;
    context.save();
    context.clip(wedgePath);

    // A pale seam at the pattern's own zero: at home it hides on the sector's edge; turned
    // away, it stands inside the wedge and shows plainly how far the piece has to go back.
    context.beginPath();
    context.moveTo(DISC.x + Math.cos(waveStart) * (DISC.island + 4), DISC.y + Math.sin(waveStart) * (DISC.island + 4));
    context.lineTo(DISC.x + Math.cos(waveStart) * (DISC.shore - 4), DISC.y + Math.sin(waveStart) * (DISC.shore - 4));
    context.strokeStyle = piece.settled ? 'rgba(246, 234, 208, 0.0)' : 'rgba(244, 239, 230, 0.45)';
    context.lineWidth = 2;
    context.stroke();

    context.beginPath();
    for (let point = 0; point <= 24; point += 1) {
      const local = (point / 24) * WEDGE;
      const angle = waveStart + local;
      const radius = spiralRadius(local);
      const x = DISC.x + Math.cos(angle) * radius;
      const y = DISC.y + Math.sin(angle) * radius;
      if (point === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.strokeStyle = piece.settled ? 'rgba(246, 234, 208, 0.95)' : 'rgba(244, 239, 230, 0.55)';
    context.lineWidth = piece.settled ? 4 : 2.5;
    context.stroke();

    // The foam dot: at home the six dots sit in a neat ring around the shore.
    const foamAngle = waveStart + piece.foamAngle;
    context.beginPath();
    context.arc(
      DISC.x + Math.cos(foamAngle) * piece.foamRadius,
      DISC.y + Math.sin(foamAngle) * piece.foamRadius,
      piece.settled ? 9 : 7,
      0,
      Math.PI * 2,
    );
    context.fillStyle = piece.settled ? 'rgba(246, 234, 208, 0.95)' : 'rgba(244, 239, 230, 0.6)';
    context.fill();
    context.restore();
  }

  function drawDisc(state) {
    // The sandy shore ring the pieces sit in.
    context.beginPath();
    context.arc(DISC.x, DISC.y, DISC.shore + 16, 0, Math.PI * 2);
    context.fillStyle = blendColour(PALETTE.sandBright, PALETTE.sandDim, state.dim);
    context.fill();
    context.beginPath();
    context.arc(DISC.x, DISC.y, DISC.shore + 16, 0, Math.PI * 2);
    context.strokeStyle = 'rgba(244, 239, 230, 0.25)';
    context.lineWidth = 2;
    context.stroke();

    for (const piece of state.pieces) drawWedge(piece, state.dim);

    // The sand island in the middle, with a small still pool where the spiral begins.
    context.beginPath();
    context.arc(DISC.x, DISC.y, DISC.island, 0, Math.PI * 2);
    context.fillStyle = blendColour(PALETTE.sandBright, PALETTE.sandDim, state.dim);
    context.fill();
    context.beginPath();
    context.arc(DISC.x, DISC.y, 34, 0, Math.PI * 2);
    context.fillStyle = blendColour(PALETTE.seaBright, PALETTE.seaDim, state.dim);
    context.fill();
    context.beginPath();
    context.arc(DISC.x, DISC.y, 34, 0, Math.PI * 2);
    context.strokeStyle = 'rgba(244, 239, 230, 0.5)';
    context.lineWidth = 2;
    context.stroke();

    // The selected piece gets a soft ring, so the keyboard player can see their piece.
    if (state.selected && !state.selected.settled) {
      const piece = state.selected;
      const start = piece.homeAngle;
      context.beginPath();
      context.arc(DISC.x, DISC.y, DISC.shore + 7, start + 0.04, start + WEDGE - 0.04);
      context.strokeStyle = 'rgba(246, 234, 208, 0.9)';
      context.lineWidth = 3;
      context.stroke();
    }
  }

  function text(message, x, y, size, colour, align = 'left', weight = 400) {
    context.font = `${weight} ${size}px ${FONT}`;
    context.fillStyle = colour;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(message, x, y);
  }

  function drawHeader(state) {
    const ink = blendColour(PALETTE.ink, PALETTE.inkDim, state.dim);
    text('Lullock', 48, 78, 52, ink, 'left', 300);
    text('the bedtime puzzle that dims you to sleep', 48, 108, 19, blendColour('#e8dcc8', PALETTE.muted, state.dim));
    // Pieces resting: soft dots, never a score.
    const label = state.settled === PIECES ? 'The tide is still' : `${state.settled} of ${PIECES} pieces resting`;
    text(label, 48, 148, 18, blendColour('#efe6d4', PALETTE.muted, state.dim));
    for (let index = 0; index < PIECES; index += 1) {
      context.beginPath();
      context.arc(48 + index * 26, 168, 7, 0, Math.PI * 2);
      context.fillStyle = index < state.settled ? '#f6ead0' : 'rgba(244, 239, 230, 0.28)';
      context.fill();
    }
    text(state.muted ? 'Sound off  ·  press M for sound' : 'Sound on  ·  press M to mute', 1232, 180, 15, blendColour('#e8dcc8', PALETTE.muted, state.dim), 'right');
  }

  function drawHint(state) {
    const colour = blendColour('#efe6d4', PALETTE.muted, state.dim);
    if (state.screen === SCREEN_TITLE) {
      text('Drag a piece to turn it — settle every wave, and the night will dim around you.', 640, 668, 20, colour, 'center');
      text('Click or press Space to begin  ·  ← → nudge the glowing piece', 640, 696, 16, blendColour('#e8dcc8', PALETTE.muted, state.dim), 'center');
    } else if (state.screen === SCREEN_PLAY) {
      text('Turn each piece until its wave joins the spiral. Nothing to win — just settle.', 640, 668, 18, colour, 'center');
    }
  }

  function drawBreathing(state) {
    // A deep veil over the settled tide, then the breathing circle on top.
    context.fillStyle = 'rgba(16, 22, 48, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const breath = state.breath;
    const radius = 52 + 118 * breath.fullness;
    const glow = context.createRadialGradient(640, 330, radius * 0.2, 640, 330, radius * 1.5);
    glow.addColorStop(0, 'rgba(246, 234, 208, 0.28)');
    glow.addColorStop(1, 'rgba(246, 234, 208, 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.beginPath();
    context.arc(640, 330, radius, 0, Math.PI * 2);
    context.fillStyle = 'rgba(246, 234, 208, 0.92)';
    context.fill();
    context.beginPath();
    context.arc(640, 330, radius + 14, 0, Math.PI * 2);
    context.strokeStyle = 'rgba(246, 234, 208, 0.5)';
    context.lineWidth = 2;
    context.stroke();
    text(breath.label, 640, 560, 44, '#f4efe6', 'center', 300);
    text(breathPaceText(), 640, 596, 18, '#c9d2e8', 'center');
    if (!breath.finished) text(`Breath ${breath.breathNumber} of 3`, 640, 626, 16, '#8d93a8', 'center');
  }

  function drawGoodnight() {
    context.fillStyle = 'rgba(12, 17, 40, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text('Goodnight.', 640, 330, 56, '#f4efe6', 'center', 300);
    text('The tide is still. Sleep well.', 640, 378, 22, '#c9d2e8', 'center');
    text('Press R to begin again', 640, 424, 16, '#8d93a8', 'center');
  }

  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  return {
    /** Paint the whole scene for this state. */
    draw(state) {
      fitCanvas();
      drawSky(state.dim, state.elapsed);
      drawDisc(state);
      drawHeader(state);
      if (state.screen === SCREEN_TITLE || state.screen === SCREEN_PLAY) drawHint(state);
      if (state.screen === SCREEN_BREATHING) drawBreathing(state);
      if (state.screen === SCREEN_GOODNIGHT) drawGoodnight();
    },
  };
}
