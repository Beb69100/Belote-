const CACHE_NAME = 'belote-club-v10';
const ASSETS = [
  '/Belote-/',
  '/Belote-/index.html',
  '/Belote-/style.css',
  '/Belote-/js/joueurs.js',
  '/Belote-/js/ia.js',
  '/Belote-/js/belote.js',
  '/Belote-/js/repliques.js',
  '/Belote-/js/nouveautes.js',
  '/Belote-/js/app.js',
  '/Belote-/manifest.json',
  '/Belote-/icon-192.png',
  '/Belote-/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(ASSETS.map((url) => cache.add(url).catch(() => {})))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
