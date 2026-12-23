/* Games on both kids' profiles: Tic Tac Toe, Hill Climb, AR Sketch, Colouring ASMR. All work offline. */
(() => {
  const { clamp } = App;
  const both = g => ['aara', 'aathvik'].forEach(who => App.add({ ...g, id: g.id + '-' + who, who, start: (root, c) => g.start(root, c, who) }));

  /* ---------- Tic Tac Toe: six levels on the small board, six on the big one (four in a row) ---------- */
  const lines = (N, K) => { const out = []; for (let r = 0; r < N; r++) for (let x = 0; x < N; x++) [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(([dr, dx]) => { const er = r + dr * (K - 1), ex = x + dx * (K - 1); if (er < N && ex >= 0 && ex < N) out.push(Array.from({ length: K }, (_, i) => (r + dr * i) * N + x + dx * i)); }); return out; };
  both({ id: 'tictactoe', title: 'Tic Tac Toe', icon: '⭕', blurb: 'Small board, big board', levels: 12, goal: i => (i < 6 ? 'three in a row' : 'four in a row on the big board') + (i === 5 ? ', a draw is enough' : ''), start(root, c, who) {
    const big = c.level > 5, N = big ? 5 : 3, LINES = lines(N, big ? 4 : 3), step = c.level % 6, smart = who === 'aara' ? [0, .2, .4, .6, .8, 1][step] : [.45, .6, .75, .85, .95, 1][step];
    let b, over, losses = 0, draws = 0;
    const status = c.el('div', 'status'), prompt = c.el('div', 'prompt', 'You are ❌ Your turn'), grid = c.el('div', 'grid ttt'); grid.style.setProperty('--n', N); root.append(status, prompt, grid);
    const winner = () => { for (const l of LINES) if (b[l[0]] && l.every(i => b[i] === b[l[0]])) return b[l[0]]; return b.includes(null) ? null : 'draw'; };
    const cells = Array.from({ length: N * N }, (_, i) => { const e = c.el('button', 'cell'); e.type = 'button'; e.dataset.i = i; e.setAttribute('aria-label', 'square ' + (i + 1)); e.onclick = () => human(i); grid.append(e); return e; });
    const draw = () => { cells.forEach((e, i) => { e.textContent = b[i] === 'X' ? '❌' : b[i] === 'O' ? '⭕' : ''; }); status.textContent = losses || draws ? `💔 ${losses} · 🤝 ${draws}` : ''; };
    function minimax(turn) { const w = winner(); if (w) return w === 'O' ? 1 : w === 'X' ? -1 : 0; let best = turn === 'O' ? -2 : 2; b.forEach((v, i) => { if (v) return; b[i] = turn; const s = minimax(turn === 'O' ? 'X' : 'O'); b[i] = null; best = turn === 'O' ? Math.max(best, s) : Math.min(best, s); }); return best; }
    /* big board: count open lines for both sides */
    const worth = i => LINES.reduce((n, l) => { if (!l.includes(i)) return n; const o = l.filter(k => b[k] === 'O').length, x = l.filter(k => b[k] === 'X').length; return n + (x && o ? 0 : o ? [0, 6, 45, 900][o] : x ? [0, 4, 40, 400][x] : 1); }, 0);
    function cpu() {
      const free = b.map((v, i) => v ? -1 : i).filter(i => i >= 0); let pick = c.pick(free);
      if (Math.random() < smart) { let top = -Infinity; c.shuffle(free).forEach(i => { let s; if (big) s = worth(i); else { b[i] = 'O'; s = minimax('X'); b[i] = null; } if (s > top) { top = s; pick = i; } }); }
      b[pick] = 'O'; c.tone(330, .08); draw(); if (!end()) prompt.textContent = 'You are ❌ Your turn';
    }
    function end() {
      const w = winner(); if (!w) return false; over = true; draw(); const line = LINES.find(l => b[l[0]] && l.every(i => b[i] === b[l[0]])); if (line) line.forEach(i => cells[i].classList.add('won'));
      if (w === 'X' || (w === 'draw' && smart === 1)) { c.good(); c.wait(() => c.passed(losses + draws === 0 ? 3 : losses < 2 ? 2 : 1, w === 'X' ? 'You win!' : 'A draw!', w === 'X' ? 'Well played' : 'Nobody beats this one'), 900); return true; }
      if (w === 'O') { losses++; c.bad(); prompt.textContent = 'Computer won. Once more!'; } else { draws++; prompt.textContent = 'A draw. Once more!'; } c.wait(begin, 1700); return true;
    }
    function human(i) { if (over || b[i] || b.filter(v => v === 'X').length > b.filter(v => v === 'O').length) return; b[i] = 'X'; c.tone(520, .08); draw(); if (end()) return; prompt.textContent = 'Thinking…'; c.wait(cpu, 400); }
    if (!big) App.keys(c, App.digits(9, human));
    function begin() { b = Array(N * N).fill(null); over = false; cells.forEach(e => e.classList.remove('won')); prompt.textContent = 'You are ❌ Your turn'; draw(); } begin();
  }});

  /* ---------- Hill Climb: drive to the flag ---------- */
  const LANDS = [['across the meadow', '#7dd3fc', '#e0f2fe', '#86efac', '#a16207', 1], ['across the desert', '#fcd34d', '#fff7ed', '#fdba74', '#b45309', 1], ['through the snow', '#bfdbfe', '#f8fafc', '#ffffff', '#64748b', 1], ['into the sunset', '#fb7185', '#fed7aa', '#a3e635', '#3f6212', 1], ['through the night', '#1e1b4b', '#4338ca', '#0f766e', '#134e4a', 1], ['on the moon', '#020617', '#1e293b', '#cbd5e1', '#64748b', .55]];
  const metres = i => 250 + i * 70;
  function hillPhysics(level, easy) {   // separate from the drawing so that tools can check every level
    const amp = (easy ? .5 : .78) + level * (easy ? .045 : .06), G = LANDS[level % 6][5], ph = level * 1.7, goal = metres(level) * 10, s = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, air: false, fuel: 100, bumps: 0, goal };
    const height = x => 158 + amp * Math.min(1, x / 700) * (36 * Math.sin(x / 122 + ph) + 20 * Math.sin(x / 53 + 1 + ph) + 8 * Math.sin(x / 27)), slope = x => Math.atan2(height(x + 8) - height(x - 8), 16);
    s.y = height(0); s.rot = slope(0);
    const burn = easy ? .13 + level * .008 : .17 + Math.min(level, 14) * .011;   // full gas all the way gets too thirsty on later levels
    function step(gas, brake) {
      const a = slope(s.x); let event = '';
      if (!s.air) {
        if (gas && s.fuel > 0) { s.vx += easy ? .1 : .085; s.fuel -= burn; } if (brake) s.vx -= .12;
        s.vx = clamp((s.vx + .09 * G * Math.sin(a) * (easy ? .8 : 1)) * .991, brake ? -1.5 : -1, 5.6);
        s.x = Math.max(0, s.x + s.vx * Math.cos(a)); const ny = height(s.x), fall = ny - s.y;
        if (fall > s.vy + .32 * G + .25 && s.vx > 3) { s.air = true; s.vy += .2 * G; s.y += s.vy; event = 'jump'; } else { s.vy = fall; s.y = ny; s.rot += (slope(s.x) - s.rot) * .35; }
      } else {
        s.vy += .2 * G; s.y += s.vy; s.x += s.vx; s.rot += (gas ? -.012 : 0) + (brake ? .03 : .008);
        if (s.y >= height(s.x)) { s.y = height(s.x); s.air = false; const d = Math.abs(s.rot - slope(s.x)); s.vy = 0; if (d > .95) { s.bumps++; s.vx *= .35; s.fuel -= easy ? 0 : 6; event = 'bump'; } else event = 'land'; s.rot = slope(s.x); }
      }
      return event;
    }
    return { s, step, height, slope };
  }
  window.HillClimb = { hillPhysics, metres };
  both({ id: 'hillclimb', title: 'Hill Climb', icon: '🚙', blurb: 'Reach the flag', levels: 18, goal: i => `${metres(i)} m ${LANDS[i % 6][0]}`, start(root, c, who) {
    const W = 480, H = 270, easy = who === 'aara', { s, step, height, slope } = hillPhysics(c.level, easy), [, sky, low, grass, soil] = LANDS[c.level % 6], night = c.level % 6 > 3, paint = ['#ef4444', '#3b82f6', '#f59e0b', '#a855f7', '#10b981', '#ec4899'][(c.level * 5 + (easy ? 5 : 0)) % 6];
    let coins = 0, over = false, gas = false, brake = false, wheel = 0; const items = [], total = Math.floor((s.goal - 300) / 130);
    for (let i = 0; i < total; i++) items.push({ x: 260 + i * 130 + (i * 37) % 60 }); for (let x = 700; x < s.goal; x += 780) items.push({ x, fuel: true });
    const status = c.el('div', 'status'), canvas = c.el('canvas', 'board hill'), row = c.el('div', 'row'), ctx = canvas.getContext('2d'); canvas.width = W * App.dpr; canvas.height = H * App.dpr; ctx.scale(App.dpr, App.dpr);
    const gasB = c.el('button', 'btn big on', '⛽ Gas'), brakeB = c.el('button', 'btn big', '🛑 Brake'); row.append(brakeB, gasB); root.append(status, canvas, row, c.el('div', 'keyhelp', '⌨️ → gas · ← brake'));
    const hold = (b, set) => { b.onpointerdown = e => { e.preventDefault(); set(true); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => set(false); }; hold(gasB, v => { gas = v; }); hold(brakeB, v => { brake = v; });
    c.on(window, 'keydown', e => { if (e.key === 'ArrowRight') gas = true; if (e.key === 'ArrowLeft') brake = true; }); c.on(window, 'keyup', e => { if (e.key === 'ArrowRight') gas = false; if (e.key === 'ArrowLeft') brake = false; });
    function tick() {
      if (over) return; const ev = step(gas, brake); if (ev === 'bump') { c.bad(); App.shake(canvas); } wheel += s.vx / 9;
      items.forEach(it => { if (it.got || Math.abs(it.x - s.x) > 16) return; it.got = true; if (it.fuel) { s.fuel = Math.min(100, s.fuel + 30); c.tone(700, .1); } else { coins++; c.tone(900, .05); } });
      if (s.x >= s.goal) { over = true; c.good(); const part = coins / total; return c.wait(() => c.passed(s.bumps ? 2 : part > .85 ? 3 : 2, 'You reached the flag!', `${coins} of ${total} 🪙${s.bumps ? ` · ${s.bumps} bumps` : ''}`), 700); }
      if (s.fuel <= 0 && !s.air && Math.abs(s.vx) < .06) { over = true; c.failed('Out of fuel', `${Math.round(s.x / 10)} of ${metres(c.level)} m. Let go of the gas downhill!`, '⛽'); }
    }
    const ground = (cam, off, k, base, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, base + off * Math.sin((cam * k + x) / 90) + off * .5 * Math.sin((cam * k + x) / 37)); ctx.lineTo(W, H); ctx.fill(); };
    function car() {
      ctx.save(); ctx.translate(120, s.y - 9); ctx.rotate(s.rot); ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(easy ? '👧' : '👦', -3, -20);
      ctx.fillStyle = paint; ctx.beginPath(); ctx.roundRect(-25, -14, 51, 13, [7, 9, 4, 4]); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-20, -12, 38, 3); ctx.strokeStyle = paint; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-17, -13); ctx.lineTo(-13, -31); ctx.lineTo(7, -31); ctx.lineTo(14, -13); ctx.stroke();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(25, -9, 3, 0, 7); ctx.fill();
      [-15, 15].forEach(x => { ctx.save(); ctx.translate(x, 0); ctx.rotate(wheel); ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#e5e7eb'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.moveTo(0, -4); ctx.lineTo(0, 4); ctx.stroke(); ctx.restore(); }); ctx.restore();
    }
    function render() {
      const cam = s.x - 120, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, sky); g.addColorStop(1, low); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (night) { ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const k = Math.sin(i * 91.7) * 9999, m = Math.sin(i * 47.3) * 9999, z = 1 + (i % 3) * .5; ctx.fillRect(((k - Math.floor(k)) * W * 2 - cam * .03 + 4 * W) % W, (m - Math.floor(m)) * 140, z, z); } }
      ctx.font = '34px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(c.level % 6 === 5 ? '🌍' : night ? '🌙' : '☀️', 420, 42);
      ground(cam, 16, .2, 150, soil + '33'); ground(cam + 300, 12, .45, 175, soil + '55');
      const layer = (d, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 4) ctx.lineTo(x, height(Math.max(0, cam + x)) + d); ctx.lineTo(W, H); ctx.fill(); }; layer(0, grass); layer(11, soil);
      ctx.font = '18px sans-serif'; ctx.fillStyle = '#000'; items.forEach(it => { const x = it.x - cam; if (!it.got && x > -20 && x < W + 20) ctx.fillText(it.fuel ? '⛽' : '🪙', x, height(it.x) - 20); });
      const fx = s.goal - cam; if (fx < W + 40) { ctx.font = '44px sans-serif'; ctx.fillText('🏁', fx, height(s.goal) - 24); } car();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.roundRect(14, 14, 150, 12, 6); ctx.fill(); ctx.fillStyle = s.fuel > 25 ? '#22c55e' : '#ef4444'; ctx.beginPath(); ctx.roundRect(14, 14, 150 * clamp(s.fuel, 0, 100) / 100, 12, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.roundRect(14, 32, 150, 6, 3); ctx.fill(); ctx.fillStyle = paint; ctx.beginPath(); ctx.roundRect(14, 32, 150 * clamp(s.x / s.goal, 0, 1), 6, 3); ctx.fill();
      status.textContent = `🏁 ${Math.min(metres(c.level), Math.round(s.x / 10))} of ${metres(c.level)} m · 🪙 ${coins}`; canvas.dataset.x = s.x.toFixed(0); canvas.dataset.fuel = s.fuel.toFixed(0);
    }
    c.every(() => { if (!document.getElementById('overlay')) tick(); render(); }, 16);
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

  /* ---------- Colouring ASMR: soft colouring with gentle sounds, a new pattern on every level ---------- */
  const PATTERN = [['segment', 2, 6], ['petal', 2, 6], ['segment', 3, 6], ['diamond', 3, 8], ['petal', 3, 8], ['scale', 3, 8], ['segment', 4, 8], ['dot', 4, 8], ['petal', 4, 10], ['diamond', 5, 10], ['scale', 5, 10], ['segment', 6, 10], ['petal', 6, 10], ['mix', 5, 10], ['mix', 7, 12]];
  both({ id: 'asmrcolor', title: 'Colouring ASMR', icon: '🌸', blurb: 'Calm and relaxing', levels: PATTERN.length, goal: i => ({ segment: 'a round window', petal: 'a flower', diamond: 'a crystal', scale: 'a mermaid shell', dot: 'a pearl', mix: 'a big mandala' })[PATTERN[i][0]], start(root, c, who) {
    const NS = 'http://www.w3.org/2000/svg', PENTA = [262, 294, 330, 392, 440, 523, 587, 659], [kind, rings, n0] = PATTERN[c.level]; let pal = 0, total = 0, done = 0;
    const PALS = [['#fbcfe8', '#f9a8d4', '#f472b6', '#e879f9', '#c4b5fd'], ['#bae6fd', '#7dd3fc', '#5eead4', '#86efac', '#a7f3d0'], ['#fde68a', '#fdba74', '#fca5a5', '#f9a8d4', '#fcd34d'], ['#c7d2fe', '#a5b4fc', '#818cf8', '#c084fc', '#f0abfc'], ['#d9f99d', '#bef264', '#86efac', '#fde047', '#fdba74']];
    const status = c.el('div', 'status', '🌸 0%'), box = c.el('div', 'asmrbox'), bar = c.el('div', 'row'), svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '-100 -100 200 200'); svg.classList.add('mandala'); box.append(svg);
    PALS.forEach((p, i) => { const b = c.el('button', 'swatch'); b.type = 'button'; b.setAttribute('aria-label', 'colours ' + (i + 1)); b.style.background = `linear-gradient(135deg, ${p[0]}, ${p[2]}, ${p[4]})`; b.onclick = () => { pal = i; }; bar.append(b); });
    root.append(status, box, bar, c.el('div', 'keyhelp', 'Slide your finger slowly over the shapes'));
    const pt = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`, gap = 92 / rings;
    const shape = { segment: (a, b, r0, r1) => `M${pt(r0, a)}L${pt(r1, a)}A${r1} ${r1} 0 0 1 ${pt(r1, b)}L${pt(r0, b)}A${r0} ${r0} 0 0 0 ${pt(r0, a)}Z`, petal: (a, b, r0, r1) => { const m = (a + b) / 2, w = (b - a) * .62; return `M${pt(r0, m)}C${pt(r0 + gap * .35, m - w)} ${pt(r1 - gap * .2, m - w)} ${pt(r1 + gap * .25, m)}C${pt(r1 - gap * .2, m + w)} ${pt(r0 + gap * .35, m + w)} ${pt(r0, m)}Z`; },
      diamond: (a, b, r0, r1) => `M${pt(r0, (a + b) / 2)}L${pt((r0 + r1) / 2, a)}L${pt(r1, (a + b) / 2)}L${pt((r0 + r1) / 2, b)}Z`, scale: (a, b, r0, r1) => `M${pt(r0, a)}Q${pt(r1 + gap * .55, (a + b) / 2)} ${pt(r0, b)}A${r0} ${r0} 0 0 0 ${pt(r0, a)}Z`,
      dot: (a, b, r0, r1) => { const m = (r0 + r1) / 2, k = Math.min(gap / 2 - 1, m * (b - a) / 2 - .6), x = m * Math.cos((a + b) / 2), y = m * Math.sin((a + b) / 2); return `M${x - k} ${y}a${k} ${k} 0 1 0 ${2 * k} 0a${k} ${k} 0 1 0 ${-2 * k} 0Z`; } };
    for (let r = rings - 1; r >= 0; r--) {
      const f = shape[kind === 'mix' ? ['segment', 'petal', 'dot', 'scale', 'diamond'][r % 5] : kind], n = n0 + r * (rings > 4 ? 3 : 4), r0 = 6 + r * gap, r1 = r0 + gap - 2, turn = r % 2 ? Math.PI / n : 0;
      for (let i = 0; i < n; i++) { const p = document.createElementNS(NS, 'path'), a = i / n * 2 * Math.PI + turn; p.setAttribute('d', f(a, a + 2 * Math.PI / n - .03, r0, r1)); p.setAttribute('class', 'seg'); p.dataset.note = (r * 2 + i) % PENTA.length; svg.append(p); total++; }
    }
    function fill(e) {
      const el = document.elementFromPoint(e.clientX, e.clientY); if (!el || !el.classList?.contains('seg') || el.dataset.done) return;
      el.dataset.done = 1; el.style.fill = c.pick(PALS[pal]); el.classList.add('filled'); c.tone(PENTA[+el.dataset.note], .35); done++; status.textContent = `🌸 ${Math.round(100 * done / total)}%`;
      if (done === total) c.wait(() => c.passed(3, 'So pretty!', 'Your picture is finished'), 900);
    }
    c.on(svg, 'pointerdown', e => { try { svg.releasePointerCapture(e.pointerId); } catch (err) { /* not captured */ } fill(e); }); c.on(svg, 'pointermove', e => { if (e.buttons || e.pointerType === 'touch') fill(e); });
  }});
})();
