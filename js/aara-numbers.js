/* Number games for a 5-year-old: tiny sums, big pictures, spoken prompts. All offline. */
(() => {
  const who = 'aara', ROUNDS = 8;
  const THINGS = ['🍎','🍓','🐥','⭐','🚗','🌸','🍪','🐟','🎈','🦋'];
  const opts3 = (c, ans, lo, hi) => { const s = new Set([ans]); while (s.size < 3) s.add(Math.max(lo, Math.min(hi, ans + c.rand(7) - 3))); return c.shuffle([...s]); };

  function quiz(root, c, make) {
    let round = 0, cur;
    const stars = c.el('div', 'status'), prompt = c.el('div', 'prompt'), show = c.el('div'), opts = c.el('div', 'row'), hear = c.el('button', 'btn', '🔊 Hear again');
    hear.onclick = () => c.say(cur.ask); root.append(stars, prompt, show, opts, hear);
    const starRow = () => stars.textContent = '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round);
    function next() {
      cur = make(cur); starRow(); prompt.textContent = cur.ask; show.innerHTML = ''; opts.innerHTML = '';
      if (cur.show) show.append(cur.show);
      let locked = false;
      cur.options.forEach(o => {
        const b = c.el('button', 'btn big', String(o)); b.dataset.ok = o === cur.answer ? '1' : '';
        b.onclick = () => {
          if (locked) return;
          if (o !== cur.answer) { c.bad(); c.say('Try again'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
          locked = true; b.classList.add('on'); c.good(); round++; starRow(); c.say(c.pick(['Well done!', 'Super!', 'Yes!', 'Great job!']));
          c.wait(() => round >= ROUNDS ? c.win('Number star!', 'You are brilliant at numbers', () => { round = 0; next(); }, '🔢') : next(), 900);
        };
        opts.append(b);
      });
      c.say(cur.ask);
    }
    next();
  }
  const pics = (c, a, n) => c.el('div', 'card pics', Array(n).fill(a).join(' '));

  App.add({ who, id: 'addfun', title: 'Add Them Up', icon: '➕', blurb: 'Count both groups', start(root, c) {
    quiz(root, c, () => { const a = 1 + c.rand(5), b = 1 + c.rand(5), t = c.pick(THINGS), s = c.el('div', 'card pics', `${Array(a).fill(t).join(' ')}  ➕  ${Array(b).fill(t).join(' ')}`);
      return { ask: `${a} plus ${b} makes how many?`, show: s, answer: a + b, options: opts3(c, a + b, 2, 10) }; });
  }});
  App.add({ who, id: 'takeaway', title: 'Take Away', icon: '➖', blurb: 'How many are left?', start(root, c) {
    quiz(root, c, () => { const a = 3 + c.rand(6), b = 1 + c.rand(a - 1), t = c.pick(THINGS), s = c.el('div', 'card pics', Array(a).fill(t).join(' '));
      return { ask: `${a} things, and ${b} fly away. How many are left?`, show: s, answer: a - b, options: opts3(c, a - b, 1, 9) }; });
  }});
  App.add({ who, id: 'missingnum', title: 'Missing Number', icon: '❓', blurb: 'Fill the gap', start(root, c) {
    quiz(root, c, () => { const s = 1 + c.rand(7), seq = [s, s + 1, s + 2, s + 3], gap = 1 + c.rand(2), ans = seq[gap];
      const sh = c.el('div', 'card pics', seq.map((n, i) => i === gap ? '❓' : n).join('  '));
      return { ask: 'Which number is missing?', show: sh, answer: ans, options: opts3(c, ans, 1, 11) }; });
  }});
  App.add({ who, id: 'biggernum', title: 'Bigger Number', icon: '🔝', blurb: 'Pick the bigger', start(root, c) {
    quiz(root, c, () => { let a, b; do { a = 1 + c.rand(20); b = 1 + c.rand(20); } while (a === b);
      return { ask: 'Which number is bigger?', show: c.el('div', 'card pics', `${a}  or  ${b}`), answer: Math.max(a, b), options: [a, b] }; });
  }});
  App.add({ who, id: 'dicecount', title: 'Dice Dots', icon: '🎲', blurb: 'Count the dots', start(root, c) {
    const F = { 1: '⚀', 2: '⚁', 3: '⚂', 4: '⚃', 5: '⚄', 6: '⚅' };
    quiz(root, c, () => { const a = 1 + c.rand(6), b = 1 + c.rand(6), s = c.el('div', 'card pics', `${F[a]} ${F[b]}`); s.style.fontSize = '84px';
      return { ask: 'How many dots in total?', show: s, answer: a + b, options: opts3(c, a + b, 2, 12) }; });
  }});
  App.add({ who, id: 'skipcount', title: 'Count by Twos', icon: '🐸', blurb: '2, 4, 6…', start(root, c) {
    quiz(root, c, () => { const step = c.pick([2, 2, 5, 10]), k = 1 + c.rand(3), seq = [0, 1, 2, 3].map(i => step * (k + i)), gap = 3, ans = seq[gap];
      return { ask: `Count by ${step}s. What comes next?`, show: c.el('div', 'card pics', seq.slice(0, 3).join(', ') + ', ❓'), answer: ans, options: c.shuffle([ans, ans + step, ans - step]) }; });
  }});

  /* fill the ten frame by tapping boxes */
  App.add({ who, id: 'tenframe', title: 'Ten Frame', icon: '🔟', blurb: 'Tap the right number', start(root, c) {
    let round = 0, target, filled;
    const stars = c.el('div', 'status'), prompt = c.el('div', 'prompt'), frame = c.el('div', 'grid tenframe'), btn = c.el('button', 'btn on', '✔ Done');
    root.append(stars, prompt, frame, btn, c.el('div', 'keyhelp', 'Tap the boxes to put a dot in them'));
    function next() {
      target = 1 + c.rand(10); filled = 0; frame.innerHTML = ''; frame.dataset.target = target;
      for (let i = 0; i < 10; i++) { const b = c.el('button', 'tfcell'); b.type = 'button'; b.onclick = () => { b.classList.toggle('on'); filled += b.classList.contains('on') ? 1 : -1; c.tone(400 + filled * 40, 0.06); }; frame.append(b); }
      prompt.textContent = `Show me ${target}`; stars.textContent = '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round); c.say(`Show me ${target}`);
    }
    btn.onclick = () => {
      if (filled !== target) { c.bad(); c.say(filled < target ? 'A few more' : 'Too many'); frame.classList.remove('shake'); void frame.offsetWidth; frame.classList.add('shake'); return; }
      c.good(); round++; c.say('Super!');
      c.wait(() => round >= ROUNDS ? c.win('Ten out of ten!', 'You can show any number', () => { round = 0; next(); }, '🔟') : next(), 700);
    };
    next();
  }});
})();
