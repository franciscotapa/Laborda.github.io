/**
 * sw.js — Service Worker
 * Permite instalar el sitio como PWA y acelera cargas repetidas.
 *
 * Estrategia:
 * - HTML/CSS/JS (el "código" del sitio): red primero, con la caché como
 *   respaldo solo si no hay conexión. Así cualquier cambio se ve de
 *   inmediato en la siguiente recarga, sin quedar atrapado en una copia
 *   vieja guardada en el dispositivo del usuario.
 * - Imágenes y otros archivos estáticos: caché primero, para que carguen
 *   rápido en visitas repetidas.
 *
 * IMPORTANTE: si editas este archivo o cambias el listado de APP_SHELL,
 * sube el número de CACHE_NAME (v2, v3, ...) para invalidar la caché
 * anterior en los navegadores de los usuarios.
 */

const CACHE_NAME = 'laborda-cache-v2';
const APP_SHELL = [
  './',
  './index.html',
  './css/styles.css',
  './js/app.js',
  './js/config.js',
  './manifest.json',
  './assets/logo/logo-primary.jpg',
  './assets/logo/logo-mark-navy.jpg',
  './assets/logo/logo-white-on-navy.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return; // no interceptar CDNs externos

  const isAppCode =
    event.request.mode === 'navigate' || /\.(html|js|css|json)$/.test(url.pathname) || url.pathname.endsWith('/');

  if (isAppCode) {
    // Código del sitio: siempre intenta la red primero para no servir versiones viejas.
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Imágenes y otros assets estáticos: caché primero, más rápido en visitas repetidas.
  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ||
        fetch(event.request).then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return response;
        })
    )
  );
});
