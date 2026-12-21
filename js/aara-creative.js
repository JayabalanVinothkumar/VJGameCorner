/* Creative and action games for Aaradhana. Every game works by touch and by keyboard. */
(() => {
  const who = 'aara';

  /* ---------- shared controls ---------- */
  /* A row of choices. Returns {set(i), step(d), index} so keys can drive the same selection. */
  function picker(c, items, onPick, opts = {}) {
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
  }

  /* On-screen arrows. Holding a button repeats the move. */
  function arrows(c, dirs, move, repeat = true) {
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
    c.on(window, 'blur', stop);
    return pad;
  }

  /* keys(c, {ArrowLeft: fn, ' ': fn, '1': fn}) */
  function keys(c, map) {
    c.on(window, 'keydown', e => {
      const fn = map[e.key] || map[e.key.toLowerCase()];
      if (!fn || e.ctrlKey || e.metaKey || e.altKey || document.getElementById('overlay')) return;
      e.preventDefault(); fn(e);
    });
  }
  const digits = (n, fn) => Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i + 1), () => fn(i)]));
  const help = (c, text) => c.el('div', 'keyhelp', '⌨️ ' + text);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- 1. Dress Up ---------- */
  App.add({ who, id: 'dressup', title: 'Dress Up', icon: '👗', blurb: 'Make a new look', start(root, c) {
    const SKIN = ['#f9d3b4', '#e8b48c', '#c68a5e', '#8d5a3b'];
    const HAIR = ['#3b2314', '#111111', '#a8581f', '#f2c14e', '#d946ef'];
    const CLOTH = ['#ec4899', '#8b5cf6', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444'];
    const STYLES = ['👗', '👕', '🥼'], HATS = ['🚫', '👑', '🎀', '🎩', '🌸'], HOLD = ['🚫', '🎈', '🪄', '🌻', '🧸'];
    const SCENES = ['#fce7f3', '#bae6fd', '#bbf7d0', '#1e1b4b'];
    const look = { skin: 0, hair: 0, style: 0, colour: 0, hat: 1, hold: 0, scene: 0 };
    const stage = c.el('div', 'stage'), panel = c.el('div', 'card');
    function draw() {
      const col = CLOTH[look.colour], skin = SKIN[look.skin], hair = HAIR[look.hair];
      const body = [
        `<path d="M78 130 h44 l34 96 q-56 18 -112 0 z" fill="${col}"/><circle cx="82" cy="190" r="5" fill="#fff"/><circle cx="116" cy="205" r="5" fill="#fff"/>`,
        `<rect x="74" y="130" width="52" height="58" rx="12" fill="${col}"/><path d="M76 184 h48 l4 56 h-20 l-8 -38 l-8 38 h-20 z" fill="#334155"/>`,
        `<path d="M76 130 h48 l16 110 h-80 z" fill="${col}"/><path d="M100 132 v106" stroke="#fff" stroke-width="4"/>`
      ][look.style];
      const HAT = ['', '👑', '🎀', '🎩', '🌸'][look.hat], ITEM = ['', '🎈', '🪄', '🌻', '🧸'][look.hold];
      stage.style.background = SCENES[look.scene];
      stage.innerHTML = `<svg viewBox="0 0 200 270" role="img" aria-label="your character">
        <ellipse cx="100" cy="256" rx="62" ry="9" fill="rgba(0,0,0,.14)"/>
        <path d="M58 70 q-8 70 14 74 h56 q22 -4 14 -74 z" fill="${hair}"/>
        <path d="M80 220 v32 M120 220 v32" stroke="${skin}" stroke-width="13" stroke-linecap="round"/>
        <path d="M80 142 L50 180 M120 142 L150 180" stroke="${skin}" stroke-width="12" stroke-linecap="round"/>
        ${body}
        <circle cx="100" cy="88" r="40" fill="${skin}"/>
        <path d="M60 86 q0 -46 40 -46 q40 0 40 46 q-18 -2 -30 -22 q-18 22 -50 22 z" fill="${hair}"/>
        <circle cx="86" cy="94" r="4.5" fill="#1f2937"/><circle cx="114" cy="94" r="4.5" fill="#1f2937"/>
        <circle cx="76" cy="105" r="6" fill="#fb7185" opacity=".45"/><circle cx="124" cy="105" r="6" fill="#fb7185" opacity=".45"/>
        <path d="M88 108 q12 12 24 0" fill="none" stroke="#7f1d1d" stroke-width="3" stroke-linecap="round"/>
        <text x="100" y="46" font-size="40" text-anchor="middle">${HAT}</text>
        <text x="160" y="190" font-size="36" text-anchor="middle">${ITEM}</text>
      </svg>`;
    }
    const TABS = [['🧍', 'skin', SKIN, true], ['💇', 'hair', HAIR, true], ['👚', 'style', STYLES], ['🎨', 'colour', CLOTH, true], ['👒', 'hat', HATS], ['🎈', 'hold', HOLD], ['🖼️', 'scene', SCENES, true]];
    let tab = 0, current;
    const options = c.el('div');
    const tabs = picker(c, TABS.map(t => t[0]), i => {
      tab = i;
      const [, key, items, swatch] = TABS[i];
      current = picker(c, items, k => { look[key] = k; draw(); }, { swatch, label: key, start: look[key] });
      options.innerHTML = ''; options.append(current.row);
    }, { label: 'part' });
    const surprise = c.el('button', 'btn', '✨ Surprise me');
    function randomise() { TABS.forEach(([, key, items]) => { look[key] = c.rand(items.length); }); c.good(); tabs.set(tab); draw(); }
    surprise.onclick = randomise;
    panel.append(tabs.row, options, surprise, help(c, '↑ ↓ part · ← → choice · Space surprise'));
    const wrap = c.el('div', 'split'); wrap.append(stage, panel); root.append(wrap);
    keys(c, { ArrowUp: () => tabs.step(-1), ArrowDown: () => tabs.step(1), ArrowLeft: () => current.step(-1), ArrowRight: () => current.step(1), ' ': randomise });
    tabs.set(0); draw();
  }});

  /* ---------- shared: place things on a scene (Sticker World, Puppy Studio) ---------- */
  function decorate(c, root, stage, sets, helpText) {
    let sticker = sets[0], chosen = null;
    const panel = c.el('div', 'card'), holder = c.el('div');
    const select = el => { if (chosen) chosen.classList.remove('sel'); chosen = el; if (el) el.classList.add('sel'); };
    const put = (el, x, y) => { el.dataset.x = x; el.dataset.y = y; el.style.left = x + '%'; el.style.top = y + '%'; };
    function add(x, y) {
      const el = c.el('span', 'sticker', sticker); el.dataset.size = 1;
      put(el, x, y); stage.append(el); select(el); c.tone(660, 0.09);
    }
    let pickOne;
    function showSet(list) {
      pickOne = picker(c, list, i => { sticker = list[i]; }, { label: 'sticker' });
      holder.innerHTML = ''; holder.append(pickOne.row); sticker = list[0];
    }
    let drag = null;
    const at = e => { const r = stage.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width * 100, 3, 97), clamp((e.clientY - r.top) / r.height * 100, 3, 97)]; };
    c.on(stage, 'pointerdown', e => {
      e.preventDefault();
      if (e.target.classList.contains('sticker')) { drag = e.target; select(drag); return; }
      add(...at(e));
    });
    c.on(window, 'pointermove', e => { if (drag) put(drag, ...at(e)); });
    c.on(window, 'pointerup', () => { drag = null; });
    c.on(window, 'pointercancel', () => { drag = null; });
    const nudge = (dx, dy) => { if (chosen) put(chosen, clamp(+chosen.dataset.x + dx, 3, 97), clamp(+chosen.dataset.y + dy, 3, 97)); };
    const grow = f => { if (!chosen) return; const s = clamp(+chosen.dataset.size * f, 0.5, 3); chosen.dataset.size = s; chosen.style.setProperty('--size', s); };
    const remove = () => { if (chosen) { chosen.remove(); chosen = null; c.tone(220, 0.1); } };
    const tools = c.el('div', 'row');
    [['➕ Add', () => add(20 + c.rand(60), 20 + c.rand(60))], ['🔍 Bigger', () => grow(1.25)], ['🔎 Smaller', () => grow(0.8)], ['🗑️ Remove', remove]]
      .forEach(([label, fn]) => { const b = c.el('button', 'btn', label); b.onclick = fn; tools.append(b); });
    panel.append(holder, tools, help(c, helpText));
    keys(c, { ArrowLeft: () => nudge(-3, 0), ArrowRight: () => nudge(3, 0), ArrowUp: () => nudge(0, -3), ArrowDown: () => nudge(0, 3),
      ' ': () => add(20 + c.rand(60), 20 + c.rand(60)), '+': () => grow(1.25), '=': () => grow(1.25), '-': () => grow(0.8),
      Delete: remove, Backspace: remove, '[': () => pickOne.step(-1), ']': () => pickOne.step(1) });
    const wrap = c.el('div', 'split'); wrap.append(stage, panel); root.append(wrap);
    showSet(sets);
    return { panel, showSet, clear() { stage.querySelectorAll('.sticker').forEach(s => s.remove()); chosen = null; } };
  }
  App.decorate = decorate; App.picker = picker;

  /* ---------- 2. Sticker World ---------- */
  App.add({ who, id: 'stickers', title: 'Sticker World', icon: '🌈', blurb: 'Build a scene', start(root, c) {
    const SCENES = [
      ['🏖️', 'linear-gradient(#7dd3fc 55%, #38bdf8 55% 70%, #fde68a 70%)', ['🌞','⛱️','🦀','🐚','⛵','🐬','🏰','🍦']],
      ['🚀', 'radial-gradient(circle at 30% 30%, #4338ca, #0f0a2e 75%)', ['🚀','🛸','🪐','🌟','🌙','👩‍🚀','👽','☄️']],
      ['🚜', 'linear-gradient(#bae6fd 50%, #86efac 50%)', ['🐮','🐷','🐔','🐑','🚜','🌳','🌻','🏡']],
      ['🧜', 'linear-gradient(#67e8f9, #1d4ed8)', ['🧜‍♀️','🐠','🐙','🐢','🐳','⭐','🪸','🫧']]
    ];
    const stage = c.el('div', 'stage wide');
    let deco;
    const scenes = picker(c, SCENES.map(s => s[0]), i => { stage.style.background = SCENES[i][1]; if (deco) { deco.clear(); deco.showSet(SCENES[i][2]); } }, { label: 'scene' });
    stage.style.background = SCENES[0][1];
    deco = decorate(c, root, stage, SCENES[0][2], 'Space add · arrows move · + − size · [ ] sticker');
    deco.panel.prepend(scenes.row);
  }});

  /* ---------- 3. Pizza Chef ---------- */
  App.add({ who, id: 'pizza', title: 'Pizza Chef', icon: '🍕', blurb: 'Cook your own', start(root, c) {
    const SAUCE = ['#dc2626', '#fef3c7', '#65a30d'], TOPPINGS = ['🍅', '🍄', '🫑', '🌽', '🧀', '🫒', '🍍', '🥦'];
    const stage = c.el('div', 'stage'), oven = c.el('div', 'pizza'), cursor = c.el('span', 'cursor', '👇');
    stage.append(oven, cursor);
    let topping = 0, x = 50, y = 50, baking = false;
    const move = d => {
      const nx = x + (d === 'left' ? -8 : d === 'right' ? 8 : 0), ny = y + (d === 'up' ? -8 : d === 'down' ? 8 : 0);
      if (Math.hypot(nx - 50, ny - 50) <= 34) { x = nx; y = ny; }
      cursor.style.left = x + '%'; cursor.style.top = y + '%';
    };
    function drop(px = x, py = y) {
      if (baking || Math.hypot(px - 50, py - 50) > 38) return;
      const t = c.el('span', 'sticker', TOPPINGS[topping]); t.style.left = px + '%'; t.style.top = py + '%';
      stage.append(t); c.tone(500 + topping * 40, 0.08);
    }
    c.on(stage, 'pointerdown', e => { const r = stage.getBoundingClientRect(); drop((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); });
    const sauce = picker(c, SAUCE, i => { oven.style.background = SAUCE[i]; }, { swatch: true, label: 'sauce' });
    const tops = picker(c, TOPPINGS, i => { topping = i; }, { label: 'topping' });
    const bake = c.el('button', 'btn on', '🔥 Bake'), clear = c.el('button', 'btn', '🧽 New pizza');
    const fresh = () => { baking = false; oven.classList.remove('baked'); stage.querySelectorAll('.sticker').forEach(s => s.remove()); };
    bake.onclick = () => {
      if (baking) return;
      baking = true; oven.classList.add('baked'); c.say('Baking your pizza');
      c.wait(() => c.win('Yummy pizza!', 'Chef, it smells wonderful', fresh, '🍕'), 1800);
    };
    clear.onclick = fresh;
    const panel = c.el('div', 'card'), row = c.el('div', 'row'); row.append(bake, clear);
    panel.append(sauce.row, tops.row, row, arrows(c, ['left', 'up', 'down', 'right'], move), help(c, 'arrows aim · Space drop · 1–8 topping · Enter bake'));
    const wrap = c.el('div', 'split'); wrap.append(stage, panel); root.append(wrap);
    keys(c, { ArrowLeft: () => move('left'), ArrowRight: () => move('right'), ArrowUp: () => move('up'), ArrowDown: () => move('down'),
      ' ': () => drop(), Enter: () => bake.onclick(), ...digits(8, i => tops.set(i)) });
    sauce.set(0); move('none');
  }});

  /* ---------- 4. Ice Cream Shop ---------- */
  App.add({ who, id: 'icecream', title: 'Ice Cream Shop', icon: '🍦', blurb: 'Stack the scoops', start(root, c) {
    const FLAVOURS = ['#f9a8d4', '#78350f', '#fef3c7', '#86efac', '#fb923c', '#a78bfa'];
    const NAMES = ['strawberry', 'chocolate', 'vanilla', 'mint', 'mango', 'blueberry'];
    let order = [], stack = [], served = 0;
    const ask = c.el('div', 'prompt'), want = c.el('div', 'scoops small'), stage = c.el('div', 'stage'), tower = c.el('div', 'scoops');
    stage.append(tower);
    const blob = i => { const s = c.el('div', 'scoop'); s.style.background = FLAVOURS[i]; return s; };
    function paint() {
      tower.innerHTML = '';
      tower.append(c.el('div', 'cone'));
      stack.forEach(i => tower.append(blob(i)));
    }
    function newOrder(thanks) {
      order = Array.from({ length: 1 + c.rand(3) }, () => c.rand(FLAVOURS.length)); stack = []; paint();
      want.innerHTML = ''; order.forEach(i => want.append(blob(i)));
      want.dataset.order = order.join(',');
      ask.textContent = `Customer ${served + 1} of 5 wants:`;
      c.say([thanks, ...order.map((n, k) => (k ? 'then ' : 'I would like ') + NAMES[n]), 'please']);
    }
    const add = i => { if (stack.length < 4) { stack.push(i); paint(); c.tone(350 + stack.length * 90, 0.1); } };
    const undo = () => { stack.pop(); paint(); };
    function serve() {
      if (stack.join() !== order.join()) { c.bad(); c.say('Not quite. Look again'); stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); return; }
      served++; c.good();
      if (served >= 5) { c.say('Thank you!'); c.win('Shop closed!', 'Five happy customers', () => { served = 0; newOrder(); }, '🎉'); return; }
      newOrder('Thank you!');
    }
    const flavours = c.el('div', 'picker');
    FLAVOURS.forEach((f, i) => { const b = c.el('button', 'choice swatch'); b.style.background = f; b.setAttribute('aria-label', 'flavour ' + (i + 1)); b.onclick = () => add(i); flavours.append(b); });
    const row = c.el('div', 'row'), back = c.el('button', 'btn', '↩ Take off'), go = c.el('button', 'btn on', '🛎️ Serve');
    back.onclick = undo; go.onclick = serve; row.append(back, go);
    const panel = c.el('div', 'card'); panel.append(ask, want, flavours, row, help(c, '1–6 scoop · Backspace take off · Enter serve'));
    const wrap = c.el('div', 'split'); wrap.append(stage, panel); root.append(wrap);
    keys(c, { ...digits(6, add), Backspace: undo, Enter: serve });
    newOrder();
  }});

  /* ---------- 5. Flower Garden ---------- */
  App.add({ who, id: 'garden', title: 'Flower Garden', icon: '🌷', blurb: 'Plant and water', start(root, c) {
    const SEEDS = ['🌷', '🌻', '🌹', '🌼', '🍓', '🥕'];
    let plots, at = 0, seed = 0;
    const ask = c.el('div', 'prompt', 'Plant a seed, then water it twice'), board = c.el('div', 'grid garden');
    const seeds = picker(c, SEEDS, i => { seed = i; }, { label: 'seed' });
    const act = c.el('button', 'btn on', '🌱 Plant / 💧 Water');
    root.append(ask, seeds.row, board, act, help(c, 'arrows move · Space plant or water · 1–6 seed'));
    const draw = () => [...board.children].forEach((b, i) => {
      const p = plots[i];
      b.textContent = !p ? '' : p.age === 0 ? '🌱' : p.age === 1 ? '🌿' : SEEDS[p.seed];
      b.classList.toggle('at', i === at);
    });
    function tend(i = at) {
      at = i;
      const p = plots[i];
      if (!p) { plots[i] = { seed, age: 0 }; c.tone(300, 0.12); }
      else if (p.age < 2) { p.age++; c.tone(500 + p.age * 160, 0.18); }
      draw();
      if (plots.every(q => q && q.age === 2)) c.wait(() => c.win('Beautiful garden!', 'Everything has grown', begin, '🌷'), 700);
    }
    for (let i = 0; i < 9; i++) { const b = c.el('button', 'cell'); b.setAttribute('aria-label', 'plot ' + (i + 1)); b.onclick = () => tend(i); board.append(b); }
    const move = d => { at = (at + d + 9) % 9; draw(); };
    act.onclick = () => tend();
    keys(c, { ArrowLeft: () => move(-1), ArrowRight: () => move(1), ArrowUp: () => move(-3), ArrowDown: () => move(3), ' ': () => tend(), Enter: () => tend(), ...digits(6, i => seeds.set(i)) });
    function begin() { plots = Array(9).fill(null); at = 0; draw(); }
    begin();
  }});

  /* ---------- 6. Pet Care ---------- */
  App.add({ who, id: 'petcare', title: 'My Little Pet', icon: '🐾', blurb: 'Feed, wash, play', start(root, c) {
    const PETS = ['🐶', '🐱', '🐰', '🐼'];
    const NEEDS = [['🍎', 'hungry', 'Feed'], ['🛁', 'dirty', 'Wash'], ['⚽', 'bored', 'Play'], ['🛏️', 'sleepy', 'Sleep']];
    let need = 0, hearts = 0, busy = false;
    const stars = c.el('div', 'status'), stage = c.el('div', 'stage'), pet = c.el('div', 'bigpet'), bubble = c.el('div', 'bubble'), ask = c.el('div', 'prompt');
    stage.append(bubble, pet);
    const pets = picker(c, PETS, i => { pet.textContent = PETS[i]; }, { label: 'pet' });
    function next() {
      let n; do { n = c.rand(4); } while (n === need);
      need = n; busy = false; bubble.textContent = NEEDS[n][0]; ask.textContent = `Your pet is ${NEEDS[n][1]}`; ask.dataset.need = n;
      stars.textContent = '❤️'.repeat(hearts) + '🤍'.repeat(6 - hearts);
      c.say(`I am ${NEEDS[n][1]}`);
    }
    function care(i) {
      if (busy) return;
      if (i !== need) { c.bad(); c.say('No thank you'); return; }
      busy = true; hearts++; c.good(); bubble.textContent = '💕'; stars.textContent = '❤️'.repeat(hearts) + '🤍'.repeat(6 - hearts);
      pet.classList.remove('hop'); void pet.offsetWidth; pet.classList.add('hop');
      c.wait(() => { if (hearts >= 6) c.win('Happy pet!', 'You looked after it so well', () => { hearts = 0; next(); }, '🥰'); else next(); }, 900);
    }
    const row = c.el('div', 'row');
    NEEDS.forEach(([icon, , label], i) => { const b = c.el('button', 'btn big', icon); b.setAttribute('aria-label', label); b.onclick = () => care(i); row.append(b); });
    const panel = c.el('div', 'card'); panel.append(pets.row, stars, ask, row, help(c, '1 feed · 2 wash · 3 play · 4 sleep · ← → pet'));
    const wrap = c.el('div', 'split'); wrap.append(stage, panel); root.append(wrap);
    keys(c, { ...digits(4, care), ArrowLeft: () => pets.step(-1), ArrowRight: () => pets.step(1) });
    pet.textContent = PETS[0]; next();
  }});

  /* ---------- shared: things falling or floating that the player steers into ---------- */
  function catcher(root, c, cfg) {
    const GOAL = 12;
    let x = 50, y = cfg.y, items = [], score = 0, frame = 0, running = true, hero = cfg.heroes[0];
    const status = c.el('div', 'status'), field = c.el('div', 'field'), me = c.el('span', 'sprite hero');
    field.style.background = cfg.sky; field.append(me);
    const heroes = picker(c, cfg.heroes, i => { hero = cfg.heroes[i]; me.textContent = hero; }, { label: 'player' });
    const place = (el, px, py) => { el.style.left = px + '%'; el.style.top = py + '%'; };
    const move = d => {
      if (d === 'left') x -= 6; if (d === 'right') x += 6;
      if (cfg.free && d === 'up') y -= 6; if (cfg.free && d === 'down') y += 6;
      x = clamp(x, 6, 94); y = clamp(y, 8, 90); place(me, x, y);
    };
    function spawn() {
      const good = !cfg.bad || Math.random() < 0.75;
      const el = c.el('span', 'sprite ' + (good ? 'good' : 'bad'), good ? c.pick(cfg.goods) : c.pick(cfg.bad));
      const item = cfg.sideways ? { el, good, x: 106, y: 10 + c.rand(78), vx: -0.8, vy: 0 } : { el, good, x: 8 + c.rand(85), y: -8, vx: 0, vy: 0.9 };
      place(el, item.x, item.y); field.append(el); items.push(item);
    }
    const show = () => { status.textContent = `${cfg.goods[0]} ${score} / ${GOAL}`; };
    function tick() {
      if (!running) return;
      if (frame++ % 28 === 0) spawn();
      items = items.filter(it => {
        it.x += it.vx; it.y += it.vy; place(it.el, it.x, it.y);
        if (Math.abs(it.x - x) < 8 && Math.abs(it.y - y) < 8) {
          it.el.remove();
          if (it.good) { score++; c.tone(500 + score * 40, 0.1); } else { score = Math.max(0, score - 1); c.bad(); }
          show();
          if (score >= GOAL) { running = false; c.win(cfg.cheer, `You got ${GOAL}!`, begin); }
          return false;
        }
        if (it.x < -8 || it.y > 108) { it.el.remove(); return false; }
        return true;
      });
    }
    function begin() { items.forEach(i => i.el.remove()); items = []; score = 0; frame = 0; x = cfg.sideways ? 18 : 50; y = cfg.y; running = true; place(me, x, y); show(); }
    c.on(field, 'pointerdown', aim); c.on(field, 'pointermove', e => { if (e.buttons || e.pointerType === 'touch') aim(e); });
    function aim(e) {
      const r = field.getBoundingClientRect();
      x = clamp((e.clientX - r.left) / r.width * 100, 6, 94);
      if (cfg.free) y = clamp((e.clientY - r.top) / r.height * 100, 8, 90);
      place(me, x, y);
    }
    const dirs = cfg.free ? ['left', 'up', 'down', 'right'] : ['left', 'right'];
    root.append(heroes.row, status, field, arrows(c, dirs, move), help(c, (cfg.free ? 'arrow keys' : '← → keys') + ' to steer · 1–' + cfg.heroes.length + ' choose player'));
    const map = { ArrowLeft: () => move('left'), ArrowRight: () => move('right'), ...digits(cfg.heroes.length, i => heroes.set(i)) };
    if (cfg.free) Object.assign(map, { ArrowUp: () => move('up'), ArrowDown: () => move('down') });
    keys(c, map);
    c.every(tick, 33);
    me.textContent = hero; begin();
  }

  App.add({ who, id: 'catcher', title: 'Fruit Basket', icon: '🧺', blurb: 'Catch the fruit', start(root, c) {
    catcher(root, c, { heroes: ['🧺', '🛒', '🐻'], goods: ['🍎', '🍌', '🍓', '🍊', '🍇'], y: 88, sky: 'linear-gradient(#bae6fd, #ecfccb)', cheer: 'Full basket!' });
  }});
  App.add({ who, id: 'fairy', title: 'Fairy Flight', icon: '🧚', blurb: 'Collect the stars', start(root, c) {
    catcher(root, c, { heroes: ['🧚', '🦄', '🦋'], goods: ['⭐', '🌟', '💎'], free: true, sideways: true, y: 50, sky: 'linear-gradient(#312e81, #a855f7 60%, #f9a8d4)', cheer: 'Magic!' });
  }});
  App.add({ who, id: 'drive', title: 'Rainbow Road', icon: '🚗', blurb: 'Drive and collect', start(root, c) {
    catcher(root, c, { heroes: ['🚗', '🚕', '🚓', '🚜'], goods: ['🎁', '🍭', '🎈'], bad: ['🪨', '🚧'], y: 86, sky: 'linear-gradient(90deg, #86efac 0 8%, #64748b 8% 92%, #86efac 92%)', cheer: 'What a drive!' });
  }});

  /* ---------- 10. Dance Party ---------- */
  App.add({ who, id: 'dance', title: 'Dance Party', icon: '💃', blurb: 'Copy the arrows', start(root, c) {
    const MOVES = { left: ['⬅️', 330], up: ['⬆️', 440], down: ['⬇️', 262], right: ['➡️', 523] };
    const DANCERS = ['💃', '🕺', '🐧', '🦖'];
    let steps = [], at = 0, round = 1, busy = false;
    const status = c.el('div', 'status'), stage = c.el('div', 'stage dancefloor'), dancer = c.el('div', 'bigpet'), line = c.el('div', 'word');
    stage.append(dancer);
    const dancers = picker(c, DANCERS, i => { dancer.textContent = DANCERS[i]; }, { label: 'dancer' });
    const paint = () => { line.innerHTML = ''; steps.forEach((s, i) => line.append(c.el('span', i < at ? 'done' : '', MOVES[s][0]))); };
    function next() {
      steps = Array.from({ length: Math.min(2 + Math.floor(round / 2), 5) }, () => c.pick(Object.keys(MOVES)));
      at = 0; busy = false; line.dataset.steps = steps.join(','); status.textContent = `Dance ${round} of 5`; paint();
    }
    function press(d) {
      if (busy) return;
      c.tone(MOVES[d][1], 0.2);
      dancer.className = 'bigpet'; void dancer.offsetWidth; dancer.className = 'bigpet go-' + d;
      if (d !== steps[at]) { at = 0; paint(); return; }
      at++; paint();
      if (at < steps.length) return;
      busy = true; c.good();
      c.wait(() => { if (round >= 5) c.win('Super dancer!', 'What great moves', () => { round = 1; next(); }, '🪩'); else { round++; next(); } }, 700);
    }
    const wrap = c.el('div', 'split'), panel = c.el('div', 'card');
    panel.append(dancers.row, status, line, arrows(c, ['left', 'up', 'down', 'right'], press, false), help(c, 'press the arrow keys in order · 1–4 dancer'));
    wrap.append(stage, panel); root.append(wrap);
    keys(c, { ArrowLeft: () => press('left'), ArrowRight: () => press('right'), ArrowUp: () => press('up'), ArrowDown: () => press('down'), ...digits(4, i => dancers.set(i)) });
    dancer.textContent = DANCERS[0]; next();
  }});
})();
