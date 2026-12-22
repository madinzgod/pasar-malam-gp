// Screens over the painted art: title, cup/track select, results, podium.
import { W, H, CUPS, TRACKS, RACERS, ITEMS, GP_POINTS } from './config.js';
import { images, panel, text } from './render.js';

function fullPlate(c, key) {
  const img = images[key];
  c.fillStyle = '#0b2a3d'; c.fillRect(0, 0, W, H);
  if (img.complete && img.naturalWidth) c.drawImage(img, 0, 0, W, H);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(4,10,24,0.42)'); g.addColorStop(0.55, 'rgba(4,10,24,0.05)');
  g.addColorStop(1, 'rgba(4,10,24,0.72)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
export function drawTitle(c, ui, time) {
  fullPlate(c, 'key');
  text(c, 'PASAR MALAM', W / 2, 118, 92, '#ffd166', 'center', 900);
  text(c, 'G P', W / 2, 196, 92, '#ff2e97', 'center', 900);
  text(c, 'Odong-odong kart racing through the Indonesian night market', W / 2, 238, 27, '#e8f4ff', 'center', 600);
  panel(c, W / 2 - 470, 258, 940, 56, 28);
  text(c, '4 CUPS · 16 TRACKS · 12 RACERS · 10 ITEMS · 3 LAPS · DRIFT BOOST', W / 2, 295, 27, '#fff', 'center', 900);
  const modes = ['🏆 GRAND PRIX — 4 cups, points race', '⏱ TIME TRIAL — chase your ghost lap', '⚔ VERSUS — one track, twelve karts'];
  modes.forEach((m, i) => {
    const y = 356 + i * 66, sel = ui.mode === i;
    panel(c, W / 2 - 330, y, 660, 54, 16);
    if (sel) { c.strokeStyle = '#ffd166'; c.lineWidth = 4;
      c.beginPath(); c.roundRect(W / 2 - 330, y, 660, 54, 16); c.stroke(); }
    text(c, `${sel ? '▶ ' : ''}${m}`, W / 2, y + 37, 25, sel ? '#ffd166' : '#e8f4ff', 'center');
  });
  const r = RACERS[ui.racer];
  panel(c, 26, H - 158, 470, 132);
  text(c, `◀ ${r.name.toUpperCase()} — ${r.kart} ▶`, 48, H - 112, 27, '#ffd166');
  text(c, r.blurb, 48, H - 82, 18, '#e8f4ff', 'left', 600);
  [['SPD', r.speed], ['ACC', r.accel], ['GRP', r.grip]].forEach(([label, v], i) => {
    text(c, label, 48 + i * 150, H - 48, 16, '#8fb8d8');
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(92 + i * 150, H - 62, 90, 12);
    c.fillStyle = ['#ff5964', '#ffd166', '#22d3ee'][i]; c.fillRect(92 + i * 150, H - 62, v * 9, 12);
  });
  panel(c, W - 496, H - 158, 470, 132);
  text(c, 'HOW TO RACE', W - 474, H - 112, 22, '#ffd166');
  text(c, '↑ gas · ↓ brake · ←→ steer · SHIFT drift', W - 474, H - 80, 20, '#e8f4ff', 'left', 600);
  text(c, 'SPACE item · ENTER start · touch works too', W - 474, H - 50, 20, '#e8f4ff', 'left', 600);
  if (Math.sin(time * 4) > -0.2) text(c, 'PRESS ENTER TO RACE', W / 2, H - 176, 30, '#fff', 'center', 900);
}
export function drawSelect(c, ui) {
  fullPlate(c, ui.trackIndex < 8 && ui.trackIndex >= 4 ? 'sawah' : 'pasar');
  text(c, ui.mode === 0 ? 'CHOOSE YOUR CUP' : 'CHOOSE YOUR TRACK', W / 2, 74, 52, '#ffd166', 'center', 900);
  CUPS.forEach((cup, ci) => {
    const x = 34 + ci * 312;
    panel(c, x, 104, 292, 470);
    text(c, cup.name.toUpperCase(), x + 146, 146, 23, '#ff2e97', 'center', 900);
    text(c, cup.weather, x + 146, 176, 18, '#8fb8d8', 'center', 600);
    cup.tracks.forEach((name, ti) => {
      const idx = ci * 4 + ti, y = 196 + ti * 92, sel = ui.trackIndex === idx;
      const locked = ci === 3 && !ui.unlocked;
      if (sel) { c.fillStyle = 'rgba(255,209,102,0.28)';
        c.beginPath(); c.roundRect(x + 12, y, 268, 80, 14); c.fill();
        c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.stroke(); }
      text(c, locked ? '🔒 ' + name : name, x + 146, y + 36, 21, locked ? '#7d93a8' : '#fff', 'center');
      text(c, `3 laps · 12 racers · ${cup.weather}`, x + 146, y + 64, 15, '#cfe8ff', 'center', 600);
    });
  });
  const r = RACERS[ui.racer];
  panel(c, 34, 592, 760, 104);
  text(c, `${r.name} · ${r.kart}`, 58, 636, 28, '#ffd166');
  text(c, `Speed ${r.speed}/10 · Accel ${r.accel}/10 · Grip ${r.grip}/10 — ${r.blurb}`, 58, 672, 19, '#e8f4ff', 'left', 600);
  panel(c, 818, 592, 428, 104);
  text(c, 'ITEMS ON TRACK', 842, 630, 19, '#ff2e97');
  c.font = '30px system-ui'; c.textAlign = 'left';
  c.fillText(ITEMS.map((i) => i.icon).join(' '), 842, 676);
  text(c, 'ENTER — to the grid', W / 2, H - 8, 20, '#fff', 'center');
}
export function drawCountdown(c, race) {
  const n = Math.ceil(race.countdown);
  text(c, race.track.def.name.toUpperCase(), W / 2, 120, 54, '#ffd166', 'center', 900);
  text(c, `${race.track.def.cup} · ${race.track.def.weather} · 12 racers on the grid`, W / 2, 162, 26, '#e8f4ff', 'center', 600);
  if (n > 0) text(c, String(n), W / 2, 330, 170, '#ff5964', 'center', 900);
  else text(c, 'GO!', W / 2, 330, 170, '#7CFC9A', 'center', 900);
}
export function drawResults(c, race, ui) {
  fullPlate(c, race.track.def.theme === 'sawah' ? 'sawah' : 'key');
  const pos = race.finalPosition;
  text(c, pos === 1 ? '🏆 YOU WIN THE NIGHT MARKET!' : `FINISHED ${pos}${['st','nd','rd'][pos - 1] || 'th'} OF 12`,
    W / 2, 96, 56, pos === 1 ? '#ffd166' : '#fff', 'center', 900);
  text(c, `${race.track.def.name} · ${race.track.def.cup} · your time ${race.raceTimeText} · best lap ${race.bestLapText}`,
    W / 2, 140, 24, '#e8f4ff', 'center', 600);
  panel(c, W / 2 - 360, 168, 720, 12 * 34 + 58);
  race.finalStandings.forEach((s, i) => {
    const y = 214 + i * 34;
    if (s.you) { c.fillStyle = 'rgba(34,211,238,0.25)';
      c.beginPath(); c.roundRect(W / 2 - 344, y - 26, 688, 32, 10); c.fill(); }
    text(c, `${i + 1}.`, W / 2 - 320, y, 23, '#ffd166');
    text(c, s.name + (s.you ? ' (YOU)' : ''), W / 2 - 268, y, 23, s.you ? '#22d3ee' : '#fff', 'left', s.you ? 900 : 600);
    text(c, ui.mode === 0 ? `+${GP_POINTS[i]} pts` : '', W / 2 + 320, y, 22, '#cfe8ff', 'right');
  });
  if (ui.mode === 0) text(c, `Grand Prix points so far: ${ui.gpPoints} — ${ui.gpRace < 3 ? 'next track in the cup' : 'cup complete!'}`,
    W / 2, H - 86, 26, '#ffd166', 'center');
  text(c, 'ENTER — continue · ESC — title', W / 2, H - 44, 24, '#fff', 'center');
}
export function drawPause(c) {
  c.fillStyle = 'rgba(4,10,24,0.66)'; c.fillRect(0, 0, W, H);
  panel(c, W / 2 - 320, 190, 640, 340);
  text(c, 'PAUSED — warung break', W / 2, 258, 40, '#ffd166', 'center', 900);
  ['↑ gas · ↓ brake/reverse · ←→ steer', 'SHIFT + steer = drift, release for boost',
   'SPACE = use item · drive through ? boxes', 'Alley shortcut glows on the right shoulder',
   'P / ESC resume · Q quit to title'].forEach((line, i) =>
    text(c, line, W / 2, 318 + i * 42, 23, '#e8f4ff', 'center', 600));
}
