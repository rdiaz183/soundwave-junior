const CACHE = 'soundwave-junior-v2.3.0';
const SHELL = [
  './',
  './index.html',
  './adult-dashboard.html',
  './junior-dashboard.html',
  './manifest.json',
  './version.json',
  './decepticon-logo.png',
  './game-anything-widget.js',
  './vendor/model-viewer.min.js',
  './fonts/OpenDyslexic-Regular.woff',
  './fonts/OpenDyslexic-Bold.woff',
  './fonts/Lexend-Regular.ttf',
  './fonts/AtkinsonHyperlegible-Regular.ttf'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || e.request.url.includes('/api/') || e.request.url.includes('version.json')) return;
  const requestUrl = new URL(e.request.url);
  const freshDocumentPaths = new Set(['/mobile', '/adult', '/kids']);
  if (e.request.mode === 'navigate' && freshDocumentPaths.has(requestUrl.pathname.replace(/\/$/, '') || '/')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).catch(() => new Response('Home PC connection required.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
    })));
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
