let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(v: boolean) { enabled = v; }

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const C = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function blip(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.06) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g); g.connect(c.destination);
  o.start(); o.stop(c.currentTime + dur + 0.02);
}

export const sfx = {
  move() { blip(320, 0.09, 'triangle', 0.05); },
  capture() { blip(180, 0.14, 'square', 0.045); },
  check() { blip(520, 0.12, 'sine', 0.06); setTimeout(() => blip(660, 0.12, 'sine', 0.05), 90); },
  good() { blip(660, 0.10, 'sine', 0.06); setTimeout(() => blip(880, 0.14, 'sine', 0.05), 100); },
  bad() { blip(200, 0.18, 'sawtooth', 0.04); },
  win() { [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.18, 'sine', 0.055), i * 120)); },
};
