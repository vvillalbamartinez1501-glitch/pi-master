/*
 * Service Worker de Pi Master: permite instalar la app y usarla sin conexión.
 *
 * Es una plantilla: el plugin `piMasterServiceWorker` de vite.config.js la emite en
 * dist/sw.js sustituyendo los marcadores BUILD_ID (hash del build) y PRECACHE (lista de JS/CSS
 * con hash generados). Cada build nuevo usa una caché nueva y borra la anterior.
 */
const CACHE = `pi-master-${__BUILD_ID__}`;
const PUBLIC_FILES = ['./', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png'];
const APP_SHELL = [...new Set([...PUBLIC_FILES, ...__PRECACHE__])];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(APP_SHELL)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!isSameOrigin && !isFont) return;

  // Navegación: red primero, caché como respaldo offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html')),
    );
    return;
  }

  // Recursos estáticos y fuentes: caché primero, actualizando en segundo plano.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
