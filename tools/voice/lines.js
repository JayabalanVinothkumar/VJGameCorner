/* Every phrase the app says, as { lang: [[key, how to read it aloud], …] }. Runs inside the page (see 1_lines.py). */
(() => {
  const out = { en: [], de: [], fr: [], es: [], ta: [], human: [] };   // human: Tamil phrases that must come from a real person (2_human_ta.py)
  const add = (lang, text, aloud) => out[lang].push([text, aloud || text]);
  /* every game lists its own phrases (App.voiced); [key, aloud] where they are read differently */
  App.voiced.forEach(f => Object.entries(f()).forEach(([l, list]) => list.forEach(t => Array.isArray(t) ? add(l, ...t) : add(l, t))));
  add('en', 'Next level!');
  /* read some keys differently from how they are written */
  const ALOUD = { 'Eye': 'My eye.', 'Mouth': 'My mouth.', 'Ear': 'My ear.', 'Windy': 'It is windy.', '100 °C': 'One hundred degrees Celsius', 'Washington, D.C.': 'Washington D C', '1989': 'Nineteen eighty nine', '1947': 'Nineteen forty seven',
    'Peas': 'Some peas.', 'Socks': 'A pair of socks.', 'Dress': 'A dress.', 'Scarf': 'A scarf.', 'Bee': 'A bee.', 'Hen': 'A hen.', 'Tea': 'A cup of tea.', 'Lorry': 'A lorry.', 'Ship': 'A ship.', 'Ant': 'An ant.', 'Ladybird': 'A ladybird.', 'Ball': 'A ball.', 'Book': 'A book.', 'Wood': 'Some wood.', 'Sea': 'The sea.', 'Tent': 'A tent.' };
  out.en.forEach(p => { if (ALOUD[p[0]]) p[1] = ALOUD[p[0]]; const m = p[0].match(/^([A-Z]) is for (.+)$/); if (m) p[1] = `${m[1] === 'Z' ? 'Zed' : m[1]}, is for ${m[2]}.`; });
  Object.keys(out).forEach(l => { const seen = new Map(); out[l].forEach(([k, a]) => { const n = Voice.norm(k); if (n && !seen.has(n)) seen.set(n, a); }); out[l] = [...seen]; });
  return out;
})()
