// Soft original sound, made live with WebAudio: no audio files, nothing fetched. A low,
// slow two-note pad hums underneath the whole session, and a single soft chime sounds when a
// piece settles. Both fade with the dimming, so the session quiets as it darkens. Sound only
// starts after the player's first gesture, as browsers require.

import { volumeFor } from './dimming.js';

/** Build the tide's sound. Nothing plays until `ensure()` runs on a user gesture. */
export function createTideAudio() {
  let context = null;
  let padGain = null;
  let muted = false;
  let dim = 0;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') void context.resume();
      return true;
    }
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      padGain = context.createGain();
      padGain.gain.value = 0;
      padGain.connect(context.destination);
      // Two slow sine voices a fifth apart, through one soft low-pass, like a held breath.
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      filter.connect(padGain);
      for (const [frequency, level] of [
        [174.61, 0.05],
        [261.63, 0.032],
      ]) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        const voiceGain = context.createGain();
        voiceGain.gain.value = level;
        voice.connect(voiceGain);
        voiceGain.connect(filter);
        voice.start();
      }
      // A slow swell in and out, so the pad breathes instead of sitting still.
      const swell = context.createOscillator();
      swell.type = 'sine';
      swell.frequency.value = 0.08;
      const swellGain = context.createGain();
      swellGain.gain.value = 0.012;
      swell.connect(swellGain);
      swellGain.connect(padGain.gain);
      swell.start();
      applyVolume();
      return true;
    } catch {
      return false;
    }
  }

  function applyVolume() {
    if (!context || !padGain) return;
    const level = muted ? 0 : 0.9 * volumeFor(dim);
    padGain.gain.setTargetAtTime(level, context.currentTime, 1.2);
  }

  return {
    /** Start (or resume) sound after a gesture. Safe to call any number of times. */
    ensure,
    /** Tell the sound how dim the session is, so it can quiet along with the light. */
    setDim(nextDim) {
      dim = nextDim;
      applyVolume();
    },
    /** One soft chime when a piece settles: a high sine that fades away slowly. */
    chime() {
      if (!context || muted) return;
      try {
        const now = context.currentTime;
        const tone = context.createOscillator();
        tone.type = 'sine';
        tone.frequency.value = 659.25;
        const gain = context.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.09 * volumeFor(dim), now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        tone.connect(gain);
        gain.connect(context.destination);
        tone.start(now);
        tone.stop(now + 2.5);
      } catch {
        // A chime that cannot play is simply skipped; the game goes on quietly.
      }
    },
    /** Silence everything (and remember it) or bring the pad back. Returns the new state. */
    toggleMuted() {
      muted = !muted;
      applyVolume();
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
