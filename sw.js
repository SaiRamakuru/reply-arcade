/* Pickle Arcade service worker. Only job: show a "new drop" alert and open the arcade when it's tapped.
   No offline cache, so pages always load fresh. Pushes arrive with no payload; the worker works out
   which drop just landed from the clock (same timing as drops.js: midnight and noon US Central). */
var LAUNCH = Date.UTC(2026, 10, 21), HALF = 432e5;
function centralNow() {
  var d = new Date();
  try {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  } catch (e) { return d.getTime() - 6 * 36e5; }
}
function dropNow() { return Math.max(1, Math.floor((centralNow() - LAUNCH) / HALF) + 1); }

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("push", function (e) {
  var n = dropNow(), d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  var title = d.title || "🥒 New drop is live";
  var body = d.body || ((n % 2 === 0 ? "Noon" : "Midnight") + " drop #" + n + " just landed in every game. Get into a pickle in two minutes.");
  e.waitUntil(self.registration.showNotification(title, {
    body: body,
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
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
