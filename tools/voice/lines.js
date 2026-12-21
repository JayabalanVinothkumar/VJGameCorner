/* Every phrase the app says, as { lang: [[key, how to read it aloud], …] }. Runs inside the page (see 1_lines.py). */
(() => {
  const out = { en: [], de: [], fr: [], es: [], ta: [] }, range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const add = (lang, text, aloud) => out[lang].push([text, aloud || text]);
  App.voiced.forEach(f => Object.entries(f()).forEach(([l, list]) => list.forEach(t => add(l, t))));
  const en = (...list) => list.forEach(t => add('en', t));

  en('Try again', 'Well done!', 'Super!', 'Yes!', 'Great job!', 'Beautiful!', 'Perfect!', 'You did it!', 'Yummy carrot!', 'A few more', 'Too many');
  range(1, 5).forEach(a => range(1, 5).forEach(b => en(`${a} plus ${b} makes how many?`)));
  range(3, 8).forEach(a => range(1, a - 1).forEach(b => en(`${a} things, and ${b} ${b > 1 ? 'fly' : 'flies'} away. How many are left?`)));
  en('Which number is missing?');
  [2, 5, 10].forEach(n => add('en', `Count by ${n}s. What comes next?`, `Count by ${{ 2: 'twos', 5: 'fives', 10: 'tens' }[n]}. What comes next?`));
  range(1, 10).forEach(n => en(`Show me ${n}`, String(n)));
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach(l => add('en', `Trace ${l}`, `Trace the letter ${l === 'Z' ? 'Zed' : l}.`));
  range(0, 9).forEach(n => add('en', `Trace ${n}`, `Trace the number ${n}.`));
  en('Tap number one', 'It is a star!', 'It is a house!', 'It is a fish!', 'It is a rocket!');
  en('Baking your pizza', 'Not quite. Look again', 'Thank you!', 'please', 'No thank you', 'I am hungry', 'I am dirty', 'I am bored', 'I am sleepy');
  ['strawberry', 'chocolate', 'vanilla', 'mint', 'mango', 'blueberry'].forEach(f => { add('en', 'I would like ' + f, `I would like ${f},`); add('en', 'then ' + f, `then ${f},`); });
  en('Try the other colour', 'Oops, start again', 'Beautiful necklace!', 'Copy the pattern', 'Put each button in its bowl', 'That is the red bowl', 'That is the blue bowl', 'That is the yellow bowl',
    'Fill up to the line', 'Too much. Try again', 'Oh no, it spilled');
  en('Tap two pieces to swap them', 'Find the puppy pairs', 'Dress up the puppy');
  CodeQuest.LEVELS.forEach(l => add('en', l.hint, l.aloud));
  en('The robot bumped into a bush. Check your turns.', 'The program ended before the flag. Add more blocks.', 'That loop never ends. Check your repeat.');

  /* read some keys differently from how they are written */
  const ALOUD = { '100 °C': 'One hundred degrees Celsius', '8': 'Eight', 'Washington, D.C.': 'Washington D C' };
  out.en.forEach(p => { if (ALOUD[p[0]]) p[1] = ALOUD[p[0]]; const m = p[0].match(/^([A-Z]) is for (.+)$/); if (m) p[1] = `${m[1] === 'Z' ? 'Zed' : m[1]}, is for ${m[2]}.`; });
  Object.keys(out).forEach(l => { const seen = new Map(); out[l].forEach(([k, a]) => { const n = Voice.norm(k); if (n && !seen.has(n)) seen.set(n, a); }); out[l] = [...seen]; });
  return out;
})()
