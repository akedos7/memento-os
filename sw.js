const CACHE_NAME = 'memento-os-v34';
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
  './fonts/quicksand-latin.woff2',
  './ben.js',
  './gorunum.css',
  './gorunum.js',
  './manifest-iz.json',
  './manifest-serit.json',
  './manifest-sinaps.json',
  './manifest-ufuk.json',
  './icons/iz-192.png',
  './icons/iz-512.png',
  './icons/iz-maskable-512.png',
  './icons/serit-192.png',
  './icons/serit-512.png',
  './icons/serit-maskable-512.png',
  './icons/serit-mark.png',
  './icons/sinaps-192.png',
  './icons/sinaps-512.png',
  './icons/sinaps-maskable-512.png',
  './icons/ufuk-192.png',
  './icons/ufuk-512.png',
  './icons/ufuk-maskable-512.png',
  './fonts/inter-400.woff2',
  './fonts/inter-600.woff2',
  './fonts/newsreader-400.woff2',
  './fonts/newsreader-400i.woff2',
  './fonts/newsreader-500.woff2',
  './fonts/schibsted-400.woff2',
  './fonts/schibsted-600.woff2'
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
  // Paylaş menüsü: metin sunucuya gitmeden burada karşılanır, sayfaya # kısmında verilir.
  if (event.request.method === 'POST' && url.origin === self.location.origin && url.pathname.endsWith('/index.html')) {
    event.respondWith(event.request.formData().then((f) => {
      const p = new URLSearchParams();
      ['title', 'text', 'url'].forEach((k) => { const v = f.get(k); if (typeof v === 'string' && v) p.set(k, v); });
      return Response.redirect(`${url.origin}${url.pathname}#${p}`, 303);
    }));
    return;
  }
  // Eşitleme istekleri önbelleğe girmez, sunucuya olduğu gibi gider.
  if (url.origin === self.location.origin && url.pathname.includes('/esit/')) return;
  // Yalnızca kendi dosyalarımızın GET isteklerini önbelleğe al.
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Sorgu kısmı (?z=1) ayrı kopya açmasın diye adres sorgusuz saklanır.
  const key = url.origin + url.pathname;
  const network = fetch(event.request).then(async (response) => {
    if (response.ok) {
      const clone = response.clone();
      await caches.open(CACHE_NAME).then((cache) => cache.put(key, clone)).catch(() => {});
    }
    return response;
  });
  event.waitUntil(network.catch(() => {}));
  // "Uygulamayı Güncelle" gerçekten sunucuya ulaşıldı mı bilmek ister; ona eldeki kopya verilmez.
  if (event.request.headers.get('X-Memento-Guncelle')) { event.respondWith(network); return; }
  event.respondWith(networkOrCache(network, key));
});

// Sunucu hata verirse, ulaşılamazsa ya da 3 saniyede yanıt vermezse eldeki kopya açılır.
const NETWORK_WAIT = 3000;
let slowUntil = 0;
async function networkOrCache(network, key) {
  const fresh = network.catch(() => null);
  // Sayfa beklediyse yazı tipi, resim gibi parçalar için yeniden 3 saniye beklenmez.
  const wait = Date.now() < slowUntil ? 200 : NETWORK_WAIT;
  const first = await Promise.race([fresh, new Promise((res) => setTimeout(() => res('late'), wait))]);
  if (first === 'late') slowUntil = Date.now() + 15000;
  else if (first && first.ok) return first;
  const cached = await caches.match(key, { ignoreSearch: true });
  return cached || network;
}
