// RUNTUH WORKS — the four named arenas and their staged builds.
// Every arena is built from the same part vocabulary the player uses.
import { World } from './physics.js';

export const ARENAS = [
  { id: 1, name: 'Menara Merapi', goal: 'Bangun menara 6 lantai tahan gempa 7,0 SR', hazard: 'Gempa' },
  { id: 2, name: 'Jembatan Kali Brantas', goal: 'Jembatan tahan beban truk 12 ton', hazard: 'Beban truk' },
  { id: 3, name: 'Landasan Pantai', goal: 'Kendaraan lompat ramp, mendarat utuh', hazard: 'Lompatan' },
  { id: 4, name: 'Gudang Runtuh', goal: 'Free-build lalu hancurkan semuanya', hazard: 'Demolisi' },
];

export const INVENTORY = [
  { key: 'beam', name: 'Beam Kayu', count: 12, mat: 'wood' },
  { key: 'plank', name: 'Plank Baja', count: 8, mat: 'steel' },
  { key: 'wheel', name: 'Wheel', count: 4, mat: 'steel' },
  { key: 'rope', name: 'Rope', count: 6, mat: 'rope' },
  { key: 'spring', name: 'Spring', count: 3, mat: 'rubber' },
  { key: 'anchor', name: 'Anchor', count: 4, mat: 'steel' },
  { key: 'motor', name: 'Motor', count: 2, mat: 'steel' },
  { key: 'balloon', name: 'Balloon', count: 2, mat: 'rubber' },
];

function tower(world, bx, baseY, floors) {
  const w = 90, h = 64;
  let prev = [];
  for (let f = 0; f < floors; f++) {
    const y0 = baseY - f * h, y1 = baseY - (f + 1) * h;
    const mat = f < 2 ? 'steel' : 'wood';
    const a = world.addPoint(bx, y0, f === 0);
    const b = world.addPoint(bx + w, y0, f === 0);
    const c = world.addPoint(bx, y1);
    const d = world.addPoint(bx + w, y1);
    world.addLink(a, b, 'beam', mat); world.addLink(c, d, 'beam', mat);
    world.addLink(a, c, 'beam', mat); world.addLink(b, d, 'beam', mat);
    world.addLink(a, d, 'beam', 'wood'); world.addLink(b, c, 'beam', 'wood');
    if (prev.length) {
      world.addLink(prev[2], c, 'beam', mat); world.addLink(prev[3], d, 'beam', mat);
    }
    prev = [a, b, c, d];
  }
  // Flag + balloon on top, a weak joint on floor 3 (the collapse point).
  const top = prev[2];
  world.addBalloon(top.x + 40, top.y - 60);
  world.addLink(top, world.points[world.points.length - 1], 'rope', 'rope');
  return prev;
}

function bridge(world, x0, x1, y) {
  const n = 10, span = (x1 - x0) / n;
  const deck = [];
  for (let i = 0; i <= n; i++) {
    const p = world.addPoint(x0 + i * span, y, i === 0 || i === n);
    deck.push(p);
  }
  for (let i = 0; i < n; i++) world.addLink(deck[i], deck[i + 1], 'plank', 'steel');
  for (let i = 0; i < n; i++) world.addPlatform(deck[i], deck[i + 1]);
  // Truss above + suspension ropes to the two towers.
  const t1 = world.addPoint(x0, y - 110, true), t2 = world.addPoint(x1, y - 110, true);
  for (let i = 1; i < n; i++) {
    const apex = world.addPoint(x0 + i * span, y - 52);
    world.addLink(deck[i], apex, 'beam', 'wood');
    world.addLink(apex, deck[i + 1], 'beam', 'wood');
    world.addLink(i % 2 ? t1 : t2, deck[i], 'rope', 'rope');
  }
  world.addLink(t1, t2, 'beam', 'steel');
  return deck;
}

function truck(world, x, y) {
  // Heavy cargo truck: a box of 4 points + 2 wheels, mass 6 each.
  const a = world.addPoint(x, y, false, 6), b = world.addPoint(x + 74, y, false, 6);
  const c = world.addPoint(x, y + 34, false, 6), d = world.addPoint(x + 74, y + 34, false, 6);
  world.addLink(a, b, 'beam', 'steel'); world.addLink(c, d, 'beam', 'steel');
  world.addLink(a, c, 'beam', 'steel'); world.addLink(b, d, 'beam', 'steel');
  world.addLink(a, d, 'beam', 'steel'); world.addLink(b, c, 'beam', 'steel');
  const w1 = world.addWheel(x + 16, y + 52, 14), w2 = world.addWheel(x + 58, y + 52, 14);
  world.addLink(c, w1.c, 'spring', 'rubber'); world.addLink(d, w2.c, 'spring', 'rubber');
  world.addMotor(a, 60);
  return { a, b, c, d, w1, w2 };
}

function vehicle(world, x, y) {
  const a = world.addPoint(x, y, false, 2), b = world.addPoint(x + 86, y, false, 2);
  const c = world.addPoint(x + 8, y - 30, false, 2), d = world.addPoint(x + 78, y - 30, false, 2);
  world.addLink(a, b, 'plank', 'steel'); world.addLink(c, d, 'plank', 'wood');
  world.addLink(a, c, 'beam', 'wood'); world.addLink(b, d, 'beam', 'wood');
  world.addLink(a, d, 'beam', 'wood'); world.addLink(b, c, 'beam', 'wood');
  const w1 = world.addWheel(x + 18, y + 16, 16), w2 = world.addWheel(x + 68, y + 16, 16);
  world.addLink(a, w1.c, 'spring', 'rubber'); world.addLink(b, w2.c, 'spring', 'rubber');
  world.addMotor(a, 300);
  const bal = world.addBalloon(x + 43, y - 74);
  world.addLink(c, bal, 'rope', 'rope'); world.addLink(d, bal, 'rope', 'rope');
  return { a, b, c, d, w1, w2, points: [a, b, c, d, w1.c, w1.rim, w2.c, w2.rim, bal] };
}

function ramp(world, x0, groundY) {
  // Wooden launch ramp on the beach.
  const p0 = world.addPoint(x0, groundY, true);
  const p1 = world.addPoint(x0 + 70, groundY - 58, true);
  const p2 = world.addPoint(x0 + 150, groundY - 96, true);
  world.addLink(p0, p1, 'plank', 'wood'); world.addLink(p1, p2, 'plank', 'wood');
  world.addPlatform(p0, p1); world.addPlatform(p1, p2);
  const s = world.addPoint(x0 + 75, groundY, true);
  world.addLink(s, p1, 'beam', 'wood');
  return p2;
}

/** Build arena `id` into a fresh world sized for the play area (W x H). */
export function buildArena(id, W, H) {
  const groundY = H - 96;
  const world = new World(W, H, groundY);
  world.arenaId = id;
  world.arena = ARENAS[id - 1];
  if (id === 1) {
    world.quake = 1; world.wind = 30;
    tower(world, 300, groundY, 6);
    // A second smaller tower + crates for a full frame.
    tower(world, 560, groundY, 3);
  } else if (id === 2) {
    world.wind = 18;
    bridge(world, 120, 700, groundY - 150);
    truck(world, 150, groundY - 210);
  } else if (id === 3) {
    world.wind = 55;
    ramp(world, 120, groundY);
    world.vehicle = vehicle(world, 60, groundY - 60);
  } else {
    world.quake = 0.6; world.wind = 10;
    tower(world, 260, groundY, 5);
    bridge(world, 520, 820, groundY - 120);
  }
  return world;
}
