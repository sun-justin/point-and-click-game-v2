// Sound: everything synthesised with Web Audio, no files. A soft pluck
// when Mira walks, a chime when a puzzle step lands, a low thud for a wrong
// lantern, and a little rising arpeggio when the sky lantern rises. The
// market hums underneath: a quiet pentatonic loop that never demands
// attention. Audio starts on the first click, as browsers require.
let context = null;
let humNodes = null;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    context = new AudioContext();
  } catch {
    context = null;
  }
  return context;
}

function tone(freq, when, dur, type, gainValue) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + when);
  gain.gain.linearRampToValueAtTime(gainValue, ctx.currentTime + when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + when);
  osc.stop(ctx.currentTime + when + dur + 0.05);
}

// Unlock audio on the first pointer press anywhere on the page.
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
  startMarketHum();
}

export function playWalkStep() {
  tone(220, 0, 0.08, 'sine', 0.03);
}

export function playPickup() {
  tone(660, 0, 0.12, 'triangle', 0.08);
  tone(880, 0.07, 0.15, 'triangle', 0.08);
}

export function playPuzzleSolved() {
  tone(523, 0, 0.18, 'triangle', 0.1);
  tone(659, 0.1, 0.18, 'triangle', 0.1);
  tone(784, 0.2, 0.3, 'triangle', 0.1);
}

export function playWrongLantern() {
  tone(160, 0, 0.25, 'sawtooth', 0.05);
  tone(120, 0.12, 0.3, 'sawtooth', 0.05);
}

export function playLanternLit() {
  tone(392, 0, 0.2, 'sine', 0.09);
  tone(523, 0.08, 0.25, 'sine', 0.09);
}

export function playWinFanfare() {
  const notes = [523, 659, 784, 1047, 784, 1047, 1319];
  notes.forEach((freq, i) => tone(freq, i * 0.14, 0.35, 'triangle', 0.1));
}

// The market hum: two detuned sines an octave apart, very quiet, plus a
// slow pentatonic pluck every few seconds. Started once, never restarted.
export function startMarketHum() {
  const ctx = ensureContext();
  if (!ctx || humNodes) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.015;
  gain.connect(ctx.destination);
  const a = ctx.createOscillator();
  const b = ctx.createOscillator();
  a.type = 'sine';
  b.type = 'sine';
  a.frequency.value = 110;
  b.frequency.value = 220.5;
  a.connect(gain);
  b.connect(gain);
  a.start();
  b.start();
  humNodes = { a, b, gain };
  const pentatonic = [261.6, 293.7, 329.6, 392, 440];
  let i = 0;
  const pluck = () => {
    if (!context) return;
    tone(pentatonic[i % pentatonic.length], 0, 0.9, 'sine', 0.02);
    i += 1;
    setTimeout(pluck, 2600 + Math.random() * 2000);
  };
  setTimeout(pluck, 1200);
}
