const CACHE = 'soundwave-junior-v2.3.0';
const SHELL = [
  './', './index.html', './adult-dashboard.html', './junior-dashboard.html',
  './game-anything-widget.js', './version.json', './manifest.json',
  './decepticon-logo.png', './fonts/AtkinsonHyperlegible-Regular.ttf',
  './fonts/Lexend-Regular.ttf', './fonts/OpenDyslexic-Bold.woff',
  './fonts/OpenDyslexic-Regular.woff', './vendor/model-viewer.min.js'
];
const LIVE_DOCUMENT_PATHS = new Set(['/mobile', '/mobile/', '/adult', '/adult/', '/kids', '/kids/']);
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
  const isLiveDocument = LIVE_DOCUMENT_PATHS.has(requestUrl.pathname);
  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then((res) => {
        if (res && res.ok && !isLiveDocument) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => isLiveDocument ? Response.error() : caches.match(e.request))
  );
});
