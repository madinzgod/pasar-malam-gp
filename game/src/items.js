// The ten pasar-malam items: weighted by position so comebacks are real.
import { ITEMS } from './config.js';
import { mulberry } from './track.js';

export function rollItem(position, seed) {
  const pool = ITEMS.filter((i) => position >= i.minPos);
  const weights = pool.map((i) => position >= 8 && i.id === 'kembang' ? 5
    : i.id === 'cabai' || i.id === 'esteh' ? 4 : i.id === 'layangan' ? 3 : 2);
  let r = mulberry(seed)() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) return pool[i]; }
  return pool[0];
}
// Apply an item. `race` carries racers, player state and the fx log the HUD reads.
export function useItem(item, race) {
  const p = race.player, rivals = race.rivals;
  const ahead = rivals.filter((r) => !r.finished && r.dist > p.dist).sort((a, b) => a.dist - b.dist);
  // One hit path for everything hostile: a kerupuk shield eats any of it,
  // ice included. Returns true only when the effect really landed.
  const hit = (r, kind, apply) => {
    if (r.finished) return false;
    if (r.shield) { r.shield = false; race.log(`${r.name}'s kerupuk shield ate it!`); return false; }
    apply(r); race.log(kind.replace('{name}', r.name)); return true;
  };
  const spin = (r) => { r.spin = Math.max(r.spin, 2.2); };
  switch (item.id) {
    case 'cabai': p.boost = Math.max(p.boost, 2.6); race.log('🌶 Cabai Turbo!'); break;
    case 'esteh': p.meter = Math.min(100, p.meter + 55); race.log('🧋 Es Teh — boost meter +55'); break;
    case 'kerupuk': p.shield = true; race.log('🛡 Kerupuk Shield up'); break;
    case 'esbatu': if (ahead[0]) hit(ahead[0], '🧊 Es Batu froze {name} solid!', (r) => { r.frozen = Math.max(r.frozen, 2.6); }); break;
    case 'sate':
      // Skewers land over time, but only while this race is still running
      // and the target has not already crossed the line.
      ahead.slice(0, 3).forEach((r, i) => setTimeout(() => {
        if (race.state === 'race' && !r.finished) hit(r, '🍢 Sate skewer — {name} spins out!', spin);
      }, i * 260));
      race.log('🍢 Sate Skewers away!'); break;
    case 'bakso': race.bombs.push({ dist: Math.max(0, p.dist - 900), lane: p.x, armed: 1 });
      race.log('🍲 Bakso Bomb dropped!'); break;
    case 'layangan': p.boost = Math.max(p.boost, 3.4); p.kite = Math.max(p.kite, 3.4);
      race.log('🪁 Layangan wind pulls you forward!'); break;
    case 'ketupat':
      // Shuffle delays rivals; it must never hand them an earlier item.
      rivals.forEach((r) => { r.itemTimer = Math.max(r.itemTimer, 6 + Math.random() * 6); });
      race.log('🍙 Ketupat Shuffle — rivals fumble their items!'); break;
    case 'payung': p.payung = Math.max(p.payung, 9); race.log('☂ Payung grip — no slipping for 9s'); break;
    case 'kembang': { let n = 0;
      rivals.forEach((r) => { if (!r.finished && Math.abs(r.dist - p.dist) < 26000
        && hit(r, '🎆 Kembang Api — {name} spins out!', spin)) n++; });
      race.log(`🎆 Kembang Api blast — ${n} racers spun!`); break; }
  }
  race.sfx.item();
}
