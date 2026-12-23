/* Seven Tamil games for the kids. Letters, words and what the voice can say come from tamil-data.js; everything works offline. */
(() => {
  const A = App.TA, { T, VOWELS, CONS, PICTURES, FAM } = A, KIDS = ['aara', 'aathvik'];
  const len = x => A.tiles(x.ch).length, by = (...n) => PICTURES.filter(x => n.includes(len(x)));
  const hearts = (n, max) => '❤️'.repeat(Math.max(0, n)) + '🤍'.repeat(max - Math.max(0, n));
  const dots = (n, max) => '⭐'.repeat(n) + '☆'.repeat(max - n);
  const button = (c, cls, html, fn) => { const b = c.el('button', cls); b.type = 'button'; b.innerHTML = html; if (fn) b.onclick = fn; return b; };
  /* a tile is spoken only if somebody recorded it */
  const heard = new Set([...VOWELS, ...CONS].map(x => x.ch).concat([...A.SPOKEN]));
  const bag = (c, list) => { let left = []; return () => { if (!left.length) left = c.shuffle(list); return left.pop(); }; };   // every item once before anything repeats

  /* ---------- Letter Bubbles: hear it (or read it) and pop the right bubble ---------- */
  const SOUNDS = FAM.filter(x => x.spoken), near = s => [...VOWELS, ...CONS].filter(x => s.split(' ').includes(x.ch));
  const POP = {
    aara: [['three vowels', VOWELS.slice(0, 3)], ['இ ஈ உ ஊ', VOWELS.slice(2, 6)], ['எ ஏ ஐ', VOWELS.slice(6, 9)], ['ஒ ஓ ஔ', [...VOWELS.slice(9), VOWELS[0]]], ['animals', T.animals.slice(0, 7), 'look'], ['all the vowels', VOWELS], ['க் to ட்', CONS.slice(0, 5)], ['ண் to ம்', CONS.slice(5, 10)],
      ['food', T.food.slice(0, 8), 'look'], ['ய் to ன்', CONS.slice(10)], ['more animals', T.animals.slice(7, 21), 'look'], ['all the consonants', CONS], ['sky and garden', T.nature, 'look'], ['every letter', [...VOWELS, ...CONS]]],
    aathvik: [['all the vowels', VOWELS], ['க் to ந்', CONS.slice(0, 9)], ['short or long?', near('எ ஏ ஒ ஓ ஐ ஔ')], ['read the animals', T.animals.slice(0, 14), 'read'], ['they sound alike: ண் ன் ந்', near('ண் ன் ந் ல் ள் ழ்')], ['all the consonants', CONS], ['syllables', SOUNDS.slice(0, 14)], ['read the food', T.food, 'read'],
      ['ர் or ற்?', near('ர் ற் ச் ஞ் ங் க்')], ['more syllables', SOUNDS], ['read around the house', [...T.things, ...T.travel], 'read'], ['read sky, garden and body', [...T.nature, ...T.body], 'read'], ['every sound', [...VOWELS, ...CONS, ...SOUNDS]], ['read everything', PICTURES, 'read']]
  };
  KIDS.forEach(who => App.add({ who, id: 'tamilpop-' + who, title: 'Letter Bubbles', icon: '🫧', blurb: 'Hear it, pop it', levels: POP[who].length, goal: i => POP[who][i][0], start(root, c) {
    const [, list, mode = 'hear'] = POP[who][c.level], little = who === 'aara', NEED = 10, LIVES = little ? 6 : 4, speed = c.step(little ? 34 : 46, little ? 62 : 96), most = Math.min(little ? 5 : 7, 3 + Math.floor(c.level / 3) + (little ? 0 : 1));
    let got = 0, lives = LIVES, target = null, bubbles = [], lane = 0, over = false, last = 0, nextIn = 0; const draw = bag(c, list);
    const status = c.el('div', 'status'), ask = button(c, 'pop-ask', '', () => call()), sky = c.el('div', 'pop-sky'); root.append(status, ask, sky);
    const paint = () => { status.textContent = `${dots(got, NEED)}  ${hearts(lives, LIVES)}`; };
    const call = () => { if (mode !== 'read') c.say(target.ch, 'ta'); };
    function choose() {
      let x; do { x = draw(); } while (x === target && list.length > 1); target = x; ask.innerHTML = mode === 'read' ? `<b>${x.ch}</b>` : '🔊'; ask.setAttribute('aria-label', mode === 'read' ? x.ch : 'hear it again');
      bubbles.forEach(b => { b.el.dataset.ok = b.x === target ? '1' : ''; }); if (!bubbles.some(b => b.x === target)) nextIn = 0; call();
    }
    function add() {
      const lanes = sky.clientWidth < 420 ? 3 : little ? 4 : 5, here = bubbles.some(b => b.x === target && b.y > sky.clientHeight * .25), size = Math.min(150, sky.clientWidth / lanes * .9), used = new Set(bubbles.map(b => b.x));
      const free = [...Array(lanes).keys()].filter(l => !bubbles.some(b => b.lane === l && b.y > sky.clientHeight - size * .6)); if (!free.length) return;
      const x = here ? c.pick(list.filter(y => y !== target && !used.has(y)).concat(list.length > most ? [] : list.filter(y => y !== target))) : target; if (!x) return;
      const l = c.pick(free.filter(k => k !== lane).length ? free.filter(k => k !== lane) : free); lane = l;
      const b = { x, lane: l, size, y: sky.clientHeight * (bubbles.length || got ? 1 : .55), t: c.rand(6), v: speed * (.85 + Math.random() * .3) }; b.el = button(c, 'pop-bubble' + (mode === 'hear' ? '' : ' pic'), `<span>${mode === 'hear' ? x.ch : x.e}</span>`); b.el.dataset.ok = x === target ? '1' : '';
      b.el.style.setProperty('--d', size + 'px'); b.el.style.setProperty('--h', c.rand(360)); b.el.onpointerdown = e => { e.preventDefault(); hit(b); }; b.el.onclick = e => { if (e.detail === 0) hit(b); }; b.home = (l + .5) * sky.clientWidth / lanes - size / 2; sky.append(b.el); bubbles.push(b);
    }
    function hit(b) {
      if (over || b.gone) return;
      if (b.x !== target) { lives--; c.bad(); App.shake(b.el.firstChild); if (mode !== 'hear') c.say(b.x.ch, 'ta'); paint(); if (lives <= 0) { over = true; c.failed('Oh, the bubbles flew away', `${got} of ${NEED} popped`, '🫧'); } return; }
      b.gone = true; b.el.classList.add('burst'); bubbles = bubbles.filter(y => y !== b); c.wait(() => b.el.remove(), 350); got++; c.tone(520 + got * 40, .12); paint();
      if (mode === 'read') c.say(b.x.ch, 'ta');
      if (got >= NEED) { over = true; c.wait(() => c.passed(c.starsFor(LIVES - lives), 'அருமை! All popped!', POP[who][c.level][0]), 700); } else c.wait(choose, mode === 'read' ? 750 : 420);
    }
    function frame(now) {
      if (!c.alive() || over) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      if (!document.getElementById('overlay')) {
        nextIn -= dt; if (nextIn <= 0 && bubbles.length < most + 1) { add(); nextIn = 90 / speed * (sky.clientHeight / 480) * 2.6 / most; }
        bubbles.forEach(b => { b.y -= b.v * dt * Math.max(1, sky.clientHeight / 480); b.t += dt; b.el.style.transform = `translate(${Math.max(0, Math.min(sky.clientWidth - b.size, b.home + Math.sin(b.t * 1.6) * 10)).toFixed(1)}px,${b.y.toFixed(1)}px)`; });
        bubbles = bubbles.filter(b => { if (b.y > -b.size) return true; b.el.remove(); return false; });
      }
      requestAnimationFrame(frame);
    }
    paint(); choose(); if (mode === 'hear' && c.level < 2) c.say(['Pop the letter you hear', ['ta', target.ch]]); requestAnimationFrame(t => { last = t; frame(t); });
  } }));

  /* ---------- Word Train: load the wagons in the right order ---------- */
  /* [written units, letters shown faintly on the wagons, wrong crates, only the voice and no picture] */
  const TRAIN = {
    aara: [[[2], 1, 0], [[2], 1, 0], [[2], 1, 1], [[2], 0, 0], [[2], 0, 1], [[3], 1, 0], [[3], 1, 1], [[2], 0, 2], [[3], 0, 0], [[3], 0, 1], [[4], 1, 0], [[4], 1, 1], [[3], 0, 2], [[4], 0, 0]],
    aathvik: [[[2], 0, 2], [[3], 0, 1], [[3], 0, 2], [[4], 0, 0], [[4], 0, 2], [[3], 0, 3, 1], [[5], 0, 1], [[4], 0, 3], [[4], 0, 2, 1], [[5, 6], 0, 2], [[4, 5], 0, 3, 1], [[6, 7], 0, 2], [[5, 6], 0, 3, 1], [[5, 6, 7], 0, 4, 1]]
  };
  KIDS.forEach(who => App.add({ who, id: 'tamiltrain-' + who, title: 'Word Train', icon: '🚂', blurb: 'Load the letters', levels: TRAIN[who].length, goal: i => { const [n, ghost, extra, ear] = TRAIN[who][i]; return `${n[0]}${n.length > 1 ? ' to ' + n[n.length - 1] : ''} wagons${ghost ? '' : extra ? `, ${extra} wrong crate${extra > 1 ? 's' : ''}` : ', no hints'}${ear ? ', just listen' : ''}`; }, start(root, c) {
    const [n, ghost, extra, ear] = TRAIN[who][c.level], TRIPS = 6, next = bag(c, by(...n)), pool = [...new Set(PICTURES.flatMap(x => A.tiles(x.ch)))]; let trip = 0, wrong = 0;
    const status = c.el('div', 'status'), scene = c.el('div', 'tr-scene'), crates = c.el('div', 'tr-crates'); root.append(status, scene, crates);
    function go() {
      const x = next(), t = A.tiles(x.ch); let at = 0, busy = false;
      status.textContent = dots(trip, TRIPS); scene.innerHTML = ''; crates.innerHTML = '';
      const pic = button(c, 'tr-pic', ear ? '🔊' : x.e, () => c.say(x.ch, 'ta')), train = c.el('div', 'tr-train'), track = c.el('div', 'tr-track'); pic.setAttribute('aria-label', 'hear the word'); train.style.setProperty('--n', t.length); train.append(c.el('div', 'tr-loco', '🚂'));
      const wagons = t.map(k => { const w = c.el('div', 'tr-wagon'); w.innerHTML = `<b>${ghost ? k : ''}</b><i></i><i></i>`; train.append(w); return w; }); scene.append(pic, train, track);
      const list = c.shuffle([...t, ...c.shuffle(pool.filter(k => !t.includes(k))).slice(0, extra)]);
      const boxes = list.map(k => { const b = button(c, 'tr-crate', `<span>${k}</span>`); App.drag(b, (X, Y) => { const near = wagons.findIndex(w => App.inside(w.getBoundingClientRect(), X, Y, 24)); return near >= 0 && load(b, k, near); }, () => load(b, k, at)); b.onclick = e => { if (e.detail === 0) load(b, k, at); }; crates.append(b); return b; });
      const mark = () => { boxes.forEach((b, i) => { b.dataset.ok = !b.disabled && list[i] === t[at] ? '1' : ''; }); wagons.forEach((w, i) => w.classList.toggle('next', i === at)); };
      function load(b, k, to) {
        if (busy || b.disabled) return false;
        if (to !== at || k !== t[at]) { wrong++; c.bad(); App.shake(b.firstChild); return false; }
        wagons[at].classList.add('full'); wagons[at].firstChild.textContent = k; b.disabled = true; b.style.visibility = 'hidden'; at++; c.tone(420 + at * 60, .1); if (heard.has(k) && at < t.length) c.say(k, 'ta'); mark();
        if (at === t.length) { busy = true; c.good(); c.say(x.ch, 'ta'); if (ear) pic.textContent = x.e; trip++; status.textContent = dots(trip, TRIPS); c.wait(() => train.classList.add('away'), 900); c.wait(() => trip < TRIPS ? go() : c.passed(c.starsFor(wrong, 3), 'All aboard!', `${TRIPS} words loaded`, '🚂'), 1900); }
        return true;
      }
      mark(); c.say(x.ch, 'ta');
    }
    go();
  } }));

  /* ---------- Tamil Bazaar: listen to the customer, count out the right things ---------- */
  /* [things on the stall, lines on the list, highest number, the list disappears] */
  const SHOP = {
    aara: [[3, 1, 1], [4, 1, 1], [6, 1, 1], [4, 1, 2], [4, 1, 3], [6, 1, 5], [4, 2, 1], [6, 2, 1], [6, 2, 2], [6, 2, 3], [8, 2, 4], [8, 1, 10], [8, 3, 2], [8, 3, 3]],
    aathvik: [[6, 2, 3], [8, 2, 5], [8, 3, 3], [8, 2, 10], [8, 2, 4, 6], [9, 3, 5], [9, 3, 3, 7], [9, 3, 8], [12, 4, 4], [12, 3, 6, 7], [12, 4, 9], [12, 4, 5, 8], [12, 5, 6], [12, 5, 5, 9]]
  };
  KIDS.forEach(who => App.add({ who, id: 'tamilshop-' + who, title: 'Tamil Bazaar', icon: '🛒', blurb: 'What would they like?', levels: SHOP[who].length, goal: i => { const [, l, m, hide] = SHOP[who][i]; return `${l > 1 ? l + ' things' : 'one thing'}${m > 1 ? `, up to ${m} of each` : ''}${hide ? ', from memory' : ''}`; }, start(root, c) {
    const [size, lines, most, hide] = SHOP[who][c.level], little = who === 'aara', CUSTOMERS = 5, faces = c.shuffle(['👵', '👨‍🌾', '👩', '👴', '🧕', '👮', '👩‍🍳', '👷']), auto = lines === 1 && most === 1;
    const goods = bag(c, !little && c.level > 6 ? [...T.food, ...T.things] : T.food); let served = 0, wrong = 0;
    const status = c.el('div', 'status'), talk = c.el('div', 'sh-talk'), stall = c.el('div', 'sh-stall'), basket = c.el('div', 'sh-basket'); root.append(status, talk, stall, basket);
    function customer() {
      const shelf = []; while (shelf.length < size) { const g = goods(); if (!shelf.includes(g)) shelf.push(g); }
      const order = c.shuffle(shelf).slice(0, lines).map(x => ({ x, n: 1 + c.rand(most) })), have = new Map(); let busy = false; if (lines === 1 && most > 1) order[0].n = 2 + c.rand(most - 1);
      const words = order.flatMap(o => most > 1 ? [T.numbers[o.n - 1].ch, o.x.ch] : [o.x.ch]), speak = () => c.say(words, 'ta');
      status.textContent = dots(served, CUSTOMERS); talk.innerHTML = ''; stall.innerHTML = ''; const face = c.el('div', 'sh-face', faces[served]);
      const list = button(c, 'sh-list', order.map(o => `<span>${most > 1 ? `<b>${T.numbers[o.n - 1].ch}</b>${little ? `<small>${o.n}</small>` : ''} ` : ''}${o.x.ch}</span>`).join(''), () => { speak(); if (hide && list.classList.contains('away')) { wrong++; list.classList.remove('away'); c.wait(() => list.classList.add('away'), 2500); } });
      talk.append(face, list); if (hide) c.wait(() => list.classList.add('away'), hide * 1000);
      stall.style.setProperty('--n', size <= 4 ? size : size === 6 || size === 9 ? 3 : 4);
      const goodsB = shelf.map(g => { const b = button(c, 'sh-item', `<span>${g.e}</span>`, () => { if (busy) return; if (auto) { if (g !== order[0].x) { wrong++; c.bad(); App.shake(b); return c.say(g.ch, 'ta'); } have.set(g, 1); paint(); return give(); } have.set(g, (have.get(g) || 0) + 1); c.tone(500, .06); paint(); if (order.every(o => o.x !== g)) c.say(g.ch, 'ta'); }); b.setAttribute('aria-label', g.en); stall.append(b); return b; });
      const ready = () => order.length === have.size && order.every(o => have.get(o.x) === o.n);
      function paint() {
        basket.innerHTML = ''; basket.append(c.el('span', 'sh-bag', '🧺'));
        have.forEach((n, g) => { const b = button(c, 'sh-chip', `${g.e}<b>×${n}</b>`, () => { if (busy) return; n > 1 ? have.set(g, n - 1) : have.delete(g); c.tone(360, .06); paint(); }); b.setAttribute('aria-label', `take one ${g.en} back`); basket.append(b); });
        const ok = button(c, 'btn big on', '✔', give); ok.disabled = !have.size; ok.setAttribute('aria-label', 'hand it over'); ok.dataset.ok = ready() ? '1' : ''; if (!auto) basket.append(ok);
        goodsB.forEach((b, i) => { const o = order.find(y => y.x === shelf[i]); b.dataset.ok = o && (have.get(o.x) || 0) < o.n ? '1' : ''; });
      }
      function give() {
        if (busy) return; if (!ready()) { wrong++; c.bad(); App.shake(face); list.classList.remove('away'); return speak(); }
        busy = true; served++; status.textContent = dots(served, CUSTOMERS); c.good(); face.classList.add('happy'); speak(); c.wait(() => served < CUSTOMERS ? customer() : c.passed(c.starsFor(wrong, 3), 'Everybody is happy!', `${CUSTOMERS} customers served`, '🛒'), 900 + words.length * 750);
      }
      paint(); speak();
    }
    customer();
  } }));

  /* ---------- Tamil Pairs: turn two cards; each card says its name ---------- */
  const pic = x => `<span class="e">${x.e}</span>`, txt = x => `<span class="t" style="--l:${len(x)}">${x.ch}</span>`, en = x => `<span class="t" style="--l:${x.en.length * .62}">${x.en}</span>`, first = x => `<span class="t" style="--l:1">${A.tiles(x.word)[0]}</span>`, dot = x => `<span class="e dots">${'●'.repeat(T.numbers.indexOf(x) + 1)}</span>`;
  const V = VOWELS.filter(x => x.word && x.ch !== 'ஈ'), FIRST = FAM.filter((x, i) => FAM.findIndex(y => y.word === x.word) === i);
  const PAIRS = {
    aara: [['vowels and pictures', 3, V.slice(0, 5), txt, pic], ['family', 3, T.family, txt, pic], ['more vowels', 4, V.slice(4), txt, pic], ['animals', 4, T.animals.slice(0, 7), txt, pic], ['numbers to five', 4, T.numbers.slice(0, 5), txt, dot], ['vowels and pictures', 6, V, txt, pic], ['fruit and food', 6, T.food.slice(0, 8), txt, pic],
      ['consonants', 6, CONS.slice(0, 9), txt, pic], ['colours', 6, T.colours, txt, pic], ['numbers to ten', 6, T.numbers, txt, dot], ['more consonants', 6, CONS.slice(9), txt, pic], ['sky and garden', 8, T.nature, txt, pic], ['animals', 8, T.animals.slice(0, 20), txt, pic], ['everything', 10, PICTURES, txt, pic]],
    aathvik: [['animals', 6, T.animals.slice(0, 14), txt, pic], ['numbers', 6, T.numbers, txt, dot], ['colours', 8, T.colours, txt, pic], ['how does it start?', 8, FIRST, first, pic], ['days of the week', 6, T.days, txt, en], ['consonants', 8, CONS, txt, pic], ['food', 8, T.food, txt, pic], ['animals in English', 8, T.animals.slice(0, 20), txt, en],
      ['at home', 8, T.things, txt, pic], ['how does it start?', 10, FIRST, first, pic], ['nature in English', 10, T.nature, txt, en], ['all the animals', 10, T.animals, txt, pic], ['food in English', 10, T.food, txt, en], ['everything in English', 10, PICTURES, txt, en]]
  };
  KIDS.forEach(who => App.add({ who, id: 'tamilpairs-' + who, title: 'Tamil Pairs', icon: '🎴', blurb: 'Cards that talk', levels: PAIRS[who].length, goal: i => `${PAIRS[who][i][1]} pairs: ${PAIRS[who][i][0]}`, start(root, c) {
    const [, n, list, a, b] = PAIRS[who][c.level], items = c.shuffle(list).slice(0, n), cards = c.shuffle(items.flatMap(x => [{ x, html: a(x) }, { x, html: b(x) }])), seen = new Set(); let open = [], found = 0, miss = 0;
    const status = c.el('div', 'status'), grid = c.el('div', 'pr-grid'), cols = (innerWidth < 500 ? { 6: 2, 8: 2, 12: 3, 16: 4, 20: 4 } : { 6: 3, 8: 4, 12: 4, 16: 4, 20: 5 })[cards.length]; grid.style.setProperty('--c', cols); grid.style.setProperty('--r', cards.length / cols); root.append(status, grid);
    const paint = () => { status.textContent = `${found} of ${n} pairs`; }; paint();
    cards.forEach((k, i) => { k.i = i; k.el = button(c, 'pr-card', `<span class="pr-in"><span class="pr-back">🪔</span><span class="pr-face">${k.html}</span></span>`, () => {
      if (open.length === 2 || k.up) return; k.up = true; k.el.classList.add('up'); open.push(k); c.say(k.x.word || k.x.ch, 'ta');
      cards.forEach(o => { o.el.dataset.ok = open.length === 1 && o !== k && o.x === k.x ? '1' : ''; });
      if (open.length < 2) return; const [p, q] = open;
      if (p.x === q.x) { found++; c.wait(() => { p.el.classList.add('won'); q.el.classList.add('won'); c.good(); open = []; paint(); mark(); if (found === n) c.wait(() => c.passed(miss <= n / 3 ? 3 : miss <= n ? 2 : 1, 'All pairs found!', miss ? `${miss} times you had seen the card before` : 'What a memory!', '🎴'), 900); }, 500); }
      else { if (seen.has(p.i) && cards.some(o => o.x === p.x && o !== p && seen.has(o.i)) || seen.has(q.i)) miss++; c.wait(() => { [p, q].forEach(o => { o.up = false; o.el.classList.remove('up'); }); open = []; mark(); }, who === 'aara' ? 1300 : 1000); }
      seen.add(p.i); seen.add(q.i);
    }); grid.append(k.el); });
    function mark() { const f = cards.find(o => !o.up); cards.forEach(o => { o.el.dataset.ok = o === f ? '1' : ''; }); } mark();
  } }));

  /* ---------- Frog Jump: numbers, sums, colours and days on lily pads ---------- */
  const N = T.numbers, D = T.days, w = x => `<b>${x.ch}</b>`, dig = x => `<b class="fr-n">${N.indexOf(x) + 1}</b>`, GLYPH = '௧௨௩௪௫௬௭௮௯௰', gl = x => `<b class="fr-n">${GLYPH[N.indexOf(x)]}</b>`, col = x => `<b class="sq">${x.e}</b>`;
  const near2 = (c, list, x, n) => { const i = list.indexOf(x); return c.shuffle([x, ...c.shuffle(list.filter(y => y !== x)).sort((p, q) => Math.abs(list.indexOf(p) - i) + Math.random() - Math.abs(list.indexOf(q) - i) - Math.random()).slice(0, n - 1)]); };
  const Q = {
    hear: (max, face = dig) => c => { const l = N.slice(0, max), x = c.pick(l); return { say: [x.ch], ask: '🔊', list: l, x, face }; },
    count: (max, face = dig) => c => { const l = N.slice(0, max), x = c.pick(l), e = c.pick(['🐝', '🐟', '🌸', '🦆', '⭐']); return { say: [], ask: `<span class="fr-many">${e.repeat(l.indexOf(x) + 1)}</span>`, list: l, x, face }; },
    read: (max, face = dig) => c => { const l = N.slice(0, max), x = c.pick(l); return { say: [], ask: w(x), list: l, x, face }; },
    next: (max, face = w) => c => { const i = c.rand(max - 2); return { say: [N[i].ch, N[i + 1].ch], ask: `${w(N[i])} → ${w(N[i + 1])} → ?`, list: N.slice(0, max), x: N[i + 2], face }; },
    plus: (max, face = w) => c => { const s = 2 + c.rand(max - 1), a = 1 + c.rand(s - 1); return { say: [N[a - 1].ch, N[s - a - 1].ch], ask: `${w(N[a - 1])} + ${w(N[s - a - 1])}`, list: N.slice(0, max), x: N[s - 1], face }; },
    minus: (max, face = w) => c => { const a = 2 + c.rand(max - 1), b = 1 + c.rand(a - 1); return { say: [N[a - 1].ch, N[b - 1].ch], ask: `${w(N[a - 1])} − ${w(N[b - 1])}`, list: N.slice(0, max), x: N[a - b - 1], face }; },
    colour: () => c => { const x = c.pick(T.colours); return { say: [x.ch], ask: '🔊', list: T.colours, x, face: col }; },
    colourWord: () => c => { const x = c.pick(T.colours); return { say: [], ask: `<b class="sq">${x.e}</b>`, list: T.colours, x, face: w }; },
    after: () => c => { const i = c.rand(7); return { say: [D[i].ch], ask: `${w(D[i])} → ?`, list: D, x: D[(i + 1) % 7], face: w }; },
    before: () => c => { const i = c.rand(7); return { say: [D[i].ch], ask: `? → ${w(D[i])}`, list: D, x: D[(i + 6) % 7], face: w }; },
    day: () => c => { const x = c.pick(D); return { say: [], ask: `<b>${x.en}</b>`, list: D, x, face: w }; }
  }, mix = (...q) => c => c.pick(q)(c);
  const FROG = {
    aara: [['hear 1 to 3', Q.hear(3)], ['hear 1 to 5', Q.hear(5)], ['count to 5', Q.count(5)], ['hear the colour', Q.colour()], ['hear 1 to 10', Q.hear(10)], ['count to 10', Q.count(10)], ['number words to 5', Q.hear(5, w)], ['what comes next?', Q.next(6, dig)], ['number words to 10', Q.hear(10, w)], ['what comes next, to 10', Q.next(10, dig)], ['add to 5', Q.plus(5, dig)], ['numbers and colours', mix(Q.hear(10, w), Q.colour(), Q.count(10, w))]],
    aathvik: [['number words', Q.hear(10, w)], ['read the number', Q.read(10)], ['colour words', Q.colourWord()], ['days of the week', Q.day()], ['add to 10', Q.plus(10)], ['the day after', Q.after()], ['take away', Q.minus(10)], ['old Tamil numerals', Q.read(10, gl)], ['the day before', Q.before()], ['add in Tamil numerals', Q.plus(10, gl)], ['before, after, plus, minus', mix(Q.after(), Q.before(), Q.plus(10), Q.minus(10))], ['everything, quickly', mix(Q.after(), Q.before(), Q.plus(10), Q.minus(10), Q.read(10, gl), Q.day(), Q.colourWord()), 6]]
  };
  KIDS.forEach(who => App.add({ who, id: 'tamilfrog-' + who, title: 'Frog Jump', icon: '🐸', blurb: 'Tamil numbers and days', levels: FROG[who].length, goal: i => FROG[who][i][0], start(root, c) {
    const [, make, secs] = FROG[who][c.level], little = who === 'aara', JUMPS = 10, LIVES = little ? 6 : 4, PADS = little ? 3 : 4; let done = 0, lives = LIVES, q, busy = false, over = false, clock = 0, prev = [];
    const status = c.el('div', 'status'), ask = button(c, 'fr-ask', '', () => speak()), river = c.el('div', 'fr-river'), frog = c.el('div', 'fr-frog', '🐸'), bar = c.el('div', 'fr-time'); let row; river.append(c.el('div', 'fr-shine'), frog); root.append(status, ask); if (secs) root.append(bar); root.append(river);
    const speak = () => { if (q.say.length) c.say(q.say, 'ta'); }, paint = () => { status.textContent = `${dots(done, JUMPS)}  ${hearts(lives, LIVES)}`; };
    function lose(text) { lives--; c.bad(); paint(); if (lives <= 0) { over = true; c.failed('Splash!', text, '💦'); } }
    function turn() {
      do { q = make(c); } while (prev.includes(q.x.ch) && q.list.length > 3); prev = [...prev, q.x.ch].slice(-2); ask.innerHTML = q.ask; clock = secs || 0; busy = false; paint(); speak();
      if (row) { const old = row; old.classList.add('past'); [...old.children].forEach(b => { b.disabled = true; b.dataset.ok = ''; }); c.wait(() => old.remove(), 500); } row = c.el('div', 'fr-row');
      near2(c, q.list, q.x, Math.min(PADS, q.list.length)).forEach((x, i) => { const b = button(c, 'fr-pad', q.face(x), () => {
        if (busy || over) return; if (x !== q.x) { b.classList.add('sink'); b.disabled = true; c.say(x.ch, 'ta'); return lose(`${done} of ${JUMPS} jumps`); }
        busy = true; done++; c.tone(500, .08); c.tone(760, .12, .08); const r = river.getBoundingClientRect(), p = b.getBoundingClientRect(); frog.style.left = (p.left + p.width / 2 - r.left) + 'px'; frog.style.top = (p.top + p.height * .42 - r.top) + 'px'; frog.classList.add('jump'); b.classList.add('here'); c.say(x.ch, 'ta'); paint();
        c.wait(() => { frog.classList.remove('jump'); if (done >= JUMPS) { over = true; return c.passed(c.starsFor(LIVES - lives), 'Across the river!', FROG[who][c.level][0], '🐸'); } frog.style.left = ''; frog.style.top = ''; turn(); }, 1050); });
        b.dataset.ok = x === q.x ? '1' : ''; b.style.setProperty('--i', i); row.append(b); }); river.insertBefore(row, frog);
    }
    if (secs) c.every(() => { if (over || busy || document.getElementById('overlay')) return; clock -= .1; bar.style.setProperty('--t', Math.max(0, clock / secs)); if (clock <= 0) { lose('Too slow this time'); if (!over) turn(); } }, 100);
    turn();
  } }));

  /* ---------- Letter Machine: consonant + vowel = the missing letter ---------- */
  /* [vowels in play, consonants on offer, word hidden, seconds] */
  const MACHINE = [['அ ஆ', 4], ['ஆ இ', 4], ['உ ஊ', 4], ['அ ஆ இ ஈ', 5], ['உ ஊ எ ஏ', 5], ['ஐ ஒ ஓ', 5], ['அ ஆ இ ஈ உ ஊ', 6], ['எ ஏ ஐ ஒ ஓ', 6], ['அ ஆ இ ஈ உ ஊ எ ஏ ஐ', 7], ['அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ', 8], ['அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ', 8, 1], ['அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ', 9, 1, 150]];
  const vowelOf = t => (A.SIGNS.find(s => s[1] === t.slice(1)) || [])[0];
  App.add({ who: 'aathvik', id: 'tamilmachine', title: 'Letter Machine', icon: '⚙️', blurb: 'க் + ஆ = கா', levels: MACHINE.length, goal: i => `vowels ${MACHINE[i][0]}${MACHINE[i][2] ? ', only the picture' : ''}${MACHINE[i][3] ? ', against the clock' : ''}`, start(root, c) {
    const [vs, k, hidden, secs] = MACHINE[c.level], vowels = VOWELS.filter(v => vs.split(' ').includes(v.ch)), JOBS = 8; let done = 0, wrong = 0, left = secs || 0, over = false;
    const jobs = bag(c, [...PICTURES, ...T.colours, ...T.numbers, ...T.days].flatMap(x => { const t = A.tiles(x.ch); return t.length > 6 ? [] : t.map((ch, i) => ({ x, t, i, ch })).filter(j => /[\u0B95-\u0BB9]/.test(j.ch[0]) && vs.split(' ').includes(vowelOf(j.ch))); }));
    const status = c.el('div', 'status'), clue = button(c, 'mc-clue', ''), machine = c.el('div', 'mc-box'); root.append(status, clue, machine); const paint = () => { status.textContent = dots(done, JOBS) + (secs ? ` · ⏱ ${left}s` : ''); };
    function job() {
      const j = jobs(), root1 = j.ch[0], v1 = vowelOf(j.ch); let m = null, v = null, busy = false; paint();
      const word = full => j.t.map((t, i) => i === j.i ? `<mark>${full ? t : '?'}</mark>` : t).join('');
      clue.innerHTML = `<span>${j.x.e}</span><b>${hidden ? '🔊' : word(false)}</b>`; clue.onclick = () => c.say(j.x.ch, 'ta');
      machine.innerHTML = '<div class="mc-out"><span class="mc-m">?</span><i>+</i><span class="mc-v">?</span><i>=</i><span class="mc-r">❔</span></div>'; const out = machine.firstChild, res = out.lastChild;
      const show = () => { out.querySelector('.mc-m').textContent = m || '?'; out.querySelector('.mc-v').textContent = v || '?'; res.textContent = m && v ? A.join(m, v) : '❔'; go.disabled = !(m && v); go.dataset.ok = m && v && A.join(m, v) === j.ch ? '1' : ''; };
      const reel = (list, good, set) => { const r = c.el('div', 'mc-reel'); list.forEach(o => { const b = button(c, 'mc-key', o.ch, () => { if (busy) return; [...r.children].forEach(y => y.classList.toggle('on', y === b)); set(o.ch); c.say(o.ch, 'ta'); show(); }); b.dataset.ok = o.ch === good ? '1' : ''; r.append(b); }); return r; };
      const mei = root1 + '்', cons = c.shuffle([CONS.find(x => x.ch === mei), ...c.shuffle(CONS.filter(x => x.ch !== mei)).slice(0, k - 1)]);
      const go = button(c, 'btn big on mc-go', '⚙️', () => { if (busy || over) return; if (A.join(m, v) !== j.ch) { wrong++; c.bad(); App.shake(out); return; } busy = true; done++; paint(); c.good(); res.classList.add('made'); clue.innerHTML = `<span>${j.x.e}</span><b>${word(true)}</b>`; c.say([...(heard.has(j.ch) ? [j.ch] : []), j.x.ch], 'ta'); c.wait(() => { if (over) return; if (done < JOBS) return job(); over = true; c.passed(c.starsFor(wrong), 'Machine master!', `${JOBS} letters made`, '⚙️'); }, 1700); }); go.setAttribute('aria-label', 'make the letter');
      machine.append(reel(cons, mei, x => { m = x; }), reel(vowels, v1, x => { v = x; }), go); show(); c.say(j.x.ch, 'ta');
    }
    if (secs) c.every(() => { if (over || document.getElementById('overlay')) return; left--; paint(); if (left <= 0) { over = true; c.failed('The machine stopped', `${done} of ${JOBS} letters made`, '⏱'); } }, 1000);
    job();
  } });

  /* ---------- Word Search: find Tamil words in the letters ---------- */
  /* [size, words, diagonals too, how the words are given: 0 picture and word, 1 picture only, 2 voice only] */
  const SEARCH = [[4, 3, 0, 0], [5, 4, 0, 0], [5, 5, 0, 0], [6, 5, 0, 1], [6, 6, 0, 0], [6, 6, 1, 0], [6, 6, 0, 1], [7, 7, 0, 0], [7, 7, 1, 1], [7, 6, 0, 2], [8, 8, 1, 0], [8, 8, 1, 1], [8, 7, 1, 2], [8, 9, 1, 1]];
  App.add({ who: 'aathvik', id: 'tamilsearch', title: 'Tamil Word Search', icon: '🔎', blurb: 'Slide over the hidden words', levels: SEARCH.length, goal: i => `${SEARCH[i][1]} words in ${SEARCH[i][0]} × ${SEARCH[i][0]}${['', ', only pictures', ', just listen'][SEARCH[i][3]]}`, start(root, c) {
    const [size, count, diag, give] = SEARCH[c.level], dirs = [[0, 1], [1, 0], ...(diag ? [[1, 1]] : [])], pool = PICTURES.filter(x => len(x) > 1 && len(x) <= Math.min(size, 6)); let cells, words;
    for (let ok = false; !ok;) {   // place the words, longest first; start again if one does not fit
      cells = Array(size * size).fill(''); words = c.shuffle(pool).slice(0, count).sort((a, b) => len(b) - len(a)).map(x => ({ x, t: A.tiles(x.ch) }));
      ok = words.every((q, n) => { for (let g = 0; g < 200; g++) { const d = n < dirs.length ? dirs[n] : c.pick(dirs), y = c.rand(size - d[0] * (q.t.length - 1)), X = c.rand(size - d[1] * (q.t.length - 1)), at = q.t.map((_, i) => (y + d[0] * i) * size + X + d[1] * i); if (at.every((p, i) => !cells[p] || cells[p] === q.t[i])) { at.forEach((p, i) => { cells[p] = q.t[i]; }); q.at = at; return true; } } return false; });
    }
    const fill = PICTURES.flatMap(x => A.tiles(x.ch)).filter(t => t[1] !== '்'); cells = cells.map(t => t || c.pick(fill)); let hints = 0, found = 0, from = null, line = [], over = false;
    const status = c.el('div', 'status'), grid = c.el('div', 'ws-grid'), list = c.el('div', 'ws-list'), hint = button(c, 'btn', '💡 Hint', () => { const q = words.find(o => !o.got); if (!q || over) return; hints++; const b = tiles[q.at[0]]; b.classList.remove('hint'); void b.offsetWidth; b.classList.add('hint'); c.say(q.x.ch, 'ta'); }); grid.style.setProperty('--n', size); root.append(status, grid, list, hint);
    const tiles = cells.map(t => { const b = c.el('div', 'ws-cell', t); grid.append(b); return b; }), paint = () => { status.textContent = `${found} of ${count} words · slide from the first letter to the last`; };
    words.forEach(q => { q.chip = button(c, 'ws-word', give === 2 ? '🔊' : `${q.x.e}${give ? '' : ` <b>${q.x.ch}</b>`}`, () => c.say(q.x.ch, 'ta')); q.chip.setAttribute('aria-label', q.x.en); });
    c.shuffle(words).forEach(q => list.append(q.chip)); grid.dataset.words = JSON.stringify(words.map(q => q.at)); paint();
    const cellAt = e => { const r = grid.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * size), y = Math.floor((e.clientY - r.top) / r.height * size); return x < 0 || y < 0 || x >= size || y >= size ? null : [y, x]; };
    /* the straight line closest to where the finger is */
    function reach(a, b) { let dy = b[0] - a[0], dx = b[1] - a[1]; const n = Math.max(Math.abs(dy), Math.abs(dx)); if (!n) return [a[0] * size + a[1]]; dy = Math.abs(dy) * 2 < n ? 0 : Math.sign(dy); dx = Math.abs(dx) * 2 < n ? 0 : Math.sign(dx); const out = []; for (let i = 0; i <= n; i++) { const y = a[0] + dy * i, x = a[1] + dx * i; if (y < 0 || x < 0 || y >= size || x >= size) break; out.push(y * size + x); } return out; }
    const light = () => tiles.forEach((t, i) => t.classList.toggle('sel', line.includes(i)));
    let tapped = null;   // or tap the first and then the last letter
    c.on(grid, 'pointerdown', e => { const p = cellAt(e); if (!p || over) return; e.preventDefault(); from = p; line = tapped ? reach(tapped, p) : reach(p, p); light(); });
    c.on(window, 'pointermove', e => { if (!from) return; const p = cellAt(e); if (p) { if (tapped && (p[0] !== from[0] || p[1] !== from[1])) tapped = null; line = reach(tapped || from, p); light(); } });
    c.on(window, 'pointercancel', () => { from = null; line = []; light(); });
    c.on(window, 'pointerup', () => {
      if (!from) return; const q = words.find(o => !o.got && o.at.length === line.length && (o.at.every((p, i) => p === line[i]) || o.at.every((p, i) => p === line[line.length - 1 - i])));
      if (!q) { tapped = line.length === 1 ? from : null; from = null; if (line.length > 1) c.tone(240, .08); if (!tapped) line = []; return light(); }
      from = tapped = null; q.got = true; found++; const hue = found * 67 % 360; q.at.forEach(p => { tiles[p].style.setProperty('--h', hue); tiles[p].classList.add('got'); }); q.chip.classList.add('got'); if (give) q.chip.innerHTML = `${q.x.e} <b>${q.x.ch}</b>`; line = []; light(); c.good(); c.say(q.x.ch, 'ta'); paint(); grid.dataset.words = JSON.stringify(words.filter(o => !o.got).map(o => o.at));
      if (found === count) { over = true; c.wait(() => c.passed(c.starsFor(hints), 'All words found!', `${count} Tamil words`, '🔎'), 1300); }
    });
    if (give === 2) c.say(words[0].x.ch, 'ta');
  } });

  App.voiced.push(() => ({ en: ['Pop the letter you hear'] }));
})();
