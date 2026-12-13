/* Motor-skill games: steady hands, dragging, precise taps, timing and swiping. All work offline. */
(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const bestText = v => v === null ? '' : ` · Best ${v}`;

  /* Drag an element with a finger or mouse. onDrop(x, y) returns true if it was accepted; a plain tap calls onTap. */
  function drag(el, onDrop, onTap) {
    let sx = 0, sy = 0, moved = false;
    el.classList.add('drag');
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); el.setPointerCapture(e.pointerId);
      sx = e.clientX; sy = e.clientY; moved = false; el.classList.add('lift'); el.style.transition = 'none';
    });
    el.addEventListener('pointermove', e => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 6) moved = true;
      el.style.transform = `translate(${dx}px,${dy}px) scale(1.15)`;
    });
    const end = e => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      el.releasePointerCapture(e.pointerId); el.classList.remove('lift');
      const ok = moved ? onDrop(e.clientX, e.clientY) : (onTap ? onTap() : false);
      if (!ok) { el.style.transition = 'transform .3s var(--spring)'; el.style.transform = ''; }
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  const inside = (r, x, y, pad = 0) => x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  const wrong = (c, el, line) => { c.bad(); if (line) c.say(line); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };

  /* ---------- steady trail: one engine for the bee (wide, gentle) and the wire (narrow, strict) ---------- */
  function trail(root, c, cfg) {
    const W = 400, H = 300, N = 140;
    let pts, prog = 0, active = false, buzzes = 0, level = 0, t0 = 0, seconds = 0, done = false, pointer = null;
    const status = c.el('div', 'status'), canvas = c.el('canvas', 'board');
    canvas.width = W * App.dpr; canvas.height = H * App.dpr;
    const ctx = canvas.getContext('2d'); ctx.scale(App.dpr, App.dpr);
    root.append(c.el('div', 'prompt', cfg.prompt), status, canvas);
    function build() {
      const L = cfg.levels[Math.min(level, cfg.levels.length - 1)], p1 = Math.random() * 6.28, p2 = Math.random() * 6.28;
      pts = Array.from({ length: N }, (_, i) => {
        const t = i / (N - 1), env = Math.min(1, t * 6, (1 - t) * 6);
        const y = H / 2 + env * (L.a1 * Math.sin(Math.PI * 2 * L.f1 * t + p1) + (L.a2 || 0) * Math.sin(Math.PI * 2 * (L.f2 || 0) * t + p2));
        return [34 + (W - 68) * t, clamp(y, 34, H - 34)];
      });
      prog = 0; active = false; buzzes = 0; done = false; seconds = 0; t0 = 0;
      canvas.dataset.pts = JSON.stringify(pts); draw(); show();
    }
    function show() {
      status.textContent = cfg.timed ? `Level ${level + 1} · ⏱ ${seconds}s · ⚡ ${buzzes} buzz${buzzes === 1 ? '' : 'es'}${bestText(c.bestFor('.' + level))}`
        : `Trail ${level + 1} · ${active ? 'Keep going!' : 'Touch the ' + cfg.hero + ' and slide'}`;
    }
    function line(upTo, width, colour) {
      ctx.beginPath(); pts.slice(0, upTo + 1).forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
      ctx.lineWidth = width; ctx.strokeStyle = colour; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke();
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      line(N - 1, cfg.width + 8, cfg.edge); line(N - 1, cfg.width, cfg.fill);
      ctx.setLineDash([6, 10]); line(N - 1, 2, cfg.edge); ctx.setLineDash([]);
      if (prog > 0) line(prog, Math.max(5, cfg.width * 0.22), cfg.ink);
      ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(cfg.goal, ...pts[N - 1]);
      ctx.fillText(cfg.hero, ...pts[prog]);
    }
    const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    function buzz() {
      active = false; prog = 0; buzzes++; c.bad(); canvas.classList.remove('shake'); void canvas.offsetWidth; canvas.classList.add('shake');
      if (!cfg.timed) c.say('Oops, start again'); draw(); show();
    }
    function check(q) {
      let best = Infinity, idx = prog;
      for (let i = Math.max(0, prog - 6); i <= Math.min(N - 1, prog + 30); i++) {
        const d = Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1]);
        if (d < best) { best = d; idx = i; }
      }
      if (best > cfg.tol) { buzz(); return false; }
      prog = Math.max(prog, idx);
      return true;
    }
    function finish() {
      active = false; done = true; draw();
      const record = cfg.timed && c.record(seconds, true, '.' + level);
      c.good(); if (!cfg.timed) c.say('You did it!');
      c.wait(() => c.win(cfg.cheer, cfg.timed ? `${seconds}s with ${buzzes} buzz${buzzes === 1 ? '' : 'es'}` : 'What a steady hand', () => { level++; build(); }, record ? '🎉' : cfg.emoji), 300);
    }
    c.on(canvas, 'pointerdown', e => {
      if (done) return;
      const q = at(e);
      if (Math.hypot(q[0] - pts[0][0], q[1] - pts[0][1]) > cfg.width / 2 + 16) return;
      active = true; prog = 0; pointer = q; if (!t0) t0 = Date.now(); c.tone(440, 0.06); draw(); show();
    });
    c.on(canvas, 'pointermove', e => {
      if (!active) return;
      const q = at(e), n = Math.max(1, Math.ceil(Math.hypot(q[0] - pointer[0], q[1] - pointer[1]) / 3));
      for (let i = 1; i <= n; i++) {
        if (!check([pointer[0] + (q[0] - pointer[0]) * i / n, pointer[1] + (q[1] - pointer[1]) * i / n])) { pointer = q; return; }
        if (prog >= N - 4) { finish(); return; }
      }
      pointer = q; draw();
    });
    const lift = () => { if (active && !done) { active = false; prog = 0; draw(); show(); } };
    c.on(window, 'pointerup', lift); c.on(window, 'pointercancel', lift);
    if (cfg.timed) c.every(() => { if (active && !done) { seconds = Math.round((Date.now() - t0) / 1000); show(); } }, 500);
    build();
  }

  App.add({ who: 'aara', id: 'beetrail', title: 'Bee Trail', icon: '🐝', blurb: 'Follow the path', start(root, c) {
    trail(root, c, { prompt: 'Slide the bee to the flower', hero: '🐝', goal: '🌻', width: 62, tol: 36, fill: '#fef3c7', edge: '#f59e0b', ink: '#db2777',
      levels: [{ a1: 45, f1: 1 }, { a1: 65, f1: 1.5 }, { a1: 80, f1: 2 }], cheer: 'Buzz buzz hooray!', emoji: '🌻' });
  }});
  App.add({ who: 'aathvik', id: 'buzzwire', title: 'Buzz Wire', icon: '⚡', blurb: 'Steady hands', start(root, c) {
    trail(root, c, { prompt: 'Slide along the wire without touching the edge', hero: '⚡', goal: '🏁', width: 20, tol: 12, fill: '#e2e8f0', edge: '#0f766e', ink: '#f59e0b', timed: true,
      levels: [{ a1: 60, f1: 1 }, { a1: 85, f1: 1.5, a2: 25, f2: 3 }, { a1: 100, f1: 2, a2: 40, f2: 4 }], cheer: 'Wire cleared!', emoji: '⚡' });
  }});

  /* ---------- Aaradhana: bead threading ---------- */
  App.add({ who: 'aara', id: 'beads', title: 'Bead Threading', icon: '📿', blurb: 'Drag the beads', start(root, c) {
    const COLS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316'];
    let target, placed;
    const prompt = c.el('div', 'prompt', 'Copy the pattern'), goal = c.el('div', 'beadrow'), string = c.el('div', 'string'), tray = c.el('div', 'beadtray');
    root.append(prompt, goal, c.el('div', 'status', 'Drag each bead onto the string, or just tap it'), string, tray);
    const bead = (col, small) => { const b = c.el('div', 'bead' + (small ? ' small' : '')); b.style.setProperty('--col', col); b.dataset.colour = col; return b; };
    function put(b) {
      const col = b.dataset.colour;
      if (col !== target[placed]) { wrong(c, b, 'Try the other colour'); return false; }
      const slot = string.children[placed]; slot.style.setProperty('--col', col); slot.classList.add('filled');
      b.remove(); c.tone(400 + placed * 90, 0.12); placed++;
      if (placed === target.length) { c.say('Beautiful necklace!'); c.wait(() => c.win('Lovely necklace!', 'You threaded every bead', begin, '📿'), 500); }
      return true;
    }
    function begin() {
      const three = c.shuffle(COLS).slice(0, 3);
      target = Array.from({ length: 5 }, () => c.pick(three)); placed = 0;
      goal.innerHTML = ''; string.innerHTML = ''; tray.innerHTML = '';
      target.forEach(col => { goal.append(bead(col, true)); string.append(c.el('span', 'slot')); });
      c.shuffle([...target, ...Array.from({ length: 3 }, () => c.pick(three))]).forEach(col => {
        const b = bead(col);
        drag(b, (x, y) => inside(string.getBoundingClientRect(), x, y, 40) && put(b), () => put(b));
        tray.append(b);
      });
      c.say('Copy the pattern');
    }
    begin();
  }});

  /* ---------- Aaradhana: sort the buttons ---------- */
  App.add({ who: 'aara', id: 'sortbuttons', title: 'Sort the Buttons', icon: '🔘', blurb: 'Drop in the bowl', start(root, c) {
    const COLS = [['red', '#ef4444'], ['blue', '#3b82f6'], ['yellow', '#facc15']];
    let left;
    const prompt = c.el('div', 'prompt', 'Put each button in its bowl'), status = c.el('div', 'status'), bowls = c.el('div', 'bowls'), pile = c.el('div', 'pile');
    root.append(prompt, bowls, pile, status);
    function begin() {
      bowls.innerHTML = ''; pile.innerHTML = ''; left = 9; status.textContent = `${left} buttons left`;
      COLS.forEach(([name, hex]) => { const b = c.el('div', 'bowl'); b.dataset.colour = name; b.style.setProperty('--col', hex); b.append(c.el('span', 'count', '0')); bowls.append(b); });
      c.shuffle(COLS.flatMap(x => [x, x, x])).forEach(([name, hex]) => {
        const it = c.el('div', 'button2'); it.dataset.colour = name; it.style.setProperty('--col', hex);
        const drop = (x, y) => {
          const bowl = [...bowls.children].find(b => inside(b.getBoundingClientRect(), x, y, 10));
          if (!bowl) return false;
          if (bowl.dataset.colour !== name) { wrong(c, bowl, `That is the ${bowl.dataset.colour} bowl`); return false; }
          bowl.firstChild.textContent = +bowl.firstChild.textContent + 1; it.remove(); c.good(); left--;
          status.textContent = left ? `${left} button${left === 1 ? '' : 's'} left` : '';
          if (!left) c.wait(() => c.win('All sorted!', 'Every button found its bowl', begin, '🔘'), 400);
          return true;
        };
        drag(it, drop);
        pile.append(it);
      });
      c.say('Put each button in its bowl');
    }
    begin();
  }});

  /* ---------- Aaradhana: bubble wrap ---------- */
  App.add({ who: 'aara', id: 'bubbles', title: 'Bubble Wrap', icon: '🫧', blurb: 'Pop them all', start(root, c) {
    let left;
    const status = c.el('div', 'status'), grid = c.el('div', 'grid bubbles');
    root.append(c.el('div', 'prompt', 'Pop every bubble'), status, grid, c.el('div', 'keyhelp', 'Tap, or slide your finger across to pop many'));
    function pop(b) {
      if (!b || !b.classList.contains('bubble') || b.classList.contains('popped')) return;
      b.classList.add('popped'); c.tone(300 + c.rand(500), 0.07); left--; status.textContent = `${left} to go`;
      if (!left) { c.say('Pop pop pop!'); c.wait(() => c.win('All popped!', 'What a lot of bubbles', begin, '🫧'), 400); }
    }
    c.on(grid, 'pointerdown', e => { grid.releasePointerCapture?.(e.pointerId); pop(document.elementFromPoint(e.clientX, e.clientY)); });
    c.on(grid, 'pointermove', e => { if (e.buttons || e.pointerType === 'touch') pop(document.elementFromPoint(e.clientX, e.clientY)); });
    function begin() {
      grid.innerHTML = ''; left = 30; status.textContent = `${left} to go`;
      for (let i = 0; i < 30; i++) { const b = c.el('div', 'bubble'); b.style.setProperty('--h', c.rand(360)); grid.append(b); }
    }
    begin();
  }});

  /* ---------- Aaradhana: pour the juice ---------- */
  App.add({ who: 'aara', id: 'pour', title: 'Pour the Juice', icon: '🧃', blurb: 'Hold, then let go', start(root, c) {
    const JUICES = ['#fb923c', '#ef4444', '#a3e635', '#a855f7', '#facc15'], ROUNDS = 5;
    let round = 0, target = 50, fill = 0, holding = false, busy = false;
    const stars = c.el('div', 'status'), prompt = c.el('div', 'prompt'), glass = c.el('div', 'glass'), liquid = c.el('div', 'liquid'), mark = c.el('div', 'mark'), btn = c.el('button', 'btn big', '🧃 Hold to pour');
    glass.append(liquid, mark); root.append(stars, prompt, glass, btn, c.el('div', 'keyhelp', '⌨️ Hold Space to pour'));
    function next() {
      target = 30 + c.rand(56); fill = 0; busy = false; holding = false;
      glass.dataset.target = target; mark.style.bottom = target + '%'; liquid.style.background = JUICES[round % JUICES.length];
      stars.textContent = '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round); prompt.textContent = 'Fill up to the line'; paint(); c.say('Fill up to the line');
    }
    const paint = () => { liquid.style.height = fill + '%'; glass.dataset.fill = fill.toFixed(1); };
    const start = () => { if (!busy) holding = true; };
    function stop() {
      if (!holding) return; holding = false;
      if (fill < target - 7) { prompt.textContent = 'A little more…'; return; }
      if (fill > target + 7) { wrong(c, glass, 'Too much. Try again'); fill = 0; paint(); prompt.textContent = 'Too much! Try again'; return; }
      busy = true; round++; c.good(); c.say('Perfect!'); stars.textContent = '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round); prompt.textContent = 'Perfect! 🎉';
      c.wait(() => { if (round >= ROUNDS) c.win('Thirsty work!', 'Every glass was just right', () => { round = 0; next(); }, '🧃'); else next(); }, 1000);
    }
    btn.onpointerdown = e => { e.preventDefault(); start(); }; btn.onpointerup = btn.onpointerleave = btn.onpointercancel = stop;
    c.on(window, 'keydown', e => { if (e.key === ' ' && !e.repeat && !document.getElementById('overlay')) { e.preventDefault(); start(); } });
    c.on(window, 'keyup', e => { if (e.key === ' ') stop(); });
    c.every(() => {
      if (!holding) return;
      fill += 0.9; if (fill % 4 < 1) c.tone(250 + fill * 4, 0.05);
      if (fill >= 100) { holding = false; fill = 0; wrong(c, glass, 'Oh no, it spilled'); prompt.textContent = 'Spilled! Try again'; }
      paint();
    }, 30);
    next();
  }});

  /* ---------- Aathvik: target practice ---------- */
  App.add({ who: 'aathvik', id: 'aim', title: 'Bullseye', icon: '🎯', blurb: '30 seconds, hit fast', start(root, c) {
    let hits, misses, left = 0, running = false;
    const status = c.el('div', 'status'), field = c.el('div', 'field aimfield'), go = c.el('button', 'btn on', 'Start');
    root.append(status, field, go);
    const show = () => { const acc = hits + misses ? Math.round(100 * hits / (hits + misses)) : 100; status.textContent = `⏱ ${left}s · 🎯 ${hits} · Accuracy ${acc}%${bestText(c.best())}`; };
    function spawn() {
      if (!running || field.querySelectorAll('.target').length >= 3) return;
      const t = c.el('button', 'target'); t.type = 'button'; t.setAttribute('aria-label', 'target');
      t.style.left = 10 + c.rand(80) + '%'; t.style.top = 14 + c.rand(72) + '%';
      t.onpointerdown = e => { e.stopPropagation(); if (!running) return; hits++; t.remove(); c.tone(600 + c.rand(300), 0.08); show(); };
      t.addEventListener('animationend', () => { if (t.isConnected) { t.remove(); misses++; show(); } });
      field.append(t);
    }
    c.on(field, 'pointerdown', e => { if (running && e.target === field) { misses++; c.tone(180, 0.06); show(); } });
    c.every(spawn, 600);
    c.every(() => {
      if (!running) return;
      left--; show();
      if (left > 0) return;
      running = false; field.innerHTML = ''; go.disabled = false;
      const rec = c.record(hits, false), acc = hits + misses ? Math.round(100 * hits / (hits + misses)) : 0;
      c.win(rec && hits ? 'New best!' : 'Time!', `${hits} hits · ${acc}% accuracy`, begin, rec && hits ? '🎉' : '🎯');
    }, 1000);
    function begin() { hits = 0; misses = 0; left = 30; running = true; go.disabled = true; field.innerHTML = ''; show(); }
    go.onclick = begin; hits = 0; misses = 0; show();
  }});

  /* ---------- Aathvik: tower stack ---------- */
  App.add({ who: 'aathvik', id: 'tower', title: 'Sky Tower', icon: '🏗️', blurb: 'Tap to drop', start(root, c) {
    const H = 8;   // block height in % of the field
    let blocks, cur, dir, over, speed;
    const status = c.el('div', 'status'), field = c.el('div', 'field towerfield'), world = c.el('div', 'world'), drop = c.el('button', 'btn on', '⬇️ Drop');
    field.append(world); root.append(status, field, drop, c.el('div', 'keyhelp', '⌨️ Space or tap to drop'));
    const hue = i => `hsl(${(i * 24) % 360} 75% 60%)`;
    const place = (el, b) => { el.style.left = b.x + '%'; el.style.width = b.w + '%'; el.style.bottom = b.level * H + '%'; };
    function newBlock() {
      const top = blocks[blocks.length - 1], el = c.el('div', 'tblock');
      cur = { x: 0, w: top.w, level: blocks.length, el }; el.style.background = hue(cur.level); el.style.height = H + '%'; place(el, cur); world.append(el);
      dir = 1; speed = Math.min(0.9, 0.45 + blocks.length * 0.025);
      world.style.transform = `translateY(${Math.max(0, blocks.length - 8) * H}%)`;
    }
    function show() { status.textContent = `Height ${blocks.length - 1}${bestText(c.best())}`; }
    function stack() {
      if (over) return;
      const top = blocks[blocks.length - 1];
      const overlap = Math.min(cur.x + cur.w, top.x + top.w) - Math.max(cur.x, top.x);
      if (overlap <= 0.5) {
        over = true; c.bad(); cur.el.classList.add('fall'); const score = blocks.length - 1; c.record(score, false);
        c.wait(() => c.win('Tower fell!', `${score} blocks high`, begin, '🏗️'), 700); return;
      }
      if (Math.abs(cur.x - top.x) < 1.6) { cur.x = top.x; cur.w = top.w; c.tone(880, 0.12); } else { const nx = Math.max(cur.x, top.x); cur.w = overlap; cur.x = nx; c.tone(440, 0.08); }
      place(cur.el, cur); blocks.push(cur); show(); newBlock();
    }
    c.every(() => {
      if (over || !cur) return;
      cur.x += dir * speed; if (cur.x <= 0) { cur.x = 0; dir = 1; } if (cur.x + cur.w >= 100) { cur.x = 100 - cur.w; dir = -1; }
      place(cur.el, cur); field.dataset.cur = cur.x.toFixed(2); field.dataset.top = blocks[blocks.length - 1].x.toFixed(2);
    }, 16);
    c.on(field, 'pointerdown', stack); drop.onclick = e => { if (e.detail === 0) return; };
    drop.onpointerdown = e => { e.preventDefault(); stack(); };
    c.on(window, 'keydown', e => { if (e.key === ' ' && !e.repeat && !document.getElementById('overlay')) { e.preventDefault(); stack(); } });
    function begin() {
      world.innerHTML = ''; over = false;
      const base = { x: 25, w: 50, level: 0, el: c.el('div', 'tblock') }; base.el.style.background = hue(0); base.el.style.height = H + '%'; place(base.el, base); world.append(base.el);
      blocks = [base]; show(); newBlock();
    }
    begin();
  }});

  /* ---------- Aathvik: beat tap ---------- */
  App.add({ who: 'aathvik', id: 'beat', title: 'Beat Tap', icon: '🥁', blurb: 'Hit the notes', start(root, c) {
    const KEYS = ['d', 'f', 'j', 'k'], COLS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'], FALL = 1600, ZONE = 82;
    let notes, t0, hit, total, combo, running = false, lastMsg = '';
    const status = c.el('div', 'status'), field = c.el('div', 'field beatfield'), go = c.el('button', 'btn on', 'Start'), msg = c.el('div', 'judge');
    const lanes = KEYS.map((k, i) => {
      const l = c.el('button', 'lane'); l.type = 'button'; l.dataset.lane = i; l.style.setProperty('--col', COLS[i]); l.append(c.el('span', 'key', k.toUpperCase()));
      l.onpointerdown = e => { e.preventDefault(); press(i); }; field.append(l); return l;
    });
    field.append(c.el('div', 'zone'), msg); root.append(status, field, go, c.el('div', 'keyhelp', '⌨️ D F J K · or tap the lanes'));
    const show = () => { status.textContent = running ? `Hits ${hit}/${total} · Combo ${combo}` : `Press Start${bestText(c.best())}`; };
    function press(i) {
      if (!running) return;
      const now = performance.now() - t0;
      const n = notes.filter(x => !x.done && x.lane === i && Math.abs(x.t - now) < 220).sort((a, b) => Math.abs(a.t - now) - Math.abs(b.t - now))[0];
      lanes[i].classList.add('hit'); setTimeout(() => lanes[i].classList.remove('hit'), 90);
      if (!n) { combo = 0; c.tone(160, 0.05); say('Miss'); return; }
      n.done = true; n.el.remove(); hit++; combo++; c.tone(300 + i * 130, 0.1); say(Math.abs(n.t - now) < 90 ? 'Perfect!' : 'Good'); show();
    }
    function say(t) { msg.textContent = t; msg.classList.remove('flash'); void msg.offsetWidth; msg.classList.add('flash'); }
    c.on(window, 'keydown', e => { const i = KEYS.indexOf(e.key.toLowerCase()); if (i >= 0 && !e.repeat && !e.ctrlKey && !e.metaKey && !document.getElementById('overlay')) press(i); });
    c.every(() => {
      if (!running) return;
      const now = performance.now() - t0;
      notes.forEach(n => {
        if (n.done) return;
        n.el.style.top = (ZONE - (n.t - now) / FALL * (ZONE + 10)) + '%';
        if (now - n.t > 220) { n.done = true; n.el.remove(); combo = 0; show(); }
      });
      if (now > notes[notes.length - 1].t + 600) {
        running = false; go.disabled = false; const pct = Math.round(100 * hit / total); c.record(pct, false); show();
        c.win(pct >= 85 ? 'Rock star!' : pct >= 50 ? 'Nice beat!' : 'Keep practising', `${hit} of ${total} notes · ${pct}%`, begin, pct >= 85 ? '🎉' : '🥁');
      }
    }, 16);
    function begin() {
      field.querySelectorAll('.note').forEach(n => n.remove());
      let t = 1800; notes = [];
      for (let i = 0; i < 28; i++) {
        t += c.pick([420, 420, 420, 630, 840]); const lane = c.rand(4), el = c.el('div', 'note'); el.style.background = COLS[lane]; el.dataset.lane = lane;
        lanes[lane].before(el); el.style.left = lane * 25 + 1 + '%'; field.append(el); notes.push({ t, lane, el, done: false });
      }
      hit = 0; total = notes.length; combo = 0; t0 = performance.now(); running = true; go.disabled = true; show(); say('Get ready…');
    }
    go.onclick = begin; show();
  }});

  /* ---------- Aathvik: fruit slicer ---------- */
  App.add({ who: 'aathvik', id: 'slicer', title: 'Fruit Slicer', icon: '🍉', blurb: 'Swipe, avoid bombs', start(root, c) {
    const FRUIT = ['🍉', '🍊', '🍎', '🍍', '🍑', '🍋'];
    let items, score, lives, left, running = false, last = null;
    const status = c.el('div', 'status'), field = c.el('div', 'field slicefield'), go = c.el('button', 'btn on', 'Start');
    root.append(status, field, go);
    const show = () => { status.textContent = `⏱ ${left}s · 🍉 ${score} · ${'❤️'.repeat(lives)}${bestText(c.best())}`; };
    function launch() {
      if (!running) return;
      const bomb = Math.random() < 0.16, el = c.el('span', 'sprite ' + (bomb ? 'bomb' : 'fruit'), bomb ? '💣' : c.pick(FRUIT));
      const it = { el, bomb, x: 15 + c.rand(70), y: 108, vx: (c.rand(70) - 35) / 100, vy: -(1.35 + Math.random() * 0.3) };
      field.append(el); items.push(it);
    }
    function cut(a, b) {
      const r = field.getBoundingClientRect(), rad = Math.max(30, r.width * 0.06);
      items.forEach(it => {
        if (it.cut) return;
        const px = r.left + it.x / 100 * r.width, py = r.top + it.y / 100 * r.height;
        const dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy || 1;
        const t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / len, 0, 1);
        if (Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy)) > rad) return;
        it.cut = true; it.el.textContent = it.bomb ? '💥' : '✨'; it.vy = -0.3; it.vx = 0;
        if (it.bomb) { lives--; c.bad(); } else { score++; c.tone(500 + c.rand(300), 0.08); }
        show();
        if (!lives) stop();
      });
    }
    const pt = e => [e.clientX, e.clientY];
    c.on(field, 'pointerdown', e => { last = pt(e); });
    c.on(field, 'pointermove', e => {
      if (!running || !(e.buttons || e.pointerType === 'touch')) { last = null; return; }
      const p = pt(e); if (last) cut(last, p);
      const r = field.getBoundingClientRect(), tr = c.el('span', 'swish'); tr.style.left = (p[0] - r.left) + 'px'; tr.style.top = (p[1] - r.top) + 'px'; field.append(tr); setTimeout(() => tr.remove(), 260);
      last = p;
    });
    c.on(window, 'pointerup', () => { last = null; });
    c.every(() => {
      if (!running && !items.length) return;
      items = items.filter(it => {
        it.x += it.vx; it.vy += 0.021; it.y += it.vy; it.el.style.left = it.x + '%'; it.el.style.top = it.y + '%';
        if (it.y > 110 && it.vy > 0) { it.el.remove(); return false; }
        return true;
      });
    }, 16);
    c.every(launch, 650);
    c.every(() => { if (!running) return; left--; show(); if (left <= 0) stop(); }, 1000);
    function stop() {
      if (!running) return; running = false; go.disabled = false; const rec = c.record(score, false);
      c.win(rec && score ? 'New best!' : 'Round over', `${score} fruit sliced`, begin, rec && score ? '🎉' : '🍉');
    }
    function begin() { items.forEach(i => i.el.remove()); items = []; score = 0; lives = 3; left = 45; running = true; go.disabled = true; show(); }
    items = []; score = 0; lives = 3; left = 45; show(); status.textContent = 'Press Start · swipe through the fruit, not the bombs';
    go.onclick = begin;
  }});
})();
