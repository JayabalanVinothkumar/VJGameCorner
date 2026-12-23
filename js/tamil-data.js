/* Tamil letters and words for the kids' games. Every letter and word in this file is spoken by a real person (see tools/voice/README.md),
   so when you add a word, add a recording too: the tests fail if a kids' game says something that nobody recorded. */
App.TA = (() => {
  const W = (ch, tr, e, en) => ({ ch, tr, e, en, word: ch, wtr: tr });
  const T = {
    family: [W('அம்மா', 'amma', '👩', 'mum'), W('அப்பா', 'appa', '👨', 'dad'), W('பாட்டி', 'paatti', '👵', 'grandma'), W('தாத்தா', 'thaaththaa', '👴', 'grandpa'), W('குழந்தை', 'kuzhandhai', '👶', 'baby'), W('சிறுவன்', 'siRuvan', '👦', 'boy'), W('சிறுமி', 'siRumi', '👧', 'girl')],
    animals: [W('நாய்', 'naai', '🐶', 'dog'), W('பூனை', 'poonai', '🐱', 'cat'), W('பசு', 'pasu', '🐄', 'cow'), W('மீன்', 'meen', '🐟', 'fish'), W('யானை', 'yaanai', '🐘', 'elephant'), W('மயில்', 'mayil', '🦚', 'peacock'), W('புலி', 'puli', '🐯', 'tiger'),
      W('குதிரை', 'kudhirai', '🐴', 'horse'), W('குரங்கு', 'kurangu', '🐒', 'monkey'), W('ஆடு', 'aadu', '🐐', 'goat'), W('எலி', 'eli', '🐭', 'mouse'), W('கிளி', 'kiLi', '🦜', 'parrot'), W('கோழி', 'koazhi', '🐔', 'hen'), W('முயல்', 'muyal', '🐰', 'rabbit'),
      W('சிங்கம்', 'singam', '🦁', 'lion'), W('கரடி', 'karadi', '🐻', 'bear'), W('பாம்பு', 'paambu', '🐍', 'snake'), W('தவளை', 'thavaLai', '🐸', 'frog'), W('வாத்து', 'vaaththu', '🦆', 'duck'), W('ஆமை', 'aamai', '🐢', 'turtle'), W('ஆந்தை', 'aandhai', '🦉', 'owl'),
      W('ஒட்டகம்', 'ottagam', '🐪', 'camel'), W('நண்டு', 'naNdu', '🦀', 'crab'), W('அணில்', 'aNil', '🐿️', 'squirrel'), W('எறும்பு', 'eRumbu', '🐜', 'ant'), W('தேனீ', 'thaenee', '🐝', 'bee'), W('பன்றி', 'panRi', '🐷', 'pig'), W('மான்', 'maan', '🦌', 'deer'), W('மாடு', 'maadu', '🐂', 'ox'),
      W('ஓநாய்', 'oanaai', '🐺', 'wolf'), W('சிலந்தி', 'silandhi', '🕷️', 'spider'), W('திமிங்கலம்', 'thimingalam', '🐋', 'whale'), W('ஒட்டகச்சிவிங்கி', 'ottagachchivingi', '🦒', 'giraffe'), W('வண்ணத்துப்பூச்சி', 'vaNNaththuppoochchi', '🦋', 'butterfly')],
    food: [W('பால்', 'paal', '🥛', 'milk'), W('முட்டை', 'muttai', '🥚', 'egg'), W('சோறு', 'soaRu', '🍚', 'rice'), W('வாழைப்பழம்', 'vaazhaippazham', '🍌', 'banana'), W('மாம்பழம்', 'maambazham', '🥭', 'mango'), W('தக்காளி', 'thakkaaLi', '🍅', 'tomato'), W('கேரட்', 'kaerat', '🥕', 'carrot'),
      W('தண்ணீர்', 'thaNNeer', '💧', 'water'), W('தேங்காய்', 'thaengaai', '🥥', 'coconut'), W('சோளம்', 'soaLam', '🌽', 'corn'), W('அன்னாசி', 'annaasi', '🍍', 'pineapple'), W('தர்பூசணி', 'tharpoosaNi', '🍉', 'watermelon'), W('வெங்காயம்', 'vengaayam', '🧅', 'onion'), W('மிளகாய்', 'miLagaai', '🌶️', 'chilli'),
      W('கத்தரிக்காய்', 'kaththarikkaai', '🍆', 'aubergine'), W('உருளைக்கிழங்கு', 'uruLaikkizhangu', '🥔', 'potato')],
    body: [W('கண்', 'kaN', '👁️', 'eye'), W('காது', 'kaadhu', '👂', 'ear'), W('மூக்கு', 'mookku', '👃', 'nose'), W('வாய்', 'vaai', '👄', 'mouth'), W('பல்', 'pal', '🦷', 'tooth'), W('நாக்கு', 'naakku', '👅', 'tongue'), W('கை', 'kai', '✋', 'hand'), W('கால்', 'kaal', '🦵', 'leg')],
    nature: [W('சூரியன்', 'sooriyan', '☀️', 'sun'), W('நிலா', 'nilaa', '🌙', 'moon'), W('நட்சத்திரம்', 'natchaththiram', '⭐', 'star'), W('மழை', 'mazhai', '🌧️', 'rain'), W('மரம்', 'maram', '🌳', 'tree'), W('பூ', 'poo', '🌸', 'flower'), W('இலை', 'ilai', '🍃', 'leaf'),
      W('கடல்', 'kadal', '🌊', 'sea'), W('மலை', 'malai', '⛰️', 'mountain'), W('மேகம்', 'maegam', '☁️', 'cloud'), W('வானவில்', 'vaanavil', '🌈', 'rainbow'), W('நெருப்பு', 'neruppu', '🔥', 'fire'), W('பனி', 'pani', '❄️', 'snow')],
    things: [W('வீடு', 'veedu', '🏠', 'house'), W('பந்து', 'pandhu', '⚽', 'ball'), W('புத்தகம்', 'puththagam', '📖', 'book'), W('பை', 'pai', '🎒', 'bag'), W('சட்டை', 'sattai', '👕', 'shirt'), W('குடை', 'kudai', '☂️', 'umbrella'), W('சாவி', 'saavi', '🔑', 'key'),
      W('கடிகாரம்', 'kadigaaram', '⏰', 'clock'), W('நாற்காலி', 'naaRkaali', '🪑', 'chair'), W('தட்டு', 'thattu', '🍽️', 'plate'), W('கண்ணாடி', 'kaNNaadi', '👓', 'glasses'), W('ஏணி', 'aeNi', '🪜', 'ladder'), W('ஊசி', 'oosi', '🪡', 'needle'), W('நூல்', 'nool', '🧵', 'thread')],
    travel: [W('பேருந்து', 'paerundhu', '🚌', 'bus'), W('தொடர்வண்டி', 'thodarvaNdi', '🚂', 'train'), W('மிதிவண்டி', 'midhivaNdi', '🚲', 'bicycle'), W('கப்பல்', 'kappal', '🚢', 'ship'), W('படகு', 'padagu', '⛵', 'boat'), W('விமானம்', 'vimaanam', '✈️', 'aeroplane')],
    colours: [W('சிவப்பு', 'sivappu', '🟥', 'red'), W('நீலம்', 'neelam', '🟦', 'blue'), W('பச்சை', 'pachchai', '🟩', 'green'), W('மஞ்சள்', 'manjaL', '🟨', 'yellow'), W('ஆரஞ்சு', 'aaranju', '🟧', 'orange'), W('ஊதா', 'oodhaa', '🟪', 'purple'), W('பழுப்பு', 'pazhuppu', '🟫', 'brown'), W('கருப்பு', 'karuppu', '⬛', 'black')],
    numbers: [W('ஒன்று', 'onRu', '1️⃣', 'one'), W('இரண்டு', 'iraNdu', '2️⃣', 'two'), W('மூன்று', 'moonRu', '3️⃣', 'three'), W('நான்கு', 'naangu', '4️⃣', 'four'), W('ஐந்து', 'aindhu', '5️⃣', 'five'), W('ஆறு', 'aaRu', '6️⃣', 'six'), W('ஏழு', 'aezhu', '7️⃣', 'seven'), W('எட்டு', 'ettu', '8️⃣', 'eight'), W('ஒன்பது', 'onbadhu', '9️⃣', 'nine'), W('பத்து', 'paththu', '🔟', 'ten')],
    days: [W('ஞாயிறு', 'gnaayiRu', '🌞', 'Sunday'), W('திங்கள்', 'thingaL', '🌙', 'Monday'), W('செவ்வாய்', 'sevvaai', '🔴', 'Tuesday'), W('புதன்', 'pudhan', '🟢', 'Wednesday'), W('வியாழன்', 'viyaazhan', '🟠', 'Thursday'), W('வெள்ளி', 'veLLi', '✨', 'Friday'), W('சனி', 'sani', '🪐', 'Saturday')]
  };
  const ALL = Object.values(T).flat(), find = w => ALL.find(x => x.ch === w);
  const PICTURES = ['family', 'animals', 'food', 'body', 'nature', 'things', 'travel'].flatMap(k => T[k]);   // words with a clear picture
  /* a letter with a word that a child knows */
  const L = (ch, tr, word) => { const w = find(word) || { tr: 'ee', e: '🪰', en: 'fly' }; return { ch, tr, word, wtr: w.tr, e: w.e, en: w.en }; };
  const VOWELS = [L('அ', 'a', 'அம்மா'), L('ஆ', 'aa', 'ஆடு'), L('இ', 'i', 'இலை'), L('ஈ', 'ee', 'ஈ'), L('உ', 'u', 'உருளைக்கிழங்கு'), L('ஊ', 'oo', 'ஊசி'), L('எ', 'e', 'எலி'), L('ஏ', 'ae', 'ஏணி'), L('ஐ', 'ai', 'ஐந்து'), L('ஒ', 'o', 'ஒட்டகம்'), L('ஓ', 'oa', 'ஓநாய்'), { ch: 'ஔ', tr: 'au', word: '', wtr: '', e: '🗣️', en: '' }];
  /* the pure consonants, the way they are taught first: ik, ing, ich … The word has the letter inside. */
  const CONS = [L('க்', 'ik', 'மூக்கு'), L('ங்', 'ing', 'சிங்கம்'), L('ச்', 'ich', 'பச்சை'), L('ஞ்', 'inj', 'ஆரஞ்சு'), L('ட்', 'it', 'முட்டை'), L('ண்', 'iN', 'கண்'), L('த்', 'ith', 'வாத்து'), L('ந்', 'indh', 'பந்து'), L('ப்', 'ip', 'கப்பல்'), L('ம்', 'im', 'மரம்'),
    L('ய்', 'iy', 'நாய்'), L('ர்', 'ir', 'தண்ணீர்'), L('ல்', 'il', 'பால்'), L('வ்', 'iv', 'செவ்வாய்'), L('ழ்', 'izh', 'மழை'), L('ள்', 'iL', 'மஞ்சள்'), L('ற்', 'iR', 'நாற்காலி'), L('ன்', 'in', 'மீன்')];
  const SIGNS = [['அ', ''], ['ஆ', 'ா'], ['இ', 'ி'], ['ஈ', 'ீ'], ['உ', 'ு'], ['ஊ', 'ூ'], ['எ', 'ெ'], ['ஏ', 'ே'], ['ஐ', 'ை'], ['ஒ', 'ொ'], ['ஓ', 'ோ'], ['ஔ', 'ௌ']];
  const ROOT = { க: 'k', ங: 'ng', ச: 's', ஞ: 'gn', ட: 'd', ண: 'N', த: 'th', ந: 'n', ப: 'p', ம: 'm', ய: 'y', ர: 'r', ல: 'l', வ: 'v', ழ: 'zh', ள: 'L', ற: 'R', ன: 'n' };
  /* syllables (consonant + vowel) that somebody recorded on their own */
  const SPOKEN = new Set('க ச ஞ ட ப ம ய ர வ கா சா நா பா மா வா தீ நீ பீ மீ கு து மு யு கூ தூ நூ பூ மூ தெ சே மே கை தை நை பை மை நொ கோ சோ நோ நௌ'.split(' '));
  const join = (mei, vowel) => mei[0] + SIGNS.find(s => s[0] === vowel)[1], sayAs = ch => ROOT[ch[0]] + VOWELS[SIGNS.findIndex(s => s[1] === ch.slice(1))].tr;
  const S = (ch, word) => ({ ...L(ch, sayAs(ch), word), spoken: SPOKEN.has(ch) });
  /* each family has one vowel; the word starts with the syllable */
  const FAMILIES = [
    [S('க', 'கடல்'), S('ச', 'சட்டை'), S('த', 'தவளை'), S('ந', 'நண்டு'), S('ப', 'பசு'), S('ம', 'மரம்'), S('வ', 'வண்ணத்துப்பூச்சி')],
    [S('கா', 'காது'), S('சா', 'சாவி'), S('தா', 'தாத்தா'), S('நா', 'நாய்'), S('பா', 'பாம்பு'), S('மா', 'மான்'), S('யா', 'யானை'), S('வா', 'வாத்து')],
    [S('கி', 'கிளி'), S('சி', 'சிங்கம்'), S('தி', 'திமிங்கலம்'), S('நி', 'நிலா'), S('மி', 'மிளகாய்'), S('வி', 'விமானம்')],
    [S('நீ', 'நீலம்'), S('மீ', 'மீன்'), S('வீ', 'வீடு'), S('கு', 'குரங்கு'), S('பு', 'புலி'), S('மு', 'முயல்')],
    [S('சூ', 'சூரியன்'), S('நூ', 'நூல்'), S('பூ', 'பூனை'), S('மூ', 'மூக்கு'), S('நெ', 'நெருப்பு'), S('வெ', 'வெங்காயம்')],
    [S('கே', 'கேரட்'), S('தே', 'தேனீ'), S('பே', 'பேருந்து'), S('மே', 'மேகம்'), S('கை', 'கை'), S('பை', 'பை')],
    [S('தொ', 'தொடர்வண்டி'), S('கோ', 'கோழி'), S('சோ', 'சோளம்'), S('மூ', 'மூக்கு'), S('மு', 'முட்டை'), S('மி', 'மிதிவண்டி')]
  ];
  const TRACEWORDS = ['பூ', 'கை', 'பால்', 'நாய்', 'மீன்', 'கண்', 'பசு', 'புலி', 'கிளி', 'நிலா', 'மரம்', 'மழை', 'அம்மா', 'அப்பா', 'வீடு', 'பந்து', 'பூனை', 'யானை', 'மயில்', 'முட்டை'].map(find);
  const NAMES = { aara: { ch: 'ஆராதனா', tr: 'Aaradhana', word: 'ஆராதனா', wtr: 'Aaradhana', e: '👧', en: 'your name' }, aathvik: { ch: 'ஆத்விக்', tr: 'Aathvik', word: 'ஆத்விக்', wtr: 'Aathvik', e: '👦', en: 'your name' } };
  /* one written unit at a time: பூனை = பூ + னை */
  const tiles = w => w.match(/[\u0B95-\u0BB9][\u0BBE-\u0BCD\u0BD7]*|[\u0B83-\u0B94]/g);
  /* what the voice says for a letter: its own sound if somebody recorded it, and its word */
  const say = (x, both = true) => { const s = []; if (!('spoken' in x) || x.spoken) s.push(x.ch); if (x.word && x.word !== x.ch && (both || !s.length)) s.push(x.word); return s; };
  const FAM = [...new Map(FAMILIES.flat().map(x => [x.ch, x])).values()];
  App.voiced.push(() => ({ ta: [...ALL.map(x => x.ch), 'ஈ', ...VOWELS.map(x => x.ch), ...CONS.map(x => x.ch), ...SPOKEN, 'ஆராதனா', 'ஆத்விக்'], human: [...ALL.map(x => x.ch), ...VOWELS.map(x => x.ch), ...CONS.map(x => x.ch), ...SPOKEN] }));
  return { T, ALL, find, PICTURES, VOWELS, CONS, SIGNS, SPOKEN, FAMILIES, FAM, TRACEWORDS, NAMES, tiles, say, join, sayAs };
})();
