const cacheName = 'vokabeln-ru-v1';
const assets = ['./', './index.html', './manifest.webmanifest', './180.png', './192.png', './512.png'];
const urls = new Set(assets.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !urls.has(request.url.split('#')[0])) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(request);
      if (response.ok) {
        await cache.put(request, response.clone());
        return response;
      }
      return (await cache.match(request)) || response;
    } catch {
      return (await cache.match(request)) || Response.error();
    }
  })());
});
