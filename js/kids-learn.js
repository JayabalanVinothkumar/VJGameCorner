/* Flashcards and Languages for both kids. Works offline (recorded voices, see js/voice.js). */
(() => {

  /* ---------- Flashcards ---------- */
  const CARD = (fb, fs, bb, bs) => ({ fb, fs: fs || '', bb, bs: bs || '' });
  const times = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].flatMap(a => [3, 4, 6, 7, 8, 9, 12].map(b => CARD(`${a} × ${b}`, '', String(a * b))));
  const DECKS = {
    aara: {
      '🐶 Animals': [['🐶', 'Dog', 'Woof woof!'], ['🐱', 'Cat', 'Meow!'], ['🐮', 'Cow', 'Moo!'], ['🐑', 'Sheep', 'Baa!'], ['🐘', 'Elephant', 'Big and grey'], ['🦁', 'Lion', 'Roar!'], ['🐸', 'Frog', 'Ribbit!'], ['🐧', 'Penguin', 'Waddles on ice'], ['🐢', 'Turtle', 'Slow and steady'], ['🦒', 'Giraffe', 'Very tall']].map(([e, n, s]) => CARD(e, '', n, s)),
      '🎨 Colours': [['#ef4444', 'Red'], ['#3b82f6', 'Blue'], ['#22c55e', 'Green'], ['#facc15', 'Yellow'], ['#f97316', 'Orange'], ['#a855f7', 'Purple'], ['#ec4899', 'Pink'], ['#92400e', 'Brown']].map(([h, n]) => CARD(`<i class="fc-dot" style="background:${h}"></i>`, '', n)),
      '🔢 Numbers': ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'].map((w, i) => CARD('⭐'.repeat(i + 1), '', `${i + 1}`, w)),
      '🔷 Shapes': [['⭕', 'Circle', 'Round like a ball'], ['🟦', 'Square', '4 equal sides'], ['🔺', 'Triangle', '3 sides'], ['⭐', 'Star', 'Twinkle twinkle'], ['❤️', 'Heart', 'Full of love'], ['🔶', 'Diamond', 'Like a kite']].map(([e, n, s]) => CARD(e, '', n, s)),
      '🍎 Fruit': [['🍎', 'Apple'], ['🍌', 'Banana'], ['🍇', 'Grapes'], ['🍓', 'Strawberry'], ['🍊', 'Orange'], ['🍉', 'Watermelon'], ['🍍', 'Pineapple'], ['🥭', 'Mango']].map(([e, n]) => CARD(e, '', n)),
      '🔤 ABC': 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l, i) => CARD(l, '', `${l} is for ${['Apple', 'Ball', 'Cat', 'Dog', 'Egg', 'Fish', 'Goat', 'Hat', 'Ice cream', 'Jam', 'Kite', 'Lion', 'Moon', 'Nest', 'Orange', 'Pig', 'Queen', 'Rain', 'Sun', 'Tree', 'Umbrella', 'Van', 'Water', 'Xylophone', 'Yo-yo', 'Zebra'][i]}`, ['🍎', '⚽', '🐱', '🐶', '🥚', '🐟', '🐐', '🎩', '🍦', '🍯', '🪁', '🦁', '🌙', '🪺', '🍊', '🐷', '👑', '🌧️', '☀️', '🌳', '☂️', '🚐', '💧', '🎶', '🪀', '🦓'][i]))
    },
    aathvik: {
      '✖️ Times tables': times,
      '🌍 Capitals': [['France', 'Paris'], ['Germany', 'Berlin'], ['Spain', 'Madrid'], ['Italy', 'Rome'], ['United Kingdom', 'London'], ['India', 'New Delhi'], ['Japan', 'Tokyo'], ['Egypt', 'Cairo'], ['Brazil', 'Brasília'], ['Canada', 'Ottawa'], ['Australia', 'Canberra'], ['USA', 'Washington, D.C.']].map(([a, b]) => CARD('🌍', `Capital of ${a}?`, b)),
      '🪐 Space': [['Closest planet to the Sun?', 'Mercury'], ['The red planet?', 'Mars'], ['Biggest planet?', 'Jupiter'], ['Planet with famous rings?', 'Saturn'], ['The star at the centre of our solar system?', 'The Sun'], ['Our galaxy is called?', 'The Milky Way'], ['What orbits the Earth?', 'The Moon'], ['How many planets in the solar system?', '8']].map(([q, a]) => CARD('🪐', q, a)),
      '🔬 Science': [['Water is H₂O. What gas do we breathe in?', 'Oxygen'], ['Plants make food using light. What is it called?', 'Photosynthesis'], ['Force that pulls things to the ground?', 'Gravity'], ['Hardest natural material?', 'Diamond'], ['Centre of an atom?', 'The nucleus'], ['Boiling point of water?', '100 °C'], ['Which organ pumps blood?', 'The heart'], ['What do bees make?', 'Honey']].map(([q, a]) => CARD('🔬', q, a)),
      '² Squares': Array.from({ length: 12 }, (_, i) => CARD(`${i + 1}²`, '', String((i + 1) ** 2)))
    }
  };

  /* what the voice says for the back of a card */
  const spoken = x => /^\d+$/.test(x.bb) && /^[A-Z]/.test(x.bs) ? x.bs : /[a-z]/i.test(x.bs) ? [x.bb, x.bs] : x.bb;

  function flashcards(root, c, who) {
    const decks = DECKS[who], names = Object.keys(decks);
    let queue, total, flipped, current;
    const pick = c.el('div', 'row'), status = c.el('div', 'status'), card = c.el('button', 'fc-card'), row = c.el('div', 'row'), hear = c.el('button', 'btn', '🔊');
    const again = c.el('button', 'btn big', '😕 Again'), got = c.el('button', 'btn big on', '😀 Got it');
    const inner = c.el('div', 'fc-inner'), front = c.el('div', 'fc-face fc-front'), back = c.el('div', 'fc-face fc-back'); inner.append(front, back); card.append(inner);
    row.append(again, got); root.append(pick, status, card, row, c.el('div', 'keyhelp', '⌨️ Space turns the card · ← Again · → Got it'));
    names.forEach((n, i) => { const b = c.el('button', 'btn', n); b.onclick = () => begin(i); pick.append(b); });
    let deckIndex = 0;
    const face = (el, big, small) => { el.innerHTML = `<div class="fc-big">${big}</div>${small ? `<div class="fc-small">${small}</div>` : ''}`; };
    function show() {
      current = queue[0]; flipped = false; card.classList.remove('flip'); face(front, current.fb, current.fs); face(back, current.bb, current.bs);
      status.textContent = `${total - queue.length} of ${total} learned`; again.disabled = got.disabled = true;
      [...pick.children].forEach((b, i) => b.classList.toggle('on', i === deckIndex));
    }
    function flip() { flipped = !flipped; card.classList.toggle('flip', flipped); again.disabled = got.disabled = !flipped; c.tone(flipped ? 520 : 400, .05); if (flipped) c.say(spoken(current)); }
    function next(known) {
      if (!flipped) return; const cur = queue.shift();
      if (known) c.good(); else { c.bad(); queue.splice(Math.min(3, queue.length), 0, cur); }
      if (!queue.length) { status.textContent = `${total} of ${total} learned`; c.win('Deck complete!', `You learned all ${total} cards`, () => begin(deckIndex), '🃏'); return; }
      show();
    }
    function begin(i) { deckIndex = i; queue = c.shuffle(decks[names[i]].slice()); total = queue.length; show(); }
    card.onclick = flip; again.onclick = () => next(false); got.onclick = () => next(true);
    c.on(window, 'keydown', e => { if (document.getElementById('overlay')) return; if (e.key === ' ') { e.preventDefault(); flip(); } else if (e.key === 'ArrowLeft') next(false); else if (e.key === 'ArrowRight') next(true); });
    begin(0);
  }

  /* ---------- Languages ---------- */
  const LANGS = { de: ['🇩🇪', 'German'], fr: ['🇫🇷', 'French'], es: ['🇪🇸', 'Spanish'], ta: ['🇮🇳', 'Tamil'] };
  const W = (e, en, de, fr, es, ta, tr) => ({ e, en, de, fr, es, ta, tr });
  const TOPICS = {
    '🐶 Animals': [W('🐶', 'dog', 'der Hund', 'le chien', 'el perro', 'நாய்', 'naai'), W('🐱', 'cat', 'die Katze', 'le chat', 'el gato', 'பூனை', 'poonai'), W('🐮', 'cow', 'die Kuh', 'la vache', 'la vaca', 'பசு', 'pasu'), W('🐴', 'horse', 'das Pferd', 'le cheval', 'el caballo', 'குதிரை', 'kudhirai'),
      W('🐘', 'elephant', 'der Elefant', "l'éléphant", 'el elefante', 'யானை', 'yaanai'), W('🐟', 'fish', 'der Fisch', 'le poisson', 'el pez', 'மீன்', 'meen'), W('🐦', 'bird', 'der Vogel', "l'oiseau", 'el pájaro', 'பறவை', 'paravai'), W('🐒', 'monkey', 'der Affe', 'le singe', 'el mono', 'குரங்கு', 'kurangu')],
    '🎨 Colours': [W('🔴', 'red', 'rot', 'rouge', 'rojo', 'சிவப்பு', 'sivappu'), W('🔵', 'blue', 'blau', 'bleu', 'azul', 'நீலம்', 'neelam'), W('🟢', 'green', 'grün', 'vert', 'verde', 'பச்சை', 'pachchai'), W('🟡', 'yellow', 'gelb', 'jaune', 'amarillo', 'மஞ்சள்', 'manjal'),
      W('⚫', 'black', 'schwarz', 'noir', 'negro', 'கருப்பு', 'karuppu'), W('⚪', 'white', 'weiß', 'blanc', 'blanco', 'வெள்ளை', 'vellai'), W('🟠', 'orange', 'orange', 'orange', 'naranja', 'ஆரஞ்சு', 'aaranju'), W('🟣', 'purple', 'lila', 'violet', 'morado', 'ஊதா', 'oodhaa')],
    '🔢 Numbers': [W('1️⃣', 'one', 'eins', 'un', 'uno', 'ஒன்று', 'ondru'), W('2️⃣', 'two', 'zwei', 'deux', 'dos', 'இரண்டு', 'irandu'), W('3️⃣', 'three', 'drei', 'trois', 'tres', 'மூன்று', 'moondru'), W('4️⃣', 'four', 'vier', 'quatre', 'cuatro', 'நான்கு', 'naangu'),
      W('5️⃣', 'five', 'fünf', 'cinq', 'cinco', 'ஐந்து', 'ainthu'), W('6️⃣', 'six', 'sechs', 'six', 'seis', 'ஆறு', 'aaru'), W('7️⃣', 'seven', 'sieben', 'sept', 'siete', 'ஏழு', 'ezhu'), W('8️⃣', 'eight', 'acht', 'huit', 'ocho', 'எட்டு', 'ettu'),
      W('9️⃣', 'nine', 'neun', 'neuf', 'nueve', 'ஒன்பது', 'onbathu'), W('🔟', 'ten', 'zehn', 'dix', 'diez', 'பத்து', 'paththu')],
    '🍎 Food': [W('🍎', 'apple', 'der Apfel', 'la pomme', 'la manzana', 'ஆப்பிள்', 'aappil'), W('🍌', 'banana', 'die Banane', 'la banane', 'el plátano', 'வாழைப்பழம்', 'vaazhaipazham'), W('💧', 'water', 'das Wasser', "l'eau", 'el agua', 'தண்ணீர்', 'thanneer'), W('🥛', 'milk', 'die Milch', 'le lait', 'la leche', 'பால்', 'paal'),
      W('🍞', 'bread', 'das Brot', 'le pain', 'el pan', 'ரொட்டி', 'rotti'), W('🍚', 'rice', 'der Reis', 'le riz', 'el arroz', 'சாதம்', 'saadham'), W('🥚', 'egg', 'das Ei', "l'œuf", 'el huevo', 'முட்டை', 'muttai'), W('🥕', 'carrot', 'die Karotte', 'la carotte', 'la zanahoria', 'கேரட்', 'kaerat')],
    '👋 Words': [W('👋', 'hello', 'Hallo', 'Bonjour', 'Hola', 'வணக்கம்', 'vanakkam'), W('🙏', 'thank you', 'Danke', 'Merci', 'Gracias', 'நன்றி', 'nandri'), W('🤝', 'please', 'Bitte', "S'il vous plaît", 'Por favor', 'தயவுசெய்து', 'thayavuseidhu'), W('✅', 'yes', 'Ja', 'Oui', 'Sí', 'ஆம்', 'aam'), W('❌', 'no', 'Nein', 'Non', 'No', 'இல்லை', 'illai'), W('😔', 'sorry', 'Entschuldigung', 'Désolé', 'Lo siento', 'மன்னிக்கவும்', 'mannikkavum')],
    '👪 Family': [W('👩', 'mum', 'die Mama', 'la maman', 'la mamá', 'அம்மா', 'amma'), W('👨', 'dad', 'der Papa', 'le papa', 'el papá', 'அப்பா', 'appa'), W('👵', 'grandma', 'die Oma', 'la grand-mère', 'la abuela', 'பாட்டி', 'paatti'), W('👴', 'grandpa', 'der Opa', 'le grand-père', 'el abuelo', 'தாத்தா', 'thaathaa'),
      W('👶', 'baby', 'das Baby', 'le bébé', 'el bebé', 'குழந்தை', 'kuzhandhai'), W('🏠', 'house', 'das Haus', 'la maison', 'la casa', 'வீடு', 'veedu')]
  };
  function languages(root, c) {
    const L = Object.keys(LANGS), T = Object.keys(TOPICS);
    let lang = 'de', topic = T[0], mode = 'learn', i = 0, round = 0, ok = 0;
    const lrow = c.el('div', 'row'), trow = c.el('div', 'row'), mrow = c.el('div', 'row'), stage = c.el('div', 'lg-stage');
    root.append(lrow, trow, mrow, stage);
    const chips = (row, items, get, set, label) => { row.innerHTML = ''; items.forEach(k => { const b = c.el('button', 'btn' + (get() === k ? ' on' : ''), label(k)); b.dataset.k = k; b.onclick = () => { set(k); paint(); }; row.append(b); }); };
    const word = w => w[lang], pron = w => lang === 'ta' ? w.tr : '';
    function paint() {
      chips(lrow, L, () => lang, k => { lang = k; i = 0; round = 0; ok = 0; }, k => `${LANGS[k][0]} ${LANGS[k][1]}`);
      chips(trow, T, () => topic, k => { topic = k; i = 0; round = 0; ok = 0; }, k => k);
      chips(mrow, ['learn', 'quiz'], () => mode, k => { mode = k; i = 0; round = 0; ok = 0; }, k => k === 'learn' ? '📖 Learn' : '🎯 Quiz');
      stage.innerHTML = ''; mode === 'learn' ? learn() : quiz();
    }
    function learn() {
      const list = TOPICS[topic], w = list[i % list.length];
      const card = c.el('button', 'fc-card lg-card'); card.innerHTML = `<div class="fc-big">${w.e}</div><div class="lg-word">${word(w)}</div>${pron(w) ? `<div class="fc-small">${pron(w)}</div>` : ''}<div class="fc-small">${w.en}</div>`;
      card.onclick = () => c.say(word(w), lang);
      const row = c.el('div', 'row'), prev = c.el('button', 'btn big', '◀'), next = c.el('button', 'btn big on', '▶'), say = c.el('button', 'btn big', '🔊');
      prev.onclick = () => { i = (i + list.length - 1) % list.length; paint(); }; next.onclick = () => { i = (i + 1) % list.length; paint(); }; say.onclick = card.onclick; row.append(prev, say, next);
      stage.append(c.el('div', 'status', `${i % list.length + 1} of ${list.length} · tap the card to hear it`), card, row); card.onclick(); c.tone(420, .05);
    }
    function quiz() {
      const list = TOPICS[topic], w = c.pick(list), opts = c.shuffle([w, ...c.shuffle(list.filter(x => x !== w)).slice(0, 2)]);
      const card = c.el('div', 'fc-card lg-card'); card.innerHTML = `<div class="fc-big">${w.e}</div><div class="fc-small">${w.en}</div>`;
      const row = c.el('div', 'row'); let locked = false;
      opts.forEach(o => { const b = c.el('button', 'btn big', word(o)); b.dataset.ok = o === w ? '1' : '';
        b.onclick = () => { if (locked) return; c.say(word(o), lang);
          if (o !== w) { c.bad(); b.classList.add('shake'); return; }
          locked = true; b.classList.add('on'); c.good(); round++; ok++; c.wait(() => round >= 8 ? c.win('Sprachprofi!', `${ok} words right`, () => { round = 0; ok = 0; paint(); }, '🌍') : paint(), 900); };
        row.append(b); });
      stage.append(c.el('div', 'status', `⭐ ${ok} · word ${round + 1} of 8`), c.el('div', 'prompt', `How do you say it in ${LANGS[lang][1]}?`), card, row);
    }
    paint();
  }

  App.voiced.push(() => ({
    en: Object.values(DECKS).flatMap(d => Object.values(d).flat()).flatMap(x => spoken(x)),
    ...Object.fromEntries(Object.keys(LANGS).map(l => [l, Object.values(TOPICS).flat().map(w => w[l])]))
  }));

  ['aara', 'aathvik'].forEach(who => {
    App.add({ who, id: 'flashcards-' + who, title: 'Flashcards', icon: '🃏', blurb: 'Flip and learn', start: (root, c) => flashcards(root, c, who) });
    App.add({ who, id: 'languages-' + who, title: 'Languages', icon: '🌍', blurb: 'German, French, Spanish, Tamil', start: (root, c) => languages(root, c) });
  });
})();
