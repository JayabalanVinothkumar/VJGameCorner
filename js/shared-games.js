/* Games on both kids' profiles: Tic Tac Toe, Hill Climb, AR Sketch, Colouring ASMR. All work offline. */
(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const both = g => ['aara', 'aathvik'].forEach(who => App.add({ ...g, id: g.id + '-' + who, who, start: (root, c) => g.start(root, c, who) }));

  /* ---------- Tic Tac Toe ---------- */
  const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const winner = b => { for (const [x, y, z] of LINES) if (b[x] && b[x] === b[y] && b[x] === b[z]) return b[x]; return b.includes(null) ? null : 'draw'; };
  function minimax(b, turn) {
    const w = winner(b); if (w) return w === 'O' ? 1 : w === 'X' ? -1 : 0;
    const sc = b.map((v, i) => v ? null : (b[i] = turn, (() => { const s = minimax(b, turn === 'O' ? 'X' : 'O'); b[i] = null; return s; })()));
    const vals = sc.filter(s => s !== null); return turn === 'O' ? Math.max(...vals) : Math.min(...vals);
  }
  both({ id: 'tictactoe', title: 'Tic Tac Toe', icon: '⭕', blurb: 'You are ❌', start(root, c, who) {
    let b, over, wins = 0, losses = 0, draws = 0;
    const status = c.el('div', 'status'), prompt = c.el('div', 'prompt', 'Your turn'), grid = c.el('div', 'grid ttt');
    root.append(status, prompt, grid, c.el('div', 'keyhelp', '⌨️ Keys 1–9 pick a square'));
    const show = () => status.textContent = `🏆 ${wins} · 🤝 ${draws} · 💔 ${losses}`;
    const cells = Array.from({ length: 9 }, (_, i) => { const e = c.el('button', 'cell'); e.type = 'button'; e.dataset.i = i; e.onclick = () => human(i); grid.append(e); return e; });
    const draw = () => cells.forEach((e, i) => { e.textContent = b[i] === 'X' ? '❌' : b[i] === 'O' ? '⭕' : ''; });
    function end() {
      const w = winner(b); if (!w) return false; over = true; draw();
      if (w === 'X') { wins++; c.good(); prompt.textContent = 'You won! 🎉'; } else if (w === 'O') { losses++; c.bad(); prompt.textContent = 'Computer won'; } else { draws++; prompt.textContent = 'A draw'; }
      show(); c.wait(() => c.win(w === 'X' ? 'You win!' : w === 'O' ? 'Computer wins' : 'A draw', 'Play another game?', begin, w === 'X' ? '🎉' : '⭕'), 700); return true;
    }
    function human(i) {
      if (over || b[i]) return; b[i] = 'X'; c.tone(520, .08); draw(); if (end()) return;
      prompt.textContent = 'Thinking…'; c.wait(cpu, 350);
    }
    function cpu() {
      const free = b.map((v, i) => v ? null : i).filter(i => i !== null); let pick;
      const smart = who === 'aathvik' && Math.random() > .15;
      if (smart) { let best = -2; free.forEach(i => { b[i] = 'O'; const s = minimax(b, 'X'); b[i] = null; if (s > best) { best = s; pick = i; } }); }
      else { const take = t => free.find(i => { b[i] = t; const w = winner(b) === t; b[i] = null; return w; });
        pick = (Math.random() < .5 && take('O')) ?? undefined; if (pick === undefined || pick === null) pick = (Math.random() < .5 ? take('X') : undefined) ?? c.pick(free); }
      b[pick] = 'O'; c.tone(330, .08); draw(); if (!end()) prompt.textContent = 'Your turn';
    }
    c.on(window, 'keydown', e => { if (/^[1-9]$/.test(e.key) && !document.getElementById('overlay')) human(+e.key - 1); });
    function begin() { b = Array(9).fill(null); over = false; prompt.textContent = 'Your turn'; draw(); show(); }
    begin();
  }});

  /* ---------- Hill Climb ---------- */
  both({ id: 'hillclimb', title: 'Hill Climb', icon: '🚙', blurb: 'Gas, brake, fuel', start(root, c, who) {
    const W = 480, H = 270, easy = who === 'aara', amp = easy ? 0.55 : 1;
    const height = x => { const k = Math.min(1, x / 900); return 150 + amp * k * (38 * Math.sin(x / 120) + 22 * Math.sin(x / 47 + 1) + 10 * Math.sin(x / 23)) - Math.min(x, 3000) * 0.0; };
    let x, vx, fuel, coins, items, over, gas, brake, started;
    const status = c.el('div', 'status'), canvas = c.el('canvas', 'board'), row = c.el('div', 'row');
    canvas.width = W * App.dpr; canvas.height = H * App.dpr; const ctx = canvas.getContext('2d'); ctx.scale(App.dpr, App.dpr);
    const gasB = c.el('button', 'btn big on', '⛽ Gas'), brakeB = c.el('button', 'btn big', '🛑 Brake'); row.append(brakeB, gasB);
    root.append(status, canvas, row, c.el('div', 'keyhelp', '⌨️ → / D gas · ← / A brake'));
    const hold = (b, set) => { b.onpointerdown = e => { e.preventDefault(); set(true); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => set(false); };
    hold(gasB, v => gas = v); hold(brakeB, v => brake = v);
    c.on(window, 'keydown', e => { if (e.key === 'ArrowRight' || e.key === 'd') gas = true; if (e.key === 'ArrowLeft' || e.key === 'a') brake = true; });
    c.on(window, 'keyup', e => { if (e.key === 'ArrowRight' || e.key === 'd') gas = false; if (e.key === 'ArrowLeft' || e.key === 'a') brake = false; });
    function begin() {
      x = 0; vx = 0; fuel = 100; coins = 0; over = false; gas = brake = false; items = [];
      for (let i = 1; i < 400; i++) items.push({ x: 200 + i * 130 + (i * 37) % 60, fuel: false, got: false });
      for (let i = 1, px = 0; i < 40; i++) { px += 700 + i * 220; items.push({ x: px, fuel: true, got: false }); }
    }
    const slope = px => Math.atan2(height(px + 8) - height(px - 8), 16);
    function step() {
      if (over) return;
      const s = slope(x), grav = 0.09 * Math.sin(s) * (easy ? .5 : 1);
      if (gas && fuel > 0) { vx += easy ? 0.11 : 0.085; fuel -= easy ? 0.16 : 0.26; }
      if (brake) vx -= 0.12; vx -= grav; vx *= 0.992; if (vx < 0 && !brake) vx = Math.max(vx, -1.5); vx = clamp(vx, -1.5, 5.5);
      if (!gas && !brake && fuel <= 0 && Math.abs(vx) < 0.05) return finish();
      x = Math.max(0, x + vx);
      items.forEach(it => { if (!it.got && Math.abs(it.x - x) < 14) { it.got = true; if (it.fuel) { fuel = Math.min(100, fuel + 30); c.tone(700, .1); } else { coins++; c.tone(900, .05); } } });
      if (fuel <= 0 && vx <= 0.02 && x > 5) { fuel = 0; finish(); }
    }
    function finish() { if (over) return; over = true; const m = Math.round(x / 10); const rec = c.record(m, false); c.win(rec && m ? 'New record!' : 'Out of fuel', `${m} m · ${coins} 🪙`, begin, rec && m ? '🎉' : '🚙'); }
    function render() {
      const cam = x - 120; ctx.clearRect(0, 0, W, H);
      const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7dd3fc'); sky.addColorStop(1, '#e0f2fe'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#86efac'; ctx.beginPath(); ctx.moveTo(0, H);
      for (let px = 0; px <= W; px += 4) ctx.lineTo(px, height(cam + px)); ctx.lineTo(W, H); ctx.fill();
      ctx.fillStyle = '#a16207'; ctx.beginPath(); ctx.moveTo(0, H); for (let px = 0; px <= W; px += 4) ctx.lineTo(px, height(cam + px) + 12); ctx.lineTo(W, H); ctx.fill();
      ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      items.forEach(it => { const px = it.x - cam; if (!it.got && px > -20 && px < W + 20) ctx.fillText(it.fuel ? '⛽' : '🪙', px, height(it.x) - 20); });
      ctx.save(); ctx.translate(120, height(x) - 14); ctx.rotate(slope(x)); ctx.font = '34px sans-serif'; ctx.scale(-1, 1); ctx.fillText('🚙', 0, 0); ctx.restore();
      status.textContent = `📏 ${Math.round(x / 10)} m · 🪙 ${coins} · ⛽ ${'█'.repeat(Math.ceil(fuel / 10))}${'░'.repeat(10 - Math.ceil(fuel / 10))}`;
      canvas.dataset.x = x.toFixed(0); canvas.dataset.fuel = fuel.toFixed(0);
    }
    c.every(() => { step(); render(); }, 16); begin();
  }});

  /* ---------- AR Sketch: draw on top of the live camera ---------- */
  both({ id: 'arsketch', title: 'AR Sketch', icon: '📷', blurb: 'Draw on the camera', start(root, c) {
    const COLS = ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#0a84ff', '#bf5af2', '#ffffff'];
    let col = COLS[0], size = 8, glow = true, drawing = false, strokes = [], cur = null, stream = null;
    const info = c.el('div', 'status', 'Starting camera…'), stage = c.el('div', 'arstage'), video = c.el('video'), cv = c.el('canvas', 'arcanvas');
    video.setAttribute('playsinline', ''); video.muted = true; video.autoplay = true; stage.append(video, cv);
    const bar = c.el('div', 'row arbar');
    COLS.forEach(k => { const b = c.el('button', 'swatch'); b.type = 'button'; b.style.background = k; b.onclick = () => { col = k; }; bar.append(b); });
    const mk = (t, f) => { const b = c.el('button', 'btn', t); b.onclick = f; bar.append(b); return b; };
    mk('➖', () => size = Math.max(3, size - 3)); mk('➕', () => size = Math.min(30, size + 3));
    mk('↩️', () => { strokes.pop(); paint(); }); mk('🗑️', () => { strokes = []; paint(); }); mk('✨', () => { glow = !glow; paint(); });
    mk('📸', () => { const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const x = o.getContext('2d');
      if (video.videoWidth) { const r = Math.max(o.width / video.videoWidth, o.height / video.videoHeight); const w = video.videoWidth * r, h = video.videoHeight * r; x.drawImage(video, (o.width - w) / 2, (o.height - h) / 2, w, h); }
      else { x.fillStyle = '#1e293b'; x.fillRect(0, 0, o.width, o.height); }
      x.drawImage(cv, 0, 0); const a = document.createElement('a'); a.download = 'sketch.png'; a.href = o.toDataURL('image/png'); a.click(); c.good(); });
    root.append(info, stage, bar, c.el('div', 'keyhelp', 'Move your finger over the picture to draw. 📸 saves the photo.'));
    const ctx = cv.getContext('2d');
    function fit() { const r = stage.getBoundingClientRect(); cv.width = Math.round(r.width * App.dpr); cv.height = Math.round(r.height * App.dpr); paint(); }
    function paint() {
      ctx.clearRect(0, 0, cv.width, cv.height); ctx.lineCap = ctx.lineJoin = 'round';
      [...strokes, ...(cur ? [cur] : [])].forEach(s => {
        ctx.strokeStyle = s.col; ctx.lineWidth = s.w * App.dpr; ctx.shadowColor = glow ? s.col : 'transparent'; ctx.shadowBlur = glow ? 18 : 0;
        ctx.beginPath(); s.pts.forEach(([x, y], i) => i ? ctx.lineTo(x * cv.width, y * cv.height) : ctx.moveTo(x * cv.width, y * cv.height));
        if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] * cv.width + .1, s.pts[0][1] * cv.height); ctx.stroke();
      });
    }
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); drawing = true; cur = { col, w: size, pts: [pos(e)] }; paint(); });
    c.on(cv, 'pointermove', e => { if (drawing) { cur.pts.push(pos(e)); paint(); } });
    const up = () => { if (drawing) { drawing = false; strokes.push(cur); cur = null; c.tone(500, .05); } };
    c.on(cv, 'pointerup', up); c.on(cv, 'pointercancel', up);
    c.on(window, 'resize', fit); c.wait(fit, 50);
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw 0;
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (!c.alive()) { stream.getTracks().forEach(t => t.stop()); return; }
        video.srcObject = stream; await video.play().catch(() => {}); info.textContent = 'Camera on · draw on the world!'; stage.classList.add('live');
      } catch { info.textContent = 'No camera allowed, so you get a blackboard instead'; stage.classList.add('nocam'); }
    })();
    c.every(() => { if (!c.alive() && stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }, 200);
    const stopOnLeave = () => { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } };
    window.addEventListener('hashchange', stopOnLeave, { once: true });
  }});

  /* ---------- Colouring ASMR: soft, endless colouring with gentle sounds ---------- */
  both({ id: 'asmrcolor', title: 'Colouring ASMR', icon: '🌸', blurb: 'Calm and relaxing', start(root, c, who) {
    const rings = who === 'aara' ? 3 : 5, NS = 'http://www.w3.org/2000/svg', PENTA = [262, 294, 330, 392, 440, 523, 587, 659];
    let pal = 0, total = 0, done = 0;
    const PALS = [['#fbcfe8', '#f9a8d4', '#f472b6', '#e879f9', '#c4b5fd'], ['#bae6fd', '#7dd3fc', '#5eead4', '#86efac', '#a7f3d0'], ['#fde68a', '#fdba74', '#fca5a5', '#f9a8d4', '#fcd34d']];
    const status = c.el('div', 'status'), box = c.el('div', 'asmrbox'), bar = c.el('div', 'row');
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '-100 -100 200 200'); svg.classList.add('mandala'); box.append(svg);
    PALS.forEach((p, i) => { const b = c.el('button', 'swatch'); b.type = 'button'; b.style.background = `linear-gradient(135deg, ${p[0]}, ${p[3]})`; b.onclick = () => pal = i; bar.append(b); });
    const again = c.el('button', 'btn', '🔄 New'); again.onclick = begin; bar.append(again);
    root.append(status, box, bar, c.el('div', 'keyhelp', 'Slide your finger slowly over the shapes'));
    const pt = (r, a) => [(r * Math.cos(a)).toFixed(2), (r * Math.sin(a)).toFixed(2)];
    function begin() {
      svg.innerHTML = ''; done = 0; total = 0; const gap = 92 / rings;
      for (let r = 0; r < rings; r++) {
        const n = 8 + r * 4, r0 = 6 + r * gap, r1 = r0 + gap - 2;
        for (let i = 0; i < n; i++) {
          const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2 - 0.03, p = document.createElementNS(NS, 'path');
          const [x0, y0] = pt(r0, a0), [x1, y1] = pt(r1, a0), [x2, y2] = pt(r1, a1), [x3, y3] = pt(r0, a1);
          p.setAttribute('d', `M${x0} ${y0}L${x1} ${y1}A${r1} ${r1} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r0} ${r0} 0 0 0 ${x0} ${y0}Z`);
          p.setAttribute('class', 'seg'); p.dataset.note = (r * 2 + i) % PENTA.length; svg.append(p); total++;
        }
      }
      status.textContent = '🌸 0%';
    }
    function fill(e) {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el || !el.classList?.contains('seg') || el.dataset.done) return;
      el.dataset.done = 1; el.style.fill = c.pick(PALS[pal]); el.classList.add('filled'); c.tone(PENTA[+el.dataset.note], 0.35); done++;
      status.textContent = `🌸 ${Math.round(100 * done / total)}%`;
      if (done === total) c.wait(() => c.win('So pretty!', 'Your mandala is finished', begin, '🌸'), 700);
    }
    c.on(svg, 'pointerdown', e => { svg.releasePointerCapture?.(e.pointerId); fill(e); });
    c.on(svg, 'pointermove', e => { if (e.buttons || e.pointerType === 'touch') fill(e); });
    begin();
  }});
})();
