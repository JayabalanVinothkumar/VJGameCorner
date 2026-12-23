/* Card games for both kids: Swipe & Sort, Snap, What's Missing, Card Battle and My Own Cards. Everything works offline.
   Aaradhana's cards speak; Aathvik reads. Cards are written as "emoji name", separated by |. */
(() => {
  const KIDS = ['aara', 'aathvik'], cards = text => text.split('|').map(x => { const i = x.indexOf(' '); return { e: x.slice(0, i), n: x.slice(i + 1) }; });
  const hearts = (n, max) => '❤️'.repeat(Math.max(0, n)) + '🤍'.repeat(max - Math.max(0, n)), stars = (n, max) => '⭐'.repeat(n) + '☆'.repeat(max - n);
  const button = (c, cls, html, fn) => { const b = c.el('button', cls); b.type = 'button'; b.innerHTML = html; if (fn) b.onclick = fn; return b; };
  const face = x => `<span class="fg-e">${x.e}</span>${x.n ? `<span class="fg-n">${x.n}</span>` : ''}`, bag = (c, list) => { let left = []; return () => { if (!left.length) left = c.shuffle(list); return left.pop(); }; };
  const flip = (c, x, fn) => { const b = button(c, 'fg-flip', `<span class="fg-in"><span class="fg-back"></span><span class="fg-face">${face(x)}</span></span>`, fn); b.setAttribute('aria-label', x.n || x.e); return b; };

  /* ========== Swipe & Sort: every card goes left or right ========== */
  const two = (left, right, a, b, secs) => ({ left, right, secs, names: [...cards(a), ...cards(b)].map(x => x.n), deal: c => c.shuffle([...c.shuffle(cards(a)).slice(0, 7).map(x => ({ ...x, side: 0 })), ...c.shuffle(cards(b)).slice(0, 7).map(x => ({ ...x, side: 1 }))]).slice(0, 12) });
  const made = (left, right, make, secs) => ({ left, right, secs, deal: c => { const seen = new Set(), out = []; for (let g = 0; out.length < 12 && g < 900; g++) { const side = out.length % 2, x = make(c, side); if (x && !seen.has(x.uid || x.n)) { seen.add(x.uid || x.n); out.push({ e: '', ...x, side }); } } return c.shuffle(out); } });
  const CAPITAL = 'France Paris|Germany Berlin|Spain Madrid|Italy Rome|India New Delhi|Japan Tokyo|Egypt Cairo|Canada Ottawa|Australia Canberra|Poland Warsaw|Austria Vienna|Norway Oslo|Greece Athens|Portugal Lisbon|Sweden Stockholm|Hungary Budapest'.split('|').map(x => [x.slice(0, x.indexOf(' ')), x.slice(x.indexOf(' ') + 1)]);
  const prime = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; };
  const wrongBy = (c, n) => { const d = c.pick([-10, -9, -4, -3, -2, -1, 1, 2, 3, 4, 9, 10]); return n + d > 0 ? n + d : n + 2; };
  const EUROPE = '🇩🇪 Germany|🇫🇷 France|🇪🇸 Spain|🇮🇹 Italy|🇵🇱 Poland|🇸🇪 Sweden|🇬🇷 Greece|🇵🇹 Portugal', ASIA = '🇮🇳 India|🇯🇵 Japan|🇨🇳 China|🇹🇭 Thailand|🇻🇳 Vietnam|🇰🇷 South Korea|🇱🇰 Sri Lanka|🇳🇵 Nepal';
  const SORT = {
    aara: [
      two('🐾 Animals', '🍽️ Food', '🐶 Dog|🐱 Cat|🐘 Elephant|🐸 Frog|🦁 Lion|🐴 Horse|🐰 Rabbit', '🍕 Pizza|🍎 Apple|🧀 Cheese|🍌 Banana|🍞 Bread|🥕 Carrot|🍪 Cookie'),
      two('🍎 Fruit', '🥕 Vegetables', '🍎 Apple|🍌 Banana|🍇 Grapes|🍓 Strawberry|🍍 Pineapple|🍉 Watermelon|🥭 Mango', '🥕 Carrot|🥦 Broccoli|🥔 Potato|🌽 Corn|🧅 Onion|🥬 Salad|🫛 Peas'),
      two('👕 I wear it', '😋 I eat it', '👕 Shirt|🧦 Socks|🧢 Cap|👟 Shoe|🧤 Gloves|👗 Dress|🧣 Scarf', '🍕 Pizza|🥪 Sandwich|🍝 Spaghetti|🧀 Cheese|🥞 Pancakes|🍪 Cookie|🍇 Grapes'),
      two('🌞 Day', '🌙 Night', '☀️ Sun|🌻 Sunflower|🦋 Butterfly|🏫 School|🕶️ Sunglasses|🐝 Bee|🌈 Rainbow', '🌙 Moon|⭐ Star|🦉 Owl|🛏️ Bed|🦇 Bat|😴 Sleeping|🦔 Hedgehog'),
      two('🌊 In the water', '🌳 On land', '🐟 Fish|🐙 Octopus|🐋 Whale|🦈 Shark|🐬 Dolphin|⛵ Boat|🐠 Clownfish', '🐘 Elephant|🚗 Car|🐿️ Squirrel|🚲 Bicycle|🐔 Hen|🦒 Giraffe|🐑 Sheep'),
      two('🔥 Hot', '🧊 Cold', '🔥 Fire|☀️ Sun|🌋 Volcano|☕ Tea|🍲 Soup|🏜️ Desert|🕯️ Candle', '❄️ Snow|🧊 Ice|🍦 Ice cream|⛄ Snowman|🐧 Penguin|⛸️ Ice skates|🛷 Sledge'),
      two('🕊️ It can fly', '🚶 It cannot fly', '🦅 Eagle|🦋 Butterfly|✈️ Aeroplane|🚁 Helicopter|🐝 Bee|🦇 Bat|🦜 Parrot', '🐧 Penguin|🐢 Turtle|🚗 Car|🐟 Fish|🚂 Train|🐘 Elephant|🐶 Dog'),
      two('🛞 It has wheels', '🚫 No wheels', '🚗 Car|🚲 Bicycle|🚌 Bus|🛴 Scooter|🛹 Skateboard|🚚 Lorry|🚜 Tractor', '⛵ Boat|🛷 Sledge|🎈 Balloon|🚀 Rocket|🐴 Horse|🛶 Canoe|🚁 Helicopter'),
      made('🖐️ 5 or less', '🙌 More than 5', (c, s) => { const n = s ? 6 + c.rand(5) : 1 + c.rand(5), e = c.pick(['⭐', '🍓', '🐞', '🌼']); return { e: `<i class="fg-many">${e.repeat(n)}</i>`, n: '', key: n, say: NUMBER[n - 1], uid: e + n }; }),
      two('🐘 Big', '🐜 Small', '🐘 Elephant|🐋 Whale|🏰 Castle|✈️ Aeroplane|🌳 Tree|🦒 Giraffe|🚢 Ship', '🐜 Ant|🐭 Mouse|🐞 Ladybird|🔑 Key|🐝 Bee|🍓 Strawberry|🪙 Coin'),
      two('🐍 Starts with S', '⚽ Starts with B', '☀️ Sun|🐍 Snake|⭐ Star|🧦 Socks|🍓 Strawberry|🕷️ Spider|🍲 Soup', '⚽ Ball|🚌 Bus|🍌 Banana|🐝 Bee|🐻 Bear|⛵ Boat|📖 Book'),
      two('🧸 Soft', '🪨 Hard', '🧸 Teddy bear|🐑 Sheep|🧦 Socks|☁️ Cloud|🛏️ Bed|🧣 Scarf|🐰 Rabbit', '🪨 Stone|🔨 Hammer|🔑 Key|🧱 Brick|💎 Diamond|🪙 Coin|🪵 Wood'),
      two('💚 Alive', '🪨 Not alive', '🐶 Dog|🌳 Tree|🌻 Sunflower|🐟 Fish|👶 Baby|🐝 Bee|🍄 Mushroom', '🚗 Car|🪨 Stone|⚽ Ball|📱 Phone|🪑 Chair|🔑 Key|🤖 Robot'),
      two('🏠 Inside the house', '🌲 Outside', '🛏️ Bed|🛋️ Sofa|🛁 Bathtub|🚽 Toilet|📺 Television|🍳 Frying pan|🧸 Teddy bear', '🌳 Tree|⛰️ Mountain|🌊 Sea|🚜 Tractor|☁️ Cloud|🌈 Rainbow|🏕️ Tent')
    ],
    aathvik: [
      made('2️⃣ Even', '1️⃣ Odd', (c, s) => ({ n: String(2 * (6 + c.rand(480)) + s) }), 5),
      made('✅ True', '❌ False', (c, s) => { const a = 2 + c.rand(8), b = 2 + c.rand(8); return { n: `${a} × ${b} = ${s ? wrongBy(c, a * b) : a * b}` }; }, 7),
      two('🏰 Europe', '🏯 Asia', EUROPE, ASIA, 5),
      two('🐾 Mammal', '🥚 No mammal', '🐋 Whale|🦇 Bat|🐬 Dolphin|🐘 Elephant|🦔 Hedgehog|🦘 Kangaroo|🐻 Bear', '🐧 Penguin|🦈 Shark|🐊 Crocodile|🐸 Frog|🐝 Bee|🦉 Owl|🐢 Turtle', 5),
      two('📦 Noun', '🏃 Verb', '📝 river|📝 teacher|📝 idea|📝 window|📝 friendship|📝 kitchen|📝 mountain', '📝 think|📝 write|📝 become|📝 forget|📝 carry|📝 listen|📝 build', 5),
      made('⬇️ Less than ½', '⬆️ More than ½', (c, s) => { const d = 3 + c.rand(10), n = 1 + c.rand(d - 1); return n * 2 === d || (n * 2 > d) !== !!s ? null : { n: `<span class="fg-frac"><b>${n}</b><b>${d}</b></span>` }; }, 7),
      two('🦴 Has a backbone', '🪱 No backbone', '🐟 Fish|🐍 Snake|🦅 Eagle|🐸 Frog|🐘 Elephant|🐢 Turtle|🐧 Penguin', '🐙 Octopus|🦀 Crab|🕷️ Spider|🐌 Snail|🦋 Butterfly|🐝 Bee|🪱 Worm', 5),
      made('7️⃣ In the 7 times table', '🚫 Not in it', (c, s) => { const n = s ? 8 + c.rand(76) : 7 * (1 + c.rand(12)); return s && n % 7 === 0 ? null : { n: String(n) }; }, 6),
      made('✅ True', '❌ False', (c, s) => { const a = c.pick(CAPITAL), b = s ? c.pick(CAPITAL.filter(x => x !== a)) : a; return { n: `The capital of ${a[0]} is ${b[1]}` }; }, 7),
      two('🌿 Renewable', '🏭 Used up one day', '☀️ solar power|💨 wind power|🌊 water power|🌋 heat from the earth|🌱 energy from plants|🌙 tidal power', '⛏️ coal|🛢️ oil|🔥 natural gas|⛽ petrol|🚚 diesel|☢️ uranium', 6),
      made('💎 Prime number', '🧱 Not prime', (c, s) => { const n = 2 + c.rand(70); return prime(n) === !!s || (s && (n % 2 === 0 && c.rand(3))) ? null : { n: String(n) }; }, 7),
      two('🌍 Africa', '🌎 South America', '🇪🇬 Egypt|🇳🇬 Nigeria|🇰🇪 Kenya|🇲🇦 Morocco|🇬🇭 Ghana|🇿🇦 South Africa|🇪🇹 Ethiopia', '🇧🇷 Brazil|🇦🇷 Argentina|🇨🇱 Chile|🇵🇪 Peru|🇨🇴 Colombia|🇺🇾 Uruguay|🇧🇴 Bolivia', 5),
      two('🎩 Invented before 1900', '📱 Invented after 1900', '☎️ telephone|💡 light bulb|🚲 bicycle|📷 camera|🚂 steam engine|🖨️ printing press|🎈 hot-air balloon', '📺 television|💻 computer|🌐 internet|📱 mobile phone|🚁 helicopter|🤖 industrial robot|🛰️ satellite', 6),
      made('✅ True', '❌ False', (c, s) => { const k = c.rand(3), a = 3 + c.rand(10), b = 3 + c.rand(10), [q, r] = k === 0 ? [`${a}²`, a * a] : k === 1 ? [`${a * b} ÷ ${a}`, b] : [`${a} × ${b}`, a * b]; return { n: `${q} = ${s ? wrongBy(c, r) : r}` }; }, 6)
    ]
  };
  /* what the voice asks at the start of each of Aaradhana's levels */
  const ASK = ['Is it an animal, or is it food?', 'Is it a fruit, or a vegetable?', 'Do you wear it, or do you eat it?', 'Does it belong to the day, or to the night?', 'Is it in the water, or on land?', 'Is it hot, or cold?', 'Can it fly, or not?', 'Does it have wheels, or not?', 'Five or less, or more than five?', 'Is it big, or small?', 'Does it start with S, or with B?', 'Is it soft, or hard?', 'Is it alive, or not?', 'Is it inside the house, or outside?'];
  const NUMBER = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'], bare = t => t.slice(t.indexOf(' ') + 1);
  KIDS.forEach(who => App.add({ who, id: 'flashswipe-' + who, title: 'Swipe & Sort', icon: '👈', blurb: 'Left or right?', levels: SORT[who].length, goal: i => `${SORT[who][i].left} or ${SORT[who][i].right}`, start(root, c) {
    const S = SORT[who][c.level], little = who === 'aara', LIVES = little ? 5 : 4, queue = S.deal(c), total = queue.length; let lives = LIVES, done = 0, busy = false, over = false, left = 1;
    const status = c.el('div', 'status'), table = c.el('div', 'fg-sort'), bins = [S.left, S.right].map((t, i) => { const b = button(c, 'fg-bin b' + i, `<span>${t.slice(0, t.indexOf(' '))}</span><b>${bare(t)}</b><small>${i ? '👉' : '👈'}</small>`, () => go(i)); return b; }), pile = c.el('div', 'fg-pile'), bar = c.el('div', 'fg-time');
    table.append(bins[0], pile, bins[1]); root.append(status, table); if (S.secs) root.append(bar); const speak = x => { if (little) c.say(x.say || x.n); };
    const paint = () => { status.textContent = `${done} of ${total} · ${hearts(lives, LIVES)}`; bins.forEach((b, i) => { b.dataset.ok = !busy && queue[0] && queue[0].side === i ? '1' : ''; }); };
    let top;
    function deal() {
      pile.innerHTML = ''; busy = false; left = 1; queue.slice(0, 3).reverse().forEach((x, i, all) => { const k = all.length - 1 - i, d = c.el('div', 'fg-card'); d.innerHTML = k ? '' : face(x); d.style.setProperty('--k', k); if (k) d.classList.add('under'); pile.append(d); if (!k) top = d; });
      let x0 = 0, y0 = 0, on = false; const at = e => [e.clientX - x0, e.clientY - y0];
      top.addEventListener('pointerdown', e => { if (busy) return; e.preventDefault(); on = true; x0 = e.clientX; y0 = e.clientY; try { top.setPointerCapture(e.pointerId); } catch (err) { /* synthetic event */ } top.style.transition = 'none'; });
      top.addEventListener('pointermove', e => { if (!on) return; const [x, y] = at(e); top.style.transform = `translate(${x}px,${y * .4}px) rotate(${x / 16}deg)`; bins.forEach((b, i) => b.classList.toggle('near', i ? x > 50 : x < -50)); });
      const end = e => { if (!on) return; on = false; const [x] = at(e); top.style.transition = ''; bins.forEach(b => b.classList.remove('near')); if (Math.abs(x) > 80) go(x > 0 ? 1 : 0); else { top.style.transform = ''; if (Math.abs(x) < 8) speak(queue[0]); } };
      top.addEventListener('pointerup', end); top.addEventListener('pointercancel', () => { on = false; top.style.transform = ''; }); paint(); speak(queue[0]);
    }
    function go(side, late) {
      if (busy || over) return; const x = queue[0]; busy = true;
      if (late || x.side !== side) { lives--; c.bad(); App.shake(pile); paint(); if (lives <= 0) { over = true; return c.wait(() => c.failed('Oh no, wrong pile!', `${done} of ${total} cards sorted`, '🃏'), 500); } const b = bins[x.side]; b.classList.add('show'); top.style.transform = ''; c.wait(() => { b.classList.remove('show'); queue.push(queue.shift()); deal(); }, 1100); return; }
      queue.shift(); done++; c.tone(480 + done * 25, .1); top.style.transform = `translate(${side ? 130 : -130}%, 10%) rotate(${side ? 24 : -24}deg) scale(.5)`; top.style.opacity = 0; bins[side].classList.remove('got'); void bins[side].offsetWidth; bins[side].classList.add('got'); paint();
      c.wait(() => { if (!queue.length) { over = true; c.passed(c.starsFor(LIVES - lives), 'All sorted!', `${total} cards in the right place`, '🃏'); } else deal(); }, 330);
    }
    App.keys(c, { ArrowLeft: () => go(0), ArrowRight: () => go(1) });
    if (S.secs) c.every(() => { if (busy || over || document.getElementById('overlay')) return; left -= .1 / S.secs; bar.style.setProperty('--t', Math.max(0, left)); if (left <= 0) go(-1, true); }, 100);
    deal(); if (little) c.say([ASK[c.level], queue[0].say || queue[0].n]);
  } }));

  /* ========== Snap: be faster than the robot when two cards belong together ========== */
  const same = text => cards(text).map(x => ({ a: x.e, b: x.e, k: x.n })), pairs = text => text.split('|').map(x => { const [a, b] = x.split('='); return { a, b, k: b }; }), dots = max => Array.from({ length: max }, (_, i) => ({ a: `<b>${i + 1}</b>`, b: `<i class="fg-many">${'🔴'.repeat(i + 1)}</i>`, k: i + 1 })), abc = (a, b) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(a, b).split('').map(l => ({ a: `<b>${l}</b>`, b: `<b>${l.toLowerCase()}</b>`, k: l }));
  const tables = (...rows) => rows.flatMap(a => [2, 3, 4, 5, 6, 7, 8, 9].map(b => ({ a: `<b>${a} × ${b}</b>`, b: `<b>${a * b}</b>`, k: a * b }))), txt = (l, f) => l.map(([a, b]) => ({ a: `<b class="w">${a}</b>`, b: `<b class="w">${b}</b>`, k: f ? f(b) : b })), ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIV', 'XV', 'XIX', 'XX', 'XL', 'L', 'XC', 'C'], RVAL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 19, 20, 40, 50, 90, 100];
  const lang = l => () => App.langCards.filter(w => !/[1-9]|🔟/.test(w.e)).map(w => ({ a: `<b class="w">${w[l]}</b>`, b: w.e, k: w.e }));
  const PCT = txt([['½', '50 %'], ['¼', '25 %'], ['¾', '75 %'], ['⅒', '10 %'], ['⅕', '20 %'], ['⅖', '40 %'], ['⅗', '60 %'], ['⅘', '80 %']]), roman = txt(ROMAN.map((r, i) => [r, String(RVAL[i])])), COUNTRY = cards(EUROPE + '|' + ASIA + '|🇪🇬 Egypt|🇧🇷 Brazil|🇨🇦 Canada|🇦🇺 Australia|🇺🇸 USA|🇬🇧 United Kingdom').map(x => ({ a: x.e, b: `<b class="w">${x.n}</b>`, k: x.n }));
  const SNAP = {   // [name, cards, seconds the robot needs]
    aara: [['same animals', same('🐶 Dog|🐱 Cat|🐸 Frog|🦁 Lion|🐼 Panda|🐵 Monkey'), 4], ['same fruit', same('🍎 Apple|🍌 Banana|🍇 Grapes|🍓 Strawberry|🍊 Orange|🍐 Pear|🥝 Kiwi'), 3.6], ['number and dots to 5', dots(5), 4.6], ['who eats what?', pairs('🐰=🥕|🐵=🍌|🐭=🧀|🐶=🦴|🐻=🍯|🐱=🐟|🐼=🎋|🐿️=🌰'), 4.4], ['big A, small a', abc(0, 8), 4.2], ['same faces', same('😀 Happy|😢 Sad|😡 Angry|😴 Tired|😲 Surprised|🤪 Silly|😎 Cool|🥳 Party'), 3],
      ['number and dots to 10', dots(10), 4.4], ['picture and first letter', pairs('🍎=<b>A</b>|⚽=<b>B</b>|🐱=<b>C</b>|🐶=<b>D</b>|🐘=<b>E</b>|🐟=<b>F</b>|🦁=<b>L</b>|🌙=<b>M</b>|☀️=<b>S</b>|🌳=<b>T</b>'), 4], ['more letters', abc(8, 26), 3.6], ['Tamil letter and picture', () => App.TA.VOWELS.filter(v => v.word && v.ch !== 'ஈ' && v.ch !== 'ஐ').map(v => ({ a: `<b>${v.ch}</b>`, b: v.e, k: v.ch })), 4.4], ['plus to 5', () => [[1, 1], [1, 2], [2, 2], [3, 1], [3, 2], [4, 1], [1, 0]].map(([a, b]) => ({ a: `<b>${a} + ${b}</b>`, b: `<b>${a + b}</b>`, k: a + b })), 4.6], ['letters and numbers', [...abc(0, 26), ...dots(10)], 3.2]],
    aathvik: [['times 2 to 5', tables(2, 3, 4, 5), 4.2], ['flags', COUNTRY, 3.4], ['Roman numbers', roman, 3.8], ['times 6 to 9', tables(6, 7, 8, 9), 4], ['capital cities', txt(CAPITAL), 3.4], ['German words', lang('de'), 3], ['square numbers', txt(Array.from({ length: 12 }, (_, i) => [`${i + 1}²`, String((i + 1) ** 2)])), 3.4], ['fractions and percent', PCT, 3.4], ['French words', lang('fr'), 3], ['divide', () => [2, 3, 4, 5, 6, 7, 8, 9].flatMap(a => [3, 4, 6, 7, 8, 9].map(b => ({ a: `<b>${a * b} ÷ ${a}</b>`, b: `<b>${b}</b>`, k: b }))), 3.6], ['Spanish words', lang('es'), 2.6], ['numbers in every shape', [...tables(6, 7, 8, 9), ...roman.map(x => ({ ...x, k: +x.k })), ...Array.from({ length: 12 }, (_, i) => ({ a: `<b>${i + 1}²</b>`, b: `<b>${(i + 1) ** 2}</b>`, k: (i + 1) ** 2 }))], 3.2]]
  };
  KIDS.forEach(who => App.add({ who, id: 'flashsnap-' + who, title: 'Snap!', icon: '🫰', blurb: 'Faster than the robot', levels: SNAP[who].length, goal: i => SNAP[who][i][0], start(root, c) {
    const [, src, secs] = SNAP[who][c.level], list = typeof src === 'function' ? src() : src, little = who === 'aara', NEED = 7, ROBOT = little ? 5 : 4, pace = little ? 2300 : 2000; let you = 0, robot = 0, turn = 0, match = false, over = false, since = 0, timer = 0; const top = [null, null], next = bag(c, list);
    const status = c.el('div', 'status'), table = c.el('div', 'fg-snap'), piles = [0, 1].map(i => { const p = c.el('div', 'fg-spile'); p.innerHTML = `<div class="fg-card under" style="--k:2"></div><div class="fg-card under" style="--k:1"></div><div class="fg-card"></div><small>${i ? '🤖 Robot' : '🧒 You'}</small>`; table.append(p); return p; }), snap = button(c, 'fg-slap', 'SNAP!', () => press()), say = c.el('div', 'fg-say'); root.append(status, table, say, snap);
    const paint = () => { status.textContent = `🧒 ${stars(you, NEED)}   🤖 ${'🔩'.repeat(robot)}${'·'.repeat(ROBOT - robot)}`; snap.dataset.ok = match ? '1' : ''; };
    function lay(first) {
      if (over) return; clearTimeout(timer); const o = top[1 - turn], hit = !first && o && since > 0 && (Math.random() < .42 || since > 3); let x, side;
      if (hit) { x = o.x; side = 1 - o.side; } else { let g = 0; do { x = next(); } while (o && x.k === o.x.k && g++ < 60); side = c.rand(2); }
      const card = piles[turn].children[2]; top[turn] = { x, side }; card.innerHTML = `<span class="fg-e">${side ? x.b : x.a}</span>`; card.classList.remove('drop'); void card.offsetWidth; card.classList.add('drop'); c.tone(300, .04);
      turn = 1 - turn; match = !!o && x.k === o.x.k; since = match ? 0 : since + 1; if (match) snap.dataset.t = Date.now(); paint();
      timer = match ? c.wait(() => { robot++; match = false; piles[1].classList.add('win'); say.textContent = '🤖 Snap! I was faster'; c.tone(240, .2); paint(); after(); }, secs * 1000) : c.wait(() => lay(), pace);
    }
    function after() { if (robot >= ROBOT) { over = true; return c.wait(() => c.failed('The robot was faster', `You snapped ${you} of ${NEED}`, '🤖'), 900); } if (you >= NEED) { over = true; return c.wait(() => c.passed(robot === 0 ? 3 : robot <= 2 ? 2 : 1, 'Snap champion!', SNAP[who][c.level][0], '🫰'), 900); } c.wait(() => { piles.forEach(p => { p.classList.remove('win'); p.children[2].innerHTML = ''; }); top[0] = top[1] = null; say.textContent = ''; since = 1; lay(true); }, 1300); }
    function press() {
      if (over || !top[0] || !top[1]) return; snap.classList.remove('hit'); void snap.offsetWidth; snap.classList.add('hit');
      if (!match) { if (say.textContent.startsWith('🤖')) return; c.bad(); App.shake(table); say.textContent = 'Not a pair. Look again!'; if (!little && you) you--; paint(); return; }
      clearTimeout(timer); match = false; you++; c.good(); if (little) c.say('Snap!'); piles[0].classList.add('win'); say.textContent = '🎉 Your pair!'; paint(); after();
    }
    App.keys(c, { ' ': press }); c.wait(() => lay(true), 500); paint(); say.textContent = 'Press SNAP when the two cards belong together';
  } }));

  /* ========== What's Missing: look, remember, find ========== */
  const POOL = {
    aara: cards('🐶 Dog|🐱 Cat|🐸 Frog|🦁 Lion|🐘 Elephant|🐢 Turtle|🐝 Bee|🦋 Butterfly|🍎 Apple|🍌 Banana|🍓 Strawberry|🍕 Pizza|🍦 Ice cream|🥕 Carrot|⚽ Ball|🎈 Balloon|🧸 Teddy bear|🚗 Car|🚂 Train|⛵ Boat|🚀 Rocket|☀️ Sun|🌙 Moon|⭐ Star|🌳 Tree|🌸 Flower|🏠 House|🔑 Key|☂️ Umbrella|👟 Shoe|🎩 Hat|🥁 Drum'),
    aathvik: cards('🦊 Fox|🦝 Raccoon|🦡 Badger|🦦 Otter|🦥 Sloth|🦨 Skunk|🐺 Wolf|🐆 Leopard|🐅 Tiger|🐇 Rabbit|🔧 Spanner|🔨 Hammer|🪚 Saw|🔩 Bolt|🪛 Screwdriver|📎 Paper clip|✂️ Scissors|📐 Set square|🧭 Compass|🔭 Telescope|🔬 Microscope|🎻 Violin|🎸 Guitar|🎺 Trumpet|🎷 Saxophone|🥁 Drum|🚁 Helicopter|🚤 Speedboat|🛵 Scooter|🚜 Tractor|🥨 Pretzel|🥐 Croissant|🍩 Doughnut|🍪 Cookie')
  };
  /* [cards on the table, cards to find, kind, seconds to look (0 = as long as you like)] */
  const MISS = {
    aara: [[3, 1, 'gone', 0], [4, 1, 'gone', 0], [4, 2, 'where', 0], [5, 1, 'gone', 0], [5, 2, 'where', 0], [6, 1, 'gone', 0], [6, 2, 'gone', 0], [6, 3, 'where', 0], [8, 1, 'gone', 0], [6, 2, 'swap', 0], [8, 2, 'gone', 0], [8, 3, 'where', 0]],
    aathvik: [[6, 1, 'gone', 6], [6, 3, 'where', 6], [8, 2, 'gone', 8], [6, 2, 'swap', 6], [8, 4, 'where', 8], [10, 2, 'gone', 9], [8, 2, 'swap', 7], [10, 4, 'where', 10], [12, 3, 'gone', 11], [10, 2, 'swap', 8], [12, 5, 'where', 12], [12, 2, 'swap', 9]]
  };
  const MTEXT = { gone: n => (n > 1 ? `find the ${n} missing cards` : 'which card is missing?'), where: () => 'where was it?', swap: () => 'which two changed places?' };
  KIDS.forEach(who => App.add({ who, id: 'flashmissing-' + who, title: "What's Missing?", icon: '🔍', blurb: 'Look and remember', levels: MISS[who].length, goal: i => `${MISS[who][i][0]} cards: ${MTEXT[MISS[who][i][2]](MISS[who][i][1])}`, start(root, c) {
    const [n, find, kind, secs] = MISS[who][c.level], little = who === 'aara', ROUNDS = 5, deck = bag(c, POOL[who]); let round = 0, wrong = 0, sec = 0, tick = null;
    const status = c.el('div', 'status'), ask = c.el('div', 'prompt'), grid = c.el('div', 'fg-grid'), row = c.el('div', 'row fg-opts'); grid.style.setProperty('--c', n <= 4 ? n : n <= 6 ? 3 : n <= 8 ? 4 : n === 10 ? 5 : 4); grid.style.setProperty('--r', n <= 4 ? 1 : n <= 10 ? 2 : 3); root.append(status, ask, grid, row);
    function play() {
      const table = []; while (table.length < n) { const x = deck(); if (!table.includes(x)) table.push(x); } let order = table.slice(), busy = true; status.textContent = stars(round, ROUNDS); row.innerHTML = ''; grid.innerHTML = '';
      const els = new Map(); const lay = (list, fn) => { grid.innerHTML = ''; els.clear(); list.forEach((x, i) => { const b = flip(c, x, () => fn && fn(x, b, i)); b.classList.add('up'); els.set(x, b); grid.append(b); }); };
      lay(order, x => { if (busy === 'look' && little) c.say(x.n); }); busy = 'look'; ask.textContent = little ? 'Look at the cards' : `Remember these ${n} cards`; if (little && !round) c.say('Look at the cards');
      const ready = button(c, 'btn big on', secs ? `👀 ${secs}` : '👀 Ready', () => cover()); ready.dataset.ok = '1'; row.append(ready);
      if (secs) { sec = secs; clearInterval(tick); tick = c.every(() => { if (document.getElementById('overlay')) return; sec--; ready.textContent = `👀 ${sec}`; if (sec <= 0) cover(); }, 1000); }
      function cover() {
        if (busy !== 'look') return; busy = true; clearInterval(tick); row.innerHTML = ''; c.tone(420, .06); [...grid.children].forEach(b => b.classList.remove('up')); ask.textContent = '…'; c.wait(() => ({ gone, where, swap })[kind](), 750);
      }
      const win = () => { round++; status.textContent = stars(round, ROUNDS); c.good(); c.wait(() => (round < ROUNDS ? play() : c.passed(c.starsFor(wrong, 3), 'What a memory!', `${n} cards each time`, '🔍')), 1100); };
      const miss = b => { wrong++; c.bad(); App.shake(b); if (!little && wrong >= 6) { busy = true; c.wait(() => c.failed('Too many mistakes', `${round} of ${ROUNDS} rounds`, '🔍'), 600); } };
      function gone() {
        const out = c.shuffle(table).slice(0, find), rest = c.shuffle(table.filter(x => !out.includes(x))); lay(rest); for (let k = 0; k < find; k++) grid.append(c.el('div', 'fg-hole', '?')); let left = out.length; busy = false;
        ask.textContent = find > 1 ? `Which ${find} cards are missing?` : 'Which card is missing?'; if (little) c.say(find > 1 ? 'Which two cards are missing?' : 'Which card is missing?'); const decoys = []; while (decoys.length < (little ? 2 : 3) + (find > 1 ? 1 : 0)) { const x = deck(); if (!table.includes(x) && !decoys.includes(x)) decoys.push(x); }
        c.shuffle([...out, ...decoys]).forEach(x => { const b = button(c, 'fg-pick', face(x), () => { if (busy || b.disabled) return; if (little) c.say(x.n); if (!out.includes(x)) return miss(b); b.disabled = true; b.dataset.ok = ''; const h = grid.querySelector('.fg-hole'), f = flip(c, x); f.classList.add('up', 'won'); h.replaceWith(f); if (!--left) { busy = true; win(); } else c.tone(660, .1); }); b.dataset.ok = out.includes(x) ? '1' : ''; row.append(b); });
      }
      function where() {
        const asks = c.shuffle(table).slice(0, find); let k = 0; const show = () => { const x = asks[k]; ask.innerHTML = `Where is <span class="fg-ask">${x.e}</span> ?`; if (little) c.say(`Where is the ${x.n.toLowerCase()}?`); els.forEach((b, y) => { b.dataset.ok = y === x ? '1' : ''; }); };
        els.forEach((b, x) => { b.onclick = () => { if (busy || b.classList.contains('up')) return; if (x !== asks[k]) { b.classList.add('up'); busy = true; miss(b); c.wait(() => { b.classList.remove('up'); if (wrong < 6 || little) busy = false; }, 900); return; } b.classList.add('up', 'won'); b.dataset.ok = ''; k++; c.tone(520 + k * 80, .1); if (k === asks.length) { busy = true; els.forEach(y => y.classList.add('up')); win(); } else show(); }; }); busy = false; show();
      }
      function swap() {
        const [p, q] = c.shuffle(order.map((_, i) => i)).slice(0, 2), moved = [order[p], order[q]]; [order[p], order[q]] = [order[q], order[p]]; let got = 0; busy = false; ask.textContent = 'Which two cards changed places?'; if (little) c.say('Which two cards changed places?');
        lay(order, (x, b) => { if (busy || b.classList.contains('won')) return; if (!moved.includes(x)) return miss(b); b.classList.add('won'); b.dataset.ok = ''; got++; c.tone(560, .1); if (got === 2) { busy = true; win(); } }); els.forEach((b, x) => { b.dataset.ok = moved.includes(x) ? '1' : ''; });
      }
    }
    play();
  } }));

  /* ========== Card Battle ========== */
  const SIZE = cards('🐜 Ant|🐝 Bee|🐭 Mouse|🐱 Cat|🐶 Dog|🐑 Sheep|🦁 Lion|🐴 Horse|🐘 Elephant|🐋 Whale'), dotCard = n => ({ e: `<i class="fg-many">${'🔴'.repeat(n)}</i>`, n: '', v: n, say: NUMBER[n - 1] }), numCard = n => ({ e: `<b class="fg-num">${n}</b>`, n: '', v: n, say: NUMBER[n - 1] || String(n) }), beasts = SIZE.map((x, i) => ({ ...x, v: i, say: x.n }));
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
  /* Aaradhana: beat the robot's card with one from your hand. row = all robot cards lie open and every card can be used once. */
  const DUEL = [['more dots wins', range(5, dotCard)], ['more dots wins, to 10', range(10, dotCard)], ['the bigger number wins', range(10, numCard)], ['the bigger animal wins', beasts], ['the smaller number wins', range(10, numCard), 'less'], ['beat 3 cards', range(6, dotCard), 'row', 3], ['the smaller animal wins', beasts, 'less'], ['beat 4 cards', range(10, numCard), 'row', 4], ['numbers to 20', range(20, numCard)], ['beat 4 animals', beasts, 'row', 4], ['numbers to 20, smaller wins', range(20, numCard), 'less'], ['beat 5 cards', range(20, numCard), 'row', 5]];
  App.add({ who: 'aara', id: 'flashbattle-aara', title: 'Card Battle', icon: '⚔️', blurb: 'Beat the robot’s card', levels: DUEL.length, goal: i => DUEL[i][0], start(root, c) {
    const [name, deck, kind = 'more', size] = DUEL[c.level], row = kind === 'row', less = kind === 'less', ROUNDS = row ? size : 7, beats = (a, b) => (less ? a.v < b.v : a.v > b.v); let round = 0, wrong = 0, busy = false;
    const status = c.el('div', 'status'), ask = c.el('div', 'prompt', row ? 'Beat every card of the robot' : /animal/.test(name) ? (less ? 'Which animal is smaller?' : 'Which animal is bigger?') : less ? 'Which number is smaller?' : 'Which card has more?'), robot = c.el('div', 'fg-line robot'), arena = c.el('div', 'fg-vs', '🤖 ⚔️ 🧒'), hand = c.el('div', 'fg-line hand'); root.append(status, ask, robot, arena, hand);
    const put = (x, fn) => { const b = button(c, 'fg-pick', face(x), fn); b.setAttribute('aria-label', x.say); return b; }, tell = x => c.say(x.say), end = () => c.passed(c.starsFor(wrong), 'You beat the robot!', name, '🏆');
    if (row) {
      let foes, mine; for (let g = 0; g < 400; g++) { foes = c.shuffle(deck.slice(0, -1)).slice(0, size).sort((a, b) => a.v - b.v); mine = []; const free = deck.filter(x => !foes.includes(x)); for (const f of foes.slice().reverse()) { const o = free.filter(x => x.v > f.v && !mine.includes(x)); if (!o.length) break; mine.push(c.pick(o.slice(0, 2 + (c.level > 9)))); } if (mine.length === size) break; }
      const order = c.shuffle(foes); mine = c.shuffle(mine); if (mine.length < size) { mine = foes.map((_, i) => deck[deck.length - 1 - i]); }
      const slots = order.map(f => { const s = c.el('div', 'fg-slot'), b = put(f, () => choose(f, s, b)); s.append(b); robot.append(s); return { f, s, b }; }); let sel = null; const used = new Set();
      const handB = mine.map(x => { const b = put(x, () => { if (b.disabled) return; sel = x; handB.forEach(y => y.classList.toggle('sel', y === b)); tell(x); mark(); }); hand.append(b); return b; });
      /* the clever way: always use the smallest card that still wins */
      function mark() { const free = mine.filter(x => !used.has(x)).sort((a, b) => a.v - b.v), open = slots.filter(s => !s.done).sort((a, b) => a.f.v - b.f.v), good = open[open.length - 1], mineTop = free[free.length - 1]; handB.forEach((b, i) => { b.dataset.ok = !sel && mine[i] === mineTop ? '1' : ''; }); slots.forEach(s => { s.b.dataset.ok = sel && s === (sel === mineTop ? good : null) ? '1' : ''; }); status.textContent = stars(used.size, size); }
      function choose(f, s, b) {
        const slot = slots.find(o => o.s === s); if (slot.done || !sel) { if (!sel) { App.shake(hand); c.say('Choose your card first'); } return; } if (sel.v <= f.v) { wrong++; c.bad(); App.shake(b); return tell(f); }
        const x = sel, h = handB[mine.indexOf(x)]; slot.done = x; used.add(x); h.disabled = true; h.classList.remove('sel'); const over = c.el('div', 'fg-pick mini'); over.innerHTML = face(x); s.append(over); s.classList.add('won'); sel = null; c.tone(500 + used.size * 80, .1);
        const left = mine.filter(y => !used.has(y)).sort((p, q) => p.v - q.v), open = slots.filter(o => !o.done).map(o => o.f.v).sort((p, q) => p - q);
        if (!left.length) { c.good(); return c.wait(end, 900); }
        if (left.some((y, i) => y.v <= open[i])) { wrong++; ask.textContent = 'Hmm, now one card is too small. Take a card back!'; c.say('One card is too small now. Take a card back'); back.hidden = false; }
        mark();
      }
      const back = button(c, 'btn', '↩️ Take all back', () => { used.clear(); sel = null; slots.forEach(s => { s.done = null; s.s.classList.remove('won'); const m = s.s.querySelector('.mini'); if (m) m.remove(); }); handB.forEach(b => { b.disabled = false; }); back.hidden = true; ask.textContent = 'Beat every card of the robot'; mark(); }); back.hidden = true; root.append(back); mark(); c.say('Beat every card of the robot'); return;
    }
    function deal() {
      busy = false; status.textContent = stars(round, ROUNDS); robot.innerHTML = hand.innerHTML = ''; const inner = deck.slice(less ? 1 : 0, less ? undefined : -1), foe = c.pick(inner), win = c.shuffle(deck.filter(x => beats(x, foe))).slice(0, 1), lose = c.shuffle(deck.filter(x => x !== foe && !beats(x, foe))), hands = c.shuffle([...win, ...lose.slice(0, 2)]); while (hands.length < 3) { const x = c.pick(deck.filter(y => y !== foe && !hands.includes(y))); if (!x) break; hands.push(x); }
      robot.append(put(foe, () => tell(foe))); hands.forEach(x => { const b = put(x, () => { if (busy) return; if (!beats(x, foe)) { wrong++; c.bad(); App.shake(b); return tell(x); } busy = true; b.classList.add('won'); robot.firstChild.classList.add('lost'); round++; status.textContent = stars(round, ROUNDS); c.good(); tell(x); c.wait(() => (round < ROUNDS ? deal() : end()), 1200); }); b.dataset.ok = beats(x, foe) ? '1' : ''; hand.append(b); });
      if (!round) c.say(ask.textContent);
    }
    deal();
  } });

  /* Aathvik: like a quartet game. Choose the value in which your card is probably better. The values are typical ones, rounded. */
  const STAT = {
    animals: { name: 'animals', v: [['💨', 'Top speed', 'km/h'], ['⚖️', 'Weight', 'kg'], ['🎂', 'Lives up to', 'years'], ['🥚', 'Babies or eggs', '']], c: [['🐘', 'African elephant', 40, 6000, 65, 1], ['🐋', 'Blue whale', 37, 140000, 85, 1], ['🐆', 'Cheetah', 110, 50, 12, 4], ['🦁', 'Lion', 80, 190, 14, 3], ['🐅', 'Tiger', 60, 220, 15, 3], ['🦒', 'Giraffe', 55, 1200, 25, 1], ['🐻', 'Brown bear', 50, 300, 25, 2], ['🦘', 'Kangaroo', 60, 70, 20, 1], ['🐎', 'Horse', 70, 500, 28, 1], ['🐇', 'Rabbit', 45, 2, 9, 6], ['🐧', 'Emperor penguin', 9, 30, 20, 1], ['🐊', 'Nile crocodile', 30, 500, 60, 50], ['🐢', 'Green turtle', 35, 150, 70, 110], ['🦈', 'Great white shark', 50, 1100, 70, 8], ['🐬', 'Dolphin', 35, 300, 45, 1], ['🐺', 'Wolf', 60, 40, 8, 5], ['🦛', 'Hippo', 30, 1500, 45, 1], ['🦍', 'Gorilla', 40, 160, 35, 1], ['🐭', 'House mouse', 13, .02, 2, 6], ['🐌', 'Garden snail', .05, .01, 5, 80], ['🦅', 'Golden eagle', 240, 5, 25, 2]] },
    planets: { name: 'planets', v: [['📏', 'Diameter', 'km'], ['☀️', 'Distance to the Sun', 'million km'], ['🗓️', 'One year', 'Earth days'], ['🏋️', 'Gravity', 'm/s²']], c: [['☿️', 'Mercury', 4879, 58, 88, 3.7], ['♀️', 'Venus', 12104, 108, 225, 8.9], ['🌍', 'Earth', 12756, 150, 365, 9.8], ['🔴', 'Mars', 6792, 228, 687, 3.7], ['🟠', 'Jupiter', 142984, 779, 4331, 23.1], ['🪐', 'Saturn', 120536, 1432, 10747, 9], ['🧊', 'Uranus', 51118, 2867, 30589, 8.7], ['🔵', 'Neptune', 49528, 4515, 59800, 11], ['⚪', 'Pluto (dwarf planet)', 2376, 5906, 90560, .7]] },
    countries: { name: 'countries', v: [['🗺️', 'Area', 'thousand km²'], ['👥', 'People', 'million'], ['⛰️', 'Highest mountain', 'm']], c: [['🇩🇪', 'Germany', 358, 84, 2962], ['🇮🇳', 'India', 3287, 1450, 8586], ['🇫🇷', 'France', 551, 68, 4806], ['🇪🇸', 'Spain', 506, 49, 3715], ['🇬🇧', 'United Kingdom', 244, 69, 1345], ['🇳🇴', 'Norway', 385, 5.6, 2469], ['🇨🇭', 'Switzerland', 41, 9, 4634], ['🇯🇵', 'Japan', 378, 124, 3776], ['🇨🇳', 'China', 9597, 1410, 8849], ['🇺🇸', 'USA', 9834, 340, 6190], ['🇨🇦', 'Canada', 9985, 41, 5959], ['🇧🇷', 'Brazil', 8510, 212, 2995], ['🇦🇺', 'Australia', 7692, 27, 2228], ['🇪🇬', 'Egypt', 1002, 107, 2629], ['🇿🇦', 'South Africa', 1221, 63, 3450], ['🇰🇪', 'Kenya', 580, 55, 5199], ['🇦🇷', 'Argentina', 2780, 46, 6961], ['🇲🇽', 'Mexico', 1964, 130, 5636], ['🇳🇵', 'Nepal', 147, 30, 8849], ['🇱🇰', 'Sri Lanka', 66, 22, 2524], ['🇮🇸', 'Iceland', 103, .4, 2110]] }
  };
  /* [deck, how often the robot picks its best value, rounds] */
  const WAR = [['animals', .1, 7], ['countries', .1, 7], ['planets', .1, 7], ['animals', .35, 9], ['countries', .35, 9], ['planets', .35, 9], ['animals', .6, 9], ['countries', .6, 9], ['planets', .6, 9], ['animals', .8, 11], ['countries', .8, 11], ['planets', .8, 11]], ROB = p => (p < .3 ? 'sleepy robot' : p < .5 ? 'clever robot' : p < .7 ? 'smart robot' : 'master robot');
  App.add({ who: 'aathvik', id: 'flashbattle-aathvik', title: 'Card Battle', icon: '⚔️', blurb: 'Animals, planets, countries', levels: WAR.length, goal: i => `${WAR[i][0]}, ${ROB(WAR[i][1])}`, start(root, c) {
    const [d, skill, ROUNDS] = WAR[c.level], D = STAT[d], num = v => v.toLocaleString('en-GB', { maximumFractionDigits: 2 }), order = D.v.map((_, k) => D.c.map(x => x[k + 2]).sort((a, b) => a - b)), rank = (x, k) => (order[k].filter(v => v < x[k + 2]).length + order[k].filter(v => v <= x[k + 2]).length) / 2 / order[k].length; let you = 0, robot = 0, round = 0, mineTurn = true;
    const status = c.el('div', 'status'), ask = c.el('div', 'prompt'), table = c.el('div', 'fg-war'), foot = c.el('div', 'row'); root.append(status, ask, table, foot); const deck = bag(c, D.c);
    const card = (x, mine) => { const el = c.el('div', 'fg-stat' + (mine ? '' : ' foe')); el.innerHTML = `<div class="fg-top"><span>${x[0]}</span><b>${x[1]}</b></div>`; D.v.forEach(([e, n, u], k) => { const b = button(c, 'fg-val', `<span>${e} ${n}</span><b>${num(x[k + 2])} <small>${u}</small></b>`, () => pick(k)); b.disabled = !mine || !mineTurn; el.append(b); }); return el; }; let a, b, A, B, locked = false;
    function deal() {
      locked = false; a = deck(); do { b = deck(); } while (b === a); status.textContent = `Round ${round + 1} of ${ROUNDS} · 🧒 ${you} : ${robot} 🤖`; table.innerHTML = foot.innerHTML = ''; A = card(a, true); B = card(b, false); B.classList.add('hid'); table.append(A, B); ask.textContent = mineTurn ? 'Which value beats the hidden card?' : 'The robot is choosing …';
      if (mineTurn) { [...A.querySelectorAll('.fg-val')].forEach((v, k) => { v.dataset.ok = a[k + 2] > b[k + 2] || D.v.every((_, j) => a[j + 2] <= b[j + 2]) && k === 0 ? '1' : ''; }); } else c.wait(() => { const ks = D.v.map((_, k) => k); pick(Math.random() < skill ? ks.sort((p, q) => rank(b, q) - rank(b, p))[0] : c.pick(ks)); }, 1100);
    }
    function pick(k) {
      if (locked) return; locked = true; const x = a[k + 2], y = b[k + 2], r = Math.sign(x - y); B.classList.remove('hid'); [A, B].forEach((el, i) => { [...el.querySelectorAll('.fg-val')].forEach((v, j) => { v.disabled = true; v.dataset.ok = ''; v.classList.toggle('hot', j === k); }); el.classList.toggle('won', i ? r < 0 : r > 0); });
      round++; if (r > 0) { you++; c.good(); } else if (r < 0) { robot++; c.bad(); } ask.textContent = `${D.v[k][1]}: ${r > 0 ? 'your card wins! 🎉' : r < 0 ? 'the robot wins 🤖' : 'a draw'}`; status.textContent = `Round ${round} of ${ROUNDS} · 🧒 ${you} : ${robot} 🤖`; mineTurn = !mineTurn;   // taking turns, so nobody only watches
      const last = round >= ROUNDS, nx = button(c, 'btn big on', last ? '🏁' : '▶', () => { if (!last) return deal(); you > robot ? c.passed(you - robot >= 4 ? 3 : you - robot >= 2 ? 2 : 1, 'You won the battle!', `${you} : ${robot} against the ${ROB(skill)}`, '🏆') : c.failed(you === robot ? 'A draw' : 'The robot won', `${you} : ${robot}. Look for values that are special for your card`, '🤖'); }); nx.dataset.ok = '1'; foot.append(nx);
    }
    deal();
  } });

  /* ========== My Own Cards: picture (emoji, photo or drawing), a word and your own voice. Kept on this device only. ========== */
  const box = (() => {
    let db = null; const open = () => db || (db = new Promise((ok, no) => { const r = indexedDB.open('vjgc-cards', 1); r.onupgradeneeded = () => r.result.createObjectStore('cards', { keyPath: 'id' }); r.onsuccess = () => { r.result.onclose = r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); }; r.onerror = () => no(r.error); }).catch(e => { db = null; throw e; }));
    const once = (m, fn) => open().then(d => new Promise((ok, no) => { const t = d.transaction('cards', m), q = fn(t.objectStore('cards')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); })), run = (m, fn) => once(m, fn).catch(() => { db = null; return once(m, fn); });
    return { all: () => run('readonly', s => s.getAll()), put: x => run('readwrite', s => s.put(x)), drop: id => run('readwrite', s => s.delete(id)) };
  })();
  const EMO = '🐶 🐱 🐰 🐼 🦁 🐸 🐵 🦄 🐝 🦋 🐢 🐬 🍎 🍌 🍓 🍕 🍦 🍪 🥕 🧁 🏠 🌳 🌸 🌈 ☀️ 🌙 ⭐ ❄️ ⚽ 🏏 🎈 🎸 🚗 🚂 ✈️ 🚀 🚲 🛹 👑 💎 📚 ✏️ 🧸 🎁 👩 👨 👵 👴 👶 ❤️'.split(' ');
  async function shrink(file) { const url = URL.createObjectURL(file); try { const i = new Image(); i.src = url; await i.decode(); const S = 480, k = Math.max(S / i.naturalWidth, S / i.naturalHeight), v = document.createElement('canvas'); v.width = v.height = S; v.getContext('2d').drawImage(i, (S - i.naturalWidth * k) / 2, (S - i.naturalHeight * k) / 2, i.naturalWidth * k, i.naturalHeight * k); return v.toDataURL('image/jpeg', .84); } finally { URL.revokeObjectURL(url); } }
  const safe = t => t.replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);
  KIDS.forEach(who => App.add({ who, id: 'flashmaker-' + who, title: 'My Own Cards', icon: '🎨', blurb: 'Photo, word and your voice', start(root, c) {
    let list = [], take = null; const shot = x => (x.img ? `<img src="${x.img}" alt="">` : `<span class="fg-e">${x.e}</span>`), mine = () => list.filter(x => x.who === who);
    async function hear(x) { if (!x.wav) { if (x.n) c.say(x.n); return; } try { Voice.stop(); const a = Voice.context(); if (a.state !== 'running') a.resume(); const s = a.createBufferSource(); s.buffer = await a.decodeAudioData(x.wav.slice(0)); s.connect(a.destination); if (c.alive()) s.start(); } catch (e) { /* unreadable */ } }
    async function shelf(note) {
      try { list = await box.all(); } catch (e) { note = 'The cards could not be opened'; } if (!c.alive()) return; root.innerHTML = ''; const my = mine().sort((a, b) => b.id - a.id), grid = c.el('div', 'fg-shelf'), row = c.el('div', 'row');
      root.append(c.el('div', 'prompt', note || (my.length ? `My cards: ${my.length}` : 'Make your first card!')), row, grid); const add = button(c, 'btn big on', '➕ New card', () => edit({ id: Date.now(), who, e: c.pick(EMO), n: '', img: '', wav: null })); row.append(add);
      if (my.length >= 3) row.append(button(c, 'btn big', '▶ Play', () => play(c.shuffle(my)))); my.forEach(x => { const b = button(c, 'fg-pick', `${shot(x)}<span class="fg-n">${safe(x.n)}</span>`, () => { hear(x); card(x); }); grid.append(b); });
    }
    function card(x) { root.innerHTML = ''; const big = button(c, 'fg-own', `${shot(x)}<b>${safe(x.n)}</b>`, () => hear(x)), row = c.el('div', 'row'); let sure = false; const del = button(c, 'btn big', '🗑️', async () => { if (!sure) { sure = true; del.textContent = '🗑️ ?'; return; } await box.drop(x.id); shelf('Card thrown away'); }); row.append(button(c, 'btn big', '◀', () => shelf()), button(c, 'btn big', '🔊', () => hear(x)), button(c, 'btn big', '✏️', () => edit(x)), del); root.append(c.el('div', 'status', 'Tap the card to hear it'), big, row); }
    function edit(from) {
      const x = { ...from }; root.innerHTML = ''; const wrap = c.el('div', 'fg-edit'), pic = c.el('div', 'fg-own'), side = c.el('div', 'fg-tools'), kinds = c.el('div', 'row'), panel = c.el('div', 'fg-panel'), word = c.el('input', 'fg-word'), voice = c.el('div', 'row'), foot = c.el('div', 'row'), msg = c.el('div', 'status', 'Choose a picture'), photo = c.el('input'); photo.type = 'file'; photo.accept = 'image/*'; photo.hidden = true;
      word.type = 'text'; word.maxLength = 24; word.placeholder = 'Write the word'; word.value = x.n; word.autocomplete = 'off'; word.setAttribute('aria-label', 'word on the card'); const show = () => { pic.innerHTML = `${shot(x)}<b>${safe(x.n) || '&nbsp;'}</b>`; ok.disabled = !(x.n.trim() || x.wav); ok.dataset.ok = ok.disabled ? '' : '1'; rec.classList.toggle('has', !!x.wav); play.disabled = !x.wav; };
      const kind = (t, fn) => { const b = button(c, 'btn', t, () => { [...kinds.children].forEach(y => y.classList.toggle('on', y === b)); wrap.classList.toggle('drawing', fn === draw); fn(); }); kinds.append(b); return b; };
      const emo = kind('😀 Picture', () => { panel.innerHTML = ''; const g = c.el('div', 'fg-emo'); EMO.forEach(e => g.append(button(c, '', e, () => { x.e = e; x.img = ''; c.tone(560, .05); show(); }))); panel.append(g); }); kind('📷 Photo', () => { panel.innerHTML = ''; panel.append(button(c, 'btn big', '📷', () => photo.click()), c.el('div', 'status', 'Take a photo or choose one. It stays on this device.')); }); kind('🖍️ Draw', draw);
      photo.onchange = async () => { const f = photo.files[0]; photo.value = ''; if (!f) return; try { x.img = await shrink(f); if (c.alive()) show(); } catch (e) { msg.textContent = 'This picture could not be opened'; } };
      function draw() {
        panel.innerHTML = ''; const v = c.el('canvas', 'fg-draw'), S = 480, g = v.getContext('2d'), INK = ['#1e1b4b', '#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#ec4899']; v.width = v.height = S; g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 16; let last = null, ink = INK[0]; const at = e => { const r = v.getBoundingClientRect(); return [(e.clientX - r.left) * S / r.width, (e.clientY - r.top) * S / r.height]; };
        const line = p => { g.strokeStyle = ink; g.beginPath(); g.moveTo(...last); g.lineTo(p[0] + .01, p[1]); g.stroke(); last = p; }; v.addEventListener('pointerdown', e => { e.preventDefault(); try { v.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ } last = at(e); line(last); }); v.addEventListener('pointermove', e => { if (last) line(at(e)); }); const up = () => { if (!last) return; last = null; x.img = v.toDataURL('image/png'); show(); }; v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
        panel.append(v, App.picker(c, INK, i => { ink = INK[i]; }, { swatch: true, label: 'colour' }).row);
      }
      word.oninput = () => { x.n = word.value; show(); }; const rec = button(c, 'mv-mic small', '<i></i>', async () => {
        if (take) return take.stop(); Voice.stop(); take = App.recorder({ pause: 1200, onStart: () => { if (c.alive()) msg.textContent = 'Say the word now'; }, onLevel: () => {} }); rec.classList.add('rec'); msg.textContent = 'One moment …'; const r = await take.done; take = null; if (!c.alive()) return; rec.classList.remove('rec');
        if (r.wav) { x.wav = r.wav; msg.textContent = 'That is your voice!'; show(); hear(x); } else msg.textContent = r.problem === 'blocked' ? 'The microphone is not allowed. Ask mum or dad.' : r.problem === 'silent' ? 'I could not hear you. Try again.' : 'That did not work. Try again.'; }); rec.setAttribute('aria-label', 'record my voice');
      const play = button(c, 'btn', '🔊', () => hear(x)), ok = button(c, 'btn big on', '✔ Save', async () => { ok.disabled = true; x.n = x.n.trim(); try { await box.put(x); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); c.good(); shelf('New card!'); } catch (e) { ok.disabled = false; msg.textContent = 'The card could not be saved. Is the storage full?'; } });
      voice.append(rec, play); foot.append(button(c, 'btn big', '◀', () => shelf()), ok); side.append(kinds, panel, word, voice); wrap.append(pic, side); root.append(msg, wrap, foot, photo); emo.click(); show();
    }
    /* hear a card, find it */
    function play(all) {
      const ROUNDS = Math.min(8, all.length * 2); let n = 0, last = null; root.innerHTML = ''; const status = c.el('div', 'status'), ear = button(c, 'pop-ask', '🔊', () => ask()), grid = c.el('div', 'fg-shelf big'); let x; const ask = () => hear(x); root.append(status, ear, grid, button(c, 'btn', '◀ My cards', () => shelf()));
      const next = () => { status.textContent = stars(n, ROUNDS); do { x = c.pick(all); } while (x === last && all.length > 1); last = x; grid.innerHTML = ''; let done = false; ear.innerHTML = x.wav ? '🔊' : safe(x.n); c.shuffle([x, ...c.shuffle(all.filter(y => y !== x)).slice(0, 3)]).forEach(y => { const b = button(c, 'fg-pick', shot(y), () => { if (done) return; if (y !== x) { c.bad(); App.shake(b); return hear(y); } done = true; b.classList.add('won'); c.good(); n++; c.wait(() => (n < ROUNDS ? next() : (c.win('You know all your cards!', `${ROUNDS} right`, () => play(c.shuffle(mine()))))), 900); }); b.dataset.ok = y === x ? '1' : ''; grid.append(b); }); ask(); }; next();
    }
    c.leave(() => { if (take) take.stop(); }); shelf();
  } }));

  App.voiced.push(() => ({ en: ['Snap!', 'Look at the cards', 'Which card is missing?', 'Which two cards are missing?', ...POOL.aara.map(x => `Where is the ${x.n.toLowerCase()}?`), 'Which two cards changed places?', 'Which card has more?', 'Which number is smaller?', 'Which animal is bigger?', 'Which animal is smaller?', 'Beat every card of the robot', 'Choose your card first', 'One card is too small now. Take a card back',
    ...NUMBER, ...Array.from({ length: 10 }, (_, i) => String(i + 11)), ...ASK, ...SORT.aara.flatMap(s => s.names || []), ...SIZE.map(x => x.n), ...POOL.aara.map(x => x.n)] }));
})();
