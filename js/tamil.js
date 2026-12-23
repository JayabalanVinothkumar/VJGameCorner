/* Tamil on every profile. Kids start from the first letter; Vinoth gets expert challenges. All offline. */
(() => {
  const L = (ch, tr, word, wtr, e, en) => ({ ch, tr, word, wtr, e, en });

  /* ---- the alphabet, each letter with a word a child knows ---- */
  const VOWELS = [
    L('அ', 'a', 'அம்மா', 'amma', '👩', 'mum'), L('ஆ', 'aa', 'ஆடு', 'aadu', '🐐', 'goat'), L('இ', 'i', 'இலை', 'ilai', '🍃', 'leaf'),
    L('ஈ', 'ee', 'ஈ', 'ee', '🪰', 'fly'), L('உ', 'u', 'உப்பு', 'uppu', '🧂', 'salt'), L('ஊ', 'oo', 'ஊசி', 'oosi', '🪡', 'needle'),
    L('எ', 'e', 'எலி', 'eli', '🐭', 'mouse'), L('ஏ', 'ae', 'ஏணி', 'aeni', '🪜', 'ladder'), L('ஐ', 'ai', 'ஐந்து', 'ainthu', '5️⃣', 'five'),
    L('ஒ', 'o', 'ஒட்டகம்', 'ottagam', '🐪', 'camel'), L('ஓ', 'oa', 'ஓடம்', 'oadam', '⛵', 'boat'), L('ஔ', 'au', 'ஔவையார்', 'auvaiyaar', '👵', 'Avvaiyar, the poet')
  ];
  const CONS = [
    L('க', 'ka', 'கப்பல்', 'kappal', '🚢', 'ship'), L('ங', 'nga', 'சங்கு', 'sangu', '🐚', 'conch'), L('ச', 'sa', 'சட்டை', 'sattai', '👕', 'shirt'),
    L('ஞ', 'gna', 'ஞாயிறு', 'gnaayiru', '☀️', 'sun'), L('ட', 'da', 'பட்டம்', 'pattam', '🪁', 'kite'), L('ண', 'Na', 'கண்', 'kaN', '👁️', 'eye'),
    L('த', 'tha', 'தக்காளி', 'thakkaali', '🍅', 'tomato'), L('ந', 'na', 'நண்டு', 'nandu', '🦀', 'crab'), L('ப', 'pa', 'பந்து', 'pandhu', '⚽', 'ball'),
    L('ம', 'ma', 'மயில்', 'mayil', '🦚', 'peacock'), L('ய', 'ya', 'யானை', 'yaanai', '🐘', 'elephant'), L('ர', 'ra', 'ரோஜா', 'roajaa', '🌹', 'rose'),
    L('ல', 'la', 'பல்', 'pal', '🦷', 'tooth'), L('வ', 'va', 'வண்டு', 'vandu', '🐞', 'beetle'), L('ழ', 'zha', 'பழம்', 'pazham', '🍌', 'fruit'),
    L('ள', 'La', 'தேள்', 'thaeL', '🦂', 'scorpion'), L('ற', 'Ra', 'ஆறு', 'aaRu', '🏞️', 'river'), L('ன', 'na (end)', 'மீன்', 'meen', '🐟', 'fish')
  ];
  /* consonant + vowel sign, built from Unicode: க + ா = கா */
  const SIGNS = [['', 'a'], ['ா', 'aa'], ['ி', 'i'], ['ீ', 'ee'], ['ு', 'u'], ['ூ', 'oo'], ['ெ', 'e'], ['ே', 'ae'], ['ை', 'ai'], ['ொ', 'o'], ['ோ', 'oa'], ['ௌ', 'au']];
  const ROWS = [['க', 'k'], ['ச', 's'], ['த', 'th'], ['ப', 'p'], ['ம', 'm']];
  const COMBOS = ROWS.flatMap(([c, r]) => SIGNS.map(([s, v]) => ({ ch: c + s, tr: r + v })));
  const WORDS = [
    L('அம்மா', 'amma', '', '', '👩', 'mum'), L('அப்பா', 'appa', '', '', '👨', 'dad'), L('பால்', 'paal', '', '', '🥛', 'milk'), L('மரம்', 'maram', '', '', '🌳', 'tree'),
    L('பூ', 'poo', '', '', '🌸', 'flower'), L('நாய்', 'naai', '', '', '🐶', 'dog'), L('பூனை', 'poonai', '', '', '🐱', 'cat'), L('மீன்', 'meen', '', '', '🐟', 'fish'),
    L('வீடு', 'veedu', '', '', '🏠', 'house'), L('பந்து', 'pandhu', '', '', '⚽', 'ball'), L('கை', 'kai', '', '', '✋', 'hand'), L('நிலா', 'nilaa', '', '', '🌙', 'moon'),
    L('மழை', 'mazhai', '', '', '🌧️', 'rain'), L('யானை', 'yaanai', '', '', '🐘', 'elephant'), L('மயில்', 'mayil', '', '', '🦚', 'peacock'), L('தண்ணீர்', 'thaNNeer', '', '', '💧', 'water'),
    L('சோறு', 'soaRu', '', '', '🍚', 'rice'), L('பசு', 'pasu', '', '', '🐄', 'cow'), L('கண்', 'kaN', '', '', '👁️', 'eye'), L('பழம்', 'pazham', '', '', '🍎', 'fruit')
  ];

  /* everything the recorded voice needs to know (read by tools/voice) */
  App.voiced.push(() => ({
    ta: [...VOWELS, ...CONS].flatMap(x => [x.ch, x.word]).concat(COMBOS.map(x => x.ch), WORDS.map(x => x.ch), KURAL.map(k => k[1] + ' ' + k[2]), PROVERBS.map(p => p[0] + ' ' + p[1]), PURE.map(p => p[1]), 'அருமை'),
    en: ['Which picture has the letter', 'How do you say this letter?', 'Which one says', ...WORDS.flatMap(x => [`Which word is ${x.en}?`, `Find the Tamil word for ${x.en}`])]
  }));

  /* a few letters at a time: learn the cards, then answer eight questions. Every third or fourth level repeats what came before. */
  const cut = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n)), chars = l => l.map(x => x.ch).join(' ');
  function lessons(who) {
    const little = who === 'aara', out = [], add = (name, list, kind, from = list, learn = true) => out.push({ name, list, kind, from, learn });
    cut(VOWELS, 4).forEach(l => add(chars(l), l, 'letter')); add('all the vowels', VOWELS, 'letter', VOWELS, false);
    cut(WORDS.slice(0, 10), 5).forEach((l, i) => add('first words ' + (i + 1), l, 'word'));
    cut(CONS, little ? 5 : 6).forEach(l => add(chars(l), l, 'letter')); add('all the consonants', CONS, 'letter', CONS, false);
    cut(WORDS.slice(10), 5).forEach((l, i) => add('more words ' + (i + 1), l, 'word')); add('all the words', WORDS, 'word', WORDS, false);
    if (!little) { cut(COMBOS, 12).forEach(l => add(`${l[0].ch} to ${l[l.length - 1].ch}`, l, 'combo')); add('every letter with every vowel', COMBOS, 'combo', COMBOS, false); }
    return out;
  }
  function kids(root, c, who) {
    const little = who === 'aara', S = lessons(who)[c.level], list = S.list, N = little ? (c.level < 4 ? 2 : 3) : 4, ROUNDS = 8;
    let i = 0, round = 0, wrong = 0, last = null; const stage = c.el('div', 'ta-stage'); root.append(stage);
    function cardHTML(x) {
      if (S.kind === 'combo') return `<div class="ta-letter">${x.ch}</div><div class="fc-small">${x.tr}</div>`;
      if (S.kind === 'word') return `<div class="fc-big">${x.e}</div><div class="ta-word">${x.ch}</div><div class="fc-small">${x.tr} · ${x.en}</div>`;
      return `<div class="ta-letter">${x.ch}</div><div class="fc-small">“${x.tr}”</div><div class="ta-eg">${x.e} <b>${x.word}</b> <span>${x.wtr} · ${x.en}</span></div>`;
    }
    function learn() {
      stage.innerHTML = ''; const x = list[i], end = i === list.length - 1, card = c.el('button', 'fc-card ta-card'); card.type = 'button'; card.innerHTML = cardHTML(x); card.onclick = () => c.say(S.kind === 'letter' && x.word !== x.ch ? [x.ch, x.word] : x.ch, 'ta');
      const row = c.el('div', 'row'), prev = c.el('button', 'btn big', '◀'), say = c.el('button', 'btn big', '🔊'), next = c.el('button', 'btn big on', end ? '🎯 Play' : '▶'); prev.disabled = !i;
      prev.onclick = () => { i--; learn(); }; next.onclick = () => { if (end) play(); else { i++; learn(); } }; say.onclick = card.onclick; row.append(prev, say, next);
      const strip = c.el('div', 'ta-strip'); if (S.kind !== 'word') list.forEach((y, k) => { const b = c.el('button', 'ta-chip' + (k === i ? ' on' : ''), y.ch); b.type = 'button'; b.onclick = () => { i = k; learn(); }; strip.append(b); });
      stage.append(c.el('div', 'status', `${i + 1} of ${list.length} · tap the card to hear it`), card, row, strip); card.onclick();
    }
    function play() {
      stage.innerHTML = ''; const pool = round > 4 && c.level > 3 && S.kind === 'letter' && S.learn ? (list[0] === VOWELS[0] || VOWELS.includes(list[0]) ? VOWELS : CONS) : list; let x; do { x = c.pick(round > 4 ? pool : list); } while (x === last); last = x;
      const opts = c.shuffle([x, ...c.shuffle((pool.length > N ? pool : S.kind === 'letter' ? VOWELS : S.kind === 'word' ? WORDS : COMBOS).filter(y => y !== x && y.ch !== x.ch && y.tr !== x.tr)).slice(0, N - 1)]); let ask, label, show = '', aloud;
      if (S.kind === 'word') { ask = little ? `Which word is ${x.en}?` : `Find the Tamil word for ${x.en}`; show = `<div class="fc-big">${x.e}</div>`; label = o => o.ch; }
      else if (S.kind === 'combo') { ask = `Which one says “${x.tr}”?`; aloud = ['Which one says', ['ta', x.ch]]; label = o => o.ch; }
      else if (little || round % 2) { ask = `Which picture has the letter ${x.ch}?`; aloud = ['Which picture has the letter', ['ta', x.ch]]; show = `<div class="ta-letter">${x.ch}</div>`; label = o => `<span class="ta-pic">${o.e}</span><span>${o.word}</span>`; }
      else { ask = 'How do you say this letter?'; show = `<div class="ta-letter">${x.ch}</div>`; label = o => o.tr; }
      const card = c.el('div', 'ta-q'), row = c.el('div', 'row ta-opts'); card.innerHTML = show; let locked = false;
      opts.forEach(o => { const b = c.el('button', 'btn big'); b.type = 'button'; b.innerHTML = label(o); b.dataset.ok = o === x ? '1' : '';
        b.onclick = () => { if (locked) return; if (o !== x) { wrong++; c.bad(); App.shake(b); return; }
          locked = true; b.classList.add('yes'); c.good(); c.say(x.ch, 'ta'); round++; c.wait(() => round < ROUNDS ? play() : c.passed(c.starsFor(wrong), 'அருமை! Super!', S.learn && S.kind !== 'word' ? `You know ${chars(list.slice(0, 6))}` : 'You remembered them all'), 950); }; row.append(b); });
      stage.append(c.el('div', 'status', '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round)), c.el('div', 'prompt', ask), card, row); c.say(aloud || ask);
    }
    S.learn ? learn() : play();
  }

  /* ---- Vinoth: expert challenges ---- */
  const KURAL = [
    [1, 'அகர முதல எழுத்தெல்லாம் ஆதி', 'பகவன் முதற்றே உலகு', 'As A is first of all letters, the Primal God is first of the world.'],
    [2, 'கற்றதனால் ஆய பயனென்கொல் வாலறிவன்', 'நற்றாள் தொழாஅர் எனின்', 'What use is learning if one does not bow at the feet of the Pure Knower?'],
    [50, 'வையத்துள் வாழ்வாங்கு வாழ்பவன் வானுறையும்', 'தெய்வத்துள் வைக்கப் படும்', 'One who lives on earth as one should will be counted among the gods.'],
    [72, 'அன்பிலார் எல்லாம் தமக்குரியர் அன்புடையார்', 'என்பும் உரியர் பிறர்க்கு', 'The loveless keep all for themselves; the loving give even their bones.'],
    [80, 'அன்பின் வழியது உயிர்நிலை அஃதிலார்க்கு', 'என்புதோல் போர்த்த உடம்பு', 'Life lives in love; without it a body is bone wrapped in skin.'],
    [100, 'இனிய உளவாக இன்னாத கூறல்', 'கனியிருப்பக் காய்கவர்ந் தற்று', 'Harsh words when kind ones exist: like picking unripe fruit beside ripe.'],
    [110, 'எந்நன்றி கொன்றார்க்கும் உய்வுண்டாம் உய்வில்லை', 'செய்ந்நன்றி கொன்ற மகற்கு', 'Every wrong may be redeemed, but not ingratitude.'],
    [127, 'யாகாவா ராயினும் நாகாக்க காவாக்கால்', 'சோகாப்பர் சொல்லிழுக்குப் பட்டு', 'Whatever else you guard, guard your tongue.'],
    [129, 'தீயினால் சுட்டபுண் உள்ளாறும் ஆறாதே', 'நாவினால் சுட்ட வடு', 'A burn from fire heals; a scar from the tongue never does.'],
    [314, 'இன்னாசெய் தாரை ஒறுத்தல் அவர்நாண', 'நன்னயம் செய்து விடல்', 'Punish those who hurt you by doing them good and shaming them.'],
    [391, 'கற்க கசடறக் கற்பவை கற்றபின்', 'நிற்க அதற்குத் தக', 'Learn thoroughly what is worth learning, then live by it.'],
    [396, 'தொட்டனைத் தூறும் மணற்கேணி மாந்தர்க்குக்', 'கற்றனைத் தூறும் அறிவு', 'As a sand well yields as deep as you dig, wisdom flows as much as you learn.'],
    [423, 'எப்பொருள் யார்யார்வாய்க் கேட்பினும் அப்பொருள்', 'மெய்ப்பொருள் காண்பது அறிவு', 'Whoever says it, wisdom is finding the truth in it.'],
    [467, 'எண்ணித் துணிக கருமம் துணிந்தபின்', 'எண்ணுவம் என்பது இழுக்கு', 'Think, then act; to think after starting is a fault.'],
    [595, 'வெள்ளத் தனைய மலர்நீட்டம் மாந்தர்தம்', 'உள்ளத் தனையது உயர்வு', 'The lotus stem rises with the water; a person rises with their spirit.'],
    [611, 'அருமை உடைத்தென் றசாவாமை வேண்டும்', 'பெருமை முயற்சி தரும்', 'Never lose heart because a task is hard; effort brings greatness.'],
    [619, 'தெய்வத்தான் ஆகா தெனினும் முயற்சிதன்', 'மெய்வருத்தக் கூலி தரும்', 'Even if fate denies it, effort pays the wage of your toil.'],
    [621, 'இடுக்கண் வருங்கால் நகுக அதனை', 'அடுத்தூர்வது அஃதொப்ப தில்', 'Laugh when trouble comes; nothing defeats it better.'],
    [664, 'சொல்லுதல் யார்க்கும் எளிய அரியவாம்', 'சொல்லிய வண்ணம் செயல்', 'Saying is easy for all; doing as one said is rare.'],
    [788, 'உடுக்கை இழந்தவன் கைபோல ஆங்கே', 'இடுக்கண் களைவதாம் நட்பு', 'Friendship rescues at once, like a hand catching a slipping garment.'],
    [948, 'நோய்நாடி நோய்முதல் நாடி அதுதணிக்கும்', 'வாய்நாடி வாய்ப்பச் செயல்', 'Find the illness, its cause and its cure, then act.']
  ];
  const PROVERBS = [
    ['சிறு துளி', 'பெரு வெள்ளம்', 'Small drops make a great flood.'], ['யானைக்கும்', 'அடி சறுக்கும்', 'Even an elephant can slip.'],
    ['ஆழம் தெரியாமல்', 'காலை விடாதே', "Don't put your foot in without knowing the depth."], ['அகத்தின் அழகு', 'முகத்தில் தெரியும்', 'The beauty within shows on the face.'],
    ['கற்றது கைமண் அளவு', 'கல்லாதது உலகளவு', 'What we know is a handful of sand; what we don\'t is the size of the world.'],
    ['காற்றுள்ள போதே', 'தூற்றிக் கொள்', 'Winnow while the wind blows.'], ['பதறாத காரியம்', 'சிதறாது', 'A task done calmly will not fall apart.'],
    ['தூரத்துப் பச்சை', 'கண்ணுக்குக் குளிர்ச்சி', 'Distant green soothes the eye (the grass is greener).'], ['ஆடத் தெரியாதவள்', 'மேடை கோணல் என்றாளாம்', 'She who cannot dance blames the crooked stage.'],
    ['முயற்சி', 'திருவினை ஆக்கும்', 'Effort brings prosperity.'], ['பாம்பின் கால்', 'பாம்பறியும்', 'Only a snake knows a snake\'s legs.']
  ];
  const PURE = [['Computer', 'கணினி'], ['Bus', 'பேருந்து'], ['Mobile phone', 'அலைபேசி'], ['Bicycle', 'மிதிவண்டி'], ['Ice cream', 'பனிக்கூழ்'], ['Internet', 'இணையம்'],
    ['E-mail', 'மின்னஞ்சல்'], ['Television', 'தொலைக்காட்சி'], ['Train', 'தொடர்வண்டி'], ['Coffee', 'குளம்பி'], ['Website', 'இணையதளம்'], ['Password', 'கடவுச்சொல்'],
    ['Battery', 'மின்கலம்'], ['Car', 'மகிழுந்து'], ['Hotel', 'உணவகம்'], ['Software', 'மென்பொருள்'], ['Printer', 'அச்சுப்பொறி'], ['Selfie', 'தம்படம்']];
  const NUMS = [[1, '௧'], [2, '௨'], [3, '௩'], [4, '௪'], [5, '௫'], [6, '௬'], [7, '௭'], [8, '௮'], [9, '௯'], [10, '௰'], [100, '௱'], [1000, '௲']];

  const MODES = {
    kural: { name: '📜 Thirukkural', q() { const x = this._c.pick(KURAL);
      return { ask: `Complete Kural ${x[0]}`, show: x[1] + ' …', ans: x[2], opts: [x[2], ...this._c.shuffle(KURAL.filter(y => y !== x)).slice(0, 3).map(y => y[2])], note: x[3] }; } },
    proverb: { name: '🗣️ Pazhamozhi', q() { const x = this._c.pick(PROVERBS);
      return { ask: 'Complete the proverb', show: x[0] + ' …', ans: x[1], opts: [x[1], ...this._c.shuffle(PROVERBS.filter(y => y !== x)).slice(0, 3).map(y => y[1])], note: x[2] }; } },
    pure: { name: '🌿 Thani Tamil', q() { const x = this._c.pick(PURE);
      return { ask: 'Pure Tamil word for…', show: x[0], ans: x[1], opts: [x[1], ...this._c.shuffle(PURE.filter(y => y !== x)).slice(0, 3).map(y => y[1])], note: `${x[0]} = ${x[1]}` }; } },
    nums: { name: '௧௨௩ Numerals', q() { const c = this._c, v = c.rand(3) === 0 ? c.pick([10, 100, 1000]) : 1 + c.rand(9), g = n => NUMS.find(y => y[0] === n)[1];
      const multi = c.rand(2) && v < 10, w = multi ? (1 + c.rand(9)) * 10 + v : v;
      const glyph = n => n > 10 && n < 100 ? (n >= 20 ? g(Math.floor(n / 10)) : '') + g(10) + (n % 10 ? g(n % 10) : '') : g(n);
      const a = String(w), opts = new Set([a]); while (opts.size < 4) opts.add(String(Math.max(1, w + c.rand(19) - 9)));
      return { ask: 'What number is this?', show: glyph(w), ans: a, opts: [...opts], note: `${glyph(w)} = ${w}` }; } }
  };

  const PASS = [6, 8, 9];
  App.add({ who: 'vinoth', id: 'tamil-expert', title: 'Tamil Expert', icon: '📜', blurb: 'Kural, proverbs, pure Tamil', levels: 12, goal: i => `${MODES[Object.keys(MODES)[i % 4]].name}, ${PASS[i >> 2]} of 10`, start(root, c) {
    const ROUNDS = 10, NEED = PASS[c.level >> 2], mode = Object.keys(MODES)[c.level % 4]; let round = 0, score = 0;
    Object.values(MODES).forEach(m => m._c = c);
    const stage = c.el('div', 'ta-stage'); root.append(stage);
    function paint() {
      stage.innerHTML = '';
      const q = MODES[mode].q(), opts = c.shuffle(q.opts), note = c.el('div', 'ta-note'), box = c.el('div', 'ta-opts col');
      let done = false;
      opts.forEach(o => { const b = c.el('button', 'btn ta-long', o); b.dataset.ok = o === q.ans ? '1' : '';
        b.onclick = () => { if (done) return; done = true; const right = o === q.ans; if (right) { score++; c.good(); } else { c.bad(); b.classList.add('wrong'); }
          [...box.children].forEach(x => { if (x.dataset.ok) x.classList.add('on'); }); note.textContent = q.note; if (mode === 'pure') c.say(q.ans, 'ta'); else if (mode !== 'nums') c.say(q.show.replace(' …', '') + ' ' + q.ans, 'ta'); round++;
          const nx = c.el('button', 'btn big on', round >= ROUNDS ? 'See score' : 'Next ▶'); nx.onclick = () => {
            if (round < ROUNDS) return paint();
score >= NEED ? c.passed(score === ROUNDS ? 3 : score > NEED ? 2 : 1, score >= 9 ? 'புலவர்! A true scholar' : 'நன்று! Well done', `${score} of ${ROUNDS}`) : c.failed('இன்னும் ஒரு முறை!', `${score} of ${ROUNDS}. You need ${NEED}`, '📜'); };
          stage.append(nx); };
        box.append(b); });
            stage.append(c.el('div', 'status', `Question ${round + 1} of ${ROUNDS} · ✅ ${score} · you need ${NEED}`), c.el('div', 'prompt', q.ask), c.el('div', 'ta-big ' + (mode === 'nums' ? 'num' : ''), q.show), box, note);
    }
    paint();
  }});


  /* ---- Tamil tracing: trace each letter over a dotted guide ---- */
  const traceSets = who => [...cut(VOWELS, 3), ...cut(CONS, 3), ...(who === 'aara' ? [] : [...cut(COMBOS.map(x => ({ ...x, word: '', e: '' })), 6), ...cut(WORDS.map(x => ({ ...x, word: x.ch, wtr: x.tr })), 5)])].map(list => ({ list }));
  function trace(root, c, who) {
    const little = who === 'aara', SIZE = 400, STEP = 7, D = App.dpr;
    const list = traceSets(who)[c.level].list;
    const INKS = ['#db2777', '#7c3aed', '#2563eb', '#059669', '#ea580c', '#dc2626'];
    let idx = 0, mask, targets, outside, samples, drawing = false, last = null, done = false, ink;
    const info = c.el('div', 'ta-eg ta-trace-eg'), status = c.el('div', 'status');
    const canvas = c.el('canvas', 'board ta-trace'); canvas.width = canvas.height = SIZE * D;
    const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.scale(D, D);
    const row = c.el('div', 'row'), prev = c.el('button', 'btn big', '◀'), again = c.el('button', 'btn big', '🧽 Again'), hear = c.el('button', 'btn big', '🔊'), next = c.el('button', 'btn big on', '▶');
    row.append(prev, again, hear, next); root.append(info, canvas, status, row);
    const item = () => list[idx], got = Array(list.length).fill(0);
    let gx = SIZE / 2, gy = SIZE / 2;
    function guide(ch) {
      const fam = '"Tamil Sangam MN","Noto Sans Tamil","Latha",system-ui,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      let fs = 300; ctx.font = `700 ${fs}px ${fam}`;
      const box = () => { const m = ctx.measureText(ch); return [m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, m]; };
      let [w, h] = box(); const k = Math.min(SIZE * .8 / w, SIZE * .74 / h); fs = Math.floor(fs * k); ctx.font = `700 ${fs}px ${fam}`;
      const [, , m] = box();
      gx = SIZE / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
      gy = SIZE / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    }
    function draw() {
      const x = item(); done = false; outside = 0; samples = 0; ink = INKS[(c.level * 3 + idx) % INKS.length];
      ctx.clearRect(0, 0, SIZE, SIZE); guide(x.ch);
      ctx.fillStyle = '#000'; ctx.fillText(x.ch, gx, gy);
      const px = ctx.getImageData(0, 0, SIZE * D, SIZE * D).data, at = (X, Y) => px[((Math.round(Y) * D) * SIZE * D + Math.round(X) * D) * 4 + 3];
      mask = (X, Y) => X >= 0 && Y >= 0 && X < SIZE && Y < SIZE && at(X, Y) > 40;
      targets = []; for (let y = 0; y < SIZE; y += STEP) for (let X = 0; X < SIZE; X += STEP) if (at(X, y) > 200) targets.push({ x: X, y, hit: false });
      canvas.dataset.pts = JSON.stringify(targets.map(t => [t.x, t.y]));
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = '#eef2f7'; ctx.fillText(x.ch, gx, gy);
      ctx.setLineDash([6, 7]); ctx.lineWidth = 2.5; ctx.strokeStyle = '#94a3b8'; ctx.strokeText(x.ch, gx, gy); ctx.setLineDash([]);
      const st = got[idx];
      info.innerHTML = x.word ? `${x.e} <b>${x.word}</b> <span>${x.wtr || x.tr}${x.en ? ' · ' + x.en : ''}</span>` : `<b>${x.ch}</b> <span>“${x.tr}”</span>`;
      status.textContent = `${idx + 1} of ${list.length} · trace it with your finger${st ? ' · ' + '⭐'.repeat(st) : ''}`;
      prev.disabled = !idx; next.disabled = !st || idx === list.length - 1; c.say(x.word && x.word !== x.ch ? [x.ch, x.word] : x.ch, 'ta');
    }
    const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * SIZE / r.width, (e.clientY - r.top) * SIZE / r.height]; };
    const brush = little ? 40 : 30, reach = little ? 20 : 15;
    function stroke(p) {
      ctx.globalCompositeOperation = 'source-atop'; ctx.strokeStyle = ink; ctx.lineWidth = brush; ctx.lineCap = ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
      const n = Math.max(1, Math.ceil(Math.hypot(p[0] - last[0], p[1] - last[1]) / 4));
      for (let i = 0; i <= n; i++) {
        const X = last[0] + (p[0] - last[0]) * i / n, Y = last[1] + (p[1] - last[1]) * i / n;
        samples++; if (!mask(X, Y) && !mask(X + 8, Y) && !mask(X - 8, Y) && !mask(X, Y + 8) && !mask(X, Y - 8)) outside++;
        targets.forEach(t => { if (!t.hit && Math.abs(t.x - X) < reach && Math.abs(t.y - Y) < reach) t.hit = true; });
      }
      last = p;
      const cover = targets.filter(t => t.hit).length / targets.length;
      if (!done && cover > (little ? .8 : .86)) {
        const messy = outside / samples;
        if (messy > (little ? .45 : .3)) { status.textContent = 'Nearly! Try to stay inside the dotted lines 🧽'; return; }
        done = true; const st = messy < .12 ? 3 : messy < .25 ? 2 : 1; got[idx] = Math.max(got[idx], st); next.disabled = idx === list.length - 1;
        c.good(); c.say([item().ch, 'அருமை'], 'ta'); status.textContent = `${'⭐'.repeat(st)} அருமை! Beautiful!`; canvas.classList.add('ta-done');
        c.wait(() => canvas.classList.remove('ta-done'), 900);
c.wait(() => { if (got.every(Boolean)) c.passed(Math.round(got.reduce((x, y) => x + y, 0) / got.length), 'All traced!', chars(list)); else { idx = got.findIndex(g => !g); draw(); } }, 1500);
      }
    }
    c.on(canvas, 'pointerdown', e => { e.preventDefault(); drawing = true; last = pos(e); stroke(last); });
    c.on(canvas, 'pointermove', e => { if (drawing) stroke(pos(e)); });
    c.on(window, 'pointerup', () => { drawing = false; }); c.on(window, 'pointercancel', () => { drawing = false; });
    prev.onclick = () => { if (idx) { idx--; draw(); } };
    next.onclick = () => { if (idx < list.length - 1) { idx++; draw(); } };
    again.onclick = draw; hear.onclick = () => c.say(item().word && item().word !== item().ch ? [item().ch, item().word] : item().ch, 'ta');
    draw();
  }
  ['aara', 'aathvik'].forEach(who => App.add({ who, id: 'tamiltrace-' + who, title: 'Tamil Tracing', icon: '✍️', blurb: 'Trace அ ஆ இ', levels: traceSets(who).length, goal: i => chars(traceSets(who)[i].list), start: (root, c) => trace(root, c, who) }));
  ['aara', 'aathvik'].forEach(who => App.add({ who, id: 'tamil-' + who, title: 'Learn Tamil', icon: '🪔', blurb: 'அ ஆ இ from the start', levels: lessons(who).length, goal: i => lessons(who)[i].name, start: (root, c) => kids(root, c, who) }));
})();
