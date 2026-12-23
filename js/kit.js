/* Building blocks used by many games: pickers, arrow pads, keys, dragging and the "tap the right answer" quiz. */
(() => {
  /* A row of choices. Returns {set(i), step(d), index} so keys can drive the same selection. */
  App.picker = (c, items, onPick, opts = {}) => {
    const row = c.el('div', 'picker');
    if (opts.label) row.setAttribute('aria-label', opts.label);
    const api = { row, index: opts.start || 0 };
    const buttons = items.map((item, i) => {
      const b = c.el('button', 'choice', opts.swatch ? '' : item);
      b.type = 'button';
      if (opts.swatch) { b.style.background = item; b.classList.add('swatch'); }
      b.setAttribute('aria-label', (opts.label || 'choice') + ' ' + (i + 1));
      b.onclick = () => { c.tone(440 + i * 40, 0.07); api.set(i); };
      row.append(b); return b;
    });
    api.set = i => {
      api.index = (i + items.length) % items.length;
      buttons.forEach((b, k) => b.classList.toggle('on', k === api.index));
      onPick(api.index);
    };
    api.step = d => api.set(api.index + d);
    buttons[api.index].classList.add('on');
    return api;
  };

  /* On-screen arrows. Holding a button repeats the move. */
  App.arrows = (c, dirs, move, repeat = true) => {
    const pad = c.el('div', 'arrows');
    const ICON = { left: '⬅️', up: '⬆️', down: '⬇️', right: '➡️' };
    let timer = null;
    const stop = () => { clearInterval(timer); timer = null; };
    dirs.forEach(d => {
      const b = c.el('button', 'btn big', ICON[d]);
      b.type = 'button'; b.setAttribute('aria-label', 'move ' + d);
      b.onpointerdown = () => { stop(); move(d); if (repeat) timer = setInterval(() => { c.alive() ? move(d) : stop(); }, 110); };
      b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
      b.onclick = e => { if (e.detail === 0) move(d); };   // keyboard activation
      pad.append(b);
    });
    c.on(window, 'blur', stop); c.leave(stop);
    return pad;
  };

  /* keys(c, {ArrowLeft: fn, ' ': fn, '1': fn}) */
  App.keys = (c, map) => c.on(window, 'keydown', e => {
    const fn = map[e.key] || map[e.key.toLowerCase()];
    if (!fn || e.ctrlKey || e.metaKey || e.altKey || document.getElementById('overlay')) return;
    e.preventDefault(); fn(e);
  });
  App.digits = (n, fn) => Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i + 1), () => fn(i)]));
  App.help = (c, text) => c.el('div', 'keyhelp', '⌨️ ' + text);
  App.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  App.shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };

  /* Drag an element with a finger or mouse. onDrop(x, y) returns true if it was accepted; a plain tap calls onTap. */
  App.drag = (el, onDrop, onTap) => {
    let sx = 0, sy = 0, moved = false;
    el.classList.add('drag');
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (err) { return; }
      sx = e.clientX; sy = e.clientY; moved = false; el.classList.add('lift'); el.style.transition = 'none';
    });
    el.addEventListener('pointermove', e => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 6) moved = true;
      el.style.transform = `translate(${dx}px,${dy}px) scale(1.15)`;
    });
    const end = e => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      el.releasePointerCapture(e.pointerId); el.classList.remove('lift');
      const ok = moved ? onDrop(e.clientX, e.clientY) : (onTap ? onTap() : false);
      if (!ok) { el.style.transition = 'transform .3s var(--spring)'; el.style.transform = ''; }
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  };
  App.inside = (r, x, y, pad = 0) => x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;

  /* One level of questions.
     make(n) returns { ask, aloud, show, options, answer or index, draw(button, option) }.
     gentle: a wrong tap just shakes and the child tries again. Otherwise the right answer is shown and the level needs `pass` right answers. */
  App.quiz = (root, c, { total = 8, make, gentle = true, pass = 0, seconds = 0, hear = false, praise = null, title = 'You did it!', message = '', big = true, wide = false }) => {
    let n = 0, wrong = 0, right = 0, left = seconds, cur, over = false;
    const status = c.el('div', 'status'), prompt = c.el('div', 'prompt'), show = c.el('div'), opts = c.el('div', 'row' + (wide ? ' wideopts' : ''));
    root.append(status, prompt, show, opts);
    const aloud = () => { if (cur.aloud !== null) c.say(cur.aloud || cur.ask); };
    if (hear) { const b = c.el('button', 'btn', '🔊 Hear again'); b.onclick = aloud; root.append(b); }
    const paint = () => { status.textContent = (total <= 12 ? '⭐'.repeat(gentle ? n : right) + '☆'.repeat(Math.max(0, total - (gentle ? n : right))) : `${gentle ? n : right} of ${total}`) + (seconds ? ` · ⏱ ${left}s` : ''); };
    function end() {
      over = true;
      if (gentle) return c.passed(c.starsFor(wrong), title, message);
      const need = pass || Math.ceil(total * .6);
      if (right < need) return c.failed('So close!', `${right} right. You need ${need} to go on`);
      c.record(right, false, '.q' + c.level);
      c.passed(right === total ? 3 : right >= need + (total - need) / 2 ? 2 : 1, title, `${right} of ${total} right`);
    }
    function next() {
      if (n >= total) return end();
      cur = make(n, cur); paint();
      prompt.textContent = cur.ask; show.innerHTML = ''; opts.innerHTML = '';
      if (cur.show) show.append(cur.show);
      let locked = false;
      cur.options.forEach((o, i) => {
        const b = c.el('button', 'btn' + (big ? ' big' : '')), ok = cur.index !== undefined ? i === cur.index : o === cur.answer; b.type = 'button';
        cur.draw ? cur.draw(b, o) : (b.textContent = o);
        b.dataset.ok = ok ? '1' : '';
        b.onclick = () => {
          if (locked || over) return;
          if (!ok) {
            wrong++; c.bad();
            if (gentle) { if (praise) c.say('Try again'); App.shake(b); return; }
            locked = true; n++; b.classList.add('no'); [...opts.children].find(x => x.dataset.ok).classList.add('yes'); paint(); c.wait(next, 1700); return;
          }
          locked = true; b.classList.add('yes'); c.good(); n++; right++; paint();
          if (praise) c.say(c.pick(praise));
          c.wait(next, gentle ? 850 : 700);
        };
        opts.append(b);
      });
      aloud();
    }
    if (seconds) c.every(() => { if (over || document.getElementById('overlay')) return; left--; paint(); if (left <= 0) { over = true; right >= (pass || Math.ceil(total * .6)) ? c.passed(1, title, `${right} of ${total} in time`) : c.failed('Time is up', `${right} of ${total} answered`, '⏱'); } }, 1000);
    next();
  };
  /* wrong answers close to the right one */
  App.near = (c, answer, count, spread, lo = 0, hi = Infinity) => {
    const s = new Set([answer]); let guard = 0;
    while (s.size < count && guard++ < 300) { const x = answer + c.rand(spread * 2 + 1) - spread; if (x >= lo && x <= hi) s.add(x); }
    for (let x = answer + 1; s.size < count; x++) s.add(x);
    return c.shuffle([...s]);
  };
})();
