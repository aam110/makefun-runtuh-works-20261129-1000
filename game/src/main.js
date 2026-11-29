// RUNTUH WORKS — game entry: canvas loop + ?shot=N staging for screenshots.
// Free play: build with the toolbar, trigger quakes, watch structures fall.
import { buildArena } from './arenas.js';
import { render, PLAY_W } from './render.js';
import { bindInput, syncToolbar } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotParam = params.get('shot');
const seed = Number(params.get('seed') || 1);

const state = {
  tool: 'beam', used: {}, paused: false, showVectors: true,
  annotations: [], results: false, flash: '', arenaId: 1,
  resetArena() { loadArena(this.arenaId); },
  nextArena() { loadArena(this.arenaId % 4 + 1); },
};
const worldRef = { current: null };

function loadArena(id) {
  state.arenaId = id;
  state.used = {};
  worldRef.current = buildArena(id, PLAY_W, 720);
  worldRef.current.rng = (() => { let a = seed * 7919 + id * 104729; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
  state.annotations = id === 1
    ? [{ x: 345, y: 300, text: 'JOINT LEMAH — lantai 3', dx: 120, dy: -40 }, { x: 470, y: 420, text: 'JALUR BEBAN ↓ menara', dx: 110, dy: 30 }]
    : [];
  state.results = false;
  document.getElementById('arena-name').textContent = worldRef.current.arena.name;
  document.getElementById('arena-goal').textContent = worldRef.current.arena.goal;
  syncToolbar(state);
}

bindInput(canvas, state, worldRef);

document.querySelectorAll('#toolbar button').forEach((b) => {
  b.addEventListener('click', () => { state.tool = b.dataset.tool; syncToolbar(state); sfx.place(); });
});
document.getElementById('btn-quake').addEventListener('click', () => {
  worldRef.current.quake = worldRef.current.quake > 0 ? 0 : 1; sfx.collapse();
});
document.getElementById('btn-reset').addEventListener('click', () => state.resetArena());
document.getElementById('btn-pause').addEventListener('click', () => { state.paused = !state.paused; });
document.querySelectorAll('#arenas button').forEach((b) => {
  b.addEventListener('click', () => loadArena(Number(b.dataset.arena)));
});

if (shotParam !== null) {
  // Screenshot mode: stage the shot deterministically, render once, signal ready.
  const staged = stageShot(Number(shotParam));
  worldRef.current = staged.world;
  Object.assign(state, staged.state);
  state.arenaId = staged.world.arenaId;
  document.getElementById('arena-name').textContent = staged.world.arena.name;
  document.getElementById('arena-goal').textContent = staged.world.arena.goal;
  render(ctx, staged.world, state, 12.5);
  window.__shotReady = true;
  window.__shotInfo = {
    shot: Number(shotParam), arena: staged.world.arena.name,
    broken: staged.world.brokenCount, links: staged.world.standingLinks(),
    maxStress: +staged.world.maxStress().toFixed(3),
  };
} else {
  loadArena(1);
  let last = performance.now(), acc = 0, t = 0;
  let lastBroken = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    if (!state.paused) {
      acc += dt;
      while (acc >= 1 / 60) { worldRef.current.step(1 / 60); acc -= 1 / 60; }
      if (worldRef.current.brokenCount > lastBroken) { sfx.breakBeam(); lastBroken = worldRef.current.brokenCount; }
      if (worldRef.current.brokenCount > 12 && lastBroken < 13) sfx.collapse();
    }
    render(ctx, worldRef.current, state, t);
    if (state.flash) {
      ctx.fillStyle = 'rgba(20,20,30,0.85)'; ctx.fillRect(300, 90, 340, 34);
      ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 15px sans-serif'; ctx.fillText(state.flash, 316, 112);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
