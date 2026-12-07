// Tiny WebAudio sound effects, synthesised in code: no audio files, no network.
// Every sound is a short envelope over an oscillator, created on first user gesture.
export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  /** Play a short tone: frequency in Hz, seconds long, 'sine'|'triangle'|'square'. */
  function tone(freq, seconds, type, gainValue, when = 0) {
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const start = ctx.currentTime + when;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  }

  return {
    /** A soft paper-and-wood click when something is picked up. */
    pickup() {
      tone(660, 0.09, 'triangle', 0.12);
      tone(990, 0.12, 'triangle', 0.08, 0.06);
    },
    /** A dull knock for a locked or useless action. */
    knock() {
      tone(140, 0.12, 'sine', 0.16);
      tone(110, 0.14, 'sine', 0.12, 0.09);
    },
    /** A bright brass chime when a puzzle step succeeds. */
    chime() {
      tone(523, 0.25, 'sine', 0.12);
      tone(784, 0.35, 'sine', 0.1, 0.08);
      tone(1047, 0.4, 'sine', 0.08, 0.16);
    },
    /** The match strike and the lamp catching: a soft whoosh of light. */
    ignite() {
      tone(220, 0.3, 'sawtooth', 0.05);
      tone(440, 0.5, 'triangle', 0.1, 0.12);
      tone(880, 0.8, 'sine', 0.12, 0.25);
      tone(1320, 0.9, 'sine', 0.08, 0.4);
    },
    /** A page turn for the notebook. */
    page() {
      tone(300, 0.06, 'triangle', 0.05);
      tone(420, 0.08, 'triangle', 0.04, 0.05);
    },
  };
}
