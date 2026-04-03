const CACHE = 'zero-v2';

const STATIC = [
  '/zero/',
  '/zero/index.html',
  '/zero/manifest.json',
  '/zero/icons/logo.svg',
  '/zero/icons/icon-192.png',
  '/zero/icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(STATIC))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request)
      .then(cached => cached || fetch(e.request)
        .then(r => {
          if (r.ok) {
            caches.open(CACHE).then(c => c.put(e.request, r.clone()));
          }
          return r;
        })
      )
  );
});
