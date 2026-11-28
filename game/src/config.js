// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// The whole palette is a low-contrast dusk: soft peach and lavender at the start, sinking to
// deep blue by the end, always readable as it darkens.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The tide disc: its centre, the sand island in the middle, and the outer shore. */
export const DISC = { x: 640, y: 392, island: 74, shore: 238 };

/** One puzzle, six torn-paper tide pieces, each a 60-degree wedge of the disc. */
export const PIECES = 6;
export const WEDGE = (Math.PI * 2) / PIECES;

/** A piece settles when its turn is this close to home, in degrees, then locks softly. */
export const SETTLE_DEGREES = 5;

/** The gentlest turn: the fastest a piece ever rotates, in degrees per second. */
export const TURN_SPEED = 42;
/** How far one arrow-key nudge turns the selected piece, in degrees. */
export const NUDGE_DEGREES = 2;

/** The breathing cue that closes the session: slow breaths in and out, in seconds. */
export const BREATH_IN = 4;
export const BREATH_OUT = 6;
export const BREATH_CYCLES = 3;

/** Seconds of quiet between the last piece settling and the breathing cue. */
export const SETTLE_PAUSE = 1.6;

/** How much of the dim comes from settled pieces, and how much from time passing. */
export const DIM = { fromPieces: 0.82, fromTime: 0.18, timeSeconds: 240 };

export const PALETTE = {
  // Brighter opening dusk.
  skyTopBright: '#f7c9a8',
  skyBottomBright: '#c9a8d8',
  seaBright: '#7fa8c9',
  sandBright: '#e8d5b0',
  // Deep blue end of the session.
  skyTopDim: '#141c3a',
  skyBottomDim: '#1d2a52',
  seaDim: '#2c4a72',
  sandDim: '#5a5f7d',
  // Torn-paper tide pieces: soft, low-contrast, one hue each.
  piece: ['#e8a88f', '#d99ab0', '#a89cc9', '#8fb4c9', '#93c2b2', '#e3c491'],
  pieceSettled: ['#f2c4a8', '#e8b4c4', '#c2b4de', '#a8c8de', '#aed8c8', '#f0dcae'],
  ink: '#f4efe6',
  inkDim: '#c9d2e8',
  muted: '#8d93a8',
  moon: '#f6ead0',
};

/** The one font the game uses: the system's own, so nothing is fetched. */
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
