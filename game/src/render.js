// Rendering: pseudo-3D road over painted plates, kart sprites, HUD, minimap.
import { W, H, SEG_LEN, ROAD_W, CAM_H, CAM_DEPTH, DRAW_DIST, MAX_SPEED } from './config.js';
import { findSegment, project } from './track.js';

export const images = {};
export function loadImages() {
  for (const [key, src] of Object.entries({ key: 'assets/key-art.jpg', pasar: 'assets/track-pasar.jpg',
      sawah: 'assets/track-sawah.jpg', kart: 'assets/kart.png' })) {
    const img = new Image();
    img.onerror = () => { img.failed = true; };   // fallback art takes over
    img.src = src; images[key] = img;
  }
}
export const imgReady = (img) => !!(img && img.complete && img.naturalWidth && !img.failed);
// roundRect with a plain-rect fallback for older browsers.
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  else c.rect(x, y, w, h);
}
const poly = (c, x1, y1, x2, y2, x3, y3, x4, y4, fill) => {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.lineTo(x3, y3); c.lineTo(x4, y4); c.closePath(); c.fill();
};
function segment(c, x, y, w, x2, y2, w2, theme, color, startLine, shortcut) {
  const r1 = w / 15, r2 = w2 / 15, l1 = Math.min(w / 32, w * 0.013), l2 = Math.min(w2 / 32, w2 * 0.013);
  // Shoulders are translucent so the painted market/terraces show through
  // at the sides instead of a flat slab swallowing the lower half.
  c.globalAlpha = theme.groundAlpha ?? 0.62; c.fillStyle = theme.ground[color]; c.fillRect(0, y2, W, y - y2);
  c.globalAlpha = 1;
  poly(c, x - w - r1, y, x - w, y, x2 - w2, y2, x2 - w2 - r2, y2, theme.rumble[color]);
  poly(c, x + w + r1, y, x + w, y, x2 + w2, y2, x2 + w2 + r2, y2, theme.rumble[color]);
  poly(c, x - w, y, x + w, y, x2 + w2, y2, x2 - w2, y2, theme.road[color]);
  if (startLine) { // real checkered paint across the asphalt, 8 cells
    for (let i = 0; i < 8; i++) {
      const a = -1 + i * 0.25, b = a + 0.25;
      poly(c, x + a * w, y, x + b * w, y, x2 + b * w2, y2, x2 + a * w2, y2,
        (i + color) % 2 ? '#14141c' : '#f5f0e6');
    }
  }
  // Neon edge glow + wet lantern reflections streaking down the asphalt.
  const glow = 'rgba(34,211,238,0.55)';
  poly(c, x - w, y, x - w + Math.min(l1 * 1.6, w * 0.035), y, x2 - w2 + Math.min(l2 * 1.6, w2 * 0.035), y2, x2 - w2, y2, glow);
  poly(c, x + w - Math.min(l1 * 1.6, w * 0.035), y, x + w, y, x2 + w2, y2, x2 + w2 - Math.min(l2 * 1.6, w2 * 0.035), y2, glow);
  if (theme.wet > 0 && !startLine) {
    const cols = ['rgba(255,89,100,', 'rgba(255,209,102,', 'rgba(34,211,238,', 'rgba(255,46,151,'];
    for (let i = 0; i < 4; i++) {
      const off = -0.72 + i * 0.48, sw = 0.09 + (i % 2) * 0.05;
      poly(c, x + (off - sw) * w, y, x + (off + sw) * w, y,
        x2 + (off + sw) * w2, y2, x2 + (off - sw) * w2,
        cols[(i + color) % 4] + (0.018 * theme.wet) + ')');
    }
  }
  if (shortcut) poly(c, x + w, y, x + w * 1.85, y, x2 + w2 * 1.85, y2, x2 + w2, y2,
    color ? '#5c4a2d' : '#665233');
  if (color && !startLine) {
    poly(c, x - l1 / 2, y, x + l1 / 2, y, x2 + l2 / 2, y2, x2 - l2 / 2, y2, theme.lane);
    poly(c, x - w * 0.55 - l1 / 2, y, x - w * 0.55 + l1 / 2, y, x2 - w2 * 0.55 + l2 / 2, y2, x2 - w2 * 0.55 - l2 / 2, y2, theme.lane);
    poly(c, x + w * 0.55 - l1 / 2, y, x + w * 0.55 + l1 / 2, y, x2 + w2 * 0.55 + l2 / 2, y2, x2 + w2 * 0.55 - l2 / 2, y2, theme.lane);
  }
}
function decor(c, kind, x, y, s, seed) {
  const h = 2600 * s * W / 2 / 1000, w = h * 0.5;
  if (h < 4 || y < 0) return;
  c.save(); c.translate(x, y);
  if (kind === 'lantern' || kind === 'neon') {
    c.strokeStyle = '#1d1d2b'; c.lineWidth = Math.max(1, h * 0.03);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); c.stroke();
    const cols = ['#ff5964', '#ffd166', '#22d3ee', '#ff2e97', '#7CFC9A'];
    for (let i = 0; i < 3; i++) {
      const ly = -h * (0.98 - i * 0.22), col = cols[Math.floor(seed * 5 + i) % 5];
      const g = c.createRadialGradient(0, ly, 0, 0, ly, h * 0.16);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, ly, h * 0.16, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.ellipse(0, ly, w * 0.16, h * 0.09, 0, 0, 7); c.fill();
    }
  } else if (kind === 'palm') {
    c.strokeStyle = '#6b4a2a'; c.lineWidth = Math.max(1, h * 0.05);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(w * 0.2, -h * 0.6, w * 0.35, -h); c.stroke();
    c.strokeStyle = '#2e933c'; c.lineWidth = Math.max(1, h * 0.035);
    for (let i = 0; i < 6; i++) { const a = -0.4 - i * 0.45;
      c.beginPath(); c.moveTo(w * 0.35, -h);
      c.quadraticCurveTo(w * 0.35 + Math.cos(a) * w * 0.7, -h + Math.sin(a) * h * 0.3 - h * 0.12,
        w * 0.35 + Math.cos(a) * w * 1.15, -h + Math.sin(a) * h * 0.42 + h * 0.1); c.stroke(); }
  } else { // stall: striped warung awning
    c.fillStyle = '#7a4a2b'; c.fillRect(-w * 0.55, -h * 0.42, w * 1.1, h * 0.42);
    for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#f5f0e6' : '#e33e5a';
      c.beginPath(); c.moveTo(-w * 0.7 + i * w * 0.28, -h * 0.42); c.lineTo(-w * 0.56 + i * w * 0.28, -h * 0.72);
      c.lineTo(-w * 0.28 + i * w * 0.28, -h * 0.72); c.lineTo(-w * 0.42 + i * w * 0.28, -h * 0.42); c.fill(); }
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(0, -h * 0.3, Math.max(1.5, h * 0.05), 0, 7); c.fill();
  }
  c.restore();
}
function kartSprite(c, x, y, w, hue, tilt, spinAngle, frozen) {
  const img = images.kart, ready = imgReady(img);
  const h = ready ? w * img.naturalHeight / img.naturalWidth : w * 0.82;
  c.save(); c.translate(x, y); c.rotate(tilt + (spinAngle || 0));
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(0, 2, w * 0.42, h * 0.07, 0, 0, 7); c.fill();
  if (ready) {
    c.filter = `hue-rotate(${hue}deg) saturate(1.15)`;
    c.drawImage(img, -w / 2, -h, w, h); c.filter = 'none';
  } else {
    // Painted fallback kart: a kart is never silently invisible while the
    // sprite loads, or if it fails outright on a slow connection.
    const body = `hsl(${(hue + 340) % 360} 85% 55%)`;
    c.fillStyle = '#1d1d2b';
    for (const sx of [-0.38, 0.38]) { c.beginPath(); c.ellipse(sx * w, -h * 0.08, w * 0.13, h * 0.16, 0, 0, 7); c.fill(); }
    c.fillStyle = body; rr(c, -w * 0.42, -h * 0.52, w * 0.84, h * 0.42, w * 0.12); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)'; rr(c, -w * 0.3, -h * 0.78, w * 0.6, h * 0.34, w * 0.1); c.fill();
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(0, -h * 0.88, w * 0.11, 0, 7); c.fill();
    c.fillStyle = body; c.beginPath(); c.arc(0, -h * 0.92, w * 0.12, Math.PI, 0); c.fill();
  }
  if (frozen) { c.fillStyle = 'rgba(150,220,255,0.45)'; c.beginPath();
    c.ellipse(0, -h / 2, w * 0.5, h * 0.52, 0, 0, 7); c.fill(); }
  c.restore();
}
export function renderRace(c, race, time) {
  const { track, player } = race, theme = track.theme;
  const plate = images[track.def.theme === 'sawah' ? 'sawah' : 'pasar'];
  c.fillStyle = theme.sky; c.fillRect(0, 0, W, H);
  if (imgReady(plate)) {
    const off = ((race.skyOffset % W) + W) % W;
    c.drawImage(plate, -off, 0, W, H);
    // Second plate mirrored, so the join is a reflection, not a hard seam.
    c.save(); c.translate(W - off, 0); c.scale(-1, 1);
    c.drawImage(plate, -W, 0, W, H); c.restore();
    const grad = c.createLinearGradient(0, H * 0.35, 0, H);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(5,10,20,0.45)');
    c.fillStyle = grad; c.fillRect(0, 0, W, H);
    // Warm horizon haze where plate meets road: hides the hard seam
    // line and sells lantern light spilling over the asphalt.
    const haze = c.createLinearGradient(0, H * 0.46, 0, H * 0.68);
    haze.addColorStop(0, 'rgba(255,170,80,0)');
    haze.addColorStop(0.55, 'rgba(255,170,80,0.16)');
    haze.addColorStop(1, 'rgba(255,170,80,0)');
    c.fillStyle = haze; c.fillRect(0, H * 0.46, W, H * 0.22);
  }
  const base = findSegment(track, race.positionZ);
  const basePct = (race.positionZ % SEG_LEN) / SEG_LEN;
  const playerSeg = findSegment(track, race.positionZ + CAM_H * CAM_DEPTH);
  const playerPct = ((race.positionZ + CAM_H * CAM_DEPTH) % SEG_LEN) / SEG_LEN;
  const playerY = playerSeg.p1.world.y + (playerSeg.p2.world.y - playerSeg.p1.world.y) * playerPct;
  let maxY = H, x = 0, dx = -(base.curve * basePct);
  const drawn = [];
  for (let n = 0; n < DRAW_DIST; n++) {
    const seg = track.segments[(base.index + n) % track.segments.length];
    seg.looped = seg.index < base.index;
    seg.fog = Math.pow(n / DRAW_DIST, 2);
    seg.clip = maxY;
    const camZ = race.positionZ - (seg.looped ? track.length : 0);
    project(seg.p1, player.x * ROAD_W - x, playerY + CAM_H, camZ, W, H);
    project(seg.p2, player.x * ROAD_W - x - dx, playerY + CAM_H, camZ, W, H);
    x += dx; dx += seg.curve;
    seg.p1.world.x = 0; seg.p2.world.x = 0;
    if (seg.p1.camera.z <= CAM_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxY) continue;
    segment(c, seg.p1.screen.x, seg.p1.screen.y, seg.p1.screen.w,
      seg.p2.screen.x, seg.p2.screen.y, seg.p2.screen.w, theme, seg.color, seg.startLine, seg.shortcut);
    maxY = seg.p1.screen.y; drawn.push(seg);
  }
  // Sprites far-to-near: decor, item boxes, bombs, rivals.
  for (let n = drawn.length - 1; n >= 0; n--) {
    const seg = drawn[n], s = seg.p1.screen.scale;
    c.save(); c.beginPath(); c.rect(0, 0, W, seg.clip); c.clip();
    for (const sp of seg.sprites)
      decor(c, sp.kind, seg.p1.screen.x + s * sp.offset * ROAD_W * W / 2, seg.p1.screen.y, s, sp.seed);
    if (seg.index === 3 && seg.p1.screen.w > 60) { // start/finish gantry over the line
      const gx = seg.p1.screen.x, gy = seg.p1.screen.y, gw = seg.p1.screen.w * 1.18;
      const gh = gw * 0.98;
      c.strokeStyle = '#241a30'; c.lineWidth = Math.max(5, gw * 0.03);
      c.beginPath(); c.moveTo(gx - gw, gy); c.lineTo(gx - gw, gy - gh);
      c.moveTo(gx + gw, gy); c.lineTo(gx + gw, gy - gh); c.stroke();
      // Lantern dots up both posts so the gantry reads as pasar malam,
      // not a floating checkered bar.
      for (let i = 1; i <= 4; i++) for (const sx of [-1, 1]) {
        c.fillStyle = i % 2 ? '#ff5d8f' : '#ffd166';
        c.beginPath(); c.arc(gx + sx * gw, gy - gh * i / 4.6, Math.max(3, gw * 0.022), 0, 7); c.fill();
      }
      const bw = gw * 2, bh = Math.max(8, gh * 0.13), cell = bw / 16;
      for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) {
        c.fillStyle = (i + j) % 2 ? '#14141c' : '#f5f0e6';
        c.fillRect(gx - gw + i * cell, gy - gh + j * bh / 2, cell, bh / 2);
      }
      if (gw > 150) text(c, '🏁 PASAR MALAM GP 🏁', gx, gy - gh - 12, Math.min(34, gw * 0.09), '#ffd166', 'center', 900);
    }
    for (const box of seg.boxes) {
      if (box.taken > time) continue;
      const bx = seg.p1.screen.x + s * box.lane * ROAD_W * W / 2;
      const bs = Math.min(88, Math.max(3, s * 640 * W / 2)), bob = Math.sin(time * 3 + seg.index) * bs * 0.12;
      const by = seg.p1.screen.y - bs * 0.9 + bob;
      const g = c.createRadialGradient(bx, by, 0, bx, by, bs);
      g.addColorStop(0, 'rgba(255,209,102,0.85)'); g.addColorStop(1, 'rgba(255,209,102,0)');
      c.fillStyle = g; c.beginPath(); c.arc(bx, by, bs, 0, 7); c.fill();
      c.fillStyle = '#ff8c42'; c.strokeStyle = '#fff3d6'; c.lineWidth = Math.max(1, bs * 0.06);
      rr(c, bx - bs * 0.34, by - bs * 0.34, bs * 0.68, bs * 0.68, bs * 0.14); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.font = `900 ${bs * 0.55}px system-ui`; c.textAlign = 'center';
      c.fillText('?', bx, by + bs * 0.2);
    }
    for (const bomb of race.bombs) {
      if (Math.floor(((bomb.dist % track.length) + track.length) % track.length / SEG_LEN) !== seg.index) continue;
      const bx = seg.p1.screen.x + s * bomb.lane * ROAD_W * W / 2, bs = Math.max(3, s * 700 * W / 2);
      c.font = `${bs}px system-ui`; c.textAlign = 'center'; c.fillText('🍲', bx, seg.p1.screen.y);
    }
    for (const r of race.rivals) {
      const rz = ((r.dist % track.length) + track.length) % track.length;
      if (Math.floor(rz / SEG_LEN) !== seg.index) continue;
      const pct = (rz % SEG_LEN) / SEG_LEN;
      const rx = seg.p1.screen.x + (seg.p2.screen.x - seg.p1.screen.x) * pct
        + s * r.lane * ROAD_W * W / 2;
      const ry = seg.p1.screen.y + (seg.p2.screen.y - seg.p1.screen.y) * pct;
      const rw = s * 1380 * W / 2;
      if (rw > 14) {
        kartSprite(c, rx, ry, rw, r.hue, Math.sin(time * 9 + r.wobble) * 0.02,
          r.spin > 0 ? Math.sin(time * 22) * 0.7 : 0, r.frozen > 0);
        if (rw > 64) { c.font = '700 17px system-ui'; c.textAlign = 'center';
          c.fillStyle = 'rgba(0,0,0,0.55)'; const tw = c.measureText(r.name).width + 16;
          rr(c, rx - tw / 2, ry - rw * 0.98 - 24, tw, 22, 11); c.fill();
          c.fillStyle = '#fff'; c.fillText(r.name, rx, ry - rw * 0.98 - 8); }
        if (r.shield) { c.strokeStyle = 'rgba(255,209,102,0.8)'; c.lineWidth = 3;
          c.beginPath(); c.ellipse(rx, ry - rw * 0.45, rw * 0.55, rw * 0.5, 0, 0, 7); c.stroke(); }
      }
    }
    if (seg.fog > 0.02) { c.fillStyle = `${theme.fog}${seg.fog * 0.8})`;
      c.fillRect(0, seg.p2.screen.y, W, Math.max(0, seg.p1.screen.y - seg.p2.screen.y)); }
    c.restore();
  }
  // Player kart: big, bottom-centre, leaning with steering and drift.
  const bounce = Math.sin(time * 26) * (player.speed / MAX_SPEED) * 3;
  const pw = 264 + (player.boost > 0 ? 18 : 0);
  if (player.boost > 0 || player.drifting) { // speed lines sell the pace
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; c.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + time * 0.7, r0 = 330 + (i % 3) * 60;
      c.moveTo(W / 2 + Math.cos(a) * r0, H * 0.55 + Math.sin(a) * r0 * 0.55);
      c.lineTo(W / 2 + Math.cos(a) * (r0 + 90), H * 0.55 + Math.sin(a) * (r0 + 90) * 0.55);
    }
    c.stroke();
  }
  if (player.drifting) { // drift sparks off the rear wheels, tier-coloured
    const col = ['#3b82f6', '#f97316', '#ff2e97'][Math.min(2, player.driftTier)] || '#22d3ee';
    c.fillStyle = col;
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, t = ((i * 37 + time * 260) % 100) / 100;
      c.globalAlpha = 1 - t;
      c.beginPath(); c.arc(W / 2 + side * (pw * 0.34 + t * 150), H - 40 - t * 60 + (i % 5) * 7,
        5 - t * 3.4, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  }
  if (player.boost > 0 || player.driftBoost > 0) {
    for (const side of [-1, 1]) {
      const fx = W / 2 + side * pw * 0.3, fy = H - 46 + bounce;
      const g = c.createRadialGradient(fx, fy, 0, fx, fy + 70, 90);
      g.addColorStop(0, 'rgba(255,240,180,0.95)'); g.addColorStop(0.4, 'rgba(255,120,40,0.8)');
      g.addColorStop(1, 'rgba(255,46,151,0)');
      c.fillStyle = g; c.beginPath(); c.ellipse(fx, fy + 34, 30, 74, 0, 0, 7); c.fill();
    }
  }
  kartSprite(c, W / 2 + race.steerVisual * 26, H - 26 + bounce, pw, player.hue,
    race.steerVisual * 0.09 + (player.drifting ? race.steerVisual * 0.16 : 0),
    player.spin > 0 ? Math.sin(time * 20) * 0.8 : 0, false);
  if (player.shield) { c.strokeStyle = 'rgba(255,209,102,0.85)'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(W / 2 + race.steerVisual * 26, H - 215 + bounce, 250, 215, 0, 0, 7); c.stroke(); }
  if (player.kite > 0) { c.font = '64px system-ui'; c.textAlign = 'center';
    c.fillText('🪁', W / 2 + Math.sin(time * 2.4) * 60, 128); }
  if (theme.wet >= 1 && race.state === 'race') { // neon rain, final cup only
    c.strokeStyle = 'rgba(180,230,255,0.4)'; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < 90; i++) { const rx = (i * 173 + time * 900) % W, ry = (i * 291 + time * 1500) % H;
      c.moveTo(rx, ry); c.lineTo(rx - 7, ry + 26); }
    c.stroke();
  }
}
export function panel(c, x, y, w, h, r = 16) {
  c.fillStyle = 'rgba(8,14,30,0.72)'; c.strokeStyle = 'rgba(255,209,102,0.55)'; c.lineWidth = 2;
  rr(c, x, y, w, h, r); c.fill(); c.stroke();
}
export function text(c, str, x, y, size, color = '#fff', align = 'left', weight = 800) {
  c.font = `${weight} ${size}px system-ui, sans-serif`; c.textAlign = align;
  c.shadowColor = 'rgba(0,0,0,0.65)'; c.shadowBlur = 6; c.fillStyle = color;
  c.fillText(str, x, y); c.shadowBlur = 0;
}
export function drawHud(c, race, time) {
  const p = race.player;
  panel(c, 22, 20, 252, 118);
  // One string, sized for two digits: POS 10-12 never collides with /12.
  text(c, `POS ${race.position}/12`, 42, 82, race.position >= 10 ? 44 : 50, '#ffd166');
  text(c, `LAP ${Math.min(p.lap, race.track.def.laps)} / ${race.track.def.laps}`, 42, 122, 30);
  panel(c, W - 274, 20, 252, 118);
  text(c, `${Math.round(p.speed / MAX_SPEED * 168)}`, W - 130, 86, 56, '#fff', 'right');
  text(c, 'km/h', W - 42, 86, 24, '#cfe8ff', 'right');
  text(c, race.raceTimeText, W - 42, 124, 27, '#ffd166', 'right');
  // Item slot + boost meter, bottom-left; minimap bottom-right.
  panel(c, 22, H - 150, 150, 128);
  if (p.item) { const g = c.createRadialGradient(97, H - 104, 4, 97, H - 104, 52);
    g.addColorStop(0, 'rgba(255,209,102,0.95)'); g.addColorStop(1, 'rgba(255,140,66,0.15)');
    c.fillStyle = g; c.beginPath(); c.arc(97, H - 104, 52, 0, 7); c.fill();
    c.font = '62px system-ui'; c.textAlign = 'center'; c.fillText(p.item.icon, 97, H - 82);
    text(c, p.item.name, 97, H - 44, 17, '#ffd166', 'center'); }
  else text(c, 'ITEM —', 97, H - 78, 24, '#8fb8d8', 'center');
  panel(c, 188, H - 62, 240, 40, 12);
  const driftCol = ['#3b82f6', '#f97316', '#ff2e97'][Math.min(2, p.driftTier)] || '#22d3ee';
  c.fillStyle = p.drifting ? driftCol : '#22d3ee';
  rr(c, 196, H - 54, Math.max(1, 224 * Math.max(p.meter, p.driftCharge * 100) / 100), 24, 8); c.fill();
  text(c, p.drifting ? `DRIFT ${['', 'BLUE', 'ORANGE', 'MAGENTA'][p.driftTier] || ''}` : 'BOOST', 308, H - 36, 15, '#06202e', 'center', 900);
  panel(c, W - 212, H - 212, 190, 190, 16);
  text(c, race.track.def.name.toUpperCase(), W - 117, H - 184, 14, '#ffd166', 'center');
  const cx = W - 117, cy = H - 108, rx = 66, ry = 56;
  // Minimap traces the track's real curve profile, not a generic oval:
  // heading integrates each segment's curve, then the loop is normalised.
  if (!race.track.mapPts) {
    let hx = 0, hy = 0, ang = -Math.PI / 2; const pts = [];
    const segs = race.track.segments, step = Math.max(1, Math.floor(segs.length / 90));
    for (let i = 0; i < segs.length; i += step) {
      pts.push([hx, hy]); ang += segs[i].curve * 0.0042 * step;
      hx += Math.cos(ang) * step; hy += Math.sin(ang) * step;
    }
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
    const sc = Math.min(rx * 2 / (Math.max(...xs) - Math.min(...xs) + 1),
      ry * 2 / (Math.max(...ys) - Math.min(...ys) + 1));
    race.track.mapPts = pts.map((p) => [(p[0] - mx) * sc, (p[1] - my) * sc]);
  }
  const pts = race.track.mapPts;
  c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath();
  pts.forEach((p, i) => i ? c.lineTo(cx + p[0], cy + p[1]) : c.moveTo(cx + p[0], cy + p[1]));
  c.closePath(); c.stroke();
  const dot = (dist, col, r) => {
    const f = (((dist % race.track.length) + race.track.length) % race.track.length)
      / race.track.length * pts.length;
    const a = pts[Math.floor(f) % pts.length], b = pts[(Math.floor(f) + 1) % pts.length], t = f % 1;
    c.fillStyle = col; c.beginPath();
    c.arc(cx + a[0] + (b[0] - a[0]) * t, cy + a[1] + (b[1] - a[1]) * t, r, 0, 7); c.fill(); };
  race.rivals.forEach((r) => dot(r.dist, '#ff8c42', 4));
  dot(p.dist, '#22d3ee', 7);
  if (race.message && time < race.messageUntil) {
    panel(c, W / 2 - 330, 24, 660, 54, 27);
    text(c, race.message, W / 2, 60, 25, '#fff', 'center');
  }
  if (race.standingsPanel) {
    panel(c, 22, 152, 252, 12 * 27 + 44);
    text(c, 'STANDINGS', 42, 182, 19, '#ffd166');
    race.standingsNow.forEach((s, i) =>
      text(c, `${i + 1}. ${s.name}${s.you ? ' (YOU)' : ''}`, 42, 212 + i * 27, 19, s.you ? '#22d3ee' : '#e8f4ff', 'left', s.you ? 900 : 600));
  }
}
