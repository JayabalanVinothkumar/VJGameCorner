/* Games for a 10-year-old: speed maths, words, geography, strategy and arcade. Every game has levels. */
(() => {
  const who = 'aathvik', { keys, near, shake } = App;

  /* ---------- Maths Sprint: 12 sums a level, against the clock ---------- */
  const add = (c, m) => { const a = 2 + c.rand(m - 2), b = 1 + c.rand(m - a); return [`${a} + ${b}`, a + b]; }, sub = (c, m) => { const a = Math.ceil(m / 3) + c.rand(Math.floor(m * 2 / 3)), b = 1 + c.rand(a - 1); return [`${a} − ${b}`, a - b]; };
  const mul = (c, t, m = 10) => { const a = c.pick(t), b = 2 + c.rand(m - 1); return c.rand(2) ? [`${a} × ${b}`, a * b] : [`${b} × ${a}`, a * b]; }, div = (c, t, m = 10) => { const a = c.pick(t), b = 2 + c.rand(m - 1); return [`${a * b} ÷ ${a}`, b]; };
  const SUMS = [['plus up to 20', 60, c => add(c, 20)], ['minus up to 20', 60, c => sub(c, 20)], ['times 2, 5 and 10', 60, c => mul(c, [2, 5, 10])], ['plus and minus to 50', 65, c => c.rand(2) ? add(c, 50) : sub(c, 50)], ['times 3 and 4', 60, c => mul(c, [3, 4])],
    ['plus up to 100', 70, c => add(c, 100)], ['divide by 2, 5, 10', 60, c => div(c, [2, 5, 10])], ['times 6 and 7', 60, c => mul(c, [6, 7])], ['minus up to 100', 75, c => sub(c, 100)], ['times 8 and 9', 60, c => mul(c, [8, 9])],
    ['divide by 3 to 9', 65, c => div(c, [3, 4, 6, 7, 8, 9])], ['find the hidden number', 75, c => { const [q, s] = add(c, 60), [a, b] = q.split(' + '); return c.rand(2) ? [`${a} + ? = ${s}`, +b] : [`${s} − ? = ${a}`, +b]; }], ['times 11 and 12', 65, c => mul(c, [11, 12], 12)], ['up to 500', 90, c => c.rand(2) ? add(c, 500) : sub(c, 500)],
    ['two steps', 85, c => { const a = 2 + c.rand(8), b = 2 + c.rand(8), d = 1 + c.rand(20); return c.rand(2) ? [`${a} × ${b} + ${d}`, a * b + d] : [`${d} + ${a} × ${b}`, a * b + d]; }], ['square numbers', 60, c => { const a = 2 + c.rand(14); return [`${a}²`, a * a]; }], ['big times', 100, c => { const a = 11 + c.rand(39), b = 2 + c.rand(8); return [`${a} × ${b}`, a * b]; }],
    ['brackets first', 90, c => { const a = 2 + c.rand(9), b = 2 + c.rand(9), d = 2 + c.rand(8); return [`(${a} + ${b}) × ${d}`, (a + b) * d]; }], ['percent', 90, c => { const p = c.pick([10, 20, 25, 50]), n = c.pick([40, 60, 80, 100, 120, 200, 240]); return [`${p}% of ${n}`, p * n / 100]; }], ['everything', 80, c => c.pick([() => mul(c, [6, 7, 8, 9, 12], 12), () => div(c, [6, 7, 8, 9]), () => add(c, 300), () => sub(c, 200)])()]];
  App.add({ who, id: 'maths', title: 'Maths Sprint', icon: '➗', blurb: '20 kinds of sums', levels: SUMS.length, goal: i => `12 sums, ${SUMS[i][0]}`, start(root, c) {
    const [name, time, make] = SUMS[c.level], NEED = 12; let done = 0, left = time, skips = 0, answer, typed = '', last = '', over = false;
    const status = c.el('div', 'status'), bar = c.el('div', 'progress'), q = c.el('div', 'word sum'), box = c.el('div', 'prompt answer'), pad = c.el('div', 'keys numpad'); bar.append(c.el('i')); root.append(status, bar, q, box, pad);
    function question() { let t; do { t = make(c); } while (t[0] === last); [last, answer] = t; typed = ''; box.textContent = '?'; q.textContent = t[0]; q.dataset.answer = answer; }
    const show = () => { status.textContent = `⏱ ${left}s · ${done} of ${NEED} · ${name}`; bar.firstChild.style.width = 100 * done / NEED + '%'; };
    function press(k) {
      if (over) return; if (k === '⌫') typed = typed.slice(0, -1); else if (k === 'Skip') { skips++; left = Math.max(1, left - 3); c.bad(); question(); show(); return; } else typed = (typed + k).slice(0, 5); box.textContent = typed || '?';
      if (typed === String(answer)) { done++; c.good(); show(); if (done >= NEED) { over = true; return c.wait(() => c.passed(left >= time * .5 ? 3 : left >= time * .25 ? 2 : 1, 'Sprint finished!', `${left} seconds left`), 400); } question(); } else if (typed.length >= String(answer).length) shake(box);
    }
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'Skip'].forEach(k => { const b = c.el('button', 'key', k); b.type = 'button'; b.onclick = () => press(k); pad.append(b); });
    c.on(window, 'keydown', e => { if (document.getElementById('overlay')) return; if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('⌫'); });
    c.every(() => { if (over || document.getElementById('overlay')) return; left--; show(); if (left <= 0) { over = true; c.failed('Time!', `${done} of ${NEED} solved`, '⏱'); } }, 1000); show(); question();
  }});

  /* ---------- word bank, short to long ---------- */
  const WORDS = `MOON:Lights up the night|FROG:Green and jumps|KING:Wears a crown|SNOW:White and cold|DRUM:You hit it to make music|LION:King of the jungle|NEST:Home of a bird|CAVE:A hole in a mountain|GOLD:Shiny yellow metal|WOLF:Howls at night|KITE:Flies on a string|DESK:You write on it
TIGER:Big cat with stripes|OCEAN:Bigger than a sea|ROBOT:A machine that works for you|PIANO:88 black and white keys|CLOUD:Rain comes from it|EARTH:Our planet|HONEY:Made by bees|QUEEN:The strongest chess piece|TRAIN:Runs on rails|LEMON:Yellow and sour|EAGLE:Bird with sharp eyes|CHESS:Game with 32 pieces
PLANET:Goes around a star|MAGNET:Attracts iron|ISLAND:Land with water all around|FOSSIL:Trace of life kept in rock|ROCKET:Flies into space|DRAGON:Breathes fire in stories|CASTLE:Home of knights|MIRROR:Shows your face|BRIDGE:Goes over a river|PARROT:Bird that can talk|JUNGLE:Thick, hot forest|GUITAR:Six strings
VOLCANO:Mountain that can erupt|LIBRARY:Full of books to borrow|DOLPHIN:Clever sea mammal|GRAVITY:Pulls things to the ground|PYRAMID:Ancient tomb in Egypt|CRICKET:Bat, ball and wickets|COMPASS:Points north|GLACIER:A slow river of ice|ECLIPSE:When the Sun or Moon is hidden|PENGUIN:Bird that swims but cannot fly|CIRCUIT:Path for electricity|RAINBOW:Seven colours in the sky|OCTOPUS:Eight arms|DIAMOND:Hardest natural stone|MONSOON:Season of heavy rain in India|TRUMPET:Loud brass instrument
KANGAROO:Jumps and has a pouch|SKELETON:All your bones|FRACTION:Part of a whole|DINOSAUR:Lived millions of years ago|ELEPHANT:Largest animal on land|TRIANGLE:Three sides|MOUNTAIN:Everest is the highest|COMPUTER:It runs programs|UMBRELLA:Keeps you dry|HOSPITAL:Doctors work there|SANDWICH:Bread with something inside|TREASURE:Pirates look for it
TELESCOPE:Used to look at stars|HURRICANE:A huge spinning storm|ORCHESTRA:Many musicians together|ASTRONAUT:Travels into space|CHAMELEON:Lizard that changes colour|CROCODILE:Reptile with a strong bite|ALGORITHM:Step by step plan for a computer|INVISIBLE:Cannot be seen|BUTTERFLY:It was a caterpillar once|CHOCOLATE:Made from cocoa beans|ADVENTURE:An exciting journey|DISCOVERY:Finding something new
EARTHQUAKE:The ground shakes|MICROSCOPE:Makes tiny things look big|LIGHTHOUSE:Guides ships at night|STRAWBERRY:Red fruit with seeds outside|DICTIONARY:Explains words|HELICOPTER:Flies with spinning blades|RHINOCEROS:Big animal with a horn on its nose|TECHNOLOGY:Computers, phones and robots|WATERMELON:Green outside, red inside|SKATEBOARD:Four wheels and tricks|TRAMPOLINE:Jump high on it|EXPERIMENT:Scientists do it to test an idea`.split('\n').map(l => l.split('|').map(x => x.split(':')));

  App.add({ who, id: 'scramble', title: 'Word Scramble', icon: '🔀', blurb: 'Unjumble the letters', levels: 14, goal: i => `5 words with ${4 + (i >> 1)} letters${i % 2 ? ', no hint' : ''}`, start(root, c) {
    const deck = c.shuffle(WORDS[c.level >> 1]).slice(0, 5), blind = c.level % 2 === 1, status = c.el('div', 'status'), hint = c.el('div', 'prompt'), slot = c.el('div', 'word slots'), tiles = c.el('div', 'row letters'), row = c.el('div', 'row'), clear = c.el('button', 'btn', '↩ Clear'), help = c.el('button', 'btn', '💡 Help');
    let n = 0, wrong = 0, word, built = []; row.append(clear, help); root.append(status, hint, slot, tiles, row);
    const paint = () => { slot.innerHTML = ''; for (let i = 0; i < word.length; i++) slot.append(c.el('span', built[i] ? 'on' : '', built[i] ? built[i].textContent : '')); };
    const reset = () => { built.forEach(b => { b.disabled = false; }); built = []; paint(); };
    function next() {
      if (n >= deck.length) return c.passed(c.starsFor(wrong, 3), 'Word wizard!', '5 words solved'); const [w, h] = deck[n]; word = w; built = []; status.textContent = '⭐'.repeat(n) + '☆'.repeat(5 - n); hint.textContent = blind ? '🤫 No hint' : '💡 ' + h; hint.dataset.word = w; tiles.innerHTML = '';
      let mixed; do { mixed = c.shuffle([...w]); } while (mixed.join('') === w);
      mixed.forEach(letter => { const b = c.el('button', 'key', letter); b.type = 'button'; b.onclick = () => tap(b); tiles.append(b); }); paint();
    }
    function tap(b) { b.disabled = true; built.push(b); paint(); c.tone(420 + built.length * 40, .06); if (built.length < word.length) return; if (built.map(x => x.textContent).join('') === word) { n++; c.good(); slot.classList.add('yes'); c.wait(() => { slot.classList.remove('yes'); next(); }, 800); } else { wrong++; c.bad(); shake(slot); c.wait(reset, 600); } }
    slot.onclick = () => { const b = built.pop(); if (b) { b.disabled = false; paint(); } }; clear.onclick = reset;
    help.onclick = () => { if (built.length >= word.length) return; wrong++; if (blind) hint.textContent = '💡 ' + deck[n][1]; let k = 0; while (k < built.length && built[k].textContent === word[k]) k++; while (built.length > k) built.pop().disabled = false; const b = [...tiles.children].find(x => !x.disabled && x.textContent === word[k]); if (b) tap(b); };
    c.on(window, 'keydown', e => { if (document.getElementById('overlay')) return; if (e.key === 'Backspace') return slot.onclick(); const b = [...tiles.children].find(x => !x.disabled && x.textContent === e.key.toUpperCase()); if (b) b.click(); }); next();
  }});

  App.add({ who, id: 'rocket', title: 'Rocket Rescue', icon: '🛸', blurb: 'Guess the word', levels: 14, goal: i => `${4 + (i >> 1)} letters, ${i % 2 ? 6 : 8} tanks of fuel`, start(root, c) {
    const words = c.shuffle(WORDS[c.level >> 1]).slice(0, 3), LIVES = c.level % 2 ? 6 : 8, status = c.el('div', 'status'), sky = c.el('div', 'launch'), hint = c.el('div', 'prompt'), slot = c.el('div', 'word slots'), pad = c.el('div', 'keys'), ship = c.el('span', 'ship', '🚀'), fuel = c.el('span', 'fuel'); sky.append(ship, fuel); root.append(status, sky, hint, slot, pad);
    let n = 0, word, found, lives, over, missed = 0; const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    const paint = () => { fuel.textContent = '🔥'.repeat(lives) + '▫️'.repeat(LIVES - lives); slot.innerHTML = ''; [...word].forEach(l => slot.append(c.el('span', found.has(l) ? 'on' : '', found.has(l) ? l : ''))); status.textContent = `Rocket ${n + 1} of 3`; ship.style.left = 8 + 78 * found.size / new Set(word).size + '%'; };
    function guess(l) {
      const b = [...pad.children][letters.indexOf(l)]; if (over || !b || b.disabled) return; b.disabled = true; if (word.includes(l)) { found.add(l); b.classList.add('hit'); c.good(); } else { lives--; missed++; b.classList.add('miss'); c.bad(); } paint();
      if ([...word].every(x => found.has(x))) { over = true; ship.classList.add('off'); n++; c.wait(() => n >= 3 ? c.passed(missed <= 4 ? 3 : missed <= 9 ? 2 : 1, 'Lift off!', `${missed} wrong letters`) : begin(), 1100); } else if (!lives) { over = true; c.wait(() => c.failed('Out of fuel', `The word was ${word}`, '🛠️'), 500); }
    }
    function begin() { const [w, h] = words[n]; word = w; found = new Set(); lives = LIVES; over = false; hint.textContent = '💡 ' + h; hint.dataset.word = w; pad.innerHTML = ''; ship.classList.remove('off'); letters.forEach(l => { const b = c.el('button', 'key', l); b.type = 'button'; b.onclick = () => guess(l); pad.append(b); }); paint(); }
    c.on(window, 'keydown', e => { if (!document.getElementById('overlay') && /^[a-z]$/i.test(e.key)) guess(e.key.toUpperCase()); }); begin();
  }});

  /* ---------- Capital Quest ---------- */
  const P = s => s.split('|').map(x => x.split(':'));
  const TOP = P('India:New Delhi|Germany:Berlin|France:Paris|Italy:Rome|Spain:Madrid|Japan:Tokyo|China:Beijing|United Kingdom:London|United States:Washington, D.C.|Canada:Ottawa|Australia:Canberra|Brazil:Brasília|Egypt:Cairo|Russia:Moscow|Mexico:Mexico City|South Korea:Seoul');
  const EU = P('Switzerland:Bern|Austria:Vienna|Poland:Warsaw|Greece:Athens|Norway:Oslo|Sweden:Stockholm|Portugal:Lisbon|Netherlands:Amsterdam|Denmark:Copenhagen|Finland:Helsinki|Belgium:Brussels|Ireland:Dublin|Hungary:Budapest|Czechia:Prague|Turkey:Ankara|Ukraine:Kyiv'), EU2 = P('Croatia:Zagreb|Serbia:Belgrade|Slovenia:Ljubljana|Slovakia:Bratislava|Romania:Bucharest|Bulgaria:Sofia|Estonia:Tallinn|Latvia:Riga|Lithuania:Vilnius|Iceland:Reykjavík|Albania:Tirana|Malta:Valletta|Cyprus:Nicosia|Moldova:Chișinău');
  const ASIA = P('Thailand:Bangkok|Nepal:Kathmandu|Bangladesh:Dhaka|Pakistan:Islamabad|Vietnam:Hanoi|Philippines:Manila|Malaysia:Kuala Lumpur|Iran:Tehran|Iraq:Baghdad|Saudi Arabia:Riyadh|United Arab Emirates:Abu Dhabi|Mongolia:Ulaanbaatar|Cambodia:Phnom Penh|Bhutan:Thimphu|Qatar:Doha|Maldives:Malé'), AMER = P('Argentina:Buenos Aires|Chile:Santiago|Peru:Lima|Colombia:Bogotá|Cuba:Havana|Ecuador:Quito|Uruguay:Montevideo|Paraguay:Asunción|Venezuela:Caracas|Jamaica:Kingston|Panama:Panama City|Costa Rica:San José|Guatemala:Guatemala City|Bahamas:Nassau');
  const AFR = P('Kenya:Nairobi|Nigeria:Abuja|Ethiopia:Addis Ababa|Ghana:Accra|Morocco:Rabat|Tunisia:Tunis|Algeria:Algiers|Uganda:Kampala|Senegal:Dakar|Zambia:Lusaka|Zimbabwe:Harare|Rwanda:Kigali|Madagascar:Antananarivo|Namibia:Windhoek|Angola:Luanda|Somalia:Mogadishu'), ALL = [...TOP, ...EU, ...EU2, ...ASIA, ...AMER, ...AFR];
  const CAPS = [['famous countries', TOP, 3], ['famous countries', TOP, 4], ['Europe', EU, 4], ['which country?', TOP, 4, 1], ['Asia', ASIA, 4], ['America', AMER, 4], ['Europe, which country?', EU, 4, 1], ['Africa', AFR, 4], ['tricky Europe', EU2, 4], ['Asia, which country?', ASIA, 4, 1], ['Africa and America, which country?', [...AFR, ...AMER], 4, 1], ['tricky Europe, which country?', EU2, 4, 1], ['the whole world', ALL, 6], ['the whole world, which country?', ALL, 6, 1]];
  App.add({ who, id: 'capitals', title: 'Capital Quest', icon: '🌍', blurb: `${ALL.length} countries`, levels: CAPS.length, goal: i => CAPS[i][0], start(root, c) {
    const [, set, n, back] = CAPS[c.level], deck = c.shuffle(set);
    App.quiz(root, c, { total: 10, gentle: false, pass: 6, big: false, wide: true, title: 'Explorer!', make: i => { const [land, city] = deck[i], a = back ? land : city; return { ask: back ? `${city} is the capital of…` : `Capital of ${land}?`, aloud: null, answer: a, options: c.shuffle([a, ...c.shuffle(set.filter(x => x[0] !== land)).slice(0, n - 1).map(x => x[back ? 0 : 1])]) }; } });
  }});

  /* ---------- Snake: walls, poison and open edges ---------- */
  const span = (x0, x1, y) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y]), post = (y0, y1, x) => Array.from({ length: y1 - y0 + 1 }, (_, i) => [x, y0 + i]), box = (x, y, n = 2) => Array.from({ length: n * n }, (_, i) => [x + i % n, y + Math.floor(i / n)]);
  /* apples, milliseconds a step, walls, open edges, poison */
  const PITS = [[6, 175, []], [10, 165, []], [8, 165, box(7, 4, 3)], [12, 155, [], 1], [10, 155, [...span(3, 7, 4), ...span(9, 13, 12)]], [12, 150, [...box(3, 3), ...box(12, 3), ...box(3, 12), ...box(12, 12)]], [12, 145, [], 0, 3], [14, 145, [...post(3, 6, 8), ...post(10, 13, 8), ...span(3, 6, 8), ...span(10, 13, 8)]],
    [14, 140, [...post(2, 10, 5), ...post(6, 14, 11)], 1], [16, 135, [...span(4, 12, 4), ...span(4, 12, 12)], 0, 2], [16, 130, [...post(0, 5, 8), ...post(11, 16, 8), ...span(0, 5, 8), ...span(11, 16, 8)], 1], [18, 125, [...box(4, 4, 3), ...box(10, 4, 3), ...box(4, 10, 3), ...box(10, 10, 3)], 1, 3], [20, 118, [...span(2, 14, 3), ...span(2, 14, 13)], 0, 3], [25, 110, [...post(3, 13, 3), ...post(3, 13, 13), ...span(6, 10, 4), ...span(6, 10, 12)], 1, 4]];
  App.add({ who, id: 'snake', title: 'Snake', icon: '🐍', blurb: 'Eat and grow', levels: PITS.length, goal: i => `${PITS[i][0]} apples${PITS[i][2].length ? ', mind the walls' : ''}${PITS[i][4] ? ', no mushrooms' : ''}${PITS[i][3] ? ', open edges' : ''}`, start(root, c) {
    const N = 17, S = 24, [need, pace, walls, wrap, poison = 0] = PITS[c.level], DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, solid = new Set(walls.map(String));
    const status = c.el('div', 'status'), canvas = c.el('canvas', 'board'), pad = c.el('div', 'row steer'), ctx = canvas.getContext('2d'); canvas.width = canvas.height = N * S * App.dpr; ctx.scale(App.dpr, App.dpr); root.append(status, canvas, pad);
    let snake = [[4, 8], [3, 8], [2, 8]], dir = DIRS.right, queue = [], score = 0, state = 'ready', bad = [], food;
    if (snake.some(p => solid.has(String(p)))) snake = [[2, 1], [1, 1], [0, 1]]; const taken = p => solid.has(String(p)) || snake.some(s => String(s) === String(p)) || bad.some(s => String(s) === String(p)) || String(food) === String(p);
    const place = () => { let p; do { p = [c.rand(N), c.rand(N)]; } while (taken(p) || (p[1] === snake[0][1] && Math.abs(p[0] - snake[0][0]) < 4)); return p; }; food = place(); for (let i = 0; i < poison; i++) bad.push(place());
    function draw() {
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { ctx.fillStyle = (x + y) % 2 ? '#d9f99d' : '#ecfccb'; ctx.fillRect(x * S, y * S, S, S); }
      walls.forEach(([x, y]) => { ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.roundRect(x * S + 1, y * S + 1, S - 2, S - 2, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(x * S + 4, y * S + 4, S - 8, 4); });
      ctx.font = `${S - 2}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; const put = (t, p) => ctx.fillText(t, p[0] * S + S / 2, p[1] * S + S / 2 + 1); put('🍎', food); bad.forEach(p => put('🍄', p));
      ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#16a34a'; ctx.lineWidth = S - 6; ctx.beginPath(); snake.forEach((p, i) => { const q = snake[i - 1], far = q && Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) > 1; const X = p[0] * S + S / 2, Y = p[1] * S + S / 2; if (!i || far) { ctx.moveTo(X, Y); ctx.lineTo(X + .01, Y); } else ctx.lineTo(X, Y); }); ctx.stroke();
      const [hx, hy] = [snake[0][0] * S + S / 2, snake[0][1] * S + S / 2]; ctx.fillStyle = '#14532d'; ctx.beginPath(); ctx.arc(hx, hy, S / 2 - 1, 0, 7); ctx.fill(); [[-1, 1], [1, 1]].forEach(([k]) => { const ex = hx + dir[0] * 4 + dir[1] * 5 * k, ey = hy + dir[1] * 4 + dir[0] * 5 * k; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(ex + dir[0], ey + dir[1], 1.7, 0, 7); ctx.fill(); });
      status.textContent = state === 'ready' ? 'Swipe or tap an arrow to start' : `🍎 ${score} of ${need}`; canvas.dataset.snake = JSON.stringify([snake, food, bad, dir]);
    }
    function turn(name) { if (state === 'over') return; const d = DIRS[name], last = queue.length ? queue[queue.length - 1] : dir; if (d[0] === -last[0] && d[1] === -last[1]) return; if (d !== last && queue.length < 2) queue.push(d); state = 'run'; }
    c.every(() => {
      if (state !== 'run' || document.getElementById('overlay')) return; if (queue.length) dir = queue.shift(); let head = [snake[0][0] + dir[0], snake[0][1] + dir[1]]; if (wrap) head = head.map(v => (v + N) % N);
      const k = String(head), eat = k === String(food), body = eat ? snake : snake.slice(0, -1);
      if (head[0] < 0 || head[1] < 0 || head[0] >= N || head[1] >= N || solid.has(k) || bad.some(p => String(p) === k) || body.some(s => String(s) === k)) { state = 'over'; c.failed('Crash!', `${score} of ${need} apples`, '🐍'); return; }
      snake = [head, ...body]; if (eat) { score++; c.good(); if (score >= need) { state = 'over'; draw(); c.record(snake.length, false); return c.wait(() => c.passed(3, 'Full belly!', `Your snake is ${snake.length} long`), 400); } food = place(); } draw();
    }, pace);
    [['left', '⬅️'], ['up', '⬆️'], ['down', '⬇️'], ['right', '➡️']].forEach(([d, t]) => { const b = c.el('button', 'btn', t); b.type = 'button'; b.setAttribute('aria-label', d); b.onpointerdown = () => { turn(d); draw(); }; b.onclick = e => { if (e.detail === 0) turn(d); }; pad.append(b); });
    keys(c, Object.fromEntries(['Up', 'Down', 'Left', 'Right'].map(k => ['Arrow' + k, () => { turn(k.toLowerCase()); draw(); }]))); c.swipe(canvas, d => { turn(d); draw(); }); draw();
  }});

  /* ---------- 2048: smaller and bigger boards, higher goals ---------- */
  const TILES = [[4, 64], [4, 128], [3, 64], [4, 256], [5, 512], [4, 512], [3, 128], [5, 1024], [4, 1024], [5, 2048], [4, 2048], [4, 4096]];
  App.add({ who, id: 'n2048', title: '2048', icon: '🧮', blurb: 'Double up', levels: TILES.length, goal: i => `make ${TILES[i][1]} on ${TILES[i][0]}×${TILES[i][0]}`, start(root, c) {
    const [N, target] = TILES[c.level], status = c.el('div', 'status'), grid = c.el('div', 'grid board2048'), row = c.el('div', 'row'), undo = c.el('button', 'btn', '↩ Undo'); grid.style.setProperty('--n', N); row.append(undo); root.append(status, grid, row);
    const COL = { 0: '#cbd5e1', 2: '#f8fafc', 4: '#fef3c7', 8: '#fdba74', 16: '#fb923c', 32: '#f87171', 64: '#ef4444', 128: '#fde047', 256: '#facc15', 512: '#a3e635', 1024: '#34d399', 2048: '#22d3ee', 4096: '#a78bfa' }, idx = [...Array(N).keys()]; let cells = Array(N * N).fill(0), score = 0, over = false, back = null, undos = 0, fresh = -1;
    const spawn = () => { const free = cells.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (free.length) cells[fresh = c.pick(free)] = Math.random() < .9 ? 2 : 4; }, rows = dir => idx.map(k => idx.map(j => dir === 'left' ? k * N + j : dir === 'right' ? k * N + N - 1 - j : dir === 'up' ? j * N + k : (N - 1 - j) * N + k));
    function slide(b, dir) { const out = b.slice(); let gained = 0; rows(dir).forEach(line => { const v = line.map(i => b[i]).filter(Boolean), m = []; for (let i = 0; i < v.length; i++) if (v[i] === v[i + 1]) { m.push(v[i] * 2); gained += v[i] * 2; i++; } else m.push(v[i]); line.forEach((x, j) => { out[x] = m[j] || 0; }); }); return { out, gained, moved: out.some((v, i) => v !== b[i]) }; }
    function draw() { grid.innerHTML = ''; cells.forEach((v, i) => { const d = c.el('div', 'cell' + (i === fresh ? ' pop' : ''), v || ''); d.style.background = COL[v]; grid.append(d); }); status.textContent = `Goal ${target} · Score ${score}`; undo.disabled = !back; }
    function move(dir) {
      if (over) return; const r = slide(cells, dir); if (!r.moved) return; back = [cells, score]; cells = r.out; score += r.gained; fresh = -1; if (r.out.includes(target)) { over = true; draw(); c.good(); return c.wait(() => c.passed(undos === 0 ? 3 : undos < 4 ? 2 : 1, `${target}!`, `Score ${score}`), 600); }
      spawn(); c.tone(r.gained ? 520 : 300, .05); draw(); if (['left', 'right', 'up', 'down'].every(d => !slide(cells, d).moved)) { over = true; c.failed('No moves left', `Your best tile was ${Math.max(...cells)}`, '🧩'); }
    }
    undo.onclick = () => { if (back && !over) { [cells, score] = back; back = null; undos++; fresh = -1; draw(); } };
    keys(c, Object.fromEntries(['Up', 'Down', 'Left', 'Right'].map(k => ['Arrow' + k, () => move(k.toLowerCase())]))); c.swipe(grid, move); spawn(); spawn(); draw();
  }});

  /* ---------- Memory Lights: more lights, longer patterns, then backwards ---------- */
  const LIGHTS = [[4, 4], [4, 5], [4, 6], [6, 5], [6, 6], [4, 5, 1], [6, 7], [9, 6], [9, 7], [6, 6, 1], [9, 8], [4, 10], [9, 9], [9, 7, 1], [9, 12]];
  App.add({ who, id: 'simon', title: 'Memory Lights', icon: '💡', blurb: 'Repeat the pattern', levels: LIGHTS.length, goal: i => `${LIGHTS[i][0]} lights, ${LIGHTS[i][1]} in a row${LIGHTS[i][2] ? ', backwards!' : ''}`, start(root, c) {
    const [n, need, back] = LIGHTS[c.level], COL = ['#22c55e', '#ef4444', '#facc15', '#3b82f6', '#a855f7', '#f97316', '#14b8a6', '#ec4899', '#84cc16'], NOTE = [330, 262, 392, 523, 440, 294, 349, 587, 494], beat = 540 - c.level * 14;
    const prompt = c.el('div', 'prompt', back ? 'Repeat it backwards' : 'Repeat the pattern'), status = c.el('div', 'status'), grid = c.el('div', 'pads'), go = c.el('button', 'btn on', 'Start'); grid.style.setProperty('--n', n === 4 ? 2 : 3); root.append(prompt, status, grid, go); let seq = [], pos = 0, listening = false, slips = 0;
    const pads = COL.slice(0, n).map((col, i) => { const b = c.el('button', 'pad'); b.type = 'button'; b.style.background = col; b.setAttribute('aria-label', 'Light ' + (i + 1)); b.onclick = () => tap(i); grid.append(b); return b; });
    const flash = i => { pads[i].classList.add('lit'); c.tone(NOTE[i], .3); c.wait(() => pads[i].classList.remove('lit'), beat * .6); };
    function round(grow) { listening = false; pos = 0; if (grow) seq.push(c.rand(n)); prompt.textContent = 'Watch…'; status.textContent = `${seq.length} of ${need}`; grid.dataset.seq = (back ? seq.slice().reverse() : seq).join(); seq.forEach((s, i) => c.wait(() => flash(s), 600 + i * beat)); c.wait(() => { listening = true; prompt.textContent = back ? 'Your turn, backwards' : 'Your turn'; }, 600 + seq.length * beat); }
    function tap(i) {
      if (!listening) return; flash(i); const want = back ? seq[seq.length - 1 - pos] : seq[pos];
      if (i !== want) { listening = false; slips++; c.bad(); if (slips > 2) return c.wait(() => c.failed('Oops!', `You remembered ${seq.length - 1} of ${need}`, '💡'), 400); prompt.textContent = `Look again (${3 - slips} ${3 - slips === 1 ? 'try' : 'tries'} left)`; return c.wait(() => round(false), 1000); }
      if (++pos < seq.length) return; listening = false; c.good(); if (seq.length >= need) return c.wait(() => c.passed(3 - slips, 'What a memory!', `${need} lights in a row`), 500); c.wait(() => round(true), 800);
    }
    go.onclick = () => { go.disabled = true; seq = [c.rand(n)]; round(true); }; keys(c, App.digits(n, tap));
  }});

  /* ---------- Four in a Row: the computer looks further ahead on every level ---------- */
  App.add({ who, id: 'four', title: 'Four in a Row', icon: '🔴', blurb: 'Beat the computer', levels: 10, goal: i => ['a sleepy robot', 'a robot that watches', 'a careful robot', 'a clever robot', 'a sneaky robot', 'a sharp robot', 'a master robot', 'a champion robot', 'a genius robot', 'the final boss'][i], start(root, c) {
    const W = 7, H = 6, depth = [1, 1, 2, 2, 3, 4, 5, 6, 7, 8][c.level], noise = [.6, .3, .3, .12, .1, .06, .03, 0, 0, 0][c.level], status = c.el('div', 'prompt'), grid = c.el('div', 'grid c4'); root.append(status, grid); let b, busy, over, lost = 0;
    const L = []; for (let r = 0; r < H; r++) for (let x = 0; x < W; x++) [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(([dr, dx]) => { const er = r + 3 * dr, ex = x + 3 * dx; if (er < H && ex >= 0 && ex < W) L.push([0, 1, 2, 3].map(i => (r + dr * i) * W + x + dx * i)); });
    const drop = (x, p) => { for (let r = H - 1; r >= 0; r--) if (!b[r * W + x]) { b[r * W + x] = p; return r * W + x; } return -1; }, open = () => [3, 2, 4, 1, 5, 0, 6].filter(x => !b[x]);
    const wins = i => { const p = b[i], r = Math.floor(i / W), x = i % W; return [[0, 1], [1, 0], [1, 1], [1, -1]].some(([dr, dx]) => { let n = 1; [1, -1].forEach(s => { for (let k = 1; k < 4; k++) { const y = r + dr * k * s, z = x + dx * k * s; if (y < 0 || y >= H || z < 0 || z >= W || b[y * W + z] !== p) break; n++; } }); return n >= 4; }); };
    const value = () => { let s = 0; for (const l of L) { let me = 0, you = 0; for (const i of l) { if (b[i] === 2) me++; else if (b[i] === 1) you++; } if (me && you) continue; s += [0, 1, 6, 30, 0][me] - [0, 1, 6, 32, 0][you]; } return s; };
    function search(d, a, z, p) { const cols = open(); if (!cols.length) return 0; if (!d) return p === 2 ? value() : -value(); for (const x of cols) { const i = drop(x, p); let v; if (wins(i)) v = 10000 + d; else v = -search(d - 1, -z, -a, 3 - p); b[i] = 0; if (v > a) a = v; if (a >= z) break; } return a; }
    function computer() { const cols = open(); if (Math.random() < noise) return c.pick(cols); let top = -Infinity, best = cols[0]; cols.forEach(x => { const i = drop(x, 2), v = wins(i) ? 20000 : -search(depth - 1, -Infinity, -top, 1) + Math.random() * .5; b[i] = 0; if (v > top) { top = v; best = x; } }); return best; }
    const draw = last => [...grid.children].forEach((d, i) => { d.className = 'cell' + (b[i] ? ' p' + b[i] : '') + (i === last ? ' fresh' : ''); });
    function finish(i, p) {
      draw(i); if (wins(i)) { over = true; L.filter(l => l.includes(i) && l.every(k => b[k] === p)).forEach(l => l.forEach(k => grid.children[k].classList.add('won'))); if (p === 1) c.good(); else c.bad(); c.wait(() => { if (p === 1) c.passed(lost === 0 ? 3 : lost === 1 ? 2 : 1, 'You win!', 'Four in a row'); else { lost++; status.textContent = 'The robot won. Once more!'; c.wait(begin, 1400); } }, 1100); return true; }
      if (!open().length) { over = true; status.textContent = 'A draw. Once more!'; c.wait(begin, 1600); return true; } return false;
    }
    function play(x) { if (busy || over || b[x]) return; c.tone(440, .07); if (finish(drop(x, 1), 1)) return; busy = true; status.textContent = 'The robot is thinking…'; c.wait(() => { if (!finish(drop(computer(), 2), 2)) status.textContent = 'Your turn (yellow)'; busy = false; }, 450); }
    for (let i = 0; i < W * H; i++) { const d = c.el('button', 'cell'); d.type = 'button'; d.setAttribute('aria-label', `Column ${i % W + 1}`); d.onclick = () => play(i % W); grid.append(d); } keys(c, App.digits(7, play));
    function begin() { b = Array(W * H).fill(0); busy = over = false; status.textContent = 'Your turn (yellow)'; draw(); } begin();
  }});
})();
