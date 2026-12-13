/* More offline games for the kids. */
(() => {
  /* ---------- shared: "tap the right answer" rounds ---------- */
  function rounds(root, c, total, make, spoken) {
    let n = 0, q;
    const stars = c.el('div', 'status'), prompt = c.el('div', 'prompt'), show = c.el('div'), opts = c.el('div', 'row');
    root.append(stars, prompt, show, opts);
    const paintStars = () => { stars.textContent = '⭐'.repeat(n) + '☆'.repeat(total - n); };
    function next() {
      q = make(q); paintStars();
      prompt.textContent = q.ask; show.innerHTML = ''; opts.innerHTML = '';
      if (q.show) show.append(q.show);
      let locked = false;
      q.options.forEach((o, i) => {
        const b = c.el('button', 'btn big');
        q.draw ? q.draw(b, o) : (b.textContent = o);
        const right = q.index !== undefined ? i === q.index : o === q.answer;
        b.dataset.ok = right ? '1' : '';
        b.onclick = () => {
          if (locked) return;
          if (!right) { c.bad(); if (spoken) c.say('Try again'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
          locked = true; b.classList.add('on'); c.good(); n++; paintStars();
          if (spoken) c.say(c.pick(['Well done!', 'Super!', 'Yes!']));
          c.wait(() => {
            if (n >= total) c.win('You did it!', `${total} stars!`, () => { n = 0; next(); });
            else next();
          }, 800);
        };
        opts.append(b);
      });
      if (spoken) c.say(q.ask);
    }
    next();
  }

  /* ---------- Aaradhana ---------- */
  const aara = 'aara';

  App.add({ who: aara, id: 'shadow', title: 'Shadow Match', icon: '👤', blurb: 'Whose shadow?', start(root, c) {
    const THINGS = ['🐘','🦒','🐢','🦆','🐇','🐳','🦋','🐌','🚗','✈️','🚲','🍎','🍌','☂️','🌵','🔑'];
    rounds(root, c, 8, prev => {
      let a; do { a = c.pick(THINGS); } while (prev && a === prev.answer);
      const shadow = c.el('div', 'card pics shadow', a);
      return { ask: 'Whose shadow is this?', show: shadow, answer: a, options: c.shuffle([a, ...c.shuffle(THINGS.filter(x => x !== a)).slice(0, 2)]) };
    }, true);
  }});

  App.add({ who: aara, id: 'oddone', title: 'Odd One Out', icon: '🙃', blurb: 'Which is different?', start(root, c) {
    const GROUPS = [['🐶','🐱','🐰','🐮','🐷'], ['🍎','🍌','🍇','🍓','🍊'], ['🚗','🚌','🚲','🚂','🚁'], ['👕','👖','👗','🧦','🧢'], ['⚽','🏀','🎾','🏐','🏈']];
    rounds(root, c, 8, () => {
      const [g, other] = c.shuffle(GROUPS);
      const odd = c.pick(other);
      return { ask: 'Which one does not belong?', answer: odd, options: c.shuffle([odd, ...c.shuffle(g).slice(0, 3)]) };
    }, true);
  }});

  App.add({ who: aara, id: 'feed', title: 'Feed the Bunny', icon: '🥕', blurb: 'Count them out', start(root, c) {
    const ROUNDS = 5;
    let round = 0, want = 0, got = 0, busy = false;
    const stars = c.el('div', 'status'), prompt = c.el('div', 'prompt'), bunny = c.el('div', 'card pics', '🐰'), count = c.el('div', 'word'), row = c.el('div', 'row');
    const carrot = c.el('button', 'btn big', '🥕'), done = c.el('button', 'btn big', '✅');
    carrot.setAttribute('aria-label', 'Give a carrot'); done.setAttribute('aria-label', 'Finished');
    row.append(carrot, done); root.append(stars, prompt, bunny, count, row);
    function next() {
      want = 1 + c.rand(9); got = 0; busy = false;
      stars.textContent = '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round);
      prompt.textContent = `Give the bunny ${want} carrot${want > 1 ? 's' : ''}`; prompt.dataset.want = want;
      bunny.textContent = '🐰'; count.textContent = '0';
      c.say(prompt.textContent);
    }
    carrot.onclick = () => {
      if (busy || got >= 12) return;
      got++; bunny.textContent = '🐰 ' + '🥕'.repeat(got); count.textContent = got; c.tone(400 + got * 40, 0.1); c.say(String(got));
    };
    done.onclick = () => {
      if (busy) return;
      if (got !== want) { c.bad(); c.say(got > want ? 'Too many. Try again' : 'Not enough. Try again'); got = 0; bunny.textContent = '🐰'; count.textContent = '0'; return; }
      busy = true; round++; c.good(); c.say('Yummy!'); bunny.textContent = '🐰💕';
      c.wait(() => { if (round >= ROUNDS) c.win('Full tummy!', 'The bunny is happy', () => { round = 0; next(); }); else next(); }, 1000);
    };
    next();
  }});

  App.add({ who: aara, id: 'maze', title: 'Bunny Maze', icon: '🌀', blurb: 'Find the carrot', start(root, c) {
    const N = 6;
    let walls, pos, level = 0;
    const status = c.el('div', 'status'), board = c.el('div', 'maze'), pad = c.el('div', 'dpad');
    root.append(c.el('div', 'prompt', 'Help the bunny find the carrot'), status, board, pad);
    const STEP = { up: [-1, 0, 0], right: [0, 1, 1], down: [1, 0, 2], left: [0, -1, 3] };
    function build() {
      /* depth-first carving: every square is reachable */
      walls = Array.from({ length: N * N }, () => [1, 1, 1, 1]);
      const seen = new Set([0]), stack = [0];
      while (stack.length) {
        const i = stack[stack.length - 1], r = Math.floor(i / N), col = i % N;
        const next = Object.values(STEP).map(([dr, dc, side]) => ({ r: r + dr, c: col + dc, side }))
          .filter(p => p.r >= 0 && p.r < N && p.c >= 0 && p.c < N && !seen.has(p.r * N + p.c));
        if (!next.length) { stack.pop(); continue; }
        const p = c.pick(next), j = p.r * N + p.c;
        walls[i][p.side] = 0; walls[j][(p.side + 2) % 4] = 0; seen.add(j); stack.push(j);
      }
    }
    function draw() {
      board.innerHTML = ''; board.dataset.walls = JSON.stringify(walls); board.dataset.pos = pos;
      walls.forEach((w, i) => {
        const d = c.el('div', 'tilecell', i === pos ? '🐰' : i === N * N - 1 ? '🥕' : '');
        d.style.borderColor = w.map(x => x ? '#7c3aed' : 'transparent').join(' ');
        board.append(d);
      });
      status.textContent = `Maze ${level + 1}`;
    }
    function move(dir) {
      if (pos === N * N - 1) return;
      const [dr, dc, side] = STEP[dir];
      if (walls[pos][side]) { c.tone(160, 0.08); return; }
      pos += dr * N + dc; c.tone(520, 0.05); draw();
      if (pos === N * N - 1) { c.say('Yummy carrot!'); c.wait(() => c.win('You found it!', 'Ready for another maze?', () => { level++; begin(); }), 400); }
    }
    ['up', 'left', 'down', 'right'].forEach(d => {
      const b = c.el('button', 'btn ' + d, { up: '⬆️', left: '⬅️', down: '⬇️', right: '➡️' }[d]);
      b.setAttribute('aria-label', d); b.onclick = () => move(d); pad.append(b);
    });
    c.on(window, 'keydown', e => { const m = e.key.match(/^Arrow(\w+)$/); if (m) { e.preventDefault(); move(m[1].toLowerCase()); } });
    c.swipe(board, move);
    function begin() { build(); pos = 0; draw(); }
    begin();
  }});

  App.add({ who: aara, id: 'dots', title: 'Join the Dots', icon: '✨', blurb: '1, 2, 3…', start(root, c) {
    const SHAPES = [
      { name: 'a star', icon: '⭐', pts: [[50,8],[61,38],[93,38],[68,58],[77,90],[50,71],[23,90],[32,58],[7,38],[39,38]] },
      { name: 'a house', icon: '🏠', pts: [[50,10],[88,42],[78,42],[78,88],[22,88],[22,42],[12,42]] },
      { name: 'a fish', icon: '🐟', pts: [[10,50],[30,28],[58,28],[74,44],[92,26],[92,74],[74,56],[58,72],[30,72]] },
      { name: 'a rocket', icon: '🚀', pts: [[50,6],[66,30],[66,62],[84,84],[60,76],[50,92],[40,76],[16,84],[34,62],[34,30]] }
    ];
    const SIZE = 400;
    let index = 0, next = 0;
    const prompt = c.el('div', 'prompt'), canvas = c.el('canvas', 'board'); canvas.width = canvas.height = SIZE * App.dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(App.dpr, App.dpr);
    root.append(prompt, canvas);
    const P = i => SHAPES[index].pts[i].map(v => v * SIZE / 100);
    function draw(finished) {
      const pts = SHAPES[index].pts;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.lineWidth = 7; ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = '#db2777';
      ctx.beginPath();
      for (let i = 0; i < next; i++) i ? ctx.lineTo(...P(i)) : ctx.moveTo(...P(i));
      if (finished) { ctx.closePath(); ctx.fillStyle = '#fbcfe8'; ctx.fill(); }
      ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 17px sans-serif';
      pts.forEach((_, i) => {
        const [x, y] = P(i);
        ctx.fillStyle = i < next ? '#db2777' : '#7c3aed';
        ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillText(i + 1, x, y + 1);
      });
    }
    function begin() { next = 0; prompt.textContent = 'Tap the dots in order: 1, 2, 3…'; canvas.dataset.pts = JSON.stringify(SHAPES[index].pts); draw(false); c.say('Tap number one'); }
    c.on(canvas, 'pointerdown', e => {
      const total = SHAPES[index].pts.length;
      if (next >= total) return;
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * SIZE / r.width, y = (e.clientY - r.top) * SIZE / r.height;
      const [tx, ty] = P(next);
      if (Math.hypot(x - tx, y - ty) > 32) return;
      next++; c.tone(400 + next * 45, 0.12); c.say(String(next));
      draw(next === total);
      if (next === total) {
        const s = SHAPES[index];
        prompt.textContent = `${s.icon} It is ${s.name}!`; c.say(`It is ${s.name}!`);
        c.wait(() => c.win(`It is ${s.name}!`, 'Lovely drawing', () => { index = (index + 1) % SHAPES.length; begin(); }, '🎉'), 1200);
      }
    });
    begin();
  }});

  App.add({ who: aara, id: 'music', title: 'Music Keys', icon: '🎹', blurb: 'Make a tune', start(root, c) {
    const NOTES = [['C',262,'#ef4444'],['D',294,'#f97316'],['E',330,'#eab308'],['F',349,'#22c55e'],['G',392,'#06b6d4'],['A',440,'#3b82f6'],['B',494,'#8b5cf6'],['C',523,'#ec4899']];
    const SONG = [0,0,4,4,5,5,4,3,3,2,2,1,1,0];   // Twinkle Twinkle (traditional)
    let step = -1;
    const prompt = c.el('div', 'prompt', 'Tap the keys'), keys = c.el('div', 'piano'), learn = c.el('button', 'btn', '⭐ Learn Twinkle Twinkle');
    root.append(prompt, keys, learn);
    const buttons = NOTES.map(([name, freq, colour], i) => {
      const b = c.el('button', 'pkey', name); b.style.background = colour; b.style.height = 230 - i * 13 + 'px';
      b.onclick = () => {
        c.tone(freq, 0.6);
        if (step < 0 || i !== SONG[step]) return;
        step++;
        if (step === SONG.length) { step = -1; mark(); c.wait(() => c.win('Beautiful music!', 'You played the whole tune', start), 500); return; }
        mark();
      };
      keys.append(b); return b;
    });
    function mark() {
      buttons.forEach((b, i) => b.classList.toggle('next', step >= 0 && i === SONG[step]));
      prompt.textContent = step < 0 ? 'Tap the keys' : `Tap the glowing key (${step + 1}/${SONG.length})`;
    }
    function start() { step = 0; mark(); }
    learn.onclick = start;
  }});

  /* ---------- Aathvik ---------- */
  const boy = 'aathvik';
  const bestText = v => v === null ? '' : ` · Best ${v}`;

  App.add({ who: boy, id: 'noughts', title: 'Noughts & Crosses', icon: '❌', blurb: 'Beat the computer', start(root, c) {
    const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const status = c.el('div', 'prompt'), board = c.el('div', 'grid ttt'), fresh = c.el('button', 'btn', 'New game');
    root.append(status, board, fresh);
    let g, busy, over, game = 0;
    const winner = () => { for (const [a, b, d] of LINES) if (g[a] && g[a] === g[b] && g[a] === g[d]) return g[a]; return g.every(Boolean) ? 'draw' : ''; };
    const finisher = p => LINES.map(l => l.filter(i => !g[i]).length === 1 && l.filter(i => g[i] === p).length === 2 ? l.find(i => !g[i]) : -1).find(i => i >= 0);
    function computer() {
      const free = g.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      let m = finisher('O');
      if (m === undefined) m = finisher('X');
      if (m === undefined) m = Math.random() < 0.65 && !g[4] ? 4 : c.pick(free);   // beatable on purpose
      return m;
    }
    const draw = () => [...board.children].forEach((b, i) => { b.textContent = g[i]; b.classList.toggle('o', g[i] === 'O'); });
    function check() {
      draw();
      const w = winner();
      if (!w) return false;
      over = true;
      c.win(w === 'X' ? 'You win!' : w === 'O' ? 'Computer wins' : 'Draw', 'Good game', begin, w === 'X' ? '🎉' : w === 'O' ? '🤖' : '🤝');
      return true;
    }
    for (let i = 0; i < 9; i++) {
      const b = c.el('button', 'cell'); b.setAttribute('aria-label', 'square ' + (i + 1));
      b.onclick = () => {
        if (busy || over || g[i]) return;
        g[i] = 'X'; c.tone(520, 0.07);
        if (check()) return;
        busy = true; status.textContent = 'Computer…';
        const mine = game;
        c.wait(() => { if (mine !== game) return; g[computer()] = 'O'; c.tone(330, 0.07); if (!check()) status.textContent = 'Your turn (X)'; busy = false; }, 450);
      };
      board.append(b);
    }
    function begin() { game++; g = Array(9).fill(''); busy = over = false; status.textContent = 'Your turn (X)'; draw(); }
    fresh.onclick = begin;
    begin();
  }});

  App.add({ who: boy, id: 'mole', title: 'Whack-a-Mole', icon: '🐹', blurb: '30 seconds', start(root, c) {
    const status = c.el('div', 'status'), board = c.el('div', 'grid holes'), go = c.el('button', 'btn on', 'Start');
    root.append(status, board, go);
    let score = 0, left = 0, current = -1, age = 0;
    const holes = Array.from({ length: 9 }, (_, i) => {
      const b = c.el('button', 'cell', '🕳️'); b.setAttribute('aria-label', 'hole ' + (i + 1));
      b.onpointerdown = () => {
        if (left <= 0 || i !== current) return;
        score++; c.tone(700, 0.08); b.textContent = '💥'; b.classList.remove('up'); current = -1;
        c.wait(() => { if (current !== i) b.textContent = '🕳️'; }, 200); show();
      };
      board.append(b); return b;
    });
    const show = () => { status.textContent = `⏱ ${left}s · Score ${score}${bestText(c.best())}`; };
    function pop() {
      if (current >= 0) { holes[current].textContent = '🕳️'; holes[current].classList.remove('up'); }
      let n; do { n = c.rand(9); } while (n === current);
      current = n; holes[n].textContent = '🐹'; holes[n].classList.add('up'); age = 0;
    }
    function stop() {
      if (current >= 0) { holes[current].textContent = '🕳️'; holes[current].classList.remove('up'); }
      current = -1; go.disabled = false;
      const record = c.record(score, false);
      c.win(record && score ? 'New best!' : 'Time!', `${score} moles`, begin, record && score ? '🎉' : '🐹');
    }
    c.every(() => { if (left > 0 && ++age >= Math.max(5, 10 - score / 5)) pop(); }, 100);
    c.every(() => { if (left > 0) { left--; show(); if (!left) stop(); } }, 1000);
    function begin() { score = 0; left = 30; go.disabled = true; show(); pop(); }
    go.onclick = begin;
    status.textContent = 'Tap the moles as fast as you can';
  }});

  App.add({ who: boy, id: 'breakout', title: 'Brick Breaker', icon: '🧱', blurb: 'Clear the wall', start(root, c) {
    const W = 360, H = 440, PW = 76, R = 7, COLS = 7;
    const status = c.el('div', 'status'), canvas = c.el('canvas', 'tall'); canvas.width = W * App.dpr; canvas.height = H * App.dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(App.dpr, App.dpr);
    root.append(status, canvas);
    let paddle, ball, v, bricks, lives, score, state;
    const colours = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'];
    function serve() { ball = [paddle, H - 40]; v = [c.pick([-2.4, 2.4]), -3.6]; state = 'ready'; }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      bricks.forEach(b => { if (!b.hit) { ctx.fillStyle = colours[b.row]; ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, 18, 5); ctx.fill(); } });
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(paddle - PW / 2, H - 28, PW, 12, 6); ctx.fill();
      ctx.fillStyle = '#0d9488'; ctx.beginPath(); ctx.arc(ball[0], ball[1], R, 0, 7); ctx.fill();
      status.textContent = state === 'ready' ? `Tap to launch · ${'❤️'.repeat(lives)}` : `Score ${score}${bestText(c.best())} · ${'❤️'.repeat(lives)}`;
    }
    function finish(won) { state = 'over'; c.record(score, false); c.win(won ? 'Wall cleared!' : 'Game over', `Score ${score}`, begin, won ? '🎉' : '🧱'); }
    function tick() {
      if (state !== 'run') return;
      ball[0] += v[0]; ball[1] += v[1];
      if (ball[0] < R || ball[0] > W - R) { v[0] *= -1; ball[0] = Math.max(R, Math.min(W - R, ball[0])); }
      if (ball[1] < R) { v[1] = Math.abs(v[1]); }
      if (v[1] > 0 && ball[1] >= H - 28 - R && ball[1] <= H - 16 && Math.abs(ball[0] - paddle) <= PW / 2 + R) {
        v[0] = (ball[0] - paddle) / (PW / 2) * 3.6; v[1] = -Math.abs(v[1]); c.tone(300, 0.05);
      }
      const b = bricks.find(k => !k.hit && ball[0] > k.x - R && ball[0] < k.x + k.w + R && ball[1] > k.y - R && ball[1] < k.y + 18 + R);
      if (b) { b.hit = true; score += 10; v[1] *= -1; c.tone(600 - b.row * 50, 0.05); if (bricks.every(k => k.hit)) { draw(); finish(true); return; } }
      if (ball[1] > H + R) { lives--; c.bad(); if (!lives) { draw(); finish(false); return; } serve(); }
      draw();
    }
    function aim(e) {
      const r = canvas.getBoundingClientRect();
      paddle = Math.max(PW / 2, Math.min(W - PW / 2, (e.clientX - r.left) * W / r.width));
      if (state === 'ready') { ball[0] = paddle; draw(); }
    }
    c.on(canvas, 'pointermove', aim);
    c.on(canvas, 'pointerdown', e => { aim(e); if (state === 'ready') state = 'run'; });
    c.on(window, 'keydown', e => {
      if (e.key === 'ArrowLeft') paddle = Math.max(PW / 2, paddle - 28);
      if (e.key === 'ArrowRight') paddle = Math.min(W - PW / 2, paddle + 28);
      if (e.key === ' ') { e.preventDefault(); if (state === 'ready') state = 'run'; }
      if (state === 'ready') { ball[0] = paddle; draw(); }
    });
    c.every(tick, 1000 / 60);
    function begin() {
      paddle = W / 2; lives = 3; score = 0;
      bricks = [];
      for (let row = 0; row < 5; row++) for (let x = 0; x < COLS; x++) bricks.push({ row, x: 8 + x * 50, y: 36 + row * 24, w: 44, hit: false });
      serve(); draw();
    }
    begin();
  }});

  App.add({ who: boy, id: 'codebreaker', title: 'Code Breaker', icon: '🔐', blurb: 'Crack the colours', start(root, c) {
    const COLOURS = ['🔴', '🔵', '🟢', '🟡', '🟣', '🟠'], TRIES = 8;
    const status = c.el('div', 'status'), log = c.el('div', 'card'), guessRow = c.el('div', 'word'), pad = c.el('div', 'row'), back = c.el('button', 'btn', '⌫ Undo');
    root.append(status, log, guessRow, pad, back);
    let code, guess, tries, over;
    const paint = () => { guessRow.textContent = guess.map(i => COLOURS[i]).join('') + '⚪'.repeat(4 - guess.length); };
    function score(g) {
      let exact = 0; const a = [0,0,0,0,0,0], b = [0,0,0,0,0,0];
      g.forEach((v, i) => { if (v === code[i]) exact++; else { a[v]++; b[code[i]]++; } });
      return [exact, a.reduce((s, n, i) => s + Math.min(n, b[i]), 0)];
    }
    function add(i) {
      if (over) return;
      guess.push(i); paint(); c.tone(300 + i * 70, 0.08);
      if (guess.length < 4) return;
      const [exact, near] = score(guess); tries++;
      log.append(c.el('div', 'prompt', `${guess.map(x => COLOURS[x]).join('')}  ✅${exact}  🔄${near}`));
      if (exact === 4) { over = true; c.win('Code cracked!', `${tries} ${tries === 1 ? 'try' : 'tries'}`, begin); }
      else if (tries === TRIES) { over = true; c.win('Locked out', `The code was ${code.map(x => COLOURS[x]).join('')}`, begin, '🔒'); }
      guess = []; paint();
      status.textContent = `${TRIES - tries} tries left · ✅ right place · 🔄 wrong place`;
    }
    COLOURS.forEach((col, i) => { const b = c.el('button', 'btn', col); b.setAttribute('aria-label', 'colour ' + (i + 1)); b.onclick = () => add(i); pad.append(b); });
    back.onclick = () => { guess.pop(); paint(); };
    function begin() {
      code = Array.from({ length: 4 }, () => c.rand(6)); guess = []; tries = 0; over = false; log.innerHTML = ''; log.dataset.code = code.join('');
      status.textContent = `${TRIES} tries left · ✅ right place · 🔄 wrong place`; paint();
    }
    begin();
  }});

  App.add({ who: boy, id: 'clock', title: 'Tell the Time', icon: '🕒', blurb: 'Read the clock', start(root, c) {
    const text = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
    function face(h, m) {
      const hand = (deg, len, w, colour) => `<line x1="100" y1="100" x2="${100 + len * Math.sin(deg * Math.PI / 180)}" y2="${100 - len * Math.cos(deg * Math.PI / 180)}" stroke="${colour}" stroke-width="${w}" stroke-linecap="round"/>`;
      let nums = '';
      for (let i = 1; i <= 12; i++) nums += `<text x="${100 + 74 * Math.sin(i * Math.PI / 6)}" y="${106 - 74 * Math.cos(i * Math.PI / 6)}" text-anchor="middle" font-size="17" font-weight="700" fill="#1e293b">${i}</text>`;
      const d = c.el('div');
      d.innerHTML = `<svg viewBox="0 0 200 200" width="230" height="230" role="img" aria-label="clock"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#0d9488" stroke-width="8"/>${nums}${hand((h % 12) * 30 + m / 2, 46, 8, '#1e293b')}${hand(m * 6, 66, 5, '#0d9488')}<circle cx="100" cy="100" r="6" fill="#1e293b"/></svg>`;
      return d;
    }
    rounds(root, c, 8, () => {
      const h = 1 + c.rand(12), m = c.rand(12) * 5;
      const answer = text(h, m), set = new Set([answer]);
      while (set.size < 4) set.add(text(c.pick([h, 1 + c.rand(12)]), c.rand(12) * 5));
      return { ask: 'What time is it?', show: face(h, m), answer, options: c.shuffle([...set]) };
    });
  }});

  App.add({ who: boy, id: 'sequence', title: 'Number Patterns', icon: '📈', blurb: 'Find the rule', start(root, c) {
    rounds(root, c, 8, () => {
      const type = c.rand(4);
      let s;
      if (type === 0) { const a = 1 + c.rand(30), d = 2 + c.rand(11); s = [0,1,2,3,4].map(i => a + i * d); }
      else if (type === 1) { const a = 1 + c.rand(5), r = 2 + c.rand(2); s = [0,1,2,3,4].map(i => a * r ** i); }
      else if (type === 2) { const a = 1 + c.rand(5); s = [0,1,2,3,4].map(i => (a + i) ** 2); }
      else { const d = 2 + c.rand(9), a = 60 + c.rand(40); s = [0,1,2,3,4].map(i => a - i * d); }
      const answer = s[4], set = new Set([answer]);
      while (set.size < 4) { const x = answer + (c.rand(21) - 10); if (x > 0) set.add(x); }
      return { ask: 'Which number comes next?', show: c.el('div', 'card word', s.slice(0, 4).join('  ') + '  ?'), answer, options: c.shuffle([...set]) };
    });
  }});
})();
