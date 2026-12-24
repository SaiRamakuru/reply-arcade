/* Baby Pickle offline worker. Saves the app on the device, so it opens with no internet, and shows a new version the first time it can.
   - A page is asked for on the internet first. The saved one steps in after a short wait, or with no internet.
   - A page and its code always come from one version. A newer page is only shown once all its files are here and the site says the same version.
   - The recorded voice is big, so it saves quietly afterwards, one game at a time, and only what changed.
   It only ever fetches this app's own files, and never touches stars or children: those are kept elsewhere. */
var V = "e9aaa464f0", APP = "baby-pickle-app-" + V, NEXT = "baby-pickle-next-", FILES = ["index.html", "privacy.html", "games/index.html", "stars/index.html", "manifest.webmanifest", "app/baby.css", "app/count.js", "app/family.js", "app/fonts/atkinson-hyperlegible-400-latin.woff2", "app/fonts/atkinson-hyperlegible-700-latin.woff2", "app/fonts/jetbrains-mono-latin.woff2", "app/fonts/press-start-2p-400-latin.woff2", "app/gate.js", "app/hills.svg", "app/journey.js", "app/kit.js", "app/look.css", "app/pages.js", "app/path.js", "app/pics.js", "app/play.js", "app/quiz.js", "app/setup.js", "app/trace.js", "app/trail.js", "games/below-zero/game.js", "games/below-zero/index.html", "games/big-letter-trail/game.js", "games/big-letter-trail/index.html", "games/block-tower/game.js", "games/block-tower/index.html", "games/body-relay/game.js", "games/body-relay/index.html", "games/box-builder/game.js", "games/box-builder/index.html", "games/brainy-brine-dill/game.js", "games/brainy-brine-dill/index.html", "games/brainy-brine/game.js", "games/brainy-brine/index.html", "games/bridge-the-brine/game.js", "games/bridge-the-brine/index.html", "games/brine-bubbles/game.js", "games/brine-bubbles/index.html", "games/brine-flow/game.js", "games/brine-flow/index.html", "games/chance-jars/game.js", "games/chance-jars/index.html", "games/circuit-pickle/game.js", "games/circuit-pickle/index.html", "games/coin-counter/game.js", "games/coin-counter/index.html", "games/crack-the-jar/game.js", "games/crack-the-jar/index.html", "games/cursive-vines/game.js", "games/cursive-vines/index.html", "games/day-and-night-pickle/game.js", "games/day-and-night-pickle/index.html", "games/debug-the-dill/game.js", "games/debug-the-dill/index.html", "games/decimal-drop/game.js", "games/decimal-drop/index.html", "games/dill-dentist/game.js", "games/dill-dentist/index.html", "games/dress-the-dill/game.js", "games/dress-the-dill/index.html", "games/element-speller/game.js", "games/element-speller/index.html", "games/first-next-last/game.js", "games/first-next-last/index.html", "games/float-boat-builder/game.js", "games/float-boat-builder/index.html", "games/float-or-sink/game.js", "games/float-or-sink/index.html", "games/fossil-dig/game.js", "games/fossil-dig/index.html", "games/gherkin-garden/game.js", "games/gherkin-garden/index.html", "games/gherkin-grand-ramp/game.js", "games/gherkin-grand-ramp/index.html", "games/gherkin-hop/game.js", "games/gherkin-hop/index.html", "games/gherkin-magnet-pier/game.js", "games/gherkin-magnet-pier/index.html", "games/if-then-factory/game.js", "games/if-then-factory/index.html", "games/jars-of-ten/game.js", "games/jars-of-ten/index.html", "games/laser-jar/game.js", "games/laser-jar/index.html", "games/letter-twins/game.js", "games/letter-twins/index.html", "games/little-letter-trail/game.js", "games/little-letter-trail/index.html", "games/loop-de-dill/game.js", "games/loop-de-dill/index.html", "games/loud-or-soft-pickle/game.js", "games/loud-or-soft-pickle/index.html", "games/melt-or-freeze/game.js", "games/melt-or-freeze/index.html", "games/mirror-pickle/game.js", "games/mirror-pickle/index.html", "games/moon-phases/game.js", "games/moon-phases/index.html", "games/mystery-jar/game.js", "games/mystery-jar/index.html", "games/number-trail/game.js", "games/number-trail/index.html", "games/osmosis-pickle/game.js", "games/osmosis-pickle/index.html", "games/pickle-bus/game.js", "games/pickle-bus/index.html", "games/pickle-chimes/game.js", "games/pickle-chimes/index.html", "games/pickle-clock/game.js", "games/pickle-clock/index.html", "games/pickle-food-chain/game.js", "games/pickle-food-chain/index.html", "games/pickle-jar-count/game.js", "games/pickle-jar-count/index.html", "games/pickle-lever/game.js", "games/pickle-lever/index.html", "games/pickle-measure/game.js", "games/pickle-measure/index.html", "games/pickle-molecules/game.js", "games/pickle-molecules/index.html", "games/pickle-orbit/game.js", "games/pickle-orbit/index.html", "games/pickle-paint-lab/game.js", "games/pickle-paint-lab/index.html", "games/pickle-patch/game.js", "games/pickle-patch/index.html", "games/pickle-pattern-train/game.js", "games/pickle-pattern-train/index.html", "games/pickle-pizza/game.js", "games/pickle-pizza/index.html", "games/pickle-ripple-tank/game.js", "games/pickle-ripple-tank/index.html", "games/pickle-shadows/game.js", "games/pickle-shadows/index.html", "games/pickle-shape-builder/game.js", "games/pickle-shape-builder/index.html", "games/pickle-sort/game.js", "games/pickle-sort/index.html", "games/pixel-pickle/game.js", "games/pixel-pickle/index.html", "games/push-the-pickle-cart/game.js", "games/push-the-pickle-cart/index.html", "games/ratio-kitchen/game.js", "games/ratio-kitchen/index.html", "games/rhyme-raft/game.js", "games/rhyme-raft/index.html", "games/robot-pickle-path/game.js", "games/robot-pickle-path/index.html", "games/secret-brine/game.js", "games/secret-brine/index.html", "games/seed-to-pickle/game.js", "games/seed-to-pickle/index.html", "games/spell-the-specimen/game.js", "games/spell-the-specimen/index.html", "games/stack-a-pickle/game.js", "games/stack-a-pickle/index.html", "games/states-of-brine/game.js", "games/states-of-brine/index.html", "games/trace-the-brine/game.js", "games/trace-the-brine/index.html", "games/word-parts-lab/game.js", "games/word-parts-lab/index.html", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon.svg", "icons/maskable-512.png"];
var VOICE = "baby-pickle-talk", TALK = {"app/voice.js": "0d9216f251", "games/below-zero/voice.js": "b1de15dd72", "games/big-letter-trail/voice.js": "a198980c4a", "games/block-tower/voice.js": "8542377e33", "games/body-relay/voice.js": "ee6a86607f", "games/box-builder/voice.js": "334d9c4097", "games/brainy-brine-dill/voice.js": "011b47f243", "games/brainy-brine/voice.js": "c12da531ae", "games/bridge-the-brine/voice.js": "45306d52e6", "games/brine-bubbles/voice.js": "777f32bf9b", "games/brine-flow/voice.js": "a455783a3a", "games/chance-jars/voice.js": "31a79be183", "games/circuit-pickle/voice.js": "7b36cd3c24", "games/coin-counter/voice.js": "3401da8fba", "games/crack-the-jar/voice.js": "6a1fcdbb2a", "games/cursive-vines/voice.js": "adcd906c52", "games/day-and-night-pickle/voice.js": "92e57199fb", "games/debug-the-dill/voice.js": "a298b73a29", "games/decimal-drop/voice.js": "9741a00cfd", "games/dill-dentist/voice.js": "29d6b86c66", "games/dress-the-dill/voice.js": "858fda1ec2", "games/element-speller/voice.js": "f789335879", "games/first-next-last/voice.js": "b3714bd8a8", "games/float-boat-builder/voice.js": "4cc86faa20", "games/float-or-sink/voice.js": "940dca7143", "games/fossil-dig/voice.js": "4ee4f79e06", "games/gherkin-garden/voice.js": "771a52341f", "games/gherkin-grand-ramp/voice.js": "aa91684d9a", "games/gherkin-hop/voice.js": "58ba585215", "games/gherkin-magnet-pier/voice.js": "cb705c69ef", "games/if-then-factory/voice.js": "77694b81c2", "games/jars-of-ten/voice.js": "2462ecb383", "games/laser-jar/voice.js": "353e7ebfb0", "games/letter-twins/voice.js": "e6c06b7846", "games/little-letter-trail/voice.js": "0bde7caf73", "games/loop-de-dill/voice.js": "c830804032", "games/loud-or-soft-pickle/voice.js": "ca063cb6b0", "games/melt-or-freeze/voice.js": "b8ba7e5277", "games/mirror-pickle/voice.js": "2f67678ee8", "games/moon-phases/voice.js": "5a2b9c2569", "games/mystery-jar/voice.js": "1f75e08ed9", "games/number-trail/voice.js": "3890e5dcb7", "games/osmosis-pickle/voice.js": "981a1ed410", "games/pickle-bus/voice.js": "0619c1a481", "games/pickle-chimes/voice.js": "244b190539", "games/pickle-clock/voice.js": "7dfcb8a2c3", "games/pickle-food-chain/voice.js": "fbae479b42", "games/pickle-jar-count/voice.js": "042cf74a11", "games/pickle-lever/voice.js": "cebd54b077", "games/pickle-measure/voice.js": "40d5679d26", "games/pickle-molecules/voice.js": "9e71461e23", "games/pickle-orbit/voice.js": "b410fe820d", "games/pickle-paint-lab/voice.js": "37a34fbfd2", "games/pickle-patch/voice.js": "527e3a3522", "games/pickle-pattern-train/voice.js": "04fd717de8", "games/pickle-pizza/voice.js": "835cd3ef15", "games/pickle-ripple-tank/voice.js": "0d0e13f90b", "games/pickle-shadows/voice.js": "b7ac9b004b", "games/pickle-shape-builder/voice.js": "1e78d0405d", "games/pickle-sort/voice.js": "06036a0a50", "games/pixel-pickle/voice.js": "00c7d53db7", "games/push-the-pickle-cart/voice.js": "3472bb76e2", "games/ratio-kitchen/voice.js": "cacbca58e7", "games/rhyme-raft/voice.js": "b30d7614fd", "games/robot-pickle-path/voice.js": "3976c8120d", "games/secret-brine/voice.js": "fcd22adaa8", "games/seed-to-pickle/voice.js": "00d2149057", "games/spell-the-specimen/voice.js": "49ab5ed2c2", "games/stack-a-pickle/voice.js": "804ec99ee7", "games/states-of-brine/voice.js": "cd767d8c97", "games/trace-the-brine/voice.js": "99beed62b5", "games/word-parts-lab/voice.js": "50d13c2575"}; // each voice file with its fingerprint
var WAIT = 3500, AGAIN = 700, slowAt = 0, born = Date.now(), HOME = new URL("./", location.href).href;

function get(u) { return fetch(new Request(u, { cache: "reload" })).then(function (r) { if (!r.ok) throw new Error("no " + u); return r; }); }
function from(name, u) { return caches.match(u, { cacheName: name }).catch(function () {}); } // looks without making an empty one
function same(v) { return get(HOME + "version.txt?t=" + Date.now()).then(function (r) { return r.text(); }).then(function (t) { if (t.trim() !== v) throw new Error("the site just changed"); }); }

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(APP).then(function (c) {
    return Promise.all(FILES.map(function (f) { return get(HOME + f).then(function (r) { return c.put(HOME + f, r); }); }));
  }).then(function () { return same(V); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  var old;
  e.waitUntil(caches.keys().then(function (ks) {
    old = ks.some(function (k) { return /^baby-pickle-[0-9a-f]{10}$/.test(k); }) && !ks.some(function (k) { return k !== APP && k.indexOf("baby-pickle-app-") === 0; }); // the first workers answered with the saved page even when a newer one was out
    var past = ks.filter(function (k) { return k !== APP && /^baby-pickle-(app-)?[0-9a-f]{10}$/.test(k); }); past.pop(); // the last version stays for a game that is still open
    return Promise.all(ks.filter(function (k) { return k.indexOf(NEXT) === 0 || past.indexOf(k) >= 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }).then(function () { return self.clients.matchAll({ type: "window" }); }).then(function (l) {
    return Promise.all(l.map(function (c) {
      if (old && Date.now() - born < 8000 && !/\/games\/[^/]+\//.test(c.url)) return c.navigate(c.url).catch(function () {}); // just opened, and not a game
      c.postMessage({ version: V });
    }));
  }));
});

function print(r) { return r.arrayBuffer().then(function (b) { return crypto.subtle.digest("SHA-256", b); }).then(function (d) { return Array.from(new Uint8Array(d).slice(0, 5)).map(function (x) { return (x + 256).toString(16).slice(1); }).join(""); }); }
function saveVoice() {
  var was; // recordings from an older version that are still the same move over instead of loading again
  return caches.keys().then(function (ks) { was = ks.filter(function (k) { return k.indexOf("baby-pickle-voice-") === 0; }); return caches.open(VOICE); }).then(function (c) {
    return Object.keys(TALK).reduce(function (p, f) {
      var u = HOME + f + "?v=" + TALK[f];
      return p.then(function () { return c.match(u); }).then(function (hit) {
        if (hit) return;
        return was.reduce(function (q, k) {
          return q.then(function (ok) { return ok || caches.open(k).then(function (o) { return o.match(HOME + f).then(function (r) { return r && print(r.clone()).then(function (h) { return h === TALK[f] && c.put(u, r).then(function () { return true; }); }); }); }); });
        }, Promise.resolve(false)).then(function (ok) { return ok || get(u).then(function (r) { return c.put(u, r); }); });
      });
    }, Promise.resolve()).then(function () { return c.keys(); }).then(function (l) {
      return Promise.all(l.filter(function (r) { var u = new URL(r.url); return TALK[u.href.slice(HOME.length).split("?")[0]] !== u.searchParams.get("v"); }).map(function (r) { return c.delete(r); }));
    }).then(function () { return Promise.all(was.map(function (k) { return caches.delete(k); })); });
  }).catch(function () {}); // the connection dropped: the next visit picks up where this one stopped
}
self.addEventListener("message", function (e) { if (e.data === "save-voice") e.waitUntil(saveVoice()); });

/* a page of another version: fetch every file it names first, then make sure the site still says that version */
function ready(page, v, base) {
  var urls = [], re = /(?:src|href)="([^"]+\?v=[0-9a-f]{10})"/g, m;
  while ((m = re.exec(page))) if (!/voice\.js/.test(m[1])) urls.push(new URL(m[1], base).href);
  return caches.open(NEXT + v).then(function (c) {
    return Promise.all(urls.map(function (u) { return c.match(u).then(function (hit) { return hit || get(u).then(function (r) { return c.put(u, r); }); }); })).then(function () { return same(v); })
      .catch(function (x) { return caches.delete(NEXT + v).then(function () { throw x; }); });
  });
}
function page(e, url, path) {
  var saved = caches.open(APP).then(function (c) { return c.match(path); });
  var fresh = fetch(new Request(url, { cache: "no-cache" })).then(function (r) {
    if (r.redirected) return Response.redirect(r.url);
    if (!r.ok) { if (r.status === 404) return r; throw new Error("the site answered " + r.status); }
    return r.text().then(function (t) {
      var m = /\?v=([0-9a-f]{10})"/.exec(t), give = function () { return new Response(t, { headers: { "Content-Type": "text/html; charset=utf-8" } }); };
      return !m || m[1] === V ? give() : ready(t, m[1], url).then(give);
    });
  });
  e.waitUntil(fresh.catch(function () {})); // too slow for now: it goes on loading, for the next page
  return saved.then(function (hit) {
    if (!hit) return fresh;
    return new Promise(function (ok) {
      var t = setTimeout(function () { slowAt = Date.now(); ok(hit); }, Date.now() - slowAt < 60000 ? AGAIN : WAIT);
      fresh.then(function (r) { clearTimeout(t); ok(r); }, function () { clearTimeout(t); ok(hit); });
    });
  });
}
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  var path = u.origin + u.pathname + (/\/$/.test(u.pathname) ? "index.html" : ""), v = u.searchParams.get("v");
  if (/\.html$/.test(path) && (e.request.mode === "navigate" || !e.request.mode)) return e.respondWith(page(e, u.origin + u.pathname + u.search, path));
  if (/\/voice\.js$/.test(path)) return e.respondWith(caches.open(VOICE).then(function (c) {
    return c.match(path + "?v=" + v).then(function (hit) { return hit || caches.match(path); }).then(function (hit) {
      return hit || fetch(e.request).then(function (r) { if (r.ok && TALK[path.slice(HOME.length)] === v) c.put(path + "?v=" + v, r.clone()); return r; });
    });
  }));
  e.respondWith((v && v !== V ? from(NEXT + v, u.href).then(function (hit) { return hit || from("baby-pickle-app-" + v, path); }).then(function (hit) { return hit || from("baby-pickle-" + v, path); }) : from(APP, path))
    .then(function (hit) { return hit || fetch(e.request); }));
});
