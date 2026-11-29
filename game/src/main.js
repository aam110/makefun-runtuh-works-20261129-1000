// main.js — RUNTUH WORKS: boots the canvas, runs the verlet world at 60 fps,
// wires toolbar / arena tabs / sliders / keyboard, and stages ?shot= scenes
// for screenshots (deterministic: same seed, same frame, every load).
import { buildArena, ARENAS } from './world.js';
import { render } from './render.js';
import { shotForQuery } from './shots.js';
import { sounds } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const isShot = params.has('shot');

let current = 0;
let world, arena, focus, annotations = null, screen = 'play';
let bannerText = '';
let time = 0;
let selectedTool = 'beam';
let score = 8450;
let brokenBefore = 0;

function setArena(i, silent) {
  current = i;
  const built = buildArena(i);
  world = built.world; arena = built.arena; focus = built.focus;
  annotations = null; screen = 'play';
  bannerText = ARENAS[i].name.toUpperCase() + ' — ' + ARENAS[i].goal;
  document.getElementById('objective').textContent = ARENAS[i].goal;
  document.getElementById('banner').textContent = bannerText;
  document.querySelectorAll('#arenas button').forEach((b, bi) => b.classList.toggle('on', bi === i));
  if (!silent) sounds.click();
}

function applyShot() {
  const staged = shotForQuery(params);
  world = staged.world; arena = staged.arena; focus = staged.focus;
  annotations = staged.annotations; screen = staged.screen;
  bannerText = staged.banner;
  document.getElementById('banner').textContent = bannerText;
  document.getElementById('objective').textContent = arena.goal;
  document.getElementById('quakeLabel').textContent = staged.quakeText;
  document.getElementById('quakeTop').textContent = staged.quakeText;
  document.getElementById('scoreTop').textContent = '8.450';
  document.getElementById('stabTop').textContent = world.stability() + '%';
  if (screen === 'results') document.getElementById('results').hidden = false;
  const toast = document.getElementById('toast');
  if (world.brokenCount > 0) { toast.style.display = 'block'; toast.textContent = 'Struktur runtuh! ' + world.brokenCount + ' joint patah.'; }
  window.__shotReady = true;
}

function frame() {
  time += 1;
  if (!isShot) {
    world.step();
    if (world.brokenCount > brokenBefore) { sounds.crack(); brokenBefore = world.brokenCount; }
    score = Math.max(0, 8450 - world.brokenCount * 120 + Math.floor(time / 60));
    document.getElementById('scoreTop').textContent = score.toLocaleString('id-ID');
    document.getElementById('stabTop').textContent = world.stability() + '%';
    document.getElementById('quakeTop').textContent = world.quake.toFixed(1);
  }
  render(ctx, world, focus, screen, time, annotations);
  if (!isShot) requestAnimationFrame(frame);
}

// --- wiring: toolbar, arenas, sliders, buttons, canvas, keyboard ---
document.querySelectorAll('.toolrow[data-tool]').forEach((row) => {
  row.addEventListener('click', () => {
    document.querySelectorAll('.toolrow').forEach((r) => r.classList.remove('sel'));
    row.classList.add('sel');
    selectedTool = row.dataset.tool;
    sounds.click();
  });
});
document.querySelectorAll('#arenas button').forEach((b) => {
  b.addEventListener('click', () => setArena(parseInt(b.dataset.arena, 10)));
});
document.getElementById('grav').addEventListener('input', (e) => {
  const v = parseInt(e.target.value, 10);
  document.getElementById('gVal').textContent = (v * 0.98).toFixed(1) + ' m/s²';
  if (world) world.gravity = v * 0.042;
});
document.getElementById('wind').addEventListener('input', (e) => {
  const v = parseInt(e.target.value, 10);
  document.getElementById('wVal').textContent = (v >= 0 ? '+' : '') + (v * 0.3).toFixed(1);
  if (world) world.wind = v * 0.018;
});
document.getElementById('quake').addEventListener('input', (e) => {
  const v = parseInt(e.target.value, 10);
  document.getElementById('qVal').textContent = v.toFixed(1) + ' Mw';
  document.getElementById('quakeFill').style.width = (v / 9 * 100) + '%';
  document.getElementById('quakeLabel').textContent = v.toFixed(1) + ' Mw — ' + (v >= 7 ? 'KUAT' : v >= 4 ? 'SEDANG' : 'RINGAN');
});
function fireQuake() {
  if (!world) return;
  world.quake = parseInt(document.getElementById('quake').value, 10);
  sounds.rumble();
  const toast = document.getElementById('toast');
  toast.style.display = 'block';
  toast.textContent = '🌋 GEMPA ' + world.quake.toFixed(1) + ' Mw mengguncang ' + arena.name + '!';
}
document.getElementById('btnQuake').addEventListener('click', fireQuake);
document.getElementById('btnWind').addEventListener('click', () => {
  if (world) world.wind = 0.22;
  sounds.whoosh();
});
document.getElementById('btnReset').addEventListener('click', () => setArena(current));
document.getElementById('btnAgain').addEventListener('click', () => {
  document.getElementById('results').hidden = true;
  setArena(0);
});
document.getElementById('btnNext').addEventListener('click', () => {
  document.getElementById('results').hidden = true;
  setArena((current + 1) % 4);
});
canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * canvas.width / r.width;
  const y = (e.clientY - r.top) * canvas.height / r.height;
  if (!world) return;
  const p = world.addPoint(x, y, false, selectedTool + ' baru');
  if (selectedTool === 'wheel') world.addWheel(x, y, 15, 'Wheel baru');
  if (selectedTool === 'balloon') world.addBalloon(x, y - 30, 'Balloon baru');
  const near = world.points.filter((q) => q !== p && Math.hypot(q.x - x, q.y - y) < 90);
  if (near.length > 0) world.addBeam(near[0], p, selectedTool === 'plank' ? 'wood' : 'steel', selectedTool + ' link');
  sounds.place();
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); fireQuake(); }
  if (e.key === 'r' || e.key === 'R') setArena(current);
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 4) setArena(n - 1);
});

// --- boot ---
if (isShot) {
  applyShot();
  render(ctx, world, focus, screen, 120, annotations);
} else {
  setArena(0, true);
  requestAnimationFrame(frame);
}
