/* Levels for every game: progress and stars, the tear-off pad (one page per level), the level calendar and the star counter.
   The paper pad, its curl, the tilted tiles and the rolling number come from VJ's SubsCaly app.
   A game takes part by adding  levels: 12  to App.add(); inside start() it reads c.level (0 = first) and ends with c.passed() or c.failed(). */
const Levels = (() => {
  const PAGE = 12, NAMES = ['Starter', 'Explorer', 'Champion', 'Master', 'Legend', 'Galaxy', 'Cosmos', 'Infinity'];
  const still = matchMedia('(prefers-reduced-motion:reduce)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI;
  let store, el, tone, play;   // handed over by the shell

  /* ---------- progress ---------- */
  const key = g => g.id + '.lv';
  function state(g) {
    const s = store.get(key(g), null) || { at: 0, stars: g.old ? g.old(k => store.get(g.id + '.best' + k, 0)) : [] };
    s.at = clamp(s.at | 0, 0, g.levels - 1);
    return s;
  }
  const unlocked = (s, i) => i === 0 || !!s.stars[i - 1] || !!s.stars[i];
  const done = g => state(g).stars.filter(Boolean).length;
  const sum = g => state(g).stars.reduce((a, b) => a + (b || 0), 0);
  function enter(g, i) {
    const s = state(g); s.at = clamp(i, 0, g.levels - 1); store.set(key(g), s);
    const recent = store.get('recent.' + g.who, []).filter(x => x !== g.id); recent.unshift(g.id); store.set('recent.' + g.who, recent.slice(0, 8));
    return s.at;
  }
  function finish(g, i, stars) {
    const s = state(g); s.stars[i] = Math.max(s.stars[i] || 0, stars); for (let k = 0; k < i; k++) s.stars[k] = s.stars[k] || 0;
    s.at = Math.min(i + 1, g.levels - 1); store.set(key(g), s);
  }

  /* ---------- a number that rolls like a counter ---------- */
  function roll(box, value) {
    const t = String(value), old = [...box.querySelectorAll('.dg')].map(x => +x.dataset.v).reverse();
    if (old.length !== t.length) box.innerHTML = [...t].map((_, i) => { const v = old[t.length - 1 - i] || 0; return `<span class="dg" data-v="${v}"><i style="transform:translateY(-${v * 10}%)">${'0123456789'.split('').map(d => `<b>${d}</b>`).join('')}</i></span>`; }).join('');
    box.setAttribute('aria-label', t); void box.offsetWidth;
    box.querySelectorAll('.dg').forEach((d, i) => { d.dataset.v = t[i]; d.firstChild.style.transform = `translateY(-${t[i] * 10}%)`; d.firstChild.style.transitionDelay = i * 40 + 'ms'; });
  }

  /* ---------- paper curl ----------
     The page bends round a cylinder of radius R. s = distance from the bottom-right corner along the pull direction n;
     a = where the paper leaves the pad; paper past half a turn lies flat and shows its blank back. */
  function curler(pad, top, stub) {
    const cv = el('canvas', 'curl'), cx = cv.getContext('2d'), M = 60, REST = { L: 46, th: PI / 4, ty: 0, al: 1 };
    let W = 0, H = 0, mt = 0, busy = false;
    pad.append(cv);
    function size() {
      const w = top.offsetWidth, h = top.offsetHeight, t = 160, r = Math.min(devicePixelRatio || 1, 2.5);
      if (w === W && h === H) return; W = w; H = h; mt = t;
      cv.width = (W + 2 * M) * r; cv.height = (H + mt + M) * r;
      Object.assign(cv.style, { left: -M + 'px', top: stub - mt + 'px', width: W + 2 * M + 'px', height: H + mt + M + 'px' });
      cx.setTransform(r, 0, 0, r, M * r, mt * r);
    }
    function outline() {
      const p = [], round = (x, y, r, a0) => { for (let i = 0; i <= 8; i++) { const q = a0 + i / 8 * PI / 2; p.push([x + r * Math.cos(q), y + r * Math.sin(q)]); } };
      const line = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 0; i < n; i++) p.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
      line(0, 0, W, 0); line(W, 0, W, H - 4); round(W - 4, H - 4, 4, 0); line(W - 4, H, 24, H); round(24, H - 24, 24, PI / 2); line(0, H - 24, 0, 0); return p;
    }
    const half = (p, f) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], u = f(a), v = f(b); if (u >= 0) o.push(a); if (u * v < 0) { const q = u / (u - v); o.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]); } } return o; };
    const path = p => { cx.beginPath(); p.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.closePath(); };
    function curl({ L, th, ty, al }) {
      size(); if (!W) return;
      const nx = -Math.sin(th), ny = -Math.cos(th), R = clamp(L * .1 - 2.4, 2.2, 30), a = (L + PI * R) / 2, s = p => (p[0] - W) * nx + (p[1] - H) * ny, hf = PI * R / 2;
      const map = p => { const q = s(p), d = a - q; if (d <= 0) return p; const k = (d < PI * R ? a - R * Math.sin(d / R) : a + d - PI * R) - q; return [p[0] + nx * k, p[1] + ny * k]; };
      const o = outline(), front = half(o, p => hf - a + s(p)).map(map), back = half(o, p => a - s(p) - hf).map(map), lift = clamp(L / 90, .35, 1);
      top.style.clipPath = front.length > 2 ? `polygon(${front.map(p => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join()})` : 'polygon(0 0)';
      top.style.transform = ty ? `translateY(${ty}px)` : ''; top.style.opacity = al;
      cx.clearRect(-M, -mt, W + 2 * M, H + mt + M); cx.globalAlpha = al;
      const G = (from, to, ...st) => { const g = cx.createLinearGradient(W + nx * from, H + ny * from, W + nx * to, H + ny * to); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; }, edge = a - R;
      cx.save(); cx.beginPath(); cx.rect(0, 0, W, H); cx.clip(); cx.translate(0, ty); const w = 14 + R * 2.4;
      path(half([[0, 0], [W, 0], [W, H * 2], [0, H * 2]], p => edge - s(p))); cx.fillStyle = G(edge, edge - w, [0, 'rgba(0,0,0,.3)'], [.35, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,0)']); cx.fill(); cx.restore();
      cx.save(); cx.translate(0, ty);
      if (front.length > 2) { path(front); cx.fillStyle = G(edge, a + R * 2, [0, 'rgba(0,0,0,.24)'], [.18, 'rgba(0,0,0,.06)'], [.4, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']); cx.fill(); }
      if (back.length > 2) {
        const k = Math.min(devicePixelRatio || 1, 2.5); path(back);
        cx.shadowColor = `rgba(0,0,0,${.34 * lift})`; cx.shadowBlur = (6 + R * 1.5) * k; cx.shadowOffsetX = nx * R * .35 * k; cx.shadowOffsetY = ny * R * .35 * k;
        cx.fillStyle = G(edge, edge + R * 3.2, [0, '#bdbab8'], [.22, '#ebe9e7'], [.5, '#ffffff'], [1, '#f3f2f0']); cx.fill();
      }
      cx.restore(); cx.globalAlpha = 1;
    }
    const far = () => 2 * (H * Math.cos(.13) + W * Math.sin(.13)) + 40;
    const torn = u => { const q = clamp((u - .5) / .5, 0, 1); return { L: 46 + (far() - 46) * u, th: PI / 4 + (.13 - PI / 4) * Math.min(1, u * 1.5), ty: -H * .55 * q * q, al: 1 - clamp((u - .78) / .22, 0, 1) }; };
    const ease = u => u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
    function run(ms, f, after) {
      const t0 = performance.now(); let over = false;
      const end = () => { if (over) return; over = true; clearTimeout(guard); busy = false; after(); }, guard = setTimeout(end, ms + 400);
      const step = t => { if (over || !cv.isConnected) return; const u = clamp((t - t0) / ms, 0, 1); f(u); u < 1 ? requestAnimationFrame(step) : end(); }; requestAnimationFrame(step);
    }
    return {
      rest() { if (!busy) { W = 0; curl(REST); } },
      off(after) { if (busy) return; busy = true; if (still.matches) { busy = false; return after(); } run(680, u => curl(torn(ease(u))), after); },
      back(after) { if (busy) return; busy = true; if (still.matches) { busy = false; return after(); } run(680, u => curl(torn(1 - ease(u))), after); },
      get busy() { return busy; }
    };
  }

  /* ---------- pieces ---------- */
  const starRow = n => [1, 2, 3].map(i => `<svg class="lvstar${i <= n ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3 6.5 7.1.9-5.2 4.9 1.4 7L12 17.6 5.7 21.1l1.4-7L1.9 9.2 9 8.3z"/></svg>`).join('');
  const hues = [[142, 160], [210, 226], [330, 345], [24, 40], [262, 280], [188, 200], [350, 12], [44, 30]];
  const tint = i => { const [a, b] = hues[i % hues.length]; return `linear-gradient(160deg,hsl(${a} 78% 62%),hsl(${b} 82% 46%))`; };
  function close() { const o = document.getElementById('overlay'); if (o) o.remove(); }
  function shell(cls) { close(); const o = el('div', cls); o.id = 'overlay'; document.body.append(o); return o; }
  function padEl(cls) {
    const pad = el('div', 'lvpad ' + cls), under = el('div', 'leaf under'), top = el('div', 'leaf top');
    pad.append(el('div', 'stub'), under, top); return { pad, under, top };
  }

  /* ---------- the page that is torn off after a level ---------- */
  function card(g, i, o) {
    const last = i === g.levels - 1, box = shell('pads-in'), { pad, under, top } = padEl('day'), next = o.ok && !last;
    const leaf = (l, n, stars, title, text) => { l.innerHTML = `<small>Level</small><strong>${n + 1}</strong><div class="lvstars">${stars}</div><h2></h2><p></p>`; l.children[3].textContent = title; l.children[4].textContent = text; };
    leaf(top, i, o.ok ? starRow(o.stars) : `<span class="lvface">${o.emoji || '💪'}</span>`, o.title, o.message || '');
    leaf(under, next ? i + 1 : i, '', next ? 'Next level' : '', next && g.goal ? g.goal(i + 1) : '');
    top.classList.toggle('stamp', o.ok);
    const row = el('div', 'row'), wrap = el('div', 'lvwrap'), btn = (t, cls, fn) => { const b = el('button', cls, t); b.type = 'button'; b.onclick = fn; row.append(b); return b; };
    wrap.append(pad, row); box.append(wrap);
    const paper = next ? curler(pad, top, 20) : null, go = () => { if (paper.busy) return; swish(); paper.off(() => { top.remove(); Voice.say('Next level!'); setTimeout(() => { if (box.isConnected) play(g, i + 1); }, 420); }); };
    if (next) { btn('Next level ▶', 'btn on lvgo', go); top.onclick = go; requestAnimationFrame(paper.rest); }
    btn(o.ok ? '↺ Again' : '↺ Try again', 'btn' + (next ? '' : ' on'), () => play(g, i));
    btn('▦ Levels', 'btn', () => sheet(g, i));
    btn('⌂ Games', 'btn', () => { location.hash = '#/p/' + g.who; });
    if (o.ok) {
      [523, 659, 784].forEach((f, k) => tone(f, .16, k * .12)); if (o.stars === 3) tone(1047, .3, .36);
      const mark = ['⭐', '✨', g.icon];
      for (let k = 0; k < (o.stars === 3 ? 26 : 12); k++) {
        const s = el('span', 'confetti', mark[k % 3]); s.style.left = Math.random() * 95 + 'vw'; s.style.animationDelay = Math.random() * .6 + 's'; document.body.append(s); setTimeout(() => s.remove(), 2600);
      }
    }
  }
  /* a soft rip of paper */
  function swish() { for (let k = 0; k < 9; k++) tone(900 + Math.random() * 1400, .04, k * .035); }

  /* ---------- the calendar with all levels ---------- */
  function sheet(g, now) {
    const s = state(g), pages = Math.ceil(g.levels / PAGE), box = shell('sheet-in'), { pad, under, top } = padEl('month');
    let page = Math.floor((now === undefined ? s.at : now) / PAGE);
    const head = el('div', 'lvtotal'), num = el('span', 'lvroll'), wrap = el('div', 'lvwrap'), row = el('div', 'row');
    head.innerHTML = starRow(3).split('</svg>')[0] + '</svg>'; head.append(num); wrap.append(head, el('div', 'status', `of ${g.levels * 3} stars in ${g.title}`), pad, row); box.append(wrap);
    const shut = el('button', 'btn', '✕ Close'); shut.type = 'button'; shut.onclick = close; row.append(shut);
    box.onclick = e => { if (e.target === box) close(); };
    const paper = pages > 1 ? curler(pad, top, 20) : null;
    function fill(leaf, p) {
      const a = p * PAGE, b = Math.min(g.levels, a + PAGE);
      leaf.innerHTML = `<div class="lvhead"><b>${NAMES[p % NAMES.length]}</b> <span>${a + 1}–${b}</span><i></i></div><div class="lvgrid"></div>`;
      [['‹', -1], ['›', 1]].forEach(([t, d]) => { const n = el('button', 'lvnav', t); n.type = 'button'; n.setAttribute('aria-label', d < 0 ? 'previous page' : 'next page'); n.disabled = p + d < 0 || p + d >= pages; n.onclick = () => turn(d); leaf.firstChild.append(n); });
      for (let i = a; i < b; i++) {
        const c = el('button', 'lvday'); c.type = 'button'; c.setAttribute('aria-label', `level ${i + 1}`);
        if (s.stars[i]) { c.classList.add('done'); c.innerHTML = `<span class="lvtile" style="background:${tint(i)};--tilt:${i % 2 ? 2.5 : -3}deg">${g.icon}</span><span class="lvbdg">${i + 1}<em>${'★'.repeat(s.stars[i])}</em></span>`; }
        else { c.textContent = i + 1; c.disabled = !unlocked(s, i); }
        if (i === now) c.classList.add('now'); else if (!s.stars[i] && unlocked(s, i)) c.classList.add('open');
        c.onclick = () => { tone(740, .06); play(g, i); };
        leaf.lastChild.append(c);
      }
      for (let i = b; i < a + PAGE; i++) leaf.lastChild.append(el('span', 'lvday'));
    }
    function turn(d) {
      if (!paper || paper.busy || page + d < 0 || page + d >= pages) return;
      swish();
      if (d > 0) paper.off(() => { page++; show(); }); else { fill(under, page); page--; fill(top, page); paper.back(show); }
    }
    function show() { fill(top, page); if (page + 1 < pages) fill(under, page + 1); else under.innerHTML = ''; top.style.cssText = ''; if (paper) paper.rest(); }
    let sw = null;
    pad.addEventListener('pointerdown', e => { sw = [e.clientX, e.clientY]; }); pad.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw[0], dy = e.clientY - sw[1]; sw = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) turn(dx < 0 ? 1 : -1); });
    show(); requestAnimationFrame(() => { if (paper) paper.rest(); roll(num, sum(g)); });
  }

  /* ---------- the small page in the title bar ---------- */
  function chip(g, i) {
    let b = document.getElementById('level');
    if (!b) { b = el('button', 'lvchip'); b.id = 'level'; b.type = 'button'; document.getElementById('bar').insertBefore(b, document.getElementById('mute')); }
    b.hidden = !(g && g.levels); if (b.hidden) return;
    b.innerHTML = `<i></i><b>${i + 1}</b>`; b.setAttribute('aria-label', `Level ${i + 1} of ${g.levels}. Show all levels`); b.onclick = () => sheet(g, i);
  }

  /* ---------- a dark pill with a short message ---------- */
  let timer = 0;
  function toast(text) {
    let t = document.getElementById('toast'); if (!t) { t = el('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = text; t.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('show'), 2300);
  }
  const hush = () => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); };

  return { state, enter, finish, card, sheet, chip, toast, hush, roll, sum, done, tint, starRow, init(x) { ({ store, el, tone, play } = x); } };
})();
