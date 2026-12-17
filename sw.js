'use strict';

// Change this number when you change index.html, styles.css or app.js.
const VERSION = 'v3';
const CACHE = `start-page-${VERSION}`;
const SHELL = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'manifest.webmanifest',
  'icons/app-192.png',
  'icons/app-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // Apps in sub-folders (like bakery/) are not cached by the start page.
  if (url.pathname.includes('/bakery/')) return;

  // projects.json: network first, saved copy when offline.
  if (req.url.includes('projects.json')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('projects.json', copy));
          return res;
        })
        .catch(() => caches.match('projects.json'))
    );
    return;
  }

  // Everything else: saved copy first, then network (and save it).
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
