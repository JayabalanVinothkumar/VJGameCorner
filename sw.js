/* Offline support: keeps the app and the offline games on the device. Bump VERSION when files change. */
const VERSION = 'vjgc-v11';
const FILES = ['./', 'index.html', 'coloring.html', 'css/style.css', 'js/core.js', 'js/aaradhana.js', 'js/aathvik.js', 'js/kids-more.js', 'js/aara-creative.js', 'js/motor.js', 'js/aara-numbers.js', 'js/shared-games.js', 'js/aathvik-code.js', 'js/kids-learn.js', 'js/tamil.js', 'js/online.js',
  'js/words5.js', 'js/chess-engine.js', 'js/vinoth.js', 'js/aathvik-chess.js', 'manifest.webmanifest', 'icon.png'];
const EXTERNAL = [
  'https://cdn.tailwindcss.com/',
  'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap'
];
const ASSET_HOSTS = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async cache => {
    await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));   // skip the browser's HTTP cache
    await Promise.all(EXTERNAL.map(url => fetch(url, { mode: 'no-cors' }).then(r => cache.put(url, r)).catch(() => {})));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('vjgc-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const own = url.origin === location.origin;
  if (!own && !ASSET_HOSTS.includes(url.hostname)) return;   // online game data always comes from the network
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: own });
    const fresh = fetch(req).then(r => { if (r.ok || r.type === 'opaque') cache.put(req, r.clone()); return r; });
    if (hit) { if (own) e.waitUntil(fresh.catch(() => {})); return hit; }
    return fresh;
  }));
});
