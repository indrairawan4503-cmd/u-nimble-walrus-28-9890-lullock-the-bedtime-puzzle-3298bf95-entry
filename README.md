# Lullock — Settle the Tide to Sleep

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/indrairawan4503-cmd/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-entry/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/indrairawan4503-cmd/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-entry/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A bedtime puzzle that dims you to sleep. One session, one slow puzzle: six
torn-paper tide pieces form a calm shoreline, each turned out of place. Drag a
piece to turn it gently — or nudge it with the arrow keys — until its wave joins
the single spiral round the disc. As pieces settle, the dusk sinks to deep blue
and the soft pad quiets. When the last piece rests, a short breathing cue closes
the session: breathe in for 4 seconds, out for 6, three slow breaths, then
goodnight.

No score, no timer, no fail state, no fast action. Just the tide, settling.

## Play

Serve `game/` with any static server (or `node serve.ts`) and open
`game/index.html` in desktop Chrome. No install, no network.

- **Drag** a tide piece to turn it; **← →** nudge the glowing piece.
- A piece settles when its wave lines up, with a soft chime. All six settled
  and the breathing cue begins.
- **M** mutes the sound. **R** begins a new tide after goodnight.

## Source

One clear job per file, named for what it does:

- `game/src/config.js` — tuning numbers and the dusk palette
- `game/src/random.js` — the seeded shuffle
- `game/src/pieces.js` — the tide pieces and settling
- `game/src/rotation.js` — gentle turning, never a snap
- `game/src/dimming.js` — the slow sink from dusk to deep blue
- `game/src/audio.js` — soft original WebAudio tones, no audio files
- `game/src/breathing.js` — the 4s-in / 6s-out closing cue
- `game/src/render.js` — painting the sky, tide and words
- `game/src/input.js` — mouse drag and keyboard
- `game/src/shots.js` — the three screenshot scenes
- `game/src/main.js` — boot and the one loop
