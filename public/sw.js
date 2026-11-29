// Offline support: cache-first for the app, catalogs, textures and narration; network-first for live data.
const CACHE = 'skylens-v3';
const KEEP = [CACHE, 'skylens-voice'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './index.html']).catch(() => {}))); });
self.addEventListener('activate', (e) => {
  // carry the old app cache's files over so an update doesn't undo an offline download
  e.waitUntil(caches.keys().then(async (ks) => {
    const cur = await caches.open(CACHE);
    for (const k of ks.filter((k) => !KEEP.includes(k))) {
      const old = await caches.open(k);
      for (const req of await old.keys()) if (!(await cur.match(req))) { const r = await old.match(req); if (r) await cur.put(req, r); }
      await caches.delete(k);
    }
  }).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin !== location.origin) return; // CelesTrak etc. go straight to the network
  if (url.pathname.endsWith('.mp3')) {
    if (e.request.headers.has('range')) { e.respondWith(fetch(e.request).catch(() => caches.open('skylens-voice').then((c) => c.match(url.pathname.slice(url.pathname.indexOf('voice/'))).then((r) => r || c.match(e.request))))); return; }
    e.respondWith(caches.open('skylens-voice').then((c) => c.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  const isDoc = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html') || url.pathname.includes('/data/tle/') || url.pathname.endsWith('/voice/manifest.json') || url.pathname.endsWith('/voice/shows.json');
  if (isDoc) {
    e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  } else {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); } return r; })));
  }
});
