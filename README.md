# RUNTUH WORKS — 12 Parts · 5 Tools · 4 Arenas

[![make.fun](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/aam110/makefun-runtuh-works-20261129-1000/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/aam110/makefun-runtuh-works-20261129-1000/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)

Entry for the make.fun bounty: https://make.fun/bounty/best-physics-sandbox-game-20261129-0300

## The game

**RUNTUH WORKS** is a 2D physics sandbox (Canvas 2D, zero network, all art and
sound procedural). Gravity, wind and earthquakes act on everything you build.
Beams heat up under load — green → yellow → red — then snap, and the whole
structure really collapses: dust, debris, velocity vectors and a centre-of-mass
marker show the physics as a visible system, not a static pile of boxes.

- **12 parts, 5 tools, 4 arenas** — Beam ×12, Plank ×8, Wheel ×4, Rope ×6,
  Spring ×3, Anchor ×4, Motor ×2, Balloon ×2; materials Kayu / Baja / Karet
  with different break thresholds.
- **4 named arenas (campaign):** 1) Menara Merapi — build a 6-floor tower that
  survives a 7.0 SR quake; 2) Jembatan Kali Brantas — a bridge that holds a
  12-ton truck; 3) Landasan Pantai — launch a vehicle off the ramp and land
  it whole; 4) Gudang Runtuh — free-build, then demolish it all.
- **Results screen** with stability score, medal (Perak/Emas), STRUKTUR
  rating, and per-arena results with route replay.
- **Full side-panel HUD:** objective, part inventory with counts, gravity /
  wind / quake controls, live stress meter, arena minimap, material legend.
- **In-scene annotations:** load path, weak joint, wind vector, centre of
  mass, collapse point.
- **Sound:** WebAudio oscillator effects (place, snap, collapse, wind, win) —
  no audio files.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). Pick a tool in the toolbar (keys 1–8), click two points to place a
beam/plank/rope/spring, one click for wheel/motor/balloon/anchor. Press **G**
or the GEMPA! button to trigger an earthquake, **Space** to pause, **R** to
reset, **N** for the next arena.

## Files

- `game/index.html` — page + toolbar (≤1 MiB)
- `game/style.css` — page chrome
- `game/src/physics.js` — verlet points, beams/ropes/springs, stress + break
- `game/src/arenas.js` — the 4 named arenas, part inventory, tower/bridge/vehicle builders
- `game/src/render.js` — living scene + full HUD, minimap, annotations, results screen
- `game/src/shots.js` — deterministic screenshot staging (real simulation, fixed steps)
- `game/src/input.js` — mouse + keyboard building
- `game/src/audio.js` — WebAudio sound effects
- `game/src/main.js` — game loop + `?shot=N` staging
- `main.ts` — harness program (Node stdlib only): copies `game/` +
  `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — 4 real gameplay renders (cover: tower mid-collapse)

## Run the harness

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built fresh in a post-open session for
`best-physics-sandbox-game-20261129-0300`. Original work: own idea, art,
sounds, music and names.
