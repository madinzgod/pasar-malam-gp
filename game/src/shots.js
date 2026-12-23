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
    p.speed = MAX_SPEED * 0.93; p.x = -0.18; p.boost = 1.4; p.meter = 88;
    p.drifting = true; p.driftTier = 3; p.driftCharge = 0.92; // magenta sparks
    p.item = ITEMS.find((i) => i.id === (name === 'race' ? 'cabai' : 'sate'));
    race.positionZ = ((p.dist % track.length) + track.length) % track.length;
    race.raceTime = 96.4; race.raceTimeText = '1:36.4'; race.bestLapText = '0:47.2';
    race.steerVisual = 0.55;
    // Two leaders in sight, the pack behind: POS 3 chasing, road readable.
    const gaps = [4300, 8600, -5200, -9800, -14600, -19800, -25400, -31800, -38600, -45800, -53400];
    const lanes = [-0.42, 0.38, 0.5, -0.45, 0.15, -0.3, 0.55, -0.55, 0.3, -0.2, 0.6];
    race.rivals.forEach((r, i) => { r.dist = p.dist + gaps[i]; r.lane = lanes[i];
      r.speed = MAX_SPEED * 0.9; r.shield = i === 1; });
    race.standingsNow = standings(race);
    race.position = race.standingsNow.findIndex((s) => s.you) + 1;
    race.standingsPanel = true;
    race.log(name === 'race' ? '🌶 MAGENTA drift boost — POS 3, leader in sight!'
      : '🍢 Sate Skewers ready — POS 3 on Terrace Climb!');
    race.messageUntil = 99;
    ctx.state = 'race';
  }
}
