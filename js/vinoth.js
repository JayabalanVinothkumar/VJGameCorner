/* Grown-up games that work offline: chess and logic puzzles. */
(() => {
  const who = 'vinoth';
  const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const bestTime = v => v === null ? '' : ` · Best ${clock(v)}`;


  /* ---------- hand-drawn Staunton-style pieces, shaded like turned wood ---------- */
  const PIECE_PATHS = {
    p: ['M50 18a12 12 0 1 1 0 24a12 12 0 0 1 0-24z', 'M37 46Q50 40 63 46Q59 54 61 63Q71 70 75 84H25Q29 70 39 63Q41 54 37 46z', 'M33 46H67q4 0 4 4t-4 4H33q-4 0-4-4t4-4z'],
    r: ['M27 24h11v8h8v-8h8v8h8v-8h11v22l-6 6v20l9 9v7H24v-7l9-9V52l-6-6z'],
    b: ['M50 9a6 6 0 1 1 0 12a6 6 0 0 1 0-12z', 'M50 20C34 30 31 45 40 54Q43 57 38 62H62Q57 57 60 54C69 45 66 30 50 20z', 'M33 64H67q4 0 4 4t-4 4H33q-4 0-4-4t4-4z', 'M39 72Q45 78 36 85H64Q55 78 61 72z'],
    q: ['M17 30L30 64L34 36L43 60L50 24L57 60L66 36L70 64L83 30L79 71Q50 80 21 71z', 'M12 25a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z', 'M29 30a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z', 'M45 18a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z', 'M61 30a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z', 'M78 25a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z', 'M32 72Q50 80 68 72L65 82H35z'],
    k: ['M46 5h8v8h8v8h-8v9h-8v-9h-8v-8h8z', 'M50 32C30 33 20 52 31 65L36 70H64L69 65C80 52 70 33 50 32z', 'M33 70H67q4 0 4 4t-4 4H33q-4 0-4-4t4-4z', 'M37 79Q41 83 35 86H65Q59 83 63 79z'],
    n: ['M27 86C26 70 31 61 40 53C33 53 27 50 24 45L21 40C21 35 26 30 31 26L29 14L40 21C44 17 50 15 56 16C72 18 82 35 79 58C78 67 75 76 75 86z']
  };
  const BASE = 'M22 85H78q4 0 4 4v4H18v-4q0-4 4-4z';
  const DETAIL = { n: ['M31 44q6 2 10-3', 'M52 20Q66 26 68 44'], b: ['M52 28L58 36'], r: ['M27 46H73', 'M33 60H67'], q: [], k: [], p: [] };
  function sprite() {
    if (document.getElementById('cp-sprite')) return;
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.id = 'cp-sprite'; svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute';
    const grad = (id, stops) => `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    let out = '<defs>' + grad('cg-w', [[0, '#c9b48a'], [.35, '#fffaf0'], [.7, '#efe2c4'], [1, '#b9a278']]) + grad('cg-b', [[0, '#101010'], [.35, '#6a6a6a'], [.65, '#262626'], [1, '#050505']]) + '</defs>';
    for (const col of ['w', 'b']) {
      const stroke = col === 'w' ? '#4b3820' : '#000', det = col === 'w' ? '#8b6d40' : '#9a9a9a';
      for (const t of 'pnbrqk') {
        const body = PIECE_PATHS[t].map(d => `<path d="${d}"/>`).join('') + `<path d="${BASE}"/>`;
        const lines = DETAIL[t].map(d => `<path d="${d}" fill="none" stroke="${det}" stroke-width="1.6" stroke-linecap="round"/>`).join('');
        const eye = t === 'n' ? `<circle cx="42" cy="29" r="2.6" fill="${det}"/>` : '';
        const shine = `<path d="${PIECE_PATHS[t][0]}" fill="none"/>`;
        out += `<symbol id="cp-${col}${t}" viewBox="0 0 100 100"><g fill="url(#cg-${col})" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round">${body}</g>${lines}${eye}${shine}</symbol>`;
      }
    }
    svg.innerHTML = out; document.body.append(svg);
  }
  const pieceSVG = p => `<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#cp-${Chess.colourOf(p)}${p.toLowerCase()}"/></svg>`;

  /* Moving pieces on any board: drag a piece, or tap it and then tap a square.
     game: active(), own(i), selected(), targets(), select(i), move(from, to), redraw() */
  function boardInput(c, grid, squares, game) {
    let start = null, svg = null, over = -1;
    const at = e => {
      const r = grid.getBoundingClientRect(), size = grid.clientWidth / 8;
      const x = Math.floor((e.clientX - r.left - grid.clientLeft) / size), y = Math.floor((e.clientY - r.top - grid.clientTop) / size);
      return x < 0 || x > 7 || y < 0 || y > 7 ? -1 : y * 8 + x;
    };
    const mark = i => { if (over >= 0) squares[over].classList.remove('over'); over = i; if (i >= 0) squares[i].classList.add('over'); };
    function tap(i, again) {
      if (i < 0) return;
      if (game.targets().includes(i)) game.move(game.selected(), i);
      else game.select(game.own(i) && !again ? i : -1);
    }
    c.on(grid, 'pointerdown', e => {
      const i = at(e);
      if (i < 0 || start || !game.active()) return;
      e.preventDefault();
      try { grid.setPointerCapture(e.pointerId); } catch (err) { /* synthetic event */ }
      const target = game.targets().includes(i), again = game.selected() === i;
      start = { i, id: e.pointerId, x: e.clientX, y: e.clientY, target, again, drag: false };
      if (!target && game.own(i) && !again) game.select(i);
      svg = !target && game.own(i) ? squares[i].querySelector('svg') : null;
    });
    c.on(grid, 'pointermove', e => {
      if (!start || e.pointerId !== start.id || !svg) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.drag && Math.hypot(dx, dy) < 8) return;
      start.drag = true; squares[start.i].classList.add('dragging');
      svg.style.transform = `translate(${dx}px, ${dy - (e.pointerType === 'touch' ? 26 : 0)}px) scale(${e.pointerType === 'touch' ? 1.5 : 1.15})`;
      const j = at(e); mark(game.targets().includes(j) ? j : -1);
    });
    const end = e => {
      if (!start || e.pointerId !== start.id) return;
      const s = start, j = e.type === 'pointerup' ? at(e) : -1;
      start = svg = null; mark(-1); squares[s.i].classList.remove('dragging');
      if (!game.active()) return game.redraw();
      if (!s.drag) { if (e.type === 'pointerup') { if (s.target) game.move(game.selected(), s.i); else if (s.again || !game.own(s.i)) tap(s.i, s.again); } return; }
      if (game.targets().includes(j)) game.move(s.i, j); else game.redraw();
    };
    c.on(grid, 'pointerup', end); c.on(grid, 'pointercancel', end);
    squares.forEach((b, i) => { b.onclick = e => { if (e.detail === 0 && game.active()) tap(i, game.selected() === i); }; });   // keyboard and VoiceOver
  }
  App.chessArt = { sprite, pieceSVG, boardInput };

  App.add({ who, id: 'chess', title: 'Chess', icon: '♞', blurb: 'You vs computer', start(root, c) {
    const LEVELS = [['Casual', 1, 120], ['Club', 2, 25], ['Strong', 3, 0]];
    let level = 1, state, history, undoStack, selected = -1, last, busy, over, game = 0, targets = [];
    sprite(); document.body.classList.add('woodmode'); c.leave(() => document.body.classList.remove('woodmode'));
    const wood = c.el('div', 'chesswood'), levels = c.el('div', 'row'), status = c.el('div', 'prompt chessbubble'), grid = c.el('div', 'grid chess'), promo = c.el('div', 'row'), row = c.el('div', 'row');
    const undo = c.el('button', 'btn', '↩ Take back'), fresh = c.el('button', 'btn', 'New game');
    row.append(undo, fresh); wood.append(levels, status, grid, promo, row); root.append(wood);
    LEVELS.forEach(([name], i) => { const b = c.el('button', 'btn', name); b.onclick = () => { level = i; paintLevels(); save(); }; levels.append(b); });
    const paintLevels = () => [...levels.children].forEach((b, i) => b.classList.toggle('on', i === level));
    const squares = Array.from({ length: 64 }, (_, i) => {
      const b = c.el('button', 'cell'); b.type = 'button'; b.setAttribute('aria-label', 'abcdefgh'[i % 8] + (8 - (i >> 3)));
      if (i % 8 === 0) b.dataset.rank = 8 - (i >> 3); if (i >> 3 === 7) b.dataset.file = 'abcdefgh'[i % 8];
      grid.append(b); return b;
    });
    const save = () => c.keep(over ? null : { state, history, undoStack: undoStack.slice(-30), last, level });

    /* the opponent thinks in a worker; without one it thinks right here */
    let worker = null;
    try { worker = new Worker('js/chess-worker.js'); worker.onerror = () => { worker = null; if (busy) reply(); }; c.leave(() => worker && worker.terminate()); } catch (e) { worker = null; }

    function draw() {
      targets = selected >= 0 ? Chess.moves(state).filter(m => m.from === selected).map(m => m.to) : [];
      squares.forEach((b, i) => {
        const p = state.board[i];
        b.className = 'cell' + (((i >> 3) + i) % 2 ? ' dark' : '') + (p ? ' ' + Chess.colourOf(p) : '') +
          (last && (last.from === i || last.to === i) ? ' last' : '') + (i === selected ? ' sel' : '') + (targets.includes(i) ? ' target' : '') + (p && targets.includes(i) ? ' cap' : '');
        b.innerHTML = p ? pieceSVG(p) : '';
      });
      undo.disabled = !undoStack.length;
    }
    /* what the position means for the player; returns false when the game is finished */
    function judge() {
      const st = Chess.status(state, history), draws = { stalemate: 'Stalemate', fifty: 'Fifty-move rule', repetition: 'Threefold repetition', material: 'Not enough material' };
      if (st === 'checkmate' || draws[st]) {
        over = true; save();
        const won = st === 'checkmate' && state.turn === 'b';
        status.textContent = draws[st] ? 'Draw' : 'Checkmate';
        c.wait(() => c.win(draws[st] ? 'Draw' : won ? 'You win!' : 'Checkmate', draws[st] || (won ? 'Well played' : 'The computer wins'), begin, draws[st] ? '🤝' : won ? '🎉' : '🤖'), 700);
        return false;
      }
      status.textContent = (st === 'check' ? 'Check! ' : '') + (state.turn === 'w' ? 'White to move' : 'Thinking…');
      return true;
    }
    function commit(m) {
      history.push(Chess.key(state)); state = Chess.apply(state, m); last = m; selected = -1; c.tone(state.turn === 'b' ? 440 : 330, 0.07); draw();
      const going = judge();
      if (going) { save(); if (state.turn === 'b') reply(); }
    }
    function reply() {
      busy = true;
      const mine = game, [, depth, noise] = LEVELS[level], began = Date.now();
      const answer = m => c.wait(() => { if (mine !== game || !busy) return; busy = false; commit(m); }, Math.max(0, 350 - (Date.now() - began)));
      if (worker) { worker.onmessage = e => { if (e.data.id === mine) answer(e.data.move); }; worker.postMessage({ id: mine, state, depth, noise, history }); }
      else c.wait(() => { if (mine === game) answer(Chess.best(state, depth, noise, history)); }, 60);
    }
    function move(from, to) {
      const options = Chess.moves(state).filter(m => m.from === from && m.to === to);
      const go = m => { promo.innerHTML = ''; undoStack.push({ state, history: history.slice(), last }); commit(m); };
      promo.innerHTML = '';
      if (options.length === 1) return go(options[0]);
      draw(); status.textContent = 'Choose a piece';
      options.forEach(m => { const b = c.el('button', 'btn big promo'); b.setAttribute('aria-label', { q: 'queen', r: 'rook', b: 'bishop', n: 'knight' }[m.promo]); b.innerHTML = pieceSVG(m.promo.toUpperCase()); b.onclick = () => go(m); promo.append(b); });
    }
    boardInput(c, grid, squares, {
      active: () => !busy && !over && state.turn === 'w' && !promo.children.length,
      own: i => Chess.colourOf(state.board[i]) === 'w', selected: () => selected, targets: () => targets, move, redraw: draw,
      select(i) { selected = i; if (i >= 0) c.tone(520, 0.04); draw(); }
    });
    undo.onclick = () => {
      if (!undoStack.length) return;
      game++; busy = false; over = false; ({ state, history, last } = undoStack.pop()); selected = -1; promo.innerHTML = '';
      draw(); judge(); save();
    };
    function begin() {
      game++; state = Chess.fromFen(Chess.START); history = []; undoStack = []; selected = -1; last = null; busy = false; over = false; promo.innerHTML = '';
      paintLevels(); draw(); judge(); save();
    }
    fresh.onclick = begin;
    const old = c.kept();
    if (old && old.state) {   // continue where the last game stopped
      ({ state, history, undoStack, last, level } = old); busy = over = false;
      paintLevels(); draw(); if (judge() && state.turn === 'b') reply();
    } else begin();
  }});

  /* ---------- Sudoku ---------- */
  function candidates(g, i) {
    const r = Math.floor(i / 9), col = i % 9, used = new Set();
    for (let k = 0; k < 9; k++) {
      used.add(g[r * 9 + k]); used.add(g[k * 9 + col]);
      used.add(g[(r - r % 3 + Math.floor(k / 3)) * 9 + col - col % 3 + k % 3]);
    }
    return [1,2,3,4,5,6,7,8,9].filter(n => !used.has(n));
  }
  /* Counts solutions up to `limit`, filling the most constrained cell first.
     With `shuffle` it builds a random full grid and leaves it filled in `g`. */
  function solve(g, limit, shuffle) {
    let at = -1, opts = null;
    for (let i = 0; i < 81; i++) if (!g[i]) {
      const o = candidates(g, i);
      if (!opts || o.length < opts.length) { at = i; opts = o; if (o.length < 2) break; }
    }
    if (at < 0) return 1;
    let found = 0;
    for (const n of shuffle ? shuffle(opts) : opts) {
      g[at] = n;
      found += solve(g, limit - found, shuffle);
      if (found >= limit) { if (!shuffle) g[at] = 0; return found; }
      g[at] = 0;
    }
    return found;
  }

  App.add({ who, id: 'sudoku', title: 'Sudoku', icon: '🔢', blurb: 'One true solution', start(root, c) {
    const LEVELS = [['Easy', 40], ['Medium', 32], ['Hard', 26]];
    let level = 1, grid, given, solution, selected, seconds, done;
    const levels = c.el('div', 'row'), status = c.el('div', 'status'), board = c.el('div', 'grid sudoku'), pad = c.el('div', 'keys');
    root.append(levels, status, board, pad);
    LEVELS.forEach(([name], i) => { const b = c.el('button', 'btn', name); b.onclick = () => { level = i; begin(); }; levels.append(b); });
    const cells = Array.from({ length: 81 }, (_, i) => { const b = c.el('button', 'cell'); b.onclick = () => { selected = i; draw(); }; board.append(b); return b; });
    const clash = i => grid[i] && grid.some((v, j) => j !== i && v === grid[i] &&
      (j % 9 === i % 9 || Math.floor(j / 9) === Math.floor(i / 9) || (Math.floor(j / 27) === Math.floor(i / 27) && Math.floor(j % 9 / 3) === Math.floor(i % 9 / 3))));
    const info = () => { status.textContent = `⏱ ${clock(seconds)}${bestTime(c.bestFor('.' + level))}`; };
    function draw() {
      cells.forEach((b, i) => {
        b.textContent = grid[i] || '';
        b.className = 'cell' + (given[i] ? ' given' : '') + (i === selected ? ' sel' : '') + (clash(i) ? ' bad' : '');
        b.dataset.answer = solution[i];
      });
    }
    function put(n) {
      if (done || selected < 0 || given[selected]) return;
      grid[selected] = n; draw();
      if (grid.every((v, i) => v === solution[i])) { done = true; c.record(seconds, true, '.' + level); c.win('Solved!', `Time ${clock(seconds)}`, begin); }
    }
    [1,2,3,4,5,6,7,8,9].forEach(n => { const b = c.el('button', 'key', n); b.onclick = () => put(n); pad.append(b); });
    const erase = c.el('button', 'key', '⌫'); erase.onclick = () => put(0); pad.append(erase);
    c.on(window, 'keydown', e => {
      if (/^[1-9]$/.test(e.key)) put(+e.key);
      if (e.key === 'Backspace' || e.key === 'Delete') put(0);
    });
    c.every(() => { if (!done) { seconds++; info(); } }, 1000);
    function begin() {
      [...levels.children].forEach((b, i) => b.classList.toggle('on', i === level));
      solution = Array(81).fill(0); solve(solution, 1, c.shuffle);
      grid = solution.slice();
      let clues = 81;
      for (const i of c.shuffle([...Array(81).keys()])) {
        if (clues <= LEVELS[level][1]) break;
        const keep = grid[i]; grid[i] = 0;
        if (solve(grid.slice(), 2) === 1) clues--; else grid[i] = keep;
      }
      given = grid.map(Boolean); selected = -1; seconds = 0; done = false; info(); draw();
    }
    begin();
  }});

  App.add({ who, id: 'mines', title: 'Minesweeper', icon: '💣', blurb: 'Safe first tap', start(root, c) {
    const LEVELS = [['Easy', 8, 10], ['Medium', 10, 18], ['Hard', 12, 30]];
    let level = 0, N, M, cells, mines, open, flags, seconds, state, flagging = false;
    const levels = c.el('div', 'row'), status = c.el('div', 'status'), board = c.el('div', 'grid mines'), mode = c.el('button', 'btn');
    root.append(levels, status, board, mode);
    LEVELS.forEach(([name], i) => { const b = c.el('button', 'btn', name); b.onclick = () => { level = i; begin(); }; levels.append(b); });
    const paintMode = () => { mode.textContent = flagging ? '🚩 Flag mode' : '⛏️ Dig mode'; mode.classList.toggle('on', flagging); };
    mode.onclick = () => { flagging = !flagging; paintMode(); };
    const near = i => {
      const r = Math.floor(i / N), col = i % N, out = [];
      for (let y = r - 1; y <= r + 1; y++) for (let x = col - 1; x <= col + 1; x++) if (y >= 0 && y < N && x >= 0 && x < N && y * N + x !== i) out.push(y * N + x);
      return out;
    };
    const info = () => { status.textContent = `💣 ${M - flags.size} · ⏱ ${clock(seconds)}${bestTime(c.bestFor('.' + level))}`; };
    function draw(reveal) {
      cells.forEach((b, i) => {
        const shown = open.has(i) || (reveal && mines.has(i));
        b.className = 'cell' + (shown ? ' open' : '');
        const n = near(i).filter(j => mines.has(j)).length;
        b.textContent = shown ? (mines.has(i) ? '💣' : n || '') : flags.has(i) ? '🚩' : '';
        b.style.color = ['', '#2563eb', '#16a34a', '#dc2626', '#7c3aed', '#b45309', '#0891b2', '#000', '#000'][n];
      });
      info();
    }
    function flag(i) { if (open.has(i) || state === 'over') return; flags.has(i) ? flags.delete(i) : flags.add(i); draw(); }
    function dig(i) {
      if (state === 'over' || flags.has(i) || open.has(i)) return;
      if (state === 'new') {
        const safe = new Set([i, ...near(i)]);
        mines = new Set(c.shuffle([...Array(N * N).keys()].filter(j => !safe.has(j))).slice(0, M));
        board.dataset.mines = [...mines].join(',');
        state = 'run';
      }
      if (mines.has(i)) { state = 'over'; c.bad(); draw(true); c.win('Boom!', 'Try again', begin, '💥'); return; }
      const todo = [i];
      while (todo.length) {
        const j = todo.pop();
        if (open.has(j)) continue;
        open.add(j); flags.delete(j);
        if (!near(j).some(k => mines.has(k))) todo.push(...near(j).filter(k => !open.has(k)));
      }
      c.tone(520, 0.04); draw();
      if (open.size === N * N - M) { state = 'over'; c.record(seconds, true, '.' + level); c.win('Field cleared!', `Time ${clock(seconds)}`, begin); }
    }
    c.every(() => { if (state === 'run') { seconds++; info(); } }, 1000);
    function begin() {
      [...levels.children].forEach((b, i) => b.classList.toggle('on', i === level));
      [, N, M] = LEVELS[level]; mines = new Set(); open = new Set(); flags = new Set(); seconds = 0; state = 'new';
      board.innerHTML = ''; board.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
      cells = Array.from({ length: N * N }, (_, i) => {
        const b = c.el('button', 'cell');
        b.onclick = () => flagging ? flag(i) : dig(i);
        b.oncontextmenu = e => { e.preventDefault(); flag(i); };
        board.append(b); return b;
      });
      draw();
    }
    paintMode(); begin();
  }});

  App.add({ who, id: 'wordguess', title: 'Five Letters', icon: '🟩', blurb: 'Six guesses', start(root, c) {
    const status = c.el('div', 'status'), board = c.el('div', 'grid'), keys = c.el('div', 'keys');
    board.classList.add('guesses');
    root.append(status, board, keys);
    let answer, guess, row, over, cells;
    function score(g) {
      const res = Array(5).fill('miss'), left = {};
      for (let i = 0; i < 5; i++) if (g[i] === answer[i]) res[i] = 'hit'; else left[answer[i]] = (left[answer[i]] || 0) + 1;
      for (let i = 0; i < 5; i++) if (res[i] !== 'hit' && left[g[i]]) { res[i] = 'near'; left[g[i]]--; }
      return res;
    }
    const paint = () => { for (let i = 0; i < 5; i++) cells[row * 5 + i].textContent = (guess[i] || '').toUpperCase(); };
    function press(k) {
      if (over) return;
      if (k === '⌫') { guess = guess.slice(0, -1); paint(); return; }
      if (k !== 'Enter') { if (guess.length < 5) { guess += k; paint(); } return; }
      if (guess.length < 5) { status.textContent = 'Five letters needed'; return; }
      if (!WORDS5_ALLOWED.has(guess)) { status.textContent = 'Not in the word list'; c.bad(); return; }
      status.textContent = '';
      const rank = { miss: 1, near: 2, hit: 3 };
      score(guess).forEach((s, i) => {
        cells[row * 5 + i].className = 'cell key ' + s;
        const b = [...keys.children].find(x => x.textContent === guess[i].toUpperCase());
        const old = ['hit','near','miss'].find(x => b.classList.contains(x));
        if (!old || rank[s] > rank[old]) { b.classList.remove('hit','near','miss'); b.classList.add(s); }
      });
      if (guess === answer) { over = true; c.win('Got it!', `${answer.toUpperCase()} in ${row + 1}`, begin); return; }
      row++; guess = '';
      if (row === 6) { over = true; c.win('Not this time', `The word was ${answer.toUpperCase()}`, begin, '📖'); }
    }
    function begin() {
      answer = c.pick(WORDS5_ANSWERS); guess = ''; row = 0; over = false; status.textContent = 'Green: right spot · Yellow: wrong spot';
      board.innerHTML = ''; board.dataset.answer = answer;
      cells = Array.from({ length: 30 }, () => { const d = c.el('div', 'cell'); board.append(d); return d; });
      keys.innerHTML = '';
      [...'QWERTYUIOPASDFGHJKL', 'Enter', ...'ZXCVBNM', '⌫'].forEach(k => {
        const b = c.el('button', 'key', k); b.onclick = () => press(k.length === 1 && k !== '⌫' ? k.toLowerCase() : k); keys.append(b);
      });
    }
    c.on(window, 'keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); press('Enter'); }
      else if (e.key === 'Backspace') press('⌫');
      else if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey) press(e.key.toLowerCase());
    });
    begin();
  }});

  App.add({ who, id: 'nonogram', title: 'Nonogram', icon: '🧩', blurb: '10×10 picture logic', start(root, c) {
    const N = 10;
    const status = c.el('div', 'status'), board = c.el('div', 'nono'), row = c.el('div', 'row');
    const mode = c.el('button', 'btn'), fresh = c.el('button', 'btn', 'New puzzle');
    row.append(mode, fresh); root.append(status, board, row);
    let marks, rowClues, colClues, cells, rowEls, colEls, crossing = false, done;
    const runs = line => { const out = []; let n = 0; for (const v of [...line, 0]) { if (v === 1) n++; else if (n) { out.push(n); n = 0; } } return out.length ? out : [0]; };
    const same = (a, b) => a.join() === b.join();
    const rowOf = (g, r) => g.slice(r * N, r * N + N), colOf = (g, x) => Array.from({ length: N }, (_, r) => g[r * N + x]);
    const paintMode = () => { mode.textContent = crossing ? '✖ Cross mode' : '■ Fill mode'; mode.classList.toggle('on', crossing); };
    mode.onclick = () => { crossing = !crossing; paintMode(); };
    function draw() {
      cells.forEach((b, i) => { b.className = 'cell' + (marks[i] === 1 ? ' fill' : ''); b.textContent = marks[i] === 2 ? '✖' : ''; });
      let all = true;
      for (let k = 0; k < N; k++) {
        const r = same(runs(rowOf(marks, k)), rowClues[k]), x = same(runs(colOf(marks, k)), colClues[k]);
        rowEls[k].classList.toggle('done', r); colEls[k].classList.toggle('done', x);
        all = all && r && x;
      }
      if (all && !done) { done = true; c.win('Solved!', 'Every clue matches', begin); }
    }
    function tap(i, cross) {
      if (done) return;
      const want = cross ? 2 : 1;
      marks[i] = marks[i] === want ? 0 : want; c.tone(want === 1 ? 480 : 320, 0.04); draw();
    }
    function begin() {
      /* any grid that satisfies all the clues counts as solved */
      const solution = Array.from({ length: N * N }, () => Math.random() < 0.58 ? 1 : 0);
      rowClues = Array.from({ length: N }, (_, k) => runs(rowOf(solution, k)));
      colClues = Array.from({ length: N }, (_, k) => runs(colOf(solution, k)));
      marks = Array(N * N).fill(0); done = false; board.innerHTML = ''; board.dataset.solution = solution.join('');
      status.textContent = 'Numbers show the blocks of filled squares in each row and column';
      const clue = (list, cls) => { const d = c.el('div', 'clue ' + cls); list.forEach(n => d.append(c.el('span', '', n))); board.append(d); return d; };
      board.append(c.el('div'));
      colEls = colClues.map(l => clue(l, 'top'));
      rowEls = []; cells = [];
      for (let r = 0; r < N; r++) {
        rowEls.push(clue(rowClues[r], 'left'));
        for (let x = 0; x < N; x++) {
          const i = r * N + x, b = c.el('button', 'cell');
          b.onclick = () => tap(i, crossing);
          b.oncontextmenu = e => { e.preventDefault(); tap(i, true); };
          cells.push(b); board.append(b);
        }
      }
      draw();
    }
    fresh.onclick = begin;
    paintMode(); begin();
  }});

  App.add({ who, id: 'fifteen', title: '15 Puzzle', icon: '🔳', blurb: 'Slide into order', start(root, c) {
    const status = c.el('div', 'status'), board = c.el('div', 'grid fifteen'), fresh = c.el('button', 'btn', 'Shuffle');
    root.append(status, board, fresh);
    let tiles, moves, done;
    const adjacent = (a, b) => Math.abs(Math.floor(a / 4) - Math.floor(b / 4)) + Math.abs(a % 4 - b % 4) === 1;
    const solved = () => tiles.every((v, i) => v === (i + 1) % 16);
    function draw() {
      board.innerHTML = '';
      tiles.forEach((v, i) => { const b = c.el('button', 'cell' + (v ? '' : ' gap'), v || ''); b.onclick = () => tap(i); board.append(b); });
      status.textContent = `Moves ${moves}${c.best() === null ? '' : ` · Best ${c.best()}`}`;
    }
    function tap(i) {
      const gap = tiles.indexOf(0);
      if (done || !adjacent(i, gap)) return;
      [tiles[i], tiles[gap]] = [tiles[gap], tiles[i]]; moves++; c.tone(400, 0.04); draw();
      if (solved()) { done = true; c.record(moves, true); c.win('Solved!', `${moves} moves`, begin); }
    }
    function begin() {
      /* shuffling with legal slides guarantees the puzzle can be solved */
      tiles = [...Array(16).keys()].map(i => (i + 1) % 16);
      let gap = 15, prev = -1;
      for (let n = 0; n < 200 || solved(); n++) {
        const next = c.pick([...Array(16).keys()].filter(i => adjacent(i, gap) && i !== prev));
        [tiles[gap], tiles[next]] = [tiles[next], tiles[gap]]; prev = gap; gap = next;
      }
      moves = 0; done = false; draw();
    }
    fresh.onclick = begin;
    begin();
  }});
})();
