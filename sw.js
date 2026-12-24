/* Baby Pickle offline worker. Saves every game on the device, so the app opens with no internet.
   It only ever fetches this app's own files. A new version takes over the next time the app is opened. */
var CACHE = "baby-pickle-45ff6b208b", FILES = ["index.html", "privacy.html", "manifest.webmanifest", "app/baby.css", "app/gate.js", "app/home.css", "app/home.js", "app/kit.js", "app/play.js", "games/bridge-the-brine/game.js", "games/bridge-the-brine/index.html", "games/brine-bubbles/game.js", "games/brine-bubbles/index.html", "games/brine-flow/game.js", "games/brine-flow/index.html", "games/circuit-pickle/game.js", "games/circuit-pickle/index.html", "games/crack-the-jar/game.js", "games/crack-the-jar/index.html", "games/dill-dentist/game.js", "games/dill-dentist/index.html", "games/dress-the-dill/game.js", "games/dress-the-dill/index.html", "games/float-or-sink/game.js", "games/float-or-sink/index.html", "games/gherkin-garden/game.js", "games/gherkin-garden/index.html", "games/gherkin-grand-ramp/game.js", "games/gherkin-grand-ramp/index.html", "games/gherkin-hop/game.js", "games/gherkin-hop/index.html", "games/gherkin-magnet-pier/game.js", "games/gherkin-magnet-pier/index.html", "games/laser-jar/game.js", "games/laser-jar/index.html", "games/loop-de-dill/game.js", "games/loop-de-dill/index.html", "games/mystery-jar/game.js", "games/mystery-jar/index.html", "games/pickle-bus/game.js", "games/pickle-bus/index.html", "games/pickle-chimes/game.js", "games/pickle-chimes/index.html", "games/pickle-jar-count/game.js", "games/pickle-jar-count/index.html", "games/pickle-molecules/game.js", "games/pickle-molecules/index.html", "games/pickle-orbit/game.js", "games/pickle-orbit/index.html", "games/pickle-paint-lab/game.js", "games/pickle-paint-lab/index.html", "games/pickle-patch/game.js", "games/pickle-patch/index.html", "games/pickle-pattern-train/game.js", "games/pickle-pattern-train/index.html", "games/pickle-pizza/game.js", "games/pickle-pizza/index.html", "games/pickle-ripple-tank/game.js", "games/pickle-ripple-tank/index.html", "games/pickle-shape-builder/game.js", "games/pickle-shape-builder/index.html", "games/robot-pickle-path/game.js", "games/robot-pickle-path/index.html", "games/stack-a-pickle/game.js", "games/stack-a-pickle/index.html", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon.svg", "icons/maskable-512.png"];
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
