// RUNTUH WORKS — verlet physics core (written fresh for this entry).
// Points + distance constraints (beams / ropes / springs), gravity, wind,
// quake shake, stress tracking with break thresholds per material.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MATERIALS = {
  wood:  { color: '#b07a3e', dark: '#7d5426', breakStress: 0.11, name: 'Kayu' },
  steel: { color: '#8fa3b8', dark: '#5d6f82', breakStress: 0.30, name: 'Baja' },
  rubber:{ color: '#3e3a34', dark: '#24211d', breakStress: 0.45, name: 'Karet' },
  rope:  { color: '#d8c27a', dark: '#a68f4e', breakStress: 0.55, name: 'Tali' },
};

export class Point {
  constructor(x, y, fixed = false, mass = 1) {
    this.x = x; this.y = y; this.px = x; this.py = y;
    this.fx = 0; this.fy = 0; this.fixed = fixed; this.mass = mass;
  }
}

export class Link {
  constructor(a, b, type, material) {
    this.a = a; this.b = b; this.type = type; this.material = material;
    const dx = a.x - b.x, dy = a.y - b.y;
    this.rest = Math.hypot(dx, dy) || 1;
    this.stress = 0; this.broken = false;
  }
}

export class World {
  constructor(width, height, groundY) {
    this.width = width; this.height = height; this.groundY = groundY;
    this.points = []; this.links = []; this.wheels = []; this.balloons = [];
    this.motors = []; this.particles = []; this.debris = [];
    this.gravity = 900; this.wind = 0; this.quake = 0; this.time = 0;
    this.score = 0; this.brokenCount = 0; this.rng = mulberry32(1337);
    this.platforms = []; // walkable segments {a, b} (live point refs or fixed points)
  }
  addPlatform(a, b) { this.platforms.push({ a, b }); return this.platforms[this.platforms.length - 1]; }
  addPoint(x, y, fixed = false, mass = 1) {
    const p = new Point(x, y, fixed, mass); this.points.push(p); return p;
  }
  addLink(a, b, type, material) {
    const l = new Link(a, b, type, material); this.links.push(l); return l;
  }
  addBeam(x1, y1, x2, y2, material = 'wood') {
    const a = this.addPoint(x1, y1), b = this.addPoint(x2, y2);
    return this.addLink(a, b, 'beam', material);
  }
  addPlank(x1, y1, x2, y2, material = 'wood') {
    const a = this.addPoint(x1, y1), b = this.addPoint(x2, y2);
    const l = this.addLink(a, b, 'plank', material); l.thick = true; return l;
  }
  addRope(x1, y1, x2, y2) {
    const a = this.addPoint(x1, y1), b = this.addPoint(x2, y2);
    return this.addLink(a, b, 'rope', 'rope');
  }
  addSpring(x1, y1, x2, y2) {
    const a = this.addPoint(x1, y1), b = this.addPoint(x2, y2);
    return this.addLink(a, b, 'spring', 'rubber');
  }
  addWheel(cx, cy, r) {
    const c = this.addPoint(cx, cy, false, 2);
    const rim = this.addPoint(cx + r, cy, false, 1);
    this.addLink(c, rim, 'beam', 'steel');
    const w = { c, rim, r, angle: 0 };
    this.wheels.push(w); return w;
  }
  addBalloon(x, y) {
    const p = this.addPoint(x, y, false, 0.4);
    this.balloons.push(p); return p;
  }
  addMotor(point, power) { this.motors.push({ p: point, power }); }
  anchor(x, y) { return this.addPoint(x, y, true); }

  spawnDust(x, y, n, spread = 60) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x: x + (this.rng() - 0.5) * spread, y: y + (this.rng() - 0.5) * spread,
        vx: (this.rng() - 0.5) * 120, vy: -this.rng() * 90,
        life: 0.6 + this.rng() * 0.9, max: 1.5, r: 2 + this.rng() * 4,
      });
    }
  }
  centreOfMass() {
    let sx = 0, sy = 0, m = 0;
    for (const p of this.points) { if (p.fixed) continue; sx += p.x * p.mass; sy += p.y * p.mass; m += p.mass; }
    if (!m) return { x: this.width / 2, y: this.height / 2 };
    return { x: sx / m, y: sy / m };
  }
  maxStress() {
    let s = 0;
    for (const l of this.links) if (!l.broken) s = Math.max(s, l.stress);
    return s;
  }
  standingLinks() { return this.links.filter((l) => !l.broken).length; }

  step(dt) {
    this.time += dt;
    const shake = this.quake > 0 ? Math.sin(this.time * 9) * this.quake * 40 : 0;
    for (const p of this.points) {
      if (p.fixed) continue;
      const vx = (p.x - p.px) * 0.995, vy = (p.y - p.py) * 0.995;
      p.px = p.x; p.py = p.y;
      // Heavy points (truck cargo, mass > 1) pull down harder: real load on the structure.
      const load = 1 + (p.mass - 1) * 0.35;
      p.x += vx + (this.wind * 0.12 + shake) * dt * dt * 60;
      p.y += vy + this.gravity * load * dt * dt;
    }
    for (const b of this.balloons) { if (!b.fixed) b.y -= 260 * dt * dt * 60 * 0.016; }
    for (const m of this.motors) { m.p.x += m.power * dt * dt * 60 * 0.9; }
    for (let iter = 0; iter < 9; iter++) {
      for (const l of this.links) {
        if (l.broken) continue;
        const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const diff = (d - l.rest) / d;
        // Stress is the strain the solver meets on its first pass, smoothed
        // over time so a single fast swing does not snap a healthy beam —
        // only sustained load breaks structures.
        if (iter === 0) {
          const s = Math.abs(d - l.rest) / l.rest;
          l.stress = l.stress > 0 ? l.stress * 0.9 + s * 0.1 : s;
        }
        if (l.type === 'rope' && d < l.rest) continue;
        const stiff = l.type === 'spring' ? 0.25 : 0.5;
        const off = diff * stiff;
        const wa = l.a.fixed ? 0 : 1, wb = l.b.fixed ? 0 : 1, sum = wa + wb;
        if (!sum) continue;
        l.a.x += dx * off * (wa / sum); l.a.y += dy * off * (wa / sum);
        l.b.x -= dx * off * (wb / sum); l.b.y -= dy * off * (wb / sum);
      }
    }
    // Break overloaded beams, spawn dust + debris.
    for (const l of this.links) {
      if (l.broken) continue;
      const mat = MATERIALS[l.material];
      if (l.stress > mat.breakStress && l.type !== 'rope' && l.type !== 'spring') {
        l.broken = true; this.brokenCount++;
        const mx = (l.a.x + l.b.x) / 2, my = (l.a.y + l.b.y) / 2;
        this.spawnDust(mx, my, 10, 40);
        this.debris.push({ x: mx, y: my, vx: (this.rng() - 0.5) * 160, vy: -60 - this.rng() * 80, life: 1.2, mat: l.material });
      }
    }
    // Ground collision + wheels.
    for (const p of this.points) {
      if (p.fixed) continue;
      if (p.y > this.groundY) { p.y = this.groundY; p.x += (p.x - p.px) * 0.4; }
      if (p.x < 4) p.x = 4; if (p.x > this.width - 4) p.x = this.width - 4;
    }
    for (const w of this.wheels) {
      if (w.c.y + w.r > this.groundY) { w.c.y = this.groundY - w.r; w.angle += 0.06; }
    }
    // Optional sag load (e.g. truck weight on a bridge deck): points near
    // loadZone.x are pulled down a little each step, bending the structure.
    if (this.loadZone) {
      const z = this.loadZone;
      for (const p of this.points) {
        if (p.fixed) continue;
        const d = Math.abs(p.x - z.x);
        if (d < z.radius) p.y += z.dy * (1 - d / z.radius);
      }
    }
    // Platform collision (bridge deck, ramp): points rest on segments, and
    // their weight pushes the platform's own points down in return.
    for (const pf of this.platforms) {
      const ax = pf.a.x, ay = pf.a.y, bx = pf.b.x, by = pf.b.y;
      const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1;
      for (const p of this.points) {
        if (p.fixed || p === pf.a || p === pf.b) continue;
        let t = ((p.x - ax) * dx + (p.y - ay) * dy) / len2;
        t = Math.max(0, Math.min(1, t));
        const cx = ax + dx * t, cy = ay + dy * t;
        let nx = p.x - cx, ny = p.y - cy;
        const d = Math.hypot(nx, ny);
        if (d >= 9 || ny >= 0) continue; // only catch points landing from above
        if (d < 0.001) { nx = 0; ny = -1; } else { nx /= d; ny /= d; }
        p.x = cx + nx * 9; p.y = cy + ny * 9;
        p.px = p.x; p.py = p.y;
        if (!pf.a.fixed) pf.a.y += 0.6;
        if (!pf.b.fixed) pf.b.y += 0.6;
      }
    }
    for (const d of this.debris) {
      d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt;
      if (d.y > this.groundY) { d.y = this.groundY; d.vy *= -0.3; d.vx *= 0.7; }
    }
    this.debris = this.debris.filter((d) => d.life > 0);
    for (const pt of this.particles) {
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 40 * dt; pt.life -= dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
  }
}
