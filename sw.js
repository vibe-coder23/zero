// ZERO Service Worker
const CACHE = 'zero-v1';

const STATIC = [
  '/',
  '/index.html',
  '/app.js',
  '/styles.css',
  '/manifest.json',
  '/icons/icon.svg',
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
  const url = e.request.url;

  // Never cache API calls — pass through directly
  if (url.includes('anthropic.com')) return;

  // Network-first for system_prompt.txt so edits are reflected on refresh
  if (url.includes('system_prompt.txt')) {
    e.respondWith(
      fetch(e.request)
        .then(r => {
          // Update cache with fresh copy
          caches.open(CACHE).then(c => c.put(e.request, r.clone()));
          return r;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  // Cache-first for everything else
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
