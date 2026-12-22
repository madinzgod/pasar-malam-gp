// Keyboard + mouse + touch: gas, brake, steer, drift, item — every action
// on every device, and menus answer clicks/taps exactly like Enter.
import { W, H } from './config.js';
export const keys = {};
export const touch = { gas: false, brake: false, left: false, right: false, drift: false, item: false };
// Pointer in canvas coordinates (1280x720); downX/downY remember where the
// press began so a tap only counts where it started, never where it slid to.
export const pointer = { x: -999, y: -999, down: false, downX: -999, downY: -999 };
let pressedQueue = [];
// WASD must read the same with CapsLock or Shift held: fold single letters.
const norm = (key) => (key && key.length === 1 ? key.toLowerCase() : key);
function clearAll() {
  for (const k in keys) keys[k] = false;
  for (const k in touch) touch[k] = false;
  pointer.down = false; pointer.x = -999; pointer.y = -999;
  pressedQueue = [];
}
export function initInput(canvas, onPress, onTap = () => {}) {
  const toCanvas = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    return { x: (clientX - rect.left) / rect.width * W,
             y: (clientY - rect.top) / rect.height * H };
  };
  canvas.addEventListener('mousemove', (e) => {
    Object.assign(pointer, toCanvas(e.clientX, e.clientY));
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toCanvas(e.clientX, e.clientY);
    Object.assign(pointer, p, { down: true, downX: p.x, downY: p.y });
  });
  canvas.addEventListener('mouseup', (e) => {
    const p = toCanvas(e.clientX, e.clientY);
    const started = pointer.down;
    Object.assign(pointer, p, { down: false });
    if (started) onTap(p.x, p.y, pointer.downX, pointer.downY);
  });
  // Press released outside the canvas, or the pointer leaves mid-press:
  // the button is up again, never stuck glowing or firing later.
  addEventListener('mouseup', () => { pointer.down = false; });
  canvas.addEventListener('mouseleave', () => {
    pointer.x = -999; pointer.y = -999; pointer.down = false;
  });
  addEventListener('keydown', (e) => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Tab'].includes(e.key)) e.preventDefault();
    const key = norm(e.key);
    if (!e.repeat) {
      keys[key] = true;
      pressedQueue.push(key);
      if (pressedQueue.length > 32) pressedQueue.splice(0, pressedQueue.length - 32);
      onPress(key);
    }
  });
  addEventListener('keyup', (e) => { keys[norm(e.key)] = false; });
  // Losing focus mid-race must not leave the gas pinned on return.
  addEventListener('blur', clearAll);
  const zones = [['left', 0, 0.5, 0.18, 1], ['right', 0.18, 0.5, 0.36, 1],
    ['brake', 0.64, 0.5, 0.82, 1], ['gas', 0.82, 0.5, 1, 1],
    ['drift', 0.36, 0.72, 0.5, 1], ['item', 0.5, 0.72, 0.64, 1]];
  const update = (e) => {
    const rect = canvas.getBoundingClientRect();
    for (const k in touch) touch[k] = false;
    for (const t of e.touches) {
      const x = (t.clientX - rect.left) / rect.width, y = (t.clientY - rect.top) / rect.height;
      for (const [name, x1, y1, x2, y2] of zones)
        if (x >= x1 && x < x2 && y >= y1 && y < y2) touch[name] = true;
    }
    if (e.type === 'touchstart' && e.changedTouches[0]) {
      const p = toCanvas(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      Object.assign(pointer, p, { down: true, downX: p.x, downY: p.y });
      onTap(p.x, p.y, p.x, p.y);
    }
    if (e.type === 'touchend' || e.type === 'touchcancel') pointer.down = false;
  };
  canvas.addEventListener('touchstart', update, { passive: true });
  canvas.addEventListener('touchmove', update, { passive: true });
  canvas.addEventListener('touchend', update, { passive: true });
  canvas.addEventListener('touchcancel', () => { clearAll(); }, { passive: true });
}
export const input = {
  get gas() { return keys.ArrowUp || keys.w || touch.gas; },
  get brake() { return keys.ArrowDown || keys.s || touch.brake; },
  get left() { return keys.ArrowLeft || keys.a || touch.left; },
  get right() { return keys.ArrowRight || keys.d || touch.right; },
  get drift() { return keys.Shift || touch.drift; },
  get item() { return keys[' '] || keys.e || touch.item; },
};
export function takePresses() { const q = pressedQueue; pressedQueue = []; return q; }
