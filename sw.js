const CACHE_NAME = 'ballersci-cache-v1';
const APP_SHELL = [
  'ballersci-landing.html',
  'ballersci-accueil.html',
  'ballersci-profil.html',
  'ballersci-entrainement.html',
  'ballersci-stats.html',
  'ballersci-communaute.html',
  'ballersci-compte.html',
  'ballersci-abonnement.html',
  'ballersci-mentions.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

// Stratégie "network first" pour les pages HTML (toujours la dernière version si en ligne),
// avec repli sur le cache si hors-ligne. Les autres fichiers (icônes, manifest) sont
// servis depuis le cache en priorité pour aller plus vite.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const isHTML = req.headers.get('accept') && req.headers.get('accept').includes('text/html');

  if (isHTML) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          return res;
        })
        .catch(() => caches.match(req))
    );
  } else {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req))
    );
  }
});
