// Small sounds, made on the spot with the Web Audio oscillator — no files, no
// network. A soft click for a hotspot, a two-note chime for picking something up,
// and a warm rising chord when the lamp is lit. Silent when audio is unavailable.

let audioContext = null;

function context() {
  if (audioContext !== null) return audioContext;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (AudioContext === undefined) return null;
    audioContext = new AudioContext();
    return audioContext;
  } catch {
    return null;
  }
}

/** Play one short note: a sine tone that fades out over `seconds`. */
function note(frequency, seconds, delay, gain) {
  const ctx = context();
  if (ctx === null) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const oscillator = ctx.createOscillator();
    const amplifier = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    const start = ctx.currentTime + delay;
    amplifier.gain.setValueAtTime(0.0001, start);
    amplifier.gain.exponentialRampToValueAtTime(gain, start + 0.02);
    amplifier.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(amplifier);
    amplifier.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  } catch {
    // A browser that refuses audio leaves the game silent, never broken.
  }
}

/** A soft click when a hotspot answers. */
export function playClick() {
  note(520, 0.12, 0, 0.08);
}

/** A two-note chime when Wren picks something up. */
export function playPickup() {
  note(660, 0.18, 0, 0.1);
  note(880, 0.24, 0.09, 0.1);
}

/** A warm rising chord when the lamp is lit. */
export function playLight() {
  note(392, 0.5, 0, 0.1);
  note(523, 0.5, 0.12, 0.1);
  note(659, 0.7, 0.24, 0.12);
}
