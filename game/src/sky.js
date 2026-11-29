// sky.js — layered living sky (the round-2 fix): Merapi volcano + smoke plume,
// three parallax cloud layers, sun with rays, birds, distant hills, light pools,
// long shadows, foreground grass tufts and rocks. No flat empty sky anywhere.
import { mulberry32 } from './physics.js';

export function drawSky(ctx, w, h, groundY, t, seed) {
  const rnd = mulberry32(seed);
  // Sky gradient: dawn gold near horizon, deep blue above.
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, '#2b5ea7'); sky.addColorStop(0.45, '#6fb3e8');
  sky.addColorStop(0.78, '#a8d8f0'); sky.addColorStop(1, '#ffe0a3');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, groundY + 2);

  // Sun with rotating rays + glow.
  const sx = w - 130, sy = 78;
  const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 120);
  glow.addColorStop(0, 'rgba(255,236,160,0.95)'); glow.addColorStop(1, 'rgba(255,236,160,0)');
  ctx.fillStyle = glow; ctx.fillRect(sx - 130, sy - 130, 260, 260);
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.002);
  ctx.strokeStyle = 'rgba(255,224,120,0.75)'; ctx.lineWidth = 4;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.lineTo(Math.cos(a) * 56, Math.sin(a) * 56); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#ffdf6b'; ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(sx - 6, sy - 6, 18, 0, Math.PI * 2); ctx.fill();

  // Far cloud layer (slow, pale, high).
  drawClouds(ctx, w, rnd, 46, 0.22, 'rgba(255,255,255,0.55)', t * 0.12);
  // Mid cloud layer.
  drawClouds(ctx, w, rnd, 108, 0.5, 'rgba(255,255,255,0.85)', t * 0.3);
  // Near cloud layer (big, soft, low).
  drawClouds(ctx, w, rnd, 168, 0.85, 'rgba(255,250,240,0.95)', t * 0.55);

  // Mount Merapi: big layered volcano left, smoke plume drifting.
  drawMerapi(ctx, w, groundY, t);
  // Distant green hills + rice terraces.
  drawHills(ctx, w, groundY);
  // Birds (3 flocks, deterministic paths).
  drawBirds(ctx, w, t);
  // Light pools on the ground + long shadows.
  drawLightPools(ctx, w, groundY, h, t);
  // Foreground grass tufts + rocks along the ground line.
  drawForeground(ctx, w, groundY, h, rnd, t);
}

function drawClouds(ctx, w, rnd, yBase, scale, color, drift) {
  ctx.fillStyle = color;
  const n = 7;
  for (let i = 0; i < n; i += 1) {
    const cx = (((rnd() * w * 1.4 + drift) % (w + 260)) - 130);
    const cy = yBase + rnd() * 26;
    const s = (0.7 + rnd() * 0.8) * scale;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 34 * s, cy + 5 * s, 34 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 36 * s, cy + 5 * s, 36 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMerapi(ctx, w, groundY, t) {
  const bx = 118, by = groundY;
  // Far ridge behind the cone.
  ctx.fillStyle = '#5d8a6a';
  ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(0, by - 96); ctx.lineTo(70, by - 150);
  ctx.lineTo(150, by - 104); ctx.lineTo(230, by - 132); ctx.lineTo(300, by - 80); ctx.lineTo(330, by); ctx.closePath(); ctx.fill();
  // Main cone.
  const cone = ctx.createLinearGradient(bx - 130, by - 260, bx + 130, by);
  cone.addColorStop(0, '#6b7c8c'); cone.addColorStop(0.55, '#4a5a68'); cone.addColorStop(1, '#33414d');
  ctx.fillStyle = cone;
  ctx.beginPath(); ctx.moveTo(bx - 150, by); ctx.lineTo(bx - 26, by - 252);
  ctx.lineTo(bx + 8, by - 236); ctx.lineTo(bx + 34, by - 252); ctx.lineTo(bx + 160, by); ctx.closePath(); ctx.fill();
  // Snow / ash cap + lava streak.
  ctx.fillStyle = '#e8eef2';
  ctx.beginPath(); ctx.moveTo(bx - 26, by - 252); ctx.lineTo(bx + 8, by - 236); ctx.lineTo(bx + 34, by - 252);
  ctx.lineTo(bx + 22, by - 214); ctx.lineTo(bx + 4, by - 226); ctx.lineTo(bx - 12, by - 212); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ff6d2d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx + 6, by - 232); ctx.lineTo(bx - 6, by - 178); ctx.lineTo(bx + 10, by - 150); ctx.stroke();
  // Smoke plume: stacked puffs drifting right, pulsing with time.
  for (let i = 0; i < 9; i += 1) {
    const px = bx + 6 + i * 17 + Math.sin(t * 0.03 + i) * 5;
    const py = by - 258 - i * 13 - Math.sin(t * 0.05 + i * 2) * 3;
    const pr = 12 + i * 3.4;
    ctx.fillStyle = `rgba(226,232,238,${0.92 - i * 0.07})`;
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('▲ GUNUNG MERAPI — 2.930 m', 8, by - 268);
}

function drawHills(ctx, w, groundY) {
  ctx.fillStyle = '#4c8a4f';
  ctx.beginPath(); ctx.moveTo(0, groundY);
  for (let x = 0; x <= w; x += 40) ctx.lineTo(x, groundY - 26 - Math.sin(x * 0.011) * 14 - Math.cos(x * 0.004) * 8);
  ctx.lineTo(w, groundY); ctx.closePath(); ctx.fill();
  // Rice terraces: stepped bands on the right hill.
  ctx.strokeStyle = 'rgba(255,255,220,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(w - 260, groundY - 18 - i * 7);
    ctx.quadraticCurveTo(w - 170, groundY - 26 - i * 7, w - 60, groundY - 14 - i * 7); ctx.stroke();
  }
  ctx.fillStyle = '#2e6b34';
  ctx.beginPath(); ctx.moveTo(w - 250, groundY); ctx.lineTo(w - 210, groundY - 52);
  ctx.lineTo(w - 170, groundY); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w - 190, groundY); ctx.lineTo(w - 150, groundY - 44);
  ctx.lineTo(w - 110, groundY); ctx.closePath(); ctx.fill();
}

function drawBirds(ctx, w, t) {
  ctx.strokeStyle = '#1d3557'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  const flocks = [[0.11, 90], [0.32, 140], [0.62, 70]];
  for (let f = 0; f < flocks.length; f += 1) {
    const [fx, fy] = flocks[f];
    const bx = ((fx * w + t * (0.35 + f * 0.12)) % (w + 80)) - 40;
    const by = fy + Math.sin(t * 0.04 + f * 3) * 8;
    const flap = Math.sin(t * 0.35 + f * 2) * 4;
    for (let i = 0; i < 3; i += 1) {
      const x = bx + i * 22, y = by + i * 6;
      ctx.beginPath(); ctx.moveTo(x - 7, y);
      ctx.quadraticCurveTo(x - 2, y - 5 - flap, x, y);
      ctx.quadraticCurveTo(x + 2, y - 5 - flap, x + 7, y); ctx.stroke();
    }
  }
}

function drawLightPools(ctx, w, groundY, h, t) {
  // Warm sunlight pools on the ground.
  for (let i = 0; i < 5; i += 1) {
    const px = 90 + i * 150 + Math.sin(t * 0.01 + i) * 6;
    const g = ctx.createRadialGradient(px, groundY + 26, 4, px, groundY + 26, 74);
    g.addColorStop(0, 'rgba(255,230,140,0.5)'); g.addColorStop(1, 'rgba(255,230,140,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, groundY + 26, 74, 18, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Ground: grass band, dirt, stones.
  const gnd = ctx.createLinearGradient(0, groundY, 0, h);
  gnd.addColorStop(0, '#5da24a'); gnd.addColorStop(0.25, '#4a8a3d'); gnd.addColorStop(0.26, '#8a6a44'); gnd.addColorStop(1, '#5d4630');
  ctx.fillStyle = gnd; ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, groundY + 18, w, 3);
}

function drawForeground(ctx, w, groundY, h, rnd, t) {
  // Grass tufts.
  ctx.strokeStyle = '#2f6b2a'; ctx.lineWidth = 2;
  for (let i = 0; i < 46; i += 1) {
    const x = rnd() * w, y = groundY + 2 + rnd() * 8;
    const sway = Math.sin(t * 0.05 + i) * 2;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway - 2, y - 9, x + sway - 4, y - 13);
    ctx.moveTo(x + 3, y); ctx.quadraticCurveTo(x + 3 + sway, y - 8, x + 4 + sway, y - 12);
    ctx.moveTo(x + 6, y); ctx.quadraticCurveTo(x + 8 + sway, y - 9, x + 10 + sway, y - 12);
    ctx.stroke();
  }
  // Rocks + flowers in the foreground strip.
  for (let i = 0; i < 12; i += 1) {
    const x = rnd() * w, y = groundY + 30 + rnd() * 34;
    ctx.fillStyle = i % 3 ? '#7d8a94' : '#9aa5ad';
    ctx.beginPath(); ctx.ellipse(x, y, 9 + rnd() * 8, 5 + rnd() * 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 14; i += 1) {
    const x = rnd() * w, y = groundY + 6 + rnd() * 14;
    ctx.fillStyle = i % 2 ? '#ff8fb3' : '#ffd54a';
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 1, y - 1, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  // Long soft shadow of the structure, cast left by the low sun.
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath(); ctx.ellipse(w * 0.42, groundY + 12, 190, 10, 0, 0, Math.PI * 2); ctx.fill();
}
