// world.js — the four named arenas and the staged scenes behind ?shot=.
// Every scene is built from a fixed seed and stepped a fixed number of times,
// so the same shot always renders the same frame.
import { World, MAT } from './physics.js';

export const ARENAS = [
  { name: 'Menara Merapi', goal: 'Bangun menara 6 lantai dari Beam & Plank, lalu tahan gempa 7.0 selama 10 detik.', quake: 7.0, wind: 3 },
  { name: 'Jembatan Kali Brantas', goal: 'Rentangkan jembatan baja di atas Kali Brantas dan tahan truk 12 ton.', quake: 2.0, wind: 1 },
  { name: 'Landasan Pantai', goal: 'Rakit kendaraan roda + motor, lompati ramp dan mendarat di pantai.', quake: 0.0, wind: 5 },
  { name: 'Gudang Runtuh', goal: 'Free-build apa saja di gudang, lalu hancurkan dengan bom runtuh.', quake: 4.0, wind: 0 },
];

function tower(world) {
  // 6-storey tower, wood beams + steel base, one weak joint left over-stressed.
  const base = 330, top = 150, gy = world.groundY;
  const floors = 6, fh = 34, hw = 46;
  const pts = [];
  for (let f = 0; f <= floors; f += 1) {
    const y = gy - f * fh;
    const left = world.addPoint(base - hw, y, f === 0, f === 0 ? 'Anchor A1' : 'Joint L' + f);
    const right = world.addPoint(base + hw, y, f === 0, f === 0 ? 'Anchor A2' : 'Joint R' + f);
    const mid = world.addPoint(base, y - 8, false, 'Joint M' + f);
    pts.push([left, mid, right]);
    if (f > 0) {
      const mat = f <= 2 ? 'steel' : 'wood';
      world.addBeam(pts[f - 1][0], left, mat, 'Beam L' + f);
      world.addBeam(pts[f - 1][2], right, mat, 'Beam R' + f);
      world.addBeam(left, right, f === 3 ? 'rubber' : mat, 'Plank lantai ' + f);
      world.addBeam(pts[f - 1][0], right, 'wood', 'Diagonal ' + f);
      world.addBeam(pts[f - 1][2], left, 'wood', 'Diagonal ' + f + 'b');
      world.addBeam(left, mid, 'wood', 'Brace ' + f);
      world.addBeam(mid, right, 'wood', 'Brace ' + f + 'b');
    }
  }
  // Flag + balloon on top, rope to the tower.
  world.addBalloon(base + 70, gy - floors * fh - 60, 'Balloon B1');
  const topP = pts[floors][1];
  world.addRope(topP, world.addPoint(base + 70, gy - floors * fh - 44, false, 'Knot B1'), 'Rope R1');
  // Weak joint: pre-stress floor 3 by pulling its points apart.
  pts[3][0].x -= 14; pts[3][2].x += 14;
  return { cx: base, cy: gy - floors * fh / 2 };
}

function bridge(world) {
  const gy = world.groundY, y0 = gy - 118;
  const span = 8, x0 = 130, dx = 62;
  const top = [], bot = [];
  for (let i = 0; i <= span; i += 1) {
    const x = x0 + i * dx;
    top.push(world.addPoint(x, y0, false, 'Deck ' + i));
    bot.push(world.addPoint(x, y0 + 34, i === 0 || i === span, i === 0 ? 'Abutment Barat' : i === span ? 'Abutment Timur' : 'Chord ' + i));
  }
  for (let i = 0; i < span; i += 1) {
    world.addBeam(top[i], top[i + 1], 'steel', 'Deck Beam ' + (i + 1));
    world.addBeam(bot[i], bot[i + 1], 'steel', 'Chord ' + (i + 1));
    world.addBeam(top[i], bot[i], 'wood', 'Vertikal ' + (i + 1));
    world.addBeam(top[i], bot[i + 1], 'wood', 'Diagonal ' + (i + 1));
    world.addBeam(bot[i], top[i + 1], 'rubber', 'Spring ' + (i + 1));
  }
  // Suspension ropes from two towers.
  for (const tx of [x0 + 60, x0 + span * dx - 60]) {
    const apex = world.addPoint(tx, y0 - 92, false, 'Menara Kabel');
    world.addBeam(apex, world.addPoint(tx - 34, gy, true, 'Anchor Kabel'), 'steel', 'Kabel Tower');
    world.addBeam(apex, world.addPoint(tx + 34, gy, true, 'Anchor Kabel'), 'steel', 'Kabel Tower');
    for (let i = 1; i < span; i += 1) world.addRope(apex, top[i], 'Kabel Gantung ' + i);
  }
  // The 12-ton truck parked mid-span, pressing the deck down.
  world.truck = { x: x0 + span * dx / 2 - 40, y: y0 - 26, vx: 0.25, label: 'Truk 12 ton' };
  // Press the mid deck points down so stress heat shows.
  top[4].y += 7; top[5].y += 7; top[3].y += 4; top[6].y += 4;
  return { cx: x0 + span * dx / 2, cy: y0 };
}

function vehicle(world) {
  const gy = world.groundY;
  // Ramp on the left.
  const rampBase = world.addPoint(120, gy, true, 'Ramp Base');
  const rampTop = world.addPoint(230, gy - 96, true, 'Ramp Top');
  world.addBeam(rampBase, rampTop, 'steel', 'Ramp Baja');
  world.addBeam(rampTop, world.addPoint(300, gy, true, 'Ramp Foot'), 'wood', 'Ramp Penyangga');
  // Vehicle: chassis beams + 2 wheels + motor + balloon assist, mid-flight.
  const cx = 430, cy = gy - 190;
  const fl = world.addPoint(cx - 52, cy, false, 'Chassis Depan');
  const fr = world.addPoint(cx + 52, cy, false, 'Chassis Belakang');
  const fm = world.addPoint(cx, cy - 26, false, 'Chassis Atap');
  world.addBeam(fl, fr, 'steel', 'Chassis');
  world.addBeam(fl, fm, 'wood', 'Kap Mesin');
  world.addBeam(fm, fr, 'wood', 'Atap');
  world.addBeam(fl, world.addPoint(cx - 52, cy + 22, false, 'As Roda D'), 'wood', 'As Depan');
  world.addBeam(fr, world.addPoint(cx + 52, cy + 22, false, 'As Roda B'), 'wood', 'As Belakang');
  const w1 = world.addWheel(cx - 52, cy + 24, 17, 'Wheel W1');
  const w2 = world.addWheel(cx + 52, cy + 24, 17, 'Wheel W2');
  w1.vx = 3.4; w1.vy = -4.2; w2.vx = 3.4; w2.vy = -4.2;
  world.addSpring(fl, world.addPoint(cx - 30, cy - 40, false, 'Motor M1'), 'Motor M1');
  world.addBalloon(cx + 84, cy - 74, 'Balloon B2');
  // Give the chassis upward + rightward velocity so it reads as mid-flight.
  for (const p of [fl, fr, fm]) { p.py = p.y + 4.6; p.px = p.x - 4.0; }
  return { cx, cy, vx: 3.4, vy: -2.2 };
}

function warehouse(world) {
  const gy = world.groundY;
  // A messy free-build: crane, stacked crates, a small tower, a swing.
  const pts = [];
  for (let i = 0; i < 4; i += 1) {
    const x = 150 + i * 90;
    const a = world.addPoint(x, gy, true, 'Anchor G' + (i + 1));
    const b = world.addPoint(x, gy - 120 - i * 12, false, 'Crane ' + (i + 1));
    world.addBeam(a, b, 'steel', 'Tiang Gudang ' + (i + 1));
    pts.push(b);
  }
  for (let i = 0; i < 3; i += 1) world.addBeam(pts[i], pts[i + 1], 'wood', 'Balok Atap ' + (i + 1));
  // Crate stack (planks) mid-scene, one already toppling.
  const cx = 480;
  const c1 = world.addPoint(cx - 40, gy - 20, false, 'Krat K1');
  const c2 = world.addPoint(cx + 40, gy - 20, false, 'Krat K2');
  const c3 = world.addPoint(cx - 40, gy - 62, false, 'Krat K3');
  const c4 = world.addPoint(cx + 40, gy - 62, false, 'Krat K4');
  world.addBeam(c1, c2, 'wood', 'Plank Krat Bawah');
  world.addBeam(c3, c4, 'wood', 'Plank Krat Atas');
  world.addBeam(c1, c3, 'wood', 'Sisi Krat Kiri');
  world.addBeam(c2, c4, 'wood', 'Sisi Krat Kanan');
  c3.x -= 14; c4.x -= 14; c3.y -= 6;
  // Rope swing + spring + wheels scattered.
  const sw = world.addPoint(640, gy - 150, false, 'Ayunan S1');
  world.addRope(world.addPoint(640, gy - 210, true, 'Gantungan S1'), sw, 'Rope Ayunan');
  world.addSpring(sw, world.addPoint(690, gy - 120, false, 'Spring S2'), 'Spring S2');
  world.addWheel(560, gy - 16, 15, 'Wheel Gudang');
  world.addWheel(700, gy - 16, 15, 'Wheel Gudang 2');
  world.addBalloon(690, gy - 190, 'Balloon Gudang');
  return { cx: 430, cy: gy - 90 };
}

export function buildArena(index) {
  const world = new World(760, 560);
  const arena = ARENAS[index] || ARENAS[0];
  world.wind = arena.wind * 0.018;
  world.quake = 0;
  let focus;
  if (index === 1) focus = bridge(world);
  else if (index === 2) focus = vehicle(world);
  else if (index === 3) focus = warehouse(world);
  else focus = tower(world);
  return { world, arena, focus };
}

// Stage one of the four screenshot scenes. Returns {world, arena, screen, label}.
export function stageShot(name, seed) {
  const s = seed || 7;
  if (name === 'flight') {
    const { world, arena, focus } = buildArena(2);
    for (let i = 0; i < 14; i += 1) world.step();
    return { world, arena, focus, screen: 'play', label: 'Landasan Pantai — kendaraan mid-flight' };
  }
  if (name === 'bridge') {
    const { world, arena, focus } = buildArena(1);
    world.quake = 0.6;
    for (let i = 0; i < 40; i += 1) world.step();
    return { world, arena, focus, screen: 'play', label: 'Jembatan Kali Brantas — truk 12 ton' };
  }
  if (name === 'results') {
    const { world, arena, focus } = buildArena(3);
    for (let i = 0; i < 30; i += 1) world.step();
    return { world, arena, focus, screen: 'results', label: 'Hasil — 4 arena selesai' };
  }
  // Default: collapse — tower under a 7.0 quake, mid-collapse.
  const { world, arena, focus } = buildArena(0);
  world.quake = 7.0;
  for (let i = 0; i < 18; i += 1) world.step();
  world.quake = 3.2;
  return { world, arena, focus, screen: 'play', label: 'Menara Merapi — mid-collapse gempa 7.0' };
}

export { MAT };
