// physics.js — verlet point-and-beam physics: gravity, wind, quake shake,
// stress that heats beams green->yellow->red and snaps them past their limit.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MAT = {
  wood:   { name: 'Kayu',   color: '#a9743f', dark: '#7d5228', breakAt: 0.42, w: 3 },
  steel:  { name: 'Baja',   color: '#b0bec5', dark: '#607d8b', breakAt: 1.35, w: 4 },
  rubber: { name: 'Karet',  color: '#7e57c2', dark: '#5e35b1', breakAt: 0.32, w: 5 },
};

export class Point {
  constructor(x, y, pinned, label) {
    this.x = x; this.y = y; this.px = x; this.py = y;
    this.pinned = !!pinned; this.label = label || '';
    this.vx = 0; this.vy = 0; this.dead = false;
  }
}

export class Beam {
  constructor(a, b, mat, label) {
    this.a = a; this.b = b; this.mat = mat || 'wood';
    this.rest = Math.hypot(b.x - a.x, b.y - a.y);
    this.stress = 0; this.broken = false; this.label = label || '';
    this.flash = 0;
  }
}

export class Wheel {
  constructor(x, y, r, label) { this.x = x; this.y = y; this.px = x; this.py = y; this.r = r; this.label = label || ''; this.angle = 0; this.vx = 0; this.vy = 0; }
}

export class World {
  constructor(width, height) {
    this.w = width; this.h = height; this.groundY = height - 74;
    this.points = []; this.beams = []; this.wheels = [];
    this.balloons = []; this.ropes = []; this.springs = [];
    this.gravity = 0.42; this.wind = 0.05; this.quake = 0;
    this.time = 0; this.brokenCount = 0; this.score = 0;
    this.truck = null; this.debris = [];
  }
  addPoint(x, y, pinned, label) { const p = new Point(x, y, pinned, label); this.points.push(p); return p; }
  addBeam(a, b, mat, label) { const bm = new Beam(a, b, mat, label); this.beams.push(bm); return bm; }
  addWheel(x, y, r, label) { const w = new Wheel(x, y, r, label); this.wheels.push(w); return w; }
  addBalloon(x, y, label) { this.balloons.push({ x, y, label: label || 'Balloon', bob: 0 }); }
  addRope(a, b, label) { const r = { a, b, label: label || 'Rope', rest: Math.hypot(b.x - a.x, b.y - a.y) }; this.ropes.push(r); return r; }
  addSpring(a, b, label) { const s = { a, b, label: label || 'Spring', rest: Math.hypot(b.x - a.x, b.y - a.y) * 0.8 }; this.springs.push(s); return s; }

  stressColor(s) {
    if (s < 0.25) return '#43a047';
    if (s < 0.5) return '#ffee58';
    if (s < 0.75) return '#fb8c00';
    return '#e53935';
  }

  step() {
    this.time += 1;
    const shake = this.quake > 0 ? Math.sin(this.time * 0.9) * this.quake * 0.55 : 0;
    for (const p of this.points) {
      if (p.pinned || p.dead) continue;
      const vx = (p.x - p.px) * 0.985 + this.wind + shake * 0.12;
      const vy = (p.y - p.py) * 0.985 + this.gravity;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy;
      p.vx = vx; p.vy = vy;
      if (p.y > this.groundY - 2) { p.y = this.groundY - 2; p.py = p.y; }
      if (p.x < 4) p.x = 4; if (p.x > this.w - 4) p.x = this.w - 4;
    }
    // Peak-stress pass BEFORE the constraint solver relaxes the strain:
    // a beam snaps when its pre-relaxation strain beats its material limit.
    for (const bm of this.beams) {
      if (bm.broken) continue;
      const dx = bm.b.x - bm.a.x, dy = bm.b.y - bm.a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      bm.stress = Math.min(1.4, (Math.abs(d - bm.rest) / bm.rest) * 2.2 + this.quake * 0.02);
      if (bm.stress > MAT[bm.mat].breakAt) {
        bm.broken = true; bm.flash = 14; this.brokenCount += 1;
        this.debris.push({ x: (bm.a.x + bm.b.x) / 2, y: (bm.a.y + bm.b.y) / 2, vx: (bm.b.x - bm.a.x) * 0.02, vy: -1.2, life: 40, mat: bm.mat });
      }
    }
    for (let it = 0; it < 4; it += 1) {
      for (const bm of this.beams) {
        if (bm.broken) continue;
        const a = bm.a, b = bm.b;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const diff = (d - bm.rest) / d;
        const off = diff * 0.5;
        if (!a.pinned) { a.x += dx * off; a.y += dy * off; }
        if (!b.pinned) { b.x -= dx * off; b.y -= dy * off; }
      }
      for (const r of this.ropes) {
        const dx = r.b.x - r.a.x, dy = r.b.y - r.a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        if (d > r.rest) { const diff = (d - r.rest) / d * 0.5; if (!r.a.pinned) { r.a.x += dx * diff; r.a.y += dy * diff; } if (!r.b.pinned) { r.b.x -= dx * diff; r.b.y -= dy * diff; } }
      }
      for (const s of this.springs) {
        const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const diff = (d - s.rest) / d * 0.22;
        if (!s.a.pinned) { s.a.x += dx * diff; s.a.y += dy * diff; }
        if (!s.b.pinned) { s.b.x -= dx * diff; s.b.y -= dy * diff; }
      }
    }
    for (const bm of this.beams) {
      if (!bm.broken && bm.stress > MAT[bm.mat].breakAt) {
        bm.broken = true; bm.flash = 14; this.brokenCount += 1;
        this.debris.push({ x: (bm.a.x + bm.b.x) / 2, y: (bm.a.y + bm.b.y) / 2, vx: (bm.b.x - bm.a.x) * 0.02, vy: -1.2, life: 40, mat: bm.mat });
      }
      if (bm.flash > 0) bm.flash -= 1;
    }
    for (const w of this.wheels) {
      w.px = w.x; w.py = w.y;
      w.vy += this.gravity * 0.9; w.vx += this.wind * 0.4; w.vx *= 0.99;
      w.x += w.vx; w.y += w.vy; w.angle += w.vx * 0.06;
      if (w.y + w.r > this.groundY) { w.y = this.groundY - w.r; w.vy *= -0.35; }
      if (w.x < w.r) w.x = w.r; if (w.x > this.w - w.r) w.x = this.w - w.r;
    }
    for (const b of this.balloons) { b.bob += 0.06; b.y -= 0.12; }
    for (const d of this.debris) { d.x += d.vx; d.y += d.vy; d.vy += 0.25; d.life -= 1; }
    this.debris = this.debris.filter((d) => d.life > 0);
    if (this.truck) {
      this.truck.x += this.truck.vx; this.truck.vx *= 0.995;
      if (this.truck.x > this.w - 90) this.truck.vx = -0.4;
      if (this.truck.x < 60) this.truck.vx = 0.4;
    }
    this.quake *= 0.985;
    if (this.quake < 0.05) this.quake = 0;
  }

  centreOfMass() {
    let sx = 0, sy = 0, n = 0;
    for (const p of this.points) { if (!p.dead) { sx += p.x; sy += p.y; n += 1; } }
    return n ? { x: sx / n, y: sy / n } : { x: this.w / 2, y: this.h / 2 };
  }
  stability() {
    const total = this.beams.length || 1;
    return Math.max(0, Math.round(100 * (1 - this.brokenCount / (total + 2))));
  }
}
