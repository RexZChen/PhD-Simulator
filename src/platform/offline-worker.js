// The production build supplies CACHE and FILES. Cache only the shipped game,
// never storage, imported backups, other projects on this host or user requests.
const root = self.registration.scope;
const entry = new URL('index.html', root).href;
const urls = FILES.map(name => new URL(name, root).href);
const optionalFile = url => url.startsWith(root+'assets/') &&
  /^(?:zh-[^/]+\.js|desktop-[^/]+\.(?:js|css))$/.test(url.slice((root+'assets/').length));
const previous = async () => (await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== CACHE);

self.addEventListener('install', event => {
  // Hashed modules can reuse the browser's first download. Revalidate the
  // unhashed entry, manifest and icons for every release.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(urls.map(url => new Request(url, {
      cache: url.startsWith(root+'assets/') ? 'default' : 'no-cache',
    })));
    // Let the next offline navigation use this release even while an older
    // tab is open. Never take over if any download failed.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const older = await previous();
    for (const key of older) {
      if (key === older.at(-1)) {
        // An open story can still request its own Chinese catalog or desktop.
        // Keep only those unique lazy imports, for one release.
        const cache = await caches.open(key);
        const files = await cache.keys();
        const keep = files.filter(r => optionalFile(r.url) && !urls.includes(r.url));
        if (keep.length) {
          await Promise.all(files.filter(r => !keep.includes(r)).map(r => cache.delete(r)));
          continue;
        }
      }
      await caches.delete(key);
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
    // consistent copy of the installed release, including its hashed JS and CSS.
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match(entry)));
  } else if (urls.includes(request.url) && request.url !== entry) {
    // The precache used a same-origin URL. Match it the same way even if
    // a module tag sent an Origin header and the server varies on Origin.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(request.url)) || fetch(request);
    })());
  } else if (optionalFile(request.url)) {
    event.respondWith((async () => {
      for (const key of await previous()) {
        const hit = await caches.match(request.url,{cacheName:key});
        if (hit) return hit;
      }
      return fetch(request);
    })());
  }
});
