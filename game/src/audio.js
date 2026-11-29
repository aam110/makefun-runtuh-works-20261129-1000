// RUNTUH WORKS — WebAudio bleeps (oscillator only, no audio files).
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function blip(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g); g.connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  place() { blip(520, 0.08, 'triangle', 0.06); },
  snap() { blip(880, 0.06, 'square', 0.04); },
  breakBeam() { blip(180, 0.25, 'sawtooth', 0.09, -120); },
  collapse() { blip(90, 0.6, 'sawtooth', 0.1, -50); blip(60, 0.8, 'triangle', 0.08, -30); },
  wind() { blip(300, 0.4, 'sine', 0.03, 220); },
  win() { blip(523, 0.15, 'triangle', 0.08); setTimeout(() => blip(659, 0.15, 'triangle', 0.08), 140); setTimeout(() => blip(784, 0.3, 'triangle', 0.09), 280); },
};
