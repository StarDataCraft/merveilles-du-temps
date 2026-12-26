/* Amélioration progressive : après une première visite, le musée s'ouvre sans connexion. */
const C = 'merveilles-v2';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(['./', './manifest.webmanifest', './icone.svg']))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const doc = e.request.mode === 'navigate';
  e.respondWith(caches.open(C).then(async (c) => {
    const hit = await c.match(doc ? './' : e.request);
    const net = fetch(e.request).then((r) => { if (r.ok) c.put(doc ? './' : e.request, r.clone()); return r; });
    if (doc) return net.catch(() => hit); /* page : réseau d'abord */
    return hit || net;
  }));
});
