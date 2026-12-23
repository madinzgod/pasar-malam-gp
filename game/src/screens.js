// Screens over the painted art: title, cup/track select, results, podium.
import { W, H, CUPS, TRACKS, RACERS, ITEMS, GP_POINTS, PLAY_BUTTON, inPlayButton } from './config.js';
import { images, imgReady, panel, rr, text } from './render.js';
import { pointer } from './input.js';

function fullPlate(c, key) {
  const img = images[key];
  c.fillStyle = '#0b2a3d'; c.fillRect(0, 0, W, H);
  if (imgReady(img)) c.drawImage(img, 0, 0, W, H);
  else {
    // Painted fallback fairground while art loads, or if it never arrives:
    // lantern strings over a dusk gradient, never a blank screen.
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#123c5c'); sky.addColorStop(0.6, '#0b2a3d'); sky.addColorStop(1, '#07182b');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    const cols = ['#ff5964', '#ffd166', '#22d3ee', '#ff2e97', '#7CFC9A'];
    for (let row = 0; row < 4; row++) {
      c.strokeStyle = 'rgba(10,16,30,0.8)'; c.lineWidth = 3; c.beginPath();
      for (let x = 0; x <= W; x += 40) {
        const y = 40 + row * 150 + Math.sin(x / W * Math.PI) * 46;
        if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      for (let i = 0; i < 16; i++) {
        const x = 40 + i * 80, y = 46 + row * 150 + Math.sin(x / W * Math.PI) * 46;
        c.fillStyle = cols[(i + row) % cols.length];
        c.beginPath(); c.ellipse(x, y + 16, 13, 18, 0, 0, 7); c.fill();
      }
    }
  }
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(4,10,24,0.42)'); g.addColorStop(0.55, 'rgba(4,10,24,0.05)');
  g.addColorStop(1, 'rgba(4,10,24,0.72)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
export function drawTitle(c, ui, time) {
  fullPlate(c, 'key');
  text(c, 'PASAR MALAM', W / 2, 118, 92, '#ffd166', 'center', 900);
  text(c, '— GP —', W / 2, 196, 84, '#ff2e97', 'center', 900);
  text(c, 'Odong-odong kart racing through the Indonesian night market', W / 2, 238, 27, '#e8f4ff', 'center', 600);
  panel(c, W / 2 - 470, 258, 940, 56, 28);
  text(c, '4 CUPS · 16 TRACKS · 12 RACERS · 10 ITEMS · 3 LAPS · DRIFT BOOST', W / 2, 295, 27, '#fff', 'center', 900);
  const modes = ['🏆 GRAND PRIX — 4 cups, points race', '⏱ TIME TRIAL — chase your ghost lap', '⚔ VERSUS — one track, twelve karts'];
  modes.forEach((m, i) => {
    const y = 356 + i * 66, sel = ui.mode === i;
    panel(c, W / 2 - 330, y, 660, 54, 16);
    if (sel) { c.strokeStyle = '#ffd166'; c.lineWidth = 4;
      rr(c, W / 2 - 330, y, 660, 54, 16); c.stroke(); }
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
  text(c, 'SPACE item · click PLAY or press ENTER', W - 474, H - 50, 20, '#e8f4ff', 'left', 600);
  drawPlayButton(c, time);
}
// The big neon PLAY sign: lantern-pink to marigold gradient, gold rim,
// pulsing glow so the eye lands on it first on the cover shot.
export function drawPlayButton(c, time) {
  const b = PLAY_BUTTON, hover = inPlayButton(pointer.x, pointer.y);
  const pressed = hover && pointer.down;
  const pulse = 0.5 + 0.5 * Math.sin(time * 4);
  const grow = pressed ? -3 : hover ? 5 : pulse * 2;
  const x = b.x - grow, y = b.y - grow, w = b.w + grow * 2, h = b.h + grow * 2;
  c.save();
  c.shadowColor = hover ? 'rgba(255,209,102,0.95)' : 'rgba(255,46,151,0.75)';
  c.shadowBlur = hover ? 34 : 18 + pulse * 14;
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, hover ? '#ff5fa8' : '#ff2e97');
  g.addColorStop(0.55, '#ff5964');
  g.addColorStop(1, hover ? '#ffb84d' : '#f4845f');
  c.fillStyle = g;
  rr(c, x, y, w, h, 24); c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = '#ffd166'; c.lineWidth = hover ? 6 : 4;
  rr(c, x, y, w, h, 24); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2;
  rr(c, x + 7, y + 7, w - 14, h - 14, 18); c.stroke();
  // Lantern bulbs along the rim, alternating gold and cyan like the stalls.
  for (let i = 0; i < 9; i++) {
    const lx = x + 26 + i * (w - 52) / 8;
    c.fillStyle = (i + Math.floor(time * 2)) % 2 ? '#ffd166' : '#22d3ee';
    c.beginPath(); c.arc(lx, y + 3, 5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(lx, y + h - 3, 5, 0, Math.PI * 2); c.fill();
  }
  text(c, '▶ PLAY', W / 2, y + 56 + (pressed ? 3 : 0), 48, '#ffffff', 'center', 900);
  text(c, 'click · tap · Enter', W / 2, y + 82 + (pressed ? 3 : 0), 17, '#fff3d6', 'center', 700);
  c.restore();
}
export function drawSelect(c, ui) {
  fullPlate(c, ui.trackIndex < 8 && ui.trackIndex >= 4 ? 'sawah' : 'pasar');
  text(c, ui.mode === 0 ? 'CHOOSE YOUR CUP' : 'CHOOSE YOUR TRACK', W / 2, 74, 52, '#ffd166', 'center', 900);
  CUPS.forEach((cup, ci) => {
    const x = 34 + ci * 312;
    panel(c, x, 100, 292, 448);
    text(c, cup.name.toUpperCase(), x + 146, 146, 23, '#ff2e97', 'center', 900);
    text(c, cup.weather, x + 146, 176, 18, '#8fb8d8', 'center', 600);
    cup.tracks.forEach((name, ti) => {
      const idx = ci * 4 + ti, y = 188 + ti * 88, sel = ui.trackIndex === idx;
      const locked = ci === 3 && !ui.unlocked;
      if (sel) { c.fillStyle = 'rgba(255,209,102,0.28)';
        rr(c, x + 12, y, 268, 80, 14); c.fill();
        c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.stroke(); }
      text(c, locked ? '🔒 ' + name : name, x + 146, y + 36, 21, locked ? '#7d93a8' : '#fff', 'center');
      text(c, `3 laps · 12 racers · ${cup.weather}`, x + 146, y + 64, 15, '#cfe8ff', 'center', 600);
    });
  });
  const r = RACERS[ui.racer];
  panel(c, 34, 560, 760, 104);
  text(c, `${r.name} · ${r.kart}`, 58, 604, 28, '#ffd166');
  text(c, `Speed ${r.speed}/10 · Accel ${r.accel}/10 · Grip ${r.grip}/10 — ${r.blurb}`, 58, 640, 19, '#e8f4ff', 'left', 600);
  panel(c, 818, 560, 428, 104);
  text(c, 'ITEMS ON TRACK', 842, 598, 19, '#ff2e97');
  c.font = '30px system-ui'; c.textAlign = 'left';
  c.fillText(ITEMS.map((i) => i.icon).join(' '), 842, 644);
  text(c, 'CLICK a track or press ENTER — to the grid', W / 2, H - 18, 20, '#fff', 'center');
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
      rr(c, W / 2 - 344, y - 26, 688, 32, 10); c.fill(); }
    text(c, `${i + 1}.`, W / 2 - 320, y, 23, '#ffd166');
    text(c, s.name + (s.you ? ' (YOU)' : ''), W / 2 - 268, y, 23, s.you ? '#22d3ee' : '#fff', 'left', s.you ? 900 : 600);
    text(c, ui.mode === 0 ? `+${GP_POINTS[i]} pts` : '', W / 2 + 320, y, 22, '#cfe8ff', 'right');
  });
  if (ui.mode === 0) text(c, `Grand Prix points so far: ${ui.gpPoints} — ${ui.gpRace < 3 ? 'next track in the cup' : 'cup complete!'}`,
    W / 2, H - 86, 26, '#ffd166', 'center');
  text(c, 'CLICK or ENTER — continue · ESC — title', W / 2, H - 44, 24, '#fff', 'center');
}
export function drawPause(c) {
  c.fillStyle = 'rgba(4,10,24,0.66)'; c.fillRect(0, 0, W, H);
  panel(c, W / 2 - 320, 190, 640, 340);
  text(c, 'PAUSED — warung break', W / 2, 258, 40, '#ffd166', 'center', 900);
  ['↑ gas · ↓ brake/reverse · ←→ steer', 'SHIFT + steer = drift, release for boost',
   'SPACE = use item · drive through ? boxes', 'Alley shortcut glows on the right shoulder',
   'CLICK or P / ESC resume · Q quit to title'].forEach((line, i) =>
    text(c, line, W / 2, 318 + i * 42, 23, '#e8f4ff', 'center', 600));
}
