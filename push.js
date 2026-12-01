/* Pickle Arcade: new-drop alerts (Web Push).
   Home page: a big bell panel (#pa-home-bell) with the "max 2 a day" promise. In games: a once-a-day line
   after a finished drop (no bells in the timers any more). Android and desktop: one tap asks the browser for permission and saves the
   alert address in Supabase. iPhone: alerts only work once Pickle Arcade is on the Home Screen
   (iOS 16.4+), so the link shows a short how-to there instead.
   We store only the browser's alert address and its two keys. No name, email or device details.
   Load on every page: <script src="push.js" defer> (or "../push.js" from a game folder). */
(function () {
  "use strict";
  var me = document.currentScript;
  if (!me || window.__paPush) return;
  window.__paPush = 1;

  var VAPID = "BBMA8YajZWdMwKn1t7TgYjEHOOOmC-Kt5aqO73wu0YnV9u5B3xwgp1D_F5-cHLgVSB42_0l02iZ21AhqBQHzqOU";   // public key only; the private key lives in Supabase secrets
  var RPC = "https://qkvxzcrpgxivuvzptwzq.supabase.co/rest/v1/rpc/";
  var KEY = "sb_publishable_FcDEuF1AOC5HgzFGrEUmdA_giruVnns";
  var root = new URL("/", me.src).href;   // the site lives at the domain root
  var SW = new URL("sw.js", root).href;

  var ua = navigator.userAgent || "";
  var iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var standalone = navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  var canPush = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && VAPID.indexOf("__") !== 0;
  if (!canPush && (!iOS || standalone)) return;   // old browser, or an old iPhone already on the Home Screen: show nothing

  var html = document.documentElement, state = "off", busy = false;
  function setState(s) {
    state = s;
    html.classList.remove("pa-push-on", "pa-push-off", "pa-push-blocked", "pa-push-ios", "pa-push-ask", "pa-push-nope", "pa-push-err");
    html.classList.add("pa-push-" + s);
  }

  var css = document.createElement("style");
  css.textContent =
    ".pa-bell{appearance:none;background:none;border:0;padding:0 0 0 2px;margin:0;font:inherit;font-size:13px;color:var(--muted,#C9BCE6);cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px;white-space:nowrap}" +
    ".pa-bell:hover,.pa-bell:focus-visible{color:var(--lime,#A3E635)}" +
    ".pa-bell .on,.pa-bell .blk,.pa-bell .ios,.pa-bell .ask,.pa-bell .nope,.pa-bell .err{display:none}" +
    ".pa-push-on .pa-bell .off,.pa-push-blocked .pa-bell .off,.pa-push-ios .pa-bell .off,.pa-push-ask .pa-bell .off,.pa-push-nope .pa-bell .off,.pa-push-err .pa-bell .off{display:none}" +
    ".pa-push-on .pa-bell .on,.pa-push-blocked .pa-bell .blk,.pa-push-ios .pa-bell .ios,.pa-push-ask .pa-bell .ask,.pa-push-nope .pa-bell .nope,.pa-push-err .pa-bell .err{display:inline}" +
    ".pa-push-ask .pa-bell,.pa-push-nope .pa-bell,.pa-push-err .pa-bell{white-space:normal;color:var(--gold,#FFC83D)}" +
    ".pa-push-on .pa-bell{color:var(--lime,#A3E635);text-decoration:none}" +
    ".pa-push-blocked .pa-bell{color:var(--gold,#FFC83D)}" +
    ".pa-ask{margin:12px 0 0;font-size:14px;line-height:1.45;color:var(--muted,#C9BCE6);text-align:left}" +
    ".pa-ask .pa-bell{font-size:14px;white-space:normal}" +
    ".pa-ask .q{display:none}.pa-push-off .pa-ask .q-off,.pa-push-ios .pa-ask .q-ios{display:inline}" +
    ".pa-home{margin:18px 0 6px;padding:16px 16px 14px;background:var(--panel-2,#22103F);border:4px solid var(--gold,#FFC83D);border-radius:10px;box-shadow:0 5px 0 var(--hard,#0B0414);text-align:center}" +
    ".pa-home-h{margin:0 0 10px;font-family:var(--f-pixel,var(--f-display,system-ui));font-size:15px;letter-spacing:.04em;text-transform:uppercase;color:var(--lime,#A3E635)}" +
    ".pa-home .pa-bell.pa-big{display:inline-flex;align-items:center;justify-content:center;gap:10px;width:100%;max-width:420px;min-height:60px;padding:10px 18px 14px;border-radius:10px;" +
    "background:var(--lime,#A3E635);color:var(--btn-ink,#1B0B2E);font-family:var(--f-display,system-ui);font-size:21px;font-weight:700;line-height:1.15;text-decoration:none;white-space:normal;" +
    "box-shadow:inset 0 -6px 0 var(--lime-deep,#4F8A12),0 5px 0 var(--hard,#0B0414)}" +
    ".pa-home .pa-bell.pa-big:active{transform:translateY(3px);box-shadow:inset 0 -6px 0 var(--lime-deep,#4F8A12),0 2px 0 var(--hard,#0B0414)}" +
    ".pa-home .pa-bell.pa-big:focus-visible{outline:3px solid var(--gold,#FFC83D);outline-offset:3px}" +
    ".pa-home .pa-big::before{content:'\\1F514';font-size:34px;line-height:1}" +
    ".pa-home .pa-big span{font:inherit}" +
    ".pa-push-on .pa-home .pa-bell.pa-big{background:var(--panel,#2C1650);color:var(--lime,#A3E635);box-shadow:inset 0 0 0 3px var(--lime,#A3E635),0 5px 0 var(--hard,#0B0414);font-size:19px}" +
    ".pa-push-blocked .pa-home .pa-bell.pa-big,.pa-push-ask .pa-home .pa-bell.pa-big,.pa-push-nope .pa-home .pa-bell.pa-big,.pa-push-err .pa-home .pa-bell.pa-big{background:var(--gold,#FFC83D);color:var(--btn-ink,#1B0B2E);box-shadow:inset 0 -6px 0 var(--gold-deep,#A8740C),0 5px 0 var(--hard,#0B0414);font-size:18px}" +
    ".pa-push-blocked .pa-home .pa-big::before{content:'\\1F515'}" +
    ".pa-home-promise{margin:12px auto 0;max-width:420px;font-size:14px;line-height:1.45;color:var(--muted,#C9BCE6)}" +
    ".pa-home-promise b{color:var(--gold,#FFC83D)}" +
    ".pa-tip-bg{position:fixed;inset:0;z-index:80;background:rgba(11,4,20,.6)}" +
    ".pa-tip{position:fixed;left:50%;bottom:0;z-index:81;width:min(520px,100%);transform:translateX(-50%);background:var(--panel,#2C1650);color:var(--ink,#F6F1FF);" +
    "border:3px solid var(--gold,#FFC83D);border-bottom:0;border-radius:14px 14px 0 0;padding:18px 18px max(18px,env(safe-area-inset-bottom,0px));font-family:var(--f-body,system-ui);font-size:15px;line-height:1.5}" +
    ".pa-tip h3{margin:0 0 8px;font-family:var(--f-display,system-ui);font-size:19px;color:var(--lime,#A3E635)}" +
    ".pa-tip ol{margin:0 0 12px;padding-left:22px}.pa-tip li{margin:2px 0}.pa-tip b{color:var(--gold,#FFC83D)}" +
    ".pa-tip button{appearance:none;font:inherit;font-weight:700;border:2px solid var(--line,#7E62AE);background:var(--panel-2,#22103F);color:inherit;border-radius:8px;padding:8px 16px;cursor:pointer}";
  document.head.appendChild(css);

  function bell(offLabel, iosLabel) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "pa-bell";
    b.innerHTML = '<span class="off">' + (offLabel || "🔔 Ping me when it lands") + '</span><span class="ios">' + (iosLabel || "🔔 Ping me when it lands") + '</span>' +
      '<span class="on">🔔 Pings on</span><span class="blk">🔕 Pings blocked. Tap to fix</span>' +
      '<span class="ask">🔔 Tap Allow when your browser asks…</span><span class="nope">🔔 Not allowed yet. Tap and choose Allow</span>' +
      '<span class="err">🔔 Couldn\u2019t turn on. Tap to retry</span>';
    b.addEventListener("click", onTap);
    return b;
  }
  function decorate() {
    var spot = document.getElementById("pa-home-bell");
    if (!spot || spot.querySelector(".pa-bell")) return;
    var b = bell("🔔 Ping me when drops land", "📲 Get pings on iPhone");
    b.classList.add("pa-big");
    b.setAttribute("aria-describedby", "pa-home-promise");
    var sp = b.querySelectorAll("span");   // the big button draws its own bell, so drop the emoji from each label
    for (var i = 0; i < sp.length; i++) sp[i].textContent = sp[i].textContent.replace(/^\S+\s/, "");
    b.querySelector(".on").textContent = "Pings on. Tap to turn off";
    var h = document.createElement("p"); h.className = "pa-home-h"; h.textContent = "Never miss a drop";
    var p = document.createElement("p"); p.className = "pa-home-promise"; p.id = "pa-home-promise";
    p.innerHTML = '<b>Max 2 pings a day</b>, only when new drops land (11:30 AM and 8:30 PM ET). No spam. Turn off anytime.';
    spot.className = "pa-home";
    spot.appendChild(h); spot.appendChild(b); spot.appendChild(p);
    count("push-home-shown");
  }

  // After a finished drop: one quiet line under the three moves, at most one page a day, never once pings are on.
  var askHere = false;
  function day() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function askAfterDrop() {
    var acts = document.querySelectorAll(".pk-acts");
    if (!acts.length) return;
    if (!askHere) {
      if (state !== "off" && state !== "ios") return;
      var last = "", had = ""; try { last = localStorage.getItem("pa-push:askday") || ""; had = localStorage.getItem("pa-push:ep") || ""; } catch (e) {}
      if (had || last === day()) return;
      try { localStorage.setItem("pa-push:askday", day()); } catch (e) {}
      askHere = true; count(state === "ios" ? "push-ask-shown-ios" : "push-ask-shown");
    }
    for (var i = 0; i < acts.length; i++) {
      var nx = acts[i].nextElementSibling;
      if (nx && nx.classList.contains("pa-ask")) continue;
      var p = document.createElement("p");
      p.className = "pa-ask";
      p.innerHTML = '<span class="q q-off">Want a ping when the next one lands?</span><span class="q q-ios">On iPhone, pings need Pickle Arcade on your Home Screen.</span> ';
      p.appendChild(bell("🔔 Yes, ping me", "📲 Show me how"));
      acts[i].insertAdjacentElement("afterend", p);
    }
  }

  function b64(s) {
    var p = "=".repeat((4 - s.length % 4) % 4), raw = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")), a = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i);
    return a;
  }
  function rpc(fn, body) {
    return fetch(RPC + fn, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error(fn + " " + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { return t; } });
  }
  function remember(ep) { try { localStorage.setItem("pa-push:seen", String(Date.now())); localStorage.setItem("pa-push:ep", ep); } catch (e) {} }
  function forget() { try { localStorage.removeItem("pa-push:ep"); localStorage.removeItem("pa-push:seen"); } catch (e) {} }
  function fresh(r) { return r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID) }); }
  // Save the alert address. If Supabase says this address already went dead (the phone's push service
  // dropped it), swap it for a fresh one: permission is already granted, so nobody sees a prompt.
  function save(sub, r, again) {
    var j = sub.toJSON();
    return rpc("push_subscribe", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }).then(function (res) {
      if (res === "gone" && r && !again) {
        count("push-heal-gone");
        return sub.unsubscribe().catch(function () {}).then(function () { return fresh(r); }).then(function (n) { return save(n, r, true); });
      }
      remember(j.endpoint);
    });
  }
  function count(path) { try { window.goatcounter && window.goatcounter.count({ path: path, title: path, event: true }); } catch (e) {} }

  var reg = null;
  function getReg() { return reg ? Promise.resolve(reg) : navigator.serviceWorker.register(SW, { scope: root }).then(function (r) { reg = r; return r; }); }

  var step = "";
  function on() {
    setState("ask"); step = "ask";
    return Promise.resolve(Notification.requestPermission()).then(function (p) {
      count("push-ask-" + p);
      if (p !== "granted") { setState(p === "denied" ? "blocked" : "nope"); return; }
      step = "sw";
      return getReg().then(function (r) { return navigator.serviceWorker.ready.then(function () { return r; }); })
        .then(function (r) { step = "sub"; return r.pushManager.getSubscription().then(function (old) { return old || fresh(r); })
          .then(function (sub) { step = "save"; return save(sub, r); }); })
        .then(function () { setState("on"); count("push-on"); });
    });
  }
  function off() {
    return getReg().then(function (r) { return r.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return;
      var ep = sub.endpoint;
      return sub.unsubscribe().then(function () { return rpc("push_unsubscribe", { p_endpoint: ep }).catch(function () {}); });
    }).then(function () { forget(); setState("off"); count("push-off"); });
  }
  function onTap() {
    if (busy) return;
    if (state === "ios") return tip();
    if (state === "blocked") return unblockTip();
    busy = true;
    (state === "on" ? off() : on()).catch(function (e) {
      setState("err"); count("push-err-" + (step || "x") + "-" + String((e && (e.name || e.message)) || "x").replace(/[^A-Za-z0-9]+/g, "").slice(0, 30));
    }).then(function () { busy = false; });
  }

  function sheet(title, body, ev) {
    var bg = document.createElement("div"), t = document.createElement("div");
    bg.className = "pa-tip-bg";
    t.className = "pa-tip"; t.setAttribute("role", "dialog"); t.setAttribute("aria-label", title);
    t.innerHTML = "<h3>" + title + "</h3>" + body + "<button type=\"button\">Got it</button>";
    function close() { bg.remove(); t.remove(); }
    bg.onclick = close; t.querySelector("button").onclick = close;
    document.body.appendChild(bg); document.body.appendChild(t);
    t.querySelector("button").focus({ preventScroll: true });
    count(ev);
  }
  function unblockTip() {
    sheet("Turn drop alerts back on", "<p>Your browser is blocking alerts from Pickle Arcade. To let them through:</p>" +
      "<ol><li>Tap the icon just left of <b>pickle-arcade.com</b> in the address bar.</li>" +
      "<li>Tap <b>Permissions</b> or <b>Notifications</b> and choose <b>Allow</b>.</li>" +
      "<li>Reload the page and tap <b>🔔</b> again.</li></ol>" +
      "<p>Still blocked? Your phone may have Chrome's notifications off: Settings › Apps › Chrome › Notifications.</p>", "push-unblock-tip");
  }
  function tip() {
    var bg = document.createElement("div"), t = document.createElement("div");
    bg.className = "pa-tip-bg";
    t.className = "pa-tip"; t.setAttribute("role", "dialog"); t.setAttribute("aria-label", "Drop alerts on iPhone");
    t.innerHTML = "<h3>Drop alerts on iPhone</h3><p>iPhone only sends alerts to games on your Home Screen. Takes 10 seconds:</p>" +
      "<ol><li>Tap <b>Share</b> (the square with the arrow).</li><li>Tap <b>Add to Home Screen</b>.</li>" +
      "<li>Open Pickle Arcade from your Home Screen and tap <b>🔔</b> again.</li></ol><button type=\"button\">Got it</button>";
    function close() { bg.remove(); t.remove(); }
    bg.onclick = close; t.querySelector("button").onclick = close;
    document.body.appendChild(bg); document.body.appendChild(t);
    t.querySelector("button").focus({ preventScroll: true });
    count("push-ios-tip");
  }

  function init() {
    if (!canPush) { setState("ios"); }        // iPhone in Safari, not on the Home Screen yet
    else if (Notification.permission === "denied") setState("blocked");
    else {
      setState("off");
      if (Notification.permission === "granted") {
        // Self-heal for anyone who turned pings on: re-save the address every 6 hours, swap a dead one,
        // and quietly make a new one if the browser lost it (permission is still granted, so no prompt).
        var ep = "", seen = 0; try { ep = localStorage.getItem("pa-push:ep") || ""; seen = +localStorage.getItem("pa-push:seen") || 0; } catch (e) {}
        getReg().then(function (r) {
          return r.pushManager.getSubscription().then(function (sub) {
            if (!sub && !ep && !seen) return;                     // never opted in on this browser
            if (!sub) { count("push-heal-new"); return fresh(r).then(function (n) { return save(n, r).then(function () { setState("on"); }); }); }
            setState("on");
            if (sub.endpoint !== ep || Date.now() - seen > 6 * 36e5) return save(sub, r);
          });
        }).catch(function () {});
      }
    }
    decorate(); askAfterDrop();
    new MutationObserver(function () { decorate(); askAfterDrop(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
