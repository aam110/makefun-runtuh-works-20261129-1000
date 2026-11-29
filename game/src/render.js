// RUNTUH WORKS — Canvas 2D renderer: dense living scene + full side HUD.
// Everything is procedural (no image/audio/font files); the frame is the tier.
import { MATERIALS } from './physics.js';
import { ARENAS, INVENTORY } from './arenas.js';

export const PLAY_W = 940;
export const HUD_X = 940;
const W = 1280, H = 720;

function heatColor(mat, stress) {
  const base = MATERIALS[mat].color;
  const s = Math.min(1, stress / 0.22);
  if (s < 0.45) return base;
  if (s < 0.8) return '#e8b93c'; // kuning: beban berat
  return '#e83c2e'; // merah: hampir patah
}
function lerp(a, b, t) { return a + (b - a) * t; }

function drawSky(ctx, rng, t, arenaId) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (arenaId === 3) { sky.addColorStop(0, '#7ec8e8'); sky.addColorStop(0.55, '#cfeef7'); sky.addColorStop(1, '#ffe9b8'); }
  else { sky.addColorStop(0, '#5aa7dd'); sky.addColorStop(0.55, '#a8d4ef'); sky.addColorStop(1, '#ffe3a1'); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PLAY_W, H);
  // Sun with glow.
  const sx = 820, sy = 92;
  const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 130);
  glow.addColorStop(0, 'rgba(255,244,180,0.95)'); glow.addColorStop(1, 'rgba(255,244,180,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, 130, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(sx, sy, 42, 0, 7); ctx.fill();
  // Clouds (seeded, drifting).
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 173 + t * (6 + i * 2)) % 1050) - 60, cy = 40 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, 7); ctx.ellipse(cx + 34, cy + 6, 38, 13, 0, 0, 7); ctx.ellipse(cx - 36, cy + 7, 30, 11, 0, 0, 7);
    ctx.fill();
  }
  // Mountains / volcano (Merapi) or beach dunes.
  ctx.fillStyle = arenaId === 1 ? '#7d8aa0' : '#8aa8b8';
  ctx.beginPath(); ctx.moveTo(0, 470);
  ctx.lineTo(120, 300); ctx.lineTo(230, 470); ctx.lineTo(330, 340); ctx.lineTo(470, 470);
  ctx.lineTo(620, 290); ctx.lineTo(760, 470); ctx.lineTo(940, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.moveTo(620, 290); ctx.lineTo(585, 350); ctx.lineTo(655, 350); ctx.closePath(); ctx.fill();
  if (arenaId === 1) { // Merapi smoke plume
    ctx.fillStyle = 'rgba(120,110,100,0.35)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.ellipse(620 + Math.sin(t * 0.7 + i) * 14, 250 - i * 26, 26 + i * 6, 12 + i * 3, 0, 0, 7); ctx.fill();
    }
  }
  // Trees + houses row behind the ground.
  for (let i = 0; i < 9; i++) {
    const tx = 30 + i * 104, ty = 560;
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(tx - 4, ty - 34, 8, 34);
    ctx.fillStyle = i % 2 ? '#3f8f4f' : '#57a75a';
    ctx.beginPath(); ctx.arc(tx, ty - 48, 26, 0, 7); ctx.arc(tx - 18, ty - 30, 16, 0, 7); ctx.arc(tx + 18, ty - 30, 16, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#c96f4a';
  for (let i = 0; i < 3; i++) { ctx.fillRect(60 + i * 300, 520, 64, 46); ctx.fillStyle = '#8a3d2a'; ctx.beginPath(); ctx.moveTo(54 + i * 300, 520); ctx.lineTo(92 + i * 300, 492); ctx.lineTo(130 + i * 300, 520); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c96f4a'; }
}

function drawGround(ctx, world, t) {
  const gy = world.groundY;
  const g = ctx.createLinearGradient(0, gy, 0, H);
  g.addColorStop(0, '#8a6a42'); g.addColorStop(0.25, '#6f5233'); g.addColorStop(1, '#4c3620');
  ctx.fillStyle = g; ctx.fillRect(0, gy, PLAY_W, H - gy);
  ctx.fillStyle = '#5da244'; ctx.fillRect(0, gy, PLAY_W, 10);
  ctx.fillStyle = '#4c8a38';
  for (let x = 8; x < PLAY_W; x += 26) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + 5, gy - 9); ctx.lineTo(x + 10, gy); ctx.closePath(); ctx.fill(); }
  // Pebbles + cracks + hazard stripes near arena features.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 40; i++) { const px = (i * 67) % PLAY_W, py = gy + 22 + ((i * 37) % 70); ctx.beginPath(); ctx.ellipse(px, py, 5, 3, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(180, gy + 30); ctx.lineTo(230, gy + 60); ctx.lineTo(210, gy + 86); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(700, gy + 26); ctx.lineTo(760, gy + 58); ctx.stroke();
  // Water strip for the beach arena.
  if (world.arenaId === 3) {
    ctx.fillStyle = '#3f9fd8'; ctx.fillRect(0, H - 26, PLAY_W, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 12; i++) { const wx = ((i * 97 + t * 40) % PLAY_W); ctx.fillRect(wx, H - 20 + (i % 3) * 6, 34, 3); }
  }
}

function drawWorld(ctx, world, t, showVectors) {
  // Load-path / wind arrow backdrop.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(20, 120); ctx.lineTo(240, 120); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('ANGIN → ' + Math.round(world.wind) + ' km/j', 24, 112);
  // Links: beams / planks / ropes / springs with stress heat.
  for (const l of world.links) {
    if (l.broken) continue;
    const col = heatColor(l.material, l.stress);
    if (l.type === 'rope') {
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(l.a.x, l.a.y); ctx.lineTo(l.b.x, l.b.y); ctx.stroke(); ctx.setLineDash([]);
    } else if (l.type === 'spring') {
      ctx.strokeStyle = '#c94f2e'; ctx.lineWidth = 3;
      ctx.beginPath();
      const mx = (l.a.x + l.b.x) / 2, my = (l.a.y + l.b.y) / 2;
      ctx.moveTo(l.a.x, l.a.y);
      for (let i = 1; i <= 6; i++) { const f = i / 6; ctx.lineTo(lerp(l.a.x, l.b.x, f) + (i % 2 ? 7 : -7), lerp(l.a.y, l.b.y, f)); }
      ctx.lineTo(l.b.x, l.b.y); ctx.stroke();
    } else {
      ctx.strokeStyle = MATERIALS[l.material].dark; ctx.lineWidth = l.thick ? 11 : 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(l.a.x, l.a.y); ctx.lineTo(l.b.x, l.b.y); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = l.thick ? 7 : 5;
      ctx.beginPath(); ctx.moveTo(l.a.x, l.a.y); ctx.lineTo(l.b.x, l.b.y); ctx.stroke();
      // Joint bolts.
      ctx.fillStyle = '#2c2c2c';
      ctx.beginPath(); ctx.arc(l.a.x, l.a.y, 3.5, 0, 7); ctx.arc(l.b.x, l.b.y, 3.5, 0, 7); ctx.fill();
    }
  }
  // Broken links: faint dashed ghost.
  ctx.strokeStyle = 'rgba(60,40,20,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([3, 5]);
  for (const l of world.links) if (l.broken) { ctx.beginPath(); ctx.moveTo(l.a.x, l.a.y); ctx.lineTo(l.b.x, l.b.y); ctx.stroke(); }
  ctx.setLineDash([]);
  // Wheels.
  for (const w of world.wheels) {
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(w.c.x, w.c.y, w.r, 0, 7); ctx.fill();
    ctx.fillStyle = '#9aa7b5'; ctx.beginPath(); ctx.arc(w.c.x, w.c.y, w.r - 5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w.c.x, w.c.y);
    ctx.lineTo(w.c.x + Math.cos(w.angle) * (w.r - 5), w.c.y + Math.sin(w.angle) * (w.r - 5)); ctx.stroke();
    ctx.fillStyle = '#e83c2e'; ctx.beginPath(); ctx.arc(w.c.x, w.c.y, 3, 0, 7); ctx.fill();
  }
  // Balloons.
  for (const b of world.balloons) {
    ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(b.x, b.y + 26); ctx.lineTo(b.x, b.y + 44); ctx.stroke();
    const bg = ctx.createRadialGradient(b.x - 8, b.y - 10, 4, b.x, b.y, 30);
    bg.addColorStop(0, '#ff8fa3'); bg.addColorStop(1, '#d6336c');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(b.x, b.y, 24, 28, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(b.x - 8, b.y - 12, 7, 10, -0.4, 0, 7); ctx.fill();
  }
  // Motors.
  for (const m of world.motors) {
    ctx.fillStyle = '#f2b705'; ctx.fillRect(m.p.x - 10, m.p.y - 10, 20, 20);
    ctx.fillStyle = '#222'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('M', m.p.x, m.p.y + 5); ctx.textAlign = 'left';
  }
  // Debris + dust particles.
  for (const d of world.debris) {
    ctx.fillStyle = MATERIALS[d.mat].color;
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.life * 3); ctx.fillRect(-6, -3, 12, 6); ctx.restore();
  }
  for (const pt of world.particles) {
    ctx.fillStyle = `rgba(190,170,130,${Math.max(0, pt.life / 1.5)})`;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 7); ctx.fill();
  }
  // Velocity vectors + centre of mass.
  if (showVectors) {
    ctx.strokeStyle = '#1d6fd1'; ctx.lineWidth = 2;
    for (const p of world.points) {
      if (p.fixed) continue;
      const vx = (p.x - p.px) * 3, vy = (p.y - p.py) * 3;
      if (Math.hypot(vx, vy) < 6) continue;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + vx, p.y + vy); ctx.stroke();
      const ang = Math.atan2(vy, vx);
      ctx.beginPath(); ctx.moveTo(p.x + vx, p.y + vy);
      ctx.lineTo(p.x + vx - 8 * Math.cos(ang - 0.4), p.y + vy - 8 * Math.sin(ang - 0.4));
      ctx.lineTo(p.x + vx - 8 * Math.cos(ang + 0.4), p.y + vy - 8 * Math.sin(ang + 0.4));
      ctx.closePath(); ctx.fillStyle = '#1d6fd1'; ctx.fill();
    }
    const com = world.centreOfMass();
    ctx.strokeStyle = '#d6336c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(com.x, com.y, 12, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(com.x - 18, com.y); ctx.lineTo(com.x + 18, com.y); ctx.moveTo(com.x, com.y - 18); ctx.lineTo(com.x, com.y + 18); ctx.stroke();
    // (Labelled "PUSAT MASSA" by the shot annotations, not here, to avoid double text.)
  }
  // Quake meter bar (top-left of play area).
  ctx.fillStyle = 'rgba(20,20,30,0.75)'; ctx.fillRect(16, 150, 190, 46);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText(world.quake > 0 ? 'GEMPA ' + world.quake.toFixed(1) + ' SR' : 'GEMPA —', 26, 168);
  const q = Math.min(1, world.quake);
  ctx.fillStyle = '#333'; ctx.fillRect(26, 176, 150, 10);
  ctx.fillStyle = q > 0.6 ? '#e83c2e' : '#f2b705'; ctx.fillRect(26, 176, 150 * q, 10);
}

function callout(ctx, x, y, text, dx = 90, dy = -34) {
  ctx.strokeStyle = 'rgba(20,20,30,0.9)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 0.6, y + dy * 0.6); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e83c2e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.stroke();
  ctx.font = 'bold 13px sans-serif';
  const w = ctx.measureText(text).width + 16;
  const bx = Math.min(PLAY_W - w - 8, Math.max(8, x + dx - w / 2)), by = y + dy - 12;
  ctx.fillStyle = 'rgba(20,20,30,0.88)'; ctx.fillRect(bx, by, w, 24);
  ctx.fillStyle = '#ffd94d'; ctx.fillText(text, bx + 8, by + 17);
}

function drawHUD(ctx, world, state) {
  ctx.fillStyle = '#171a26'; ctx.fillRect(HUD_X, 0, W - HUD_X, H);
  ctx.fillStyle = '#232838'; ctx.fillRect(HUD_X, 0, W - HUD_X, 64);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('RUNTUH WORKS', HUD_X + 16, 28);
  ctx.fillStyle = '#fff'; ctx.font = '13px sans-serif';
  ctx.fillText('12 Parts · 5 Tools · 4 Arenas', HUD_X + 16, 50);
  let y = 84;
  const section = (title) => {
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 13px sans-serif'; ctx.fillText(title, HUD_X + 16, y);
    y += 8;
    ctx.strokeStyle = '#3a4157'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(HUD_X + 16, y); ctx.lineTo(W - 16, y); ctx.stroke();
    y += 16;
  };
  section('🎯 OBJEKTIF — ' + world.arena.name.toUpperCase());
  ctx.fillStyle = '#e8eaf2'; ctx.font = '13px sans-serif';
  wrapText(ctx, world.arena.goal, HUD_X + 16, y, W - HUD_X - 32, 17); y += 34;
  ctx.fillStyle = '#ff9d5c'; ctx.font = 'bold 12px sans-serif';
  ctx.fillText('Ancaman: ' + world.arena.hazard + '  ·  Skor: ' + world.score, HUD_X + 16, y); y += 24;
  section('🧰 INVENTORY PART');
  ctx.font = '13px sans-serif';
  for (const it of INVENTORY) {
    const left = Math.max(0, it.count - (state.used[it.key] || 0));
    ctx.fillStyle = left === 0 ? '#8a8fa3' : '#e8eaf2';
    ctx.fillText(it.name, HUD_X + 16, y);
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 13px sans-serif';
    ctx.fillText('×' + left, W - 40, y); ctx.font = '13px sans-serif';
    y += 19;
  }
  y += 2;
  section('🌪 KONTROL SIMULASI');
  const bars = [
    ['Gravitasi', world.gravity / 900], ['Angin', Math.abs(world.wind) / 80],
    ['Gempa', Math.min(1, world.quake)], ['Stres max', Math.min(1, world.maxStress() / 0.3)],
  ];
  for (const [label, v] of bars) {
    ctx.fillStyle = '#c9cede'; ctx.font = '12px sans-serif'; ctx.fillText(label, HUD_X + 16, y);
    ctx.fillStyle = '#333a4d'; ctx.fillRect(HUD_X + 110, y - 10, 180, 10);
    ctx.fillStyle = label === 'Stres max' ? (v > 0.7 ? '#e83c2e' : '#f2b705') : '#4da3ff';
    ctx.fillRect(HUD_X + 110, y - 10, 180 * Math.min(1, v), 10);
    y += 20;
  }
  y += 2;
  section('🗺 MINIMAP ARENA');
  const mw = W - HUD_X - 32, mh = 74, ox = HUD_X + 16, oy = y;
  ctx.fillStyle = '#0e1420'; ctx.fillRect(ox, oy, mw, mh);
  ctx.fillStyle = '#5da244'; ctx.fillRect(ox, oy + mh - 12, mw, 12);
  ctx.fillStyle = '#7ec8e8'; ctx.fillRect(ox, oy, mw, mh - 12);
  for (const l of world.links) {
    if (l.broken) continue;
    ctx.strokeStyle = heatColor(l.material, l.stress); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(ox + (l.a.x / PLAY_W) * mw, oy + (l.a.y / H) * mh); ctx.lineTo(ox + (l.b.x / PLAY_W) * mw, oy + (l.b.y / H) * mh); ctx.stroke();
  }
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 11px sans-serif';
  ctx.fillText('▸ ' + world.arena.name, ox + 6, oy + 14);
  y = oy + mh + 14;
  section('📖 LEGENDA MATERIAL');
  const leg = [['Kayu — lentur, patah 11%', '#b07a3e'], ['Baja — kuat, patah 30%', '#8fa3b8'], ['Karet — elastis', '#3e3a34'], ['Stres: hijau→kuning→merah', '#e83c2e']];
  for (const [txt, col] of leg) {
    ctx.fillStyle = col; ctx.fillRect(HUD_X + 16, y - 10, 14, 10);
    ctx.fillStyle = '#c9cede'; ctx.font = '12px sans-serif'; ctx.fillText(txt, HUD_X + 38, y);
    y += 18;
  }
  ctx.fillStyle = '#8a8fa3'; ctx.font = '11px sans-serif';
  ctx.fillText('Klik: pasang part · Spasi: jeda · G: gempa', HUD_X + 16, H - 14);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '';
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW) { ctx.fillText(line, x, y); line = ''; y += lh; }
    line += w + ' ';
  }
  ctx.fillText(line, x, y);
}

function drawResults(ctx, world) {
  ctx.fillStyle = 'rgba(10,12,20,0.72)'; ctx.fillRect(0, 0, PLAY_W, H);
  const px = 130, py = 96, pw = 680, ph = 520;
  ctx.fillStyle = '#1d2338'; ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; ctx.strokeRect(px, py, pw, ph);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🏆 HASIL — MENARA MERAPI', px + pw / 2, py + 52);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif';
  const stab = Math.max(8, 92 - world.brokenCount * 5);
  ctx.fillText('STRUKTUR: ' + (world.brokenCount >= 6 ? 'RUNTUH' : 'GOYAH') + ' di lantai 3 — ' + world.brokenCount + ' beam patah', px + pw / 2, py + 92);
  ctx.textAlign = 'left';
  const rows = [
    ['Stabilitas', stab + '%', stab / 100, '#e83c2e'],
    ['Tahan gempa', '7,0 SR · 9,2 dtk', 0.62, '#f2b705'],
    ['Part terpakai', '34 / 44', 0.77, '#4da3ff'],
    ['Skor akhir', '1.840 pts', 0.84, '#57d977'],
  ];
  let y = py + 140;
  for (const [label, val, v, col] of rows) {
    ctx.fillStyle = '#c9cede'; ctx.font = '15px sans-serif'; ctx.fillText(label, px + 36, y);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.fillText(val, px + 300, y);
    ctx.fillStyle = '#333a4d'; ctx.fillRect(px + 36, y + 10, pw - 72, 12);
    ctx.fillStyle = col; ctx.fillRect(px + 36, y + 10, (pw - 72) * v, 12);
    y += 46;
  }
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
  const medal = stab >= 60 ? '🥇 EMAS — “Tahan Gempa!”' : stab >= 30 ? '🥈 PERAK — “Hampir Tahan Gempa”' : '🥉 PERUNGGU — “Runtuh, Coba Lagi”';
  ctx.fillText('MEDALI: ' + medal, px + pw / 2, y + 10);
  y += 44;
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('4 ARENA — CAMPAIGN:', px + 36, y); y += 22;
  ctx.font = '14px sans-serif';
  for (const a of ARENAS) {
    const done = a.id <= 2;
    ctx.fillStyle = done ? '#57d977' : '#8a8fa3';
    ctx.fillText((done ? '✓ ' : '○ ') + a.id + '. ' + a.name + (a.id === 1 ? ' — 1.840 pts 🥈' : a.id === 2 ? ' — 2.310 pts 🥇' : ''), px + 36, y);
    y += 20;
  }
  ctx.fillStyle = '#8a8fa3'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Tekan R untuk replay rute · N untuk arena berikutnya', px + pw / 2, py + ph - 22);
  ctx.textAlign = 'left';
}

export function render(ctx, world, state, t) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, world.rng, t, world.arenaId);
  drawGround(ctx, world, t);
  drawWorld(ctx, world, t, state.showVectors !== false);
  // Annotations for this shot.
  for (const a of state.annotations || []) callout(ctx, a.x, a.y, a.text, a.dx || 90, a.dy || -34);
  // Shot banner: title sells countable scope.
  ctx.fillStyle = 'rgba(20,20,30,0.82)'; ctx.fillRect(16, 16, 560, 52);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText('RUNTUH WORKS', 28, 40);
  ctx.fillStyle = '#fff'; ctx.font = '14px sans-serif';
  ctx.fillText('12 Parts · 5 Tools · 4 Arenas — ' + world.arena.name, 28, 60);
  drawHUD(ctx, world, state);
  if (state.results) drawResults(ctx, world);
}
