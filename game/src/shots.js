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
    // Two different moments, never the same staged frame twice:
    // pasar = lap 2, POS 4 in a tight pack under the gantry;
    // sawah = final lap, POS 2 hunting the leader to the finish.
    const fin = name === 'sawah';
    p.dist = track.length * (fin ? 3 : 2) - 5200; p.lap = fin ? 3 : 2;
    p.speed = MAX_SPEED * (fin ? 0.97 : 0.93); p.x = -0.18; p.boost = 1.4; p.meter = 88;
    p.drifting = true; p.driftTier = fin ? 2 : 3; p.driftCharge = 0.92;
    p.item = ITEMS.find((i) => i.id === (fin ? 'sate' : 'cabai'));
    race.positionZ = ((p.dist % track.length) + track.length) % track.length;
    race.raceTime = fin ? 144.8 : 96.4;
    race.raceTimeText = fin ? '2:24.8' : '1:36.4'; race.bestLapText = '0:47.2';
    race.steerVisual = 0.55;
    // Leaders close enough to read as karts, not dots: the pack is
    // the race, so the pack is what the screenshot must show.
    const gaps = fin
      ? [3100, -2600, -6100, -10400, -15200, -20500, -26300, -32600, -39400, -46700, -54500]
      : [2700, 4300, 6000, -3400, -8200, -13100, -18600, -24700, -31400, -38700, -46500];
    const lanes = [-0.45, 0.42, -0.05, 0.5, -0.45, 0.15, -0.3, 0.55, -0.55, 0.3, -0.2];
    race.rivals.forEach((r, i) => { r.dist = p.dist + gaps[i]; r.lane = lanes[i];
      r.speed = MAX_SPEED * 0.9; r.shield = i === (fin ? 0 : 1); });
    race.standingsNow = standings(race);
    race.position = race.standingsNow.findIndex((s) => s.you) + 1;
    race.standingsPanel = true;
    race.log(fin ? '🏁 FINAL LAP — POS 2, Sate Skewers ready!'
      : '🌶 MAGENTA drift boost — POS 4, pack in sight!');
    race.messageUntil = 99;
    ctx.state = 'race';
  }
}
