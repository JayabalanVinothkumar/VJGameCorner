/* Shared shell: profiles, routing, sound, voice, scores. Each game registers itself with App.add(). */
const App = (() => {
  const PROFILES = {
    aara:    { name: 'Aaradhana' },
    aathvik: { name: 'Aathvik' },
    vinoth:  { name: 'Vinoth' }
  };
  /* menu sections, in order; a game that is not listed goes to the last one */
  const SECTIONS = [
    ['Tamil', 'tamil tamiltrace tamilpop tamiltrain tamilpairs tamilfrog tamilshop tamilmachine tamilsearch tamil-expert myvoice'],
    ['Flashcards', 'flashcards flashswipe flashsnap flashmissing flashbattle flashmaker languages'],
    ['Create and pretend', 'coloring dressup stickers pizza icecream garden petcare music arsketch asmrcolor beads puppystudio'],
    ['Move and react', 'snowboard hillclimb catcher fairy drive dance beetrail pour snake breakout buzzwire aim tower beat slicer simon'],
    ['Think and solve', 'chess chesspuzzles codequest maze memory tictactoe dots sortbuttons n2048 four codebreaker sudoku mines nonogram fifteen puppypuzzle puppymemory flagpairs'],
    ['Learn', '']
  ].map(([name, ids]) => [name, ids.split(' ')]);
  const base = g => g.id.replace(/-(aara|aathvik|vinoth)$/, '');
  const cover = (name, cls) => { const i = util.el('img', cls); i.src = `art/${name}.webp`; i.alt = ''; i.width = 540; i.height = 405; i.loading = 'lazy'; i.decoding = 'async'; i.draggable = false; return i; };
  const games = [];
  let cleanups = [];
  let depth = 0;   // 0 landing, 1 menu, 2 game: decides which way the page slides

  const store = {
    get(k, d) { try { const v = localStorage.getItem('vjgc.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('vjgc.' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };

  let muted = store.get('muted', false);
  let audio = null;
  function tone(freq, dur = 0.12, delay = 0) {
    if (muted) return;
    try {
      audio = Voice.context();
      if (audio.state !== 'running') audio.resume();
      const t = audio.currentTime + delay, o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(t); o.stop(t + dur);
    } catch (e) { /* no audio */ }
  }
  const say = Voice.say;

  const util = {
    rand: n => Math.floor(Math.random() * n),
    pick: a => a[Math.floor(Math.random() * a.length)],
    shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  };

  const view = () => document.getElementById('view');
  function closeOverlay() { const o = document.getElementById('overlay'); if (o) o.remove(); }

  /* Everything here is undone automatically when the player leaves the game. */
  function context(game) {
    const key = game.id + '.best';
    let left = false;
    cleanups.push(() => { left = true; });
    return {
      ...util, tone, say,
      alive: () => !left,
      leave(fn) { cleanups.push(fn); },
      /* a game in progress, so it can be continued later */
      keep: v => store.set(game.id + '.saved', v),
      kept: () => store.get(game.id + '.saved', null),
      async fetchJSON(url) {
        const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000);
        try {
          const r = await fetch(url, { signal: stop.signal });
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return await r.json();
        } finally { clearTimeout(t); }
      },
      good() { tone(660, 0.1); tone(880, 0.15, 0.1); },
      bad() { tone(200, 0.2); },
      wait(fn, ms) { const t = setTimeout(fn, ms); cleanups.push(() => clearTimeout(t)); return t; },
      /* pauses while the level calendar is open */
      every(fn, ms) { const t = setInterval(() => { if (!document.querySelector('#overlay.sheet-in')) fn(); }, ms); cleanups.push(() => clearInterval(t)); return t; },
      on(target, type, fn, opts) { target.addEventListener(type, fn, opts); cleanups.push(() => target.removeEventListener(type, fn, opts)); },
      swipe(elem, fn) {
        let p = null;
        this.on(elem, 'pointerdown', e => { p = [e.clientX, e.clientY]; });
        this.on(window, 'pointerup', e => {
          if (!p) return;
          const dx = e.clientX - p[0], dy = e.clientY - p[1]; p = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        });
      },
      best: () => store.get(key, null),
      /* Keeps the best score; lowerIsBetter for times and move counts. */
      record(score, lowerIsBetter, slot = '') {
        const old = store.get(key + slot, null);
        if (old === null || (lowerIsBetter ? score < old : score > old)) { store.set(key + slot, score); return true; }
        return false;
      },
      bestFor: (slot = '') => store.get(key + slot, null),
      /* levels: c.level is 0 for the first one; step() goes evenly from the value of the first level to that of the last */
      level: 0, levels: game.levels || 1,
      step(from, to) { return Math.round(from + (to - from) * this.level / Math.max(1, this.levels - 1)); },
      starsFor: (mistakes, two = 2) => mistakes === 0 ? 3 : mistakes <= two ? 2 : 1,
      passed(stars, title, message = '', emoji = '') { Levels.finish(game, this.level, stars); Levels.card(game, this.level, { ok: true, stars, title, message, emoji }); },
      failed(title, message = '', emoji = '💪') { this.bad(); Levels.card(game, this.level, { ok: false, stars: 0, title, message, emoji }); },
      win(title, message, again, emoji = '🎉') {
        closeOverlay();
        const o = util.el('div'); o.id = 'overlay';
        const c = util.el('div', 'card');
        c.append(util.el('div', 'emoji', emoji), util.el('div', 'prompt', title), util.el('div', 'status', message));
        const row = util.el('div', 'row');
        const more = util.el('button', 'btn on', 'Play again'); more.onclick = () => { closeOverlay(); again(); };
        const home = util.el('button', 'btn', 'Games'); home.onclick = () => { location.hash = '#/p/' + game.who; };
        row.append(more, home); c.append(row); o.append(c); document.body.append(o);
        if (emoji === '🎉') {
          tone(523, 0.12); tone(659, 0.12, 0.12); tone(784, 0.25, 0.24);
          for (let i = 0; i < 28; i++) {
            const s = util.el('span', 'confetti', util.pick(['⭐', '🎈', '✨', '🌸']));
            s.style.left = Math.random() * 95 + 'vw'; s.style.animationDelay = Math.random() * 0.6 + 's';
            document.body.append(s); setTimeout(() => s.remove(), 2600);
          }
        }
      }
    };
  }

  function menu(v, who) {
    const mine = games.filter(g => g.who === who);
    let online = store.get('tab.' + who, false);
    if (!navigator.onLine) online = false;
    const seg = util.el('div', 'seg'), pill = util.el('i'), tiles = util.el('div', 'tiles'), note = util.el('div', 'status');
    seg.append(pill);
    const tabs = [false, true].map(isOnline => {
      const count = mine.filter(g => !!g.online === isOnline && !g.tool).length;
      const b = util.el('button', '', `${isOnline ? '🌐 Online' : '📴 Offline'} · ${count}`);
      b.type = 'button';
      b.onclick = () => { online = isOnline; store.set('tab.' + who, online); tone(isOnline ? 620 : 520, 0.06); paint(); };
      seg.append(b); return b;
    });
    function paint() {
      seg.classList.toggle('right', online);
      tabs.forEach((b, i) => b.classList.toggle('on', !!i === online));
      const blocked = online && !navigator.onLine;
      note.textContent = blocked ? 'Connect to the internet to play these' : '';
      note.hidden = !blocked;
      tiles.innerHTML = '';
      const shown = mine.filter(g => !!g.online === online), last = SECTIONS.length - 1;
      const groups = SECTIONS.map(() => []);
      shown.forEach(g => { const k = SECTIONS.findIndex(s => s[1].includes(base(g))); groups[k < 0 ? last : k].push(g); });
      const split = shown.length > 10;
      let n = 0;
      groups.forEach((list, k) => {
        if (!list.length) return;
        if (split) tiles.append(util.el('h2', 'section', SECTIONS[k][0]));
        list.forEach(g => {
          const a = util.el('a', 'tile pop' + (blocked ? ' off' : ''));
          a.style.setProperty('--i', Math.min(n++, 14));
          if (!blocked) a.href = g.href || '#/g/' + g.id;
          const text = util.el('span', 'label'); text.append(util.el('b', '', g.title), util.el('small', '', g.blurb));
          const art = cover(base(g), 'cover'); art.onerror = () => art.replaceWith(util.el('div', 'icon', g.icon));
          a.append(art, text);
          if (g.levels) { const d = Levels.done(g), b = util.el('span', 'bdg' + (d === g.levels ? ' all' : ''), d ? `${d}/${g.levels}` : `${g.levels} levels`); if (d) b.prepend('✓ '); a.append(b); }
          tiles.append(a);
        });
      });
    }
    /* stars so far, and the games played last */
    const total = mine.reduce((n, g) => n + (g.levels ? Levels.sum(g) : 0), 0), top = util.el('div', 'mystars'), num = util.el('span', 'lvroll');
    top.innerHTML = Levels.starRow(1).split('</svg>')[0] + '</svg>'; top.append(num, util.el('small', '', total === 1 ? 'star collected' : 'stars collected'));
    const recent = store.get('recent.' + who, []).map(id => mine.find(g => g.id === id)).filter(g => g && g.levels && (navigator.onLine || !g.online)).slice(0, 3), again = util.el('div', 'again');
    recent.forEach((g, i) => {
      const a = util.el('a', 'againrow'), ic = util.el('span', 'lvtile', g.icon), t = util.el('span'); a.href = '#/g/' + g.id;
      ic.style.background = Levels.tint(i + g.title.length); ic.style.setProperty('--tilt', (i % 2 ? 2.5 : -3) + 'deg');
      t.append(util.el('b', '', g.title), util.el('small', '', `Level ${Levels.state(g).at + 1} of ${g.levels}`)); a.append(ic, t, util.el('em', '', '›')); again.append(a);
    });
    if (total || recent.length) { const box = util.el('div', 'mine'); box.append(top); if (recent.length) box.append(again); v.append(box); requestAnimationFrame(() => Levels.roll(num, total)); }
    v.append(seg, note, tiles);
    paint();
  }

  function leave() {
    cleanups.forEach(fn => fn()); cleanups = [];
    closeOverlay(); Voice.stop(); Levels.hush();
  }

  /* starts a game, or another level of it */
  function play(game, level) {
    leave();
    const v = view(), c = context(game); v.innerHTML = '';
    if (game.levels) {
      c.level = Levels.enter(game, level === undefined ? Levels.state(game).at : level);
      if (game.goal) Levels.toast(`Level ${c.level + 1} · ${game.goal(c.level)}`);
    }
    Levels.chip(game, c.level);
    game.start(v, c);
  }

  function route() {
    leave();
    const [, kind, id] = location.hash.split('/');
    const game = kind === 'g' ? games.find(g => g.id === id) : null;
    const who = game ? game.who : (kind === 'p' && PROFILES[id] ? id : null);
    const v = view(); v.innerHTML = '';
    const back = document.getElementById('back'), title = document.getElementById('title');
    document.body.dataset.who = who || '';
    back.classList.toggle('hidden', !who);
    back.href = game ? '#/p/' + who : '#/';
    window.scrollTo(0, 0);
    const level = game ? 2 : who ? 1 : 0;
    v.dataset.level = level;
    v.classList.remove('enter', 'return');
    void v.offsetWidth;   // restart the animation
    v.classList.add(level < depth ? 'return' : 'enter');
    depth = level;

    if (game) {
      title.textContent = game.title;
      play(game);
    } else if (who) {
      Levels.chip(null);
      Voice.warm(who === 'vinoth' ? ['ta'] : ['en', 'ta']);
      title.textContent = PROFILES[who].name;
      menu(v, who);
    } else {
      Levels.chip(null);
      title.textContent = 'VJ Game Corner';
      v.append(util.el('div', 'hello', 'Who is playing?'));
      const grid = util.el('div', 'profiles');
      Object.entries(PROFILES).forEach(([key, p], i) => {
        const a = util.el('a', 'profile pop ' + key); a.href = '#/p/' + key;
        a.style.setProperty('--i', i * 2);
        const text = util.el('div');
        const mine = games.filter(g => g.who === key), stars = mine.reduce((n, g) => n + (g.levels ? Levels.sum(g) : 0), 0);
        text.append(util.el('b', '', p.name), util.el('small', '', `${mine.filter(g => !g.tool).length} games${stars ? ` · ⭐ ${stars}` : ''}`));
        a.append(cover('p-' + key, 'face'), text);
        grid.append(a);
      });
      const credit = util.el('a', 'credit', 'Tamil letters and words spoken by Sriveenkat, Booradleyp and others · CC BY-SA'); credit.href = 'https://github.com/JayabalanVinothkumar/VJGameCorner/blob/main/audio/CREDITS.md'; credit.target = '_blank'; credit.rel = 'noopener';
      v.append(grid, credit);
    }
  }

  /* a drop of light wherever a control is pressed, plus a soft click for navigation */
  function feedback(e) {
    const t = e.target.closest('a, button');
    if (!t || t.disabled) return;
    const r = util.el('span', 'ripple');
    r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
    document.body.append(r);
    setTimeout(() => r.remove(), 600);
    if (t.matches('.tile, .profile, #back')) tone(740, 0.05);
  }

  /* Keyboard everywhere: Esc goes back, arrows move between menu items, 1–4 answer quizzes. */
  function keyboard(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input, textarea')) return;   // not while somebody is typing
    const [, kind] = location.hash.split('/');
    if (e.key === 'Escape') { const back = document.getElementById('back'); if (!back.classList.contains('hidden')) location.hash = back.getAttribute('href'); return; }
    if (kind === 'g') {
      if (!/^[1-9]$/.test(e.key) || document.getElementById('overlay')) return;
      const answers = view().querySelectorAll('button[data-ok]');
      if (answers[+e.key - 1]) answers[+e.key - 1].click();
      return;
    }
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    const items = [...view().querySelectorAll('a.profile, a.tile[href]')];
    if (!items.length) return;
    e.preventDefault();
    const now = items.indexOf(document.activeElement);
    let jump = step;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') jump = step * items.filter(i => i.offsetTop === items[0].offsetTop).length;
    items[now < 0 ? 0 : Math.max(0, Math.min(items.length - 1, now + jump))].focus();
  }

  /* A new version replaces the old one by itself: at once in a menu, or as soon as the running game is left. */
  function updates() {
    const sw = navigator.serviceWorker, had = !!sw.controller;
    let ready = false;
    const swap = () => { if (ready && !location.hash.startsWith('#/g/')) { ready = false; location.reload(); } };
    sw.addEventListener('controllerchange', () => { if (had) { ready = true; swap(); } });
    window.addEventListener('hashchange', swap);
    sw.register('sw.js').then(reg => {
      /* a home-screen app often stays open for days: look for a new version whenever it comes back to the front */
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
    sw.ready.then(reg => setTimeout(() => reg.active && reg.active.postMessage('save-media'), 3000));
  }

  Levels.init({ store, el: util.el, tone, play });

  return {
    play,
    decorate: null, picker: null,
    voiced: [],   // functions listing the phrases a game says, for tools/voice
    dpr: Math.min(3, Math.max(2, Math.ceil(window.devicePixelRatio || 2))),
    add(game) { games.push(game); },
    games,
    start() {
      const btn = document.getElementById('mute');
      const paint = () => { btn.textContent = muted ? '🔇' : '🔊'; };
      btn.onclick = () => { muted = !muted; store.set('muted', muted); Voice.mute(muted); paint(); };
      Voice.mute(muted);
      paint();
      window.addEventListener('hashchange', route);
      document.addEventListener('pointerdown', feedback, { passive: true });
      window.addEventListener('keydown', keyboard);
      /* refresh a menu (never a running game) when the connection changes */
      const refresh = () => { if (!location.hash.startsWith('#/g/')) route(); };
      window.addEventListener('online', refresh);
      window.addEventListener('offline', refresh);
      if ('serviceWorker' in navigator && location.protocol !== 'file:') updates();
      route();
    }
  };
})();
