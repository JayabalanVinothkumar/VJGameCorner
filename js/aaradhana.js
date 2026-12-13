/* Games for a 5-year-old: big targets, spoken instructions, no reading needed, no losing. */
(() => {
  const who = 'aara';
  const ANIMALS = ['🐶','🐱','🐰','🐼','🦁','🐸','🐵','🐷','🐯','🐨','🦊','🐮'];
  const ROUNDS = 8;

  App.add({ who, id: 'coloring', title: 'Colouring Studio', icon: '🎨', blurb: 'Paint pictures', href: 'coloring.html' });

  /* Shared "listen, then tap the right answer" loop. make() returns {ask, show, options, answer, draw}. */
  function quiz(root, c, make) {
    let round = 0, current;
    const stars = c.el('div', 'status'), prompt = c.el('div', 'prompt'), show = c.el('div'), opts = c.el('div', 'row');
    const hear = c.el('button', 'btn', '🔊 Hear again');
    hear.onclick = () => c.say(current.ask);
    root.append(stars, prompt, show, opts, hear);
    function next() {
      current = make(current);
      stars.textContent = '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round);
      prompt.textContent = current.ask;
      show.innerHTML = ''; opts.innerHTML = '';
      if (current.show) show.append(current.show);
      let locked = false;
      current.options.forEach(o => {
        const b = c.el('button', 'btn big');
        current.draw ? current.draw(b, o) : (b.textContent = o);
        b.dataset.ok = o === current.answer ? '1' : '';
        b.onclick = () => {
          if (locked) return;
          if (o !== current.answer) { c.bad(); c.say('Try again'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
          locked = true; b.classList.add('on'); c.good(); round++;
          stars.textContent = '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round);
          c.say(c.pick(['Well done!', 'Super!', 'Yes!', 'Great job!']));
          c.wait(() => {
            if (round >= ROUNDS) c.win('You did it!', ROUNDS + ' stars!', () => { round = 0; next(); });
            else next();
          }, 900);
        };
        opts.append(b);
      });
      c.say(current.ask);
    }
    next();
  }

  function choices(c, answer, pool, n) {
    return c.shuffle([answer, ...c.shuffle(pool.filter(x => x !== answer)).slice(0, n - 1)]);
  }
  const card = (c, text) => { const d = c.el('div', 'card pics', text); return d; };

  App.add({ who, id: 'count', title: 'Count the Animals', icon: '🔢', blurb: 'How many?', start(root, c) {
    quiz(root, c, prev => {
      let n; do { n = 1 + c.rand(10); } while (prev && n === prev.answer);
      const a = c.pick(ANIMALS);
      return { ask: 'How many animals?', show: card(c, Array(n).fill(a).join(' ')), answer: n,
        options: choices(c, n, [1,2,3,4,5,6,7,8,9,10], 3) };
    });
  }});

  App.add({ who, id: 'letters', title: 'Find the Letter', icon: '🔤', blurb: 'A, B, C', start(root, c) {
    const WORDS = { A:['Apple','🍎'], B:['Ball','⚽'], C:['Cat','🐱'], D:['Dog','🐶'], E:['Egg','🥚'], F:['Fish','🐟'], G:['Grapes','🍇'],
      H:['Hat','🎩'], I:['Ice cream','🍦'], K:['Kite','🪁'], L:['Lion','🦁'], M:['Moon','🌙'], O:['Orange','🍊'], P:['Pig','🐷'],
      R:['Rainbow','🌈'], S:['Sun','☀️'], T:['Tree','🌳'], U:['Umbrella','☂️'], W:['Whale','🐳'], Z:['Zebra','🦓'] };
    const letters = Object.keys(WORDS);
    quiz(root, c, prev => {
      let L; do { L = c.pick(letters); } while (prev && L === prev.answer);
      const [word, pic] = WORDS[L];
      return { ask: `Find the letter ${L}, for ${word}`, show: card(c, pic), answer: L, options: choices(c, L, letters, 4) };
    });
  }});

  App.add({ who, id: 'shapes', title: 'Shape Finder', icon: '🔺', blurb: 'Circle, star…', start(root, c) {
    const SHAPES = {
      circle: '<circle cx="50" cy="50" r="42"/>', square: '<rect x="12" y="12" width="76" height="76"/>',
      triangle: '<path d="M50 8 L94 88 H6 Z"/>', star: '<path d="M50 6 L61 38 H95 L68 58 L78 91 L50 71 L22 91 L32 58 L5 38 H39 Z"/>',
      heart: '<path d="M50 88 C-20 44 20 -4 50 28 C80 -4 120 44 50 88 Z"/>', rectangle: '<rect x="4" y="27" width="92" height="46"/>'
    };
    const names = Object.keys(SHAPES), colours = ['#ef4444','#f59e0b','#22c55e','#3b82f6','#a855f7'];
    quiz(root, c, prev => {
      let s; do { s = c.pick(names); } while (prev && s === prev.answer);
      return { ask: `Tap the ${s}`, answer: s, options: choices(c, s, names, 4),
        draw(b, o) { b.setAttribute('aria-label', o); b.innerHTML = `<svg viewBox="0 0 100 100" width="76" height="76" fill="${c.pick(colours)}">${SHAPES[o]}</svg>`; } };
    });
  }});

  App.add({ who, id: 'more', title: 'Which Has More?', icon: '🍓', blurb: 'Compare', start(root, c) {
    quiz(root, c, () => {
      const f = c.pick(['🍓','🍌','🍪','🌸','🐞']);
      const [x, y] = c.shuffle([1,2,3,4,5,6,7,8]).slice(0, 2);
      return { ask: 'Which box has more?', options: [x, y], answer: Math.max(x, y),
        draw(b, n) { b.textContent = f.repeat(n); b.style.width = '150px'; b.style.fontSize = '32px'; b.style.minHeight = '150px'; } };
    });
  }});

  App.add({ who, id: 'pattern', title: 'What Comes Next?', icon: '🟣', blurb: 'Patterns', start(root, c) {
    const SETS = [['🔴','🔵','🟢','🟡'], ['🍎','🍌','🍇','🍓'], ['🐶','🐱','🐰','🐸'], ['⭐','🌙','☀️','☁️']];
    quiz(root, c, () => {
      const set = c.shuffle(c.pick(SETS));
      const unit = c.pick([[0,1], [0,0,1], [0,1,2], [0,1,1]]).map(i => set[i]);
      const len = unit.length * 2 + c.rand(unit.length);
      const seq = Array.from({ length: len }, (_, i) => unit[i % unit.length]);
      return { ask: 'What comes next?', show: card(c, seq.join(' ') + ' ❓'), answer: unit[len % unit.length], options: c.shuffle(set.slice(0, 3)) };
    });
  }});

  App.add({ who, id: 'balloons', title: 'Balloon Pop', icon: '🎈', blurb: 'Pop the colour', start(root, c) {
    const COLOURS = { red:'#ef4444', blue:'#3b82f6', green:'#22c55e', yellow:'#facc15', purple:'#a855f7', orange:'#fb923c' };
    const names = Object.keys(COLOURS), GOAL = 10;
    let target, popped, running;
    const prompt = c.el('button', 'btn prompt'), status = c.el('div', 'status'), sky = c.el('div', 'balloons');
    root.append(prompt, status, sky);
    prompt.onclick = () => c.say(`Pop the ${target} balloons`);
    function newTarget() {
      let t; do { t = c.pick(names); } while (t === target);
      target = t; prompt.textContent = `🔊 Pop the ${t.toUpperCase()} balloons`;
      prompt.style.background = COLOURS[t]; c.say(`Pop the ${t} balloons`);
    }
    function spawn() {
      if (!running) return;
      const colour = Math.random() < 0.4 ? target : c.pick(names);
      const b = c.el('button', 'balloon');
      b.dataset.colour = colour; b.setAttribute('aria-label', colour + ' balloon');
      b.style.background = COLOURS[colour];
      b.style.left = Math.random() * Math.max(0, sky.clientWidth - 76) + 'px';
      b.style.animationDuration = 6 + Math.random() * 3 + 's';
      b.addEventListener('animationend', () => b.remove());
      b.onpointerdown = () => {
        if (!running) return;
        if (b.dataset.colour !== target) { c.bad(); c.say(b.dataset.colour); return; }
        b.remove(); c.tone(700 + popped * 40, 0.1); popped++;
        status.textContent = `${popped} / ${GOAL}`;
        if (popped >= GOAL) { running = false; sky.innerHTML = ''; c.win('Pop pop pop!', `You popped ${GOAL} balloons`, begin); }
        else if (popped % 4 === 0) newTarget();
      };
      sky.append(b);
    }
    function begin() { popped = 0; running = true; sky.innerHTML = ''; status.textContent = `0 / ${GOAL}`; newTarget(); spawn(); }
    c.every(spawn, 800);
    begin();
  }});

  App.add({ who, id: 'memory', title: 'Memory Match', icon: '🃏', blurb: 'Find the pairs', start(root, c) {
    function begin() {
      root.innerHTML = '';
      const status = c.el('div', 'status', 'Find the pairs'), grid = c.el('div', 'grid mem');
      root.append(status, grid);
      const faces = c.shuffle(ANIMALS).slice(0, 6);
      let open = [], found = 0, turns = 0;
      c.shuffle([...faces, ...faces]).forEach(face => {
        const b = c.el('button', 'cell', '❓'); b.dataset.face = face;
        b.onclick = () => {
          if (open.length === 2 || b.classList.contains('up')) return;
          b.classList.add('up'); b.textContent = face; open.push(b); c.tone(500, 0.08);
          if (open.length < 2) return;
          turns++;
          const [p, q] = open;
          if (p.dataset.face === q.dataset.face) {
            open = []; found++; c.good();
            if (found === faces.length) c.wait(() => c.win('All found!', `${turns} turns`, begin), 500);
          } else c.wait(() => { [p, q].forEach(x => { x.classList.remove('up'); x.textContent = '❓'; }); open = []; }, 1000);
        };
        grid.append(b);
      });
    }
    begin();
  }});

  App.add({ who, id: 'trace', title: 'Trace It', icon: '✏️', blurb: 'Letters & numbers', start(root, c) {
    const ITEMS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('');
    const SIZE = 400, STEP = 8;
    let index = 0, targets, drawing = false, last = null, done = false;
    const prompt = c.el('div', 'prompt'), status = c.el('div', 'status');
    const canvas = c.el('canvas', 'board'); const D = App.dpr; canvas.width = canvas.height = SIZE * D;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.scale(D, D);
    const row = c.el('div', 'row');
    const prev = c.el('button', 'btn', '◀ Back'), clear = c.el('button', 'btn', '🧽 Again'), next = c.el('button', 'btn', 'Next ▶');
    row.append(prev, clear, next); root.append(prompt, status, canvas, row);
    function draw() {
      const ch = ITEMS[index];
      done = false; ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.font = '700 320px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e2e8f0'; ctx.fillText(ch, SIZE / 2, SIZE / 2 + 12);
      const px = ctx.getImageData(0, 0, SIZE * D, SIZE * D).data;
      targets = [];
      for (let y = 0; y < SIZE; y += STEP) for (let x = 0; x < SIZE; x += STEP)
        if (px[((y * D) * SIZE * D + x * D) * 4 + 3] > 200) targets.push({ x, y, hit: false });
      prompt.textContent = `Trace ${ch}`; status.textContent = 'Draw over the grey shape'; c.say(`Trace ${ch}`);
    }
    const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * SIZE / r.width, (e.clientY - r.top) * SIZE / r.height]; };
    function stroke(p) {
      ctx.strokeStyle = '#db2777'; ctx.lineWidth = 28; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke();
      const n = Math.max(1, Math.ceil(Math.hypot(p[0] - last[0], p[1] - last[1]) / STEP));
      for (let i = 0; i <= n; i++) {
        const x = last[0] + (p[0] - last[0]) * i / n, y = last[1] + (p[1] - last[1]) * i / n;
        targets.forEach(t => { if (!t.hit && Math.abs(t.x - x) < 22 && Math.abs(t.y - y) < 22) t.hit = true; });
      }
      last = p;
      if (!done && targets.filter(t => t.hit).length > targets.length * 0.85) {
        done = true; c.good(); c.say('Beautiful!'); status.textContent = '🌟 Beautiful! Tap Next';
      }
    }
    c.on(canvas, 'pointerdown', e => { drawing = true; last = pos(e); stroke(last); });
    c.on(canvas, 'pointermove', e => { if (drawing) stroke(pos(e)); });
    c.on(window, 'pointerup', () => { drawing = false; });
    c.on(window, 'pointercancel', () => { drawing = false; });
    prev.onclick = () => { index = (index + ITEMS.length - 1) % ITEMS.length; draw(); };
    next.onclick = () => { index = (index + 1) % ITEMS.length; draw(); };
    clear.onclick = draw;
    draw();
  }});
})();
