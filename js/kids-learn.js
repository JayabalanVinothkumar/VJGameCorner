/* Flashcards and Languages for both kids. Works offline (recorded voices, see js/voice.js). */
(() => {

  /* ---------- Flashcards ---------- */
  const CARD = (fb, fs, bb, bs) => ({ fb, fs: fs || '', bb, bs: bs || '' });
  const times = (...rows) => rows.flatMap(a => [2, 3, 4, 5, 6, 7, 8, 9].map(b => CARD(`${a} × ${b}`, '', String(a * b)))), pics = text => text.split('|').map(x => { const [e, n, s] = x.split(':'); return CARD(e, '', n, s); }), quiz = (e, text) => text.split('|').map(x => { const [q, a] = x.split('='); return CARD(e, q, a); });
  const DECKS = {
    aara: {
      '🐶 Animals': [['🐶', 'Dog', 'Woof woof!'], ['🐱', 'Cat', 'Meow!'], ['🐮', 'Cow', 'Moo!'], ['🐑', 'Sheep', 'Baa!'], ['🐘', 'Elephant', 'Big and grey'], ['🦁', 'Lion', 'Roar!'], ['🐸', 'Frog', 'Ribbit!'], ['🐧', 'Penguin', 'Waddles on ice'], ['🐢', 'Turtle', 'Slow and steady'], ['🦒', 'Giraffe', 'Very tall']].map(([e, n, s]) => CARD(e, '', n, s)),
      '🎨 Colours': [['#ef4444', 'Red'], ['#3b82f6', 'Blue'], ['#22c55e', 'Green'], ['#facc15', 'Yellow'], ['#f97316', 'Orange'], ['#a855f7', 'Purple'], ['#ec4899', 'Pink'], ['#92400e', 'Brown']].map(([h, n]) => CARD(`<i class="fc-dot" style="background:${h}"></i>`, '', n)),
      '🔢 Numbers': ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'].map((w, i) => CARD('⭐'.repeat(i + 1), '', `${i + 1}`, w)),
      '🔷 Shapes': [['⭕', 'Circle', 'Round like a ball'], ['🟦', 'Square', '4 equal sides'], ['🔺', 'Triangle', '3 sides'], ['⭐', 'Star', 'Twinkle twinkle'], ['❤️', 'Heart', 'Full of love'], ['🔶', 'Diamond', 'Like a kite']].map(([e, n, s]) => CARD(e, '', n, s)),
      '🍎 Fruit': [['🍎', 'Apple'], ['🍌', 'Banana'], ['🍇', 'Grapes'], ['🍓', 'Strawberry'], ['🍊', 'Orange'], ['🍉', 'Watermelon'], ['🍍', 'Pineapple'], ['🥭', 'Mango']].map(([e, n]) => CARD(e, '', n)),
      '🚗 Things that move': pics('🚗:Car|🚌:Bus|🚂:Train|✈️:Aeroplane|⛵:Boat|🚲:Bicycle|🚀:Rocket|🚜:Tractor|🚁:Helicopter'),
      '🥕 Vegetables': pics('🥕:Carrot|🍅:Tomato|🌽:Corn|🥦:Broccoli|🥔:Potato|🥒:Cucumber|🧅:Onion|🍆:Aubergine|🍄:Mushroom'),
      '🌦️ Weather': pics('☀️:Sunny:It is warm outside|🌧️:Rainy:Take your umbrella|❄️:Snowy:Let us build a snowman|💨:Windy:Hold on to your hat|☁️:Cloudy:The sun is hiding|⛈️:Stormy:Thunder and lightning|🌈:Rainbow:Sun and rain together'),
      '😀 Feelings': pics('😀:Happy|😢:Sad|😡:Angry|😴:Tired|😲:Surprised|😨:Scared|🤒:Sick|🥰:In love'),
      '👃 My body': pics('👁️:Eye|👂:Ear|👃:Nose|👄:Mouth|✋:Hand|🦶:Foot|🦷:Tooth|💪:Arm|🦵:Leg'),
      '👩‍🚒 People at work': pics('👩‍⚕️:Doctor:Helps you when you are sick|👩‍🏫:Teacher:Works at school|👩‍🚒:Firefighter:Puts out fires|👮:Police officer:Keeps us safe|👩‍🌾:Farmer:Grows our food|👩‍🍳:Cook:Makes yummy food|👩‍✈️:Pilot:Flies an aeroplane|👩‍🚀:Astronaut:Flies into space'),
      '🔁 Opposites': pics('🐘 → 🐭:Big and small|🔥 → 🧊:Hot and cold|☀️ → 🌙:Day and night|⬆️ → ⬇️:Up and down|🐇 → 🐢:Fast and slow|😀 → 😢:Happy and sad|📂 → 📁:Open and closed|🪶 → 🪨:Light and heavy'),
      '🔤 ABC': 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l, i) => CARD(l, '', `${l} is for ${['Apple', 'Ball', 'Cat', 'Dog', 'Egg', 'Fish', 'Goat', 'Hat', 'Ice cream', 'Jam', 'Kite', 'Lion', 'Moon', 'Nest', 'Orange', 'Pig', 'Queen', 'Rain', 'Sun', 'Tree', 'Umbrella', 'Van', 'Water', 'Xylophone', 'Yo-yo', 'Zebra'][i]}`, ['🍎', '⚽', '🐱', '🐶', '🥚', '🐟', '🐐', '🎩', '🍦', '🍯', '🪁', '🦁', '🌙', '🪺', '🍊', '🐷', '👑', '🌧️', '☀️', '🌳', '☂️', '🚐', '💧', '🎶', '🪀', '🦓'][i]))
    },
    aathvik: {
      '✖️ Times 2, 3, 4': times(2, 3, 4),
      '🌍 Capitals': [['France', 'Paris'], ['Germany', 'Berlin'], ['Spain', 'Madrid'], ['Italy', 'Rome'], ['United Kingdom', 'London'], ['India', 'New Delhi'], ['Japan', 'Tokyo'], ['Egypt', 'Cairo'], ['Brazil', 'Brasília'], ['Canada', 'Ottawa'], ['Australia', 'Canberra'], ['USA', 'Washington, D.C.']].map(([a, b]) => CARD('🌍', `Capital of ${a}?`, b)),
      '🪐 Space': [['Closest planet to the Sun?', 'Mercury'], ['The red planet?', 'Mars'], ['Biggest planet?', 'Jupiter'], ['Planet with famous rings?', 'Saturn'], ['The star at the centre of our solar system?', 'The Sun'], ['Our galaxy is called?', 'The Milky Way'], ['What orbits the Earth?', 'The Moon'], ['How many planets in the solar system?', '8']].map(([q, a]) => CARD('🪐', q, a)),
      '🔬 Science': [['Water is H₂O. What gas do we breathe in?', 'Oxygen'], ['Plants make food using light. What is it called?', 'Photosynthesis'], ['Force that pulls things to the ground?', 'Gravity'], ['Hardest natural material?', 'Diamond'], ['Centre of an atom?', 'The nucleus'], ['Boiling point of water?', '100 °C'], ['Which organ pumps blood?', 'The heart'], ['What do bees make?', 'Honey']].map(([q, a]) => CARD('🔬', q, a)),
      '✖️ Times 5, 6, 7': times(5, 6, 7),
      '🧍 Human body': quiz('🧍', 'Biggest organ of the body?=The skin|How many bones does an adult have?=206|Which organ helps you think?=The brain|What do your lungs do?=They help you breathe|Where does food meet strong acid?=In the stomach|What carries oxygen in the blood?=Red blood cells|How many teeth do most adults have?=32|Which joint bends your leg?=The knee'),
      '🇩🇪 Germany': quiz('🇩🇪', 'Capital of Germany?=Berlin|Longest river in Germany?=The Rhine|Highest mountain in Germany?=The Zugspitze|How many federal states?=16|Famous gate in Berlin?=The Brandenburg Gate|Year the Berlin Wall fell?=1989|Colours of the German flag?=Black, red and gold|Who composed Ode to Joy?=Beethoven'),
      '🇮🇳 India': quiz('🇮🇳', 'Capital of India?=New Delhi|National animal of India?=The tiger|National bird of India?=The peacock|Famous white marble monument in Agra?=The Taj Mahal|Capital of Tamil Nadu?=Chennai|Year India became independent?=1947|How many spokes does the wheel on the flag have?=24|Festival of lights?=Diwali'),
      '✖️ Times 8, 9, 12': times(8, 9, 12),
      '🦖 Animal records': quiz('🦖', 'Fastest land animal?=The cheetah|Largest animal ever?=The blue whale|Tallest animal?=The giraffe|Largest bird?=The ostrich|How many hearts does an octopus have?=Three|Only mammal that can truly fly?=The bat|How many legs does a spider have?=Eight|Largest big cat?=The tiger'),
      '💡 Inventions': quiz('💡', 'Who flew the first powered aeroplane?=The Wright brothers|Who invented the World Wide Web?=Tim Berners Lee|Who is known for the first telephone patent?=Alexander Graham Bell|Who built a printing press with movable type in Mainz?=Johannes Gutenberg|Who discovered penicillin?=Alexander Fleming|Who thought of gravity when an apple fell?=Isaac Newton|Who wrote the first computer program?=Ada Lovelace|Who built the first petrol car in Germany?=Carl Benz'),
      '½ Fractions': quiz('🍕', 'One half in percent?=50 percent|One quarter in percent?=25 percent|Three quarters in percent?=75 percent|One tenth in percent?=10 percent|One fifth in percent?=20 percent|Half of a half?=One quarter|Two quarters are the same as?=One half|A whole in percent?=100 percent'),
      '² Squares': Array.from({ length: 12 }, (_, i) => CARD(`${i + 1}²`, '', String((i + 1) ** 2)))
    }
  };

  /* what the voice says for the back of a card */
  const spoken = x => /^\d+$/.test(x.bb) && /^[A-Z]/.test(x.bs) ? x.bs : /[a-z]/i.test(x.bs) ? [x.bb, x.bs] : x.bb;

  function flashcards(root, c, who) {
    const cards = Object.values(DECKS[who])[c.level]; let missed = 0;
    let queue, total, flipped, current;
    const status = c.el('div', 'status'), card = c.el('button', 'fc-card'), row = c.el('div', 'row'), hear = c.el('button', 'btn', '🔊');
    const again = c.el('button', 'btn big', '😕 Again'), got = c.el('button', 'btn big on', '😀 Got it');
    const inner = c.el('div', 'fc-inner'), front = c.el('div', 'fc-face fc-front'), back = c.el('div', 'fc-face fc-back'); inner.append(front, back); card.append(inner);
    row.append(again, got); root.append(status, card, row, c.el('div', 'keyhelp', '⌨️ Space turns the card · ← Again · → Got it'));
    const face = (el, big, small) => { el.innerHTML = `<div class="fc-big">${big}</div>${small ? `<div class="fc-small">${small}</div>` : ''}`; };
    function show() {
      current = queue[0]; flipped = false; card.classList.remove('flip'); face(front, current.fb, current.fs); face(back, current.bb, current.bs);
      status.textContent = `${total - queue.length} of ${total} learned`; again.disabled = got.disabled = true;
    }
    function flip() { flipped = !flipped; card.classList.toggle('flip', flipped); again.disabled = got.disabled = !flipped; c.tone(flipped ? 520 : 400, .05); if (flipped) c.say(spoken(current)); }
    function next(known) {
      if (!flipped) return; const cur = queue.shift();
      if (known) c.good(); else { missed++; c.bad(); queue.splice(Math.min(3, queue.length), 0, cur); }
      if (!queue.length) { status.textContent = `${total} of ${total} learned`; c.wait(() => c.passed(c.starsFor(missed, 4), 'Deck complete!', `You learned all ${total} cards`), 300); return; }
      show();
    }
    card.onclick = flip; again.onclick = () => next(false); got.onclick = () => next(true);
    c.on(window, 'keydown', e => { if (document.getElementById('overlay')) return; if (e.key === ' ') { e.preventDefault(); flip(); } else if (e.key === 'ArrowLeft') next(false); else if (e.key === 'ArrowRight') next(true); });
    queue = c.shuffle(cards).slice(0, 14); total = queue.length; show();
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
      W('🍞', 'bread', 'das Brot', 'le pain', 'el pan', 'ரொட்டி', 'rotti'), W('🍚', 'rice', 'der Reis', 'le riz', 'el arroz', 'சோறு', 'soaRu'), W('🥚', 'egg', 'das Ei', "l'œuf", 'el huevo', 'முட்டை', 'muttai'), W('🥕', 'carrot', 'die Karotte', 'la carotte', 'la zanahoria', 'கேரட்', 'kaerat')],
    '👋 Words': [W('👋', 'hello', 'Hallo', 'Bonjour', 'Hola', 'வணக்கம்', 'vanakkam'), W('🙏', 'thank you', 'Danke', 'Merci', 'Gracias', 'நன்றி', 'nandri'), W('🤝', 'please', 'Bitte', "S'il vous plaît", 'Por favor', 'தயவுசெய்து', 'thayavuseidhu'), W('✅', 'yes', 'Ja', 'Oui', 'Sí', 'ஆம்', 'aam'), W('❌', 'no', 'Nein', 'Non', 'No', 'இல்லை', 'illai'), W('😔', 'sorry', 'Entschuldigung', 'Désolé', 'Lo siento', 'மன்னிக்கவும்', 'mannikkavum')],
    '👪 Family': [W('👩', 'mum', 'die Mama', 'la maman', 'la mamá', 'அம்மா', 'amma'), W('👨', 'dad', 'der Papa', 'le papa', 'el papá', 'அப்பா', 'appa'), W('👵', 'grandma', 'die Oma', 'la grand-mère', 'la abuela', 'பாட்டி', 'paatti'), W('👴', 'grandpa', 'der Opa', 'le grand-père', 'el abuelo', 'தாத்தா', 'thaathaa'),
      W('👶', 'baby', 'das Baby', 'le bébé', 'el bebé', 'குழந்தை', 'kuzhandhai'), W('🏠', 'house', 'das Haus', 'la maison', 'la casa', 'வீடு', 'veedu')],
    '👃 Body': [W('🙂', 'head', 'der Kopf', 'la tête', 'la cabeza', 'தலை', 'thalai'), W('👁️', 'eye', 'das Auge', "l'œil", 'el ojo', 'கண்', 'kan'), W('👂', 'ear', 'das Ohr', "l'oreille", 'la oreja', 'காது', 'kaadhu'), W('👃', 'nose', 'die Nase', 'le nez', 'la nariz', 'மூக்கு', 'mookku'),
      W('👄', 'mouth', 'der Mund', 'la bouche', 'la boca', 'வாய்', 'vaai'), W('✋', 'hand', 'die Hand', 'la main', 'la mano', 'கை', 'kai'), W('🦶', 'foot', 'der Fuß', 'le pied', 'el pie', 'கால்', 'kaal'), W('💇', 'hair', 'die Haare', 'les cheveux', 'el pelo', 'முடி', 'mudi')],
    '🌳 Nature': [W('☀️', 'sun', 'die Sonne', 'le soleil', 'el sol', 'சூரியன்', 'sooriyan'), W('🌙', 'moon', 'der Mond', 'la lune', 'la luna', 'நிலா', 'nilaa'), W('⭐', 'star', 'der Stern', "l'étoile", 'la estrella', 'நட்சத்திரம்', 'natchathiram'), W('🌧️', 'rain', 'der Regen', 'la pluie', 'la lluvia', 'மழை', 'mazhai'),
      W('🌳', 'tree', 'der Baum', "l'arbre", 'el árbol', 'மரம்', 'maram'), W('🌸', 'flower', 'die Blume', 'la fleur', 'la flor', 'பூ', 'poo'), W('🌊', 'sea', 'das Meer', 'la mer', 'el mar', 'கடல்', 'kadal'), W('⛰️', 'mountain', 'der Berg', 'la montagne', 'la montaña', 'மலை', 'malai')],
    '🎒 School': [W('🏫', 'school', 'die Schule', "l'école", 'la escuela', 'பள்ளி', 'palli'), W('📖', 'book', 'das Buch', 'le livre', 'el libro', 'புத்தகம்', 'puththagam'), W('✏️', 'pencil', 'der Bleistift', 'le crayon', 'el lápiz', 'பென்சில்', 'pencil'), W('🎒', 'bag', 'die Tasche', 'le sac', 'la mochila', 'பை', 'pai'),
      W('👩‍🏫', 'teacher', 'die Lehrerin', 'la maîtresse', 'la maestra', 'ஆசிரியர்', 'aasiriyar'), W('🧒', 'friend', 'der Freund', "l'ami", 'el amigo', 'நண்பன்', 'nanban'), W('⚽', 'ball', 'der Ball', 'le ballon', 'la pelota', 'பந்து', 'pandhu'), W('🕒', 'clock', 'die Uhr', "l'horloge", 'el reloj', 'கடிகாரம்', 'kadigaaram')]
  };
  /* three levels per topic: learn the words, choose the word, listen and choose the picture */
  App.taCards = Object.values(TOPICS).flat().map(w => ({ ch: w.ta, tr: w.tr, e: w.e, en: w.en }));   // for My Voice
  App.langCards = Object.values(TOPICS).flat();   // for the card games
  const NAMES = Object.keys(TOPICS), STEP = ['learn', 'choose the word', 'listen'], lesson = i => i < NAMES.length * 3 ? [TOPICS[NAMES[Math.floor(i / 3)]], i % 3, NAMES[Math.floor(i / 3)]] : [Object.values(TOPICS).flat(), 1 + i % 2, '🌍 All words'];
  function languages(root, c, who) {
    const [list, step] = lesson(c.level), L = Object.keys(LANGS), N = who === 'aara' ? 3 : 4, ROUNDS = 8; let lang = c.kept() || 'de', i = 0, round = 0, wrong = 0, last = null;
    const langs = c.el('div', 'row'), stage = c.el('div', 'lg-stage'); root.append(langs, stage); const pron = w => lang === 'ta' ? `<div class="fc-small">${w.tr}</div>` : '';
    function paint() { langs.innerHTML = ''; L.forEach(k => { const b = c.el('button', 'btn' + (k === lang ? ' on' : ''), `${LANGS[k][0]} ${LANGS[k][1]}`); b.type = 'button'; b.dataset.k = k; b.onclick = () => { lang = k; c.keep(k); i = round = wrong = 0; paint(); }; langs.append(b); }); step ? quiz() : learn(); }
    function learn() {
      stage.innerHTML = ''; const w = list[i], end = i === list.length - 1, card = c.el('button', 'fc-card lg-card'); card.type = 'button'; card.innerHTML = `<div class="fc-big">${w.e}</div><div class="lg-word">${w[lang]}</div>${pron(w)}<div class="fc-small">${w.en}</div>`; card.onclick = () => c.say(w[lang], lang);
      const row = c.el('div', 'row'), prev = c.el('button', 'btn big', '◀'), say = c.el('button', 'btn big', '🔊'), next = c.el('button', 'btn big on', end ? '✔' : '▶'); prev.disabled = !i; prev.onclick = () => { i--; learn(); }; say.onclick = card.onclick;
      next.onclick = () => { if (!end) { i++; return learn(); } c.good(); c.passed(3, 'All words heard!', 'Next: choose the right word'); }; row.append(prev, say, next); stage.append(c.el('div', 'status', `${i + 1} of ${list.length} · tap the card to hear it`), card, row); card.onclick(); c.tone(420, .05);
    }
    function quiz() {
      stage.innerHTML = ''; let w; do { w = c.pick(list); } while (w === last); last = w; const hear = step === 2, opts = c.shuffle([w, ...c.shuffle(list.filter(x => x !== w)).slice(0, N - 1)]), card = c.el(hear ? 'button' : 'div', 'fc-card lg-card'); card.innerHTML = hear ? '<div class="fc-big">🔊</div><div class="fc-small">tap to hear it again</div>' : `<div class="fc-big">${w.e}</div><div class="fc-small">${w.en}</div>`; if (hear) { card.type = 'button'; card.onclick = () => c.say(w[lang], lang); }
      const row = c.el('div', 'row'); let locked = false;
      opts.forEach(o => { const b = c.el('button', 'btn big', hear ? o.e : o[lang]); b.type = 'button'; b.setAttribute('aria-label', hear ? o.en : o[lang]); b.dataset.ok = o === w ? '1' : ''; if (!hear) b.classList.add('word2');
        b.onclick = () => { if (locked) return; if (!hear) c.say(o[lang], lang); if (o !== w) { wrong++; c.bad(); App.shake(b); return; } locked = true; b.classList.add('yes'); c.good(); round++; c.wait(() => round >= ROUNDS ? c.passed(c.starsFor(wrong), `${LANGS[lang][0]} ${['Super!', 'Super!', 'Genial!', 'அருமை!'][L.indexOf(lang)]}`, `${ROUNDS} words right`) : quiz(), 1000); }; row.append(b); });
      stage.append(c.el('div', 'status', '⭐'.repeat(round) + '☆'.repeat(ROUNDS - round)), c.el('div', 'prompt', hear ? 'What do you hear?' : `How do you say it in ${LANGS[lang][1]}?`), card, row); if (hear) card.onclick();
    }
    paint();
  }

  App.voiced.push(() => ({
    en: Object.values(DECKS).flatMap(d => Object.values(d).flat()).flatMap(x => spoken(x)),
    ...Object.fromEntries(Object.keys(LANGS).map(l => [l, Object.values(TOPICS).flat().map(w => w[l])]))
  }));

  ['aara', 'aathvik'].forEach(who => {
    App.add({ who, id: 'flashcards-' + who, title: 'Flashcards', icon: '🃏', blurb: 'Flip and learn', levels: Object.keys(DECKS[who]).length, goal: i => Object.keys(DECKS[who])[i], start: (root, c) => flashcards(root, c, who) });
    App.add({ who, id: 'languages-' + who, title: 'Languages', icon: '🌍', blurb: 'German, French, Spanish, Tamil', levels: NAMES.length * 3 + 2, goal: i => `${lesson(i)[2]}: ${STEP[lesson(i)[1]]}`, start: (root, c) => languages(root, c, who) });
  });
})();
