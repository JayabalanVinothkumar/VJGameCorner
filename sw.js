/* Offline support. Bump VERSION whenever a file in FILES changes; the app then updates itself on the next visit.
   Covers, voice recordings and the chess engine live in their own cache, so a normal update does not download them again. Bump MEDIA when a cover changes
   (voice packs have a new file name whenever they change). */
const VERSION = 'vjgc-v17', MEDIA = 'vjgc-media-1';
const FILES = ['./', 'index.html', 'coloring.html', 'css/style.css', 'css/coloring.css', 'css/fredoka.woff2', 'css/baloo-tamil.woff2', 'js/voice.js', 'js/levels.js', 'js/core.js', 'js/kit.js', 'js/dots-data.js', 'js/aaradhana.js', 'js/aathvik.js',
  'js/kids-more.js', 'js/aara-creative.js', 'js/motor.js', 'js/aara-numbers.js', 'js/shared-games.js', 'js/aathvik-code.js', 'js/kids-learn.js', 'js/tamil-data.js', 'js/tamil-shapes.js', 'js/tamil.js', 'js/tamil-games.js', 'js/my-voice.js', 'js/flash-games.js', 'js/snow-sim.js', 'js/snow-models.js', 'js/snowboard.js', 'js/online.js',
  'js/words5.js', 'js/chess-engine.js', 'js/chess-worker.js', 'js/openings.js', 'js/chess-coach.js', 'js/vinoth.js', 'js/aathvik-chess.js', 'audio/index.json', 'art/index.json', 'manifest.webmanifest', 'icon.png'];

/* one complete set of files per version: never a mix of old and new */
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

async function saveMedia() {
  const [core, media] = await Promise.all([caches.open(VERSION), caches.open(MEDIA)]);
  const read = async f => (await core.match(f)).json();
  const [audio, art] = await Promise.all([read('audio/index.json'), read('art/index.json')]);
  const want = ['engine/stockfish.wasm.js', 'engine/stockfish.wasm', 'engine/three.module.min.js', ...art.map(n => `art/${n}.webp`), ...Object.values(audio).map(p => 'audio/' + p.file)];
  for (const old of await media.keys()) if (!want.some(f => old.url.endsWith('/' + f))) await media.delete(old);
  for (const f of want) if (!await media.match(f)) await media.add(f).catch(() => {});
}

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('vjgc-') && k !== VERSION && k !== MEDIA).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* the page asks for this once it is up, so everything is also there offline */
self.addEventListener('message', e => { if (e.data === 'save-media') e.waitUntil(saveMedia().catch(() => {})); });

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // online game data always comes from the network
  const media = /\/(art|audio|engine)\/.+\.(webp|pack|wasm|js)$/.test(url.pathname);
  e.respondWith(caches.open(media ? MEDIA : VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const fresh = await fetch(req);
    if (media && fresh.ok) cache.put(req, fresh.clone());
    return fresh;
  }));
});
