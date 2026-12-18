// Offline spielbar (Auto, Flugzeug): Seite zuerst aus dem Netz, alles andere zuerst aus dem Speicher.
const CACHE = 'rasenmaeher-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const load = async () => {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    };
    if (req.mode === 'navigate') {
      try { return await load(); } catch { return (await cache.match(req, { ignoreSearch: true })) ?? Response.error(); }
    }
    return (await cache.match(req)) ?? load();
  })());
});
