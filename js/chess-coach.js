/* Chess coach: rates every move with Stockfish (engine/, runs in its own worker, works offline).
   Win chances from the evaluation decide the rating: how much of them did the move give away compared with the best move? */
const Coach = (() => {
  const E = typeof Chess === 'undefined' ? require('./chess-engine.js') : Chess, BOOK = typeof OPENINGS === 'undefined' ? require('./openings.js') : OPENINGS;
  const FILES = 'abcdefgh', sq = i => FILES[i % 8] + (8 - (i >> 3)), idx = s => FILES.indexOf(s[0]) + (8 - s[1]) * 8, uci = m => sq(m.from) + sq(m.to) + (m.promo || ''), VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

  /* ---------- notation ---------- */
  function san(s, m) {
    const p = s.board[m.from], kind = p.toUpperCase(), after = E.apply(s, m), mark = E.inCheck(after) ? (E.moves(after).length ? '+' : '#') : '', take = s.board[m.to] || (kind === 'P' && m.from % 8 !== m.to % 8);
    if (kind === 'K' && Math.abs(m.from - m.to) === 2) return (m.to > m.from ? 'O-O' : 'O-O-O') + mark;
    if (kind === 'P') return (take ? FILES[m.from % 8] + 'x' : '') + sq(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '') + mark;
    const same = E.moves(s).filter(x => x.to === m.to && x.from !== m.from && s.board[x.from] === p);
    const extra = !same.length ? '' : same.every(x => x.from % 8 !== m.from % 8) ? FILES[m.from % 8] : same.every(x => x.from >> 3 !== m.from >> 3) ? String(8 - (m.from >> 3)) : sq(m.from);
    return kind + extra + (take ? 'x' : '') + sq(m.to) + mark;
  }
  /* finds the move that is written like this */
  function read(s, text) {
    const all = E.moves(s), castle = text.match(/^O-O(-O)?/); if (castle) return all.find(m => s.board[m.from].toUpperCase() === 'K' && m.to - m.from === (castle[1] ? -2 : 2));
    const [, p, f, r, to] = text.match(/^([KQRBN]?)([a-h]?)([1-8]?)x?([a-h][1-8])/), hits = all.filter(m => m.to === idx(to) && s.board[m.from].toUpperCase() === (p || 'P') && (!f || FILES[m.from % 8] === f) && (!r || 8 - (m.from >> 3) === +r)); return hits.length === 1 ? hits[0] : hits.find(m => m.promo === 'q');
  }
  const FIG = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' }, pretty = t => t.replace(/[KQRBN]/g, x => FIG[x]);
  function fen(s) {
    let out = ''; for (let r = 0; r < 8; r++) { let gap = 0; for (let x = 0; x < 8; x++) { const p = s.board[r * 8 + x]; if (!p) gap++; else { out += (gap || '') + p; gap = 0; } } out += (gap || '') + (r < 7 ? '/' : ''); }
    return `${out} ${s.turn} ${s.castle || '-'} ${s.ep >= 0 ? sq(s.ep) : '-'} ${s.half || 0} 1`;
  }

  /* ---------- opening book: position → name ---------- */
  let book = null;
  function opening(s) {
    if (!book) {
      book = new Map(); BOOK.forEach(([name, line]) => { let t = E.fromFen(E.START); line.split(' ').forEach(x => { const m = read(t, x); if (!m) throw new Error(`${name}: ${x}`); t = E.apply(t, m); const k = E.key(t); if (!book.has(k)) book.set(k, name); }); });
    }
    return book.get(E.key(s)) || null;
  }

  /* ---------- evaluation → win chance in % for the side to move ---------- */
  const chance = e => e.mate !== undefined ? (e.mate > 0 ? 100 : 0) : 50 + 50 * (2 / (1 + Math.exp(-.00368208 * Math.max(-1500, Math.min(1500, e.cp)))) - 1);
  const flip = e => e.mate !== undefined ? { mate: -e.mate } : { cp: -e.cp };
  const label = e => e.mate !== undefined ? (e.mate === 0 ? '#' : `${e.mate < 0 ? '−' : ''}M${Math.abs(e.mate)}`) : `${e.cp > 0 ? '+' : e.cp < 0 ? '−' : ''}${(Math.abs(e.cp) / 100).toFixed(1)}`;

  /* cheapest attacker takes first: what does the side to move win on this square? */
  function exchange(s, to) {
    const m = E.moves(s).filter(x => x.to === to && s.board[to]).sort((a, b) => VALUE[s.board[a.from].toLowerCase()] - VALUE[s.board[b.from].toLowerCase()])[0];
    return m ? Math.max(0, VALUE[s.board[to].toLowerCase()] - exchange(E.apply(s, m), to)) : 0;
  }
  function sacrifice(s, m) {   // material that can simply be taken after the move, minus what the move itself took
    const t = E.apply(s, m), won = s.board[m.to] ? VALUE[s.board[m.to].toLowerCase()] : 0; let lost = 0;
    new Set(E.moves(t).filter(x => t.board[x.to]).map(x => x.to)).forEach(to => { if (t.board[to].toLowerCase() !== 'p') lost = Math.max(lost, exchange(t, to)); });
    return lost - won;
  }

  const RATING = {
    book: ['📖', 'Book', '#a78b6c', 'is a book move'], brilliant: ['!!', 'Brilliant', '#1fb5a8', 'is brilliant'], great: ['!', 'Great', '#4f8fc0', 'is a great move'], best: ['★', 'Best', '#7fb04a', 'is the best move'], excellent: ['✓', 'Excellent', '#92b85c', 'is excellent'], good: ['●', 'Good', '#8fa876', 'is good'],
    forced: ['→', 'Forced', '#9aa0a6', 'is the only move'], inaccuracy: ['?!', 'Inaccuracy', '#e8b73a', 'is an inaccuracy'], miss: ['✕', 'Miss', '#f0716a', 'is a missed chance'], mistake: ['?', 'Mistake', '#ee8f3c', 'is a mistake'], blunder: ['??', 'Blunder', '#d9402f', 'is a blunder']
  };
  /* before: engine lines of the position, best first [{cp|mate, pv}] · after: evaluation of the played move, both for the player who moved
     swing: win chance the opponent gave away with the move before */
  function rate(s, m, before, after, swing = 0) {
    const legal = E.moves(s).length, t = E.apply(s, m), top = before[0], w0 = chance(top), w1 = chance(after), loss = Math.max(0, w0 - w1), first = top.pv && top.pv[0] === uci(m), acc = Math.max(0, Math.min(100, 103.1668 * Math.exp(-.04354 * loss) - 3.1669)), out = k => ({ kind: k, loss, acc, after });
    if (!E.moves(t).length && E.inCheck(t)) return { ...out(sacrifice(s, m) >= 2 ? 'brilliant' : 'best'), loss: 0, acc: 100 };
    if (opening(t)) return { ...out('book'), name: opening(t) };
    if (legal === 1) return { ...out('forced'), acc: 100 };
    const second = before[1] ? chance(before[1]) : 0, sound = first || loss <= 2;
    if (sound && w1 >= 45 && second < 97 && sacrifice(s, m) >= 2) return out('brilliant');
    if (first && before[1] && w0 - second >= 10 && w1 >= 35 && !(s.board[m.to] && exchange(s, m.to) >= 2 && w0 - second < 25)) return out('great');
    if (first) return out('best'); if (loss <= 2) return out('excellent'); if (loss <= 5) return out('good'); if (loss <= 10) return out('inaccuracy');
    if (swing >= 10 && w0 >= 65 && w1 >= 38) return out('miss');
    return out(loss <= 20 ? 'mistake' : 'blunder');
  }

  /* ---------- Stockfish ---------- */
  function engine(open) {
    const queue = []; let job = null, port, alive = true, ready = false;
    const next = () => { if (job || !ready || !queue.length) return; job = queue.shift(); port(`setoption name MultiPV value ${job.multi}`); port(`setoption name Skill Level value ${job.skill}`); port(`position fen ${job.fen}`); port(`go depth ${job.depth}` + (job.ms ? ` movetime ${job.ms}` : '')); };
    function line(l) {
      if (typeof l !== 'string') return; if (l === 'uciok') { ready = true; return next(); } if (!job) return;
      const m = l.match(/^info .*?\bdepth (\d+)\b.*?\bmultipv (\d+) score (cp|mate) (-?\d+)(?: (?:upper|lower)bound)?.*? pv (.+)/);
      if (m) { if (/bound/.test(l)) return; const k = m[2] - 1; job.lines[k] = { [m[3]]: +m[4], pv: m[5].trim().split(' '), depth: +m[1] }; job.at = Math.min(...job.lines.filter(Boolean).map(x => x.depth)); if (job.enough && job.at >= job.enough) { port('stop'); job.enough = 0; } return; }
      const b = l.match(/^bestmove (\S+)/); if (b) { const j = job; job = null; j.done({ lines: j.lines.filter(Boolean), move: b[1] }); next(); }
    }
    port = open(line); port('uci');
    return {
      ask: (s, { depth = 13, ms = 0, multi = 1, skill = 20 } = {}) => new Promise((done, fail) => { if (!alive) return fail(new Error('engine stopped')); queue.push({ fen: fen(s), depth, ms, multi, skill, lines: [], at: 0, done }); next(); }),
      /* the running analysis may end as soon as it has reached this depth */
      hurry(depth) { if (job) { if (job.at >= depth) port('stop'); else job.enough = depth; } }, clear() { queue.length = 0; if (job) port('stop'); }, close() { alive = false; }
    };
  }
  /* in the browser */
  function start(c, failed) {
    const w = new Worker('engine/stockfish.wasm.js'); let e = null;
    w.onerror = x => { if (x.preventDefault) x.preventDefault(); if (e) e.close(); failed(); };
    e = engine(line => { w.onmessage = x => line(x.data); return cmd => w.postMessage(cmd); }); c.leave(() => { e.close(); w.terminate(); }); return e;
  }
  return { san, read, pretty, fen, uci, idx, sq, opening, chance, flip, label, rate, sacrifice, exchange, engine, start, RATING };
})();
if (typeof module !== 'undefined') module.exports = Coach;
