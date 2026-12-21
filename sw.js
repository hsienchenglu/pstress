// pstress service worker: cache-first for Pyodide (CDN, versioned URLs), network-first for the app files (offline: cache)
const CACHE = 'pstress-20261221-1626';
const APP = ['./', 'index.html', 'worker.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const PYO = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pstress-') && k !== CACHE)
  .map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = r.url;
  if (url.startsWith(PYO)) {            // versioned CDN files never change: cache first
    e.respondWith(caches.open(CACHE).then(c => c.match(r).then(hit => hit || fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }))));
    return;
  }
  if (new URL(url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => fetch(url, {cache: 'no-cache'})
    .then(res => { if (res.ok) c.put(r, res.clone()); return res; })
    .catch(() => c.match(r, {ignoreSearch: true}))));
});
