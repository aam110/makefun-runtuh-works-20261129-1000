// RUNTUH WORKS — mouse + keyboard input: pick a tool, click to place parts.
// Beam/plank/rope/spring: two clicks define the endpoints. Wheel/motor/
// balloon/anchor: one click places. Keys 1–8 select tools, Space pauses,
// G triggers a quake, R resets the arena, N cycles arenas.
import { sfx } from './audio.js';

const TOOL_KEYS = { 1: 'beam', 2: 'plank', 3: 'wheel', 4: 'rope', 5: 'spring', 6: 'anchor', 7: 'motor', 8: 'balloon' };

export function bindInput(canvas, state, worldRef) {
  let pending = null;
  const place = (x, y) => {
    const world = worldRef.current;
    const tool = state.tool;
    const used = state.used;
    const countFor = (k) => ({ beam: 12, plank: 8, wheel: 4, rope: 6, spring: 3, anchor: 4, motor: 2, balloon: 2 })[k];
    if ((used[tool] || 0) >= countFor(tool)) { state.flash = 'Part habis: ' + tool; return; }
    if (tool === 'wheel') { world.addWheel(x, y, 16); used.wheel = (used.wheel || 0) + 1; sfx.place(); return; }
    if (tool === 'balloon') { const b = world.addBalloon(x, y); const below = world.addPoint(x, y + 44); world.addLink(b, below, 'rope', 'rope'); used.balloon = (used.balloon || 0) + 1; sfx.place(); return; }
    if (tool === 'anchor') { world.anchor(x, y); used.anchor = (used.anchor || 0) + 1; sfx.snap(); return; }
    if (tool === 'motor') {
      const p = world.addPoint(x, y, false, 2); world.addMotor(p, 300);
      used.motor = (used.motor || 0) + 1; sfx.place(); return;
    }
    if (!pending) { pending = { x, y }; state.pending = pending; return; }
    const a = pending; pending = null; state.pending = null;
    if (tool === 'beam') world.addBeam(a.x, a.y, x, y, 'wood');
    else if (tool === 'plank') world.addPlank(a.x, a.y, x, y, 'steel');
    else if (tool === 'rope') world.addRope(a.x, a.y, x, y);
    else if (tool === 'spring') world.addSpring(a.x, a.y, x, y);
    used[tool] = (used[tool] || 0) + 1; sfx.snap();
  };
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    if (x > 940) return; // HUD panel is not the build area.
    place(x, y);
  });
  window.addEventListener('keydown', (e) => {
    const world = worldRef.current;
    if (TOOL_KEYS[e.key]) { state.tool = TOOL_KEYS[e.key]; syncToolbar(state); return; }
    if (e.key === ' ') { e.preventDefault(); state.paused = !state.paused; }
    if (e.key === 'g' || e.key === 'G') { world.quake = world.quake > 0 ? 0 : 1; sfx.wind(); }
    if (e.key === 'r' || e.key === 'R') { state.resetArena(); }
    if (e.key === 'n' || e.key === 'N') { state.nextArena(); }
  });
  return { getPending: () => pending };
}

export function syncToolbar(state) {
  document.querySelectorAll('#toolbar button').forEach((b) => {
    b.classList.toggle('active', b.dataset.tool === state.tool);
  });
  const label = document.getElementById('tool-label');
  if (label) label.textContent = 'Tool: ' + state.tool.toUpperCase() + ' — klik dua titik untuk memasang';
}
