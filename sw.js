const cacheName = 'commercials-hub-ffa84c758f9c';
const assets = [
  "./",
  "manifest.webmanifest",
  "fonts/bricolage-grotesque-latin.woff2",
  "fonts/manrope-latin.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "posters/the-ct-trail-v01_01-vertical.jpg",
  "posters/the-ct-trail-v01_01-wide.jpg",
  "posters/family-game-v01_01-vertical.jpg",
  "posters/family-game-v01_01-wide.jpg",
  "posters/exit-liquidity-v02_03-vertical.jpg",
  "posters/exit-liquidity-v02_03-wide.jpg",
  "posters/torta-pounder-v02_01-vertical.jpg",
  "posters/torta-pounder-v02_01-wide.jpg",
  "posters/packout-v11_03-vertical.jpg",
  "posters/packout-v11_03-wide.jpg"
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('commercials-hub-') && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.destination === 'video' || request.headers.has('range')) return;
  const key = request.mode === 'navigate' ? './' : request;
  event.respondWith(fetch(request).catch(() => caches.match(key, { cacheName })));
});
