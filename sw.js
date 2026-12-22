/* Garden Planner: keeps the planner working without internet.
   The planner's own files are saved on the phone. Weather is never cached here: it is fetched fresh (or the planner says it is unavailable). */
const CACHE = 'garden-planner-v1';
const FILES = ['planner.html', 'care-data.js', 'planner-art.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('garden-planner-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;        // other sites (the weather service) go straight to the network
  const mine = FILES.some(f => u.pathname.endsWith('/' + f)) || u.pathname.endsWith('/') ;
  if (!mine) return;                                                               // the game and everything else: untouched
  e.respondWith(fetch(e.request).then(r => { if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })   // online: the newest copy
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('planner.html'))));    // offline: the saved copy
});
