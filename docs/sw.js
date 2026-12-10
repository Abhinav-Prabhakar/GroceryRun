/* GroceryRun service worker — PWA-first, offline shell, runtime asset cache. */
const VERSION = 'gr-v4';
const SHELL = `${VERSION}-shell`;
const RUNTIME = `${VERSION}-runtime`;
const BASE = self.registration.scope;
const SHELL_URLS = [
  BASE,
  `${BASE}index.html`,
  `${BASE}twin.html`,
  `${BASE}studio.html`,
  `${BASE}manifest.webmanifest`,
  `${BASE}icons/icon-192.png`,
  `${BASE}icons/icon-512.png`,
  `${BASE}fonts/fonts.css`,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      // A single missing optional asset must not block the install.
      await Promise.allSettled(SHELL_URLS.map((url) => cache.add(new Request(url, { cache: 'reload' }))));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

const isAsset = (request) => {
  const dest = request.destination;
  return ['script', 'style', 'font', 'image'].includes(dest);
};

async function trim(cache, max = 90) {
  const keys = await cache.keys();
  if (keys.length <= max) return;
  await Promise.all(keys.slice(0, keys.length - max).map((key) => cache.delete(key)));
}

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(RUNTIME);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = (await cache.match(request)) || (await caches.match(fallbackUrl));
    if (cached) return cached;
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Offline — GroceryRun</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3eee3;color:#10382c;font-family:Georgia,serif;text-align:center;padding:2rem}main{max-width:34rem}h1{font-size:2.4rem;line-height:1}p{font-family:system-ui,sans-serif;color:#5b665c;line-height:1.6}</style><main><h1>The store is offline.</h1><p>GroceryRun keeps the list and the last route on this device. Reopen the app once you have a connection and the aisles will be back.</p></main></html>`,
      { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 },
    );
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) {
    // Refresh quietly for the next visit.
    fetch(request)
      .then((response) => {
        if (!response.ok) return;
        caches.open(RUNTIME).then(async (cache) => {
          await cache.put(request, response);
          await trim(cache);
        });
      })
      .catch(() => {});
    return cached;
  }
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(RUNTIME);
    await cache.put(request, response.clone());
    await trim(cache);
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(new URL(BASE).pathname)) return;

  if (request.mode === 'navigate') {
    const twin = /twin(\.html)?\/?$/.test(url.pathname);
    const studio = /studio(\.html)?\/?$/.test(url.pathname);
    const fallback = twin ? `${BASE}twin.html` : studio ? `${BASE}studio.html` : `${BASE}index.html`;
    event.respondWith(networkFirst(request, fallback));
    return;
  }

  if (isAsset(request) || /\.(json|webmanifest)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(request);
      return cached || Response.error();
    }),
  );
});
