// Procedural fairground audio: engine hum, boost whoosh, gamelan-ish jingles.
let ctx = null, engine = null, engineGain = null;
export function unlockAudio() {
  if (ctx) { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 60;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0;
    engine.connect(filt).connect(engineGain).connect(ctx.destination); engine.start();
  } catch { /* silent fairground is fine */ }
}
export function engineSound(speedRatio, boosting) {
  if (!ctx || !engine || !engineGain) return;
  engine.frequency.value = 55 + speedRatio * 165 + (boosting ? 40 : 0);
  engineGain.gain.value = 0.015 + speedRatio * 0.03;
}
function tone(freq, dur, type = 'triangle', vol = 0.12, when = 0) {
  if (!ctx) return;
  try {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + when;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  } catch { /* a closed context stays silent, never breaks the race */ }
}
export const sfx = {
  item() { [660, 880, 1320].forEach((f, i) => tone(f, 0.16, 'triangle', 0.1, i * 0.07)); },
  pickup() { tone(990, 0.12); tone(1480, 0.18, 'triangle', 0.1, 0.08); },
  boost() { tone(220, 0.5, 'sawtooth', 0.05); tone(440, 0.5, 'sawtooth', 0.04, 0.05); },
  spin() { [900, 700, 500, 320].forEach((f, i) => tone(f, 0.14, 'square', 0.05, i * 0.09)); },
  count(final) { tone(final ? 1320 : 660, final ? 0.5 : 0.2, 'square', 0.09); },
  lap() { [784, 988, 1175].forEach((f, i) => tone(f, 0.2, 'triangle', 0.11, i * 0.09)); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, i * 0.16)); },
  click() { tone(740, 0.07, 'triangle', 0.07); },
};
