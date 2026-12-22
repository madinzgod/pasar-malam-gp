// Eleven rival odong-odongs: racing lines, rubber-banding, item mischief.
import { RIVAL_NAMES, RACERS, MAX_SPEED } from './config.js';
import { mulberry, findSegment } from './track.js';

export function makeRivals(playerName, seed) {
  const rnd = mulberry(seed);
  const names = RIVAL_NAMES.filter((n) => n !== playerName);
  return names.slice(0, 11).map((name, i) => {
    const base = RACERS[i % RACERS.length];
    return { name, hue: (base.hue + i * 33) % 360, skill: 0.86 + rnd() * 0.13,
      dist: 1800 + Math.floor(i / 2) * 2600 + (i % 2) * 900, lane: (i % 2 ? 0.45 : -0.45), laneTarget: 0,
      speed: 0, spin: 0, frozen: 0, shield: false, itemTimer: 5 + rnd() * 9,
      wobble: rnd() * 9, finished: 0, lap: 1 };
  });
}
// One AI step. Rivals slow for bends, hunt the shortcut sometimes, and the
// pack stretches and compresses so first place is never a parade.
export function stepRival(r, dt, race) {
  const track = race.track;
  // Finished rivals coast down by time, not by frame count (120Hz-safe).
  if (r.finished) { r.speed *= Math.pow(0.99, dt * 60); r.dist += r.speed * dt; return; }
  if (r.spin > 0 || r.frozen > 0) {
    r.spin = Math.max(0, r.spin - dt); r.frozen = Math.max(0, r.frozen - dt);
    r.speed = Math.max(0, r.speed - MAX_SPEED * 1.6 * dt); r.dist += r.speed * dt; return;
  }
  const seg = findSegment(track, r.dist);
  const bend = Math.abs(seg.curve);
  let top = MAX_SPEED * r.skill * (1 - Math.min(0.34, bend * 0.045));
  const gap = r.dist - race.player.dist;                    // rubber-band, gently
  top *= gap > 90000 ? 0.94 : gap < -90000 ? 1.05 : 1;
  if (seg.shortcut && r.lane > 0.9) top *= 1.16;            // alley shortcut pays
  r.speed += Math.sign(top - r.speed) * Math.min(Math.abs(top - r.speed), MAX_SPEED * 0.32 * dt);
  r.dist += r.speed * dt;
  r.wobble += dt;
  if (Math.random() < dt * 0.25) r.laneTarget = seg.shortcut && Math.random() < 0.4 ? 1.25 : (Math.random() * 1.5 - 0.75);
  r.lane += (r.laneTarget + Math.sin(r.wobble * 1.7) * 0.08 - r.lane) * Math.min(1, dt * 1.6);
  r.itemTimer -= dt;
  if (r.itemTimer <= 0) {                                    // rivals use items too
    r.itemTimer = 7 + Math.random() * 9;
    const roll = Math.random();
    if (roll < 0.3) r.boostFx = 1.6, r.speed = Math.min(MAX_SPEED * 1.12, r.speed * 1.18);
    // The skewer flies even into a shield: hitPlayer spends the shield.
    else if (roll < 0.42 && race.player.dist > r.dist && race.player.dist - r.dist < 30000)
      race.hitPlayer(`${r.name}'s sate skewer`);
    else if (roll < 0.5) r.shield = true;
  }
  if (r.boostFx > 0) r.boostFx -= dt;
}
export function standings(race) {
  const all = [{ name: race.player.name, dist: race.player.dist, you: true, finished: race.player.finished },
    ...race.rivals.map((r) => ({ name: r.name, dist: r.dist, finished: r.finished }))];
  return all.sort((a, b) => (b.finished ? 1e12 - b.finished : b.dist) - (a.finished ? 1e12 - a.finished : a.dist));
}
