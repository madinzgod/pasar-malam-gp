// Track building: seeded pseudo-3D roads — curves, hills, item boxes, shortcuts.
import { SEG_LEN, RUMBLE, ROAD_W, THEMES } from './config.js';

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const easeInOut = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);

export function buildTrack(def) {
  const rnd = mulberry(def.seed);
  const segments = [];
  const addSeg = (curve, y) => {
    const n = segments.length;
    segments.push({ index: n, curve, p1: { world: { y: lastY(), z: n * SEG_LEN } },
      p2: { world: { y, z: (n + 1) * SEG_LEN } },
      color: Math.floor(n / RUMBLE) % 2, sprites: [], boxes: [], shortcut: false });
  };
  const lastY = () => (segments.length ? segments[segments.length - 1].p2.world.y : 0);
  const addRoad = (enter, hold, leave, curve, hill) => {
    const startY = lastY(), endY = startY + hill * SEG_LEN, total = enter + hold + leave;
    for (let n = 0; n < enter; n++) addSeg(easeInOut(0, curve, n / enter), easeInOut(startY, endY, n / total));
    for (let n = 0; n < hold; n++) addSeg(curve, easeInOut(startY, endY, (enter + n) / total));
    for (let n = 0; n < leave; n++) addSeg(easeInOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total));
  };
  // A fairground lap: straights to learn, bends that bite, one shortcut alley.
  addRoad(25, 25, 25, 0, 0);                       // start straight, grid + gantry
  const bends = 7 + Math.floor(rnd() * 3);
  for (let i = 0; i < bends; i++) {
    const curve = (2 + rnd() * 4.5) * (rnd() < 0.5 ? -1 : 1);
    addRoad(20 + rnd() * 20 | 0, 20 + rnd() * 25 | 0, 20 + rnd() * 20 | 0, curve, (rnd() - 0.45) * 55);
    if (i % 2 === 0) addRoad(15, 15, 15, 0, (rnd() - 0.5) * 30);
  }
  addRoad(30, 30, 30, (rnd() < 0.5 ? -1 : 1) * 3, -lastY() / SEG_LEN); // settle back to start height
  const theme = THEMES[def.theme];
  // Roadside dressing + item-box rows + one marked shortcut stretch.
  const shortcutAt = Math.floor(segments.length * (0.45 + rnd() * 0.2));
  segments.forEach((seg, i) => {
    if (i % 4 === 0) seg.sprites.push({ kind: theme.decor, offset: -1.55 - rnd() * 0.9, seed: rnd() });
    if (i % 4 === 2) seg.sprites.push({ kind: theme.decor, offset: 1.55 + rnd() * 0.9, seed: rnd() });
    if (i % 37 === 18 && i > 60) for (const lane of [-0.55, 0, 0.55]) seg.boxes.push({ lane, taken: 0 });
    if (i >= shortcutAt && i < shortcutAt + 42) seg.shortcut = true;
    if (i < RUMBLE * 2) seg.startLine = true;
  });
  return { def, segments, length: segments.length * SEG_LEN, theme, shortcutAt };
}
export const findSegment = (track, z) => {
  const n = track.segments.length;
  return track.segments[((Math.floor(z / SEG_LEN) % n) + n) % n];
};
export function project(p, camX, camY, camZ, width, height) {
  const dz = p.world.z - camZ;
  p.camera = { x: (p.world.x || 0) - camX, y: p.world.y - camY, z: dz };
  p.screen = { scale: 0.84 / Math.max(1, dz), x: 0, y: 0, w: 0 };
  p.screen.x = Math.round(width / 2 + p.screen.scale * p.camera.x * width / 2);
  p.screen.y = Math.round(height / 2 - p.screen.scale * p.camera.y * height / 2);
  p.screen.w = Math.round(p.screen.scale * ROAD_W * width / 2);
}
