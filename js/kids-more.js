/* More offline games for Aathvik: Brick Breaker, Code Breaker, Tell the Time, Number Patterns. */
(() => {
  const who = 'aathvik', { keys, near, clamp, shake } = App;

  /* ---------- Brick Breaker: 1–3 hits needed, # cannot be broken, letters drop a power-up ---------- */
  const WALLS = [['........', '.111111.', '.111111.', '.11W111.'], ['11111111', '1W1111L1', '11111111'], ['1.1.1.1.', '.1.1.1.1', '1.W.1.B.', '.1.1.1.1'], ['11111111', '12222221', '1W1BB1W1', '11111111'], ['...11...', '..1221..', '.12WB21.', '..1221..', '...11...'],
    ['#.1111.#', '11222211', '11WB2L11', '#.1111.#'], ['22.22.22', '11.11.11', 'W1.B1.S1', '22.22.22', '11.11.11'], ['11111111', '1######1', '1W1BL1S1', '22222222'], ['3.3.3.3.', '.2.2.2.2', '1W1B1W1.', '.2.2.2.2'], ['..2112..', '.211112.', '2#1WB1#2', '.211112.', '..2112..', '...33...'],
    ['1#1#1#1#', '22222222', 'W1B1L1S1', '#1#1#1#1', '22222222'], ['33333333', '2......2', '2.1WB1.2', '2.1LS1.2', '2......2', '22222222'], ['1.2.3.2.', '.2.3.2.1', '2.3#W.1.', '.3#B.1.2', '3#S.1.2.', '#L.1.2.3'], ['23333332', '32WBLS23', '2#2222#2', '32222223', '22#22#22']];
  App.add({ who, id: 'breakout', title: 'Brick Breaker', icon: '🧱', blurb: '14 walls, power-ups', levels: WALLS.length, goal: i => ['first wall', 'three rows', 'chessboard', 'hard core', 'diamond', 'steel corners', 'towers', 'steel wall', 'triple bricks', 'the shield', 'steel teeth', 'the fortress', 'the stairs', 'the vault'][i], start(root, c) {
    const W = 380, H = 460, COLS = 8, BW = 45, BH = 19, R = 7, GIFT = { W: '↔️', B: '⚽', L: '❤️', S: '🐢' }, COL = ['#22c55e', '#3b82f6', '#ef4444'], pace = 4.1 + c.level * .13;
    const status = c.el('div', 'status'), canvas = c.el('canvas', 'tall'), ctx = canvas.getContext('2d'); canvas.width = W * App.dpr; canvas.height = H * App.dpr; ctx.scale(App.dpr, App.dpr); root.append(status, canvas);
    let paddle = W / 2, pw = 84, wide = 0, slow = 0, lives = 3, lost = 0, state = 'ready', balls = [], gifts = []; const bricks = [];
    WALLS[c.level].forEach((row, r) => [...row].forEach((k, x) => { if (k !== '.') bricks.push({ x: 10 + x * BW, y: 34 + r * (BH + 5), w: BW - 4, hits: k === '#' ? Infinity : +k || 1, gift: GIFT[k] }); }));
    const left = () => bricks.filter(b => b.hits > 0 && b.hits < Infinity).length, total = left(), serve = () => { balls = [{ x: paddle, y: H - 38, vx: 0, vy: 0 }]; state = 'ready'; };
    function launch() { if (state !== 'ready') return; const a = (c.rand(60) - 30) / 57; balls[0].vx = pace * Math.sin(a || .2); balls[0].vy = -pace * Math.cos(a || .2); state = 'run'; }
    function draw() {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#1e3a5f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      bricks.forEach(b => { if (b.hits <= 0) return; ctx.fillStyle = b.hits === Infinity ? '#94a3b8' : COL[b.hits - 1]; ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, BH, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(b.x + 4, b.y + 3, b.w - 8, 3); if (b.gift) { ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🎁', b.x + b.w / 2, b.y + BH / 2 + 1); } });
      ctx.fillStyle = wide > 0 ? '#facc15' : '#5eead4'; ctx.beginPath(); ctx.roundRect(paddle - pw / 2, H - 28, pw, 13, 7); ctx.fill(); ctx.fillStyle = '#fff'; balls.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, R, 0, 7); ctx.fill(); });
      ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; gifts.forEach(k => ctx.fillText(k.t, k.x, k.y)); status.textContent = (state === 'ready' ? 'Tap to launch' : `${total - left()} of ${total} bricks`) + ' · ' + '❤️'.repeat(lives); canvas.dataset.ball = balls.length ? Math.max(...balls.map(b => b.y)) + ',' + balls.reduce((m, b) => b.y > m.y ? b : m).x : '';
    }
    function moveBall(b) {
      const k = slow > 0 ? .7 : 1; b.x += b.vx * k; b.y += b.vy * k; if (b.x < R || b.x > W - R) { b.vx = b.x < R ? Math.abs(b.vx) : -Math.abs(b.vx); b.x = clamp(b.x, R, W - R); } if (b.y < R) b.vy = Math.abs(b.vy);
      if (b.vy > 0 && b.y >= H - 28 - R && b.y <= H - 14 && Math.abs(b.x - paddle) <= pw / 2 + R) { const a = clamp((b.x - paddle) / (pw / 2), -1, 1) * 1.05; b.vx = pace * Math.sin(a); b.vy = -pace * Math.cos(a); c.tone(300, .05); }
      const q = bricks.find(q => q.hits > 0 && b.x > q.x - R && b.x < q.x + q.w + R && b.y > q.y - R && b.y < q.y + BH + R); if (!q) return;
      const ox = Math.min(b.x - q.x + R, q.x + q.w + R - b.x), oy = Math.min(b.y - q.y + R, q.y + BH + R - b.y); if (ox < oy) b.vx = b.x < q.x + q.w / 2 ? -Math.abs(b.vx) : Math.abs(b.vx); else b.vy = b.y < q.y + BH / 2 ? -Math.abs(b.vy) : Math.abs(b.vy); if (Math.abs(b.vy) < .6) b.vy = b.vy < 0 ? -.8 : .8;
      q.hits--; c.tone(q.hits === Infinity ? 200 : 520 + (total - left()) * 8, .05); if (q.hits === 0 && q.gift) gifts.push({ t: q.gift, x: q.x + q.w / 2, y: q.y });
    }
    c.every(() => {
      if (state !== 'run' || document.getElementById('overlay')) return; balls.forEach(moveBall); balls = balls.filter(b => b.y < H + R); wide--; slow--; pw += ((wide > 0 ? 128 : 84) - pw) * .2;
      gifts = gifts.filter(g => { g.y += 2.2; if (g.y > H - 34 && g.y < H - 8 && Math.abs(g.x - paddle) < pw / 2 + 12) { c.good(); if (g.t === '↔️') wide = 900; if (g.t === '🐢') slow = 600; if (g.t === '❤️') lives = Math.min(5, lives + 1); if (g.t === '⚽') { const b = balls[0]; if (b) balls.push({ ...b, vx: -b.vx || 1.5 }, { ...b, vx: b.vx * .4, vy: -Math.abs(b.vy) }); } return false; } return g.y < H + 20; });
      if (!left()) { state = 'over'; draw(); return c.wait(() => c.passed(c.starsFor(lost, 1), 'Wall cleared!', lost ? `${lost} balls lost` : 'Not a single ball lost'), 400); }
      if (!balls.length) { lives--; lost++; c.bad(); gifts = []; if (!lives) { state = 'over'; draw(); return c.failed('Game over', `${left()} bricks left`, '🧱'); } serve(); } draw();
    }, 1000 / 60);
    const aim = e => { const r = canvas.getBoundingClientRect(); paddle = clamp((e.clientX - r.left) * W / r.width, pw / 2, W - pw / 2); if (state === 'ready') { balls[0].x = paddle; draw(); } };
    c.on(canvas, 'pointermove', aim); c.on(canvas, 'pointerdown', aim); c.on(canvas, 'pointerup', launch);
    keys(c, { ArrowLeft: () => { paddle = Math.max(pw / 2, paddle - 30); if (state === 'ready') { balls[0].x = paddle; draw(); } }, ArrowRight: () => { paddle = Math.min(W - pw / 2, paddle + 30); if (state === 'ready') { balls[0].x = paddle; draw(); } }, ' ': launch }); serve(); draw();
  }});

  /* ---------- Code Breaker: pegs, colours, tries ---------- */
  const CODES = [[3, 3, 8], [3, 4, 8], [3, 5, 8], [4, 4, 9], [4, 5, 9], [4, 6, 9], [4, 6, 8], [4, 7, 9], [5, 5, 10], [5, 6, 10], [5, 7, 10], [5, 8, 10]];
  App.add({ who, id: 'codebreaker', title: 'Code Breaker', icon: '🔐', blurb: 'Crack the colours', levels: 12, goal: i => `${CODES[i][0]} pegs, ${CODES[i][1]} colours`, start(root, c) {
    const [n, k, TRIES] = CODES[c.level], COL = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#f97316', '#ec4899', '#92400e'], code = Array.from({ length: n }, () => c.rand(k)); let guess = [], tries = 0, over = false;
    const status = c.el('div', 'status', '⚫ right place · ⚪ right colour, wrong place'), log = c.el('div', 'cblog'), row = c.el('div', 'cbrow now'), pad = c.el('div', 'row'), ctl = c.el('div', 'row'), back = c.el('button', 'btn', '⌫ Undo'), ok = c.el('button', 'btn on', '✔ Check'); ctl.append(back, ok); root.append(status, log, row, pad, ctl); log.dataset.code = code.join('');
    const peg = i => { const s = c.el('span', 'peg'); if (i === undefined) s.classList.add('empty'); else s.style.setProperty('--col', COL[i]); return s; };
    const paint = () => { row.innerHTML = ''; for (let i = 0; i < n; i++) { const p = peg(guess[i]); p.onclick = () => { guess.splice(i, 1); paint(); }; row.append(p); } ok.disabled = guess.length < n; };
    const score = g => { let hit = 0; const a = Array(k).fill(0), b = Array(k).fill(0); g.forEach((v, i) => { if (v === code[i]) hit++; else { a[v]++; b[code[i]]++; } }); return [hit, a.reduce((s, v, i) => s + Math.min(v, b[i]), 0)]; };
    const add = i => { if (over || guess.length >= n || i >= k) return; guess.push(i); c.tone(300 + i * 70, .08); paint(); };
    ok.onclick = () => {
      if (over || guess.length < n) return; const [hit, close] = score(guess); tries++; const line = c.el('div', 'cbrow'); line.append(c.el('small', '', tries)); guess.forEach(i => line.append(peg(i))); line.append(c.el('em', '', '⚫'.repeat(hit) + '⚪'.repeat(close) || '–')); log.prepend(line);
      if (hit === n) { over = true; c.good(); return c.wait(() => c.passed(tries <= Math.ceil(TRIES * .55) ? 3 : tries <= Math.ceil(TRIES * .8) ? 2 : 1, 'Code cracked!', `${tries} ${tries === 1 ? 'try' : 'tries'}`), 600); }
      if (tries >= TRIES) { over = true; status.innerHTML = 'The code was '; code.forEach(i => status.append(peg(i))); return c.wait(() => c.failed('Locked out', 'The code stays secret this time', '🔒'), 1800); } c.tone(220, .1); guess = []; paint(); status.textContent = `⚫ right place · ⚪ wrong place · ${TRIES - tries} tries left`;
    };
    COL.slice(0, k).forEach((col, i) => { const b = c.el('button', 'btn pegbtn'); b.type = 'button'; b.append(peg(i)); b.setAttribute('aria-label', 'colour ' + (i + 1)); b.onclick = () => add(i); pad.append(b); }); back.onclick = () => { guess.pop(); paint(); }; keys(c, { ...App.digits(k, add), Backspace: () => back.onclick(), Enter: () => ok.onclick() }); paint();
  }});

  /* ---------- Tell the Time ---------- */
  const two = m => String(m).padStart(2, '0'), text = (h, m) => `${h}:${two(m)}`, ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  function face(h, m, style = '') {
    const hand = (deg, len, w, col) => `<line x1="100" y1="100" x2="${100 + len * Math.sin(deg * Math.PI / 180)}" y2="${100 - len * Math.cos(deg * Math.PI / 180)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; let s = '';
    for (let i = 1; i <= 60; i++) { const a = i * Math.PI / 30, r = i % 5 ? 85 : 82; s += `<line x1="${100 + r * Math.sin(a)}" y1="${100 - r * Math.cos(a)}" x2="${100 + 88 * Math.sin(a)}" y2="${100 - 88 * Math.cos(a)}" stroke="#94a3b8" stroke-width="${i % 5 ? 1 : 3}"/>`; }
    if (style !== 'blank') for (let i = 1; i <= 12; i++) s += `<text x="${100 + 68 * Math.sin(i * Math.PI / 6)}" y="${106 - 68 * Math.cos(i * Math.PI / 6)}" text-anchor="middle" font-size="${style === 'roman' ? 14 : 18}" font-weight="700" fill="#1e293b">${style === 'roman' ? ROMAN[i] : i}</text>`;
    return `<svg class="clockface" viewBox="0 0 200 200" role="img" aria-label="clock"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#0d9488" stroke-width="8"/>${s}${hand((h % 12) * 30 + m / 2, 42, 8, '#1e293b')}${hand(m * 6, 70, 5, '#0d9488')}<circle cx="100" cy="100" r="6" fill="#1e293b"/></svg>`;
  }
  const HOURS = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'], german = (h, m) => m === 0 ? (h === 1 ? 'ein Uhr' : HOURS[h] + ' Uhr') : m === 15 ? `Viertel nach ${HOURS[h]}` : m === 30 ? `halb ${HOURS[h % 12 + 1]}` : `Viertel vor ${HOURS[h % 12 + 1]}`;
  const CLOCK = [['full hours', 60], ['half hours', 30], ['quarter hours', 15], ['ten minutes', 10], ['five minutes', 5], ['auf Deutsch', 15, 'de'], ['every minute', 1], ['afternoon, 24 hours', 5, '24'], ['what time will it be?', 5, 'later'], ['Roman numbers', 5, 'roman'], ['how long is it?', 5, 'long'], ['a clock without numbers', 1, 'blank']];
  App.add({ who, id: 'clock', title: 'Tell the Time', icon: '🕒', blurb: 'Clocks of all kinds', levels: CLOCK.length, goal: i => CLOCK[i][0], start(root, c) {
    const [, step, kind] = CLOCK[c.level], rnd = () => [1 + c.rand(12), c.rand(60 / step) * step], show = html => { const d = c.el('div', 'clocks'); d.innerHTML = html; return d; };
    const pickFour = (answer, make) => { const s = new Set([answer]); let g = 0; while (s.size < 4 && g++ < 400) s.add(make()); return c.shuffle([...s]); }, mix = (h, m, f) => () => { const [a, b] = rnd(); return f(c.rand(2) ? h : a, c.rand(3) ? (step === 60 ? 0 : b) : m); };
    App.quiz(root, c, { total: 8, gentle: false, pass: 5, big: false, wide: true, title: 'Right on time!', make: () => {
      const [h, m] = rnd();
      if (kind === 'de') return { ask: 'Wie spät ist es?', aloud: null, show: show(face(h, m)), answer: german(h, m), options: pickFour(german(h, m), () => { const [a, b] = rnd(); return german(c.rand(2) ? h : a, b); }) };
      if (kind === '24') { const f = (a, b) => text(a % 12 + 12, b); return { ask: 'It is afternoon or evening. What time is it?', aloud: null, show: show(face(h, m)), answer: f(h, m), options: pickFour(f(h, m), () => c.rand(3) ? mix(h, m, f)() : text(h, m)) }; }
      if (kind === 'later') { const plus = c.pick([10, 15, 20, 25, 30, 40, 45, 50]), t = (h % 12) * 60 + m + plus, f = x => text(Math.floor(x / 60) % 12 || 12, x % 60); return { ask: `What time is it ${plus} minutes later?`, aloud: null, show: show(face(h, m)), answer: f(t), options: pickFour(f(t), () => f(t + c.pick([-60, -30, -20, -10, -5, 5, 10, 20, 60]))) }; }
      if (kind === 'long') { const d = 15 + 5 * c.rand(24), t = (h % 12) * 60 + m, e = t + d, f = x => (x >= 60 ? `${Math.floor(x / 60)} h ` : '') + (x % 60 ? `${x % 60} min` : ''); return { ask: 'How long is it from the first clock to the second?', aloud: null, show: show(face(h, m) + '<b>→</b>' + face(Math.floor(e / 60) % 12, e % 60)), answer: f(d).trim(), options: pickFour(f(d).trim(), () => f(Math.max(5, d + c.pick([-60, -30, -15, -10, -5, 5, 10, 15, 30, 60]))).trim()) }; }
      return { ask: 'What time is it?', aloud: null, show: show(face(h, m, kind)), answer: text(h, m), options: step === 60 ? pickFour(text(h, 0), () => c.rand(2) ? text(1 + c.rand(12), 0) : text(12, h % 12 * 5)) : pickFour(text(h, m), mix(h, m, text)) };
    } });
  }});

  /* ---------- Number Patterns ---------- */
  const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
  const SEQ = [['small steps', c => { const a = 1 + c.rand(20), d = 2 + c.rand(4); return i => a + i * d; }], ['going down', c => { const d = 2 + c.rand(5), a = 40 + c.rand(30); return i => a - i * d; }], ['big steps', c => { const a = c.rand(40), d = 6 + c.rand(14); return i => a + i * d; }], ['doubling', c => { const a = 1 + c.rand(6); return i => a * 2 ** i; }],
    ['growing steps', c => { const a = 1 + c.rand(10), d = 1 + c.rand(3); return i => a + d * i * (i + 1) / 2; }], ['up and down', c => { const a = 10 + c.rand(20), u = 4 + c.rand(5), d = 1 + c.rand(3); return i => a + Math.ceil(i / 2) * u - Math.floor(i / 2) * d; }], ['times three', c => { const a = 1 + c.rand(4); return i => a * 3 ** i; }], ['square numbers', c => { const a = 1 + c.rand(6), p = c.rand(4); return i => (a + i) ** 2 + p; }],
    ['two in one', c => { const a = 1 + c.rand(5), b = 20 + c.rand(20), d = 1 + c.rand(3), e = 2 + c.rand(4); return i => i % 2 ? b + (i >> 1) * e : a + (i >> 1) * d; }, 7], ['add the last two', c => { const s = [1 + c.rand(4), 2 + c.rand(5)]; for (let i = 2; i < 9; i++) s.push(s[i - 1] + s[i - 2]); return i => s[i]; }, 6], ['times and plus', c => { const s = [1 + c.rand(4)], m = 2, p = 1 + c.rand(3); for (let i = 1; i < 8; i++) s.push(s[i - 1] * m + p); return i => s[i]; }], ['halves', c => { const a = 3 + c.rand(7); return i => a * 32 / 2 ** i; }],
    ['prime numbers', c => { const a = c.rand(6); return i => PRIMES[a + i]; }], ['cube numbers', c => { const a = 1 + c.rand(3); return i => (a + i) ** 3; }], ['everything mixed', null]];
  App.add({ who, id: 'sequence', title: 'Number Patterns', icon: '📈', blurb: 'Find the rule', levels: SEQ.length, goal: i => SEQ[i][0], start(root, c) {
    App.quiz(root, c, { total: 8, gentle: false, pass: 5, title: 'Pattern hunter!', make: () => {
      const [, make, n = 5] = c.level === SEQ.length - 1 ? SEQ[c.rand(SEQ.length - 1)] : SEQ[c.level], f = make(c), s = Array.from({ length: n }, (_, i) => f(i)), ans = s[n - 1], spread = Math.max(4, Math.round(Math.abs(ans) * .12));
      return { ask: 'Which number comes next?', aloud: null, show: c.el('div', 'card word seq', s.slice(0, -1).join('  ') + '  ?'), answer: ans, options: near(c, ans, 4, spread, 0) };
    } });
  }});
})();
