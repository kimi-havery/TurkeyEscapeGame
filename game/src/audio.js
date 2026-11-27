// Tiny synthesised sounds for Turkey Escape: no audio files, everything is
// a WebAudio oscillator, so the game loads nothing over the network.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    ctx = new AudioContext();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensureContext();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freqFrom, freqTo, seconds, kind, loudness) {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;
  osc.type = kind;
  osc.frequency.setValueAtTime(freqFrom, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), now + seconds);
  gain.gain.setValueAtTime(loudness, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

export function playJump() {
  tone(280, 640, 0.16, 'sine', 0.12);
}

export function playCorn() {
  tone(880, 880, 0.09, 'triangle', 0.14);
  setTimeout(() => tone(1318, 1318, 0.12, 'triangle', 0.12), 70);
}

export function playHit() {
  tone(180, 60, 0.25, 'square', 0.16);
}

export function playDash() {
  tone(500, 900, 0.12, 'sawtooth', 0.07);
}

export function playCaught() {
  [392, 311, 233, 175].forEach((freq, i) => {
    setTimeout(() => tone(freq, freq * 0.9, 0.22, 'triangle', 0.16), i * 170);
  });
}

export function playEscaped() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    setTimeout(() => tone(freq, freq, 0.18, 'triangle', 0.15), i * 110);
  });
}

export function playClick() {
  tone(660, 660, 0.05, 'sine', 0.08);
}
