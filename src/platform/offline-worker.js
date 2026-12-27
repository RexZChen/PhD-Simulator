// The production build supplies CACHE and FILES. Cache only the shipped game,
// never storage, imported backups, other projects on this host or user requests.
const root = self.registration.scope;
const entry = new URL('index.html', root).href;
const urls = FILES.map(name => new URL(name, root).href);

self.addEventListener('install', event => {
  // Hashed modules can reuse the browser's first download. Revalidate the
  // unhashed entry, manifest and icons for every release.
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(urls.map(url => new Request(url, {
      cache: url.startsWith(root+'assets/') ? 'default' : 'no-cache',
    })))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  if (request.mode === 'navigate' && (url.href === root || url.href === entry)) {
    // Ask for updates while online. A failed connection can still start a full,
    // consistent copy of the previous release, including its hashed JS and CSS.
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match(entry)));
  } else if (urls.includes(request.url) && request.url !== entry) {
    // The precache used a same-origin URL. Match it the same way even if
    // a module tag sent an Origin header and the server varies on Origin.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(request.url)) || fetch(request);
    })());
  }
});
