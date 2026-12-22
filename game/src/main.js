// Pasar Malam GP — race loop: physics, drift, slipstream, laps, cups, ghost.
import { W, H, SEG_LEN, CAM_H, CAM_DEPTH, MAX_SPEED, RACERS, TRACKS, GP_POINTS, ITEMS,
  PLAY_BUTTON, inPlayButton } from './config.js';
import { buildTrack, findSegment } from './track.js';
import { makeRivals, stepRival, standings } from './racers.js';
import { rollItem, useItem } from './items.js';
import { loadImages, renderRace, drawHud } from './render.js';
import { drawTitle, drawSelect, drawCountdown, drawResults, drawPause } from './screens.js';
import { initInput, input, keys, pointer } from './input.js';
import { unlockAudio, engineSound, sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game'), c = canvas.getContext('2d');
loadImages();
// Storage can be blocked outright inside some iframes; progress is a
// nicety, a blank game is not. Every read/write goes through these.
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* play on */ } },
};
const ui = { mode: 0, racer: 0, trackIndex: 0, gpPoints: 0, gpRace: 0,
  unlocked: store.get('pmgp-unlocked') === '1' };
let state = 'title', race = null, last = performance.now(), time = 0, shotMode = null;
let stateAt = performance.now(), itemWasDown = false;
// Every screen change stamps its time; taps in the first 350ms after a
// transition are the tail of the previous tap, not a new command.
function go(next) { state = next; stateAt = performance.now(); if (race) race.state = next; }
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}.${Math.floor((s % 1) * 10)}`;

function newRace(trackIndex) {
  const def = TRACKS[trackIndex], track = buildTrack(def), me = RACERS[ui.racer];
  race = { track, state: 'countdown', countdown: 3.2, position: 12, skyOffset: 0, steerVisual: 0,
    raceTime: 0, raceTimeText: '0:00.0', bestLap: Infinity, bestLapText: '—', lapStart: 0,
    message: '', messageUntil: 0, bombs: [], standingsPanel: false, standingsNow: [], sfx,
    player: { name: me.name, hue: me.hue, x: 0, dist: 0, speed: 0, lap: 1, item: null, meter: 0,
      boost: 0, driftBoost: 0, drifting: false, driftCharge: 0, driftTier: 0, shield: false,
      payung: 0, kite: 0, spin: 0, finished: 0, stats: me },
    rivals: ui.mode === 1 ? [] : makeRivals(me.name, def.seed * 7),
    log(msg) { this.message = msg; this.messageUntil = time + 3.2; },
    hitPlayer(why) { const p = this.player;
      if (p.shield) { p.shield = false; this.log('🛡 Kerupuk Shield ate the hit!'); return; }
      if (p.spin > 0) return; p.spin = 1.8; sfx.spin(); this.log(`💥 ${why} — you spin once!`); },
  };
  race.positionZ = 0;
  if (ui.mode === 1) { // time trial ghost at your stored best-lap pace
    const best = parseFloat(store.get('pmgp-best-' + def.index) || '0');
    race.ghostPace = best > 0 ? track.length / best : MAX_SPEED * 0.82;
    race.rivals = [{ name: '👻 Ghost', hue: 185, dist: 2500, lane: 0, speed: race.ghostPace,
      spin: 0, frozen: 0, shield: false, itemTimer: 1e9, wobble: 0, finished: 0, ghost: true, skill: 1 }];
  }
  go('countdown');
}
function startFromSelect() {
  if (ui.mode === 0) { ui.gpRace = 0; ui.gpPoints = 0; ui.trackIndex = Math.floor(ui.trackIndex / 4) * 4; }
  newRace(ui.trackIndex);
}
// The one confirm path every device shares: Enter, click and tap all land
// here, so no screen can strand a mouse-only or touch-only player.
function confirm() {
  if (state === 'title') { sfx.click(); go('select'); }
  else if (state === 'select') {
    if (ui.trackIndex >= 12 && !ui.unlocked) { sfx.spin(); return; }
    sfx.click(); startFromSelect();
  } else if (state === 'pause') {
    itemWasDown = input.item;   // resuming must not fire the held item
    go(race.countdown > 0 ? 'countdown' : 'race');
  } else if (state === 'results') {
    if (ui.mode === 0 && ui.gpRace < 3) { ui.gpRace++; ui.trackIndex++; newRace(ui.trackIndex); }
    else if (ui.mode === 0) { ui.unlocked = true; store.set('pmgp-unlocked', '1'); go('title'); }
    else go('select');
  }
}
initInput(canvas, (key) => {
  unlockAudio();
  if (shotMode) return;
  if (state === 'title') {
    if (key === 'ArrowUp') ui.mode = (ui.mode + 2) % 3;
    if (key === 'ArrowDown') ui.mode = (ui.mode + 1) % 3;
    if (key === 'ArrowLeft') ui.racer = (ui.racer + RACERS.length - 1) % RACERS.length;
    if (key === 'ArrowRight') ui.racer = (ui.racer + 1) % RACERS.length;
    if (key === 'Enter') confirm();
  } else if (state === 'select') {
    if (key === 'ArrowLeft') ui.trackIndex = (ui.trackIndex + 15) % 16;
    if (key === 'ArrowRight') ui.trackIndex = (ui.trackIndex + 1) % 16;
    if (key === 'ArrowUp') ui.trackIndex = (ui.trackIndex + 12) % 16;
    if (key === 'ArrowDown') ui.trackIndex = (ui.trackIndex + 4) % 16;
    if (key === 'Escape') go('title');
    if (key === 'Enter') confirm();
  } else if (state === 'race' || state === 'countdown') {
    if (key === 'p' || key === 'Escape') go('pause');
    if (key === 'Tab') { race.standingsPanel = !race.standingsPanel; }
  } else if (state === 'pause') {
    if (key === 'q') { go('title'); race = null; }
    else confirm();
  } else if (state === 'results') {
    if (key === 'Escape') go('title');
    if (key === 'Enter') confirm();
  }
}, (x, y, downX, downY) => {
  unlockAudio();
  if (shotMode) return;
  // One tap, one screen: ignore the tail of the tap that got us here.
  if (performance.now() - stateAt < 350) return;
  if (state === 'title') {
    // PLAY only counts when the press both began and ended on the button.
    if (inPlayButton(x, y) && inPlayButton(downX, downY)) confirm();
  } else if (state === 'select') {
    // Clicking a track card races that track; clicking elsewhere is Enter.
    const ci = Math.floor((x - 34) / 312), ti = Math.floor((y - 196) / 92);
    if (ci >= 0 && ci < 4 && ti >= 0 && ti < 4
        && x >= 34 + ci * 312 + 12 && x <= 34 + ci * 312 + 280
        && y >= 196 + ti * 92 && y <= 196 + ti * 92 + 80) {
      ui.trackIndex = ci * 4 + ti;
    }
    confirm();
  } else if (state === 'results' || state === 'pause') {
    confirm();
  }
});
function stepRace(dt) {
  const p = race.player, track = race.track;
  if (race.countdown > 0) {
    const before = Math.ceil(race.countdown);
    race.countdown -= dt;
    if (Math.ceil(race.countdown) !== before) sfx.count(race.countdown <= 0);
    if (race.countdown <= 0) { go('race'); race.log('🏁 GO! First to cross the line wins the fair!'); }
    race.position = standings(race).findIndex((s) => s.you) + 1;
    race.standingsNow = standings(race);
    return;
  }
  race.raceTime += dt; race.raceTimeText = fmt(race.raceTime);
  const seg = findSegment(track, p.dist + CAM_H * CAM_DEPTH);
  const speedRatio = p.speed / MAX_SPEED, wet = track.theme.wet;
  const grip = (0.72 + p.stats.grip * 0.045) * (p.payung > 0 ? 1.25 : 1 - wet * 0.22);
  const steer = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  race.steerVisual += (steer - race.steerVisual) * Math.min(1, dt * 10);
  // Drift: hold SHIFT through a bend, release for a tiered boost.
  const wantDrift = input.drift && steer !== 0 && speedRatio > 0.42 && p.spin <= 0;
  if (wantDrift) {
    if (!p.drifting) { p.drifting = true; p.driftCharge = 0; }
    p.driftCharge += dt * (0.8 + Math.abs(seg.curve) * 0.16);
    p.driftTier = p.driftCharge > 2.1 ? 3 : p.driftCharge > 1.25 ? 2 : p.driftCharge > 0.55 ? 1 : 0;
  } else if (p.drifting) {
    p.drifting = false;
    if (p.driftTier > 0) { p.boost = Math.max(p.boost, 0.7 + p.driftTier * 0.65); sfx.boost();
      race.log(`🔥 Drift boost ${['', 'BLUE', 'ORANGE', 'MAGENTA'][p.driftTier]}!`); }
    p.driftCharge = 0; p.driftTier = 0;
  }
  const dx = dt * 2.35 * grip * (0.35 + speedRatio) * (p.drifting ? 1.45 : 1);
  p.x += steer * dx;
  p.x -= seg.curve * speedRatio * dt * 0.62 / grip;      // centrifugal push
  const onShortcut = seg.shortcut && p.x > 1 && p.x < 1.9;
  const offroad = Math.abs(p.x) > 1 && !onShortcut;
  let top = MAX_SPEED * (0.9 + p.stats.speed * 0.016);
  if (p.boost > 0) { top *= 1.34; p.boost = Math.max(0, p.boost - dt); }
  if (onShortcut) top *= 1.13;
  if (offroad) top = Math.min(top, MAX_SPEED * 0.38);
  if (p.spin > 0) { p.spin -= dt; top = MAX_SPEED * 0.12; }
  if (input.gas && p.spin <= 0) p.speed += MAX_SPEED * (0.34 + p.stats.accel * 0.035) * dt * (p.boost > 0 ? 1.5 : 1);
  else p.speed -= MAX_SPEED * 0.22 * dt;
  if (input.brake) p.speed -= MAX_SPEED * 0.85 * dt;
  p.speed = Math.max(0, Math.min(p.speed, top + (p.speed > top ? -MAX_SPEED * dt : 0)));
  if (p.speed > top) p.speed = Math.max(top, p.speed - MAX_SPEED * 0.9 * dt);
  p.x = Math.max(-2.4, Math.min(2.4, p.x));
  const prevDist = p.dist;
  p.dist += p.speed * dt;
  race.positionZ = ((p.dist % track.length) + track.length) % track.length;
  race.skyOffset += seg.curve * speedRatio * dt * 26;
  // Slipstream: tuck behind a rival, charge, slingshot.
  const draft = race.rivals.some((r) => !r.ghost && r.dist - p.dist > 1200 && r.dist - p.dist < 7500
    && Math.abs(r.lane - p.x) < 0.42);
  if (draft && speedRatio > 0.5) { p.meter = Math.min(100, p.meter + dt * 34);
    if (p.meter >= 100) { p.meter = 0; p.boost = Math.max(p.boost, 1.7); sfx.boost(); race.log('💨 Slipstream slingshot!'); } }
  // Item boxes
  const pSeg = findSegment(track, p.dist + CAM_H * CAM_DEPTH);
  for (const box of pSeg.boxes) {
    if (box.taken <= time && Math.abs(box.lane - p.x) < 0.42 && !p.item) {
      box.taken = time + 6;
      p.item = rollItem(race.position, (p.dist | 0) + race.raceTime * 100 | 0);
      sfx.pickup(); race.log(`${p.item.icon} ${p.item.name} — SPACE to use`);
    }
  }
  const itemDown = input.item;
  if (itemDown && !itemWasDown && p.item) { useItem(p.item, race); p.item = null; }
  itemWasDown = itemDown;
  if (p.payung > 0) p.payung = Math.max(0, p.payung - dt);
  if (p.kite > 0) p.kite = Math.max(0, p.kite - dt);
  // Bombs + rival contact
  race.bombs = race.bombs.filter((b) => p.dist - b.dist < track.length);
  for (const r of race.rivals) {
    if (r.ghost) { r.dist += race.ghostPace * dt; continue; }
    stepRival(r, dt, race);
    if (!r.finished && r.dist >= track.def.laps * track.length) r.finished = race.raceTime;
    for (const b of race.bombs)
      if (Math.abs(r.dist - b.dist) < 700 && Math.abs(r.lane - b.lane) < 0.45 && r.spin <= 0) {
        r.spin = 2.2; race.log(`🍲 Bakso Bomb got ${r.name}!`); b.dist = -1e9; }
    if (Math.abs(r.dist - p.dist) < 950 && Math.abs(r.lane - p.x) < 0.4 && speedRatio > 0.2) {
      p.speed *= 0.86; p.x += (p.x < r.lane ? -1 : 1) * dt * 1.6;   // bump, no stuck karts
    }
  }
  // Laps and finish
  const lapNow = Math.floor(p.dist / track.length) + 1;
  if (lapNow > p.lap && lapNow <= track.def.laps) {
    // Fresh item boxes every lap, not just when their 6s timer expires.
    for (const seg2 of track.segments) for (const box of seg2.boxes) box.taken = 0;
    const lapTime = race.raceTime - race.lapStart; race.lapStart = race.raceTime;
    if (lapTime < race.bestLap) { race.bestLap = lapTime; race.bestLapText = fmt(lapTime); }
    sfx.lap(); race.log(lapNow === track.def.laps ? '🏁 FINAL LAP!' : `Lap ${lapNow} — ${fmt(lapTime)}`);
  }
  p.lap = Math.min(lapNow, track.def.laps);
  race.standingsNow = standings(race);
  race.position = race.standingsNow.findIndex((s) => s.you) + 1;
  engineSound(speedRatio, p.boost > 0);
  if (p.dist >= track.def.laps * track.length && !p.finished) {
    p.finished = race.raceTime;
    const lapTime = race.raceTime - race.lapStart;
    if (lapTime < race.bestLap) { race.bestLap = lapTime; race.bestLapText = fmt(lapTime); }
    if (ui.mode === 1) { const prev = parseFloat(store.get('pmgp-best-' + track.def.index) || '0');
      if (!prev || race.bestLap < prev) store.set('pmgp-best-' + track.def.index, String(race.bestLap)); }
    race.finalStandings = standings(race);
    race.finalPosition = race.finalStandings.findIndex((s) => s.you) + 1;
    if (ui.mode === 0) ui.gpPoints += GP_POINTS[race.finalPosition - 1];
    sfx.win(); go('results');
  }
  void prevDist;
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shotMode) time += dt;
  if (race) race.state = state;
  // Pointer cursor only where a click does something special: PLAY.
  canvas.style.cursor = state === 'title' && inPlayButton(pointer.x, pointer.y) ? 'pointer' : '';
  if (state === 'title') drawTitle(c, ui, time);
  else if (state === 'select') drawSelect(c, ui);
  else if (race) {
    if ((state === 'race' || state === 'countdown') && !shotMode) { race.state = state; stepRace(dt); }
    renderRace(c, race, time);
    if (state === 'countdown') { drawHud(c, race, time); drawCountdown(c, race); }
    else if (state === 'results') drawResults(c, race, ui);
    else if (state === 'pause') { drawHud(c, race, time); drawPause(c); }
    else drawHud(c, race, time);
  }
  requestAnimationFrame(frame);
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  shotMode = shot;
  const ctx = { ui, newRace, setState: (s) => { state = s; }, getRace: () => race, setTime: (t) => { time = t; } };
  // Wait for art, then pose the deterministic scene.
  const waitArt = () => {
    const imgs = [...document.images];
    if (Object.values(window.__pmgpImages || {}).length) return;
    applyShot(shot, ctx); state = ctx.state || state;
    window.__shotReady = true;
  };
  setTimeout(waitArt, 350);
}
window.__pmgp = { get state() { return state; }, get race() { return race; }, ui, newRace,
  setState: (s) => { state = s; }, ITEMS, playButton: PLAY_BUTTON };
requestAnimationFrame(frame);
