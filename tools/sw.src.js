/* Baby Pickle offline worker. Saves the app on the device, so it opens with no internet.
   The games save first (small). The recorded voice is bigger, so it saves quietly afterwards, one game at a time.
   It only ever fetches this app's own files. A new version takes over once all its files are saved, and shows on the next page opened. */
var CACHE = "baby-pickle-__V__", FILES = __FILES__;
var VOICE = "baby-pickle-voice-__VV__", TALK = __TALK__;
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { if (k.indexOf("baby-pickle-") === 0 && k !== CACHE && k !== VOICE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function saveVoice() {
  return caches.open(VOICE).then(function (c) {
    return TALK.reduce(function (p, f) {
      return p.then(function () { return c.match(f); }).then(function (hit) { return hit || c.add(new Request(f, { cache: "reload" })); });
    }, Promise.resolve());
  }).catch(function () {}); // the connection dropped: the next visit picks up where this one stopped
}
self.addEventListener("message", function (e) { if (e.data === "save-voice") e.waitUntil(saveVoice()); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (/\/$/.test(u.pathname)) u.pathname += "index.html";
  var talk = /\/voice\.js$/.test(u.pathname);
  e.respondWith(caches.open(talk ? VOICE : CACHE).then(function (c) {
    return c.match(u.origin + u.pathname).then(function (hit) {
      return hit || fetch(e.request).then(function (r) { if (talk && r.ok) c.put(u.origin + u.pathname, r.clone()); return r; });
    });
  }));
});
