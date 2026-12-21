/* Games for a 5-year-old: big targets, spoken instructions, no reading needed, no losing. */
(() => {
  const who = 'aara';
  const ANIMALS = ['🐶','🐱','🐰','🐼','🦁','🐸','🐵','🐷','🐯','🐨','🦊','🐮'];

  App.add({ who, id: 'coloring', title: 'Colouring Studio', icon: '🎨', blurb: 'Paint pictures', href: 'coloring.html' });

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
