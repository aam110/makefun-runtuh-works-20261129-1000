// RUNTUH WORKS — screenshot staging: each shot plays the real simulation
// forward a fixed number of steps from a seeded world, so every frame is a
// genuine render of the game's own code and the same seed gives the same frame.
// Annotations are placed from the live world state (collapse point, vehicle,
// truck) so the callouts always point at what they name.
import { buildArena } from './arenas.js';
import { PLAY_W } from './render.js';

const STEP = 1 / 60;

function runSteps(world, n) {
  for (let i = 0; i < n; i++) world.step(STEP);
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function brokenMidpoint(world) {
  for (const l of world.links) {
    if (l.broken) return { x: (l.a.x + l.b.x) / 2, y: (l.a.y + l.b.y) / 2 };
  }
  return null;
}

/** Stage shot n (0–3) and return { world, state } ready to render. */
export function stageShot(n) {
  if (n === 0) {
    const world = buildArena(1, PLAY_W, 720);
    world.score = 1840;
    // Quake hard, freeze while the tower is leaning and snapping — mid-collapse.
    world.quake = 1.6;
    runSteps(world, 150);
    world.quake = 0.7;
    runSteps(world, 30);
    const bm = brokenMidpoint(world) || { x: 345, y: 300 };
    const com = world.centreOfMass();
    const ann = [
      { x: clamp(bm.x, 120, 820), y: clamp(bm.y, 180, 560), text: 'TITIK RUNTUH — beam patah', dx: 110, dy: -44 },
      { x: clamp(bm.x - 30, 120, 820), y: clamp(bm.y - 70, 160, 520), text: 'JOINT LEMAH — lantai 3', dx: 120, dy: -40 },
      { x: clamp(com.x, 120, 820), y: clamp(com.y, 200, 560), text: 'PUSAT MASSA', dx: -60, dy: 36 },
      { x: 150, y: 140, text: 'VEKTOR ANGIN 30 km/j', dx: 100, dy: -30 },
    ];
    return { world, state: shotState(world, ann, false) };
  }
  if (n === 1) {
    const world = buildArena(3, PLAY_W, 720);
    world.score = 2310;
    // Launch the vehicle kinematically: place it just past the ramp lip,
    // already airborne with forward + upward velocity, then let physics fly it.
    for (const p of world.vehicle.points) {
      p.x += 260; p.y -= 240;
      p.px = p.x - 5; p.py = p.y + 3; // ~300 px/s right, ~180 px/s up
    }
    runSteps(world, 26); // freeze mid-flight over the beach
    const com = world.centreOfMass();
    const cx = clamp(com.x, 200, 800), cy = clamp(com.y, 220, 540);
    const ann = [
      { x: cx, y: cy, text: 'KENDARAAN MID-FLIGHT', dx: 120, dy: -40 },
      { x: 200, y: 540, text: 'RAMP LANDASAN PANTAI', dx: 110, dy: 36 },
      { x: cx + 10, y: cy - 60, text: 'BALLOON + MOTOR M', dx: -60, dy: -44 },
      { x: cx, y: cy, text: 'PUSAT MASSA', dx: -110, dy: 34 },
    ];
    return { world, state: shotState(world, ann, false) };
  }
  if (n === 2) {
    const world = buildArena(2, PLAY_W, 720);
    world.score = 2310;
    runSteps(world, 300); // truck rolls onto the bridge, deck sagging under it.
    const truck = world.motors.length ? world.motors[0].p : { x: 400, y: 400 };
    const tx = clamp(truck.x, 180, 780), ty = clamp(truck.y, 300, 520);
    const ann = [
      { x: tx, y: ty, text: 'JALUR BEBAN TRUK 12t', dx: 120, dy: -40 },
      { x: tx + 80, y: ty - 30, text: 'DECK MELENDUT — beban 12t', dx: 110, dy: -44 },
      { x: 690, y: 370, text: 'TALI SUSPENSI ×6', dx: 100, dy: 30 },
      { x: 180, y: 420, text: 'TRUSS KAYU + BAJA', dx: -40, dy: 40 },
    ];
    return { world, state: shotState(world, ann, false) };
  }
  const world = buildArena(1, PLAY_W, 720);
  world.score = 1840;
  world.quake = 2.4;
  runSteps(world, 200);
  world.quake = 0;
  runSteps(world, 20);
  return { world, state: shotState(world, [], true) };
}

function shotState(world, annotations, results) {
  return {
    tool: 'beam', used: { beam: 9, plank: 5, wheel: 2, rope: 4, spring: 1, anchor: 2, motor: 1, balloon: 1 },
    paused: true, showVectors: true, results,
    annotations,
    flash: '',
  };
}
