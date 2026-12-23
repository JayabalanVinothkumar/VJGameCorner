/* Chess Puzzles (Aathvik): 60 levels, checkmate in 1, 2 and 3. Every puzzle was checked by trying all replies; any mating move counts. */
(() => {
  const P1 = ['6k1/5ppp/8/8/8/8/8/R5K1', 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR', '7k/5Q2/6K1/8/8/8/8/8', '3k4/8/3K4/8/8/8/8/7R',
    '6rk/6pp/8/6N1/8/8/8/6K1', 'k7/7R/8/8/8/8/8/6RK', '6k1/5ppp/8/8/8/1B6/8/3Q2K1', '7k/8/5N2/8/8/8/8/6RK', '6k1/4P1pp/8/8/8/8/8/4R1K1',
    '5rk1/5p1p/6pQ/8/8/2B5/8/6K1', 'k7/8/1K6/8/8/8/8/7Q', '4k3/8/4K3/8/8/8/8/R7', '5k2/8/5K2/8/8/8/8/1R6', '6k1/pp3ppp/8/8/8/8/PPq2PPP/3R2K1',
    '2r3k1/5ppp/8/8/8/8/5PPP/2Q3K1', '7k/6pp/7N/8/8/8/8/1Q4K1', '3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1', '2k5/8/2K5/8/8/8/8/R6R',
    '5k2/1Q4p1/3pp3/3p4/3q1P2/6pP/6P1/R6K', '8/4p3/1p2Pk2/2p4r/p1P4p/P3Rp1P/1KB2P2/6R1', '2R4r/1p1k2p1/r3qp1p/pN5P/1pQ1P3/1P3PK1/6P1/8',
    'rk3b1r/4n1p1/P2pBp2/Q2P4/3P1P2/5NPp/1P3K1P/R7', 'r1bQ4/np3r1k/2p5/pP3Pp1/P1N1B2p/7P/1BP2KP1/q6R', '2br4/1k1r1pnq/2p1p3/Q1BpPn2/1pPP1NR1/1P1N1P1P/P1B5/5RK1'];
  const P2 = ['k7/8/1K6/8/8/8/8/1R6', '7k/8/8/8/8/8/R7/1R4K1', '1k6/8/2K5/8/8/8/8/7Q', 'r5k1/5ppp/8/8/8/8/2R2PPP/2R3K1',
    '8/2k5/8/P3P3/Q2P4/5PP1/1R3K2/8', '7R/5kB1/6N1/8/6BP/3PP1P1/6K1/1R6', '5k2/R3n3/7N/1B6/1K2P2P/2P3R1/6bP/8',
    '8/8/3R1R2/3P4/2P2P1k/7P/P2PB3/4K3', '8/4R1P1/k7/p7/p2P1R2/P1P5/1P2K1P1/8', '8/NB1k4/5p2/2Q3Pb/3P4/2P5/P4P1K/8',
    '8/8/1P4pk/2p4p/2Q2P1P/1P5R/4K1P1/8', '7k/4p3/pr2B3/3P2Q1/R7/2b2P2/3KN1R1/8', '8/1p6/1B4Q1/2n2p2/3k1PP1/1P6/P1R5/4KB2',
    '5R2/3k4/1P3p1p/K2BpNpP/4P1P1/1P6/8/8', '8/3Q4/kppPp3/p7/P1N2P2/1PP1R3/6P1/5K2', 'Q2b4/1p1k4/8/p2B4/3P4/BP2P3/P4P1P/2R1K3',
    '5R2/2rk4/1Q6/3p1p1p/1P1P2pP/8/2P2PP1/1R5K', '6k1/1p4p1/1rb1PRQ1/5n2/3P2p1/1p4P1/2pbP2P/2R3K1', 'rk1q1R2/8/1p2p3/1N1pP1p1/1Q1P3p/7P/1P4P1/2R3K1',
    '1k6/4nR1q/2pNQ3/1pP1P2P/7P/p7/PP4P1/2R3K1', '8/1q6/k3B2p/p2Q3P/P1pB4/4p3/1P2R1K1/6R1', '4k2r/1pRR2p1/r3qp1p/pN5P/1pQ1P3/1P3PK1/6P1/8',
    '4qr2/1p2p3/pN1nNkP1/P1p4R/Q7/3PP3/P4P2/2R3K1', 'r1b1k2r/pp6/3Qnp2/8/2B4p/2P5/P1PK1P1P/4R1R1'];
  /* mate in 3: position and the only first move */
  const P3 = [['4N3/7k/7n/7p/P2P1P1P/6R1/6P1/6K1', 'e8f6'], ['8/2R5/p4bN1/6k1/1r2B3/4PP2/R7/6K1', 'f3f4'],
    ['kr6/7Q/2P5/P5pp/7P/6P1/2p3B1/6K1', 'c6c7'], ['7k/3bRR1n/7P/p7/P1pp4/1P1P1p2/2P2K2/8', 'f7h7'],
    ['6r1/5k2/1Q2pN2/4Knp1/PPP1BP2/7p/7P/8', 'b6e6'], ['8/4R3/5p1N/4pBpk/4P3/P3B3/1K3P1r/8', 'e7h7'],
    ['7r/1R3R2/3P2pk/p1p4p/2B4P/P7/6P1/5K2', 'a3a4'], ['3R3Q/rpr2k2/4p3/1B3pB1/p7/3n4/PPP3P1/2K5', 'c1b1'],
    ['1Rb2b2/2p1k3/2Q1N1r1/2PpP3/6p1/5pP1/3B1P2/5K2', 'b8c8'], ['r1b3k1/np3r2/2pQ4/pP3Pp1/P1N1B2p/7P/1BP2KP1/q6R', 'd6d8'],
    ['1n2k3/6r1/r6Q/pppPp3/4P1P1/5R2/1P3PP1/5K1R', 'h6g7'], ['3kbR2/1p3pp1/3p2P1/2pN4/5P2/1P2P3/r2P2P1/n1B1K3', 'g6f7']];
  const ALL = [...P1.map(f => [f, 1]), ...P2.map(f => [f, 2]), ...P3.map(([f, m]) => [f, 3, m])];
  const mated = s => !Chess.moves(s).length && Chess.inCheck(s);
  const mateIn = (s, n) => Chess.moves(s).filter(m => { const t = Chess.apply(s, m); if (mated(t)) return true; if (n < 2) return false;
    const rs = Chess.moves(t); return rs.length > 0 && rs.every(r => mateIn(Chess.apply(t, r), n - 1).length > 0); });

  App.add({ who: 'aathvik', id: 'chesspuzzles', title: 'Chess Puzzles', icon: '♞', blurb: '60 checkmates to find', levels: ALL.length, goal: i => `checkmate in ${ALL[i][1]}`,
    old: get => ALL.map((_, i) => i < 18 ? get(`.0.${i}`) : i >= P1.length && i < P1.length + 4 ? get(`.1.${i - P1.length}`) : 0), start(root, c) {
    const { sprite, pieceSVG, boardInput } = App.chessArt; sprite();
    document.body.classList.add('woodmode'); c.leave(() => document.body.classList.remove('woodmode'));
    const [FEN, N, FIRST] = ALL[c.level]; let state, sel = -1, last = null, movesLeft, mistakes = 0, hinted = false, solved, busy;
    const wood = c.el('div', 'chesswood'), bubble = c.el('div', 'prompt chessbubble'), grid = c.el('div', 'grid chess'), ctl = c.el('div', 'row');
    const hint = c.el('button', 'btn', '💡 Hint'), retry = c.el('button', 'btn', '↺ Retry');
    ctl.append(hint, retry); wood.append(bubble, grid, ctl); root.append(wood);
    const squares = Array.from({ length: 64 }, (_, i) => { const b = c.el('button', 'cell'); b.setAttribute('aria-label', 'abcdefgh'[i % 8] + (8 - (i >> 3)));
      if (i % 8 === 0) b.dataset.rank = 8 - (i >> 3); if (i >> 3 === 7) b.dataset.file = 'abcdefgh'[i % 8]; grid.append(b); return b; });
    function load() {
      state = Chess.fromFen(FEN + ' w - - 0 1'); sel = -1; last = null; movesLeft = N; solved = false; busy = false;
      say(`White to move. Checkmate in ${movesLeft}!`); draw();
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
    const sq = i => 'abcdefgh'[i % 8] + (8 - (i >> 3)), answers = () => movesLeft === 3 ? Chess.moves(state).filter(x => sq(x.from) + sq(x.to) === FIRST.slice(0, 4)) : mateIn(state, movesLeft);
    function play(m) {
      const good = answers().some(x => x.from === m.from && x.to === m.to);
      sel = -1;
      if (!good) {
        mistakes++; c.bad(); const prev = state; last = m; state = Chess.apply(state, m); draw();
        say(Chess.inCheck(state) ? 'Check, but the king gets away. Try again!' : N === 1 ? 'Not checkmate. Look for a check the king cannot escape.' : 'That is too slow. Is there something stronger?');
        busy = true; c.wait(() => { state = prev; last = null; busy = false; draw(); }, 1100); return;
      }
      state = Chess.apply(state, m); last = m; c.tone(660, .08);
      if (mated(state)) return win();
      movesLeft--; draw(); say('Good move! Black replies…'); busy = true;
      c.wait(() => { const rs = Chess.moves(state), tough = rs.filter(x => !mateIn(Chess.apply(state, x), 1).length), r = c.pick(movesLeft > 1 && tough.length ? tough : rs); state = Chess.apply(state, r); last = r; busy = false; c.tone(330, .07); draw(); say(movesLeft > 1 ? 'Keep going: checkmate in 2!' : 'Now finish it: checkmate in 1!'); }, 800);
    }
    function win() {
      solved = true; draw(); const st = Math.max(1, 3 - mistakes - (hinted ? 1 : 0)); c.good(); say('Checkmate! ♚');
      c.wait(() => c.passed(st, st === 3 ? 'Brilliant!' : 'Checkmate!', c.level === ALL.length - 1 ? 'You solved the last puzzle!' : `Mate in ${N}`), 900);
    }
    hint.onclick = () => { if (solved || busy) return; hinted = true; const m = answers()[0]; sel = m.from; draw(m.to); say('Move the glowing piece. The ring shows where.'); };
    retry.onclick = load; load();
  }});
})();
