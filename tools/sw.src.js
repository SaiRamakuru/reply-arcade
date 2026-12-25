/* Baby Pickle offline worker. Saves the app on the device, so it opens with no internet, and shows a new version the first time it can.
   - A page is asked for on the internet first. The saved one steps in after a short wait, or with no internet.
   - A page and its code always come from one version. A newer page is only shown once all its files are here and the site says the same version.
   - The recorded voice is big, so it saves quietly afterwards, one game at a time, only for the ages that play here, and only what changed.
     A game of another age saves its voice when it is opened.
   It only ever fetches this app's own files, and never touches stars or children: those are kept elsewhere. */
var V = "__V__", APP = "baby-pickle-app-" + V, NEXT = "baby-pickle-next-", FILES = __FILES__;
var VOICE = "baby-pickle-talk", TALK = __TALK__; // each voice file with its fingerprint
var AGE = __AGE__; // which age each game is for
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
function saveVoice(ages) { // ages: the ages to save ahead. None: every game
  var was; // recordings from an older version that are still the same move over instead of loading again
  return caches.keys().then(function (ks) { was = ks.filter(function (k) { return k.indexOf("baby-pickle-voice-") === 0; }); return caches.open(VOICE); }).then(function (c) {
    var mine = function (f) { var g = /^games\/([^/]+)\//.exec(f); return !ages || !g || ages.indexOf(AGE[g[1]]) >= 0; };
    return Object.keys(TALK).filter(mine).reduce(function (p, f) {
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
self.addEventListener("message", function (e) { if (e.data === "save-voice") e.waitUntil(saveVoice()); else if (e.data && Array.isArray(e.data.voice)) e.waitUntil(saveVoice(e.data.voice)); });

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
