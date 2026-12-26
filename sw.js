const CACHE_NAME = 'my-job-solution-offline-v4';
const STATIC_EXT = /\.(webp|png|jpg|jpeg|gif|svg|ico|woff2?|ttf)(\?|$)/i;

self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'CACHE_PAGE' && event.data.url) {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE_NAME);
      try { await cache.add(event.data.url); } catch (e) {}
      // The page now loads its CSS/JS/images from separate files: cache those too,
      // so the app still works offline.
      try {
        const page = await cache.match(event.data.url);
        const html = page ? await page.text() : '';
        const refs = [...html.matchAll(/(?:href|src)="([^"\/:]+\.(?:css|js|webp|png|jpe?g|json))"/g)].map(m => m[1]);
        await Promise.all(refs.map(r => cache.add(new URL(r, event.data.url).href).catch(() => {})));
      } catch (e) {}
    })());
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Images and fonts rarely change: serve from cache first (faster repeat visits),
  // and fetch + store only when they are not cached yet.
  if (STATIC_EXT.test(url.pathname) || STATIC_EXT.test(req.url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(req);
      if (cached) return cached;
      try {
        const response = await fetch(req);
        if (response && (response.ok || response.type === 'opaque')) {
          try { await cache.put(req, response.clone()); } catch (e) {}
        }
        return response;
      } catch (e) {
        return new Response('', { status: 503 });
      }
    })());
    return;
  }

  // Pages and scripts: network first so updates always arrive, cache as offline fallback.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(req, { cache: 'no-store' });
      if (response && (response.ok || response.type === 'opaque')) {
        try { await cache.put(req, response.clone()); } catch (e) {}
      }
      return response;
    } catch (e) {
      const cached = await cache.match(req);
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const all = await cache.keys();
        const page = all.find(k => k.url.includes('.html'));
        if (page) return cache.match(page);
      }
      return new Response('Offline: এই রিসোর্সটি আগে ক্যাশ করা হয়নি।', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
