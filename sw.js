// Network-first: selalu ambil versi terbaru, cache hanya dipakai saat offline.
// vendor/ (25 MB, model kamera) dan permintaan lintas origin (backend) tidak disentuh.
var C = 'sigap-shell-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n !== C; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/vendor/') === 0) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok && res.status === 200) { var c = res.clone(); caches.open(C).then(function (x) { return x.put(r, c); }).catch(function () { }); }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match('index.html', { ignoreSearch: true }); });
  }));
});
