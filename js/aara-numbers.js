/* Number games for a 5-year-old: pictures first, then bigger numbers, then only digits. All offline. */
(() => {
  const who = 'aara', TOTAL = 8, PRAISE = ['Well done!', 'Super!', 'Yes!', 'Great job!'], THINGS = ['🍎', '🍓', '🐥', '⭐', '🚗', '🌸', '🍪', '🐟', '🎈', '🦋', '🐞', '🍩'];
  const ask = (root, c, make, title = 'Number star!') => App.quiz(root, c, { total: TOTAL, make, hear: true, praise: PRAISE, title, message: 'You are brilliant at numbers' });
  const card = (c, html, small) => { const d = c.el('div', 'card pics' + (small ? ' many' : '')); d.innerHTML = html; return d; }, many = (t, n) => `<span class="grp">${Array(n).fill(t).join(' ')}</span>`, hole = '<b class="hole">?</b>';
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  /* biggest sum, what is shown */
  const ADD = [[4, 'pics'], [5, 'pics'], [6, 'pics'], [8, 'pics'], [10, 'pics'], [10, 'both'], [10, 'digits'], [10, 'double'], [12, 'pics'], [10, 'gap'], [12, 'digits'], [15, 'pics'], [10, 'three'], [15, 'digits'], [20, 'double'], [20, 'digits']];
  App.add({ who, id: 'addfun', title: 'Add Them Up', icon: '➕', blurb: 'From 1 + 1 to 20', levels: ADD.length, goal: i => ({ pics: `up to ${ADD[i][0]}, with pictures`, both: 'pictures and numbers', digits: `up to ${ADD[i][0]}, only numbers`, double: 'twins: the same twice', gap: 'which number is hidden?', three: 'three numbers' })[ADD[i][1]], start(root, c) {
    const [top, how] = ADD[c.level];
    ask(root, c, (n, old) => {
      let a, b, s; do { s = Math.max(2, Math.ceil(top * .4)) + c.rand(top - Math.max(2, Math.ceil(top * .4)) + 1); a = 1 + c.rand(s - 1); b = s - a; if (how === 'double') { a = b = 1 + c.rand(top / 2); s = 2 * a; } } while (old && old.key === a + '+' + b && top > 4);
      const t = c.pick(THINGS), key = a + '+' + b;
      if (how === 'gap') return { key, ask: `${a} plus what makes ${s}?`, aloud: [`${a} plus`, 'what, makes', String(s)], show: card(c, `${a} + ${hole} = ${s}`), answer: b, options: App.near(c, b, 3, 3, 0, 10) };
      if (how === 'three') { const x = 1 + c.rand(3), y = 1 + c.rand(3), z = 1 + c.rand(4); return { key: '' + x + y + z, ask: 'How many all together?', show: card(c, `${many(t, x)} ➕ ${many(t, y)} ➕ ${many(t, z)}`), answer: x + y + z, options: App.near(c, x + y + z, 3, 3, 2, 12) }; }
      return { key, ask: `${a} plus ${b} makes how many?`, aloud: [`${a} plus`, `${b} makes how many?`], answer: s, options: App.near(c, s, 3, 3, 1, 20),
        show: card(c, how === 'digits' ? `${a} + ${b} = ${hole}` : `${many(t, a)} ➕ ${many(t, b)}` + (how === 'both' ? `<br>${a} + ${b} = ${hole}` : ''), s > 8) };
    });
  }});

  const SUB = [[4, 'pics'], [5, 'pics'], [6, 'pics'], [8, 'pics'], [10, 'pics'], [8, 'both'], [10, 'both'], [6, 'digits'], [10, 'digits'], [12, 'pics'], [10, 'gap'], [12, 'digits'], [15, 'digits'], [20, 'digits']];
  App.add({ who, id: 'takeaway', title: 'Take Away', icon: '➖', blurb: 'How many are left?', levels: SUB.length, goal: i => ({ pics: `from ${SUB[i][0]}, with pictures`, both: 'pictures and numbers', digits: `from ${SUB[i][0]}, only numbers`, gap: 'how many flew away?' })[SUB[i][1]], start(root, c) {
    const [top, how] = SUB[c.level];
    ask(root, c, (n, old) => {
      let a, b; do { a = Math.max(2, Math.ceil(top * .5)) + c.rand(top - Math.max(2, Math.ceil(top * .5)) + 1); b = 1 + c.rand(a - 1); } while (old && old.key === a + '-' + b && top > 4);
      const t = c.pick(['🐥', '🦋', '🐞', '🎈', '🐦', '🐝']), key = a + '-' + b, gone = Array.from({ length: a }, (_, i) => `<span class="${i >= a - b ? 'gone' : ''}">${t}</span>`).join(' ');
      if (how === 'gap') return { key, ask: 'How many flew away?', show: card(c, `${a} − ${hole} = ${a - b}`), answer: b, options: App.near(c, b, 3, 3, 0, 10) };
      return { key, ask: `${a} take away ${b}. How many are left?`, aloud: [`${a} take away`, String(b), 'How many are left?'], answer: a - b, options: App.near(c, a - b, 3, 3, 0, 20),
        show: card(c, how === 'digits' ? `${a} − ${b} = ${hole}` : gone + (how === 'both' ? `<br>${a} − ${b} = ${hole}` : ''), a > 8) };
    });
  }});

  /* highest number, step, how many gaps can be anywhere */
  const GAP = [[6, 1], [10, 1], [10, -1], [15, 1], [20, 1], [20, -1], [30, 1], [40, 1], [30, -1], [60, 1], [100, 1], [100, -1], [100, 10], [100, 10, 1]];
  App.add({ who, id: 'missingnum', title: 'Missing Number', icon: '❓', blurb: 'Fill the gap, up to 100', levels: GAP.length, goal: i => GAP[i][1] < 0 ? `count back from ${GAP[i][0]}` : GAP[i][1] === 10 ? 'jump by tens' : `numbers up to ${GAP[i][0]}`, start(root, c) {
    const [top, step, odd] = GAP[c.level], len = 5;
    ask(root, c, () => {
      const size = Math.abs(step) * (len - 1), low = top <= 20 ? 1 : Math.max(1, Math.floor(top * .4)); let s = low + c.rand(Math.max(1, top - size - low + 1)); if (step === 10) s = odd ? 1 + c.rand(55) : 10 * (1 + c.rand(6));
      let seq = range(0, len - 1).map(i => s + i * Math.abs(step)); if (step < 0) seq.reverse(); const gap = 1 + c.rand(len - 1);
      return { ask: 'Which number is missing?', show: card(c, seq.map((n, i) => i === gap ? hole : `<b class="num">${n}</b>`).join('')), answer: seq[gap], options: App.near(c, seq[gap], 3, step === 10 ? 10 : 3, 1, 110) };
    });
  }});

  const SKIP = [[2, 10], [2, 20], [10, 60], [10, 100], [5, 30], [5, 60], [2, 30, 1], [3, 18], [3, 30], [4, 24], [4, 40], [5, 100, 1], [6, 36], [10, 100, -1]];
  App.add({ who, id: 'skipcount', title: 'Jump Counting', icon: '🐸', blurb: 'By 2, 5, 10, 3, 4…', levels: SKIP.length, goal: i => `jump by ${['', '', 'twos', 'threes', 'fours', 'fives', 'sixes', '', '', '', 'tens'][SKIP[i][0]]}${SKIP[i][2] < 0 ? ', backwards' : ''}`, start(root, c) {
    const [step, top, odd] = SKIP[c.level];
    ask(root, c, () => {
      const max = Math.max(1, Math.floor(top / step) - 3), k = 1 + c.rand(max); const seq = [0, 1, 2, 3].map(i => step * (k + i)); if (odd < 0) seq.reverse();
      const gap = odd ? 1 + c.rand(3) : 3, pads = seq.map((n, i) => `<span class="pad2">${i === gap ? hole : n}${i === gap - 1 ? '<i>🐸</i>' : ''}</span>`).join('');
      return { ask: odd ? 'Which number is missing?' : `Count by ${step}s. What comes next?`, show: card(c, pads), answer: seq[gap], options: c.shuffle([seq[gap], seq[gap] + step, Math.max(0, seq[gap] - (step === 2 ? 1 : step))]) };
    });
  }});

  /* ---------- Ten Frame: show a number, one more, one less, what is missing to ten, two frames ---------- */
  const TEN = [['show', 5], ['show', 10], ['more', 5], ['make', 10], ['less', 10], ['more', 9], ['make', 10], ['show', 15], ['show', 20], ['double', 10], ['more', 19], ['less', 20], ['double', 20], ['mix', 20]];
  App.add({ who, id: 'tenframe', title: 'Ten Frame', icon: '🔟', blurb: 'Show the number', levels: TEN.length, goal: i => ({ show: `numbers up to ${TEN[i][1]}`, more: 'one more', less: 'one less', make: 'fill it up to ten', double: 'twice as many', mix: 'everything mixed' })[TEN[i][0]], start(root, c) {
    const [kind, top] = TEN[c.level], cells = top > 10 ? 20 : 10; let round = 0, wrong = 0, target, filled, fixed, line, old = -1;
    const stars = c.el('div', 'status'), prompt = c.el('div', 'prompt'), frame = c.el('div', 'grid tenframe'), row = c.el('div', 'row'), btn = c.el('button', 'btn on', '✔ Done'), hear = c.el('button', 'btn', '🔊'); row.append(hear, btn); if (cells > 10) frame.classList.add('two');
    root.append(stars, prompt, frame, row, c.el('div', 'keyhelp', 'Tap the boxes to put a dot in them')); hear.onclick = () => c.say(line);
    function next() {
      const k = kind === 'mix' ? c.pick(['show', 'more', 'less', 'double']) : kind; let n; do { n = 1 + c.rand(top); } while (n === old); old = n; fixed = 0; let text;
      if (k === 'show') { target = n; text = `Show me ${n}`; line = ['Show me', String(n)]; }
      if (k === 'more') { n = Math.min(n, cells - 1); target = n + 1; text = `One more than ${n}`; line = ['One more than', String(n)]; }
      if (k === 'less') { n = Math.max(2, n); target = n - 1; text = `One less than ${n}`; line = ['One less than', String(n)]; }
      if (k === 'double') { n = 1 + c.rand(cells / 2); target = 2 * n; text = `${n} and ${n}`; line = [String(n), 'and', String(n)]; }
      if (k === 'make') { fixed = Math.min(9, n); target = 10; text = `${fixed} and how many make 10?`; line = [String(fixed), 'and how many make ten?']; }
      filled = fixed; frame.innerHTML = ''; frame.dataset.target = target; frame.dataset.fixed = fixed; prompt.textContent = text; stars.textContent = '⭐'.repeat(round) + '☆'.repeat(TOTAL - round);
      for (let i = 0; i < cells; i++) { const b = c.el('button', 'tfcell' + (i < fixed ? ' fixed' : '')); b.type = 'button'; b.setAttribute('aria-label', 'box ' + (i + 1)); if (i >= fixed) b.onclick = () => { b.classList.toggle('on'); filled += b.classList.contains('on') ? 1 : -1; c.tone(400 + filled * 30, .06); }; frame.append(b); }
      c.say(line);
    }
    btn.onclick = () => {
      if (filled !== target) { wrong++; c.bad(); c.say(filled < target ? 'A few more' : 'Too many'); App.shake(frame); return; }
      c.good(); round++; c.say('Super!'); btn.disabled = true; c.wait(() => { btn.disabled = false; round >= TOTAL ? c.passed(c.starsFor(wrong), 'Ten out of ten!', 'You can show any number') : next(); }, 800);
    };
    next();
  }});

  App.voiced.push(() => ({ en: ['Try again', ...PRAISE, 'How many all together?', 'How many flew away?', 'How many are left?', 'Which number is missing?', ['what, makes', 'what, makes'], 'A few more', 'Too many', ['Show me', 'Show me'], 'One more than', 'One less than', 'and', 'and how many make ten?',
    ...range(1, 19).flatMap(n => [[`${n} plus`, `${n} plus`], `${n} makes how many?`]), ...range(2, 20).map(n => `${n} take away`),
    ...[[2, 'twos'], [3, 'threes'], [4, 'fours'], [5, 'fives'], [6, 'sixes'], [10, 'tens']].map(([n, w]) => [`Count by ${n}s. What comes next?`, `Count by ${w}. What comes next?`])] }));
})();
