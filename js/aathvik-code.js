/* Code Quest (Aathvik): guide a robot through mazes with blocks: sequences, loops, conditions, functions.
   Every level also shows the real JavaScript behind the blocks. Works fully offline. */
(() => {
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];            // up, right, down, left
  const START = { u: 0, r: 1, d: 2, l: 3 };
  const B = (t, x = {}) => ({ t, ...x });
  const F = () => B('fwd'), L = () => B('left'), R = () => B('right');
  const REP = (n, body) => B('rep', { n, body }), CALL = () => B('call');
  const IF = (cond, then, els = []) => B('if', { cond, then, els });

  /* '#' bush, '.' path, '*' gem, 'G' goal, u/r/d/l = robot start and facing */
  const LEVELS = [
    { name: 'First steps', hint: 'Walk the robot to the flag. Tap ⬆ to add a step.',
      aloud: 'Walk the robot to the flag. Tap forward to add a step.', allow: ['fwd'],
      map: ['#####', 'r...G', '#####'], sol: { main: [F(), F(), F(), F()] } },
    { name: 'Turn around', hint: 'Use ↰ and ↱ to turn at the corners.',
      aloud: 'Use left and right to turn at the corners.', allow: ['fwd', 'left', 'right'],
      map: ['r..##', '##.##', '##..G'], sol: { main: [F(), F(), R(), F(), F(), L(), F(), F()] } },
    { name: 'Repeat it', hint: 'A 🔁 loop repeats blocks. Tap the + and − to change how many times.',
      aloud: 'A loop repeats blocks. Tap plus and minus to change how many times.', allow: ['fwd', 'left', 'right', 'rep'],
      map: ['r.....#', '#####.#', '#####G#'], sol: { main: [REP(5, [F()]), R(), REP(2, [F()])] } },
    { name: 'Gem stairs', hint: 'Spot the pattern. The same four blocks repeat. Collect all the 💎.',
      aloud: 'Spot the pattern. The same four blocks repeat. Collect all the gems.', allow: ['fwd', 'left', 'right', 'rep'],
      map: ['r.###', '#*.##', '##*.#', '###*G'], sol: { main: [REP(3, [F(), R(), F(), L()]), F()] } },
    { name: 'Look ahead', hint: 'An ❓ block asks a question. If the path continues forward, go. Otherwise turn right.',
      aloud: 'The if block asks a question. If the path continues forward, go. Otherwise, turn right.', allow: ['fwd', 'right', 'rep', 'if'],
      map: ['r....', '####.', 'G....'], sol: { main: [REP(15, [IF('ahead', [F()], [R()])])] } },
    { name: 'The other way', hint: 'This path turns left at the corners. Change the turn in your else part.',
      aloud: 'This path turns left at the corners. Change the turn in your else part.', allow: ['fwd', 'left', 'right', 'rep', 'if'],
      map: ['....l', '.####', '....G'], sol: { main: [REP(15, [IF('ahead', [F()], [L()])])] } },
    { name: 'Smart robot', hint: 'Tap the question word to switch it between ahead, right and left. You can put an ❓ inside an else.',
      aloud: 'Tap the question word to switch it between ahead, right and left. You can put an if inside an else.', allow: ['fwd', 'left', 'right', 'rep', 'if'],
      map: ['r..###', '##.###', '##...#', '####.#', '####G#'],
      sol: { main: [REP(15, [IF('ahead', [F()], [IF('right', [R()], [L()])])])] } },
    { name: 'Make a function', hint: '𝑓 is your own block. Build it once in the 𝑓 box, then call it as often as you like.',
      aloud: 'This is your own function block. Build it once in the function box, then call it as often as you like.', allow: ['fwd', 'left', 'right', 'rep', 'call'], func: true,
      map: ['r.######', '#*.#####', '##*....#', '######*.', '#######G'],
      sol: { main: [CALL(), CALL(), REP(3, [F()]), CALL(), CALL()], f: [F(), R(), F(), L()] } },
    { name: 'Loop in a loop', hint: 'Put a 🔁 inside another 🔁. Every side of the square is the same.', aloud: 'Put a loop inside another loop. Every side of the square is the same.', allow: ['fwd', 'left', 'right', 'rep'],
      map: ['r..*', '###.', '###.', 'G..*'], sol: { main: [REP(3, [REP(3, [F()]), R()])] } },
    { name: 'Long stairs', hint: 'Two steps forward, one step down. How often?', aloud: 'Two steps forward, one step down. How often?', allow: ['fwd', 'left', 'right', 'rep'],
      map: ['r..######', '##*..####', '####*..##', '######*..', '########G'], sol: { main: [REP(4, [F(), F(), R(), F(), L()])] } },
    { name: 'Dragon teeth', hint: 'Down, across, up, across. Find the part that repeats.', aloud: 'Down, across, up, across. Find the part that repeats.', allow: ['fwd', 'left', 'right', 'rep'],
      map: ['r#...#...#..G', '.#.#.#.#.#.##', '..*#..*#..*##'], sol: { main: [REP(3, [R(), F(), F(), L(), F(), F(), L(), F(), F(), R(), F(), F()])] } },
    { name: 'Broken stairs', hint: 'The steps have different lengths. If you can go ahead, go. Else step down.', aloud: 'The steps have different lengths. If you can go ahead, go. Else, step down.', allow: ['fwd', 'left', 'right', 'rep', 'if'],
      map: ['r.*.#####', '###..####', '####.*..#', '#######.G'], sol: { main: [REP(15, [IF('ahead', [F()], [R(), F(), L()])])] } },
    { name: 'The winding path', hint: 'One small program can follow the whole path. Use an ❓ inside the else.', aloud: 'One small program can follow the whole path. Use an if inside the else.', allow: ['fwd', 'left', 'right', 'rep', 'if'],
      map: ['r..*#####', '###.#...#', '###.#.#*#', '###...#.#', '#######.#', 'G..*....#'], sol: { main: [REP(30, [IF('ahead', [F()], [IF('right', [R()], [L()])])])] } },
    { name: 'Three towers', hint: 'No loops here! Teach the robot one tower in 𝑓, then call it three times.', aloud: 'No loops here! Teach the robot one tower in the function box, then call it three times.', allow: ['fwd', 'left', 'right', 'call'], func: true,
      map: ['..*#..*#..*##', '.#.#.#.#.#.##', 'r#...#...#..G'], sol: { main: [CALL(), CALL(), CALL()], f: [L(), F(), F(), R(), F(), F(), R(), F(), F(), L(), F(), F()] } },
    { name: 'The flower', hint: 'Walk along a petal, turn around, come back. Then the next petal.', aloud: 'Walk along a petal, turn around, come back. Then the next petal.', allow: ['fwd', 'left', 'right', 'rep'],
      map: ['##*##', '##.##', '*.u.G', '##.##', '##*##'], sol: { main: [REP(4, [F(), F(), R(), R(), F(), F(), R()])] } },
    { name: 'Mow the lawn', hint: 'Go right, come back left. Collect every 💎 on the lawn.', aloud: 'Go right, come back left. Collect every gem on the lawn.', allow: ['fwd', 'left', 'right', 'rep'],
      map: ['r****', '*****', '*****', '*****', 'G####'], sol: { main: [REP(2, [REP(4, [F()]), R(), F(), R(), REP(4, [F()]), L(), F(), L()])] } },
    { name: 'Right hand rule', hint: 'Real robots do this: is the path on the right free? Turn and go. Else go ahead. Else turn left.', aloud: 'Real robots do this. Is the path on the right free? Turn and go. Else go ahead. Else turn left.', allow: ['fwd', 'left', 'right', 'rep', 'if'],
      map: ['r.#....', '#.#.##.', '#..*#..', '###.#.#', 'G.*...#'], sol: { main: [REP(20, [IF('right', [R(), F()], [IF('ahead', [F()], [L()])])])] } },
    { name: 'Left hand rule', hint: 'Now the wall is on the other side. Keep your left hand on it.', aloud: 'Now the wall is on the other side. Keep your left hand on it.', allow: ['fwd', 'left', 'right', 'rep', 'if'],
      map: ['..*.#.l', '.##.#.#', '.#..#..', '.#.##.*', 'G#.....'], sol: { main: [REP(30, [IF('left', [L(), F()], [IF('ahead', [F()], [R()])])])] } },
    { name: 'The hedge maze', hint: 'A real maze. The right hand rule always finds the way out.', aloud: 'A real maze. The right hand rule always finds the way out.', allow: ['fwd', 'left', 'right', 'rep', 'if'],
      map: ['r....#...', '####.#.##', '.*...#...', '.#######.', '.....#.*.', '####.#.#.', '....*..#G'], sol: { main: [REP(50, [IF('right', [R(), F()], [IF('ahead', [F()], [L()])])])] } },
    { name: 'The great labyrinth', hint: 'The last test. Which hand gets you to the flag with all the 💎?', aloud: 'The last test. Which hand gets you to the flag with all the gems?', allow: ['fwd', 'left', 'right', 'rep', 'if'],
      map: ['.......#..l', '######.###.', '.#...#...#.', '.#.#*###.#.', '...#...#.#.', '.#####.#.#.', '..*#...#.#.', '##.#.###.#.', 'G..#..*....'], sol: { main: [REP(50, [IF('left', [L(), F()], [IF('ahead', [F()], [R()])])])] } }
  ];
  const parse = lv => {
    const cells = lv.map.map(r => [...r]); let pos, dir = 1, goal, gems = new Set();
    cells.forEach((row, y) => row.forEach((ch, x) => {
      if (START[ch] !== undefined) { pos = [x, y]; dir = START[ch]; cells[y][x] = '.'; }
      if (ch === 'G') goal = [x, y];
      if (ch === '*') gems.add(x + ',' + y);
    }));
    return { cells, pos, dir, goal, gems, w: cells[0].length, h: cells.length };
  };
  const open = (g, x, y) => y >= 0 && y < g.h && x >= 0 && x < g.w && g.cells[y][x] !== '#';
  const look = (g, st, side) => { const d = DIRS[(st.dir + side + 4) % 4]; return open(g, st.pos[0] + d[0], st.pos[1] + d[1]); };
  const COND = { ahead: 0, right: 1, left: -1 };
  const count = l => l.reduce((n, b) => n + 1 + (b.body ? count(b.body) : 0) + (b.then ? count(b.then) + count(b.els) : 0), 0);

  /* Runs a program and returns every state along the way, plus the outcome. */
  function simulate(lv, prog) {
    const g = parse(lv), st = { pos: g.pos.slice(), dir: g.dir }, got = new Set(), trace = [{ pos: st.pos.slice(), dir: st.dir, got: 0 }];
    let steps = 0, outcome = null;
    function* walk(list, depth) {
      for (const b of list) {
        if (b.t === 'fwd' || b.t === 'left' || b.t === 'right') yield b.t;
        else if (b.t === 'rep') for (let i = 0; i < b.n; i++) yield* walk(b.body, depth);
        else if (b.t === 'if') yield* walk(look(g, st, COND[b.cond]) ? b.then : b.els, depth);
        else if (b.t === 'call' && depth < 1) yield* walk(prog.f || [], depth + 1);
      }
    }
    for (const act of walk(prog.main, 0)) {
      if (++steps > 600) { outcome = 'too long'; break; }
      if (act === 'left') st.dir = (st.dir + 3) % 4; else if (act === 'right') st.dir = (st.dir + 1) % 4;
      else {
        const d = DIRS[st.dir], nx = st.pos[0] + d[0], ny = st.pos[1] + d[1];
        if (!open(g, nx, ny)) { trace.push({ pos: st.pos.slice(), dir: st.dir, got: got.size, bump: true }); outcome = 'bump'; break; }
        st.pos = [nx, ny]; if (g.gems.has(nx + ',' + ny)) got.add(nx + ',' + ny);
      }
      trace.push({ pos: st.pos.slice(), dir: st.dir, got: got.size });
      if (st.pos[0] === g.goal[0] && st.pos[1] === g.goal[1]) { outcome = 'goal'; break; }
    }
    if (!outcome) outcome = 'short';
    const blocks = count(prog.main) + count(prog.f || []);
    return { trace, outcome, gems: got.size, allGems: g.gems.size, blocks };
  }
  const par = lv => count(lv.sol.main) + count(lv.sol.f || []);
  const toCode = (list, ind = '  ') => list.map(b => {
    if (b.t === 'fwd') return ind + 'moveForward();';
    if (b.t === 'left') return ind + 'turnLeft();';
    if (b.t === 'right') return ind + 'turnRight();';
    if (b.t === 'call') return ind + 'myFunction();';
    const fn = { ahead: 'pathAhead', right: 'pathRight', left: 'pathLeft' };
    if (b.t === 'rep') return `${ind}for (let i = 0; i < ${b.n}; i++) {\n${toCode(b.body, ind + '  ')}\n${ind}}`;
    return `${ind}if (${fn[b.cond]}()) {\n${toCode(b.then, ind + '  ')}\n${ind}} else {\n${toCode(b.els, ind + '  ')}\n${ind}}`;
  }).join('\n');
  window.CodeQuest = { LEVELS, simulate, par };            // used by the automated tests

  App.add({ who: 'aathvik', id: 'codequest', title: 'Code Quest', icon: '🤖', blurb: 'Program the robot', levels: LEVELS.length, goal: i => LEVELS[i].name, old: get => LEVELS.map((_, i) => get('.L' + i)), start(root, c) {
    const TIMES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30, 50];
    const ICON = { fwd: '⬆', left: '↰', right: '↱', rep: '🔁', if: '❓', call: '𝑓' }, NAME = { fwd: 'Forward', left: 'Left', right: 'Right', rep: 'Repeat', if: 'If', call: 'Call 𝑓' };
    const li = c.level; let prog, target, running = false, showCode = false, timer = 0, sim;
    const wrap = c.el('div', 'cq'), left = c.el('div', 'cq-left'), right = c.el('div', 'cq-right');
    const info = c.el('div', 'status'), hint = c.el('div', 'cq-hint'), board = c.el('div', 'cq-board');
    const mainBox = c.el('div', 'cq-box'), funcBox = c.el('div', 'cq-box cq-func'), codeBox = c.el('pre', 'cq-code'), palette = c.el('div', 'cq-palette'), ctl = c.el('div', 'row cq-ctl');
    const run = c.el('button', 'btn big on', '▶ Run'), reset = c.el('button', 'btn big', '↺ Reset'), codeBtn = c.el('button', 'btn big', '</> Code');
    ctl.append(reset, run, codeBtn);
    left.append(info, board, hint); right.append(mainBox, funcBox, codeBox, palette, ctl); wrap.append(left, right); root.append(wrap);
    function load() {
      clearInterval(timer); running = false; const lv = LEVELS[li];
      prog = { main: [], f: [] }; target = prog.main; sim = null; showCode = false;
      hint.textContent = lv.hint; drawBoard(parse(lv).pos, parse(lv).dir, new Set()); render(); info.textContent = `${lv.name} · best is ${par(lv)} blocks`;
      c.say(lv.hint);
    }
    /* ----- board ----- */
    function drawBoard(pos, dir, collected, bump) {
      const lv = LEVELS[li], g = parse(lv); board.style.setProperty('--cols', g.w); board.style.setProperty('--rows', g.h); board.innerHTML = '';
      g.cells.forEach((row, y) => row.forEach((ch, x) => {
        const t = c.el('div', 'cq-tile' + (ch === '#' ? ' bush' : '')); if (ch === '#') t.textContent = '🌳';
        if (ch === 'G') t.textContent = '🏁'; if (ch === '*' && !collected.has(x + ',' + y)) t.textContent = '💎';
        if (pos[0] === x && pos[1] === y) { const bot = c.el('div', 'cq-bot' + (bump ? ' bump' : ''), '🤖'); const nose = c.el('span', 'cq-nose', '▲'); nose.style.transform = `rotate(${dir * 90}deg) translateY(-130%)`; t.append(bot, nose); }
        board.append(t);
      }));
    }
    /* ----- program editor ----- */
    function blockEl(b, list, i) {
      const el = c.el('div', 'cq-block t-' + b.t);
      const head = c.el('div', 'cq-head'); el.append(head);
      const del = c.el('button', 'cq-x', '✕'); del.type = 'button'; del.setAttribute('aria-label', 'remove'); del.onclick = e => { e.stopPropagation(); if (running) return; list.splice(i, 1); if (!inTree(target)) target = prog.main; render(); };
      if (b.t === 'rep') {
        const m = c.el('button', 'cq-n', '−'), p = c.el('button', 'cq-n', '+'), n = c.el('span', 'cq-count', String(b.n));
        m.onclick = e => { e.stopPropagation(); if (!running) { b.n = TIMES[Math.max(0, TIMES.indexOf(b.n) - 1)]; render(); } }; p.onclick = e => { e.stopPropagation(); if (!running) { b.n = TIMES[Math.min(TIMES.length - 1, TIMES.indexOf(b.n) + 1)]; render(); } };
        head.append('🔁 repeat ', m, n, p, ' times'); el.append(slot(b.body));
      } else if (b.t === 'if') {
        const q = c.el('button', 'cq-cond', b.cond); q.onclick = e => { e.stopPropagation(); if (!running) { b.cond = { ahead: 'right', right: 'left', left: 'ahead' }[b.cond]; render(); } };
        head.append('❓ if path ', q, ' is free'); el.append(slot(b.then), c.el('div', 'cq-else', 'else'), slot(b.els));
      } else head.append(ICON[b.t] + ' ' + NAME[b.t]);
      head.append(del); return el;
    }
    function slot(list) { const s = c.el('div', 'cq-slot' + (list === target ? ' active' : '')); s.onclick = e => { e.stopPropagation(); if (!running) { target = list; render(); } }; list.forEach((b, i) => s.append(blockEl(b, list, i))); if (!list.length) s.append(c.el('span', 'cq-empty', 'tap a block below')); return s; }
    function inTree(list) { const walk = l => l === list || l.some(b => (b.body && walk(b.body)) || (b.then && (walk(b.then) || walk(b.els)))); return walk(prog.main) || walk(prog.f); }
    function render() {
      const lv = LEVELS[li];
      mainBox.innerHTML = ''; funcBox.innerHTML = ''; mainBox.append(c.el('div', 'cq-title', 'Main program'), slot(prog.main));
      funcBox.style.display = lv.func ? '' : 'none'; if (lv.func) funcBox.append(c.el('div', 'cq-title', '𝑓 My function'), slot(prog.f));
      mainBox.style.display = showCode ? 'none' : ''; if (lv.func && showCode) funcBox.style.display = 'none';
      codeBox.style.display = showCode ? '' : 'none';
      codeBox.textContent = (lv.func ? `function myFunction() {\n${toCode(prog.f)}\n}\n\n` : '') + toCode(prog.main, '') || '// add blocks to see the code';
      palette.innerHTML = '';
      lv.allow.forEach(t => { if (t === 'call' && target === prog.f) return; const b = c.el('button', 'btn cq-pal', `${ICON[t]} ${NAME[t]}`); b.type = 'button'; b.dataset.add = t; b.onclick = () => add(t); palette.append(b); });
      codeBtn.classList.toggle('on', showCode);
    }
    function add(t) {
      if (running) return; c.tone(500, .05);
      const node = t === 'rep' ? B('rep', { n: 3, body: [] }) : t === 'if' ? B('if', { cond: 'ahead', then: [], els: [] }) : B(t);
      target.push(node); if (t === 'rep') target = node.body; if (t === 'if') target = node.then; render();
    }
    /* ----- running ----- */
    function play() {
      if (running) return; const lv = LEVELS[li]; sim = simulate(lv, prog); running = true; let i = 0; const got = new Set(), g = parse(lv);
      drawBoard(g.pos, g.dir, got);
      timer = setInterval(() => {
        if (!c.alive()) { clearInterval(timer); return; }
        i++; const s = sim.trace[i]; if (!s) { clearInterval(timer); finish(); return; }
        if (g.gems.has(s.pos[0] + ',' + s.pos[1])) { got.add(s.pos[0] + ',' + s.pos[1]); c.tone(900, .08); } else c.tone(s.bump ? 140 : 360, .05);
        drawBoard(s.pos, s.dir, got, s.bump);
      }, 380);
    }
    function finish() {
      running = false; const lv = LEVELS[li];
      if (sim.outcome === 'goal') {
        const n = 1 + (sim.gems === sim.allGems ? 1 : 0) + (sim.blocks <= par(lv) ? 1 : 0); c.good();
        c.wait(() => c.passed(n, n === 3 ? 'Perfect!' : 'Level complete!', `${sim.blocks} blocks (best is ${par(lv)})` + (n < 3 ? (sim.gems < sim.allGems ? ' · grab all the 💎' : ' · use fewer blocks') : '')), 500);
      } else {
        c.bad(); const why = { bump: 'The robot bumped into a bush. Check your turns.', short: 'The program ended before the flag. Add more blocks.', 'too long': 'That loop never ends. Check your repeat.' }[sim.outcome];
        hint.textContent = why; c.say(why);
      }
    }
    run.onclick = play; reset.onclick = () => { if (!running) { prog.main.length = 0; prog.f.length = 0; target = prog.main; load(); } };
    codeBtn.onclick = () => { showCode = !showCode; render(); };
    c.on(window, 'keydown', e => { if (document.getElementById('overlay') || running) return; const k = { ArrowUp: 'fwd', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
      if (k && LEVELS[li].allow.includes(k)) { e.preventDefault(); add(k); } else if (e.key === 'Enter') play(); else if (e.key === 'Backspace' && target.length) { target.pop(); render(); } });
    c.every(() => {}, 5000); load();
  }});
  App.voiced.push(() => ({ en: [...LEVELS.map(l => [l.hint, l.aloud]), 'The robot bumped into a bush. Check your turns.', 'The program ended before the flag. Add more blocks.', 'That loop never ends. Check your repeat.'] }));
})();
