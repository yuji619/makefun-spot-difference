// Tiny WebAudio synth — every sound is made here, nothing is loaded.
let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  found(combo = 0) {
    const base = 523 * Math.pow(2, Math.min(combo, 8) / 12);
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.22, 'sine', 0.16);
    tone(base * 2, 0.14, 0.3, 'triangle', 0.1);
  },
  wrong() { tone(196, 0, 0.18, 'square', 0.07); tone(147, 0.09, 0.24, 'square', 0.07); },
  hint() { tone(880, 0, 0.14, 'sine', 0.12); tone(1175, 0.1, 0.2, 'sine', 0.12); },
  tick() { tone(1046, 0, 0.05, 'sine', 0.06); },
  win() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      tone(f, i * 0.13, 0.34, 'triangle', 0.15));
  },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.3, 'triangle', 0.12)); },
};
