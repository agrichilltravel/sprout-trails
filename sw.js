/* SPROUT TRAILS 4.0 — refreshed bilingual navigation and sync shell. */
const CACHE = 'sprout-map-photo-20261209-v40-i18n43nav-layout13' + self.registration.scope;
const INDEX = new URL('index.html', self.registration.scope).href;
const MANIFEST = new URL('manifest.json', self.registration.scope).href;
const V40_JS = new URL('sprout-v40.js?v=20261209-language43', self.registration.scope).href;
const V40_CSS = new URL('sprout-v40.css?v=20261208-layout13', self.registration.scope).href;
const CLOUD_CONFIG = new URL('sprout-cloud-config.js', self.registration.scope).href;
const PHOTOS = ["images/p4-rai-phlisa.jpg", "images/p4-rai-phlisa-2.jpg", "images/p4-rai-phlisa-3.jpg", "images/p4-rai-phlisa-4.jpg", "images/p6-thap-tai-learning.jpg", "images/p6-thap-tai-learning-2.jpg", "images/p6-thap-tai-learning-3.jpg", "images/p6-thap-tai-learning-4.jpg", "images/p7-suan-lung-lerm.jpg", "images/p7-suan-lung-lerm-2.jpg", "images/p7-suan-lung-lerm-3.jpg", "images/p9-suan-somchai-pala-u.jpg", "images/p9-suan-somchai-pala-u-2.jpg", "images/p9-suan-somchai-pala-u-3.jpg", "images/p9-suan-somchai-pala-u-4.jpg", "images/p10-baan-rai-ongun-hua-hin.jpg", "images/p11-ananda-farm-hua-hin.jpg", "images/p12-chom-kesorn-cafe-hua-hin.jpg", "images/p12-chom-kesorn-cafe-hua-hin-2.jpg", "images/p12-chom-kesorn-cafe-hua-hin-3.jpg", "images/p12-chom-kesorn-cafe-hua-hin-4.jpg", "images/p14-baan-rai-thammachot.jpg", "images/p14-baan-rai-thammachot-2.jpg", "images/p14-baan-rai-thammachot-3.jpg", "images/p15-pranporpiang-farm.jpg", "images/p15-pranporpiang-farm-2.jpg", "images/p15-pranporpiang-farm-3.jpg"].map(path => new URL(path, self.registration.scope).href);
const SHELL = [INDEX, MANIFEST, V40_JS, V40_CSS, CLOUD_CONFIG, ...PHOTOS];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key !== CACHE && (key.startsWith('agro-escape-') || key.startsWith('sprout-map-photo-')) && key.endsWith(self.registration.scope)) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const navigation = request.mode === 'navigate';
  if (!navigation && !SHELL.includes(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = navigation ? INDEX : request.url;
    try {
      const response = await fetch(request, {cache:'no-cache'});
      if (response.ok && (SHELL.includes(request.url) || (navigation && [self.registration.scope, INDEX].includes(new URL(request.url).origin + new URL(request.url).pathname)))) {
        try { await cache.put(key, response.clone()); } catch (error) { console.warn('Cache write unavailable',error); }
      }
      return response;
    } catch (error) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
