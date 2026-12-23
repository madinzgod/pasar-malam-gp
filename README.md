# Pasar Malam GP — Odong-Odong Grand Prix

![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)
![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/madinzgod/pasar-malam-gp/rank.svg)
![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/madinzgod/pasar-malam-gp/reward.svg)

Kart racing through an Indonesian night market, entered in
[make.fun's best kart racer game bounty](https://make.fun/bounty/best-kart-racer-game-20261222-1600).

Twelve odong-odong karts, wet neon asphalt, satay smoke and a ferris wheel
over the finish line. Race before the lanterns go out.

- **4 cups, 16 tracks** — Lampion (night market), Sawah (dawn terraces),
  Gerobak (warung streets), Bianglala (neon rain final, unlockable).
- **12 racers, 8 playable** with real Speed/Accel/Grip trade-offs.
- **10 items** — Cabai Turbo, Es Batu freeze, Kerupuk Shield, Layangan kite
  pull, Bakso Bomb, Es Teh meter, Sate Skewers, Ketupat Shuffle, Payung
  grip, and the Kembang Api firework blast for the back of the pack.
  Item rolls are weighted by position, so comebacks are real.
- **Drift boost** in three tiers (blue → orange → magenta), slipstream
  slingshots, a glowing alley shortcut on every track, wet-weather grip,
  minimap, standings, and a checkered finish you can cross first.
- **Judge-readable race view** — translucent shoulders over the painted
  market/terraces, neon edge glow, wet lantern reflections, checkered
  paint on the asphalt, tier-coloured drift sparks, speed lines, and a
  minimap that traces each track's real curve profile.
- **Modes** — Grand Prix points (15-12-10-…-1), Time Trial against your
  stored ghost lap, and Versus. Progress and best laps persist locally.

## Play

Serve `game/` with any static HTTP server and open `game/index.html`.
Keyboard: arrows/WASD, SHIFT drift, SPACE item. Touch zones work too.
No network requests, no build step.

## Layout

- `game/src/config.js` — cups, tracks, racers, items, themes
- `game/src/track.js` — seeded pseudo-3D roads, curves, hills, shortcuts
- `game/src/racers.js` — eleven rivals: lines, rubber-banding, item mischief
- `game/src/items.js` — the ten items and position-weighted rolls
- `game/src/render.js` — road, painted plates, kart sprites, HUD, minimap
- `game/src/screens.js` — title, cup select, countdown, results
- `game/src/input.js` — keyboard and touch
- `game/src/audio.js` — procedural engine and gamelan-ish jingles
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — race loop: physics, drift, laps, cups, ghost
