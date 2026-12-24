/* Baby Pickle offline worker. Saves every game on the device, so the app opens with no internet.
   It only ever fetches this app's own files. A new version takes over the next time the app is opened. */
var CACHE = "baby-pickle-__V__", FILES = __FILES__;
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); })); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { if (k.indexOf("baby-pickle-") === 0 && k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (/\/$/.test(u.pathname)) u.pathname += "index.html";
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(u.origin + u.pathname); }).then(function (hit) { return hit || fetch(e.request); }));
});
