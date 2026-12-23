/* Motor-skill games: steady hands, dragging, precise taps, timing and swiping. All work offline and get harder level by level. */
(() => {
  const { clamp, drag, inside, shake, keys } = App;
  const wrong = (c, el, line) => { c.bad(); if (line) c.say(line); shake(el); };

  /* ---------- steady trail: one engine for the bee (wide, gentle) and the wire (narrow, strict) ---------- */
  const PATHS = {   // t runs from 0 to 1, x and y from 0 to 1
    line: () => t => [t, .5 + .12 * Math.sin(t * 6.28)], wave: k => t => [t, .5 + .42 * Math.sin(k * 6.28 * t)], hills: k => t => [t, .92 - .84 * Math.abs(Math.sin(k * 3.14 * t))],
    zig: k => t => { const u = t * k, f = u - Math.floor(u); return [t, Math.floor(u) % 2 ? 1 - f : f]; },
    stairs: k => t => { const u = t * k, i = Math.min(k - 1, Math.floor(u)), f = u - i; return [(i + Math.min(1, f * 2)) / k, 1 - (i + Math.max(0, f * 2 - 1)) / k]; },
    spiral: k => t => { const a = 6.28 * k * t + 3.14, r = .5 * (1 - t * .86); return [.5 + r * Math.cos(a), .5 + r * Math.sin(a)]; },
    loops: k => t => { const a = 6.28 * k * t; return [(t * (k + .2) + .22 * Math.sin(a)) / (k + .2), .5 - .42 * Math.cos(a)]; },
    snake: k => t => { const u = t * k, i = Math.min(k - 1, Math.floor(u)), f = u - i, y0 = i / k, go = Math.min(1, f / .8), down = Math.max(0, f - .8) / .2; return [i % 2 ? 1 - go : go, y0 + down / k]; },
    heart: () => t => { const a = 3.14 + 6.28 * t * .97; return [.5 + .5 * Math.sin(a) ** 3, .46 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 32]; }
  };
  const TRAILS = ['line', 'wave1', 'hills2', 'stairs3', 'wave1.5', 'zig3', 'heart', 'hills3', 'spiral1.6', 'wave2.5', 'stairs5', 'loops3', 'snake4', 'spiral2.4'].map(s => { const [, n, k] = s.match(/([a-z]+)([\d.]*)/); return PATHS[n](+k); });
  function trail(root, c, cfg) {
    const W = 420, H = 320, N = 170, width = c.step(...cfg.width), tol = width * .6, M = width / 2 + 12;
    let prog = 0, active = false, buzzes = 0, t0 = 0, seconds = 0, done = false, pointer = null;
    const status = c.el('div', 'status'), canvas = c.el('canvas', 'board trail'), ctx = canvas.getContext('2d');
    canvas.width = W * App.dpr; canvas.height = H * App.dpr; ctx.scale(App.dpr, App.dpr); root.append(c.el('div', 'prompt', cfg.prompt), status, canvas);
    /* equally spaced points along the curve */
    const raw = Array.from({ length: 1500 }, (_, i) => TRAILS[c.level](i / 1499)).map(([x, y]) => [M + clamp(x, 0, 1) * (W - 2 * M), M + clamp(y, 0, 1) * (H - 2 * M)]), len = [0];
    raw.forEach((p, i) => { if (i) len.push(len[i - 1] + Math.hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1])); });
    let k = 0; const pts = Array.from({ length: N }, (_, i) => { const want = len[len.length - 1] * i / (N - 1); while (k < len.length - 1 && len[k] < want) k++; return raw[k]; });
    canvas.dataset.pts = JSON.stringify(pts.map(p => [p[0] * 400 / W, p[1] * 300 / H]));
    const show = () => { status.textContent = cfg.timed ? `⏱ ${seconds}s · ⚡ ${buzzes}` : active ? 'Keep going!' : `Touch the ${cfg.hero} and slide`; };
    function line(upTo, w, colour) { ctx.beginPath(); pts.slice(0, upTo + 1).forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.lineWidth = w; ctx.strokeStyle = colour; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); }
    function draw() {
      ctx.clearRect(0, 0, W, H); line(N - 1, width + 8, cfg.edge); line(N - 1, width, cfg.fill); ctx.setLineDash([6, 10]); line(N - 1, 2, cfg.edge); ctx.setLineDash([]);
      if (prog > 0) line(prog, Math.max(5, width * .22), cfg.ink);
      ctx.font = '32px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(cfg.goal, ...pts[N - 1]); ctx.fillText(cfg.hero, ...pts[prog]);
    }
    const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    function buzz() { active = false; if (cfg.timed) prog = 0; buzzes++; c.bad(); shake(canvas); if (!cfg.timed) c.say('Oops, start again'); draw(); show(); }
    function check(q) {
      let best = Infinity, idx = prog; for (let i = Math.max(0, prog - 6); i <= Math.min(N - 1, prog + 14); i++) { const d = Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1]); if (d < best) { best = d; idx = i; } }
      if (best > tol) { buzz(); return false; } prog = Math.max(prog, idx); return true;
    }
    function finish() { active = false; done = true; draw(); c.good(); if (cfg.timed) c.record(seconds, true, '.t' + c.level); else c.say('You did it!');
      c.wait(() => c.passed(c.starsFor(buzzes, cfg.timed ? 3 : 2), cfg.cheer, cfg.timed ? `${seconds}s · touched the edge ${buzzes}×` : 'What a steady hand'), 400); }
    /* the bee may go on where it stopped, the wire starts again */
    c.on(canvas, 'pointerdown', e => { if (done) return; const q = at(e); if (Math.hypot(q[0] - pts[prog][0], q[1] - pts[prog][1]) > Math.max(34, width / 2 + 14)) return; active = true; pointer = pts[prog]; if (!t0) t0 = Date.now(); c.tone(440, .06); draw(); show(); });
    c.on(canvas, 'pointermove', e => {
      if (!active) return; const q = at(e), n = Math.max(1, Math.ceil(Math.hypot(q[0] - pointer[0], q[1] - pointer[1]) / 3));
      for (let i = 1; i <= n; i++) { if (!check([pointer[0] + (q[0] - pointer[0]) * i / n, pointer[1] + (q[1] - pointer[1]) * i / n])) { pointer = q; return; } if (prog >= N - 4) { finish(); return; } }
      pointer = q; draw();
    });
    const lift = () => { if (active && !done) { active = false; if (cfg.timed) prog = 0; draw(); show(); } }; c.on(window, 'pointerup', lift); c.on(window, 'pointercancel', lift);
    if (cfg.timed) c.every(() => { if (t0 && !done) { seconds = Math.round((Date.now() - t0) / 1000); show(); } }, 500);
    draw(); show();
  }
  App.add({ who: 'aara', id: 'beetrail', title: 'Bee Trail', icon: '🐝', blurb: 'Follow the path', levels: 14, goal: i => ['a gentle path', 'a big wave', 'two hills', 'stairs', 'more waves', 'zigzag', 'a heart', 'three hills', 'a snail shell', 'a wild sea', 'tall stairs', 'loops', 'a long snake', 'a big spiral'][i],
    start: (root, c) => trail(root, c, { prompt: 'Slide the bee to the flower', hero: '🐝', goal: '🌻', width: [62, 32], fill: '#fef3c7', edge: '#f59e0b', ink: '#db2777', cheer: 'Hooray!' }) });
  App.add({ who: 'aathvik', id: 'buzzwire', title: 'Buzz Wire', icon: '⚡', blurb: 'Steady hands', levels: 14, goal: i => ['warm up', 'one wave', 'two hills', 'three steps', 'faster waves', 'zigzag', 'the heart', 'three hills', 'the snail', 'stormy sea', 'five steps', 'loops', 'the snake', 'the spiral'][i],
    start: (root, c) => trail(root, c, { prompt: 'Slide along the wire, do not touch the edge', hero: '⚡', goal: '🏁', width: [26, 14], fill: '#e2e8f0', edge: '#0f766e', ink: '#f59e0b', timed: true, cheer: 'Wire cleared!' }) });

  /* ---------- Aaradhana: bead threading: copy, then carry on the pattern, then remember ---------- */
  const BEADS = [['copy', 4, 2], ['copy', 5, 3], ['AB', 7], ['copy', 6, 4], ['ABC', 8], ['AAB', 8], ['copy', 8, 4], ['ABB', 9], ['AABB', 9], ['secret', 4, 3], ['ABAC', 9], ['ABCB', 9], ['secret', 5, 4], ['AABC', 9], ['secret', 6, 5]];
  App.add({ who: 'aara', id: 'beads', title: 'Bead Threading', icon: '📿', blurb: 'Patterns and beads', levels: BEADS.length, goal: i => BEADS[i][0] === 'copy' ? `${BEADS[i][1]} beads` : BEADS[i][0] === 'secret' ? 'remember the beads' : 'carry on the pattern', start(root, c) {
    const [kind, len, n] = BEADS[c.level], COLS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316'], cols = c.shuffle(COLS), pattern = !['copy', 'secret'].includes(kind);
    const target = pattern ? Array.from({ length: len }, (_, i) => cols['ABC'.indexOf(kind[i % kind.length])]) : Array.from({ length: len }, () => c.pick(cols.slice(0, n)));
    let placed = 0, mistakes = 0; const given = pattern ? Math.max(kind.length + 1, len - 5) : 0;
    const goal = c.el('div', 'beadrow'), string = c.el('div', 'string'), tray = c.el('div', 'beadtray'), look = c.el('button', 'btn', '👀 Look again'); [goal, string].forEach(x => x.style.setProperty('--n', len));
    root.append(c.el('div', 'prompt', pattern ? 'What comes next?' : 'Copy the pattern'), goal, string, tray, look);
    const bead = (col, small) => { const b = c.el('div', 'bead' + (small ? ' small' : '')); b.style.setProperty('--col', col); b.dataset.colour = col; return b; };
    const fill = () => { const s = string.children[placed]; s.style.setProperty('--col', target[placed]); s.classList.add('filled'); placed++; tray.dataset.next = target[placed] || ''; };
    function put(b) {
      if (b.dataset.colour !== target[placed]) { mistakes++; wrong(c, b, 'Try the other colour'); return false; }
      fill(); c.tone(400 + placed * 70, .12); b.remove();
      if (placed === len) { c.say('Beautiful necklace!'); c.wait(() => c.passed(c.starsFor(mistakes), 'Lovely necklace!', 'You threaded every bead'), 700); } return true;
    }
    const cover = on => goal.classList.toggle('hidden2', on), hide = () => c.wait(() => cover(true), 1500 + len * 600);
    target.forEach(col => { if (!pattern) goal.append(bead(col, true)); string.append(c.el('span', 'slot')); }); for (let i = 0; i < given; i++) fill(); tray.dataset.next = target[placed];
    const used = [...new Set(target)]; c.shuffle([...target.slice(given), ...Array.from({ length: 3 }, () => c.pick(used))]).forEach(col => { const b = bead(col); drag(b, (x, y) => inside(string.getBoundingClientRect(), x, y, 40) && put(b), () => put(b)); tray.append(b); });
    look.hidden = kind !== 'secret'; look.onclick = () => { mistakes++; cover(false); hide(); }; if (kind === 'secret') hide();
    c.say(pattern ? 'What comes next?' : 'Copy the pattern');
  }});

  /* ---------- Aaradhana: sort the buttons by colour, shape, size, holes and two things at once ---------- */
  const SHAPES = { circle: '<circle cx="50" cy="50" r="42"/>', square: '<rect x="10" y="10" width="80" height="80" rx="16"/>', star: '<path d="M50 5l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 37l31-4z" stroke-width="8" stroke-linejoin="round"/>', heart: '<path d="M50 90C10 60 4 40 12 24 22 6 44 10 50 28 56 10 78 6 88 24 96 40 90 60 50 90z"/>', flower: '<circle cx="50" cy="24" r="21"/><circle cx="76" cy="44" r="21"/><circle cx="66" cy="74" r="21"/><circle cx="34" cy="74" r="21"/><circle cx="24" cy="44" r="21"/><circle cx="50" cy="50" r="22"/>', triangle: '<path d="M50 12L92 86H8z" stroke-width="12" stroke-linejoin="round"/>' };
  const HOLES = { 1: [[50, 52]], 2: [[39, 52], [61, 52]], 3: [[50, 40], [38, 60], [62, 60]], 4: [[40, 42], [60, 42], [40, 62], [60, 62]] }, HEX = { red: '#ef4444', blue: '#3b82f6', yellow: '#facc15', green: '#22c55e', purple: '#a855f7' };
  const SORT = [['colour', 2, 8], ['colour', 3, 9], ['shape', 2, 8], ['colour', 4, 12], ['shape', 3, 9], ['size', 2, 8], ['holes', 2, 8], ['shape', 4, 12], ['size', 3, 9], ['holes', 3, 12], ['both', 3, 12], ['holes', 4, 12], ['colour', 5, 15], ['both', 4, 16]];
  App.add({ who: 'aara', id: 'sortbuttons', title: 'Sort the Buttons', icon: '🔘', blurb: 'Colour, shape, size', levels: SORT.length, goal: i => ({ colour: 'sort by colour', shape: 'sort by shape', size: 'small, middle, big', holes: 'count the holes', both: 'colour and shape' })[SORT[i][0]], start(root, c) {
    const [rule, n, total] = SORT[c.level], names = c.shuffle(Object.keys(HEX)), kinds = c.shuffle(Object.keys(SHAPES)); let left = total, mistakes = 0;
    const svg = o => `<svg viewBox="0 0 100 100" style="width:${[52, 76, 100][o.size]}%"><g fill="${HEX[o.colour]}" stroke="${HEX[o.colour]}">${SHAPES[o.shape]}</g><path d="M22 34Q32 16 52 15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>${HOLES[o.holes].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="rgba(0,0,0,.5)"/>`).join('')}</svg>`;
    const any = () => ({ colour: c.pick(names), shape: c.pick(kinds), size: 1 + c.rand(2), holes: 1 + c.rand(4) });
    const groups = Array.from({ length: n }, (_, i) => rule === 'both' ? { colour: names[i >> 1], shape: kinds[i % 2] } : { [rule]: rule === 'colour' ? names[i] : rule === 'shape' ? kinds[i] : rule === 'size' ? (n === 2 ? i * 2 : i) : i + 1 });
    const fits = (o, g) => Object.entries(g).every(([k, v]) => o[k] === v), SAY = { colour: 'Sort by colour', shape: 'Sort by shape', size: 'Sort by size', holes: 'Count the holes', both: 'Look at colour and shape' }[rule];
    const status = c.el('div', 'status'), bowls = c.el('div', 'bowls'), pile = c.el('div', 'pile'); bowls.style.setProperty('--n', n); root.append(c.el('div', 'prompt', SAY), bowls, pile, status);
    groups.forEach((g, i) => { const b = c.el('div', 'bowl'), o = { colour: 'blue', shape: 'circle', size: 1, holes: 2, ...g }; b.dataset.group = i; b.style.setProperty('--col', g.colour ? HEX[g.colour] : '#94a3b8'); b.innerHTML = rule === 'holes' ? `<b>${g.holes}</b>` : `<span class="sample">${svg(o)}</span>`; b.append(c.el('span', 'count', '')); bowls.append(b); });
    c.shuffle(Array.from({ length: total }, (_, i) => ({ ...any(), ...(rule === 'size' ? { colour: names[0], shape: 'circle' } : {}), ...groups[i % n] }))).forEach(o => {
      const it = c.el('div', 'button2'); it.innerHTML = svg(o); it.dataset.group = groups.findIndex(g => fits(o, g));
      drag(it, (x, y) => {
        const bowl = [...bowls.children].find(b => inside(b.getBoundingClientRect(), x, y, 12)); if (!bowl) return false;
        if (bowl.dataset.group !== it.dataset.group) { mistakes++; wrong(c, bowl, 'Try another bowl'); return false; }
        const k = bowl.querySelector('.count'); k.textContent = (+k.textContent || 0) + 1; it.remove(); c.good(); left--; status.textContent = left ? `${left} left` : '';
        if (!left) c.wait(() => c.passed(c.starsFor(mistakes), 'All sorted!', 'Every button found its bowl'), 500); return true;
      }); pile.append(it);
    });
    status.textContent = `${left} left`; c.say(SAY);
  }});

  /* ---------- Aaradhana: pour the juice: thinner lines, faster juice, layers ---------- */
  App.add({ who: 'aara', id: 'pour', title: 'Pour the Juice', icon: '🧃', blurb: 'Hold, then let go', levels: 12, goal: i => i < 4 ? 'stop at the line' : i < 8 ? 'two layers of juice' : 'three layers of juice', start(root, c) {
    const JUICES = ['#fb923c', '#ef4444', '#a3e635', '#a855f7', '#facc15', '#38bdf8'], ROUNDS = 4, tol = c.step(9, 4), speed = .75 + c.level * .07, layers = c.level < 4 ? 1 : c.level < 8 ? 2 : 3;
    let round = 0, marks, part, fill, base, holding = false, busy = false, spills = 0, juices;
    const stars = c.el('div', 'status'), prompt = c.el('div', 'prompt'), glass = c.el('div', 'glass'), btn = c.el('button', 'btn big', '🧃 Hold'); root.append(stars, prompt, glass, btn, c.el('div', 'keyhelp', '⌨️ Hold Space to pour'));
    const layer = () => glass.querySelectorAll('.liquid')[part];
    function next() {
      busy = false; holding = false; part = 0; fill = base = 0; juices = c.shuffle(JUICES); glass.innerHTML = '';
      const step = 78 / layers; marks = Array.from({ length: layers }, (_, i) => Math.round(step * i + 14 + c.rand(step - 8)));
      marks.forEach((m, i) => { const l = c.el('div', 'liquid'), k = c.el('div', 'mark'); l.style.background = juices[i]; l.style.zIndex = layers - i; k.style.bottom = m + '%'; k.style.borderColor = juices[i]; k.style.setProperty('--band', tol * 2 + '%'); glass.append(l, k); });
      stars.textContent = '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round); prompt.textContent = 'Fill up to the line'; paint(); c.say('Fill up to the line');
    }
    const paint = () => { if (layer()) layer().style.height = fill + '%'; glass.dataset.fill = fill.toFixed(1); glass.dataset.target = marks[part] ?? ''; btn.style.setProperty('--accent', juices[part] || ''); btn.style.background = juices[part] || ''; };
    const start = () => { if (!busy) holding = true; };
    function spill(line, text) { spills++; holding = false; wrong(c, glass, line); fill = base; paint(); prompt.textContent = text; }
    function stop() {
      if (!holding) return; holding = false; const target = marks[part];
      if (fill < target - tol) { prompt.textContent = 'A little more…'; return; } if (fill > target + tol) return spill('Too much. Try again', 'Too much! Try again');
      c.good(); base = fill; part++; if (part < layers) { prompt.textContent = 'Now the next juice'; paint(); return; }
      busy = true; round++; c.say('Perfect!'); stars.textContent = '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round); prompt.textContent = 'Perfect! 🎉'; c.wait(() => round >= ROUNDS ? c.passed(c.starsFor(spills), 'Thirsty work!', 'Every glass was just right') : next(), 1000);
    }
    btn.onpointerdown = e => { e.preventDefault(); start(); }; btn.onpointerup = btn.onpointerleave = btn.onpointercancel = stop;
    c.on(window, 'keydown', e => { if (e.key === ' ' && !e.repeat && !document.getElementById('overlay')) { e.preventDefault(); start(); } }); c.on(window, 'keyup', e => { if (e.key === ' ') stop(); });
    c.every(() => { if (!holding) return; fill += speed; if (fill % 4 < 1) c.tone(250 + fill * 4, .05); if (fill >= 100) return spill('Oh no, it spilled', 'Spilled! Try again'); paint(); }, 30);
    next();
  }});

  /* ---------- Aathvik: target practice ---------- */
  /* hits needed, size in px, seconds a target stays, moving, share of blue targets that must not be hit */
  const AIM = [[12, 92, 2.4], [15, 84, 2.2], [18, 78, 2], [16, 78, 2.2, 1], [20, 72, 1.8], [18, 74, 2, 0, .25], [20, 70, 1.9, 1], [22, 66, 1.7, 0, .25], [24, 64, 1.6], [22, 64, 1.8, 1, .25], [26, 60, 1.5, 1], [28, 56, 1.4, 1, .3]];
  App.add({ who: 'aathvik', id: 'aim', title: 'Bullseye', icon: '🎯', blurb: '30 seconds, hit fast', levels: AIM.length, goal: i => `${AIM[i][0]} hits${AIM[i][3] ? ', they move' : ''}${AIM[i][4] ? ', not the blue ones' : ''}`, start(root, c) {
    const [need, size, life, moving, decoy = 0] = AIM[c.level]; let hits = 0, misses = 0, left = 30, running = false;
    const status = c.el('div', 'status'), field = c.el('div', 'field aimfield'), go = c.el('button', 'btn on', 'Start'); root.append(status, field, go);
    const acc = () => hits + misses ? Math.round(100 * hits / (hits + misses)) : 100, show = () => { status.textContent = `⏱ ${left}s · 🎯 ${hits} of ${need} · ${acc()}%`; };
    function spawn() {
      if (!running || field.querySelectorAll('.bullt').length >= 3) return; const bad = Math.random() < decoy, t = c.el('button', 'bullt' + (bad ? ' blue' : '')); t.type = 'button'; t.setAttribute('aria-label', bad ? 'do not hit' : 'target');
      Object.assign(t.style, { left: 12 + c.rand(76) + '%', top: 16 + c.rand(68) + '%', width: size + 'px', height: size + 'px', margin: -size / 2 + 'px', animationDuration: life + 's' });
      t.onpointerdown = e => { e.stopPropagation(); if (!running) return; if (bad) { misses += 2; c.bad(); } else { hits++; c.tone(600 + c.rand(300), .08); } t.remove(); show(); if (hits >= need) end(); };
      t.addEventListener('animationend', () => { if (t.isConnected) { t.remove(); if (!bad) misses++; show(); } });
      if (moving) t.animate([{ translate: '0 0' }, { translate: `${c.rand(220) - 110}px ${c.rand(160) - 80}px` }], { duration: life * 1000, fill: 'forwards', easing: 'ease-in-out' });
      field.append(t);
    }
    function end() { running = false; field.innerHTML = ''; const a = acc(); c.record(a, false, '.a' + c.level); if (hits >= need) c.passed(a >= 85 ? 3 : a >= 65 ? 2 : 1, 'Bullseye!', `${left}s left · ${a}% accuracy`); else c.failed('Time!', `${hits} of ${need} hits`, '🎯'); }
    c.on(field, 'pointerdown', e => { if (running && e.target === field) { misses++; c.tone(180, .06); show(); } });
    c.every(spawn, Math.max(300, 620 - c.level * 25)); c.every(() => { if (!running) return; left--; show(); if (left <= 0) end(); }, 1000);
    go.onclick = () => { running = true; go.disabled = true; show(); }; show();
  }});

  /* ---------- Aathvik: tower stack ---------- */
  const TOWER = [6, 8, 10, 12, 12, 14, 15, 16, 18, 20, 22, 25];
  App.add({ who: 'aathvik', id: 'tower', title: 'Sky Tower', icon: '🏗️', blurb: 'Tap to drop', levels: 12, goal: i => `build ${TOWER[i]} floors${i > 3 ? ', faster' : ''}`, start(root, c) {
    const H = 8, need = TOWER[c.level], pace = .4 + c.level * .03; let cur, dir, over = false, speed, perfect = 0;   // block height in % of the field
    const status = c.el('div', 'status'), field = c.el('div', 'field towerfield'), world = c.el('div', 'world'), drop = c.el('button', 'btn on', '⬇️ Drop'); field.append(world); root.append(status, field, drop, c.el('div', 'keyhelp', '⌨️ Space or tap to drop'));
    const hue = i => `linear-gradient(hsl(${(i * 24 + c.level * 40) % 360} 80% 68%), hsl(${(i * 24 + c.level * 40) % 360} 72% 50%))`, place = (el, b) => { el.style.left = b.x + '%'; el.style.width = b.w + '%'; el.style.bottom = b.level * H + '%'; };
    const base = { x: 22, w: 56, level: 0, el: c.el('div', 'tblock') }, blocks = [base]; base.el.style.background = hue(0); base.el.style.height = H + '%'; place(base.el, base); world.append(base.el);
    function newBlock() { const top = blocks[blocks.length - 1], el = c.el('div', 'tblock'); cur = { x: blocks.length % 2 ? 0 : 100 - top.w, w: top.w, level: blocks.length, el }; el.style.background = hue(cur.level); el.style.height = H + '%'; place(el, cur); world.append(el); dir = blocks.length % 2 ? 1 : -1; speed = Math.min(1.25, pace + blocks.length * .018); world.style.transform = `translateY(${Math.max(0, blocks.length - 8) * H}%)`; }
    const show = () => { status.textContent = `Floor ${blocks.length - 1} of ${need} · ✨ ${perfect}`; };
    function stack() {
      if (over || !cur) return; const top = blocks[blocks.length - 1], overlap = Math.min(cur.x + cur.w, top.x + top.w) - Math.max(cur.x, top.x);
      if (overlap <= .5) { over = true; cur.el.classList.add('fall'); c.wait(() => c.failed('Tower fell!', `${blocks.length - 1} of ${need} floors`, '🏗️'), 700); return; }
      if (Math.abs(cur.x - top.x) < 1.7) { cur.x = top.x; cur.w = Math.min(56, top.w + (perfect++ % 3 === 2 ? 3 : 0)); c.tone(880, .12); cur.el.classList.add('snap'); } else { const nx = Math.max(cur.x, top.x); cur.w = overlap; cur.x = nx; c.tone(440, .08); }
      place(cur.el, cur); blocks.push(cur); show(); if (blocks.length - 1 >= need) { over = true; return c.wait(() => c.passed(cur.w > 30 ? 3 : cur.w > 14 ? 2 : 1, 'Tower finished!', `${perfect} perfect drops`), 500); } newBlock();
    }
    c.every(() => { if (over || !cur) return; cur.x += dir * speed; if (cur.x <= 0) { cur.x = 0; dir = 1; } if (cur.x + cur.w >= 100) { cur.x = 100 - cur.w; dir = -1; } place(cur.el, cur); field.dataset.cur = cur.x.toFixed(2); field.dataset.top = blocks[blocks.length - 1].x.toFixed(2); }, 16);
    c.on(field, 'pointerdown', stack); drop.onpointerdown = e => { e.preventDefault(); stack(); }; keys(c, { ' ': e => { if (!e.repeat) stack(); } }); show(); newBlock();
  }});

  /* ---------- Aathvik: beat tap: hit the notes and the song plays ---------- */
  App.add({ who: 'aathvik', id: 'beat', title: 'Beat Tap', icon: '🥁', blurb: 'Play 12 songs', levels: App.TUNES.length, goal: i => App.TUNES[i][0], start(root, c) {
    const KEYS = ['d', 'f', 'j', 'k'], COLS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'], FREQ = { C: 262, D: 294, E: 330, F: 349, G: 392, A: 440, B: 494, c: 523 }, FALL = 1700 - c.level * 45, ZONE = 82, half = 300 - c.level * 11;
    let notes = [], t0, hit = 0, combo = 0, best = 0, running = false;
    const status = c.el('div', 'status'), field = c.el('div', 'field beatfield'), go = c.el('button', 'btn on', 'Start'), msg = c.el('div', 'judge');
    const lanes = KEYS.map((k, i) => { const l = c.el('button', 'lane'); l.type = 'button'; l.dataset.lane = i; l.style.setProperty('--col', COLS[i]); l.append(c.el('span', 'key', k.toUpperCase())); l.onpointerdown = e => { e.preventDefault(); press(i); }; field.append(l); return l; });
    field.append(c.el('div', 'zone'), msg); root.append(c.el('div', 'prompt', '🎵 ' + App.TUNES[c.level][0]), status, field, go, c.el('div', 'keyhelp', '⌨️ D F J K · or tap the lanes'));
    const show = () => { status.textContent = running ? `Hits ${hit}/${notes.length} · Combo ${combo}` : 'Tap a lane when the note reaches the line'; }, say = t => { msg.textContent = t; msg.classList.remove('flash'); void msg.offsetWidth; msg.classList.add('flash'); };
    function press(i) {
      if (!running) return; const now = performance.now() - t0, n = notes.filter(x => !x.done && x.lane === i && Math.abs(x.t - now) < 220).sort((a, b) => Math.abs(a.t - now) - Math.abs(b.t - now))[0];
      lanes[i].classList.add('hit'); setTimeout(() => lanes[i].classList.remove('hit'), 90); if (!n) { combo = 0; c.tone(140, .05); say('Miss'); return; }
      n.done = true; n.el.remove(); hit++; combo++; best = Math.max(best, combo); c.tone(n.freq, .12 + n.len * .12); say(Math.abs(n.t - now) < 90 ? 'Perfect!' : 'Good'); show();
    }
    keys(c, Object.fromEntries(KEYS.map((k, i) => [k, e => { if (!e.repeat) press(i); }])));
    c.every(() => {
      if (!running) return; const now = performance.now() - t0;
      notes.forEach(n => { if (n.done) return; n.el.style.top = (ZONE - (n.t - now) / FALL * (ZONE + 10)) + '%'; if (now - n.t > 220) { n.done = true; n.el.remove(); combo = 0; show(); } });
      if (now > notes[notes.length - 1].t + 700) { running = false; const pct = Math.round(100 * hit / notes.length); c.record(pct, false, '.b' + c.level); pct >= 55 ? c.passed(pct >= 92 ? 3 : pct >= 75 ? 2 : 1, pct >= 92 ? 'Rock star!' : 'Nice beat!', `${pct}% · longest combo ${best}`) : c.failed('Keep practising', `${pct}%. You need 55%`, '🥁'); }
    }, 16);
    go.onclick = () => {
      let t = 2000; App.TUNES[c.level][1].split(' ').slice(0, 26 + c.level * 3).forEach(x => { const k = 'CDEFGABc'.indexOf(x[0]), lane = k >> 1, el = c.el('div', 'note'); el.style.background = COLS[lane]; el.dataset.lane = lane; el.style.left = lane * 25 + 1 + '%'; el.style.top = '-12%'; field.append(el); notes.push({ t, lane, el, freq: FREQ[x[0]], len: +x.slice(1), done: false }); t += +x.slice(1) * half; });
      t0 = performance.now(); running = true; go.disabled = true; show(); say('Get ready…');
    }; show();
  }});

  /* ---------- Aathvik: fruit slicer ---------- */
  /* fruit to slice, share of bombs, speed, only this fruit */
  const CUT = [[12, 0, .9], [16, .1, .95], [18, .15, 1], [12, .12, 1, '🍎'], [22, .18, 1.05], [24, .2, 1.1], [14, .15, 1.1, '🍉'], [28, .22, 1.15], [30, .25, 1.2], [16, .2, 1.15, '🍋'], [34, .26, 1.25], [40, .28, 1.3]];
  App.add({ who: 'aathvik', id: 'slicer', title: 'Fruit Slicer', icon: '🍉', blurb: 'Swipe, avoid bombs', levels: 12, goal: i => CUT[i][3] ? `slice only ${CUT[i][0]} ${CUT[i][3]}` : `slice ${CUT[i][0]} fruit`, start(root, c) {
    const FRUIT = ['🍉', '🍊', '🍎', '🍍', '🍑', '🍋'], [need, risk, speed, only] = CUT[c.level]; let items = [], score = 0, lives = 3, left = 45, running = false, last = null, combo = 0;
    const status = c.el('div', 'status'), field = c.el('div', 'field slicefield'), go = c.el('button', 'btn on', 'Start'); root.append(c.el('div', 'prompt', only ? `Slice only the ${only}` : 'Slice the fruit, not the bombs'), status, field, go);
    const show = () => { status.textContent = `⏱ ${left}s · ${only || '🍉'} ${score} of ${need} · ${'❤️'.repeat(lives)}`; };
    function launch() { if (!running) return; for (let k = 0; k <= (c.level > 4 && Math.random() < .35 ? 1 : 0); k++) { const bomb = Math.random() < risk, face = bomb ? '💣' : only && Math.random() < .55 ? only : c.pick(FRUIT), el = c.el('span', 'sprite ' + (bomb ? 'bomb' : 'fruit'), face); el.style.top = '120%'; field.append(el); items.push({ el, bad: bomb || (only && face !== only), x: 15 + c.rand(70), y: 108, vx: (c.rand(70) - 35) / 100 * speed, vy: -(1.35 + Math.random() * .3) * Math.sqrt(speed), g: .021 * speed }); } }
    function stop(ok) { if (!running) return; running = false; ok ? c.passed(lives, 'Sliced!', `${left}s left`) : c.failed(lives ? 'Time!' : 'Boom!', `${score} of ${need} sliced`, lives ? '⏱' : '💣'); }
    function cut(a, b) {
      const r = field.getBoundingClientRect(), rad = Math.max(30, r.width * .06);
      items.forEach(it => {
        if (it.cut || !running) return; const px = r.left + it.x / 100 * r.width, py = r.top + it.y / 100 * r.height, dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l, 0, 1);
        if (Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy)) > rad) return; it.cut = true; it.el.textContent = it.bad ? '💥' : '✨'; it.vy = -.3; it.vx = 0;
        if (it.bad) { lives--; c.bad(); shake(field); } else { score++; combo++; c.tone(500 + Math.min(combo, 8) * 60, .08); } show(); if (!lives) stop(false); else if (score >= need) stop(true);
      });
    }
    const pt = e => [e.clientX, e.clientY]; c.on(field, 'pointerdown', e => { last = pt(e); combo = 0; });
    c.on(field, 'pointermove', e => { if (!running || !(e.buttons || e.pointerType === 'touch')) { last = null; return; } const p = pt(e); if (last) cut(last, p); const r = field.getBoundingClientRect(), tr = c.el('span', 'swish'); tr.style.left = (p[0] - r.left) + 'px'; tr.style.top = (p[1] - r.top) + 'px'; field.append(tr); setTimeout(() => tr.remove(), 260); last = p; });
    c.on(window, 'pointerup', () => { last = null; });
    c.every(() => { items = items.filter(it => { it.x += it.vx; it.vy += it.g; it.y += it.vy; it.el.style.left = it.x + '%'; it.el.style.top = it.y + '%'; if (it.y > 110 && it.vy > 0) { it.el.remove(); return false; } return true; }); }, 16);
    c.every(launch, 720 - c.level * 22); c.every(() => { if (!running) return; left--; show(); if (left <= 0) stop(false); }, 1000); go.onclick = () => { running = true; go.disabled = true; show(); }; show();
  }});

  App.voiced.push(() => ({ en: ['Oops, start again', 'You did it!', 'Beautiful necklace!', 'What comes next?', 'Copy the pattern', 'Try the other colour', 'Try another bowl', 'Sort by colour', 'Sort by shape', 'Sort by size', 'Count the holes', 'Look at colour and shape', 'Fill up to the line', 'Too much. Try again', 'Oh no, it spilled', 'Perfect!'] }));
})();
