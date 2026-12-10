/* Shared shell: profiles, routing, sound, voice, scores. Each game registers itself with App.add(). */
const App = (() => {
  const PROFILES = {
    aara:    { name: 'Aaradhana', face: '🦄' },
    aathvik: { name: 'Aathvik',   face: '🚀' },
    vinoth:  { name: 'Vinoth',    face: '♟️' }
  };
  const games = [];
  let cleanups = [];

  const store = {
    get(k, d) { try { const v = localStorage.getItem('vjgc.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('vjgc.' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };

  let muted = store.get('muted', false);
  let audio = null;
  function tone(freq, dur = 0.12, delay = 0) {
    if (muted) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const t = audio.currentTime + delay, o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(t); o.stop(t + dur);
    } catch (e) { /* no audio */ }
  }
  function say(text) {
    if (muted || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB'; u.rate = 0.85; u.pitch = 1.1;
    speechSynthesis.speak(u);
  }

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
      every(fn, ms) { const t = setInterval(fn, ms); cleanups.push(() => clearInterval(t)); return t; },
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

  function route() {
    cleanups.forEach(fn => fn()); cleanups = [];
    closeOverlay();
    if (window.speechSynthesis) speechSynthesis.cancel();
    const [, kind, id] = location.hash.split('/');
    const game = kind === 'g' ? games.find(g => g.id === id) : null;
    const who = game ? game.who : (kind === 'p' && PROFILES[id] ? id : null);
    const v = view(); v.innerHTML = '';
    const back = document.getElementById('back'), title = document.getElementById('title');
    document.body.dataset.who = who || '';
    back.classList.toggle('hidden', !who);
    back.href = game ? '#/p/' + who : '#/';
    window.scrollTo(0, 0);

    if (game) {
      title.textContent = game.title;
      game.start(v, context(game));
    } else if (who) {
      title.textContent = PROFILES[who].face + ' ' + PROFILES[who].name;
      const mine = games.filter(g => g.who === who);
      [['📴 Works offline', false], ['🌐 Needs internet', true]].forEach(([heading, online]) => {
        v.append(util.el('h2', 'section', heading));
        const list = mine.filter(g => !!g.online === online);
        if (!list.length) { v.append(util.el('div', 'status', 'No games here yet')); return; }
        const blocked = online && !navigator.onLine;
        if (blocked) v.append(util.el('div', 'status', 'Connect to the internet to play these'));
        const tiles = util.el('div', 'tiles');
        list.forEach(g => {
          const a = util.el('a', 'tile' + (blocked ? ' off' : ''));
          if (!blocked) a.href = g.href || '#/g/' + g.id;
          a.append(util.el('div', 'icon', g.icon), util.el('b', '', g.title), util.el('small', '', g.blurb));
          tiles.append(a);
        });
        v.append(tiles);
      });
    } else {
      title.textContent = 'VJ Game Corner';
      v.append(util.el('div', 'prompt', 'Who is playing?'));
      const grid = util.el('div', 'profiles');
      Object.entries(PROFILES).forEach(([key, p]) => {
        const a = util.el('a', 'profile ' + key); a.href = '#/p/' + key;
        a.append(util.el('div', 'face', p.face), util.el('b', '', p.name));
        grid.append(a);
      });
      v.append(grid);
    }
  }

  return {
    add(game) { games.push(game); },
    games,
    start() {
      const btn = document.getElementById('mute');
      const paint = () => { btn.textContent = muted ? '🔇' : '🔊'; };
      btn.onclick = () => { muted = !muted; store.set('muted', muted); if (muted && window.speechSynthesis) speechSynthesis.cancel(); paint(); };
      paint();
      window.addEventListener('hashchange', route);
      /* refresh a menu (never a running game) when the connection changes */
      const refresh = () => { if (!location.hash.startsWith('#/g/')) route(); };
      window.addEventListener('online', refresh);
      window.addEventListener('offline', refresh);
      if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
      route();
    }
  };
})();
