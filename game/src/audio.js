// audio.js — WebAudio oscillator sounds only: no audio files, no network.
// Clank (place part), crack (beam snaps), rumble (quake), whoosh (wind), chime (medal).
let ctx = null;
function ac() {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, vol, slideTo) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, a.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.12, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g); g.connect(a.destination);
    o.start(); o.stop(a.currentTime + dur);
  } catch (e) { /* audio unavailable: game stays silent */ }
}
export const sounds = {
  place() { tone(520, 0.09, 'square', 0.08); tone(780, 0.07, 'sine', 0.06); },
  crack() { tone(180, 0.16, 'sawtooth', 0.14, 60); },
  rumble() { tone(55, 0.9, 'sawtooth', 0.16, 38); tone(90, 0.7, 'triangle', 0.1, 50); },
  whoosh() { tone(300, 0.5, 'sine', 0.08, 900); },
  chime() { tone(880, 0.25, 'sine', 0.1); setTimeout(() => tone(1320, 0.35, 'sine', 0.1), 140); },
  click() { tone(660, 0.05, 'square', 0.05); },
};
