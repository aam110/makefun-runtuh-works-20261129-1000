# RUNTUH WORKS — 12 Parts · 5 Tools · 4 Arenas

[![Best Physics Sandbox Game](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![Rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/aam110/makefun-runtuh-works-20261129-1000/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![Reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/aam110/makefun-runtuh-works-20261129-1000/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)

Sandbox fisika 2D (Canvas 2D, tanpa jaringan): bangun menara, jembatan, dan
kendaraan dari 8 part, lalu uji dengan gravitasi, angin, dan gempa. Beam
memanas hijau → kuning → merah saat terbebani dan patah melewati batasnya.

## Cara main

- **Toolbar kiri:** Beam ×12, Wheel ×4, Rope ×6, Spring ×3, Plank ×8,
  Anchor ×4, Motor ×2, Balloon ×2 — klik part lalu klik di arena untuk menaruh.
- **Tools:** Grab, Cut Rope, Bom Runtuh, Angin Kencang, Gempa 7.0 (masing-masing ×5).
- **Kontrol:** slider gravitasi / angin / gempa, tombol GEMPA, Spasi = gempa,
  R = reset, tombol 1–4 = ganti arena.
- **Sistem terlihat:** vektor kecepatan, pusat massa, garis beban, meter gempa,
  legenda material kayu / baja / karet dengan batas patahnya.

## 4 arena (campaign)

1. **Menara Merapi** — bangun menara 6 lantai, tahan gempa 7.0.
2. **Jembatan Kali Brantas** — jembatan baja tahan truk 12 ton.
3. **Landasan Pantai** — rakit kendaraan, lompati ramp, mendarat di pantai.
4. **Gudang Runtuh** — free-build lalu hancurkan dengan bom runtuh.

Layar hasil menampilkan skor stabilitas / keruntuhan, medali, rating
**STRUKTUR** (A = tahan gempa), dan replay rute keempat arena.

## Langit berlapis

Gunung Merapi dengan kolom asap, tiga lapis awan parallax, sinar matahari,
burung, bukit dan sawah terasering, kolam cahaya dan bayangan panjang di tanah,
serta rumput, batu, dan bunga di latar depan — tidak ada langit kosong.

## Teknis

- Statis murni: `game/index.html` + `game/style.css` + `game/src/*.js`,
  tanpa gambar / audio / font eksternal, tanpa network request.
- Suara dari WebAudio oscillator (denting, retak, gemuruh, desing angin, lonceng medali).
- Fisika verlet sendiri (`physics.js`): titik + beam + rope + spring + roda
  + balon, stres beam, patah, puing, dan pusat massa.
- Screenshot deterministik: `?shot=0` runtuh, `?shot=1` terbang,
  `?shot=2` jembatan, `?shot=3` hasil — seed tetap, frame sama setiap muat.

## Lisensi

MIT — lihat `LICENSE`.
