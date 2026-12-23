/* Snowboard: the mountain, the rider and the rules, without any drawing. js/snowboard.js shows it; tools/check_snow.js plays every level with it.
   s = metres down the run, x = metres to the right, y = height. */
(() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const random = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* [mission, metres, how winding 0-10, half width, top speed m/s, weather, needed, obstacles 0-10, speed of the penguin]
     missions: ride = reach the flag, stars, snowmen = knock them over, gates, jumps = stars above the ramps, race = beat the penguin (speed arrows help), tricks = points */
  const LEVELS = {
    aara: [['ride', 260, 1, 12, 8.5, 'sun', 0, 0], ['stars', 300, 1, 12, 9, 'sun', 10, 0], ['snowmen', 320, 2, 12, 9, 'snow', 5, 0], ['jumps', 340, 2, 11, 9.5, 'sun', 7, 0], ['gates', 360, 2, 11, 9.5, 'cloud', 6, 0], ['race', 400, 4, 10, 10, 'sun', 0, 0, 1.08], ['stars', 420, 3, 11, 10.5, 'sunset', 24, 1], ['snowmen', 440, 3, 11, 10.5, 'night', 8, 1],
      ['gates', 460, 4, 11, 11, 'snow', 10, 1], ['jumps', 480, 4, 10, 11.5, 'sunset', 14, 2], ['race', 500, 4, 10, 12, 'night', 0, 2, 1.06], ['stars', 520, 5, 10, 12, 'snow', 38, 2], ['gates', 540, 5, 10, 12.5, 'sun', 14, 3], ['race', 600, 5, 10, 13, 'sunset', 0, 3, 1.1]],
    aathvik: [['ride', 420, 2, 11, 14, 'sun', 0, 2], ['stars', 460, 3, 11, 14.5, 'sun', 18, 2], ['tricks', 480, 2, 11, 15, 'cloud', 400, 1], ['gates', 520, 3, 10, 15, 'snow', 9, 2], ['race', 560, 3, 10, 15.5, 'sun', 0, 2, 1.04], ['ride', 600, 4, 10, 16.5, 'sunset', 0, 5], ['tricks', 600, 3, 10, 16.5, 'sun', 1000, 2], ['stars', 640, 4, 10, 17, 'night', 30, 4],
      ['gates', 660, 5, 10, 17.5, 'cloud', 13, 3], ['race', 700, 5, 9.5, 18, 'snow', 0, 3, 1.06], ['ride', 740, 6, 9.5, 19, 'night', 0, 6], ['tricks', 760, 4, 10, 19, 'sunset', 1900, 3], ['stars', 780, 5, 9.5, 19.5, 'snow', 40, 4], ['gates', 800, 6, 9.5, 19.5, 'sun', 15, 4], ['tricks', 840, 5, 10, 20.5, 'night', 2600, 3], ['race', 900, 6, 9.5, 20.5, 'sunset', 0, 4, 1.08]],
    vinoth: [['race', 700, 4, 10, 18, 'sun', 0, 3, 1.05], ['tricks', 740, 4, 10, 18.5, 'sun', 1700, 3], ['gates', 780, 5, 9.5, 19, 'snow', 14, 4], ['ride', 820, 6, 9.5, 20, 'sunset', 0, 6], ['stars', 860, 6, 9.5, 20, 'cloud', 44, 4], ['race', 900, 6, 9.5, 20.5, 'night', 0, 3, 1.07], ['tricks', 900, 5, 9.5, 21, 'snow', 2900, 3], ['gates', 940, 7, 9, 21, 'sun', 15, 4],
      ['ride', 980, 7, 9, 22, 'night', 0, 7], ['race', 1040, 7, 9, 22, 'cloud', 0, 4, 1.09], ['tricks', 1040, 5, 9.5, 22.5, 'sunset', 3500, 4], ['stars', 1080, 7, 9, 22.5, 'snow', 58, 5], ['gates', 1120, 7, 9, 23, 'night', 16, 5], ['race', 1200, 8, 9, 23.5, 'snow', 0, 5, 1.1]]
  };

  /* which mountain each level gets, chosen by tools/check_snow.js --search: fair for a shaky player, lost by one who does nothing */
  const SEED = { aara: [0, 0, 1, 2, 2, 1, 0, 22, 0, 1, 16, 0, 0, 6], aathvik: [0, 0, 0, 1, 0, 3, 0, 5, 10, 4, 2, 0, 5, 0, 0, 0], vinoth: [8, 0, 5, 2, 0, 38, 0, 0, 12, 21, 0, 1, 2, 56] };

  /* ---------- the mountain ---------- */
  function course(who, level) {
    const [mission, length, wind, half, top, weather, need, hard, rival = 0] = LEVELS[who][level], rnd = random(who.length * 7919 + level * 104729 + 17 + (SEED[who][level] || 0) * 65537), little = who === 'aara';
    const p = [rnd() * TAU, rnd() * TAU, rnd() * TAU, rnd() * TAU], A = wind * 1.15, B = wind * .32;
    const mid = s => { const f = smooth(s / 70) * (1 - smooth((s - length + 45) / 45) * .0); return f * (A * Math.sin(s / 72 + p[0]) + B * Math.sin(s / 29 + p[1])); };
    const fall = s => .33 * s + 2.2 * Math.sin(s / 31 + p[2]) - 2.2 * Math.sin(p[2]);
    /* height of the snow without the ramps */
    const snow = (x, s) => { const d = Math.abs(x - mid(s)) - half, e = Math.max(0, d); return -fall(s) + (e < 16 ? .03 * e * e : 7.68 + (e - 16) * .96) * (1 + .12 * Math.sin(s / 17 + p[3])) + .1 * Math.sin(x * .5 + s * .13) * smooth(d + 2); };

    /* the good line: a free way from top to bottom. Everything to collect lies on it, every obstacle beside it. */
    const line = [], gap = clamp(top * 1.7, 17, 40); let d = 0;
    for (let s = 0; s <= length + 60; s += gap) { line.push({ s, d }); const room = half - 3, step = Math.min(room * 1.3, gap * .3); d = s < 25 ? 0 : clamp(d + (rnd() * 2 - 1) * step, -room, room); }
    const good = s => { const i = clamp(Math.floor(s / gap), 0, line.length - 2), t = smooth((s - line[i].s) / gap); return line[i].d + (line[i + 1].d - line[i].d) * t; }, goodX = s => mid(s) + good(s);

    const ramps = [], stars = [], gates = [], things = [], arrows = [], end = length - 24;
    const every = mission === 'tricks' ? Math.max(52, top * 3.6) : mission === 'jumps' ? 62 : 110 + top;
    const big = little ? 1.15 : 1.5 + (top - 14) * .05;
    for (let s = mission === 'tricks' || mission === 'jumps' ? 55 : 80; s < end - 45; s += every * (.9 + rnd() * .2)) ramps.push({ s, x: goodX(s), len: 7.5, h: big * (.9 + rnd() * .25), half: 2.7 });
    const onRamp = s => ramps.some(r => s > r.s - 14 && s < r.s + top * 1.7);
    const row = (s, n, step, high) => { for (let i = 0; i < n; i++) { const q = s + i * step; stars.push({ s: q, x: goodX(q), y: high ? high(i / (n - 1)) : .95 }); } };
    if (mission === 'stars') for (let s = 34; s < end - 12; s += 31) { if (!onRamp(s + 6)) row(s, 5, 2.6); }
    if (mission === 'jumps' || mission === 'stars') ramps.forEach(r => { const n = mission === 'jumps' ? 4 : 3; for (let i = 0; i < n; i++) stars.push({ s: r.s + 2 + i * top * .19, x: r.x + (goodX(r.s + 6) - r.x) * .2 * i, y: r.h * .9 + 1.1 + Math.sin((i + .8) / n * Math.PI * .8) * (little ? .7 : 1.1) }); });
    if (mission === 'gates') { const n = Math.max(6, Math.round((end - 40) / clamp(top * 1.75, 24, 44))); for (let i = 0; i < n; i++) { const s = 42 + i * (end - 50) / n; gates.push({ s, x: goodX(s), half: little ? 3.3 : clamp(3.2 - level * .06, 2.3, 3.2), blue: i % 2 }); } }
    if (mission === 'race') for (let s = 36; s < end - 20; s += top * 3.1) if (!onRamp(s) && !onRamp(s + 4)) arrows.push({ s, x: goodX(s) });
    if (mission === 'snowmen') for (let s = 40; s < end - 10; s += 33) things.push({ kind: 'snowman', s, x: goodX(s), r: .75, h: 1.7 });
    const step = hard ? clamp(46 - hard * 3.4, 15, 60) : 0;
    if (step) for (let s = 60; s < end; s += step * (.7 + rnd() * .6)) {
      if (ramps.some(r => s > r.s - 16 && s < r.s + top * 2) || gates.some(g => Math.abs(g.s - s) < 4)) continue;
      const free = little ? 4.2 : 3.1, side = rnd() < .5 ? -1 : 1, off = good(s) + side * (free + rnd() * 4), kind = rnd() < .45 ? 'rock' : rnd() < .6 ? 'tree' : 'stump';
      if (Math.abs(off) < half + 1) things.push({ kind, s, x: mid(s) + off, r: kind === 'rock' ? .7 + rnd() * .5 : kind === 'tree' ? .55 : .5, h: kind === 'tree' ? 9 : kind === 'rock' ? .9 : .6, turn: rnd() * TAU });
      if (hard > 5 && rnd() < .22) things.push({ kind: 'log', s: s + 6, x: goodX(s + 6), r: .35, half: 2.4, h: .55, turn: 0 });
    }
    things.sort((a, b) => a.s - b.s); stars.sort((a, b) => a.s - b.s);
    /* never ask for more than there is */
    const total = { stars: stars.length, jumps: stars.length, gates: gates.length, snowmen: things.filter(t => t.kind === 'snowman').length }[mission], goal = total ? Math.min(need, Math.floor(total * (little ? .7 : .85))) : need;
    return { who, level, little, mission, length, half, top, weather, need: goal, total: total || 0, hard, rival, mid, snow, good, goodX, ramps, stars, gates, things, arrows, random: rnd };
  }

  /* ---------- one ride ---------- */
  function ride(who, level) {
    const C = course(who, level), little = C.little, G = little ? 10 : 12.5, HEARTS = little ? 5 : who === 'aathvik' ? 4 : 3, events = [];
    const rampAt = (x, s) => { for (const r of C.ramps) if (s > r.s - r.len && s <= r.s && Math.abs(x - r.x) < r.half) { const u = (s - r.s + r.len) / r.len; return r.h * u * u * (3 - u) / 2; } return 0; };
    const ground = (x, s) => C.snow(x, s) + rampAt(x, s), tell = (type, more) => events.push({ type, ...more });
    const R = { s: 2, x: C.mid(2), y: 0, v: 3, turn: 0, vy: 0, air: false, airTime: 0, spin: 0, grab: 0, down: 0, safe: 0, lean: 0, land: 0, hearts: HEARTS, stars: 0, gates: 0, missed: 0, snowmen: 0, points: 0, chain: 0, boost: 0, time: 0, hits: 0, done: false, place: 0 }; R.y = ground(R.x, R.s);
    const P = C.rival ? { s: 5, x: C.mid(5) + 3, y: 0, v: 0, turn: 0, finished: 0 } : null; let fall = 0, iArrow = 0, iStar = 0, iGate = 0, iThing = 0;
    const count = () => ({ stars: R.stars, jumps: R.stars, gates: R.gates, snowmen: R.snowmen, tricks: R.points }[C.mission] || 0);

    /* steer -1 … 1, jump: pressed just now, hold: button is down */
    function step(dt, steer, jump, hold) {
      events.length = 0; if (R.done) return events; R.time += dt; steer = clamp(steer, -1, 1);
      if (R.down > 0) { R.down -= dt; steer = 0; jump = false; if (R.down <= 0) R.safe = 1.6; } else if (R.safe > 0) R.safe -= dt;
      const off = Math.abs(R.x - C.mid(R.s)) - C.half, deep = Math.max(0, off), max = little ? .62 : .74;
      if (!R.air) {
        /* little ones are gently led back to the middle when they let go */
        const help = little && Math.abs(steer) < .08 ? clamp((C.mid(R.s + 12) - R.x) * .06, -.4, .4) : 0, back = deep ? -Math.sign(R.x - C.mid(R.s)) * Math.min(.55, deep * .09) : 0;
        R.turn += (clamp(steer * max + help + back, -.95, .95) - R.turn) * Math.min(1, dt * (little ? 4.2 : 5.4));
        const want = (R.down > 0 ? 1.5 : C.top * (.92 + .08 * Math.min(1, R.s / 80)) * (1 - .2 * Math.abs(R.turn)) * (R.boost > 0 ? 1.32 : 1)) * Math.max(.4, 1 - deep * .1);
        R.v += (want - R.v) * dt * (R.v > want ? 1.5 : R.down > 0 ? 3 : R.boost > 0 ? 2.4 : .62);
        if (jump) { R.air = true; R.airTime = 0; R.spin = R.grab = 0; R.vy = fall + (little ? 4 : 4.9); tell('jump'); }
      } else if (little) R.turn += (steer * max * .6 - R.turn) * dt * 1.6;   // a little steering in the air
      const s0 = R.s, x0 = R.x; R.s += R.v * Math.cos(R.turn) * dt; R.x += R.v * Math.sin(R.turn) * dt;
      const wall = C.mid(R.s), far = C.half + 11; if (Math.abs(R.x - wall) > far) { R.x = wall + Math.sign(R.x - wall) * far; R.turn *= .5; }
      const g = ground(R.x, R.s);
      if (R.air) {
        R.airTime += dt; R.vy -= G * dt; R.y += R.vy * dt;
        if (little) { if (R.airTime > .12 && R.big) R.spin = Math.min(TAU, R.spin + dt * 7.4); } else if (Math.abs(steer) > .35 && R.airTime > .1) R.spin += steer * dt * 7.4; else R.spin += (Math.round(R.spin / Math.PI) * Math.PI - R.spin) * Math.min(1, dt * 7);   // let go and the board comes round by itself
        if (hold && R.airTime > .18) R.grab += dt;
        if (R.y <= g) landed(g);
      } else {
        const next = (g - R.y) / dt, free = R.y + fall * dt - G * dt * dt;
        if (free > g + .06 && fall > -C.top) { R.air = true; R.big = fall > -1.5; R.airTime = 0; R.spin = R.grab = 0; R.vy = fall; R.y = free; if (R.big) tell('ramp'); } else { fall = R.y === 0 && s0 < 3 ? 0 : clamp(next, -C.top, C.top); R.y = g; }
      }
      R.lean += ((R.air ? 0 : R.turn) - R.lean) * Math.min(1, dt * 9); R.land = Math.max(0, R.land - dt * 3); R.boost = Math.max(0, R.boost - dt);

      for (; iStar < C.stars.length && C.stars[iStar].s < R.s - 2.5; iStar++);
      for (let i = iStar; i < C.stars.length && C.stars[i].s < R.s + 2.5; i++) { const o = C.stars[i]; if (!o.got && Math.abs(o.s - R.s) < 1.3 && Math.abs(o.x - R.x) < (little ? 2.1 : 1.45) && Math.abs(C.snow(o.x, o.s) + o.y - R.y - .8) < (little ? 2.2 : 1.7)) { o.got = true; R.stars++; tell('star', { i }); } }
      for (; iArrow < C.arrows.length && C.arrows[iArrow].s < R.s - 2; iArrow++);
      for (let i = iArrow; i < C.arrows.length && C.arrows[i].s < R.s + 2; i++) { const o = C.arrows[i]; if (!o.used && Math.abs(o.x - R.x) < (little ? 2 : 2.1)) { o.used = true; R.boost = 1.5; tell('boost', { i }); } }
      for (; iGate < C.gates.length && C.gates[iGate].s <= R.s; iGate++) { const o = C.gates[iGate], t = (o.s - s0) / Math.max(1e-6, R.s - s0), x = x0 + (R.x - x0) * t, ok = Math.abs(x - o.x) < o.half; o.passed = ok ? 1 : -1; if (ok) R.gates++; else R.missed++; tell(ok ? 'gate' : 'missed', { i: iGate }); }
      for (; iThing < C.things.length && C.things[iThing].s < R.s - 3; iThing++);
      for (let i = iThing; i < C.things.length && C.things[i].s < R.s + 3; i++) {
        const o = C.things[i]; if (o.hit) continue; const near = o.kind === 'log' ? Math.abs(o.s - R.s) < o.r + .3 && Math.abs(o.x - R.x) < o.half + .2 : Math.hypot(o.s - R.s, o.x - R.x) < o.r + (o.kind === 'snowman' && little ? .9 : .38);
        if (!near || R.y - C.snow(o.x, o.s) > o.h) continue;
        if (o.kind === 'snowman') { o.hit = true; R.snowmen++; R.v *= .9; tell('snowman', { i }); continue; }
        if (R.safe > 0 || R.down > 0) continue; o.hit = o.kind !== 'tree'; crash(o.kind);
      }
      if (P && !P.finished) {
        const lead = P.s - R.s, pace = C.top * .94 * C.rival * (lead > 26 ? .9 : lead < -26 ? 1.07 : 1) * Math.min(1, .35 + R.time * .28); P.v += (pace - P.v) * dt * 2; P.s += P.v * dt;
        const tx = C.goodX(P.s + 3) + (little ? 2.4 : 1.5) * Math.sin(P.s / 19 + 2); P.turn = clamp((tx - P.x) * .25, -.7, .7); P.x += (tx - P.x) * Math.min(1, dt * 2.4); P.y = C.snow(P.x, P.s) + rampAt(P.x, P.s); if (P.s >= C.length) { P.finished = R.time; tell('rival'); }
      }
      if (R.s >= C.length) { R.done = true; R.place = P ? (P.finished ? 2 : 1) : 0; tell('finish'); }
      return events;
    }
    function landed(g) {
      const turns = Math.abs(R.spin) / Math.PI, half = Math.round(turns), miss = Math.abs(turns - half), high = R.airTime; R.air = false; R.y = g; fall = 0; R.land = Math.min(1, high); fall = -C.top * .25;
      if (!little && miss > .38 && high > .35) { R.spin = R.grab = 0; return crash('landing'); }
      const points = Math.round((half * half * 30 + half * 60 + (R.grab > .15 ? 40 + R.grab * 120 : 0) + (high > .7 ? (high - .5) * 60 : 0)) / 10) * 10, grab = R.grab > .15; R.spin = half % 2 && !little ? R.spin : 0;
      if (points >= 40 || (little && R.big)) { R.points += points; R.chain++; tell('trick', { points, half, grab, high }); } else if (high > .3) tell('land'); R.spin = 0; R.grab = 0; R.big = false;
    }
    function crash(kind) { R.hits++; R.hearts--; R.down = little ? .7 : 1.15; R.v *= .3; R.turn = 0; R.air = false; R.y = ground(R.x, R.s); fall = 0; R.chain = 0; tell('crash', { kind }); if (R.hearts <= 0) { R.done = true; tell('out'); } }

    /* stars for the level card: 0 = not passed */
    function result() {
      if (R.hearts <= 0) return 0; const n = count(), all = C.total, lost = R.hits;
      if (C.mission === 'race') return R.place === 1 ? (lost === 0 ? 3 : lost === 1 ? 2 : 1) : 0;
      if (C.mission === 'ride') return lost === 0 ? 3 : lost === 1 ? 2 : 1;
      if (n < C.need) return 0; if (C.mission === 'tricks') return n >= C.need * 1.6 ? 3 : n >= C.need * 1.25 ? 2 : 1;
      const r = (n - C.need) / Math.max(1, all - C.need); return r >= .7 ? 3 : r >= .3 ? 2 : 1;
    }
    return { C, R, P, HEARTS, step, ground, count, result };
  }
  const api = { LEVELS, SEED, course, ride, clamp, smooth, random };
  if (typeof module !== 'undefined') module.exports = api; else App.snow = api;
})();
