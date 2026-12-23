/* Grown-up games that work offline: chess with a coach that rates every move, and logic puzzles. */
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

  /* twelve opponents: first the small engine in js/chess-engine.js (depth, carelessness), then Stockfish (skill, depth) */
  const FOES = [['Sleepy Pawn', 1, 260], ['Young Pawn', 1, 110], ['Pawn Captain', 2, 110], ['Wild Knight', 2, 45], ['Clever Knight', 2, 0], ['Quiet Bishop', 3, 25], ['Sharp Bishop', 3, 0], ['Strong Rook', 'sf', 9, 9], ['Iron Rook', 'sf', 12, 10], ['The Queen', 'sf', 15, 12], ['The King', 'sf', 18, 13], ['Grandmaster', 'sf', 20, 15]];
  App.add({ who, id: 'chess', title: 'Chess', icon: '♞', blurb: '12 opponents, every move rated', levels: FOES.length, goal: i => `beat ${FOES[i][0]}`, start(root, c) {
    const FOE = FOES[c.level], BAD = ['inaccuracy', 'miss', 'mistake', 'blunder'];
    let state, history, undoStack, log, selected = -1, last, busy, over, game = 0, targets = [], helps = 0, coach = true, brain = null, base = null, mark = null, was = null;
    sprite(); document.body.classList.add('woodmode'); c.leave(() => document.body.classList.remove('woodmode'));
    const wood = c.el('div', 'chesswood play'), side = c.el('div', 'cside'), bubble = c.el('div', 'coach'), bar = c.el('div', 'evalbar'), wrap = c.el('div', 'boardwrap'), grid = c.el('div', 'grid chess'), over2 = c.el('div', 'boardover'), promo = c.el('div', 'row'), moves = c.el('div', 'mlog'), row = c.el('div', 'row');
    const btn = (t, fn) => { const b = c.el('button', 'btn', t); b.type = 'button'; b.onclick = fn; row.append(b); return b; };
    const undo = btn('↩ Take back', takeBack), hint = btn('💡 Hint', showHint), fresh = btn('⟳ New', begin), eye = btn('🎓 Coach', () => { coach = !coach; c.keep({ ...c.kept(), coach }); base = null; mark = null; paintSide(); draw(); prepare(); });
    bar.append(c.el('i'), c.el('b')); wrap.append(grid, over2); side.append(bubble, moves, promo, row); wood.append(bar, wrap, side); root.append(wood);
    const squares = Array.from({ length: 64 }, (_, i) => { const b = c.el('button', 'cell'); b.type = 'button'; b.setAttribute('aria-label', Coach.sq(i)); if (i % 8 === 0) b.dataset.rank = 8 - (i >> 3); if (i >> 3 === 7) b.dataset.file = 'abcdefgh'[i % 8]; grid.append(b); return b; });
    const save = () => c.keep(over ? { v: 2, coach } : { v: 2, coach, state, history, undoStack: undoStack.slice(-30), last, level: c.level, log, helps });

    /* the small engine thinks in a worker; without one it thinks right here */
    let worker = null; try { worker = new Worker('js/chess-worker.js'); worker.onerror = () => { worker = null; if (busy) reply(); }; c.leave(() => worker && worker.terminate()); } catch (e) { worker = null; }
    try { brain = Coach.start(c, () => { brain = null; base = null; paintSide(); }); } catch (e) { brain = null; }

    /* ---------- drawing ---------- */
    function say(html, kind) { bubble.innerHTML = html; bubble.style.setProperty('--c', kind ? Coach.RATING[kind][2] : '#8a8580'); bubble.dataset.kind = kind || ''; }
    const plain = t => say(`<em class="face">${['♙', '♙', '♙', '♘', '♘', '♗', '♗', '♖', '♖', '♕', '♔', '♚'][c.level]}</em><span><b>${t}</b></span>`);
    function draw() {
      targets = selected >= 0 ? Chess.moves(state).filter(m => m.from === selected).map(m => m.to) : [];
      squares.forEach((b, i) => {
        const p = state.board[i]; b.className = 'cell' + (((i >> 3) + i) % 2 ? ' dark' : '') + (p ? ' ' + Chess.colourOf(p) : '') + (last && (last.from === i || last.to === i) ? ' last' : '') + (i === selected ? ' sel' : '') + (targets.includes(i) ? ' target' : '') + (p && targets.includes(i) ? ' cap' : ''); b.innerHTML = p ? pieceSVG(p) : '';
      });
      undo.disabled = !undoStack.length; hint.disabled = !brain || over; paintMark(); paintLog();
    }
    /* the badge on the square, and the arrow of the better move */
    function paintMark(arrow) {
      over2.innerHTML = ''; const at = i => [(i % 8 + .5) * 12.5, ((i >> 3) + .5) * 12.5];
      if (arrow) { const [x1, y1] = at(arrow[0]), [x2, y2] = at(arrow[1]), d = Math.hypot(x2 - x1, y2 - y1), k = (d - 4.6) / d; over2.innerHTML = `<svg viewBox="0 0 100 100"><defs><marker id="ah" viewBox="0 0 10 10" refX="3" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L10 5 0 10z" fill="#7fb04a"/></marker></defs><path d="M${x1} ${y1}L${x1 + (x2 - x1) * k} ${y1 + (y2 - y1) * k}" stroke="#7fb04a" stroke-width="2.4" stroke-linecap="round" opacity=".88" marker-end="url(#ah)"/></svg>`; }
      if (!mark) return; const [icon, , col] = Coach.RATING[mark.kind], b = c.el('i', 'mvbadge', icon); b.style.setProperty('--c', col); b.style.left = Math.min(95.5, (mark.to % 8 + 1) * 12.5 - 1.2) + '%'; b.style.top = Math.max(3.5, (mark.to >> 3) * 12.5 + 1.2) + '%'; over2.append(b);
      [mark.from, mark.to].forEach(i => { squares[i].classList.add('rated'); squares[i].style.setProperty('--c', col); }); over2.dataset.kind = mark.kind;
    }
    function paintLog() {
      moves.innerHTML = ''; const from = Math.max(0, (log.length + log.length % 2) - 14);
      log.slice(from).forEach((m, k) => { const i = from + k; if (i % 2 === 0) moves.append(c.el('small', '', `${i / 2 + 1}.`)); const s = c.el('span', '', Coach.pretty(m.san)); if (m.kind) { const b = c.el('i', '', Coach.RATING[m.kind][0]); b.style.background = Coach.RATING[m.kind][2]; s.append(b); } moves.append(s); });
    }
    function paintSide() { eye.classList.toggle('on', coach && !!brain); eye.disabled = !brain; bar.classList.toggle('off', !coach || !brain); }
    function paintEval(e) { if (!e) return; const w = Coach.chance(e); bar.firstChild.style.width = w + '%'; bar.lastChild.textContent = Coach.label(e); bar.classList.toggle('low', w < 50); bar.dataset.eval = Coach.label(e); }

    /* ---------- the coach ---------- */
    /* looks at the position while the player is still thinking, so that the rating appears at once */
    function prepare() {
      if (!brain || !coach || over || state.turn !== 'w' || !Chess.moves(state).length) return; const s = state, mine = game; if (base && base.s === s) return; brain.clear();
      base = { s, job: brain.ask(s, { depth: 15, multi: 3 }).catch(() => null) }; base.job.then(r => { if (r && r.lines[0] && mine === game && state === s) paintEval(r.lines[0]); });
    }
    async function review(s, m) {
      if (!base || base.s !== s) { const old = state; state = s; prepare(); state = old; } if (!base) return null; brain.hurry(11); const b = await base.job; if (!b || !b.lines[0] || !brain) return null;
      const n = Chess.apply(s, m); let after; if (!Chess.moves(n).length) after = Chess.inCheck(n) ? { mate: 1 } : { cp: 0 };
      else { after = b.lines.find(l => l.pv[0] === Coach.uci(m)); if (!after) { const r = await brain.ask(n, { depth: 13, ms: 1300 }).catch(() => null); if (!r || !r.lines[0]) return null; after = Coach.flip(r.lines[0]); } }
      const swing = was === null ? 0 : Math.max(0, Coach.chance(b.lines[0]) - was), r = Coach.rate(s, m, b.lines, after, swing); was = Coach.chance(after); return { ...r, best: b.lines[0] };
    }
    function verdict(s, m, r) {
      const [icon, , , text] = Coach.RATING[r.kind], bad = BAD.includes(r.kind), top = r.best.pv && Chess.moves(s).find(x => Coach.uci(x) === r.best.pv[0]);
      mark = { ...m, kind: r.kind }; draw(); if (bad && top) paintMark([top.from, top.to]); paintEval(r.after);
      say(`<em>${icon}</em><span><b>${Coach.pretty(Coach.san(s, m))} ${text}</b><small>${r.name ? r.name : bad && top ? `Better: ${Coach.pretty(Coach.san(s, top))}` : ''}</small></span><u>${Coach.label(r.after)}</u>`, r.kind);
      ({ brilliant: () => { c.tone(784, .1); c.tone(1047, .1, .1); c.tone(1319, .25, .2); }, great: () => c.good(), blunder: () => c.bad(), mistake: () => c.tone(220, .15) }[r.kind] || (() => {}))();
      return bad ? 2100 : r.kind === 'book' ? 500 : 900;
    }
    const mine = () => log.filter((m, i) => i % 2 === 0 && m.kind);
    function report() {
      const list = mine(); if (!list.length) return ''; const acc = Math.round(list.reduce((n, m) => n + m.acc, 0) / list.length * 10) / 10, n = k => list.filter(m => m.kind === k).length;
      return `Accuracy ${acc}%` + ['brilliant', 'great', 'best', 'mistake', 'miss', 'blunder'].filter(n).map(k => ` · ${n(k)} ${Coach.RATING[k][0]}`).join('');
    }

    /* ---------- the game ---------- */
    /* what the position means for the player; returns false when the game is finished */
    function judge(quiet) {
      const st = Chess.status(state, history), draws = { stalemate: 'Stalemate', fifty: 'Fifty-move rule', repetition: 'Threefold repetition', material: 'Not enough material' };
      if (st === 'checkmate' || draws[st]) {
        over = true; save(); const won = st === 'checkmate' && state.turn === 'b', text = report();
        c.wait(() => won ? c.passed(helps === 0 ? 3 : helps < 3 ? 2 : 1, 'Checkmate!', text || `You beat ${FOE[0]}`) : c.failed(draws[st] ? 'Draw' : 'Checkmate', (draws[st] ? draws[st] + ' · ' : '') + (text || `${FOE[0]} wins`), draws[st] ? '🤝' : '♚'), 1500); return false;
      }
      if (!quiet) plain((st === 'check' ? 'Check! ' : '') + (state.turn === 'w' ? 'White to move' : `${FOE[0]} is thinking…`)); return true;
    }
    function apply(m) { history.push(Chess.key(state)); log.push({ san: Coach.san(state, m) }); state = Chess.apply(state, m); last = m; selected = -1; c.tone(state.turn === 'b' ? 440 : 330, .07); }
    async function commit(m) {   // the player's move
      const s = state, id = game; apply(m); busy = true; mark = null; draw(); save(); let pause = 0;
      if (coach && brain) {
        plain('Looking at your move…'); let r = null; try { r = await review(s, m); } catch (e) { r = null; } if (id !== game || !c.alive()) return;
        if (r) { Object.assign(log[log.length - 1], { kind: r.kind, acc: r.acc }); pause = verdict(s, m, r); }
      }
      if (!judge(!!mark)) return; save(); c.wait(() => { if (id === game) reply(); }, pause);
    }
    function reply() {
      busy = true; const id = game, began = Date.now(), done = m => c.wait(() => { if (id !== game || !busy) return; busy = false; apply(m); if (!over) paintMark(); draw(); if (judge(!!mark)) { save(); prepare(); if (mark) { const st = Chess.inCheck(state); if (st) plain('Check! White to move'); } } }, Math.max(0, 350 - (Date.now() - began)));
      if (FOE[1] === 'sf' && brain) { brain.ask(state, { skill: FOE[2], depth: FOE[3], ms: 1500 }).then(r => { const m = Chess.moves(state).find(x => Coach.uci(x) === r.move); if (id === game) done(m || Chess.best(state, 2, 0, history)); }).catch(() => {}); return; }
      const [depth, noise] = FOE[1] === 'sf' ? [3, 0] : FOE.slice(1);
      if (worker) { worker.onmessage = e => { if (e.data.id === id) done(e.data.move); }; worker.postMessage({ id, state, depth, noise, history }); } else c.wait(() => { if (id === game) done(Chess.best(state, depth, noise, history)); }, 60);
    }
    function move(from, to) {
      const options = Chess.moves(state).filter(m => m.from === from && m.to === to), go = m => { promo.innerHTML = ''; undoStack.push({ state, history: history.slice(), last, log: log.slice(), was }); commit(m); }; promo.innerHTML = '';
      if (options.length === 1) return go(options[0]); draw(); plain('Choose a piece');
      options.forEach(m => { const b = c.el('button', 'btn big promo'); b.type = 'button'; b.setAttribute('aria-label', { q: 'queen', r: 'rook', b: 'bishop', n: 'knight' }[m.promo]); b.innerHTML = pieceSVG(m.promo.toUpperCase()); b.onclick = () => go(m); promo.append(b); });
    }
    boardInput(c, grid, squares, { active: () => !busy && !over && state.turn === 'w' && !promo.children.length, own: i => Chess.colourOf(state.board[i]) === 'w', selected: () => selected, targets: () => targets, move, redraw: draw, select(i) { selected = i; if (i >= 0) c.tone(520, .04); draw(); } });
    async function showHint() {
      if (!brain || busy || over || state.turn !== 'w') return; const s = state, id = game; helps++; save(); plain('Let me see…'); const on = coach; coach = true; prepare(); coach = on; brain.hurry(12); const b = base && await base.job; if (!b || !b.lines[0] || id !== game || state !== s) return;
      const m = Chess.moves(s).find(x => Coach.uci(x) === b.lines[0].pv[0]); if (!m) return; paintMark([m.from, m.to]); plain(`Try ${Coach.pretty(Coach.san(s, m))}`);
    }
    function takeBack() {
      if (!undoStack.length) return; game++; helps++; busy = over = false; mark = null; const old = undoStack.pop(); ({ state, history, last } = old); log = old.log || []; was = old.was ?? null; selected = -1; promo.innerHTML = ''; if (brain) brain.clear(); base = null; draw(); judge(); save(); prepare();
    }
    function begin() {
      game++; state = Chess.fromFen(Chess.START); history = []; undoStack = []; log = []; helps = 0; selected = -1; last = mark = was = base = null; busy = over = false; promo.innerHTML = ''; if (brain) brain.clear(); draw(); paintSide(); paintEval({ cp: 20 }); plain(`You play ${FOE[0]}. White to move`); save(); prepare();
    }
    const old = c.kept(); if (old && old.coach === false) coach = false;
    if (old && old.v === 2 && old.state && old.level === c.level) {   // continue where the last game stopped
      ({ state, history, undoStack, last, log, helps } = old); busy = over = false; draw(); paintSide(); paintEval({ cp: 0 }); if (judge()) { if (state.turn === 'b') reply(); else prepare(); }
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

  const CLUES = [46, 42, 39, 36, 34, 32, 30, 29, 28, 27, 26, 25];
  App.add({ who, id: 'sudoku', title: 'Sudoku', icon: '🔢', blurb: 'One true solution', levels: 12, goal: i => `${CLUES[i]} numbers given`, start(root, c) {
    let grid, given, solution, selected, seconds, done, notes = Array.from({ length: 81 }, () => new Set()), pencil = false, wrong = 0;
    const status = c.el('div', 'status'), board = c.el('div', 'grid sudoku'), pad = c.el('div', 'keys');
    root.append(status, board, pad);
    const cells = Array.from({ length: 81 }, (_, i) => { const b = c.el('button', 'cell'); b.onclick = () => { selected = i; draw(); }; board.append(b); return b; });
    const clash = i => grid[i] && grid.some((v, j) => j !== i && v === grid[i] &&
      (j % 9 === i % 9 || Math.floor(j / 9) === Math.floor(i / 9) || (Math.floor(j / 27) === Math.floor(i / 27) && Math.floor(j % 9 / 3) === Math.floor(i % 9 / 3))));
    const info = () => { status.textContent = `⏱ ${clock(seconds)}${bestTime(c.bestFor('.l' + c.level))}${wrong ? ` · ${wrong} slips` : ''}`; };
    function draw() {
      cells.forEach((b, i) => {
        b.textContent = grid[i] || ''; if (!grid[i] && notes[i].size) { const n = c.el('span', 'notes'); for (let k = 1; k < 10; k++) n.append(c.el('i', '', notes[i].has(k) ? k : '')); b.append(n); }
        b.className = 'cell' + (given[i] ? ' given' : '') + (selected >= 0 && grid[i] && grid[i] === grid[selected] ? ' same' : '') + (i === selected ? ' sel' : '') + (clash(i) ? ' bad' : '');
        b.dataset.answer = solution[i];
      });
    }
    function put(n) {
      if (done || selected < 0 || given[selected]) return;
      if (pencil && n) { grid[selected] = 0; notes[selected].has(n) ? notes[selected].delete(n) : notes[selected].add(n); return draw(); }
      grid[selected] = n; if (n && n !== solution[selected] && clash(selected)) { wrong++; info(); } draw();
      if (grid.every((v, i) => v === solution[i])) { done = true; c.record(seconds, true, '.l' + c.level); c.wait(() => c.passed(c.starsFor(wrong, 3), 'Solved!', `Time ${clock(seconds)}`), 500); }
    }
    [1,2,3,4,5,6,7,8,9].forEach(n => { const b = c.el('button', 'key', n); b.onclick = () => put(n); pad.append(b); });
    const erase = c.el('button', 'key', '⌫'), pen = c.el('button', 'key', '✏️'); erase.onclick = () => put(0); pen.setAttribute('aria-label', 'pencil marks'); pen.onclick = () => { pencil = !pencil; pen.classList.toggle('hit', pencil); }; pad.append(erase, pen);
    c.on(window, 'keydown', e => {
      if (/^[1-9]$/.test(e.key)) put(+e.key);
      if (e.key === 'Backspace' || e.key === 'Delete') put(0);
    });
    c.every(() => { if (!done) { seconds++; info(); } }, 1000);
    function begin() {
      solution = Array(81).fill(0); solve(solution, 1, c.shuffle);
      grid = solution.slice();
      let clues = 81;
      for (const i of c.shuffle([...Array(81).keys()])) {
        if (clues <= CLUES[c.level]) break;
        const keep = grid[i]; grid[i] = 0;
        if (solve(grid.slice(), 2) === 1) clues--; else grid[i] = keep;
      }
      given = grid.map(Boolean); selected = -1; seconds = 0; done = false; info(); draw();
    }
    begin();
  }});

  const FIELDS = [[7, 6], [8, 9], [8, 11], [9, 13], [9, 15], [10, 18], [10, 21], [11, 25], [11, 28], [12, 32], [12, 36], [13, 44]];
  App.add({ who, id: 'mines', title: 'Minesweeper', icon: '💣', blurb: 'Safe first tap', levels: 12, goal: i => `${FIELDS[i][0]}×${FIELDS[i][0]}, ${FIELDS[i][1]} mines`, start(root, c) {
    const [N, M] = FIELDS[c.level]; let cells, mines, open, flags, seconds, state, flagging = false;
    const status = c.el('div', 'status'), board = c.el('div', 'grid mines'), mode = c.el('button', 'btn'); board.style.setProperty('--n', N);
    root.append(status, board, mode);
    const paintMode = () => { mode.textContent = flagging ? '🚩 Flag mode' : '⛏️ Dig mode'; mode.classList.toggle('on', flagging); };
    mode.onclick = () => { flagging = !flagging; paintMode(); };
    const near = i => {
      const r = Math.floor(i / N), col = i % N, out = [];
      for (let y = r - 1; y <= r + 1; y++) for (let x = col - 1; x <= col + 1; x++) if (y >= 0 && y < N && x >= 0 && x < N && y * N + x !== i) out.push(y * N + x);
      return out;
    };
    const info = () => { status.textContent = `💣 ${M - flags.size} · ⏱ ${clock(seconds)}${bestTime(c.bestFor('.l' + c.level))}`; };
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
      if (mines.has(i)) { state = 'over'; draw(true); c.wait(() => c.failed('Boom!', `${open.size} of ${N * N - M} squares were safe`, '💥'), 900); c.bad(); return; }
      const todo = [i];
      while (todo.length) {
        const j = todo.pop();
        if (open.has(j)) continue;
        open.add(j); flags.delete(j);
        if (!near(j).some(k => mines.has(k))) todo.push(...near(j).filter(k => !open.has(k)));
      }
      c.tone(520, 0.04); draw();
      if (open.size === N * N - M) { state = 'over'; c.record(seconds, true, '.l' + c.level); c.wait(() => c.passed(seconds <= M * 5 ? 3 : seconds <= M * 10 ? 2 : 1, 'Field cleared!', `Time ${clock(seconds)}`), 500); }
    }
    c.every(() => { if (state === 'run') { seconds++; info(); } }, 1000);
    function begin() {
      mines = new Set(); open = new Set(); flags = new Set(); seconds = 0; state = 'new';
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

  /* words to find, guesses for each, hard mode: every hint must be used */
  const WORDLES = [[1, 6], [2, 6], [3, 6], [2, 6, 1], [3, 6, 1], [2, 5], [3, 5], [2, 5, 1], [3, 5, 1], [2, 4, 1]];
  App.add({ who, id: 'wordguess', title: 'Five Letters', icon: '🟩', blurb: 'Fewer guesses each level', levels: 10, goal: i => `${WORDLES[i][0]} ${WORDLES[i][0] > 1 ? 'words' : 'word'}, ${WORDLES[i][1]} guesses${WORDLES[i][2] ? ', hard mode' : ''}`, start(root, c) {
    const [WANT, ROWS, STRICT] = WORDLES[c.level]; let solved = 0, used = 0, must = [];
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
      const miss = STRICT && must.find(m => m.at === undefined ? !guess.includes(m.l) : guess[m.at] !== m.l); if (miss) { status.textContent = miss.at === undefined ? `Use the letter ${miss.l.toUpperCase()}` : `Letter ${miss.at + 1} must be ${miss.l.toUpperCase()}`; c.bad(); return; }
      status.textContent = '';
      const rank = { miss: 1, near: 2, hit: 3 };
      score(guess).forEach((s, i) => {
        if (s === 'hit') must.push({ l: guess[i], at: i }); if (s === 'near') must.push({ l: guess[i] });
        cells[row * 5 + i].className = 'cell key ' + s;
        const b = [...keys.children].find(x => x.textContent === guess[i].toUpperCase());
        const old = ['hit','near','miss'].find(x => b.classList.contains(x));
        if (!old || rank[s] > rank[old]) { b.classList.remove('hit','near','miss'); b.classList.add(s); }
      });
      if (guess === answer) { over = true; solved++; used += row + 1; c.good(); status.textContent = `${answer.toUpperCase()} in ${row + 1}`; c.wait(() => solved >= WANT ? c.passed(used <= WANT * 3.5 ? 3 : used <= WANT * 4.7 ? 2 : 1, 'Got it!', `${used} guesses for ${WANT} ${WANT > 1 ? 'words' : 'word'}`) : begin(), 1500); return; }
      row++; guess = '';
      if (row === ROWS) { over = true; c.wait(() => c.failed('Not this time', `The word was ${answer.toUpperCase()}`, '📖'), 900); }
    }
    function begin() {
      answer = c.pick(WORDS5_ANSWERS); guess = ''; row = 0; over = false; must = []; status.textContent = `Word ${solved + 1} of ${WANT} · green: right spot · yellow: wrong spot`;
      board.innerHTML = ''; board.dataset.answer = answer;
      cells = Array.from({ length: ROWS * 5 }, () => { const d = c.el('div', 'cell'); board.append(d); return d; });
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

  const NONO = [5, 5, 6, 7, 8, 8, 9, 10, 10, 11, 12, 12];
  App.add({ who, id: 'nonogram', title: 'Nonogram', icon: '🧩', blurb: 'From 5×5 to 12×12', levels: 12, goal: i => `${NONO[i]}×${NONO[i]}`, start(root, c) {
    const N = NONO[c.level]; let helped = 0;
    const status = c.el('div', 'status'), board = c.el('div', 'nono'), row = c.el('div', 'row');
    const mode = c.el('button', 'btn'), check = c.el('button', 'btn', '🔍 Check'); board.style.setProperty('--n', N);
    row.append(mode, check); root.append(status, board, row);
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
      if (all && !done) { done = true; c.wait(() => c.passed(c.starsFor(helped, 2), 'Solved!', 'Every clue matches'), 600); }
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
      const k = Math.max(1.8, .62 * Math.max(...rowClues.map(r => r.length))); board.style.gridTemplateColumns = `minmax(0,${k}fr) repeat(${N},minmax(0,1fr))`; board.style.setProperty('--k', k + N);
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
    /* shows rows and columns that cannot be right any more */
    check.onclick = () => { helped++; for (let k = 0; k < N; k++) [[rowOf(marks, k), rowClues[k], rowEls[k]], [colOf(marks, k), colClues[k], colEls[k]]].forEach(([line, clue, el]) => { const n = line.filter(v => v === 1).length, need = clue.reduce((a, b) => a + b, 0); if (n > need || Math.max(...runs(line)) > Math.max(...clue)) App.shake(el); }); };
    paintMode(); begin();
  }});

  const SLIDE = [[3, 12], [3, 30], [3, 90], [4, 20], [4, 40], [4, 80], [4, 200], [5, 40], [5, 90], [5, 200], [6, 120], [6, 400]];
  App.add({ who, id: 'fifteen', title: '15 Puzzle', icon: '🔳', blurb: 'Slide into order', levels: 12, goal: i => `${SLIDE[i][0]}×${SLIDE[i][0]}, ${SLIDE[i][1]} shuffles`, start(root, c) {
    const [N, MIX] = SLIDE[c.level], ALL = N * N, status = c.el('div', 'status'), board = c.el('div', 'grid fifteen'); board.style.setProperty('--n', N);
    root.append(status, board);
    let tiles, moves, done;
    const adjacent = (a, b) => Math.abs(Math.floor(a / N) - Math.floor(b / N)) + Math.abs(a % N - b % N) === 1;
    const solved = () => tiles.every((v, i) => v === (i + 1) % ALL);
    function draw() {
      board.innerHTML = '';
      tiles.forEach((v, i) => { const b = c.el('button', 'cell' + (v ? '' : ' gap'), v || ''); b.onclick = () => tap(i); board.append(b); });
      const best = c.bestFor('.l' + c.level); status.textContent = `Moves ${moves}${best === null ? '' : ` · Best ${best}`}`;
    }
    function tap(i) {
      const gap = tiles.indexOf(0);
      if (done || !adjacent(i, gap)) return;
      [tiles[i], tiles[gap]] = [tiles[gap], tiles[i]]; moves++; c.tone(400, 0.04); draw();
      if (solved()) { done = true; c.record(moves, true, '.l' + c.level); c.wait(() => c.passed(moves <= N * N * 6 ? 3 : moves <= N * N * 14 ? 2 : 1, 'Solved!', `${moves} moves`), 500); }
    }
    function begin() {
      /* shuffling with legal slides guarantees the puzzle can be solved */
      tiles = [...Array(ALL).keys()].map(i => (i + 1) % ALL);
      let gap = ALL - 1, prev = -1;
      for (let n = 0; n < MIX || solved(); n++) {
        const next = c.pick([...Array(ALL).keys()].filter(i => adjacent(i, gap) && i !== prev));
        [tiles[gap], tiles[next]] = [tiles[next], tiles[gap]]; prev = gap; gap = next;
      }
      moves = 0; done = false; draw();
    }
    begin();
  }});
})();
