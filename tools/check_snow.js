/* Plays every snowboard level without a screen:  node tools/check_snow.js
   good = steers along the free line, jumps logs, spins on ramps and lets go before landing; middling = the same but slow to react and shaky; none = never touches the screen. */
const { LEVELS, SEED, ride } = require('../js/snow-sim.js');
function play(who, level, kind, seed = 1) {
  const g = ride(who, level), { C, R } = g, dt = 1 / 60, late = kind === 'good' ? 0 : 14, queue = []; let n = 0, wobble = 0, rnd = seed * 9301 % 233280, tapped = false; const rand = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
  while (!R.done && n++ < 60 * 240) {
    let steer = 0, jump = false, hold = false;
    if (kind !== 'none') {
      const look = R.v * .62 + 2, tx = C.goodX(R.s + look); steer = Math.atan2(tx - R.x, look) / .6;
      if (kind === 'middling') { if (n % 40 === 0) wobble = (rand() - .5) * .9; steer += wobble; }
      const log = C.things.find(t => t.kind === 'log' && !t.hit && t.s > R.s && t.s - R.s < R.v * .28 + .6 && Math.abs(t.x - R.x) < t.half + .6); if (log && !R.air) { jump = !tapped; tapped = true; } else if (!R.air) tapped = false;
      if (R.air && !C.little) { hold = true; const going = R.vy > -5.5 && R.airTime < (kind === 'good' ? .55 : .35); steer = C.mission === 'tricks' ? (R.big && going ? 1 : 0) : 0; }
      queue.push(steer); if (queue.length > late) steer = queue.shift(); else steer = 0;
    }
    g.step(dt, steer, jump, hold);
    if (![R.x, R.y, R.s, R.v].every(Number.isFinite)) throw new Error('not a number');
  }
  return { stars: g.result(), time: R.time, got: g.count(), need: C.need, total: C.total, hits: R.hits, place: R.place, done: R.s >= C.length };
}
if (process.argv.includes('--search')) {
  const wish = { aara: [10, 12], aathvik: [7, 11], vinoth: [5, 10] };
  for (const who of Object.keys(LEVELS)) LEVELS[who].forEach((L, i) => {
    let best = null; const last = i / (LEVELS[who].length - 1), [low, high] = wish[who], aim = high - (high - low) * last;
    for (let k = 0; k < 60; k++) {
      SEED[who][i] = k; const a = play(who, i, 'good'); if (a.stars < 3) continue; const z = play(who, i, 'none').stars; if (z && i) continue;
      const won = Array.from({ length: 12 }, (_, q) => play(who, i, 'middling', q + 3)).filter(r => r.stars).length, cost = Math.abs(won - aim); if (!best || cost < best[0]) best = [cost, k]; if (cost < .8) break;
    }
    SEED[who][i] = best ? best[1] : 0; if (!best) console.log('nothing good for', who, i + 1);
  });
  console.log(JSON.stringify(SEED).replace(/"/g, '')); process.exit(0);
}
let bad = 0;
for (const who of Object.keys(LEVELS)) LEVELS[who].forEach((L, i) => {
  const a = play(who, i, 'good'), m = Array.from({ length: 12 }, (_, k) => play(who, i, 'middling', k + 3)), z = play(who, i, 'none'), won = m.filter(r => r.stars).length;
  if (!a.stars) bad++;
  console.log(`${who.padEnd(8)}${String(i + 1).padStart(2)} ${L[0].padEnd(8)}${a.time.toFixed(0).padStart(4)}s  good ${a.stars}★ ${String(a.got).padStart(4)}/${a.need}${a.total ? ' of ' + a.total : ''}${a.place ? ' place ' + a.place : ''} hits ${a.hits}  middling wins ${won}/12 ★${(m.reduce((n, r) => n + r.stars, 0) / 12).toFixed(1)} hits ${(m.reduce((n, r) => n + r.hits, 0) / 12).toFixed(1)}  none ${z.stars}★${z.done ? '' : ' out'}`);
});
console.log(bad ? bad + ' levels cannot be won' : 'Every level can be won'); process.exit(bad ? 1 : 0);
