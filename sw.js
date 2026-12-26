const CACHE_NAME = 'my-job-solution-offline-v5';
const STATIC_EXT = /\.(webp|png|jpe?g|gif|svg|ico|woff2?|ttf)(\?|$)/i;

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
      // The page loads its CSS/JS/images from separate files: cache those too.
      try {
        const page = await cache.match(event.data.url);
        const html = page ? await page.text() : '';
        const refs = [...html.matchAll(/(?:href|src)="([^"\/:]+\.(?:css|js|webp|png|jpe?g|json))"/g)].map(m => m[1]);
        await Promise.all(refs.map(r => cache.add(new URL(r, event.data.url).href).catch(() => {})));
      } catch (e) {}
    })());
  }
});

const offlineResponse = () => new Response('Offline: এই রিসোর্সটি আগে ক্যাশ করা হয়নি।', {
  status: 503,
  headers: { 'Content-Type': 'text/plain; charset=utf-8' }
});

// Same-site files (page, CSS, JS, images): show the saved copy at once for a fast
// start, and fetch the newest copy in the background for the next visit.
async function staleWhileRevalidate(event) {
  const req = event.request;
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req);
  const network = fetch(req, { cache: 'no-cache' }).then(r => {
    if (r && (r.ok || r.type === 'opaque')) cache.put(req, r.clone()).catch(() => {});
    return r;
  }).catch(() => null);
  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  const fresh = await network;
  if (fresh) return fresh;
  if (req.mode === 'navigate') {
    const all = await cache.keys();
    const page = all.find(k => k.url.includes('.html'));
    if (page) return cache.match(page);
  }
  return offlineResponse();
}

// Other sites (fonts, icons, Supabase): network first, saved copy when offline.
async function networkFirst(event) {
  const req = event.request;
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(req);
    if (response && (response.ok || response.type === 'opaque')) {
      try { await cache.put(req, response.clone()); } catch (e) {}
    }
    return response;
  } catch (e) {
    const cached = await cache.match(req);
    return cached || offlineResponse();
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameSite = url.origin === self.location.origin;

  if (sameSite) {
    event.respondWith(staleWhileRevalidate(event));
  } else if (STATIC_EXT.test(url.pathname)) {
    event.respondWith(networkFirst(event));
  } else {
    event.respondWith(networkFirst(event));
  }
});
