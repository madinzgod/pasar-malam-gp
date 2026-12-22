// Keyboard + touch: gas, brake, steer, drift, item — every action on both.
export const keys = {};
export const touch = { gas: false, brake: false, left: false, right: false, drift: false, item: false };
let pressedQueue = [];
export function initInput(canvas, onPress) {
  addEventListener('keydown', (e) => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    if (!e.repeat) { keys[e.key] = true; pressedQueue.push(e.key); onPress(e.key); }
  });
  addEventListener('keyup', (e) => { keys[e.key] = false; });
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
    if (e.type === 'touchstart') onPress('Enter');
  };
  canvas.addEventListener('touchstart', update, { passive: true });
  canvas.addEventListener('touchmove', update, { passive: true });
  canvas.addEventListener('touchend', update, { passive: true });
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
