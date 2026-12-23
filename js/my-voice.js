/* My Voice: record Tamil phrases with the device's own microphone. They replace the computer voice in every game on this device.
   Nothing is uploaded. A backup file (a normal zip with WAV files) carries the recordings to another device. */
(() => {
  const RATE = 24000, LIMIT = 25;   // stored sample rate, longest take in seconds
  const A = App.TA, wait = ms => new Promise(ok => setTimeout(ok, ms));

  /* ---------- what there is to record ---------- */
  function groups() {
    const human = new Set(App.voiced.flatMap(f => f().human || []).map(Voice.norm)), { KURAL, PROVERBS, PURE } = A.expert, seen = new Set();
    const list = (icon, name, items, extra) => ({ icon, name, extra, items: items.filter(x => { const k = Voice.norm(x.text); if (!k || seen.has(k)) return false; seen.add(k); return true; }) });
    const word = x => ({ text: x.ch, lines: [x.ch], e: x.e, note: [x.tr, x.en].filter(Boolean).join(' · ') }), robot = x => !human.has(Voice.norm(x.text));
    return [
      list('👧', 'Names', Object.values(A.NAMES).map(x => ({ text: x.ch, lines: [x.ch], e: x.e, note: x.tr }))),
      list('🃏', 'Flashcards', App.taCards.map(word).filter(robot)),
      list('📜', 'Kurals', KURAL.map(k => ({ text: k[1] + ' ' + k[2], lines: [k[1], k[2]], e: '📜 ' + k[0], note: k[3] }))),
      list('🗣️', 'Proverbs', PROVERBS.map(p => ({ text: p[0] + ' ' + p[1], lines: [p[0], p[1]], e: '🗣️', note: p[2] }))),
      list('🌿', 'Pure Tamil', PURE.map(p => ({ text: p[1], lines: [p[1]], e: '🌿', note: p[0] })).filter(robot)),
      list('🔤', 'Letters', [...A.VOWELS, ...A.CONS, ...[...A.SPOKEN].map(ch => ({ ch, tr: A.sayAs(ch) }))].map(x => ({ text: x.ch, lines: [x.ch], e: '', note: `“${x.tr}”` })), true),
      list('🐘', 'Words', A.ALL.map(word), true)
    ];
  }

  /* ---------- sound ---------- */
  const session = type => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* only Safari has it */ } };
  const rms = (x, a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); };

  /* cuts the silence and finger taps at both ends, evens the loudness (like tools/voice/3_pack.py) */
  async function clean(raw) {
    const off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.max(1, Math.ceil(raw.duration * RATE)), RATE), src = off.createBufferSource(), low = off.createBiquadFilter();
    src.buffer = raw; low.type = 'highpass'; low.frequency.value = 75; src.connect(low); low.connect(off.destination); src.start();
    const x = (await off.startRendering()).getChannelData(0), F = RATE / 100, e = []; for (let i = 0; i + F <= x.length; i += F) e.push(rms(x, i, i + F));
    const top = Math.max(0, ...e), floor = [...e].sort((a, b) => a - b)[Math.floor(e.length * .1)] || 0; let peak = 0, over = 0; for (const v of x) { const a = Math.abs(v); if (a > peak) peak = a; if (a > .985) over++; }
    if (top < .004) return { problem: 'silent' };
    const limit = Math.max(top * .035, Math.min(floor * 2.5, top * .3)), runs = []; e.forEach((v, i) => { if (v <= limit) return; const r = runs[runs.length - 1]; if (r && i - r[1] <= 25) r[1] = i; else runs.push([i, i]); });
    while (runs.length > 1 && runs[0][1] - runs[0][0] < 7) runs.shift(); while (runs.length > 1 && runs[runs.length - 1][1] - runs[runs.length - 1][0] < 7) runs.pop();
    const from = Math.max(0, runs[0][0] * F - RATE * .06), to = Math.min(x.length, (runs[runs.length - 1][1] + 1) * F + RATE * .14), y = x.slice(from, to);
    if (runs[runs.length - 1][1] - runs[0][0] < 9) return { problem: 'silent' };
    const voiced = e.filter(v => v > top * .15), loud = Math.sqrt(voiced.reduce((s, v) => s + v * v, 0) / voiced.length); let high = 0; for (const v of y) high = Math.max(high, Math.abs(v));
    const gain = Math.min(.125 / loud, .95 / high), fade = Math.round(RATE * .012); for (let i = 0; i < y.length; i++) y[i] *= gain * Math.min(1, i / fade, (y.length - 1 - i) / (fade * 3));
    return { wav: toWav(y), problem: over > 40 ? 'loud' : loud < floor * 6 ? 'noise' : '' };
  }
  function toWav(x) {
    const b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b), text = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
    text(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); text(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, 'data'); v.setUint32(40, x.length * 2, true);
    for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true); return b;
  }
  const isWav = b => b && b.byteLength > 200 && b.byteLength < 4e6 && String.fromCharCode(...new Uint8Array(b, 0, 4)) === 'RIFF' && String.fromCharCode(...new Uint8Array(b, 8, 4)) === 'WAVE';

  /* One take. Must be called straight from a tap. onLevel(0…1) about 20 times a second; stops by itself when the speaker has finished. */
  function recorder({ pause, onStart, onLevel }) {
    let stop, ended = false; const stopped = new Promise(ok => { stop = () => { ended = true; ok(); }; });
    const done = (async () => {
      const main = Voice.context(), Ctx = window.AudioContext || window.webkitAudioContext, meter = new Ctx();   // made inside the tap, otherwise Safari keeps it asleep
      let stream = null, timer = 0, rec = null; const parts = [];
      try {
        if (!navigator.mediaDevices || !window.MediaRecorder) throw new DOMException('no recorder', 'NotSupportedError');
        session('play-and-record');   // in playback mode Safari does not open the microphone
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: false, channelCount: 1 } });
        if (ended) return { problem: 'stopped' };
        if (meter.state !== 'running') meter.resume().catch(() => {});
        const ear = meter.createAnalyser(), wave = new Float32Array(ear.fftSize = 1024); meter.createMediaStreamSource(stream).connect(ear);
        rec = new MediaRecorder(stream, { audioBitsPerSecond: 128000 }); rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
        const over = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = e => no(e.error || new Error('recording failed')); }); stream.getAudioTracks()[0].onended = () => stop();
        await new Promise(ok => { rec.onstart = ok; rec.start(); setTimeout(ok, 700); }); onStart();
        const t0 = performance.now(); let quiet = 1, loud = 0, heard = 0, smooth = 0;
        timer = setInterval(() => {
          ear.getFloatTimeDomainData(wave); const v = rms(wave, 0, wave.length), now = performance.now(); smooth = smooth ? smooth * .6 + v * .4 : v; onLevel(Math.min(1, v * 5), (now - t0) / 1000);
          if (now - t0 > 150) { quiet = Math.min(quiet, smooth); loud = Math.max(loud, smooth); }
          if (loud > .008 && loud > quiet * 4 && smooth > quiet + (loud - quiet) * .14) heard = now;
          if ((heard && now - heard > pause) || now - t0 > LIMIT * 1000) stop();
        }, 50);
        await stopped; clearInterval(timer); if (rec.state !== 'inactive') rec.stop(); await over;
      } catch (e) { return { problem: e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'blocked' : e.name === 'NotFoundError' ? 'nomic' : 'failed', detail: String(e.message || e) }; }
      finally { clearInterval(timer); if (stream) stream.getTracks().forEach(t => t.stop()); meter.close().catch(() => {}); session('playback'); }
      try {
        const data = await new Blob(parts, { type: rec.mimeType }).arrayBuffer(); if (!data.byteLength) return { problem: 'silent' };
        return await clean(await main.decodeAudioData(data));
      } catch (e) { return { problem: 'failed', detail: String(e.message || e) }; }
    })();
    return { done, stop };
  }

  App.recorder = recorder;   // the card workshop uses it too

  /* ---------- backup: a zip without compression, so any computer can open it ---------- */
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function zip(files) {   // [[name, Uint8Array], …], names in plain ASCII
    const out = [], dir = []; let at = 0;
    files.forEach(([name, data]) => {
      const n = new TextEncoder().encode(name), h = new DataView(new ArrayBuffer(30)), d = new DataView(new ArrayBuffer(46)), sum = crc(data);
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(12, 33, true); h.setUint32(14, sum, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, n.length, true);
      d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(14, 33, true); d.setUint32(16, sum, true); d.setUint32(20, data.length, true); d.setUint32(24, data.length, true); d.setUint16(28, n.length, true); d.setUint32(42, at, true);
      out.push(h.buffer, n, data); dir.push(d.buffer, n); at += 30 + n.length + data.length;
    });
    const size = dir.reduce((s, x) => s + x.byteLength, 0), z = new DataView(new ArrayBuffer(22)); z.setUint32(0, 0x06054b50, true); z.setUint16(8, files.length, true); z.setUint16(10, files.length, true); z.setUint32(12, size, true); z.setUint32(16, at, true);
    return new Blob([...out, ...dir, z.buffer], { type: 'application/zip' });
  }
  function unzip(buffer) {
    const v = new DataView(buffer), out = {}; let end = buffer.byteLength - 22; while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--; if (end < 0) throw new Error('not a backup');
    let at = v.getUint32(end + 16, true);
    for (let i = v.getUint16(end + 10, true); i > 0; i--) {
      if (v.getUint32(at, true) !== 0x02014b50) throw new Error('not a backup');
      const packed = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), n = v.getUint16(at + 28, true), head = v.getUint32(at + 42, true), name = new TextDecoder().decode(new Uint8Array(buffer, at + 46, n)); at += 46 + n + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
      if (packed) throw new Error('repacked'); const start = head + 30 + v.getUint16(head + 26, true) + v.getUint16(head + 28, true); out[name.split('/').pop()] = buffer.slice(start, start + size);
    }
    return out;
  }
  async function backup() {
    const names = {}, files = []; let n = 0;
    for (const k of Voice.own.keys()) { const wav = await Voice.own.get(k); if (!isWav(wav)) continue; const name = `voice-${String(++n).padStart(3, '0')}.wav`; names[name] = k; files.push([name, new Uint8Array(wav)]); }
    files.unshift(['index.json', new TextEncoder().encode(JSON.stringify({ app: 'VJ Game Corner', version: 1, clips: names }, null, 1))]);
    const d = new Date(), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
    return new File([zip(files)], `my-tamil-voice-${day}.zip`, { type: 'application/zip' });
  }
  async function restore(file, known) {
    if (file.size > 120e6) throw new Error('too big'); const all = unzip(await file.arrayBuffer()), index = JSON.parse(new TextDecoder().decode(all['index.json'])); let n = 0;
    for (const [name, k] of Object.entries(index.clips)) { const text = known.get(k); if (text === undefined || !isWav(all[name])) continue; await Voice.own.put(text, all[name]); n++; }
    return n;
  }

  /* ---------- the page ---------- */
  const SAY = {
    silent: ['🤫', 'I could not hear you. Come closer and try again.'], blocked: ['🔒', 'The microphone is blocked. Allow it when the iPad asks, or in its Settings under Safari, Microphone.'], nomic: ['🎙️', 'There is no microphone.'],
    failed: ['😕', 'That did not work. Please try again.'], loud: ['📢', 'Saved, but very loud. A little more distance sounds better.'], noise: ['🌬️', 'Saved, but there is noise in the background.']
  };
  App.add({ who: 'vinoth', id: 'myvoice', tool: true, title: 'My Voice', icon: '🎙️', blurb: 'Record Tamil for the games', start(root, c) {
    const G = groups(), known = new Map(G.flatMap(g => g.items).map(x => [Voice.own.id(x.text, 'ta'), x.text])); let g = 0, i = 0, take = null, busy = false, bars = [], armed = 0, ready = null;
    const has = x => Voice.own.has(x.text), item = () => G[g].items[i], main = G.filter(x => !x.extra).flatMap(x => x.items);
    const status = c.el('div', 'status'), tabs = c.el('div', 'mv-tabs'), card = c.el('div', 'mv-card'), face = c.el('div', 'mv-e'), text = c.el('div', 'mv-text'), note = c.el('div', 'mv-note'), wave = c.el('canvas', 'mv-wave'), hint = c.el('div', 'mv-hint'), strip = c.el('div', 'mv-strip'), row = c.el('div', 'row mv-row'), file = c.el('div', 'row mv-file');
    const btn = (cls, t, label, fn) => { const b = c.el('button', cls, t); b.type = 'button'; b.setAttribute('aria-label', label); b.onclick = fn; return b; };
    const prev = btn('btn big', '◀', 'previous', () => step(-1)), mic = btn('mv-mic', '', 'record', () => (take ? take.stop() : record())), next = btn('btn big', '▶', 'next', () => step(1));
    const mine = btn('btn', '▶️ My voice', 'play my recording', () => play(true)), app = btn('btn', '🤖 App voice', 'play the voice of the app', () => play(false)), del = btn('btn', '🗑️', 'delete my recording', remove);
    const save = btn('btn', '⤴️ Save backup', 'save a backup', () => share()), pick = c.el('input'); pick.type = 'file'; pick.accept = '.zip,application/zip'; pick.hidden = true; pick.onchange = () => { const f = pick.files[0]; pick.value = ''; if (f) bring(f); };
    const load = btn('btn', '⤵️ Load backup', 'load a backup', () => pick.click()); mic.innerHTML = '<i></i>';
    card.append(face, text, note, wave, hint); row.append(prev, mic, next); const ears = c.el('div', 'row mv-ears'); ears.append(mine, app, del); file.append(save, load, pick); root.append(status, tabs, card, row, ears, strip, file);

    /* a mirrored bar for every twentieth of a second */
    function draw() {
      const D = App.dpr, w = wave.clientWidth, h = wave.clientHeight, x = wave.getContext('2d'); if (!w) return; wave.width = w * D; wave.height = h * D; x.scale(D, D); x.fillStyle = getComputedStyle(card).getPropertyValue(take ? '--rec' : '--accent') || '#4338ca';
      const n = Math.floor(w / 7), show = bars.length > n ? (take ? bars.slice(-n) : Array.from({ length: n }, (_, k) => Math.max(...bars.slice(Math.floor(k * bars.length / n), Math.floor((k + 1) * bars.length / n) + 1)))) : bars, left = (w - show.length * 7) / 2;
      const full = take ? Math.max(.2, ...show) : 1;   // a quiet microphone still moves the bars
      show.forEach((v, k) => { const l = Math.max(4, Math.min(1, v / full) * h); x.beginPath(); x.roundRect ? x.roundRect(left + k * 7, (h - l) / 2, 4, l, 2) : x.rect(left + k * 7, (h - l) / 2, 4, l); x.fill(); });
    }
    async function shape() {   // the picture of the saved recording
      const x = item(); bars = []; if (has(x)) { try { const w = await Voice.own.get(Voice.own.id(x.text, 'ta')), s = new Int16Array(w, 44), F = RATE / 20, b = []; for (let a = 0; a < s.length; a += F) { let q = 0; for (let k = a; k < Math.min(a + F, s.length); k += 4) q += (s[k] / 32768) ** 2; b.push(Math.sqrt(q / F * 4) * 4.2); } if (x === item() && !take) bars = b; } catch (e) { /* nothing to draw */ } }
      if (x === item() && !take && c.alive()) draw();
    }
    function paint(message) {
      const x = item(), n = main.filter(has).length, rec = !!take; armed = 0; del.textContent = '🗑️';
      status.textContent = n === main.length ? `All ${n} phrases are in your voice. Thank you!` : `${n} of ${main.length} phrases in your voice`;
      [...tabs.children].forEach((b, k) => { const t = G[k], d = t.items.filter(has).length; b.classList.toggle('on', k === g); b.lastChild.textContent = d === t.items.length ? '✓' : `${d}/${t.items.length}`; b.disabled = busy; });
      face.textContent = x.e; text.innerHTML = ''; x.lines.forEach(l => text.append(c.el('span', '', l))); text.className = 'mv-text' + (x.lines.length > 1 ? ' long' : ''); note.textContent = x.note; card.classList.toggle('rec', rec); card.classList.toggle('has', has(x) && !rec);
      mic.classList.toggle('rec', rec); mic.disabled = busy && !rec; mic.setAttribute('aria-label', rec ? 'stop' : has(x) ? 'record again' : 'record');
      prev.disabled = busy || (!g && !i); next.disabled = busy || (g === G.length - 1 && i === G[g].items.length - 1); next.classList.toggle('on', has(x) && !busy); [mine, del].forEach(b => { b.disabled = busy || !has(x); }); [app, load].forEach(b => { b.disabled = busy; }); save.disabled = busy || !Voice.own.count();
      [...strip.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('ok', has(G[g].items[k])); b.disabled = busy; });
      hint.textContent = message || (G[g].extra && !has(x) ? 'A real person says this already. Record it only if you like.' : has(x) ? 'Saved. Tap the red button to record it again.' : 'Tap the red button and read it aloud');
    }
    function fill() {
      strip.innerHTML = ''; G[g].items.forEach((x, k) => strip.append(btn('mv-dot', G[g].items.length > 30 || x.lines.length > 1 || !x.e ? (x.lines.length > 1 ? String(k + 1) : x.lines[0]) : x.e, x.lines[0], () => { i = k; show(); }))); show();
    }
    function show(message) { ready = null; save.textContent = '⤴️ Save backup'; Voice.stop(); paint(message); const b = strip.children[i]; if (b) strip.scrollTo({ left: b.offsetLeft - strip.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); shape(); }
    function step(d) { i += d; if (i < 0) { g--; i = G[g].items.length - 1; return fill(); } if (i >= G[g].items.length) { g++; i = 0; return fill(); } show(); }
    async function play(own) { const s = await Voice.preview(item().text, 'ta', own); if (!s) hint.textContent = 'Tap once more to hear it'; }

    async function record() {
      if (busy) return; busy = true; Voice.stop(); bars = [];
      const x = item(), again = has(x); take = recorder({ pause: x.lines.length > 1 ? 1700 : 1100, onStart: () => { if (c.alive()) { hint.textContent = 'Speak now … it stops by itself'; mic.classList.add('live'); } }, onLevel: v => { if (c.alive()) { bars.push(v); draw(); } } });
      paint('One moment …'); draw(); const mineTake = take, r = await mineTake.done; take = null; mic.classList.remove('live'); if (!c.alive()) return;
      let message = r.problem && SAY[r.problem] ? SAY[r.problem].join(' ') : '';
      if (r.wav) { try { await Voice.own.put(x.text, r.wav); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { r.wav = null; message = '💾 It could not be saved. Is the storage full?'; } }
      else if (again && message) message += ' Your earlier recording is still there.';
      if (r.detail) console.warn('My Voice:', r.problem, r.detail);
      busy = false; paint(message); await shape(); if (r.wav) { c.tone(880, .08); await wait(140); if (c.alive() && !busy) play(true); }
    }
    async function remove() {
      if (!armed) { armed = 1; del.textContent = '🗑️ Really?'; c.wait(() => { if (armed) paint(); }, 3000); return; }
      Voice.stop(); await Voice.own.drop(item().text); show('Deleted. The app uses its own voice again.');
    }
    async function share() {
      try {
        if (!ready) { hint.textContent = 'Packing …'; ready = await backup(); }
        if (navigator.canShare && navigator.canShare({ files: [ready] })) await navigator.share({ files: [ready] });
        else { const a = c.el('a'); a.href = URL.createObjectURL(ready); a.download = ready.name; document.body.append(a); a.click(); a.remove(); const u = a.href; setTimeout(() => URL.revokeObjectURL(u), 60000); }
        ready = null; save.textContent = '⤴️ Save backup'; hint.textContent = 'Backup made. On the other device, open My Voice and tap Load backup.';
      } catch (e) {
        if (e.name === 'NotAllowedError') { save.textContent = '⤴️ Tap to send'; hint.textContent = 'The backup is ready. Tap the button once more.'; }   // packing took too long for one tap
        else { ready = null; hint.textContent = e.name === 'AbortError' ? 'Not saved' : 'The backup could not be made'; }
      }
    }
    async function bring(f) { busy = true; paint('Loading …'); let m; try { const n = await restore(f, known); m = n ? `${n} recordings loaded` : 'There was no recording in this file'; } catch (e) { m = 'This is not a backup from My Voice'; } busy = false; if (c.alive()) show(m); }

    G.forEach((t, k) => { const b = btn('mv-tab', '', t.name, () => { g = k; i = Math.max(0, t.items.findIndex(x => !has(x))); fill(); }); b.append(c.el('span', '', `${t.icon} ${t.name}`), c.el('small', '')); tabs.append(b); });
    App.keys(c, { ' ': () => mic.click(), ArrowLeft: () => prev.click(), ArrowRight: () => next.click(), Enter: () => { if (has(item()) && !busy) play(true); } });
    c.on(window, 'resize', () => draw()); c.on(document, 'visibilitychange', () => { if (document.hidden && take) take.stop(); }); c.leave(() => { if (take) take.stop(); });
    const go = () => { g = Math.max(0, G.findIndex(t => !t.extra && t.items.some(x => !has(x)))); i = Math.max(0, G[g].items.findIndex(x => !has(x))); fill(); };
    go(); Voice.own.ready.then(() => { if (c.alive() && !busy) go(); });
  } });
})();
