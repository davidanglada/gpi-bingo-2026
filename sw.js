// Incrementa la versió en publicar canvis als recursos locals.
const prefix = 'gpi-bingo-2026-';
const cacheName = prefix + 'v2';
const base = self.registration.scope;
const url = file => new URL(file, base).href;
const assets = ['index.html','cartons.pdf','manifest.webmanifest','icon-192.png',
                'icon-512.png','icon-maskable.png','apple-touch-icon.png'].map(url);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(src => new Request(src, {cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const target = new URL(event.request.url);
  target.search = '';
  target.hash = '';
  const src = target.href === base ? url('index.html') : target.href;
  if (!assets.includes(src)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const result = await cache.match(src);
    if (result) return result;
    const response = await fetch(src);
    if (response.ok) await cache.put(src, response.clone());
    return response;
  })());
});
