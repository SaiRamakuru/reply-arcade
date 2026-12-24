/* Baby Pickle offline worker. Saves the app on the device, so it opens with no internet.
   The games save first (small). The recorded voice is bigger, so it saves quietly afterwards, one game at a time.
   It only ever fetches this app's own files. A new version takes over once all its files are saved, and shows on the next page opened. */
var CACHE = "baby-pickle-a5040aa7a8", FILES = ["index.html", "privacy.html", "games/index.html", "stars/index.html", "manifest.webmanifest", "app/baby.css", "app/count.js", "app/family.js", "app/fonts/atkinson-hyperlegible-400-latin.woff2", "app/fonts/atkinson-hyperlegible-700-latin.woff2", "app/fonts/jetbrains-mono-latin.woff2", "app/fonts/press-start-2p-400-latin.woff2", "app/gate.js", "app/hills.svg", "app/journey.js", "app/kit.js", "app/look.css", "app/pages.js", "app/path.js", "app/play.js", "app/setup.js", "games/bridge-the-brine/game.js", "games/bridge-the-brine/index.html", "games/brine-bubbles/game.js", "games/brine-bubbles/index.html", "games/brine-flow/game.js", "games/brine-flow/index.html", "games/circuit-pickle/game.js", "games/circuit-pickle/index.html", "games/crack-the-jar/game.js", "games/crack-the-jar/index.html", "games/dill-dentist/game.js", "games/dill-dentist/index.html", "games/dress-the-dill/game.js", "games/dress-the-dill/index.html", "games/float-or-sink/game.js", "games/float-or-sink/index.html", "games/gherkin-garden/game.js", "games/gherkin-garden/index.html", "games/gherkin-grand-ramp/game.js", "games/gherkin-grand-ramp/index.html", "games/gherkin-hop/game.js", "games/gherkin-hop/index.html", "games/gherkin-magnet-pier/game.js", "games/gherkin-magnet-pier/index.html", "games/laser-jar/game.js", "games/laser-jar/index.html", "games/loop-de-dill/game.js", "games/loop-de-dill/index.html", "games/mystery-jar/game.js", "games/mystery-jar/index.html", "games/pickle-bus/game.js", "games/pickle-bus/index.html", "games/pickle-chimes/game.js", "games/pickle-chimes/index.html", "games/pickle-jar-count/game.js", "games/pickle-jar-count/index.html", "games/pickle-molecules/game.js", "games/pickle-molecules/index.html", "games/pickle-orbit/game.js", "games/pickle-orbit/index.html", "games/pickle-paint-lab/game.js", "games/pickle-paint-lab/index.html", "games/pickle-patch/game.js", "games/pickle-patch/index.html", "games/pickle-pattern-train/game.js", "games/pickle-pattern-train/index.html", "games/pickle-pizza/game.js", "games/pickle-pizza/index.html", "games/pickle-ripple-tank/game.js", "games/pickle-ripple-tank/index.html", "games/pickle-shape-builder/game.js", "games/pickle-shape-builder/index.html", "games/robot-pickle-path/game.js", "games/robot-pickle-path/index.html", "games/stack-a-pickle/game.js", "games/stack-a-pickle/index.html", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon.svg", "icons/maskable-512.png"];
var VOICE = "baby-pickle-voice-947572af53", TALK = ["app/voice.js", "games/bridge-the-brine/voice.js", "games/brine-bubbles/voice.js", "games/brine-flow/voice.js", "games/circuit-pickle/voice.js", "games/crack-the-jar/voice.js", "games/dill-dentist/voice.js", "games/dress-the-dill/voice.js", "games/float-or-sink/voice.js", "games/gherkin-garden/voice.js", "games/gherkin-grand-ramp/voice.js", "games/gherkin-hop/voice.js", "games/gherkin-magnet-pier/voice.js", "games/laser-jar/voice.js", "games/loop-de-dill/voice.js", "games/mystery-jar/voice.js", "games/pickle-bus/voice.js", "games/pickle-chimes/voice.js", "games/pickle-jar-count/voice.js", "games/pickle-molecules/voice.js", "games/pickle-orbit/voice.js", "games/pickle-paint-lab/voice.js", "games/pickle-patch/voice.js", "games/pickle-pattern-train/voice.js", "games/pickle-pizza/voice.js", "games/pickle-ripple-tank/voice.js", "games/pickle-shape-builder/voice.js", "games/robot-pickle-path/voice.js", "games/stack-a-pickle/voice.js"];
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
