const cacheName = 'commercials-hub-49e22d6d3767';
const assets = [
  "./",
  "manifest.webmanifest",
  "fonts/bricolage-grotesque-latin.woff2",
  "fonts/manrope-latin.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "posters/exit-liquidity-v01_00-vertical.jpg",
  "posters/exit-liquidity-v01_00-wide.jpg",
  "posters/torta-pounder-v01_00-vertical.jpg",
  "posters/torta-pounder-v01_00-wide.jpg",
  "posters/highly-nailed-v03_00-vertical.jpg",
  "posters/highly-nailed-v03_00-wide.jpg",
  "posters/call-daniel-v02_02-vertical.jpg",
  "posters/call-daniel-v02_02-wide.jpg",
  "posters/packout-v10_00-vertical.jpg",
  "posters/packout-v10_00-wide.jpg"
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
