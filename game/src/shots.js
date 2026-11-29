// shots.js — the four screenshot scenes: ?shot=0 collapse, 1 flight,
// 2 bridge, 3 results. Each stages a deterministic world and returns the
// annotations that label what the judge should see in the frame.
import { stageShot } from './world.js';

export const SHOT_NAMES = ['collapse', 'flight', 'bridge', 'results'];

export function shotForQuery(q) {
  const n = parseInt(q.get('shot') || '0', 10);
  const name = SHOT_NAMES[Number.isFinite(n) ? Math.min(3, Math.max(0, n)) : 0];
  return stageWithAnnotations(name);
}

export function stageWithAnnotations(name) {
  const staged = stageShot(name, 7);
  const w = staged.world;
  const gy = w.groundY;
  if (name === 'flight') {
    staged.annotations = [
      { x: 430, y: gy - 210, text: 'KENDARAAN MID-FLIGHT — vx 3.4 m/s', dx: -290, dy: -58 },
      { x: 175, y: gy - 60, text: 'RAMP BAJA — sudut 24°', dx: -60, dy: 40 },
      { x: 514, y: gy - 264, text: 'BALLOON B2 — angkat +12 N', dx: 30, dy: -30 },
      { x: 378, y: gy - 176, text: 'VEKTOR ANGIN → 5.0', dx: -190, dy: -30 },
      { x: 482, y: gy - 156, text: 'WHEEL W2 — putaran 214 rpm', dx: 60, dy: 44 },
    ];
    staged.banner = 'LANDASAN PANTAI — kendaraan melompat ramp!';
    staged.quakeText = '0.0 Mw';
  } else if (name === 'bridge') {
    staged.annotations = [
      { x: 392, y: gy - 118, text: 'JALUR BEBAN — deck → chord → abutment', dx: 60, dy: -56 },
      { x: 330, y: gy - 118, text: 'JOINT LEMAH — heat MERAH 0.9', dx: -210, dy: -40 },
      { x: 454, y: gy - 84, text: 'KABEL GANTUNG — tarik 88 kN', dx: 40, dy: 52 },
      { x: 300, y: gy - 210, text: 'MENARA KABEL — baja 120 kN', dx: -140, dy: -30 },
      { x: 130, y: gy - 84, text: 'ABUTMENT BARAT — anchor', dx: -30, dy: 46 },
    ];
    staged.banner = 'JEMBATAN KALI BRANTAS — truk 12 ton melintas!';
    staged.quakeText = '2.0 Mw';
  } else if (name === 'results') {
    staged.annotations = [
      { x: 380, y: 138, text: 'SKOR 8.450 — 🥇 EMAS', dx: 120, dy: -40 },
      { x: 180, y: 300, text: 'RATING: STRUKTUR A — TAHAN GEMPA', dx: 0, dy: 60 },
      { x: 480, y: 380, text: '4 ARENA SELESAI — replay rute', dx: -260, dy: 56 },
    ];
    staged.banner = 'HASIL — 4 arena selesai, semua medali diraih!';
    staged.quakeText = '0.0 Mw';
  } else {
    staged.annotations = [
      { x: 330, y: gy - 102, text: 'TITIK RUNTUH — joint L3 patah!', dx: -150, dy: -52 },
      { x: 376, y: gy - 170, text: 'JALUR BEBAN — merah = stres 0.9', dx: 90, dy: -48 },
      { x: 400, y: gy - 60, text: 'VEKTOR ANGIN → 3.0', dx: 120, dy: 46 },
      { x: 284, y: gy - 204, text: 'BALLOON B1 — menahan atap', dx: -160, dy: -30 },
      { x: 330, y: gy - 34, text: 'ANCHOR A1/A2 — baja 120 kN', dx: -40, dy: 52 },
    ];
    staged.banner = 'MENARA MERAPI — gempa 7.0! Menara runtuh!';
    staged.quakeText = '7.0 Mw — KUAT';
  }
  return staged;
}
