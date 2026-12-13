/* Games for a 10-year-old: speed maths, words, geography, strategy and arcade. */
(() => {
  const who = 'aathvik';
  const bestText = v => v === null ? '' : ` · Best ${v}`;

  App.add({ who, id: 'maths', title: 'Maths Sprint', icon: '➗', blurb: '60 seconds', start(root, c) {
    const LEVELS = ['Easy', 'Medium', 'Hard'];
    let level = 0, score, left = 0, answer, typed;
    const levels = c.el('div', 'row'), status = c.el('div', 'status'), q = c.el('div', 'word'), box = c.el('div', 'prompt'), pad = c.el('div', 'keys');
    root.append(levels, status, q, box, pad);
    LEVELS.forEach((name, i) => { const b = c.el('button', 'btn', name); b.onclick = () => { level = i; begin(); }; levels.append(b); });
    function question() {
      const op = c.pick(level === 0 ? ['+', '−', '×'] : ['+', '−', '×', '÷']);
      const big = [20, 100, 500][level], table = [5, 10, 15][level];
      let a, b;
      if (op === '+') { a = 1 + c.rand(big); b = 1 + c.rand(big); answer = a + b; }
      else if (op === '−') { a = 1 + c.rand(big); b = c.rand(a + 1); answer = a - b; }
      else if (op === '×') { a = 2 + c.rand(table - 1); b = 2 + c.rand(table - 1); answer = a * b; }
      else { b = 2 + c.rand(table - 1); answer = 2 + c.rand(table - 1); a = b * answer; }
      typed = ''; box.textContent = '?'; q.textContent = `${a} ${op} ${b}`;
    }
    const show = () => { status.textContent = `⏱ ${left}s · Score ${score}${bestText(c.bestFor('.' + level))}`; };
    function press(k) {
      if (left <= 0) return;
      if (k === '⌫') typed = typed.slice(0, -1);
      else if (k === 'Skip') { c.bad(); question(); return; }
      else typed += k;
      box.textContent = typed || '?';
      if (typed === String(answer)) { score++; c.good(); show(); question(); }
    }
    ['1','2','3','4','5','6','7','8','9','⌫','0','Skip'].forEach(k => { const b = c.el('button', 'key', k); b.style.width = '28%'; b.onclick = () => press(k); pad.append(b); });
    c.on(window, 'keydown', e => { if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('⌫'); });
    c.every(() => {
      if (left <= 0) return;
      left--; show();
      if (left === 0) { const best = c.record(score, false, '.' + level); c.win(best && score ? 'New best!' : 'Time!', `You solved ${score}`, begin, best && score ? '🎉' : '⏱'); }
    }, 1000);
    function begin() { [...levels.children].forEach((b, i) => b.classList.toggle('on', i === level)); score = 0; left = 60; show(); question(); }
    begin();
  }});

  const WORDS = [
    ['PLANET','Goes around a star'], ['VOLCANO','Mountain that can erupt'], ['LIBRARY','Full of books to borrow'], ['DOLPHIN','Clever sea mammal'],
    ['GRAVITY','Pulls things to the ground'], ['PYRAMID','Ancient tomb in Egypt'], ['CRICKET','Bat, ball and wickets'], ['COMPASS','Points north'],
    ['GLACIER','A slow river of ice'], ['ECLIPSE','When the Sun or Moon is hidden'], ['KANGAROO','Jumps and has a pouch'], ['TELESCOPE','Used to look at stars'],
    ['SKELETON','All your bones'], ['HURRICANE','A huge spinning storm'], ['MAGNET','Attracts iron'], ['ORCHESTRA','Many musicians together'],
    ['PENGUIN','Bird that swims but cannot fly'], ['ISLAND','Land with water all around'], ['FOSSIL','Trace of life kept in rock'], ['CIRCUIT','Path for electricity'],
    ['RAINBOW','Seven colours in the sky'], ['ASTRONAUT','Travels into space'], ['CHAMELEON','Lizard that changes colour'], ['FRACTION','Part of a whole']
  ];

  App.add({ who, id: 'scramble', title: 'Word Scramble', icon: '🔀', blurb: 'Unjumble it', start(root, c) {
    let deck = [], score = 0, word, built;
    const status = c.el('div', 'status'), hint = c.el('div', 'prompt'), slot = c.el('div', 'word'), tiles = c.el('div', 'row'), row = c.el('div', 'row');
    const undo = c.el('button', 'btn', '↩ Clear'), skip = c.el('button', 'btn', 'Skip');
    row.append(undo, skip); root.append(status, hint, slot, tiles, row);
    const paint = () => { slot.textContent = built.map(b => b.textContent).join('') + '_'.repeat(word.length - built.length); };
    function reset() { built.forEach(b => { b.disabled = false; }); built = []; paint(); }
    function next() {
      if (!deck.length) deck = c.shuffle(WORDS);
      const [w, h] = deck.pop(); word = w; built = [];
      status.textContent = `Solved ${score}${bestText(c.best())}`; hint.textContent = '💡 ' + h; tiles.innerHTML = '';
      let mixed; do { mixed = c.shuffle(w.split('')); } while (mixed.join('') === w);
      mixed.forEach(letter => {
        const b = c.el('button', 'key', letter);
        b.onclick = () => {
          b.disabled = true; b.style.opacity = ''; built.push(b); paint(); c.tone(500, 0.06);
          if (built.length < word.length) return;
          if (built.map(x => x.textContent).join('') === word) { score++; c.record(score, false); c.good(); c.wait(next, 700); }
          else { c.bad(); c.wait(reset, 600); }
        };
        tiles.append(b);
      });
      paint();
    }
    undo.onclick = reset; skip.onclick = next;
    next();
  }});

  const CAPITALS = [['India','New Delhi'], ['Germany','Berlin'], ['France','Paris'], ['Italy','Rome'], ['Spain','Madrid'], ['Japan','Tokyo'],
    ['China','Beijing'], ['United Kingdom','London'], ['United States','Washington, D.C.'], ['Canada','Ottawa'], ['Australia','Canberra'],
    ['Brazil','Brasília'], ['Egypt','Cairo'], ['Kenya','Nairobi'], ['Russia','Moscow'], ['Switzerland','Bern'], ['Austria','Vienna'],
    ['Poland','Warsaw'], ['Greece','Athens'], ['Norway','Oslo'], ['Sweden','Stockholm'], ['Portugal','Lisbon'], ['Netherlands','Amsterdam'],
    ['Thailand','Bangkok'], ['Argentina','Buenos Aires'], ['Mexico','Mexico City'], ['Nepal','Kathmandu'], ['South Korea','Seoul']];

  App.add({ who, id: 'capitals', title: 'Capital Quest', icon: '🌍', blurb: '10 countries', start(root, c) {
    const status = c.el('div', 'status'), q = c.el('div', 'prompt'), opts = c.el('div', 'row');
    root.append(status, q, opts);
    let deck, n, score;
    function next() {
      if (n === 10) { c.record(score, false); c.win(score >= 8 ? 'Explorer!' : 'Finished', `${score} out of 10`, begin, score >= 8 ? '🎉' : '🌍'); return; }
      const [country, capital] = deck[n++];
      status.textContent = `Question ${n} of 10 · Score ${score}${bestText(c.best())}`;
      q.textContent = `Capital of ${country}?`; opts.innerHTML = '';
      const others = c.shuffle(CAPITALS.map(x => x[1]).filter(x => x !== capital)).slice(0, 3);
      let locked = false;
      c.shuffle([capital, ...others]).forEach(o => {
        const b = c.el('button', 'btn', o); b.style.flexBasis = '45%'; b.dataset.ok = o === capital ? '1' : '';
        b.onclick = () => {
          if (locked) return; locked = true;
          if (o === capital) { score++; c.good(); b.style.background = '#86efac'; }
          else { c.bad(); b.style.background = '#fca5a5'; [...opts.children].find(x => x.dataset.ok).style.background = '#86efac'; }
          c.wait(next, o === capital ? 700 : 1600);
        };
        opts.append(b);
      });
    }
    function begin() { deck = c.shuffle(CAPITALS); n = 0; score = 0; next(); }
    begin();
  }});

  App.add({ who, id: 'rocket', title: 'Rocket Rescue', icon: '🛸', blurb: 'Guess the word', start(root, c) {
    const LIVES = 6;
    const status = c.el('div', 'status'), fuel = c.el('div', 'pics'), hint = c.el('div', 'prompt'), slot = c.el('div', 'word'), keys = c.el('div', 'keys');
    root.append(status, fuel, hint, slot, keys);
    let word, found, lives, over;
    const paint = () => { fuel.textContent = '🚀' + '🔥'.repeat(lives); slot.textContent = [...word].map(l => found.has(l) ? l : '_').join(''); };
    function guess(letter) {
      const b = [...keys.children].find(k => k.textContent === letter);
      if (over || !b || b.disabled) return;
      b.disabled = true;
      if (word.includes(letter)) { found.add(letter); b.classList.add('hit'); c.good(); }
      else { lives--; b.classList.add('miss'); c.bad(); }
      paint();
      if ([...word].every(l => found.has(l))) { over = true; c.win('Lift off!', `The word was ${word}`, begin); }
      else if (!lives) { over = true; c.win('Out of fuel', `The word was ${word}`, begin, '🛠️'); }
    }
    function begin() {
      const [w, h] = c.pick(WORDS); word = w; found = new Set(); lives = LIVES; over = false;
      status.textContent = 'Guess before the fuel runs out'; hint.textContent = '💡 ' + h; keys.innerHTML = '';
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(l => { const b = c.el('button', 'key', l); b.onclick = () => guess(l); keys.append(b); });
      paint();
    }
    c.on(window, 'keydown', e => { if (/^[a-z]$/i.test(e.key)) guess(e.key.toUpperCase()); });
    begin();
  }});

  App.add({ who, id: 'snake', title: 'Snake', icon: '🐍', blurb: 'Eat and grow', start(root, c) {
    const N = 17, S = 22;
    const DIRS = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0] };
    const status = c.el('div', 'status'), canvas = c.el('canvas'), pad = c.el('div');
    canvas.width = canvas.height = N * S * App.dpr;
    canvas.className = 'board';
    const ctx = canvas.getContext('2d');
    ctx.scale(App.dpr, App.dpr);
    pad.className = 'row';
    root.append(status, canvas, pad);
    let snake, dir, queue, food, score, state;
    const place = () => { let p; do { p = [c.rand(N), c.rand(N)]; } while (snake.some(s => s[0] === p[0] && s[1] === p[1])); return p; };
    function draw() {
      ctx.fillStyle = '#ecfccb'; ctx.fillRect(0, 0, N * S, N * S);
      ctx.font = `${S - 3}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#000'; ctx.fillText('🍎', food[0] * S + S / 2, food[1] * S + S / 2 + 1);
      snake.forEach((s, i) => { ctx.fillStyle = i ? '#16a34a' : '#14532d'; ctx.fillRect(s[0] * S + 1, s[1] * S + 1, S - 2, S - 2); });
      status.textContent = state === 'ready' ? 'Swipe, use arrow keys or the buttons to start' : `Score ${score}${bestText(c.best())}`;
    }
    function turn(name) {
      if (state === 'over') return;
      const d = DIRS[name], last = queue.length ? queue[queue.length - 1] : dir;
      if (d[0] === -last[0] && d[1] === -last[1]) return;
      if (queue.length < 2) queue.push(d);
      state = 'run';
    }
    function tick() {
      if (state !== 'run') return;
      if (queue.length) dir = queue.shift();
      const head = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
      const eating = head[0] === food[0] && head[1] === food[1];
      const body = eating ? snake : snake.slice(0, -1);
      if (head[0] < 0 || head[1] < 0 || head[0] >= N || head[1] >= N || body.some(s => s[0] === head[0] && s[1] === head[1])) {
        state = 'over'; c.bad(); c.record(score, false); c.win('Crash!', `Score ${score}`, begin, '🐍'); return;
      }
      snake = [head, ...body];
      if (eating) { score++; food = place(); c.good(); }
      draw();
    }
    [['left','⬅'], ['up','⬆'], ['down','⬇'], ['right','➡']].forEach(([d, t]) => { const b = c.el('button', 'btn', t); b.onclick = () => { turn(d); draw(); }; pad.append(b); });
    c.on(window, 'keydown', e => { const m = e.key.match(/^Arrow(\w+)$/); if (m) { e.preventDefault(); turn(m[1].toLowerCase()); draw(); } });
    c.swipe(canvas, d => { turn(d); draw(); });
    c.every(tick, 150);
    function begin() { snake = [[8,8], [7,8], [6,8]]; dir = DIRS.right; queue = []; score = 0; state = 'ready'; food = place(); draw(); }
    begin();
  }});

  App.add({ who, id: 'n2048', title: '2048', icon: '🧮', blurb: 'Double up', start(root, c) {
    const status = c.el('div', 'status'), grid = c.el('div', 'grid board2048'), fresh = c.el('button', 'btn', 'New game');
    root.append(status, grid, fresh);
    let cells, score, reached, over;
    const COLOURS = { 0:'#cbd5e1', 2:'#f8fafc', 4:'#fef3c7', 8:'#fdba74', 16:'#fb923c', 32:'#f87171', 64:'#ef4444', 128:'#fde047', 256:'#facc15', 512:'#a3e635', 1024:'#34d399', 2048:'#22d3ee' };
    function spawn() { const free = cells.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (free.length) cells[c.pick(free)] = Math.random() < 0.9 ? 2 : 4; }
    function lines(dir) {
      return [0,1,2,3].map(k => [0,1,2,3].map(j => dir === 'left' ? k*4+j : dir === 'right' ? k*4+3-j : dir === 'up' ? j*4+k : (3-j)*4+k));
    }
    function slide(board, dir) {
      const out = board.slice(); let gained = 0;
      lines(dir).forEach(line => {
        const v = line.map(i => board[i]).filter(Boolean), merged = [];
        for (let i = 0; i < v.length; i++) {
          if (v[i] === v[i+1]) { merged.push(v[i]*2); gained += v[i]*2; i++; } else merged.push(v[i]);
        }
        line.forEach((idx, j) => { out[idx] = merged[j] || 0; });
      });
      return { out, gained, moved: out.some((v, i) => v !== board[i]) };
    }
    function draw() {
      grid.innerHTML = '';
      cells.forEach(v => { const d = c.el('div', 'cell', v || ''); d.style.background = COLOURS[v] || '#a78bfa'; grid.append(d); });
      status.textContent = `Score ${score}${bestText(c.best())}`;
    }
    function move(dir) {
      if (over) return;
      const r = slide(cells, dir);
      if (!r.moved) return;
      cells = r.out; score += r.gained; spawn(); c.record(score, false);
      c.tone(r.gained ? 520 : 300, 0.05); draw();
      if (!reached && cells.includes(2048)) { reached = true; c.win('2048!', 'Amazing', begin); }
      else if (['left','right','up','down'].every(d => !slide(cells, d).moved)) { over = true; c.win('No moves left', `Score ${score}`, begin, '🧩'); }
    }
    c.on(window, 'keydown', e => { const m = e.key.match(/^Arrow(\w+)$/); if (m) { e.preventDefault(); move(m[1].toLowerCase()); } });
    c.swipe(grid, move);
    fresh.onclick = begin;
    function begin() { cells = Array(16).fill(0); score = 0; reached = false; over = false; spawn(); spawn(); draw(); }
    begin();
  }});

  App.add({ who, id: 'simon', title: 'Memory Lights', icon: '💡', blurb: 'Repeat the pattern', start(root, c) {
    const COLOURS = ['#22c55e', '#ef4444', '#facc15', '#3b82f6'], NOTES = [330, 262, 392, 523];
    const status = c.el('div', 'prompt'), info = c.el('div', 'status'), grid = c.el('div', 'pads'), go = c.el('button', 'btn on', 'Start');
    root.append(status, info, grid, go);
    let seq = [], pos = 0, listening = false;
    const pads = COLOURS.map((col, i) => { const b = c.el('button', 'pad'); b.style.background = col; b.setAttribute('aria-label', 'Light ' + (i+1)); b.onclick = () => tap(i); grid.append(b); return b; });
    function flash(i) { pads[i].classList.add('lit'); c.tone(NOTES[i], 0.3); c.wait(() => pads[i].classList.remove('lit'), 330); }
    function playRound() {
      listening = false; pos = 0; seq.push(c.rand(4));
      status.textContent = 'Watch…'; info.textContent = `Round ${seq.length}${bestText(c.best())}`;
      seq.forEach((s, i) => c.wait(() => flash(s), 600 + i * 520));
      c.wait(() => { listening = true; status.textContent = 'Your turn'; }, 600 + seq.length * 520);
    }
    function tap(i) {
      if (!listening) return;
      flash(i);
      if (i !== seq[pos]) { listening = false; c.bad(); go.disabled = false; c.win('Oops!', `You remembered ${seq.length - 1}`, begin, '💡'); return; }
      if (++pos === seq.length) { listening = false; c.record(seq.length, false); c.wait(playRound, 700); }
    }
    function begin() { seq = []; go.disabled = true; playRound(); }
    go.onclick = begin;
    status.textContent = 'Press Start';
  }});

  App.add({ who, id: 'four', title: 'Four in a Row', icon: '🔴', blurb: 'Beat the computer', start(root, c) {
    const W = 7, H = 6;
    const status = c.el('div', 'prompt'), grid = c.el('div', 'grid c4'), fresh = c.el('button', 'btn', 'New game');
    root.append(status, grid, fresh);
    let board, busy, over, game = 0;
    const drop = (col, p) => { for (let r = H - 1; r >= 0; r--) if (!board[r*W+col]) { board[r*W+col] = p; return r*W+col; } return -1; };
    function wins(i) {
      const p = board[i], r = Math.floor(i / W), col = i % W;
      return [[0,1], [1,0], [1,1], [1,-1]].some(([dr, dc]) => {
        let n = 1;
        [1, -1].forEach(s => { for (let k = 1; k < 4; k++) { const y = r + dr*k*s, x = col + dc*k*s; if (y < 0 || y >= H || x < 0 || x >= W || board[y*W+x] !== p) break; n++; } });
        return n >= 4;
      });
    }
    const open = () => [0,1,2,3,4,5,6].filter(x => !board[x]);
    const canWin = (col, p) => { const i = drop(col, p); const w = wins(i); board[i] = 0; return w; };
    function computer() {
      const cols = open();
      let pick = cols.find(x => canWin(x, 2));
      if (pick === undefined) pick = cols.find(x => canWin(x, 1));
      if (pick === undefined) {
        /* avoid moves that hand over a win, then prefer the centre */
        const safe = cols.filter(x => { const i = drop(x, 2); const bad = open().some(y => canWin(y, 1)); board[i] = 0; return !bad; });
        const pool = safe.length ? safe : cols;
        const weighted = pool.flatMap(x => Array(4 - Math.abs(3 - x)).fill(x));
        pick = c.pick(weighted);
      }
      return pick;
    }
    function draw() { [...grid.children].forEach((d, i) => { d.className = 'cell' + (board[i] ? ' p' + board[i] : ''); }); }
    function finish(i, p) {
      draw();
      if (wins(i)) { over = true; c.win(p === 1 ? 'You win!' : 'Computer wins', 'Four in a row', begin, p === 1 ? '🎉' : '🤖'); return true; }
      if (!open().length) { over = true; c.win('Draw', 'The board is full', begin, '🤝'); return true; }
      return false;
    }
    function play(col) {
      if (busy || over || board[col]) return;
      c.tone(440, 0.07);
      if (finish(drop(col, 1), 1)) return;
      busy = true; status.textContent = 'Computer is thinking…';
      const mine = game;
      c.wait(() => {
        if (mine !== game) return;
        if (!finish(drop(computer(), 2), 2)) status.textContent = 'Your turn (yellow)';
        busy = false;
      }, 500);
    }
    for (let i = 0; i < W * H; i++) { const b = c.el('button', 'cell'); b.setAttribute('aria-label', `Column ${i % W + 1}`); b.onclick = () => play(i % W); grid.append(b); }
    function begin() { game++; board = Array(W * H).fill(0); busy = false; over = false; status.textContent = 'Your turn (yellow)'; draw(); }
    fresh.onclick = begin;
    begin();
  }});
})();
