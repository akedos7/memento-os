const CACHE_NAME = 'memento-os-v17';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png',
  './bg-neural.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/logo-mark.png',
  './fonts/dm-sans-latin-ext.woff2',
  './fonts/dm-sans-latin.woff2',
  './fonts/fonts.css',
  './fonts/nunito-latin-ext.woff2',
  './fonts/nunito-latin.woff2',
  './fonts/outfit-latin-ext.woff2',
  './fonts/outfit-latin.woff2',
  './fonts/plus-jakarta-sans-latin-ext.woff2',
  './fonts/plus-jakarta-sans-latin.woff2',
  './fonts/quicksand-latin-ext.woff2',
  './fonts/quicksand-latin.woff2'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Yalnızca kendi dosyalarımızın GET isteklerini önbelleğe al.
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
