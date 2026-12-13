/* German Master: modo sin conexión. Versión 10e3d2c129 */
const CACHE = 'gm-10e3d2c129';
const FILES = ["./", "css/app.css", "data/course.json", "data/dict.json", "data/practice.json", "data/verbs.json", "fonts/source-serif-4-latin-wght-normal.woff2", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "img/grs.webp", "img/logo.webp", "index.html", "js/core.js", "js/ex.js", "js/games.js", "js/views.js", "js/views2.js", "js/views3.js", "js/views4.js", "manifest.webmanifest"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gm-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).catch(() =>
    req.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
