/* Pickle Arcade service worker. Jobs: show a "new drop" alert and open the arcade when it's tapped, and
   make the site installable as a phone app. Pages always load fresh from the network; the only thing kept
   on the phone is a tiny "you're offline" page shown when there's no signal. Pushes arrive with no payload; the worker works out
   which drop just landed from the clock (same timing as drops.js: 11:30 AM and 8:30 PM US Eastern). */
/* Two drops a day. Up to drop #15 (Nov 28) they landed at midnight and noon US Central.
   From #16 on they land at 11:30 AM and 8:30 PM US Eastern, daylight saving included.
   A day's first drop is the odd one, so the day pairs and the archive numbers never move. */
var CUT = 16, DAY0 = Date.UTC(2026, 10, 21), FMT = {};
function zoneWall(tz, t) {           // that zone's wall clock at instant t, written as a UTC timestamp
  var f = FMT[tz] || (FMT[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
  var p = {}; f.formatToParts(new Date(t)).forEach(function (x) { p[x.type] = x.value; });
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
}
function wallToUtc(tz, w, fb) { try { var t = w - (zoneWall(tz, w) - w); return w - (zoneWall(tz, t) - t); } catch (e) { return w - fb * 36e5; } }
function dropAt(n) {                 // when drop n lands
  var day = DAY0 + Math.floor((n - 1) / 2) * 864e5, first = n % 2 === 1;
  return n < CUT ? wallToUtc("America/Chicago", day + (first ? 0 : 12) * 36e5, -6)
    : wallToUtc("America/New_York", day + (first ? 11.5 : 20.5) * 36e5, -5);
}
function dropNow() { var now = Date.now(), n = 2 * Math.floor((now - DAY0) / 864e5) + 4; while (n > 1 && dropAt(n) > now) n--; return Math.max(1, n); }
function msToNext() { return dropAt(dropNow() + 1) - Date.now(); }
function slot(n) { return n < CUT ? (n % 2 ? "Midnight" : "Noon") : (n % 2 ? "11:30 AM" : "8:30 PM"); }
function slotAt(n) { return n < CUT ? (n % 2 ? "midnight Central" : "noon Central") : (n % 2 ? "11:30 AM Eastern" : "8:30 PM Eastern"); }

var SHELL = "pa-shell-v1", OFFLINE = "/offline.html";
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then(function (c) { return c.addAll([OFFLINE, "/icons/icon-192.png"]); }).catch(function () {}));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(Promise.all([
    caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("pa-shell-") === 0 && k !== SHELL; }).map(function (k) { return caches.delete(k); })); }),
    self.registration.navigationPreload ? self.registration.navigationPreload.enable().catch(function () {}) : null
  ]).then(function () { return self.clients.claim(); }));
});

// Page loads go straight to the network (navigation preload keeps that as fast as with no worker).
// Only when the phone has no signal do we show the offline page. Everything else is left to the browser.
self.addEventListener("fetch", function (e) {
  if (e.request.mode !== "navigate") return;
  e.respondWith(Promise.resolve(e.preloadResponse).catch(function () {}).then(function (pre) { return pre || fetch(e.request); })
    .catch(function () { return caches.match(OFFLINE).then(function (r) { return r || Response.error(); }); }));
});

self.addEventListener("push", function (e) {
  var n = dropNow(), d = {};
  if (dropAt(n + 1) - Date.now() < 3e5) n++; // a ping can beat the clock by a little
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  var title = d.title || "🥒 New drop is live";
  var body = d.body || (slot(n) + " drop #" + n + " just landed in every game. Get into a pickle in two minutes.");
  e.waitUntil(self.registration.showNotification(title, {
    body: body,
    icon: "/icons/icon-192.png",
    badge: "/icons/badge-96.png",
    tag: "pa-drop",
    renotify: true,
    data: { url: d.url || "/?utm_source=push" }
  }));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(self.location.origin) === 0 && "focus" in c) return c.focus().then(function (w) { return w && w.navigate ? w.navigate(url).catch(function () {}) : w; });
    }
    return self.clients.openWindow(url);
  }));
});
