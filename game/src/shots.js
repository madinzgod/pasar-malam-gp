// Deterministic screenshot scenes: cover, night-market race, cup select, sawah dawn.
import { ITEMS, MAX_SPEED } from './config.js';
import { standings } from './racers.js';

export function applyShot(name, ctx) {
  const { ui, newRace, getRace, setTime } = ctx;
  setTime(12.4);
  if (name === 'cover') { ui.mode = 0; ui.racer = 0; ctx.state = 'title'; return; }
  if (name === 'select') { ui.mode = 0; ui.trackIndex = 1; ui.unlocked = true; ctx.state = 'select'; return; }
  if (name === 'race' || name === 'sawah') {
    ui.mode = 0; ui.racer = 1;
    newRace(name === 'race' ? 1 : 4);
    const race = getRace(), track = race.track, p = race.player;
    race.countdown = 0; race.state = 'race';
    // Lap 2, charging at the checkered line with the pack just ahead.
    p.dist = track.length * 2 - 5200; p.lap = 2;
    p.speed = MAX_SPEED * 0.93; p.x = -0.18; p.boost = 1.4; p.meter = 72;
    p.item = ITEMS.find((i) => i.id === (name === 'race' ? 'cabai' : 'kembang'));
    race.positionZ = ((p.dist % track.length) + track.length) % track.length;
    race.raceTime = 96.4; race.raceTimeText = '1:36.4'; race.bestLapText = '0:47.2';
    race.steerVisual = 0.55;
    const gaps = [3500, 5800, 9400, 14600, 20800, -4200, -9800, -16500, -24000, -33000, -45000];
    const lanes = [-0.5, 0.42, -0.1, 0.6, -0.62, 0.5, -0.45, 0.15, -0.3, 0.55, -0.55];
    race.rivals.forEach((r, i) => { r.dist = p.dist + gaps[i]; r.lane = lanes[i];
      r.speed = MAX_SPEED * 0.9; r.shield = i === 1; });
    race.standingsNow = standings(race);
    race.position = race.standingsNow.findIndex((s) => s.you) + 1;
    race.standingsPanel = name === 'sawah';
    race.log(name === 'race' ? '🌶 Cabai Turbo ready — final stretch of lap 2!'
      : '🎆 Kembang Api ready — 6 racers in blast range!');
    race.messageUntil = 99;
    ctx.state = 'race';
  }
}
