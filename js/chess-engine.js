/* Small chess engine: full rules (castling, en passant, promotion, draws) and an alpha-beta opponent.
   Board is 64 squares, index 0 = a8. White pieces are upper case. */
const Chess = (() => {
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const colourOf = p => p ? (p === p.toUpperCase() ? 'w' : 'b') : '';
  const KNIGHT = [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
  const KING = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  const DIAG = [[1,1],[1,-1],[-1,1],[-1,-1]], LINE = [[1,0],[-1,0],[0,1],[0,-1]];

  function fromFen(fen) {
    const [rows, turn, castle, ep, half] = fen.split(' ');
    const board = [];
    for (const ch of rows.replace(/\//g, '')) {
      if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) board.push(''); else board.push(ch);
    }
    const epSquare = ep && ep !== '-' ? (8 - +ep[1]) * 8 + ep.charCodeAt(0) - 97 : -1;
    return { board, turn, castle: castle === '-' ? '' : castle, ep: epSquare, half: +(half || 0) };
  }
  const key = s => s.board.map(p => p || '.').join('') + s.turn + s.castle + s.ep;

  function attacked(board, sq, by) {
    const r = sq >> 3, f = sq & 7;
    const at = (dr, df) => { const y = r + dr, x = f + df; return y < 0 || y > 7 || x < 0 || x > 7 ? null : board[y * 8 + x]; };
    const mine = t => by === 'w' ? t : t.toLowerCase();
    const pr = by === 'w' ? 1 : -1;
    if (at(pr, -1) === mine('P') || at(pr, 1) === mine('P')) return true;
    if (KNIGHT.some(([a, b]) => at(a, b) === mine('N'))) return true;
    if (KING.some(([a, b]) => at(a, b) === mine('K'))) return true;
    const ray = (dirs, kinds) => dirs.some(([a, b]) => {
      for (let k = 1; k < 8; k++) {
        const p = at(a * k, b * k);
        if (p === null) return false;
        if (p) return kinds.includes(p);
      }
      return false;
    });
    return ray(DIAG, [mine('B'), mine('Q')]) || ray(LINE, [mine('R'), mine('Q')]);
  }
  const inCheck = (s, colour = s.turn) => attacked(s.board, s.board.indexOf(colour === 'w' ? 'K' : 'k'), colour === 'w' ? 'b' : 'w');

  /* all moves by piece movement, before checking whether the own king is left in check */
  function pseudo(s) {
    const out = [], b = s.board, us = s.turn, them = us === 'w' ? 'b' : 'w';
    for (let from = 0; from < 64; from++) {
      const p = b[from];
      if (colourOf(p) !== us) continue;
      const r = from >> 3, f = from & 7, type = p.toUpperCase();
      const add = (to, extra) => out.push({ from, to, ...extra });
      if (type === 'P') {
        const d = us === 'w' ? -1 : 1, start = us === 'w' ? 6 : 1, last = us === 'w' ? 0 : 7;
        const pawn = to => {
          if ((to >> 3) === last) for (const promo of ['q','r','b','n']) add(to, { promo });
          else add(to);
        };
        const one = (r + d) * 8 + f;
        if (r + d >= 0 && r + d < 8) {
          if (!b[one]) {
            pawn(one);
            const two = (r + 2 * d) * 8 + f;
            if (r === start && !b[two]) add(two, { double: true });
          }
          for (const df of [-1, 1]) {
            if (f + df < 0 || f + df > 7) continue;
            const to = one + df;
            if (colourOf(b[to]) === them) pawn(to);
            else if (to === s.ep) add(to, { enpassant: true });
          }
        }
        continue;
      }
      const step = (dirs, slide) => {
        for (const [dr, df] of dirs) for (let k = 1; k < (slide ? 8 : 2); k++) {
          const y = r + dr * k, x = f + df * k;
          if (y < 0 || y > 7 || x < 0 || x > 7) break;
          const c = colourOf(b[y * 8 + x]);
          if (c === us) break;
          add(y * 8 + x);
          if (c) break;
        }
      };
      if (type === 'N') step(KNIGHT, false);
      if (type === 'B' || type === 'Q') step(DIAG, true);
      if (type === 'R' || type === 'Q') step(LINE, true);
      if (type === 'K') {
        step(KING, false);
        const home = us === 'w' ? 60 : 4, K = us === 'w' ? 'K' : 'k', Q = us === 'w' ? 'Q' : 'q', rook = us === 'w' ? 'R' : 'r';
        if (from === home && !attacked(b, home, them)) {
          if (s.castle.includes(K) && b[home + 3] === rook && !b[home + 1] && !b[home + 2] && !attacked(b, home + 1, them))
            add(home + 2, { castle: [home + 3, home + 1] });
          if (s.castle.includes(Q) && b[home - 4] === rook && !b[home - 1] && !b[home - 2] && !b[home - 3] && !attacked(b, home - 1, them))
            add(home - 2, { castle: [home - 4, home - 1] });
        }
      }
    }
    return out;
  }

  /* castling rights lost when a piece leaves or arrives on these squares */
  const LOSES = { 60: 'KQ', 63: 'K', 56: 'Q', 4: 'kq', 7: 'k', 0: 'q' };
  function apply(s, m) {
    const board = s.board.slice(), p = board[m.from], capture = board[m.to] !== '' || !!m.enpassant;
    board[m.to] = m.promo ? (s.turn === 'w' ? m.promo.toUpperCase() : m.promo) : p;
    board[m.from] = '';
    if (m.enpassant) board[m.to + (s.turn === 'w' ? 8 : -8)] = '';
    if (m.castle) { board[m.castle[1]] = board[m.castle[0]]; board[m.castle[0]] = ''; }
    let castle = s.castle;
    for (const sq of [m.from, m.to]) if (LOSES[sq]) castle = [...castle].filter(c => !LOSES[sq].includes(c)).join('');
    return { board, turn: s.turn === 'w' ? 'b' : 'w', castle, ep: m.double ? (m.from + m.to) / 2 : -1,
      half: capture || p.toUpperCase() === 'P' ? 0 : s.half + 1 };
  }
  const moves = s => pseudo(s).filter(m => !inCheck(apply(s, m), s.turn));

  /* history: keys of every earlier position, used for threefold repetition */
  function status(s, history = []) {
    if (!moves(s).length) return inCheck(s) ? 'checkmate' : 'stalemate';
    if (s.half >= 100) return 'fifty';
    const k = key(s);
    if (history.filter(h => h === k).length >= 2) return 'repetition';
    const rest = s.board.filter(p => p && p.toUpperCase() !== 'K');
    if (!rest.length || (rest.length === 1 && 'NB'.includes(rest[0].toUpperCase()))) return 'material';
    return inCheck(s) ? 'check' : 'play';
  }

  const VALUE = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  function evaluate(s) {
    let score = 0, heavy = 0;
    for (const p of s.board) if (p && !'PpKk'.includes(p)) heavy += VALUE[p.toUpperCase()];
    const endgame = heavy < 2600;
    for (let i = 0; i < 64; i++) {
      const p = s.board[i];
      if (!p) continue;
      const w = colourOf(p) === 'w', type = p.toUpperCase();
      const r = w ? 7 - (i >> 3) : i >> 3, f = i & 7;   // r = rank as seen by the owner
      const centre = 6 - Math.abs(3.5 - f) - Math.abs(3.5 - r);
      let v = VALUE[type];
      if (type === 'P') v += r * 8 + (f >= 2 && f <= 5 ? r * 4 : 0);
      else if (type === 'N' || type === 'B') v += centre * 8 - (r === 0 ? 15 : 0);
      else if (type === 'R') v += r === 6 ? 20 : 0;
      else if (type === 'Q') v += centre * 2;
      else v += endgame ? centre * 10 : -r * 20 + (f <= 2 || f >= 6 ? 25 : 0);
      score += w ? v : -v;
    }
    return s.turn === 'w' ? score : -score;
  }
  /* captures first (best victim, cheapest attacker) so alpha-beta cuts early */
  const order = (s, list) => list.map(m => [m, (s.board[m.to] ? 10 * VALUE[s.board[m.to].toUpperCase()] - VALUE[s.board[m.from].toUpperCase()] / 10 : 0) + (m.promo === 'q' ? 800 : 0)])
    .sort((a, b) => b[1] - a[1]).map(x => x[0]);

  function quiet(s, alpha, beta, depth) {
    const stand = evaluate(s);
    if (stand >= beta || depth === 0) return stand;
    if (stand > alpha) alpha = stand;
    for (const m of order(s, pseudo(s).filter(m => s.board[m.to] || m.promo))) {
      const next = apply(s, m);
      if (inCheck(next, s.turn)) continue;
      const v = -quiet(next, -beta, -alpha, depth - 1);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function search(s, depth, alpha, beta) {
    if (depth === 0) return quiet(s, alpha, beta, 4);
    let any = false;
    for (const m of order(s, pseudo(s))) {
      const next = apply(s, m);
      if (inCheck(next, s.turn)) continue;
      any = true;
      const v = -search(next, depth - 1, -beta, -alpha);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    if (!any) return inCheck(s) ? -100000 - depth : 0;
    return alpha;
  }
  /* noise > 0 makes the easier levels play less precisely */
  function best(s, depth, noise = 0, history = []) {
    let top = null, topScore = -Infinity;
    for (const m of order(s, moves(s))) {
      const next = apply(s, m);
      let v = -search(next, depth - 1, -Infinity, noise ? Infinity : -(topScore - 1));
      if (history.includes(key(next))) v -= 30;
      v += Math.random() * noise;
      if (v > topScore) { topScore = v; top = m; }
    }
    return top;
  }
  return { START, fromFen, key, moves, apply, status, inCheck, best, colourOf };
})();
if (typeof module !== 'undefined') module.exports = Chess;
