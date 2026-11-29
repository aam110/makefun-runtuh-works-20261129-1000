// render.js — draws the world on canvas: beams with stress-heat colours,
// velocity vectors, centre of mass, load lines, wheels, balloons, truck,
// debris, and the in-scene annotation callouts.
import { MAT } from './physics.js';
import { drawSky } from './sky.js';

export function render(ctx, world, focus, screen, t, annotations) {
  const w = world.w, h = world.h, gy = world.groundY;
  drawSky(ctx, w, h, gy, t, 11);

  // Quake ground cracks.
  if (world.quake > 0.5) {
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(300, gy + 22); ctx.lineTo(330, gy + 40); ctx.lineTo(318, gy + 58); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(520, gy + 24); ctx.lineTo(500, gy + 44); ctx.lineTo(522, gy + 62); ctx.stroke();
  }

  // Ropes (slack curves).
  for (const r of world.ropes) {
    ctx.strokeStyle = '#d7c08a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(r.a.x, r.a.y);
    const mx = (r.a.x + r.b.x) / 2, my = Math.max(r.a.y, r.b.y) + 10;
    ctx.quadraticCurveTo(mx, my, r.b.x, r.b.y); ctx.stroke();
  }
  // Springs (zigzag).
  for (const s of world.springs) {
    ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 2.5;
    const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, d = Math.hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d;
    ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y);
    for (let i = 1; i < 8; i += 1) {
      const f = i / 8, off = (i % 2 ? 7 : -7);
      ctx.lineTo(s.a.x + dx * f + nx * off, s.a.y + dy * f + ny * off);
    }
    ctx.lineTo(s.b.x, s.b.y); ctx.stroke();
  }
  // Beams with stress-heat colour + width by material.
  for (const bm of world.beams) {
    if (bm.broken) continue;
    const mat = MAT[bm.mat];
    ctx.strokeStyle = bm.stress > 0.28 ? world.stressColor(bm.stress) : mat.color;
    ctx.lineWidth = mat.w + (bm.stress > 0.6 ? 1.5 : 0);
    ctx.beginPath(); ctx.moveTo(bm.a.x, bm.a.y); ctx.lineTo(bm.b.x, bm.b.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bm.a.x, bm.a.y + 1.5); ctx.lineTo(bm.b.x, bm.b.y + 1.5); ctx.stroke();
    if (bm.flash > 0) {
      ctx.fillStyle = `rgba(255,60,40,${bm.flash / 14})`;
      ctx.beginPath(); ctx.arc((bm.a.x + bm.b.x) / 2, (bm.a.y + bm.b.y) / 2, 12, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Broken beam stubs (red X marks).
  for (const bm of world.beams) {
    if (!bm.broken) continue;
    const mx = (bm.a.x + bm.b.x) / 2, my = (bm.a.y + bm.b.y) / 2;
    ctx.strokeStyle = '#e53935'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(mx - 7, my - 7); ctx.lineTo(mx + 7, my + 7);
    ctx.moveTo(mx + 7, my - 7); ctx.lineTo(mx - 7, my + 7); ctx.stroke();
  }
  // Joints.
  for (const p of world.points) {
    if (p.dead) continue;
    ctx.fillStyle = p.pinned ? '#37474f' : '#fffde7';
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.pinned ? 6 : 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (p.pinned) { ctx.fillStyle = '#ffb300'; ctx.fillRect(p.x - 8, p.y + 4, 16, 4); }
  }
  // Velocity vectors on moving points.
  ctx.lineWidth = 2;
  for (const p of world.points) {
    const sp = Math.hypot(p.vx, p.vy);
    if (sp < 0.6) continue;
    ctx.strokeStyle = '#00e5ff';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx * 9, p.y + p.vy * 9); ctx.stroke();
    const ax = p.x + p.vx * 9, ay = p.y + p.vy * 9;
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - 6, ay - 3); ctx.lineTo(ax - 3, ay - 6); ctx.closePath(); ctx.fill();
  }
  // Wheels.
  for (const wl of world.wheels) {
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(wl.x, wl.y, wl.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(wl.x, wl.y, wl.r - 2, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#eceff1'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(wl.x, wl.y);
    ctx.lineTo(wl.x + Math.cos(wl.angle) * (wl.r - 3), wl.y + Math.sin(wl.angle) * (wl.r - 3)); ctx.stroke();
    ctx.fillStyle = '#ffb300'; ctx.beginPath(); ctx.arc(wl.x, wl.y, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Balloons.
  for (const b of world.balloons) {
    const by = b.y + Math.sin(b.bob) * 4;
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(b.x, by + 16); ctx.lineTo(b.x - 8, by + 30); ctx.moveTo(b.x, by + 16); ctx.lineTo(b.x + 8, by + 30); ctx.stroke();
    const g = ctx.createRadialGradient(b.x - 6, by - 8, 3, b.x, by, 22);
    g.addColorStop(0, '#ff8a80'); g.addColorStop(1, '#d32f2f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(b.x, by, 17, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(b.x - 6, by - 8, 5, 8, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d4037'; ctx.fillRect(b.x - 4, by + 18, 8, 5);
    label(ctx, b.label, b.x + 20, by - 14);
  }
  // Truck (12 ton) on the bridge.
  if (world.truck) {
    const tr = world.truck;
    ctx.fillStyle = '#1565c0'; ctx.fillRect(tr.x, tr.y - 30, 74, 26);
    ctx.fillStyle = '#0d47a1'; ctx.fillRect(tr.x + 74, tr.y - 22, 26, 18);
    ctx.fillStyle = '#bbdefb'; ctx.fillRect(tr.x + 78, tr.y - 20, 14, 10);
    ctx.fillStyle = '#263238';
    for (const wx of [tr.x + 14, tr.x + 58, tr.x + 86]) { ctx.beginPath(); ctx.arc(wx, tr.y - 2, 8, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TRUK 12 TON', tr.x + 40, tr.y - 36);
    label(ctx, 'Beban 12 t — tekan deck', tr.x + 40, tr.y + 22);
  }
  // Debris.
  for (const d of world.debris) {
    ctx.fillStyle = MAT[d.mat].color;
    ctx.fillRect(d.x - 5, d.y - 3, 10, 6);
  }
  // Centre of mass + load lines.
  const com = world.centreOfMass();
  ctx.strokeStyle = '#ff4081'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.arc(com.x, com.y, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(com.x - 20, com.y); ctx.lineTo(com.x + 20, com.y);
  ctx.moveTo(com.x, com.y - 20); ctx.lineTo(com.x, com.y + 20); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ff4081'; ctx.beginPath(); ctx.arc(com.x, com.y, 4, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'PUSAT MASSA', com.x + 18, com.y - 12);
  if (focus) {
    ctx.strokeStyle = 'rgba(255,64,129,0.5)'; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(com.x, com.y); ctx.lineTo(com.x, world.groundY); ctx.stroke();
    ctx.setLineDash([]);
  }
  // Annotations.
  if (annotations) for (const a of annotations) callout(ctx, a.x, a.y, a.text, a.dx, a.dy);
  // NOTE: the results screen itself is the DOM #results card (main.js shows
  // it for shot 3); drawing a second results panel on canvas would double it.
}

export function label(ctx, text, x, y) {
  ctx.font = 'bold 10px Verdana, sans-serif'; ctx.textAlign = 'left';
  const tw = ctx.measureText(text).width + 10;
  ctx.fillStyle = 'rgba(10,20,40,0.85)';
  ctx.fillRect(x - 2, y - 11, tw, 15);
  ctx.fillStyle = '#ffe082'; ctx.fillText(text, x + 3, y + 1);
}

function callout(ctx, x, y, text, dx, dy) {
  const tx = x + (dx || 60), ty = y + (dy || -46);
  ctx.strokeStyle = '#ffd54a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 11px Verdana, sans-serif'; ctx.textAlign = 'left';
  const tw = ctx.measureText(text).width + 12;
  ctx.fillStyle = 'rgba(20,30,55,0.92)';
  ctx.fillRect(tx - 4, ty - 13, tw, 18);
  ctx.strokeStyle = '#ffd54a'; ctx.lineWidth = 1.5; ctx.strokeRect(tx - 4, ty - 13, tw, 18);
  ctx.fillStyle = '#ffffff'; ctx.fillText(text, tx + 2, ty + 1);
}

function drawResultsOverlay(ctx, w, h) {
  ctx.fillStyle = 'rgba(8,16,34,0.78)'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#122a52'; ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 3;
  ctx.fillRect(150, 60, 460, 420); ctx.strokeRect(150, 60, 460, 420);
  ctx.fillStyle = '#ffd54a'; ctx.font = '900 26px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🏆 HASIL — GUDANG RUNTUH', 380, 100);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText('SKOR AKHIR  8.450    🥇 EMAS', 380, 138);
  ctx.font = '13px Verdana, sans-serif'; ctx.textAlign = 'left';
  const rows = [
    ['Stabilitas struktur', '92%', '★★★★☆'],
    ['Efisiensi part (31/41)', '88%', '★★★★☆'],
    ['Keruntuhan terkendali', '95%', '★★★★★'],
    ['Waktu bangun 03:12', '—', '★★★☆☆'],
  ];
  let y = 176;
  for (const [a, b, c] of rows) {
    ctx.fillStyle = '#d7e4ff'; ctx.fillText(a, 180, y);
    ctx.fillStyle = '#ffd54a'; ctx.fillText(b, 400, y);
    ctx.fillStyle = '#ffe082'; ctx.fillText(c, 470, y); y += 30;
  }
  ctx.fillStyle = '#8affc1'; ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('RATING STRUKTUR: STRUKTUR A — TAHAN GEMPA', 180, y + 14);
  ctx.fillStyle = '#d7e4ff'; ctx.font = '12px Verdana, sans-serif';
  ctx.fillText('✅ 1 Menara Merapi — 2.150     ✅ 2 Jembatan Brantas — 2.400', 180, y + 44);
  ctx.fillText('✅ 3 Landasan Pantai — 1.900   ✅ 4 Gudang Runtuh — 2.000', 180, y + 66);
  ctx.fillStyle = '#9fd8ff';
  ctx.fillText('↺ REPLAY RUTE: Merapi → Brantas → Pantai → Gudang', 180, y + 96);
  ctx.fillStyle = '#ffb300'; ctx.fillRect(180, y + 112, 150, 32);
  ctx.fillStyle = '#231a00'; ctx.font = 'bold 13px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('MAIN LAGI', 255, y + 133);
  ctx.fillStyle = '#4fc3f7'; ctx.fillRect(350, y + 112, 210, 32);
  ctx.fillStyle = '#06283a'; ctx.fillText('ARENA BERIKUTNYA ▸', 455, y + 133);
}
