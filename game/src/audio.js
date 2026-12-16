// Procedural WebAudio sounds: chimes for finds, a thud for misses, fanfares.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFind(combo) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8));
  tone(base, 0, 0.35, "sine", 0.2);
  tone(base * 1.5, 0.07, 0.4, "sine", 0.16);
  tone(base * 2, 0.14, 0.5, "triangle", 0.12);
}

export function playMiss() {
  tone(150, 0, 0.22, "square", 0.07);
  tone(110, 0.05, 0.26, "square", 0.06);
}

export function playHint() {
  tone(880, 0, 0.3, "triangle", 0.12);
  tone(1174, 0.12, 0.35, "triangle", 0.1);
}

export function playTick() { tone(1046, 0, 0.08, "sine", 0.06); }

export function playWin() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.55, "triangle", 0.16));
}

export function playLose() {
  [392, 370, 349, 311].forEach((f, i) => tone(f, i * 0.2, 0.5, "sine", 0.14));
}
