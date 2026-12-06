/* Pickle Arcade: "add to your home screen" (installable app).
   Home page only, one quiet line under the pickle bell (#pa-install). It never pops up on its own.
   Android: the line shows straight away. A tap opens the phone's own install sheet when the browser offers one
   (Chrome's beforeinstallprompt), and otherwise shows the two menu steps (Chrome holds that event back on some visits).
   iPhone/iPad: one tap shows the Share › Add to Home Screen steps (iOS has no install button for sites).
   Hidden when already opened from the home screen, after install, on desktop, and for 30 days after "Not now".
   Also registers the service worker on load so the site counts as an app and the offline page is ready.
   Load on the home page: <script src="install.js" defer> plus the tiny beforeinstallprompt catcher in <head>. */
(function () {
  "use strict";
  if (window.__paInstall) return;
  window.__paInstall = 1;

  var HIDE = "pa-install:hide", DAYS = 30;
  var ua = navigator.userAgent || "";
  var iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var standalone = navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  var phone = iOS || (window.matchMedia && matchMedia("(pointer: coarse)").matches);
  var inApp = /FBAN|FBAV|Instagram|Line\/|Snapchat|musical_ly|TikTok|BytedanceWebview|GSA\//.test(ua);
  var bip = window.__paBip || null, shown = false;

  function count(path) { try { window.goatcounter && window.goatcounter.count({ path: path, title: path, event: true }); } catch (e) {} }

  // Service worker: register once the page has loaded, so it never slows the first paint.
  if ("serviceWorker" in navigator) {
    var reg = function () { navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {}); };
    if (document.readyState === "complete") reg(); else addEventListener("load", reg);
  }

  if (standalone) {
    var d = new Date(), k = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(), last = "";
    try { last = localStorage.getItem("pa-install:open") || ""; if (last !== k) localStorage.setItem("pa-install:open", k); } catch (e) {}
    if (last !== k) count(iOS ? "pwa-open-ios" : "pwa-open-app");
    return;
  }
  if (!phone) return;
  try { if (+localStorage.getItem(HIDE) > Date.now()) return; } catch (e) {}

  var css = document.createElement("style");
  css.textContent =
    ".pa-inst{margin:2px 0 6px;font-size:13px;line-height:1.4;color:var(--muted,#C9BCE6);display:flex;align-items:baseline;gap:6px 12px;flex-wrap:wrap}" +
    ".pa-inst button{appearance:none;background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;cursor:pointer}" +
    ".pa-inst .go{text-decoration:underline dotted;text-underline-offset:3px}" +
    ".pa-inst .go:hover,.pa-inst .go:focus-visible{color:var(--lime,#A3E635)}" +
    ".pa-inst .no{font-size:12px;opacity:.75}.pa-inst .no:hover,.pa-inst .no:focus-visible{opacity:1}" +
    ".pa-isheet-bg{position:fixed;inset:0;z-index:80;background:rgba(11,4,20,.6)}" +
    ".pa-isheet{position:fixed;left:50%;bottom:0;z-index:81;width:min(520px,100%);transform:translateX(-50%);box-sizing:border-box;background:var(--panel,#2C1650);color:var(--ink,#F6F1FF);" +
    "border:3px solid var(--gold,#FFC83D);border-bottom:0;border-radius:14px 14px 0 0;padding:18px 18px max(18px,env(safe-area-inset-bottom,0px));font-family:var(--f-body,system-ui);font-size:15px;line-height:1.5}" +
    ".pa-isheet h3{margin:0 0 8px;font-family:var(--f-display,system-ui);font-size:19px;color:var(--lime,#A3E635)}" +
    ".pa-isheet p{margin:0 0 8px}.pa-isheet ol{margin:0 0 12px;padding-left:22px}.pa-isheet li{margin:2px 0}.pa-isheet b{color:var(--gold,#FFC83D)}" +
    ".pa-isheet .sh{display:inline-block;width:15px;height:17px;vertical-align:-3px;margin:0 2px}" +
    ".pa-isheet button{appearance:none;font:inherit;font-weight:700;border:2px solid var(--line,#7E62AE);background:var(--panel-2,#22103F);color:inherit;border-radius:8px;padding:8px 16px;cursor:pointer}";
  document.head.appendChild(css);

  var SHARE = '<svg class="sh" viewBox="0 0 15 17" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M5 6H2.5v10h10V6H10M7.5 1v10M4.5 4l3-3 3 3"/></svg>';

  function line() {
    var spot = document.getElementById("pa-install");
    if (!spot || shown) return;
    shown = true;
    var p = document.createElement("p");
    p.className = "pa-inst";
    var go = document.createElement("button");
    go.type = "button"; go.className = "go";
    go.textContent = iOS ? "📲 Play it like an app: add to Home Screen" : "📲 Install Pickle Arcade on your phone";
    go.addEventListener("click", iOS ? iosSheet : install);
    if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (a) { if (a && a.length) { hide(); count("pwa-already-installed"); } }).catch(function () {});
    var no = document.createElement("button");
    no.type = "button"; no.className = "no"; no.textContent = "Not now";
    no.addEventListener("click", function () {
      try { localStorage.setItem(HIDE, String(Date.now() + DAYS * 864e5)); } catch (e) {}
      hide(); count("pwa-not-now");
    });
    p.appendChild(go); p.appendChild(no);
    spot.appendChild(p);
    count(iOS ? "pwa-line-ios" : "pwa-line-android");
  }
  function hide() { var s = document.getElementById("pa-install"); if (s) s.innerHTML = ""; }

  function install() {
    if (!bip) return androidSheet();
    var e = bip; bip = null;
    e.prompt();
    Promise.resolve(e.userChoice).then(function (c) {
      count("pwa-install-" + ((c && c.outcome) || "x"));
      hide();   // accepted: it's installing; dismissed: the phone won't offer again until a reload, so don't leave a dead link
    }).catch(function () {});
  }

  function androidSheet() {
    var bg = document.createElement("div"), t = document.createElement("div");
    bg.className = "pa-isheet-bg";
    t.className = "pa-isheet"; t.setAttribute("role", "dialog"); t.setAttribute("aria-label", "Install Pickle Arcade");
    t.innerHTML = "<h3>Install Pickle Arcade</h3><p>It opens like an app, with its own icon. Takes 5 seconds:</p>" +
      "<ol><li>Tap your browser's menu <b>⋮</b> (top right in Chrome).</li>" +
      "<li>Tap <b>Add to Home screen</b> or <b>Install app</b>, then <b>Install</b>.</li></ol>" +
      "<button type=\"button\">Got it</button>";
    function close() { bg.remove(); t.remove(); }
    bg.onclick = close; t.querySelector("button").onclick = close;
    document.body.appendChild(bg); document.body.appendChild(t);
    t.querySelector("button").focus({ preventScroll: true });
    count("pwa-android-tip");
  }

  function iosSheet() {
    var bg = document.createElement("div"), t = document.createElement("div");
    bg.className = "pa-isheet-bg";
    t.className = "pa-isheet"; t.setAttribute("role", "dialog"); t.setAttribute("aria-label", "Add Pickle Arcade to your Home Screen");
    t.innerHTML = "<h3>Add Pickle Arcade to your Home Screen</h3>" +
      (inApp ? "<p>First open this page in <b>Safari</b>: tap <b>•••</b> and choose <b>Open in Safari</b> or <b>Open in browser</b>. Then:</p>" : "<p>It opens like an app, and drop pings work from there. Takes 10 seconds:</p>") +
      "<ol><li>Tap <b>Share</b>" + SHARE + "(on newer iPhones it's inside <b>•••</b>).</li>" +
      "<li>Scroll down and tap <b>Add to Home Screen</b>.</li>" +
      "<li>Tap <b>Add</b>, then open Pickle Arcade from your Home Screen.</li></ol>" +
      "<button type=\"button\">Got it</button>";
    function close() { bg.remove(); t.remove(); }
    bg.onclick = close; t.querySelector("button").onclick = close;
    document.body.appendChild(bg); document.body.appendChild(t);
    t.querySelector("button").focus({ preventScroll: true });
    count(inApp ? "pwa-ios-tip-inapp" : "pwa-ios-tip");
  }

  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); bip = e; ready(); });
  addEventListener("appinstalled", function () { bip = null; hide(); count("pwa-installed"); });

  function ready() {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", line); else line();
  }
  ready();
})();
