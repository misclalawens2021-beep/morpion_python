// Service worker du Morpion : permet l'installation et la mise en cache
// de l'interface. Le temps réel (Socket.IO) passe toujours par le réseau.
const CACHE = 'morpion-v1';
const ASSETS = [
  '/',
  '/assets/css/style.css',
  '/assets/js/app.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  // On laisse passer Socket.IO et tout ce qui n'est pas un GET de notre domaine
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/socket.io/')) return;

  // Réseau d'abord (toujours la dernière version), cache en secours hors-ligne
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('/')))
  );
});
