/* Chess Puzzles (Aathvik): checkmate in 1 and in 2. Every puzzle was checked with the engine; any mating move counts. */
(() => {
  const P1 = ['6k1/5ppp/8/8/8/8/8/R5K1', 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR', '7k/5Q2/6K1/8/8/8/8/8', '3k4/8/3K4/8/8/8/8/7R',
    '6rk/6pp/8/6N1/8/8/8/6K1', 'k7/7R/8/8/8/8/8/6RK', '6k1/5ppp/8/8/8/1B6/8/3Q2K1', '7k/8/5N2/8/8/8/8/6RK', '6k1/4P1pp/8/8/8/8/8/4R1K1',
    '5rk1/5p1p/6pQ/8/8/2B5/8/6K1', 'k7/8/1K6/8/8/8/8/7Q', '4k3/8/4K3/8/8/8/8/R7', '5k2/8/5K2/8/8/8/8/1R6', '6k1/pp3ppp/8/8/8/8/PPq2PPP/3R2K1',
    '2r3k1/5ppp/8/8/8/8/5PPP/2Q3K1', '7k/6pp/7N/8/8/8/8/1Q4K1', '3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1', '2k5/8/2K5/8/8/8/8/R6R'];
  const P2 = ['k7/8/1K6/8/8/8/8/1R6', '7k/8/8/8/8/8/R7/1R4K1', '1k6/8/2K5/8/8/8/8/7Q', 'r5k1/5ppp/8/8/8/8/2R2PPP/2R3K1'];
  const SETS = [{ name: '♛ Mate in 1', n: 1, list: P1 }, { name: '♜♜ Mate in 2', n: 2, list: P2 }];
  const mated = s => !Chess.moves(s).length && Chess.inCheck(s);
  const mateIn = (s, n) => Chess.moves(s).filter(m => { const t = Chess.apply(s, m); if (mated(t)) return true; if (n < 2) return false;
    const rs = Chess.moves(t); return rs.length > 0 && rs.every(r => mateIn(Chess.apply(t, r), n - 1).length > 0); });

  App.add({ who: 'aathvik', id: 'chesspuzzles', title: 'Chess Puzzles', icon: '♞', blurb: 'Find the checkmate', start(root, c) {
    const { sprite, pieceSVG, boardInput } = App.chessArt; sprite();
    document.body.classList.add('woodmode'); c.leave(() => document.body.classList.remove('woodmode'));
    let set = 0, idx = 0, state, sel = -1, last = null, movesLeft, mistakes, hinted, solved, busy;
    const wood = c.el('div', 'chesswood'), tabs = c.el('div', 'row'), bubble = c.el('div', 'prompt chessbubble'), grid = c.el('div', 'grid chess'), chips = c.el('div', 'row pz-chips'), ctl = c.el('div', 'row');
    const hint = c.el('button', 'btn', '💡 Hint'), retry = c.el('button', 'btn', '↺ Retry'), next = c.el('button', 'btn on', 'Next ▶');
    ctl.append(hint, retry, next); wood.append(tabs, bubble, grid, ctl, chips); root.append(wood);
    const squares = Array.from({ length: 64 }, (_, i) => { const b = c.el('button', 'cell'); b.setAttribute('aria-label', 'abcdefgh'[i % 8] + (8 - (i >> 3)));
      if (i % 8 === 0) b.dataset.rank = 8 - (i >> 3); if (i >> 3 === 7) b.dataset.file = 'abcdefgh'[i % 8]; grid.append(b); return b; });
    const starsOf = (s, i) => c.bestFor(`.${s}.${i}`);
    function paintTabs() {
      tabs.innerHTML = ''; SETS.forEach((S, k) => { const b = c.el('button', 'btn' + (k === set ? ' on' : ''), S.name); b.dataset.set = k; b.onclick = () => { set = k; idx = firstUnsolved(); load(); }; tabs.append(b); });
      chips.innerHTML = ''; SETS[set].list.forEach((_, i) => { const st = starsOf(set, i), b = c.el('button', 'pz-chip' + (i === idx ? ' on' : '') + (st ? ' done' : ''), st ? '⭐'.repeat(st) : String(i + 1));
        b.title = `Puzzle ${i + 1}`; b.onclick = () => { idx = i; load(); }; chips.append(b); });
    }
    const firstUnsolved = () => { const i = SETS[set].list.findIndex((_, k) => !starsOf(set, k)); return i < 0 ? 0 : i; };
    function load() {
      state = Chess.fromFen(SETS[set].list[idx] + ' w - - 0 1'); sel = -1; last = null; movesLeft = SETS[set].n; mistakes = 0; hinted = false; solved = false; busy = false;
      say(`Puzzle ${idx + 1} · White to move. Find checkmate in ${movesLeft}!`); paintTabs(); draw();
    }
    const say = t => { bubble.textContent = t; };
    let targets = [];
    function draw(hl = -1) {
      targets = sel >= 0 ? Chess.moves(state).filter(m => m.from === sel).map(m => m.to) : [];
      squares.forEach((b, i) => { const p = state.board[i];
        b.className = 'cell' + (((i >> 3) + i) % 2 ? ' dark' : '') + (last && (last.from === i || last.to === i) ? ' last' : '') + (i === sel ? ' sel' : '') + (targets.includes(i) ? ' target' : '') + (i === hl ? ' hint' : '');
        b.innerHTML = p ? pieceSVG(p) : ''; b.classList.toggle('cap', !!p && targets.includes(i)); });
    }
    boardInput(c, grid, squares, {
      active: () => !busy && !solved, own: i => Chess.colourOf(state.board[i]) === 'w', selected: () => sel, targets: () => targets, redraw: () => draw(),
      select(i) { sel = i; if (i >= 0) c.tone(520, .04); draw(); },
      move: (from, to) => play(Chess.moves(state).find(m => m.from === from && m.to === to && (!m.promo || m.promo === 'q')))
    });
    function play(m) {
      const good = mateIn(state, movesLeft).some(x => x.from === m.from && x.to === m.to);
      sel = -1;
      if (!good) {
        mistakes++; c.bad(); const prev = state; last = m; state = Chess.apply(state, m); draw();
        say(Chess.inCheck(state) ? 'Check, but the king can escape. Try again!' : 'Not checkmate. Look for a check the king cannot escape.');
        busy = true; c.wait(() => { state = prev; last = null; busy = false; draw(); }, 1100); return;
      }
      state = Chess.apply(state, m); last = m; c.tone(660, .08);
      if (mated(state)) return win();
      movesLeft--; draw(); say('Good move! Black replies…'); busy = true;
      c.wait(() => { const r = c.pick(Chess.moves(state)); state = Chess.apply(state, r); last = r; busy = false; c.tone(330, .07); draw(); say('Now finish it: checkmate in 1!'); }, 800);
    }
    function win() {
      solved = true; draw(); const st = Math.max(1, 3 - mistakes - (hinted ? 1 : 0)); c.record(st, false, `.${set}.${idx}`); c.good(); say('Checkmate! ♚'); paintTabs();
      const L = SETS[set].list, allDone = L.every((_, k) => starsOf(set, k));
      c.wait(() => c.win(st === 3 ? 'Brilliant!' : 'Checkmate!', `${'⭐'.repeat(st)}${'☆'.repeat(3 - st)} · ${L.filter((_, k) => starsOf(set, k)).length} of ${L.length} solved`,
        () => { if (allDone && set < SETS.length - 1 && idx === L.length - 1) { set++; idx = 0; } else idx = (idx + 1) % L.length; load(); }, '♞'), 700);
    }
    hint.onclick = () => { if (solved || busy) return; hinted = true; const m = mateIn(state, movesLeft)[0]; sel = m.from; draw(m.to); say('Move the glowing piece. The ring shows where.'); };
    retry.onclick = () => load(); next.onclick = () => { idx = (idx + 1) % SETS[set].list.length; load(); };
    set = 0; idx = firstUnsolved(); load();
  }});
})();
