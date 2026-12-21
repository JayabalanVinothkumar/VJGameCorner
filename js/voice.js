/* Voice: plays recorded, natural-sounding speech from audio/. One pack of short MP3 clips per language, so it also works offline.
   A phrase without a recording falls back to the best voice installed on the device. */
const Voice = (() => {
  const LOCALE = { en: 'en-GB', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', ta: 'ta-IN' };
  const norm = t => String(t).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  const packs = {}, decoded = new Map(), misses = [], log = [];
  let index = null, ctx = null, turn = 0, playing = [], endsAt = 0, muted = false;

  function context() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }   // audible even in silent mode
    }
    return ctx;
  }
  /* Safari only starts sound from a touch, and pauses it again after a call or an app switch */
  const wake = () => { try { if (context().state !== 'running') ctx.resume(); } catch (e) { /* no audio */ } };
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(t => window.addEventListener(t, wake, { passive: true, capture: true }));

  const loadIndex = () => index || (index = fetch('audio/index.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { index = null; return {}; }));
  async function pack(lang) {
    const all = await loadIndex();
    if (!all[lang]) return null;
    if (!packs[lang]) packs[lang] = fetch('audio/' + all[lang].file).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete packs[lang]; return null; });
    const data = await packs[lang];
    return data && { data, clips: all[lang].clips };
  }
  async function clip(lang, text) {
    const key = lang + '|' + norm(text);
    if (decoded.has(key)) return decoded.get(key);
    const p = await pack(lang), at = p && p.clips[norm(text)];
    if (!at) return null;
    const buffer = await context().decodeAudioData(p.data.slice(at[0], at[0] + at[1]));
    decoded.set(key, buffer);
    return buffer;
  }

  /* device voices: prefer the high-quality ones, avoid the novelty and compact ones */
  function deviceVoice(lang) {
    const poor = /eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|bahh|fred|junior|kathy|ralph|compact|espeak/i;
    const score = v => (/premium|enhanced|siri|natural|neural|google|online/i.test(v.name + v.voiceURI) ? 10 : 0) - (poor.test(v.name + v.voiceURI) ? 20 : 0) + (v.lang.replace('_', '-') === LOCALE[lang] ? 2 : 0);
    return speechSynthesis.getVoices().filter(v => v.lang.slice(0, 2) === lang).sort((a, b) => score(b) - score(a))[0];
  }
  function device(parts) {
    if (!window.speechSynthesis) return;
    parts.forEach(([lang, text]) => {
      const u = new SpeechSynthesisUtterance(text), v = deviceVoice(lang);
      u.lang = LOCALE[lang] || lang; if (v) u.voice = v; u.rate = 0.92;
      speechSynthesis.speak(u);
    });
  }

  function hush() {
    playing.forEach(s => { try { s.stop(); } catch (e) { /* already ended */ } });
    playing = []; endsAt = 0;
    if (window.speechSynthesis) speechSynthesis.cancel();
  }

  /* say('Hello'), say('Hund', 'de') or say(['Find the word for', ['ta', 'அம்மா']]): parts are spoken one after the other */
  async function say(what, lang = 'en') {
    if (muted) return;
    const mine = ++turn;
    const parts = (Array.isArray(what) ? what : [what]).filter(Boolean).map(p => Array.isArray(p) ? p : [lang, p]).filter(p => norm(p[1]));
    if (!parts.length) return;
    let buffers;
    try { buffers = await Promise.all(parts.map(p => clip(...p))); } catch (e) { buffers = [null]; }
    if (mine !== turn || muted) return;
    if (buffers.some(b => !b)) { parts.forEach((p, i) => { if (!buffers[i]) misses.push(p.join('|')); }); hush(); device(parts); return; }
    const c = context(); wake();
    /* let a "Well done!" finish instead of cutting it off */
    let at = c.currentTime + 0.02;
    if (endsAt > c.currentTime && endsAt - c.currentTime < 0.9) at = endsAt + 0.08; else hush();
    playing = playing.filter(s => !s.over);
    buffers.forEach(b => {
      const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.onended = () => { s.over = true; };
      s.start(at); playing.push(s); at += b.duration + 0.06;
    });
    endsAt = at; log.push(parts.map(p => p.join('|')).join(' + '));
  }

  return {
    say, norm, misses, log, context,
    stop() { turn++; hush(); },
    mute(m) { muted = m; if (m) { turn++; hush(); } },
    /* fetch the recordings early, so the first phrase is not late */
    warm(langs) { langs.forEach(l => pack(l)); }
  };
})();
