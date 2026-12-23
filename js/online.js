/* Games that need the internet: photos from dog.ceo, flags from flagcdn.com, questions from opentdb.com. */
(() => {
  const DOGS = n => `https://dog.ceo/api/breeds/image/random/${n}`;

  function offlineMessage(root, c, retry) {
    root.innerHTML = '';
    const b = c.el('button', 'btn on', 'Try again');
    b.onclick = retry;
    root.append(c.el('div', 'pics', '📡'), c.el('div', 'prompt', 'No connection'), c.el('div', 'status', 'This game needs the internet.'), b);
  }

  /* fetch, show a waiting screen, and offer a retry if it fails */
  async function load(root, c, work, render) {
    root.innerHTML = '';
    root.append(c.el('div', 'prompt', 'Loading…'));
    let data;
    try { data = await work(); }
    catch (e) { if (c.alive()) offlineMessage(root, c, () => load(root, c, work, render)); return; }
    if (!c.alive()) return;
    root.innerHTML = '';
    render(data);
  }

  async function dogs(c, n) {
    const d = await c.fetchJSON(DOGS(n));
    if (d.status !== 'success') throw new Error('no photos');
    return d.message;
  }

  /* Multiple-choice loop shared by the quizzes. items: [{ask, image, cls, options, answer}] */
  function rounds(root, c, items, pass) {
    let n = 0, score = 0;
    const status = c.el('div', 'status'), media = c.el('div'), q = c.el('div', 'prompt'), opts = c.el('div', 'row');
    root.append(status, media, q, opts);
    function next() {
      if (n === items.length) {
        if (score < pass) return c.failed('So close!', `${score} right. You need ${pass}`);
        return c.passed(score === items.length ? 3 : score > pass ? 2 : 1, score === items.length ? 'Brilliant!' : 'Well done!', `${score} out of ${items.length}`);
      }
      const item = items[n++];
      status.textContent = `Question ${n} of ${items.length} · Score ${score}, you need ${pass}`;
      media.innerHTML = ''; opts.innerHTML = '';
      if (item.image) { const img = c.el('img', item.cls); img.src = item.image; img.alt = ''; media.append(img); }
      q.textContent = item.ask;
      let locked = false;
      item.options.forEach(o => {
        const b = c.el('button', 'btn', o); b.style.flexBasis = '45%'; b.dataset.ok = o === item.answer ? '1' : '';
        b.onclick = () => {
          if (locked) return; locked = true;
          if (o === item.answer) { score++; c.good(); b.style.background = '#86efac'; }
          else { c.bad(); b.style.background = '#fca5a5'; [...opts.children].find(x => x.dataset.ok).style.background = '#86efac'; }
          c.wait(next, o === item.answer ? 800 : 1800);
        };
        opts.append(b);
      });
    }
    next();
  }

  /* ---------- Trivia ---------- */
  const decode = s => decodeURIComponent(s);
  async function questions(c, category, difficulty) {
    const url = `https://opentdb.com/api.php?amount=10&category=${category}&difficulty=${difficulty}&type=multiple&encode=url3986`;
    let d = await c.fetchJSON(url).catch(() => null);
    if (!d || d.response_code !== 0) {
      await new Promise(r => setTimeout(r, 5500));   // the service allows one request every 5 seconds
      d = await c.fetchJSON(url);
    }
    if (d.response_code !== 0) throw new Error('no questions');
    return d.results.map(r => {
      const answer = decode(r.correct_answer);
      return { ask: decode(r.question), answer, options: c.shuffle([answer, ...r.incorrect_answers.map(decode)]) };
    });
  }
  /* twelve levels: easy, medium, hard questions, and more right answers needed */
  const STEPS = [['easy', 4], ['easy', 5], ['easy', 6], ['easy', 8], ['medium', 4], ['medium', 5], ['medium', 6], ['medium', 8], ['hard', 4], ['hard', 5], ['hard', 6], ['hard', 8]];
  function trivia(who, id, title, icon, blurb, category, from = 0) {
    const steps = STEPS.slice(from);
    App.add({ who, id, title, icon, blurb, online: true, levels: steps.length, goal: i => `${steps[i][0]} questions, ${steps[i][1]} of 10`, start(root, c) {
      const [difficulty, pass] = steps[c.level], begin = () => load(root, c, () => questions(c, category, difficulty), items => rounds(root, c, items, pass));
      begin();
    }});
  }

  /* ---------- Flags ---------- */
  const F = text => Object.fromEntries(text.split('|').map(x => x.split(':')));
  const FLAGS = [['famous flags', F("in:India|de:Germany|fr:France|it:Italy|es:Spain|jp:Japan|cn:China|gb:United Kingdom|us:United States|ca:Canada|br:Brazil|au:Australia|ch:Switzerland|se:Sweden|gr:Greece|tr:Turkey|kr:South Korea|mx:Mexico|ar:Argentina|za:South Africa")],
    ['Europe', F("no:Norway|dk:Denmark|fi:Finland|nl:Netherlands|be:Belgium|at:Austria|pl:Poland|pt:Portugal|ie:Ireland|cz:Czechia|hu:Hungary|hr:Croatia|ua:Ukraine|is:Iceland|ro:Romania|bg:Bulgaria")], ['Asia', F("np:Nepal|lk:Sri Lanka|pk:Pakistan|bd:Bangladesh|th:Thailand|vn:Vietnam|my:Malaysia|sg:Singapore|id:Indonesia|ph:Philippines|sa:Saudi Arabia|ae:United Arab Emirates|il:Israel|ir:Iran|iq:Iraq|qa:Qatar")],
    ['Africa', F("eg:Egypt|ke:Kenya|ng:Nigeria|gh:Ghana|ma:Morocco|tn:Tunisia|dz:Algeria|et:Ethiopia|ug:Uganda|tz:Tanzania|sn:Senegal|cm:Cameroon|zm:Zambia|zw:Zimbabwe|rw:Rwanda|na:Namibia")], ['America', F("cl:Chile|pe:Peru|co:Colombia|ve:Venezuela|ec:Ecuador|bo:Bolivia|uy:Uruguay|py:Paraguay|cu:Cuba|jm:Jamaica|pa:Panama|cr:Costa Rica|bs:Bahamas|tt:Trinidad and Tobago|gt:Guatemala|hn:Honduras")],
    ['look alikes', F("id:Indonesia|mc:Monaco|pl:Poland|nl:Netherlands|lu:Luxembourg|td:Chad|ro:Romania|md:Moldova|ie:Ireland|ci:Ivory Coast|au:Australia|nz:New Zealand|si:Slovenia|sk:Slovakia|rs:Serbia|ru:Russia|ml:Mali|gn:Guinea")],
    ['small countries', F("ee:Estonia|lv:Latvia|lt:Lithuania|mt:Malta|cy:Cyprus|li:Liechtenstein|sm:San Marino|ad:Andorra|al:Albania|mk:North Macedonia|me:Montenegro|ba:Bosnia and Herzegovina|bt:Bhutan|mv:Maldives|bn:Brunei|mu:Mauritius|sc:Seychelles|fj:Fiji")],
    ['the far corners', F("kz:Kazakhstan|uz:Uzbekistan|mn:Mongolia|kg:Kyrgyzstan|tj:Tajikistan|tm:Turkmenistan|az:Azerbaijan|ge:Georgia|am:Armenia|la:Laos|kh:Cambodia|mm:Myanmar|bw:Botswana|mz:Mozambique|mg:Madagascar|ao:Angola|om:Oman|jo:Jordan")]];
  const WORLD = Object.assign({}, ...FLAGS.map(f => f[1])), EASY = FLAGS[0][1], ROUNDS = [...FLAGS.map(([n, s]) => [n, s, 4, 6]), ['the whole world', WORLD, 4, 7], ['the whole world, 6 answers', WORLD, 6, 8]];
  function flags(who, id, title, blurb, from) {
    const list = ROUNDS.slice(from);
    App.add({ who, id, title, icon: '🏁', blurb, online: true, levels: list.length, goal: i => `${list[i][0]}, ${list[i][3]} of 10`, start(root, c) {
      const [, set, n, pass] = list[c.level], codes = Object.keys(set), url = code => `https://flagcdn.com/w320/${code}.png`;
      const items = c.shuffle(codes).slice(0, 10).map(code => ({ ask: 'Which country?', image: url(code), cls: 'flag', answer: set[code], options: c.shuffle([set[code], ...c.shuffle(codes.filter(x => x !== code)).slice(0, n - 1).map(x => set[x])]) }));
      /* load the first flag before starting, so a dead connection shows a message */
      load(root, c, () => new Promise((ok, fail) => { const i = new Image(); i.onload = ok; i.onerror = fail; i.src = items[0].image; }), () => rounds(root, c, items, pass));
    }});
  }

  /* ---------- Aaradhana ---------- */
  App.add({ who: 'aara', id: 'puppypuzzle', title: 'Puppy Puzzle', icon: '🧩', blurb: 'Swap the pieces', online: true, levels: 10, goal: i => `${[2, 2, 3, 3, 3, 4, 4, 5, 5, 6][i] ** 2} pieces`, start(root, c) {
    const N = [2, 2, 3, 3, 3, 4, 4, 5, 5, 6][c.level], small2 = c.level < 6; let swaps = 0;
    const begin = () => load(root, c, async () => {
      const [url] = await dogs(c, 1);
      await new Promise((ok, fail) => { const i = new Image(); i.onload = ok; i.onerror = fail; i.src = url; });
      return url;
    }, url => {
      let order, picked = -1, done = false;
      do { order = c.shuffle([...Array(N * N).keys()]); } while (order.every((v, i) => v === i));
      const small = c.el('img', 'thumb'); small.src = url; small.alt = 'finished picture'; small.style.margin = '6px auto';
      const board = c.el('div', 'grid puzzle'); board.style.setProperty('--n', N); small.hidden = !small2;
      root.append(c.el('div', 'prompt', 'Tap two pieces to swap them'), small, board);
      c.say('Tap two pieces to swap them');
      function draw() {
        board.innerHTML = '';
        order.forEach((piece, i) => {
          const b = c.el('button', 'cell' + (i === picked ? ' sel' : ''));
          b.dataset.piece = piece;
          b.style.backgroundImage = `url("${url}")`;
          b.style.backgroundPosition = `${(piece % N) * 100 / (N - 1)}% ${Math.floor(piece / N) * 100 / (N - 1)}%`;
          b.setAttribute('aria-label', 'puzzle piece');
          b.onclick = () => {
            if (done) return;
            if (picked < 0) { picked = i; c.tone(500, 0.07); draw(); return; }
            [order[i], order[picked]] = [order[picked], order[i]]; picked = -1; swaps++; c.tone(650, 0.07); draw();
            if (order.every((v, k) => v === k)) { done = true; c.say('Well done!'); c.wait(() => c.passed(swaps <= N * N * 1.2 ? 3 : swaps <= N * N * 2 ? 2 : 1, 'Puzzle done!', 'What a lovely puppy'), 900); }
          };
          board.append(b);
        });
      }
      draw();
    });
    begin();
  }});

  App.add({ who: 'aara', id: 'puppymemory', title: 'Puppy Pairs', icon: '🐶', blurb: 'Photo memory', online: true, levels: 8, goal: i => `${[2, 3, 4, 6, 8, 10, 12, 15][i]} puppy pairs`, start(root, c) {
    const PAIRS = [2, 3, 4, 6, 8, 10, 12, 15][c.level]; let turns = 0;
    const begin = () => load(root, c, () => dogs(c, PAIRS), photos => {
      const grid = c.el('div', 'grid mem'); grid.style.setProperty('--n', { 2: 2, 3: 3, 4: 4, 6: 4, 8: 4, 10: 5, 12: 6, 15: 6 }[PAIRS]);
      root.append(c.el('div', 'prompt', 'Find the puppy pairs'), grid);
      c.say('Find the puppy pairs');
      let open = [], found = 0;
      c.shuffle([...photos, ...photos]).forEach(url => {
        const b = c.el('button', 'cell', '🐾'); b.dataset.face = url; b.setAttribute('aria-label', 'card');
        b.onclick = () => {
          if (open.length === 2 || b.classList.contains('up')) return;
          b.classList.add('up'); b.textContent = ''; b.style.backgroundImage = `url("${url}")`; open.push(b); c.tone(500, 0.08);
          if (open.length < 2) return; turns++;
          const [p, q] = open;
          if (p.dataset.face === q.dataset.face) {
            open = []; found++; c.good();
            if (found === photos.length) c.wait(() => c.passed(turns <= PAIRS * 1.7 ? 3 : turns <= PAIRS * 2.6 ? 2 : 1, 'All found!', `${turns} turns`), 600);
          } else c.wait(() => { [p, q].forEach(x => { x.classList.remove('up'); x.textContent = '🐾'; x.style.backgroundImage = ''; }); open = []; }, 1100);
        };
        grid.append(b);
      });
    });
    begin();
  }});

  App.add({ who: 'aara', id: 'puppystudio', title: 'Puppy Studio', icon: '📸', blurb: 'Decorate a photo', online: true, start(root, c) {
    const begin = () => load(root, c, async () => {
      const [url] = await dogs(c, 1);
      await new Promise((ok, fail) => { const i = new Image(); i.onload = ok; i.onerror = fail; i.src = url; });
      return url;
    }, url => {
      const stage = c.el('div', 'stage'); stage.style.background = `center / cover no-repeat url("${url}")`;
      c.say('Dress up the puppy');
      const deco = App.decorate(c, root, stage, ['👑','🎀','🕶️','🎩','🌸','⭐','❤️','🦴'], 'Space add · arrows move · + − size · [ ] sticker');
      const another = c.el('button', 'btn on', '🐶 New puppy'); another.onclick = begin; deco.panel.append(another);
    });
    begin();
  }});

  /* ---------- Aathvik ---------- */
  flags('aathvik', 'flagquest', 'Flag Quest', '130 countries', 0);
  trivia('aathvik', 'science', 'Science Quiz', '🔬', 'Nature and science', 17);
  trivia('aathvik', 'animals', 'Animal Quiz', '🦒', 'Wild facts', 27);
  trivia('aathvik', 'geography', 'Geography Quiz', '🗺️', 'Around the world', 22);
  trivia('aathvik', 'sports', 'Sports Quiz', '🏏', 'Games and players', 21);
  trivia('aathvik', 'computers', 'Computer Quiz', '💻', 'Tech facts', 18);

  App.add({ who: 'aathvik', id: 'flagpairs', title: 'Flag Pairs', icon: '🎌', blurb: 'Flag and name', online: true, levels: 10, goal: i => `${[4, 6, 6, 6, 6, 8, 8, 8, 10, 10][i]} pairs, ${FLAGS[i % 8][0]}`, start(root, c) {
    const PAIRS = [4, 6, 6, 6, 6, 8, 8, 8, 10, 10][c.level], SET = FLAGS[c.level % 8][1];
    const begin = () => {
      const codes = c.shuffle(Object.keys(SET)).slice(0, PAIRS);
      load(root, c, () => new Promise((ok, fail) => { const i = new Image(); i.onload = ok; i.onerror = fail; i.src = `https://flagcdn.com/w320/${codes[0]}.png`; }), () => {
        const grid = c.el('div', 'grid pairs' + (PAIRS > 6 ? ' wide' : '')), status = c.el('div', 'status', 'Match each flag with its country');
        root.append(status, grid);
        let open = [], found = 0, turns = 0;
        c.shuffle(codes.flatMap(x => [{ code: x, flag: true }, { code: x, flag: false }])).forEach(card => {
          const b = c.el('button', 'cell', '❓'); b.dataset.face = card.code; b.setAttribute('aria-label', 'card');
          const hide = () => { b.classList.remove('up'); b.textContent = '❓'; b.style.backgroundImage = ''; };
          b.onclick = () => {
            if (open.length === 2 || b.classList.contains('up')) return;
            b.classList.add('up'); c.tone(500, 0.08);
            if (card.flag) { b.textContent = ''; b.style.backgroundImage = `url("https://flagcdn.com/w320/${card.code}.png")`; }
            else b.textContent = SET[card.code];
            open.push({ b, hide });
            if (open.length < 2) return;
            turns++;
            if (open[0].b.dataset.face === open[1].b.dataset.face) {
              open = []; found++; c.good();
              if (found === PAIRS) c.wait(() => c.passed(turns <= PAIRS * 1.7 ? 3 : turns <= PAIRS * 2.6 ? 2 : 1, 'All matched!', `${turns} turns`), 600);
            } else c.wait(() => { open.forEach(o => o.hide()); open = []; }, 1200);
          };
          grid.append(b);
        });
      });
    };
    begin();
  }});

  const DOGQ = [[3, 4], [3, 6], [4, 4], [4, 5], [4, 6], [5, 5], [5, 6], [6, 6]];
  App.add({ who: 'aathvik', id: 'breeds', title: 'Dog Detective', icon: '🕵️', blurb: 'Name the breed', online: true, levels: 8, goal: i => `${DOGQ[i][1]} of 8, ${DOGQ[i][0]} answers`, start(root, c) {
    const [N, pass] = DOGQ[c.level];
    const breed = url => url.split('/breeds/')[1].split('/')[0].split('-').reverse().map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
    const begin = () => load(root, c, () => dogs(c, 30), photos => {
      const names = [...new Set(photos.map(breed))];
      const items = photos.slice(0, 8).map(url => {
        const answer = breed(url);
        return { ask: 'Which breed is this?', image: url, cls: 'photo', answer,
          options: c.shuffle([answer, ...c.shuffle(names.filter(n => n !== answer)).slice(0, N - 1)]) };
      });
      rounds(root, c, items, pass);
    });
    begin();
  }});

  /* ---------- Vinoth ---------- */
  flags('vinoth', 'flagmaster', 'Flag Master', 'The tricky ones', 3);
  trivia('vinoth', 'general', 'General Knowledge', '🧠', 'From medium to hard', 9, 4);
  trivia('vinoth', 'history', 'History Quiz', '🏛️', 'From medium to hard', 23, 4);
  App.voiced.push(() => ({ en: ['Tap two pieces to swap them', 'Find the puppy pairs', 'Dress up the puppy', 'Well done!'] }));
})();
