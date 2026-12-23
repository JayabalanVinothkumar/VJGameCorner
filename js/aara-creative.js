/* Creative and action games for Aaradhana. Every game works by touch and by keyboard, and has levels. */
(() => {
  const who = 'aara', { picker, arrows, keys, digits, help, clamp, shake } = App;
  const near = (i, last, a, b) => a + (b - a) * i / (last - 1);

  /* ---------- Dress Up: copy the picture ---------- */
  const SKIN = ['#f9d3b4', '#e8b48c', '#c68a5e', '#8d5a3b'], HAIR = ['#3b2314', '#111111', '#a8581f', '#f2c14e', '#d946ef', '#38bdf8'], CLOTH = ['#ec4899', '#8b5cf6', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444'];
  const SCENES = ['#fce7f3', '#bae6fd', '#bbf7d0', '#312e81', '#fde68a'], HATS = ['', '👑', '🎀', '🎩', '🌸', '🧢', '🎓', '👒'], HOLD = ['', '🎈', '🪄', '🌻', '🧸', '☂️', '🍭', '🦋'], GLASS = ['', '👓', '🕶️', '🥽'];
  const PARTS = [['👚', 'style', ['👗', '👕', '🥼', '🩰', '👖', '🥻']], ['🎨', 'colour', CLOTH, 1], ['👒', 'hat', HATS], ['🎈', 'hold', HOLD], ['💇', 'cut', ['👧', '👩', '🧒', '👱‍♀️']], ['🖍️', 'hair', HAIR, 1], ['👓', 'glass', GLASS], ['🖼️', 'scene', SCENES, 1], ['🧍', 'skin', SKIN, 1]];
  function figure(l) {
    const col = CLOTH[l.colour], skin = SKIN[l.skin], hair = HAIR[l.hair], g = l.id || 'a';
    const legs = `<path d="M84 214v36M116 214v36" stroke="${skin}" stroke-width="13" stroke-linecap="round"/><path d="M74 254q2-10 12-9l4 9zM126 254q-2-10-12-9l-4 9z" fill="#334155"/>`;
    const body = [
      `<path d="M80 130h40l36 92q-56 20-112 0z" fill="url(#c${g})"/><path d="M44 222q56 20 112 0l-4-11q-52 18-104 0z" fill="#fff" opacity=".55"/><path d="M80 158q20 8 40 0v7q-20 8-40 0z" fill="#fff" opacity=".7"/>`,
      `<rect x="72" y="130" width="56" height="60" rx="14" fill="url(#c${g})"/><path d="M100 146l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill="#fff"/><path d="M75 186h50l3 40h-22l-6-24-6 24H72z" fill="#1e40af"/>`,
      `<path d="M75 130h50l18 102H57z" fill="url(#c${g})"/><path d="M100 132v98" stroke="#fff" stroke-width="4"/><circle cx="108" cy="156" r="3.5" fill="#fff"/><circle cx="108" cy="180" r="3.5" fill="#fff"/><path d="M86 130l14 18 14-18z" fill="#fff"/>`,
      `<rect x="78" y="130" width="44" height="44" rx="12" fill="url(#c${g})"/><path d="M78 168q-50 10-46 34 12-8 18 2 8-10 17 1 8-10 17 1 8-10 16 0 8-10 16 0 9-11 17-1 9-11 17-1 6-10 18-2 4-24-46-34z" fill="${col}" opacity=".75"/>`,
      `<rect x="74" y="130" width="52" height="40" rx="12" fill="#fff"/><path d="M80 150h40v36l6 44h-22l-4-30-4 30H74l6-44z" fill="url(#c${g})"/><path d="M84 130v24M116 130v24" stroke="${col}" stroke-width="7"/><rect x="90" y="158" width="20" height="14" rx="4" fill="#fff" opacity=".5"/>`,
      `<path d="M78 130h44v30H78z" fill="#fbbf24"/><path d="M78 158h44l30 78q-52 14-104 0z" fill="url(#c${g})"/><path d="M48 236q52 14 104 0l-5-13q-47 13-94 0z" fill="#fbbf24"/><path d="M118 130L72 232" stroke="#fbbf24" stroke-width="13"/><path d="M118 130L72 232" stroke="${col}" stroke-width="6"/>`][l.style];
    const back = [`<path d="M58 78q-10 78 12 84h60q22-6 12-84z" fill="${hair}"/>`, `<circle cx="58" cy="58" r="19" fill="${hair}"/><circle cx="142" cy="58" r="19" fill="${hair}"/>`, `<path d="M58 80q-4 34 8 42h68q12-8 8-42z" fill="${hair}"/>`, `<path d="M134 62q44 4 34 74-10 12-16-2 2-40-22-46z" fill="${hair}"/><circle cx="140" cy="66" r="6" fill="${col}"/>`][l.cut];
    const eyes = l.glass === 1 ? '<g fill="none" stroke="#1f2937" stroke-width="3"><circle cx="86" cy="94" r="12"/><circle cx="114" cy="94" r="12"/><path d="M98 94h4"/></g>' : l.glass === 2 ? '<path d="M72 86h56v6q-2 16-14 16t-13-14h-2q-1 14-13 14T72 92z" fill="#111827"/>' : l.glass === 3 ? '<rect x="70" y="84" width="60" height="22" rx="11" fill="#38bdf8" opacity=".75" stroke="#0369a1" stroke-width="4"/>' : '';
    return `<svg viewBox="0 0 200 270" role="img" aria-label="character"><defs><linearGradient id="c${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${col}"/><stop offset="1" stop-color="color-mix(in srgb, ${col} 72%, #000)"/></linearGradient></defs>
      <ellipse cx="100" cy="258" rx="62" ry="8" fill="rgba(0,0,0,.14)"/>${back}${legs}<path d="M80 142L50 182M120 142L150 182" stroke="${skin}" stroke-width="12" stroke-linecap="round"/>${body}
      <circle cx="100" cy="88" r="40" fill="${skin}"/><path d="M59 90q-2-50 41-50t41 50q-18-4-30-24-18 24-52 24z" fill="${hair}"/>
      <circle cx="86" cy="95" r="5" fill="#1f2937"/><circle cx="114" cy="95" r="5" fill="#1f2937"/><circle cx="88" cy="93" r="1.6" fill="#fff"/><circle cx="116" cy="93" r="1.6" fill="#fff"/><circle cx="76" cy="106" r="6" fill="#fb7185" opacity=".45"/><circle cx="124" cy="106" r="6" fill="#fb7185" opacity=".45"/>
      <path d="M88 109q12 12 24 0" fill="none" stroke="#7f1d1d" stroke-width="3" stroke-linecap="round"/>${eyes}<text x="100" y="48" font-size="42" text-anchor="middle">${HATS[l.hat]}</text><text x="160" y="192" font-size="38" text-anchor="middle">${HOLD[l.hold]}</text></svg>`;
  }
  const DRESS = [2, 2, 3, 3, 4, 4, 5, 6, 3, 4, 5, 6, 7, 8];
  App.add({ who, id: 'dressup', title: 'Dress Up', icon: '👗', blurb: 'Copy the look', levels: DRESS.length, goal: i => i < 8 ? `copy ${DRESS[i]} things` : `remember ${DRESS[i]} things`, start(root, c) {
    const need = PARTS.slice(0, DRESS[c.level]), secret = c.level >= 8, random = () => Object.fromEntries(PARTS.map(([, k, items]) => [k, c.rand(items.length)])), goal = { ...random(), id: 'g' }, look = { ...goal, id: 'm' };
    need.forEach(([, k, items]) => { do { look[k] = c.rand(items.length); } while (look[k] === goal[k]); });
    let free = false, tries = 0, peeks = 0, done = false, tab = 0, current;
    const stage = c.el('div', 'stage'), panel = c.el('div', 'card'), want = c.el('div', 'wanted'), tabsBox = c.el('div'), options = c.el('div'), row = c.el('div', 'row'), peek = c.el('button', 'btn', '👀 Look again'), play = c.el('button', 'btn', '✨ Free play');
    want.style.background = SCENES[goal.scene];
    const reveal = on => { want.innerHTML = on ? figure(goal) : '<span>❓</span>'; };
    function draw() {
      stage.style.background = SCENES[look.scene]; stage.innerHTML = figure(look);
      if (free || done || !need.every(([, k]) => look[k] === goal[k])) return;
      done = true; reveal(true); c.good(); c.say('Beautiful!'); c.wait(() => c.passed(peeks ? Math.max(1, 3 - peeks) : tries <= need.length * 4 ? 3 : 2, 'What a look!', 'Just like the picture'), 1100);
    }
    function tabs() {
      const list = free ? PARTS : need;
      const t = picker(c, list.map(p => p[0]), i => {
        tab = i; const [, k, items, swatch] = list[i];
        current = picker(c, items.map(x => x || '🚫'), v => { if (done) return; look[k] = v; tries++; draw(); }, { swatch, label: k, start: look[k] }); options.innerHTML = ''; options.append(current.row);
      }, { label: 'part' });
      tabsBox.innerHTML = ''; tabsBox.append(t.row); t.set(0); tabs.now = t;
    }
    const hide = () => c.wait(() => { if (!done && !free) reveal(false); }, 3500 + need.length * 500);
    peek.onclick = () => { peeks++; reveal(true); hide(); };
    play.onclick = () => { free = !free; play.classList.toggle('on', free); want.hidden = free; peek.hidden = free || !secret; tabs(); draw(); };
    peek.hidden = !secret; row.append(peek, play); panel.append(want, tabsBox, options, row);
    const wrap = c.el('div', 'split'); wrap.append(stage, panel); root.append(wrap);
    root.dataset.goal = JSON.stringify(need.map(([, k]) => goal[k]));
    keys(c, { ArrowUp: () => tabs.now.step(-1), ArrowDown: () => tabs.now.step(1), ArrowLeft: () => current.step(-1), ArrowRight: () => current.step(1) });
    tabs(); draw(); reveal(true); if (secret) hide(); c.say('Make it look like the picture');
  }});

  /* ---------- shared: place things on a scene (Sticker World, Puppy Studio) ---------- */
  function decorate(c, root, stage, sets, helpText, changed = () => {}) {
    let sticker = sets[0], chosen = null;
    const panel = c.el('div', 'card'), holder = c.el('div');
    const select = el => { if (chosen) chosen.classList.remove('sel'); chosen = el; if (el) el.classList.add('sel'); };
    const put = (el, x, y) => { el.dataset.x = x; el.dataset.y = y; el.style.left = x + '%'; el.style.top = y + '%'; };
    function add(x, y) { const el = c.el('span', 'sticker', sticker); el.dataset.size = 1; put(el, x, y); stage.append(el); select(el); c.tone(660, 0.09); changed(); }
    let pickOne;
    function showSet(list) { pickOne = picker(c, list, i => { sticker = list[i]; }, { label: 'sticker' }); holder.innerHTML = ''; holder.append(pickOne.row); sticker = list[0]; }
    let drag = null;
    const at = e => { const r = stage.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width * 100, 3, 97), clamp((e.clientY - r.top) / r.height * 100, 3, 97)]; };
    c.on(stage, 'pointerdown', e => { e.preventDefault(); if (e.target.classList.contains('sticker')) { drag = e.target; select(drag); return; } add(...at(e)); });
    c.on(window, 'pointermove', e => { if (drag) put(drag, ...at(e)); });
    c.on(window, 'pointerup', () => { drag = null; }); c.on(window, 'pointercancel', () => { drag = null; });
    const nudge = (dx, dy) => { if (chosen) put(chosen, clamp(+chosen.dataset.x + dx, 3, 97), clamp(+chosen.dataset.y + dy, 3, 97)); };
    const grow = f => { if (!chosen) return; const s = clamp(+chosen.dataset.size * f, 0.5, 3); chosen.dataset.size = s; chosen.style.setProperty('--size', s); };
    const remove = () => { if (chosen) { chosen.remove(); chosen = null; c.tone(220, 0.1); changed(); } };
    const tools = c.el('div', 'row');
    [['🔍 Bigger', () => grow(1.25)], ['🔎 Smaller', () => grow(0.8)], ['🗑️ Remove', remove]].forEach(([label, fn]) => { const b = c.el('button', 'btn', label); b.onclick = fn; tools.append(b); });
    panel.append(holder, tools, help(c, helpText));
    keys(c, { ArrowLeft: () => nudge(-3, 0), ArrowRight: () => nudge(3, 0), ArrowUp: () => nudge(0, -3), ArrowDown: () => nudge(0, 3), ' ': () => add(20 + c.rand(60), 20 + c.rand(60)), '+': () => grow(1.25), '=': () => grow(1.25), '-': () => grow(0.8),
      Delete: remove, Backspace: remove, '[': () => pickOne.step(-1), ']': () => pickOne.step(1) });
    const wrap = c.el('div', 'split'); wrap.append(stage, panel); root.append(wrap); showSet(sets);
    return { panel, showSet, clear() { stage.querySelectorAll('.sticker').forEach(s => s.remove()); chosen = null; } };
  }
  App.decorate = decorate;

  /* ---------- Sticker World: build the scene that is asked for, then add whatever you like ---------- */
  const WORLDS = [['at the beach', 'linear-gradient(#7dd3fc 55%, #38bdf8 55% 70%, #fde68a 70%)', '🌞 ⛱️ 🦀 🐚 ⛵ 🐬 🏰 🍦'], ['in space', 'radial-gradient(circle at 30% 30%, #4338ca, #0f0a2e 75%)', '🚀 🛸 🪐 🌟 🌙 👩‍🚀 👽 ☄️'],
    ['on the farm', 'linear-gradient(#bae6fd 50%, #86efac 50%)', '🐮 🐷 🐔 🐑 🚜 🌳 🌻 🏡'], ['under the sea', 'linear-gradient(#67e8f9, #1d4ed8)', '🧜‍♀️ 🐠 🐙 🐢 🐳 ⭐ 🪸 🫧'],
    ['in the jungle', 'linear-gradient(#a7f3d0 40%, #15803d 40%)', '🦁 🐘 🦒 🐒 🦜 🌴 🐍 🦋'], ['in the city', 'linear-gradient(#e0f2fe 62%, #64748b 62%)', '🏢 🚌 🚗 🚦 🚲 🌳 🚓 ☁️'], ['in the snow', 'linear-gradient(#dbeafe 55%, #f8fafc 55%)', '⛄ 🎄 🐧 🛷 ❄️ 🏔️ 🦌 🎁']];
  App.add({ who, id: 'stickers', title: 'Sticker World', icon: '🌈', blurb: 'Build the scene', levels: 14, goal: i => `a picture ${WORLDS[i % 7][0]}`, start(root, c) {
    const [, sky, set] = WORLDS[c.level % 7], list = set.split(' '), kinds = Math.min(5, 2 + (c.level >> 2)), wants = c.shuffle(list).slice(0, kinds).map(s => [s, 1 + c.rand(Math.min(6, 2 + (c.level >> 1)))]);
    const stage = c.el('div', 'stage wide'), chips = c.el('div', 'row wants'), ready = c.el('button', 'btn on', '✔ Ready'); stage.style.background = sky;
    const count = s => [...stage.querySelectorAll('.sticker')].filter(x => x.textContent === s).length;
    function check() { chips.innerHTML = ''; let ok = true; wants.forEach(([s, n]) => { const have = count(s), b = c.el('span', 'want' + (have === n ? ' ok' : have > n ? ' over' : ''), `${s} ${Math.min(have, 99)}/${n}`); ok = ok && have === n; chips.append(b); }); ready.disabled = !ok; }
    const deco = decorate(c, root, stage, list, 'Space add · arrows move · + − size · [ ] sticker', check);
    deco.panel.prepend(chips); deco.panel.append(ready); check(); chips.dataset.wants = JSON.stringify(wants);
    ready.onclick = () => { c.say('Beautiful!'); c.passed(3, 'What a picture!', 'You counted everything right'); };
    c.say('Put these stickers in the picture');
  }});

  /* ---------- Pizza Chef: cook what the customer orders ---------- */
  App.add({ who, id: 'pizza', title: 'Pizza Chef', icon: '🍕', blurb: 'Cook the orders', levels: 15, goal: i => i < 4 ? 'count the toppings' : i < 9 ? 'take it out in time' : 'big orders', start(root, c) {
    const SAUCE = ['#dc2626', '#fef3c7', '#65a30d'], TOPS = ['🍅', '🍄', '🫑', '🌽', '🧀', '🫒', '🍍', '🥦'], GUESTS = ['👧', '👴', '🧑‍🚀', '👸', '🤖', '🧙', '🐻', '🦸'];
    const kinds = Math.min(4, 1 + (c.level >> 2)), most = Math.min(6, 2 + (c.level >> 1)), timed = c.level >= 4, zone = near(c.level, 15, 34, 14), CUSTOMERS = 3;
    let served = 0, wrong = 0, topping = 0, sauce = -1, order, state = 'make', heat = 0;
    const stage = c.el('div', 'stage'), pie = c.el('div', 'pizza'), ask = c.el('div', 'ticket'), stars = c.el('div', 'status'), meter = c.el('div', 'oven'), green = c.el('i'), needle = c.el('b'); meter.append(green, needle); stage.append(pie, meter);
    const mine = () => [...stage.querySelectorAll('.sticker')], tally = t => mine().filter(s => s.textContent === t).length;
    function drop(e) {
      if (state !== 'make') return;
      if (e.target.classList.contains('sticker')) { e.target.remove(); c.tone(240, .08); return; }
      const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100; if (Math.hypot(x - 50, y - 50) > 37) return;
      put(x, y);
    }
    function put(x, y) { if (mine().length > 30) return; const t = c.el('span', 'sticker', TOPS[topping]); t.style.left = x + '%'; t.style.top = y + '%'; stage.append(t); c.tone(500 + topping * 40, .08); }
    c.on(stage, 'pointerdown', drop);
    const sauces = c.el('div', 'picker'); SAUCE.forEach((s, i) => { const b = c.el('button', 'choice swatch'); b.type = 'button'; b.style.background = s; b.setAttribute('aria-label', 'sauce ' + (i + 1)); b.onclick = () => { if (state !== 'make') return; sauce = i; pie.style.background = s; [...sauces.children].forEach((x, k) => x.classList.toggle('on', k === i)); c.tone(440, .07); }; sauces.append(b); });
    const tops = picker(c, TOPS, i => { topping = i; }, { label: 'topping' }), bake = c.el('button', 'btn on', '🔥 Bake'), clear = c.el('button', 'btn', '🧽 Clear'), row = c.el('div', 'row'); row.append(bake, clear);
    function next() {
      state = 'make'; sauce = -1; heat = 0; pie.className = 'pizza'; pie.style.background = '#fde9c8'; meter.classList.remove('on'); mine().forEach(s => s.remove()); [...sauces.children].forEach(x => x.classList.remove('on')); bake.textContent = '🔥 Bake';
      order = { sauce: c.rand(3), list: c.shuffle(TOPS).slice(0, kinds).map(t => [t, 1 + c.rand(most)]) };
      stars.textContent = '😋'.repeat(served) + '⚪'.repeat(CUSTOMERS - served);
      ask.innerHTML = `<span class="guest">${c.pick(GUESTS)}</span><i style="background:${SAUCE[order.sauce]}"></i>` + order.list.map(([t, n]) => `<b>${n} ${t}</b>`).join(''); ask.dataset.order = JSON.stringify(order);
      const g = 45 + c.rand(35); green.style.left = g + '%'; green.style.width = zone + '%'; meter.dataset.zone = `${g},${g + zone}`; c.say('One pizza, please');
    }
    function done(ok, line) { state = 'out'; if (!ok) { wrong++; c.bad(); c.say(line); c.wait(next, 1500); return; } served++; c.good(); c.say('Yummy pizza!'); pie.classList.add('baked'); stars.textContent = '😋'.repeat(served) + '⚪'.repeat(CUSTOMERS - served);
      c.wait(() => served >= CUSTOMERS ? c.passed(c.starsFor(wrong), 'Yummy pizza!', 'Three happy guests') : next(), 1300); }
    bake.onclick = () => {
      if (state === 'oven') { const [a, b] = meter.dataset.zone.split(',').map(Number); return done(heat >= a - 2 && heat <= b + 2, heat < a ? 'Not ready yet' : 'Oh no, it is burnt'); }
      if (state !== 'make') return;
      const right = sauce === order.sauce && mine().length === order.list.reduce((n, x) => n + x[1], 0) && order.list.every(([t, n]) => tally(t) === n);
      if (!right) { wrong++; c.bad(); c.say('Not quite. Look again'); shake(stage); return; }
      state = 'oven'; meter.classList.add('on'); bake.textContent = '🧤 Take out'; c.say('Baking your pizza'); if (!timed) c.wait(() => done(true), 1700);
    };
    clear.onclick = () => { if (state === 'make') mine().forEach(s => s.remove()); };
    c.every(() => { if (state !== 'oven') return; heat += near(c.level, 15, .7, 1.5); needle.style.left = Math.min(100, heat) + '%'; meter.dataset.heat = heat; if (timed && heat >= 100) done(false, 'Oh no, it is burnt'); }, 33);
    const panel = c.el('div', 'card'); panel.append(stars, ask, sauces, tops.row, row); const wrap = c.el('div', 'split'); wrap.append(stage, panel); root.append(wrap);
    keys(c, { ' ': () => { const a = c.rand(628) / 100, r = c.rand(28); if (state === 'make') put(50 + r * Math.cos(a), 50 + r * Math.sin(a)); }, Enter: () => bake.onclick(), ...digits(8, i => tops.set(i)) });
    next();
  }});

  /* ---------- Ice Cream Shop: taller orders, later from memory ---------- */
  App.add({ who, id: 'icecream', title: 'Ice Cream Shop', icon: '🍦', blurb: 'Stack the scoops', levels: 15, goal: i => i < 8 ? `up to ${[1, 2, 2, 3, 3, 4, 4, 5][i]} scoops` : 'remember the order!', start(root, c) {
    const FL = ['#f9a8d4', '#78350f', '#fef3c7', '#86efac', '#fb923c', '#a78bfa', '#fde047', '#7dd3fc'], NAMES = ['strawberry', 'chocolate', 'vanilla', 'mint', 'mango', 'blueberry', 'lemon', 'bubblegum'];
    const tall = [1, 2, 2, 3, 3, 4, 4, 5, 2, 3, 3, 4, 4, 5, 6][c.level], kinds = Math.min(8, 3 + (c.level >> 1)), secret = c.level >= 8, GOAL = 4;
    let order = [], stack = [], served = 0, wrong = 0;
    const ask = c.el('div', 'prompt'), want = c.el('div', 'scoops small'), stage = c.el('div', 'stage'), tower = c.el('div', 'scoops'), peek = c.el('button', 'btn', '👀 Look again'); stage.append(tower); peek.hidden = !secret; tower.style.setProperty('--s', tall > 4 ? .72 : 1); want.style.setProperty('--s', tall > 3 ? .7 : 1);
    const blob = i => { const s = c.el('div', 'scoop'); s.style.background = FL[i]; return s; };
    const paint = () => { tower.innerHTML = ''; tower.append(c.el('div', 'cone')); stack.forEach(i => tower.append(blob(i))); };
    const show = on => { want.innerHTML = ''; if (on) order.forEach(i => want.append(blob(i))); else want.append(c.el('div', 'mystery', '❓')); };
    let hiding = 0; const hide = () => { clearTimeout(hiding); hiding = c.wait(() => show(false), 2200 + tall * 700); };
    function newOrder(thanks) {
      order = Array.from({ length: Math.max(1, tall - (served < 2 && tall > 1 ? 1 : 0)) }, () => c.rand(kinds)); stack = []; paint(); show(true); want.dataset.order = order.join(',');
      ask.textContent = `${['👧', '👦', '👵', '🧔', '👸', '🐻'][c.rand(6)]} ${'🍦'.repeat(served)}${'·'.repeat(GOAL - served)}`; c.say([thanks, ...order.map((n, k) => (k ? 'then ' : 'I would like ') + NAMES[n]), 'please']); if (secret) hide();
    }
    const add = i => { if (i < kinds && stack.length < tall + 1) { stack.push(i); paint(); c.tone(350 + stack.length * 90, .1); } }, undo = () => { stack.pop(); paint(); };
    function serve() {
      if (served >= GOAL) return;
      if (stack.join() !== order.join()) { wrong++; c.bad(); c.say('Not quite. Look again'); shake(stage); return; }
      served++; c.good(); if (served >= GOAL) { c.say('Thank you!'); return c.wait(() => c.passed(c.starsFor(wrong), 'Shop closed!', 'Everybody is happy'), 500); } newOrder('Thank you!');
    }
    const flavours = c.el('div', 'picker'); FL.slice(0, kinds).forEach((f, i) => { const b = c.el('button', 'choice swatch'); b.type = 'button'; b.style.background = f; b.setAttribute('aria-label', NAMES[i]); b.onclick = () => add(i); flavours.append(b); });
    const row = c.el('div', 'row'), back = c.el('button', 'btn', '↩ Take off'), go = c.el('button', 'btn on', '🛎️ Serve'); back.onclick = undo; go.onclick = serve; peek.onclick = () => { wrong++; show(true); hide(); }; row.append(back, peek, go);
    const panel = c.el('div', 'card'); panel.append(ask, want, flavours, row, help(c, '1–8 scoop · Backspace take off · Enter serve')); const wrap = c.el('div', 'split'); wrap.append(stage, panel); root.append(wrap);
    keys(c, { ...digits(kinds, add), Backspace: undo, Enter: serve }); newOrder();
  }});

  /* ---------- Flower Garden: plant the plan, later its mirror image ---------- */
  App.add({ who, id: 'garden', title: 'Flower Garden', icon: '🌷', blurb: 'Plant the plan', levels: 14, goal: i => i < 9 ? 'plant it like the plan' : 'make both sides the same', start(root, c) {
    const SEEDS = ['🌷', '🌻', '🌹', '🌼', '🍓', '🥕'], mirror = c.level >= 9, N = mirror ? [4, 4, 5, 5, 6][c.level - 9] : [3, 3, 3, 3, 4, 4, 4, 5, 5][c.level], kinds = Math.min(6, 2 + (c.level >> 1) - (mirror ? 2 : 0)), gaps = c.level < 2;
    const plan = Array.from({ length: N * N }, () => gaps && Math.random() < .45 ? -1 : c.rand(kinds)); if (mirror) plan.forEach((_, i) => { const r = Math.floor(i / N), x = i % N; if (x >= Math.ceil(N / 2)) plan[i] = plan[r * N + N - 1 - x]; });
    const given = i => mirror && i % N < Math.ceil(N / 2), plots = plan.map((s, i) => given(i) ? s : -1);
    let seed = 0, wrong = 0, busy = false;
    const board = c.el('div', 'grid garden'), pic = c.el('div', 'grid garden plan'), seeds = picker(c, SEEDS.slice(0, kinds), i => { seed = i; }, { label: 'seed' }), water = c.el('button', 'btn on', '💧 Water'), panel = c.el('div', 'card'), wrap = c.el('div', 'split');
    [board, pic].forEach(g => g.style.setProperty('--n', N)); if (!mirror) plan.forEach(s => pic.append(c.el('div', 'cell', SEEDS[s] || '')));
    const cells = plots.map((_, i) => { const b = c.el('button', 'cell' + (given(i) ? ' given' : '')); b.type = 'button'; b.setAttribute('aria-label', 'plot ' + (i + 1)); b.onclick = () => { if (busy || given(i)) return; plots[i] = plots[i] === seed ? -1 : seed; c.tone(plots[i] < 0 ? 240 : 320 + seed * 50, .1); draw(); }; board.append(b); return b; });
    function draw(stage = 0) { cells.forEach((b, i) => { b.textContent = plots[i] < 0 ? '' : stage === 1 ? '🌿' : SEEDS[plots[i]]; b.classList.toggle('young', !stage && !given(i)); }); }
    water.onclick = () => {
      if (busy) return; const bad = cells.filter((_, i) => plots[i] !== plan[i]);
      if (bad.length) { wrong++; c.bad(); c.say('Not quite. Look again'); bad.slice(0, 3).forEach(shake); return; }
      busy = true; c.say('It is raining'); board.classList.add('rain'); c.wait(() => draw(1), 700); c.wait(() => { board.classList.remove('rain'); draw(2); cells.forEach(b => b.classList.add('hop')); c.good(); }, 1500);
      c.wait(() => c.passed(c.starsFor(wrong), 'Beautiful garden!', 'Everything has grown'), 2500);
    };
    board.dataset.plan = plan.join(); wrap.append(board, panel); panel.append(c.el('div', 'prompt', mirror ? '🪞 Both sides the same' : 'Plant it like this'), pic, seeds.row, water, help(c, '1–6 seed')); if (mirror) pic.remove(); root.append(wrap);
    keys(c, digits(kinds, i => seeds.set(i))); draw(); c.say(mirror ? 'Make both sides the same' : 'Plant it like the picture');
  }});

  /* ---------- My Little Pet: more wishes, several at once ---------- */
  App.add({ who, id: 'petcare', title: 'My Little Pet', icon: '🐾', blurb: 'Feed, wash, play', levels: 12, goal: i => i < 4 ? 'help your pet' : i < 8 ? 'two wishes, in order' : 'three wishes, in order', start(root, c) {
    const PETS = ['🐶', '🐱', '🐰', '🐼', '🐹', '🦄', '🐧', '🦊', '🐨', '🦁', '🐸', '🐲'], NEEDS = [['🍎', 'hungry', 'Feed'], ['🛁', 'dirty', 'Wash'], ['⚽', 'bored', 'Play'], ['🛏️', 'sleepy', 'Sleep'], ['💧', 'thirsty', 'Drink'], ['🩹', 'hurt', 'Help'], ['🧣', 'cold', 'Warm'], ['🎵', 'sad', 'Sing']];
    const kinds = Math.min(8, 4 + (c.level >> 1)), many = c.level < 4 ? 1 : c.level < 8 ? 2 : 3, GOAL = 6;
    let wish = [], at = 0, hearts = 0, wrong = 0, busy = false;
    const stars = c.el('div', 'status'), stage = c.el('div', 'stage meadow'), pet = c.el('div', 'bigpet'), bubble = c.el('div', 'wishes'), row = c.el('div', 'row'); stage.append(bubble, pet);
    const pets = picker(c, PETS.slice(0, 4 + (c.level >> 1) * 2).slice(-6), i => { pet.textContent = PETS.slice(0, 4 + (c.level >> 1) * 2).slice(-6)[i]; }, { label: 'pet' });
    const paint = () => { bubble.innerHTML = ''; wish.forEach((n, i) => bubble.append(c.el('span', i < at ? 'done' : i === at ? 'now' : '', NEEDS[n][0]))); stars.textContent = '❤️'.repeat(hearts) + '🤍'.repeat(GOAL - hearts); bubble.dataset.need = wish[at]; };
    function next() { const old = wish[0]; do { wish = c.shuffle([...Array(kinds).keys()]).slice(0, many); } while (wish[0] === old); at = 0; busy = false; paint(); c.say(wish.map(n => `I am ${NEEDS[n][1]}`)); }
    function care(i) {
      if (busy || i >= kinds) return; if (i !== wish[at]) { wrong++; c.bad(); c.say('No thank you'); return; }
      at++; c.good(); paint(); pet.classList.remove('hop'); void pet.offsetWidth; pet.classList.add('hop'); if (at < many) return;
      busy = true; hearts++; paint(); bubble.innerHTML = '<span class="now">💕</span>'; c.wait(() => hearts >= GOAL ? c.passed(c.starsFor(wrong), 'Happy pet!', 'You looked after it so well') : next(), 900);
    }
    NEEDS.slice(0, kinds).forEach(([icon, , label], i) => { const b = c.el('button', 'btn big', icon); b.type = 'button'; b.setAttribute('aria-label', label); b.onclick = () => care(i); row.append(b); }); if (kinds > 4) row.classList.add('tight');
    const panel = c.el('div', 'card'); panel.append(pets.row, stars, row); const wrap = c.el('div', 'split'); wrap.append(stage, panel); root.append(wrap);
    keys(c, { ...digits(kinds, care), ArrowLeft: () => pets.step(-1), ArrowRight: () => pets.step(1) }); pets.set(0); next();
  }});

  /* ---------- shared: things falling or floating that the player steers into ---------- */
  function catcher(root, c, cfg) {
    const L = cfg.plan(c.level), order = L.order, GOAL = order ? order.length : L.goal, bads = L.bads || [];
    let x = 50, y = cfg.y, items = [], score = 0, wrong = 0, frame = 0, running = true;
    const status = c.el('div', 'status'), field = c.el('div', 'field'), me = c.el('span', 'sprite hero');
    field.style.background = cfg.sky; field.append(me);
    const heroes = picker(c, cfg.heroes, i => { me.textContent = cfg.heroes[i]; }, { label: 'player' }), place = (el, px, py) => { el.style.left = px + '%'; el.style.top = py + '%'; };
    const move = d => { if (d === 'left') x -= 6; if (d === 'right') x += 6; if (cfg.free && d === 'up') y -= 6; if (cfg.free && d === 'down') y += 6; x = clamp(x, 6, 94); y = clamp(y, 8, 90); place(me, x, y); };
    function spawn() {
      let face, good;
      if (order) { face = Math.random() < .55 ? order[score] : c.pick(order.slice(score)); good = null; } else { good = !bads.length || Math.random() > (L.risk || .35); face = c.pick(good ? L.goods : bads); }
      const el = c.el('span', 'sprite' + (order ? ' token' : good ? ' good' : ' bad'), face), it = cfg.sideways ? { x: 106, y: 10 + c.rand(78), vx: -.8 * L.speed, vy: 0 } : { x: 8 + c.rand(85), y: -8, vx: 0, vy: .9 * L.speed };
      if (L.sway) it.sway = Math.random() * 6; Object.assign(it, { el, good, face }); place(el, it.x, it.y); field.append(el); items.push(it);
    }
    const show = () => { status.textContent = order ? `Next: ${order[score] || '✔'} · ${score} / ${GOAL}` : `${L.goods[0]} ${score} / ${GOAL}`; field.dataset.next = order ? order[score] : ''; };
    c.every(() => {
      if (!running) return; if (frame++ % Math.round(28 / Math.sqrt(L.speed)) === 0) spawn();
      items = items.filter(it => {
        it.x += it.vx; it.y += it.vy; if (it.sway !== undefined) { it.sway += .07; cfg.sideways ? it.y += .45 * Math.sin(it.sway) : it.x += .45 * Math.sin(it.sway); } place(it.el, it.x, it.y);
        if (Math.abs(it.x - x) < 8 && Math.abs(it.y - y) < 8) {
          it.el.remove(); const ok = order ? it.face === order[score] : it.good;
          if (ok) { score++; c.tone(500 + score * 40, .1); if (order) c.say(it.face); } else { wrong++; c.bad(); shake(field); }
          show(); if (score >= GOAL) { running = false; c.wait(() => c.passed(c.starsFor(wrong, 3), cfg.cheer, `You got all ${GOAL}`), 500); } return false;
        }
        if (it.x < -8 || it.y > 108) { it.el.remove(); return false; } return true;
      });
    }, 33);
    const aim = e => { const r = field.getBoundingClientRect(); x = clamp((e.clientX - r.left) / r.width * 100, 6, 94); if (cfg.free) y = clamp((e.clientY - r.top) / r.height * 100, 8, 90); place(me, x, y); };
    c.on(field, 'pointerdown', aim); c.on(field, 'pointermove', e => { if (e.buttons || e.pointerType === 'touch') aim(e); });
    root.append(c.el('div', 'prompt', L.text), heroes.row, status, field, arrows(c, cfg.free ? ['left', 'up', 'down', 'right'] : ['left', 'right'], move));
    keys(c, { ArrowLeft: () => move('left'), ArrowRight: () => move('right'), ...(cfg.free ? { ArrowUp: () => move('up'), ArrowDown: () => move('down') } : {}), ...digits(cfg.heroes.length, i => heroes.set(i)) });
    if (cfg.sideways) x = 18; me.textContent = cfg.heroes[0]; place(me, x, y); show(); c.say(L.say);
  }
  const N = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i)), T = (text, x) => ({ text, say: text.replace(/[^\w\s,']/g, '').trim(), goal: 10, speed: 1, ...x });
  const plans = list => i => { const p = list[i]; return { ...p, speed: near(i, list.length, .8, 1.75), goal: Math.round(near(i, list.length, 6, 16)) }; };
  const FRUIT = ['🍎', '🍌', '🍓', '🍊', '🍇'];
  const CATCH = plans([T('Catch the fruit', { goods: FRUIT }), T('Watch out for the bugs', { goods: FRUIT, bads: ['🐛', '🕷️'], risk: .25 }), T('Catch only the apples', { goods: ['🍎'], bads: ['🍌', '🍊', '🍇'] }), T('Catch the numbers in order', { order: N(1, 5) }), T('Catch only yellow things', { goods: ['🍌', '🍋', '🌟', '🐥'], bads: ['🍎', '🍇', '🐸'] }),
    T('Catch the letters in order', { order: [...'ABCDE'] }), T('Catch only red things', { goods: ['🍎', '🍓', '🍒', '🎈'], bads: ['🍌', '🍋', '🥝', '🐸'], sway: 1 }), T('Catch the numbers in order', { order: N(1, 10) }), T('Catch only the animals', { goods: ['🐶', '🐱', '🐰', '🐸'], bads: ['🍎', '🚗', '⚽'], sway: 1 }),
    T('Catch the letters in order', { order: [...'FGHIJKLM'] }), T('Catch only green things', { goods: ['🥝', '🐸', '🥦', '🍏'], bads: ['🍓', '🍌', '🐥', '🍇'], sway: 1, risk: .5 }), T('Catch the numbers in order', { order: N(11, 20), sway: 1 })]);
  const FLY = plans([T('Collect the stars', { goods: ['⭐', '🌟'] }), T('Watch out for the clouds', { goods: ['⭐', '🌟'], bads: ['⛈️'], risk: .25 }), T('Collect only the diamonds', { goods: ['💎'], bads: ['⭐', '🌙'] }), T('Catch the numbers in order', { order: N(1, 6) }), T('Watch out for the bats', { goods: ['⭐', '💎'], bads: ['🦇'], sway: 1 }),
    T('Catch the letters in order', { order: [...'STAR'] }), T('Collect only the hearts', { goods: ['❤️', '💜', '💛'], bads: ['⭐', '⛈️', '🌙'], sway: 1 }), T('Catch the numbers in order', { order: N(5, 15) }), T('Watch out for the bats', { goods: ['🌟'], bads: ['🦇', '⛈️'], risk: .5, sway: 1 }),
    T('Catch the letters in order', { order: [...'UNICORN'] }), T('Catch the numbers in order', { order: N(1, 10).reverse(), sway: 1 }), T('Catch the letters in order', { order: [...'AARADHANA'], sway: 1 })]);
  const ROAD = plans([T('Collect the presents', { goods: ['🎁', '🍭', '🎈'] }), T('Watch out for the rocks', { goods: ['🎁', '🍭'], bads: ['🪨'], risk: .3 }), T('Watch out for the cones', { goods: ['🎁', '🎈'], bads: ['🚧', '🪨'], risk: .4 }), T('Catch the numbers in order', { order: N(1, 8) }), T('Collect only the balloons', { goods: ['🎈'], bads: ['🎁', '🪨', '🍭'] }),
    T('Catch the letters in order', { order: [...'CARS'] }), T('Watch out for the traffic', { goods: ['🎁', '⛽'], bads: ['🚌', '🚚', '🚧'], risk: .5 }), T('Catch the numbers in order', { order: ['2', '4', '6', '8', '10', '12'] }), T('Watch out for the traffic', { goods: ['⛽'], bads: ['🚌', '🚚', '🏍️'], risk: .55 }),
    T('Catch the letters in order', { order: [...'BERLIN'] }), T('Catch the numbers in order', { order: ['10', '20', '30', '40', '50', '60'] }), T('Watch out for the traffic', { goods: ['🏆', '🎁'], bads: ['🚌', '🚚', '🪨', '🚧'], risk: .62 })]);
  App.add({ who, id: 'catcher', title: 'Fruit Basket', icon: '🧺', blurb: 'Catch the right ones', levels: 12, goal: i => CATCH(i).text.toLowerCase(), start: (root, c) => catcher(root, c, { heroes: ['🧺', '🛒', '🐻'], plan: CATCH, y: 88, sky: 'linear-gradient(#bae6fd, #ecfccb)', cheer: 'Full basket!' }) });
  App.add({ who, id: 'fairy', title: 'Fairy Flight', icon: '🧚', blurb: 'Fly and collect', levels: 12, goal: i => FLY(i).text.toLowerCase(), start: (root, c) => catcher(root, c, { heroes: ['🧚', '🦄', '🦋'], plan: FLY, free: true, sideways: true, y: 50, sky: 'linear-gradient(#312e81, #a855f7 60%, #f9a8d4)', cheer: 'Magic!' }) });
  App.add({ who, id: 'drive', title: 'Rainbow Road', icon: '🚗', blurb: 'Drive and collect', levels: 12, goal: i => ROAD(i).text.toLowerCase(), start: (root, c) => catcher(root, c, { heroes: ['🚗', '🚕', '🚓', '🚜'], plan: ROAD, y: 86, sky: 'linear-gradient(90deg, #86efac 0 8%, #64748b 8% 49%, #f8fafc 49% 51%, #64748b 51% 92%, #86efac 92%)', cheer: 'What a drive!' }) });

  /* ---------- Dance Party: longer dances, later from memory ---------- */
  App.add({ who, id: 'dance', title: 'Dance Party', icon: '💃', blurb: 'Copy the arrows', levels: 12, goal: i => i < 6 ? `${[2, 3, 3, 4, 5, 6][i]} steps` : `remember ${[2, 3, 3, 4, 5, 6][i - 6]} steps`, start(root, c) {
    const MOVES = { left: ['⬅️', 330], up: ['⬆️', 440], down: ['⬇️', 262], right: ['➡️', 523] }, DANCERS = ['💃', '🕺', '🐧', '🦖'], secret = c.level >= 6, len = [2, 3, 3, 4, 5, 6][c.level % 6], ROUNDS = 5;
    let steps = [], at = 0, round = 0, wrong = 0, busy = false, shown = true;
    const status = c.el('div', 'status'), stage = c.el('div', 'stage dancefloor'), dancer = c.el('div', 'bigpet'), line = c.el('div', 'word'), again = c.el('button', 'btn', '👀 Show me'); stage.append(dancer);
    const dancers = picker(c, DANCERS, i => { dancer.textContent = DANCERS[i]; }, { label: 'dancer' }), go = d => { dancer.className = 'bigpet'; void dancer.offsetWidth; dancer.className = 'bigpet go-' + d; c.tone(MOVES[d][1], .2); };
    const paint = () => { line.innerHTML = ''; steps.forEach((s, i) => line.append(c.el('span', i < at ? 'done' : '', shown || i < at ? MOVES[s][0] : '❔'))); status.textContent = '🌟'.repeat(round) + '☆'.repeat(ROUNDS - round); };
    function demo() { busy = true; shown = true; paint(); steps.forEach((d, i) => c.wait(() => go(d), 500 + i * 550)); c.wait(() => { shown = false; busy = false; paint(); c.say('Your turn'); }, 700 + steps.length * 550); }
    function next() { steps = Array.from({ length: len }, () => c.pick(Object.keys(MOVES))); at = 0; busy = false; line.dataset.steps = steps.join(','); paint(); if (secret) demo(); }
    function press(d) {
      if (busy) return; go(d); if (d !== steps[at]) { at = 0; wrong++; c.bad(); if (secret) demo(); else paint(); return; }
      at++; paint(); if (at < steps.length) return; busy = true; round++; c.good(); paint(); c.wait(() => round >= ROUNDS ? c.passed(c.starsFor(wrong), 'Super dancer!', 'What great moves') : next(), 700);
    }
    again.hidden = !secret; again.onclick = () => { if (!busy) { at = 0; demo(); } };
    const wrap = c.el('div', 'split'), panel = c.el('div', 'card'); panel.append(dancers.row, status, line, arrows(c, ['left', 'up', 'down', 'right'], press, false), again); wrap.append(stage, panel); root.append(wrap);
    keys(c, { ArrowLeft: () => press('left'), ArrowRight: () => press('right'), ArrowUp: () => press('up'), ArrowDown: () => press('down'), ...digits(4, i => dancers.set(i)) }); dancer.textContent = DANCERS[0]; next();
  }});

  App.voiced.push(() => ({ en: ['Beautiful!', 'Make it look like the picture', 'Put these stickers in the picture', 'One pizza, please', 'Baking your pizza', 'Yummy pizza!', 'Not quite. Look again', 'Not ready yet', 'Oh no, it is burnt', 'Thank you!', 'please', 'It is raining', 'Make both sides the same', 'Plant it like the picture', 'No thank you', 'Your turn',
    ...['strawberry', 'chocolate', 'vanilla', 'mint', 'mango', 'blueberry', 'lemon', 'bubblegum'].flatMap(f => [['I would like ' + f, `I would like ${f},`], ['then ' + f, `then ${f},`]]),
    ...['hungry', 'dirty', 'bored', 'sleepy', 'thirsty', 'hurt', 'cold', 'sad'].map(x => 'I am ' + x), ...[CATCH, FLY, ROAD].flatMap(p => Array.from({ length: 12 }, (_, i) => p(i).say))] }));
})();
