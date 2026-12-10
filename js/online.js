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
  function rounds(root, c, items, again) {
    let n = 0, score = 0;
    const status = c.el('div', 'status'), media = c.el('div'), q = c.el('div', 'prompt'), opts = c.el('div', 'row');
    root.append(status, media, q, opts);
    function next() {
      if (n === items.length) {
        c.record(score, false);
        const great = score >= items.length * 0.8;
        c.win(great ? 'Brilliant!' : 'Finished', `${score} out of ${items.length}`, again, great ? '🎉' : '👍');
        return;
      }
      const item = items[n++];
      status.textContent = `Question ${n} of ${items.length} · Score ${score}${c.best() === null ? '' : ` · Best ${c.best()}`}`;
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
  function trivia(who, id, title, icon, blurb, category, difficulty) {
    App.add({ who, id, title, icon, blurb, online: true, start(root, c) {
      const begin = () => load(root, c, () => questions(c, category, difficulty), items => rounds(root, c, items, begin));
      begin();
    }});
  }

  /* ---------- Flags ---------- */
  const EASY = { in:'India', de:'Germany', fr:'France', it:'Italy', es:'Spain', jp:'Japan', cn:'China', gb:'United Kingdom', us:'United States', ca:'Canada',
    br:'Brazil', au:'Australia', ch:'Switzerland', se:'Sweden', no:'Norway', gr:'Greece', tr:'Turkey', za:'South Africa', kr:'South Korea', mx:'Mexico', ar:'Argentina', eg:'Egypt' };
  const HARD = { bt:'Bhutan', kz:'Kazakhstan', uy:'Uruguay', py:'Paraguay', ee:'Estonia', lv:'Latvia', lt:'Lithuania', si:'Slovenia', sk:'Slovakia', mn:'Mongolia',
    np:'Nepal', lk:'Sri Lanka', kh:'Cambodia', la:'Laos', ge:'Georgia', am:'Armenia', md:'Moldova', ml:'Mali', sn:'Senegal', td:'Chad', ro:'Romania', bw:'Botswana',
    na:'Namibia', mz:'Mozambique', uz:'Uzbekistan', ec:'Ecuador', bo:'Bolivia', om:'Oman' };
  function flags(who, id, title, blurb, set) {
    App.add({ who, id, title, icon: '🏁', blurb, online: true, start(root, c) {
      const codes = Object.keys(set);
      const flagUrl = code => `https://flagcdn.com/w320/${code}.png`;
      function make() {
        return c.shuffle(codes).slice(0, 10).map(code => ({
          ask: 'Which country?', image: flagUrl(code), cls: 'flag', answer: set[code],
          options: c.shuffle([set[code], ...c.shuffle(codes.filter(x => x !== code)).slice(0, 3).map(x => set[x])])
        }));
      }
      /* load the first flag before starting, so a dead connection shows a message */
      const begin = () => {
        const items = make();
        load(root, c, () => new Promise((ok, fail) => { const i = new Image(); i.onload = ok; i.onerror = fail; i.src = items[0].image; }),
          () => rounds(root, c, items, begin));
      };
      begin();
    }});
  }

  /* ---------- Aaradhana ---------- */
  App.add({ who: 'aara', id: 'samepuppy', title: 'Find the Puppy', icon: '🐕', blurb: 'Same picture', online: true, start(root, c) {
    const ROUNDS = 5;
    let round = 0;
    const begin = () => load(root, c, () => dogs(c, 3), photos => {
      const answer = c.pick(photos);
      const stars = c.el('div', 'status', '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round));
      const big = c.el('img', 'photo'); big.src = answer; big.alt = 'puppy to find';
      const opts = c.el('div', 'row');
      root.append(stars, c.el('div', 'prompt', 'Find this puppy'), big, opts);
      c.say('Find this puppy');
      let locked = false;
      c.shuffle(photos).forEach(url => {
        const b = c.el('button', 'btn'), img = c.el('img', 'thumb');
        img.src = url; img.alt = 'puppy'; b.style.padding = '6px'; b.dataset.ok = url === answer ? '1' : ''; b.append(img);
        b.onclick = () => {
          if (locked) return;
          if (url !== answer) { c.bad(); c.say('Try again'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
          locked = true; b.classList.add('on'); c.good(); c.say('Well done!'); round++;
          c.wait(() => {
            if (round >= ROUNDS) c.win('You did it!', 'You found every puppy', () => { round = 0; begin(); });
            else begin();
          }, 900);
        };
        opts.append(b);
      });
    });
    begin();
  }});

  App.add({ who: 'aara', id: 'puppypuzzle', title: 'Puppy Puzzle', icon: '🧩', blurb: 'Swap the pieces', online: true, start(root, c) {
    const begin = () => load(root, c, async () => {
      const [url] = await dogs(c, 1);
      await new Promise((ok, fail) => { const i = new Image(); i.onload = ok; i.onerror = fail; i.src = url; });
      return url;
    }, url => {
      let order, picked = -1, done = false;
      do { order = c.shuffle([...Array(9).keys()]); } while (order.every((v, i) => v === i));
      const small = c.el('img', 'thumb'); small.src = url; small.alt = 'finished picture'; small.style.margin = '6px auto';
      const board = c.el('div', 'grid puzzle');
      root.append(c.el('div', 'prompt', 'Tap two pieces to swap them'), small, board);
      c.say('Tap two pieces to swap them');
      function draw() {
        board.innerHTML = '';
        order.forEach((piece, i) => {
          const b = c.el('button', 'cell' + (i === picked ? ' sel' : ''));
          b.dataset.piece = piece;
          b.style.backgroundImage = `url("${url}")`;
          b.style.backgroundPosition = `${(piece % 3) * 50}% ${Math.floor(piece / 3) * 50}%`;
          b.setAttribute('aria-label', 'puzzle piece');
          b.onclick = () => {
            if (done) return;
            if (picked < 0) { picked = i; c.tone(500, 0.07); draw(); return; }
            [order[i], order[picked]] = [order[picked], order[i]]; picked = -1; c.tone(650, 0.07); draw();
            if (order.every((v, k) => v === k)) { done = true; c.say('Well done!'); c.wait(() => c.win('Puzzle done!', 'What a lovely puppy', begin), 600); }
          };
          board.append(b);
        });
      }
      draw();
    });
    begin();
  }});

  /* ---------- Aathvik ---------- */
  flags('aathvik', 'flagquest', 'Flag Quest', 'Name the flag', EASY);
  trivia('aathvik', 'science', 'Science Quiz', '🔬', 'Nature and science', 17, 'easy');
  trivia('aathvik', 'animals', 'Animal Quiz', '🦒', 'Wild facts', 27, 'easy');

  App.add({ who: 'aathvik', id: 'breeds', title: 'Dog Detective', icon: '🕵️', blurb: 'Name the breed', online: true, start(root, c) {
    const breed = url => url.split('/breeds/')[1].split('/')[0].split('-').reverse().map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
    const begin = () => load(root, c, () => dogs(c, 30), photos => {
      const names = [...new Set(photos.map(breed))];
      const items = photos.slice(0, 8).map(url => {
        const answer = breed(url);
        return { ask: 'Which breed is this?', image: url, cls: 'photo', answer,
          options: c.shuffle([answer, ...c.shuffle(names.filter(n => n !== answer)).slice(0, 3)]) };
      });
      rounds(root, c, items, begin);
    });
    begin();
  }});

  /* ---------- Vinoth ---------- */
  flags('vinoth', 'flagmaster', 'Flag Master', 'The tricky ones', HARD);
  trivia('vinoth', 'general', 'General Knowledge', '🧠', '10 questions', 9, 'medium');
  trivia('vinoth', 'history', 'History Quiz', '🏛️', '10 questions', 23, 'medium');
})();
