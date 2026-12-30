// Gra działa też bez internetu. Najpierw sieć (świeża wersja), a gdy jej brak, kopia z pamięci.
const PAMIEC = 'mechaniksim-6';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('mechaniksim-') && x !== PAMIEC).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const stale = /\/(assets|fonts|lib|icons)\//.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(PAMIEC);
    if (stale) { const h = await c.match(e.request); if (h) return h; }
    try { const r = await fetch(e.request, stale ? {} : { cache: 'no-cache' }); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (x) { return (await c.match(e.request, { ignoreSearch: true })) || Response.error(); }
  })());
});
