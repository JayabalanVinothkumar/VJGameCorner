/* Games for a 5-year-old: big targets, spoken instructions, no reading needed, no losing. Every game climbs level by level. */
(() => {
  const who = 'aara', { clamp } = App, chars = s => [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s)].map(x => x.segment);

  App.add({ who, id: 'coloring', title: 'Colouring Studio', icon: '🎨', blurb: 'Paint pictures', href: 'coloring.html' });

  /* ---------- Memory Match ---------- */
  const SETS = {
    animals: chars('🐶🐱🐰🐼🦁🐸🐵🐷🐯🐨🦊🐮🐻🐔🦄🐙'), fruit: chars('🍎🍌🍓🍇🍊🍉🍍🥝🍒🍑🥭🍐🫐🍋🥥'), wheels: chars('🚗🚌🚑🚒🚜🚲🚂🚁🚀⛵🛵🚚✈️🚓🛴'),
    sea: chars('🐠🐙🦀🐬🐳🐢🦈🐡🦞🐚🦑🪼🦭🐧🌊'), food: chars('🍕🍔🍟🌮🍩🍪🧁🍦🥨🍿🥐🧀🍜🥞🍉'), faces: chars('😀😂😍😎😴😱🤔🤗😭😡🥶🤩😇🤪😜'),
    letters: [...'ABDEGHMNQRTFJ'].map(l => [l, l.toLowerCase()]), count: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [String(n), '●'.repeat(n)]),
    friends: [['🐝', '🍯'], ['🐶', '🦴'], ['🐰', '🥕'], ['🐵', '🍌'], ['🔑', '🔒'], ['🌧️', '☂️'], ['👟', '🧦'], ['🪥', '🦷'], ['🐭', '🧀'], ['✏️', '📒'], ['🐔', '🥚'], ['👶', '🍼']]
  };
  SETS.mix = Object.values(SETS).slice(0, 6).flatMap(s => s.slice(0, 7));
  /* pairs, pictures, goal shown at the start */
  const MEM = [[2, 'animals', '2 animal pairs'], [3, 'fruit', '3 fruit pairs'], [4, 'wheels', 'things that move'], [6, 'sea', '6 pairs in the sea'], [6, 'animals', '6 animal pairs'], [6, 'letters', 'big and small letters'],
    [8, 'food', '8 yummy pairs'], [6, 'count', 'number and dots'], [6, 'friends', 'who goes together?'], [8, 'faces', 'look closely!'], [10, 'animals', '10 animal pairs'], [10, 'letters', '10 letter pairs'],
    [10, 'friends', '10 best friends'], [10, 'count', 'count to 10'], [12, 'wheels', '12 fast pairs'], [12, 'faces', '12 funny faces'], [15, 'mix', '15 pairs'], [15, 'mix', 'the cards move!']];
  App.add({ who, id: 'memory', title: 'Memory Match', icon: '🃏', blurb: 'Find the pairs', levels: MEM.length, goal: i => MEM[i][2], start(root, c) {
    const [pairs, name] = MEM[c.level], wander = c.level === MEM.length - 1, cols = { 2: 2, 3: 3, 4: 4, 6: 4, 8: 4, 10: 5, 12: 6, 15: 6 }[pairs];
    const status = c.el('div', 'status'), grid = c.el('div', 'grid mem'); grid.style.setProperty('--n', cols);
    root.append(c.el('div', 'prompt', 'Find the pairs'), status, grid);
    let open = [], found = 0, turns = 0;
    const paint = () => { status.textContent = '💖'.repeat(found) + '🤍'.repeat(pairs - found); };
    const chosen = c.shuffle(SETS[name]).slice(0, pairs).flatMap((x, k) => (Array.isArray(x) ? x : [x, x]).map(f => [f, k]));
    c.shuffle(chosen).forEach(([face, k]) => {
      const b = c.el('button', 'cell', '❓'); b.type = 'button'; b.dataset.face = k; b.setAttribute('aria-label', 'card');
      b.onclick = () => {
        if (open.length === 2 || b.classList.contains('up')) return;
        b.classList.add('up'); b.textContent = face; if (face[0] === '●') b.classList.add('dots'); open.push(b); c.tone(500, 0.08);
        if (open.length < 2) return;
        turns++;
        const [p, q] = open;
        if (p.dataset.face === q.dataset.face) {
          open = []; found++; c.good(); paint(); [p, q].forEach(x => x.classList.add('hop'));
          if (found === pairs) c.wait(() => c.passed(turns <= pairs * 1.7 ? 3 : turns <= pairs * 2.6 ? 2 : 1, 'All found!', `${turns} turns`), 600);
        } else c.wait(() => {
          [p, q].forEach(x => { x.classList.remove('up', 'dots'); x.textContent = '❓'; }); open = [];
          if (wander) { const down = [...grid.children].filter(x => !x.classList.contains('up')), [a, d] = c.shuffle(down); if (d) { const m = c.el('i'); a.replaceWith(m); d.replaceWith(a); m.replaceWith(d); [a, d].forEach(x => { x.classList.remove('hop'); void x.offsetWidth; x.classList.add('hop'); }); } }
        }, 1000);
      };
      grid.append(b);
    });
    paint(); c.say('Find the pairs');
  }});

  /* ---------- Trace It ---------- */
  const TRACE = [['147', 'easy numbers'], ['023', 'round numbers'], ['5689', 'curly numbers'], ['LITHF', 'straight letters'], ['EOCQG', 'round letters'], ['UJDPB', 'bendy letters'], ['RKAVW', 'zigzag letters'], ['MNXYZS', 'tricky letters'],
    ['ltiju', 'small letters'], ['ocaed', 'small round letters'], ['nmhrb', 'small hills'], ['vwxyzk', 'small zigzags'], ['pqgfs', 'letters with tails'],
    [['CAT', '🐱'], 'your first word'], [['SUN', '☀️'], 'a sunny word'], [['FISH', '🐟'], '4 letters'], [['MOON', '🌙'], '4 letters'], [['AMMA', '👩'], 'amma'], [['APPA', '👨'], 'appa'], [['AATHVIK', '👦'], 'your brother'], [['AARADHANA', '👧'], 'your own name!']];
  const NAMES = { AMMA: ['ta', 'அம்மா'], APPA: ['ta', 'அப்பா'], AATHVIK: ['ta', 'ஆத்விக்'], AARADHANA: ['ta', 'ஆராதனா'] };
  App.add({ who, id: 'trace', title: 'Trace It', icon: '✏️', blurb: 'Letters, numbers, words', levels: TRACE.length, goal: i => TRACE[i][1], start(root, c) {
    const [what] = TRACE[c.level], word = Array.isArray(what), items = [...(word ? what[0] : what)], INK = ['#db2777', '#7c3aed', '#2563eb', '#059669', '#ea580c'];
    const SIZE = 400, STEP = 8, D = App.dpr, reach = c.step(24, 17), brush = c.step(34, 26);
    let index = 0, targets, mask, drawing = false, last = null, done = false, out = 0, all = 0, messy = 0;
    const prompt = c.el('div', 'prompt spell'), status = c.el('div', 'status', 'Draw over the grey shape'), canvas = c.el('canvas', 'board'); canvas.width = canvas.height = SIZE * D;
    const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.scale(D, D);
    const row = c.el('div', 'row'), clear = c.el('button', 'btn', '🧽 Again'), hear = c.el('button', 'btn', '🔊');
    row.append(clear, hear); root.append(prompt, status, canvas, row);
    const speak = () => c.say(`Trace ${items[index]}`);
    function draw() {
      const ch = items[index];
      prompt.innerHTML = items.map((x, i) => `<span class="${i < index ? 'done' : i === index ? 'now' : ''}">${x}</span>`).join('') + (word ? ` ${what[1]}` : '');
      done = false; out = all = 0; ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.font = '700 320px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e2e8f0'; ctx.fillText(ch, SIZE / 2, SIZE / 2 + ('gjpqy'.includes(ch) ? -30 : 12));
      const px = ctx.getImageData(0, 0, SIZE * D, SIZE * D).data, at = (x, y) => px[((Math.round(y) * D) * SIZE * D + Math.round(x) * D) * 4 + 3];
      mask = (x, y) => x > 0 && y > 0 && x < SIZE && y < SIZE && at(x, y) > 40;
      targets = [];
      for (let y = 0; y < SIZE; y += STEP) for (let x = 0; x < SIZE; x += STEP) if (at(x, y) > 200) targets.push({ x, y, hit: false });
      canvas.dataset.pts = JSON.stringify(targets.map(t => [t.x, t.y])); speak();
    }
    const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * SIZE / r.width, (e.clientY - r.top) * SIZE / r.height]; };
    function stroke(p) {
      ctx.strokeStyle = INK[index % INK.length]; ctx.lineWidth = brush; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke();
      const n = Math.max(1, Math.ceil(Math.hypot(p[0] - last[0], p[1] - last[1]) / STEP));
      for (let i = 0; i <= n; i++) {
        const x = last[0] + (p[0] - last[0]) * i / n, y = last[1] + (p[1] - last[1]) * i / n; all++;
        if (!mask(x, y) && !mask(x + 12, y) && !mask(x - 12, y) && !mask(x, y + 12) && !mask(x, y - 12)) out++;
        targets.forEach(t => { if (!t.hit && Math.abs(t.x - x) < reach && Math.abs(t.y - y) < reach) t.hit = true; });
      }
      last = p;
      if (done || targets.filter(t => t.hit).length <= targets.length * .85) return;
      done = true; drawing = false; messy += out / all; c.good(); index++;
      if (index < items.length) { c.say('Beautiful!'); c.wait(draw, 900); return; }
      c.say(!word ? 'Beautiful!' : NAMES[what[0]] ? [NAMES[what[0]]] : what[0].toLowerCase());
      messy /= items.length; c.wait(() => c.passed(messy < .12 ? 3 : messy < .3 ? 2 : 1, word ? `${what[0]} ${what[1]}` : 'Beautiful!', messy < .12 ? 'So neat!' : 'Lovely writing'), 1100);
    }
    c.on(canvas, 'pointerdown', e => { if (done) return; drawing = true; last = pos(e); stroke(last); });
    c.on(canvas, 'pointermove', e => { if (drawing) stroke(pos(e)); });
    c.on(window, 'pointerup', () => { drawing = false; }); c.on(window, 'pointercancel', () => { drawing = false; });
    clear.onclick = () => { if (!done) draw(); }; hear.onclick = speak;
    draw();
  }});

  /* ---------- Bunny Maze: bigger every level, later with a key and in the dark ---------- */
  const MAZES = [['🐰', '🥕', '#fdf2f8', '#db2777'], ['🐝', '🌻', '#fefce8', '#ca8a04'], ['🐭', '🧀', '#fff7ed', '#c2410c'], ['🐟', '🪸', '#e0f2fe', '#0369a1'], ['🚀', '🪐', '#1e1b4b', '#a5b4fc'],
    ['🐧', '🐟', '#f0f9ff', '#0284c7'], ['🦖', '🍖', '#ecfccb', '#4d7c0f'], ['🚗', '🏠', '#f1f5f9', '#475569'], ['🧜‍♀️', '🐚', '#cffafe', '#0e7490'], ['🐶', '🦴', '#fef3c7', '#92400e']];
  App.add({ who, id: 'maze', title: 'Bunny Maze', icon: '🌀', blurb: 'Find the way', levels: 20,
    goal: i => (i >= 13 ? 'a dark maze' : i >= 6 ? 'find the key first' : 'find the way') + ` ${MAZES[i % 10][0]} → ${MAZES[i % 10][1]}`, start(root, c) {
    const N = [5, 5, 6, 6, 7, 7, 7, 8, 8, 9, 9, 10, 10, 8, 9, 10, 11, 12, 13, 14][c.level], [hero, goal, floor, wall] = MAZES[c.level % 10], locked = c.level >= 6, dark = c.level >= 13, SIZE = 480, S = SIZE / N;
    const STEP = { up: [-1, 0, 0], right: [0, 1, 1], down: [1, 0, 2], left: [0, -1, 3] }, side = ['up', 'right', 'down', 'left'];
    const status = c.el('div', 'status'), board = c.el('canvas', 'board maze2'), pad = c.el('div', 'dpad'), ctx = board.getContext('2d'), END = N * N - 1;
    board.width = board.height = SIZE * App.dpr; ctx.scale(App.dpr, App.dpr); const side2 = c.el('div', 'mazeside'), wrap = c.el('div', 'split'); side2.append(c.el('div', 'prompt', locked ? 'Find the key first' : 'Find the way'), status, pad); wrap.append(board, side2); root.append(wrap);
    const walls = Array.from({ length: N * N }, () => [1, 1, 1, 1]);
    let pos = 0, got = 0, key = -1, stars, trail = [0], over = false;
    const near = i => side.map((d, s) => [d, s, i + STEP[d][0] * N + STEP[d][1]]).filter(([d, , j]) => { const r = Math.floor(i / N) + STEP[d][0], x = i % N + STEP[d][1]; return r >= 0 && r < N && x >= 0 && x < N; });
    { /* carve from the start: every square can be reached */
      const seen = new Set([0]), stack = [0];
      while (stack.length) { const i = stack[stack.length - 1], next = i === END ? [] : near(i).filter(([, , j]) => !seen.has(j));   // nothing may lie behind the goal
        if (!next.length) { stack.pop(); continue; }
        const [, s, j] = c.pick(next); walls[i][s] = 0; walls[j][(s + 2) % 4] = 0; seen.add(j); stack.push(j); }
      for (let k = 0; k < N / 2; k++) { const i = c.rand(N * N), n = c.pick(near(i)); walls[i][n[1]] = 0; walls[n[2]][(n[1] + 2) % 4] = 0; }   // a few extra ways
    }
    const way = (from, to) => { const prev = new Map([[from, -1]]), q = [from]; while (q.length) { const i = q.shift(); if (i === to) break; if (i !== END) near(i).forEach(([, s, j]) => { if (!walls[i][s] && !prev.has(j)) { prev.set(j, i); q.push(j); } }); } const p = []; for (let i = to; i !== from; i = prev.get(i)) p.unshift(i); return p; };
    const spots = c.shuffle([...Array(N * N).keys()].filter(i => i && i !== END)); stars = new Set(spots.slice(0, 3)); if (locked) key = spots[3];
    board.dataset.way = JSON.stringify([...(locked ? way(0, key).concat(way(key, END)) : way(0, END))]);
    const at = i => [(i % N + .5) * S, (Math.floor(i / N) + .5) * S];
    function draw() {
      ctx.fillStyle = floor; ctx.fillRect(0, 0, SIZE, SIZE); ctx.lineCap = ctx.lineJoin = 'round';
      ctx.strokeStyle = wall + '33'; ctx.lineWidth = S * .3; ctx.beginPath(); trail.forEach((i, k) => k ? ctx.lineTo(...at(i)) : ctx.moveTo(...at(i))); ctx.stroke();
      ctx.strokeStyle = wall; ctx.lineWidth = Math.max(4, S * .1); ctx.beginPath();
      walls.forEach((w, i) => { const x = i % N * S, y = Math.floor(i / N) * S; if (w[0]) { ctx.moveTo(x, y); ctx.lineTo(x + S, y); } if (w[3]) { ctx.moveTo(x, y); ctx.lineTo(x, y + S); } if (w[1] && i % N === N - 1) { ctx.moveTo(x + S, y); ctx.lineTo(x + S, y + S); } if (w[2] && i >= N * N - N) { ctx.moveTo(x, y + S); ctx.lineTo(x + S, y + S); } });
      ctx.stroke(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
      const put = (t, i, k = .62) => { ctx.font = `${S * k}px sans-serif`; ctx.fillText(t, at(i)[0], at(i)[1] + S * .04); };
      stars.forEach(i => put('⭐', i, .46)); if (key >= 0) put('🔑', key, .5);
      put(goal, END); if (key >= 0) put('🔒', END, .4);
      if (dark) { const g = ctx.createRadialGradient(...at(pos), S * 1.2, ...at(pos), S * 2.6); g.addColorStop(0, 'rgba(15,12,40,0)'); g.addColorStop(1, 'rgba(15,12,40,.96)'); ctx.fillStyle = g; ctx.fillRect(0, 0, SIZE, SIZE); ctx.globalAlpha = .55; put(goal, END); ctx.globalAlpha = 1; }
      put(hero, pos, .7); status.textContent = '⭐'.repeat(got) + '☆'.repeat(3 - got) + (locked ? (key < 0 ? ' 🔑' : ' 🔒') : ''); board.dataset.pos = pos;
    }
    function move(dir) {
      const s = side.indexOf(dir); if (over) return false;
      if (walls[pos][s]) { c.tone(160, .08); return false; }
      const to = pos + STEP[dir][0] * N + STEP[dir][1];
      if (to === END && key >= 0) { c.bad(); c.say('Find the key first'); return false; }
      pos = to; trail.push(pos); if (trail.length > 400) trail.shift(); c.tone(520, .05);
      if (stars.delete(pos)) { got++; c.good(); } if (pos === key) { key = -1; c.good(); }
      draw();
      if (pos === END) { over = true; c.say('You did it!'); c.wait(() => c.passed(Math.max(1, got), 'You found it!', `${got} of 3 stars picked up`), 600); }
      return true;
    }
    side.forEach(d => { const b = c.el('button', 'btn ' + d, { up: '⬆️', left: '⬅️', down: '⬇️', right: '➡️' }[d]); b.type = 'button'; b.setAttribute('aria-label', d); let t = 0; const stop = () => clearInterval(t);
      b.onpointerdown = () => { stop(); move(d); t = setInterval(() => c.alive() && !over ? move(d) || stop() : stop(), 190); }; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.onclick = e => { if (e.detail === 0) move(d); }; c.leave(stop); pad.append(b); });
    App.keys(c, { ArrowUp: () => move('up'), ArrowDown: () => move('down'), ArrowLeft: () => move('left'), ArrowRight: () => move('right') });
    /* the hero follows a finger along the path */
    const follow = e => {
      if (over || !(e.buttons || e.pointerType === 'touch')) return;
      const r = board.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); if (x < 0 || y < 0 || x >= N || y >= N) return;
      const p = way(pos, y * N + x); if (!p.length || p.length > 4) return;
      for (const to of p) if (!move(side.find(d => pos + STEP[d][0] * N + STEP[d][1] === to && !walls[pos][side.indexOf(d)]))) break;
    };
    c.on(board, 'pointerdown', follow); c.on(board, 'pointermove', follow);
    draw(); c.say(locked ? 'Find the key first' : 'Find the way');
  }});

  /* ---------- Join the Dots: 30 pictures; numbers, bigger numbers, counting by twos, letters, countdown ---------- */
  const AN = n => n === 'moon' ? 'It is the moon!' : `It is ${/^([aeio]|um)/.test(n) ? 'an' : 'a'} ${n}!`;
  const order = i => i < 10 ? ['1, 2, 3…', k => k + 1] : i < 14 ? ['start at 11', k => k + 11] : i < 19 ? ['count by twos', k => 2 * k + 2] : i < 24 ? ['A, B, C…', k => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[k]] : i < 28 ? ['count down!', (k, n) => n - k] : ['big numbers', k => k + 31];
  App.add({ who, id: 'dots', title: 'Join the Dots', icon: '✨', blurb: '30 secret pictures', levels: DOTS.length, goal: i => `${DOTS[i][2].length} dots, ${order(i)[0]}`, start(root, c) {
    const [name, file, pts] = DOTS[c.level], label = order(c.level)[1], SIZE = 400, n = pts.length, R = n > 22 ? 12 : 14;
    let next = 0, wrong = 0, glow = c.level < 6, idle = 0, fade = 0, pulse = 0;
    const prompt = c.el('div', 'prompt', `Tap the dots in order: ${label(0, n)}, ${label(1, n)}, ${label(2, n)}…`), canvas = c.el('canvas', 'board'), ctx = canvas.getContext('2d'), pic = new Image();
    canvas.width = canvas.height = SIZE * App.dpr; ctx.scale(App.dpr, App.dpr); canvas.dataset.pts = JSON.stringify(pts.map(p => p.map(v => v / 4))); pic.src = `art/${file}.webp`; root.append(prompt, canvas);
    function draw() {
      ctx.clearRect(0, 0, SIZE, SIZE); ctx.lineWidth = 6; ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = '#db2777';
      if (fade && pic.complete && pic.naturalWidth) { ctx.globalAlpha = fade; ctx.drawImage(pic, 0, 0, SIZE, SIZE); ctx.globalAlpha = 1 - fade * .85; }
      ctx.beginPath(); pts.slice(0, next).forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); if (next === n) ctx.closePath(); ctx.stroke();
      if (fade) { ctx.globalAlpha = 1; return; }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      pts.forEach(([x, y], i) => {
        if (i === next && (glow || idle > 5)) { ctx.fillStyle = 'rgba(250,204,21,.55)'; ctx.beginPath(); ctx.arc(x, y, R + 7 + 4 * Math.sin(pulse / 3), 0, 7); ctx.fill(); }
        ctx.fillStyle = i < next ? '#db2777' : '#7c3aed'; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
        const t = String(label(i, n)); ctx.fillStyle = '#fff'; ctx.font = `700 ${R * (t.length > 1 ? 1.05 : 1.25)}px Fredoka, sans-serif`; ctx.fillText(t, x, y + 1);
      });
    }
    function hit(e, tap) {
      if (next >= n) return;
      const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) * SIZE / r.width, y = (e.clientY - r.top) * SIZE / r.height, d = p => Math.hypot(p[0] - x, p[1] - y);
      if (d(pts[next]) > (tap ? 28 : 18)) { if (tap && pts.some((p, i) => i > next && d(p) < 16)) { wrong++; c.bad(); idle = 9; draw(); } return; }
      next++; idle = 0; c.tone(400 + next * 30, .1); c.say(String(label(next - 1, n))); draw();
      if (next < n) return;
      prompt.textContent = AN(name); c.wait(() => c.say(AN(name)), 500);
      c.every(() => { if (fade < 1) { fade = Math.min(1, fade + .05); draw(); } }, 40);
      c.wait(() => c.passed(c.starsFor(wrong, 3), AN(name), `You joined ${n} dots`), 2600);
    }
    c.on(canvas, 'pointerdown', e => hit(e, true)); c.on(canvas, 'pointermove', e => { if (e.buttons || e.pointerType === 'touch') hit(e, false); });
    c.every(() => { if (next < n && !document.getElementById('overlay')) { pulse++; idle += .12; if (glow || idle > 5) draw(); } }, 120);
    draw(); c.say(['Tap the dots, start with', String(label(0, n))]);
  }});

  /* ---------- Music Keys: traditional tunes. Note + length in half beats ---------- */
  const TUNES = [['Hot Cross Buns', 'E2 D2 C4 E2 D2 C4 C1 C1 C1 C1 D1 D1 D1 D1 E2 D2 C4'],
    ['Mary Had a Little Lamb', 'E2 D2 C2 D2 E2 E2 E4 D2 D2 D4 E2 G2 G4 E2 D2 C2 D2 E2 E2 E2 E2 D2 D2 E2 D2 C6'],
    ['Alle meine Entchen', 'C2 D2 E2 F2 G4 G4 A2 A2 A2 A2 G6 A2 A2 A2 A2 G6 F2 F2 F2 F2 E4 E4 D2 D2 D2 D2 C6'],
    ['Twinkle Twinkle', 'C2 C2 G2 G2 A2 A2 G4 F2 F2 E2 E2 D2 D2 C4 G2 G2 F2 F2 E2 E2 D4 G2 G2 F2 F2 E2 E2 D4 C2 C2 G2 G2 A2 A2 G4 F2 F2 E2 E2 D2 D2 C4'],
    ['London Bridge', 'G3 A1 G2 F2 E2 F2 G4 D2 E2 F4 E2 F2 G4 G3 A1 G2 F2 E2 F2 G4 D4 G4 E2 C6'],
    ['Old MacDonald', 'F2 F2 F2 C2 D2 D2 C4 A2 A2 G2 G2 F6 C2 F2 F2 F2 C2 D2 D2 C4 A2 A2 G2 G2 F6'],
    ['Row, Row, Row Your Boat', 'C3 C3 C2 D1 E3 E2 D1 E2 F1 G6 c1 c1 c1 G1 G1 G1 E1 E1 E1 C1 C1 C1 G2 F1 E2 D1 C6'],
    ['Frère Jacques', 'C2 D2 E2 C2 C2 D2 E2 C2 E2 F2 G4 E2 F2 G4 G1 A1 G1 F1 E2 C2 G1 A1 G1 F1 E2 C2 C2 G2 C4 C2 G2 C4'],
    ['Hänschen klein', 'G2 E2 E4 F2 D2 D4 C2 D2 E2 F2 G2 G2 G4 G2 E2 E4 F2 D2 D4 C2 E2 G2 G2 C6 D2 D2 D2 D2 D2 E2 F4 E2 E2 E2 E2 E2 F2 G4 G2 E2 E4 F2 D2 D4 C2 E2 G2 G2 C6'],
    ['Ode to Joy', 'E2 E2 F2 G2 G2 F2 E2 D2 C2 C2 D2 E2 E3 D1 D4 E2 E2 F2 G2 G2 F2 E2 D2 C2 C2 D2 E2 D3 C1 C4'],
    ['When the Saints', 'C2 E2 F2 G8 C2 E2 F2 G8 C2 E2 F2 G4 E4 C4 E4 D8 E2 E2 D2 C6 C2 E4 G4 G2 F6 E2 F2 G4 E4 C4 D4 C8'],
    ['Jingle Bells', 'E2 E2 E4 E2 E2 E4 E2 G2 C3 D1 E8 F2 F2 F3 F1 F2 E2 E2 E1 E1 E2 D2 D2 E2 D4 G4 E2 E2 E4 E2 E2 E4 E2 G2 C3 D1 E8 F2 F2 F3 F1 F2 E2 E2 E1 E1 G2 G2 F2 D2 C8']];
  App.TUNES = TUNES;   // Aathvik's Beat Tap plays them too
  App.add({ who, id: 'music', title: 'Music Keys', icon: '🎹', blurb: '12 songs to play', levels: TUNES.length, goal: i => TUNES[i][0], start(root, c) {
    const NOTES = [['C', 262, '#ef4444'], ['D', 294, '#f97316'], ['E', 330, '#eab308'], ['F', 349, '#22c55e'], ['G', 392, '#06b6d4'], ['A', 440, '#3b82f6'], ['B', 494, '#8b5cf6'], ['c', 523, '#ec4899']];
    const [title, text] = TUNES[c.level], song = text.split(' ').map(t => [NOTES.findIndex(n => n[0] === t[0]), +t.slice(1)]), alone = c.level >= 7;   // later songs: the key only lights up when help is needed
    let at = 0, wrong = 0, idle = 0, free = false, playing = 0;
    const prompt = c.el('div', 'prompt', '🎵 ' + title), bar = c.el('div', 'tunebar'), keys = c.el('div', 'piano'), row = c.el('div', 'row'), listen = c.el('button', 'btn on', '👂 Listen'), jam = c.el('button', 'btn', '🎹 Free play');
    row.append(listen, jam); root.append(prompt, bar, keys, row);
    const buttons = NOTES.map(([name, freq, colour], i) => {
      const b = c.el('button', 'pkey', name.toUpperCase()); b.type = 'button'; b.style.background = colour; b.style.height = 230 - i * 13 + 'px';
      b.onpointerdown = () => tap(i); b.onclick = e => { if (e.detail === 0) tap(i); }; keys.append(b); return b;
    });
    keys.dataset.song = song.map(s => s[0]).join();
    function tap(i) {
      playing = 0; c.tone(NOTES[i][1], .6); buttons[i].classList.remove('hit'); void buttons[i].offsetWidth; buttons[i].classList.add('hit');
      if (free || at >= song.length) return;
      if (i !== song[at][0]) { wrong++; idle = 9; return paint(); }
      at++; idle = 0; paint();
      if (at === song.length) c.wait(() => c.passed(c.starsFor(wrong, 6), 'Beautiful music!', title), 900);
    }
    function paint() {
      bar.innerHTML = ''; if (free) { bar.append(c.el('small', '', 'Play anything you like')); buttons.forEach(b => b.classList.remove('next')); return; }
      const from = Math.max(0, at - 2); song.slice(from, from + 10).forEach(([k, len], j) => { const s = c.el('span', from + j < at ? 'done' : from + j === at ? 'now' : '', NOTES[k][0].toUpperCase()); s.style.background = NOTES[k][2]; s.style.width = 26 + len * 7 + 'px'; bar.append(s); });
      buttons.forEach((b, i) => b.classList.toggle('next', at < song.length && i === song[at][0] && (!alone || idle > 4)));
    }
    listen.onclick = () => { const mine = playing = Date.now(); let t = 100; song.slice(0, 32).forEach(([k, len]) => { c.wait(() => { if (playing !== mine) return; c.tone(NOTES[k][1], .12 * len + .2); buttons[k].classList.remove('hit'); void buttons[k].offsetWidth; buttons[k].classList.add('hit'); }, t); t += len * 190; }); };
    jam.onclick = () => { free = !free; jam.classList.toggle('on', free); at = 0; paint(); };
    App.keys(c, App.digits(8, tap));
    c.every(() => { if (!free && at < song.length) { idle++; if (alone) paint(); } }, 1000);
    paint();
  }});

  App.voiced.push(() => ({
    en: ['Find the pairs', 'Beautiful!', 'Find the way', 'Find the key first', 'You did it!', ['Tap the dots, start with', 'Tap the dots. Start with'], ['cat', 'A cat.'], ['sun', 'The sun.'], ['fish', 'A fish.'], ['moon', 'The moon.'], ...DOTS.map(d => AN(d[0])),
      ...Array.from({ length: 101 }, (_, i) => String(i)),
      ...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => [l, `letter${l.toLowerCase()}.`]),
      ...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => [`Trace ${l}`, `Trace the letter ${l === 'Z' ? 'Zed' : l}.`]), ...[...'0123456789'].map(n => [`Trace ${n}`, `Trace the number ${n}.`])],
    ta: ['அம்மா', 'அப்பா', 'ஆத்விக்', 'ஆராதனா']
  }));
})();
