/* Pickle Arcade: Pickle Points (referrals).
   Each device gets a random referral code. Brag share links carry it as ?pp=CODE.
   A friend who opens that link on a new device and finishes one drop earns the sharer one Pickle Point.
   No sign-up, no email. The database counts each friend device once, ever, and caps credits per day.
   Load on every page with <script src="(../)points.js" defer>, before brag.js.
   Off the live site (previews, local files) it runs on mock data in this browser only. */
(function () {
  "use strict";
  if (window.PicklePoints) return;
  var RPC = "https://qkvxzcrpgxivuvzptwzq.supabase.co/rest/v1/rpc/";
  var KEY = "sb_publishable_FcDEuF1AOC5HgzFGrEUmdA_giruVnns";
  var SITE = "https://pickle-arcade.com/";
  var me = document.currentScript, BASE = me ? new URL(".", me.src).href : SITE;
  var LIVE = /(^|\.)pickle-arcade\.com$/.test(location.hostname);
  var ABC = "abcdefghjkmnpqrstuvwxyz23456789";          // no i, l, o, 0, 1
  var CODE_RE = /^[a-hjkmnp-z2-9]{7}$/;
  var TIERS = [
    { n: 2, key: "stickers", name: "Pickle Sticker Pack", what: "Pick a free sticker pack in the Shop. We mail it to you." },
    { n: 3, key: "frame", name: "Gold name frame", what: "Your name gets a gold frame on every leaderboard." },
    { n: 5, key: "skin", name: "Pickle skin", what: "A pickle badge next to your name, everywhere it shows." },
    { n: 10, key: "early", name: "Early access", what: "Play new games before anyone else." }
  ];
  // Preview only: a pretend friend whose link you can arrive on.
  var DEMO = { code: "dpk42xa", nickname: "Dillinator" };

  var S = {
    get: function (k, d) { try { var v = localStorage.getItem("pk-pts:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("pk-pts:" + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem("pk-pts:" + k); } catch (e) {} }
  };
  function rand(n) {
    var out = "", a = new Uint32Array(n);
    try { crypto.getRandomValues(a); } catch (e) { for (var j = 0; j < n; j++) a[j] = Math.floor(Math.random() * 4294967296); }
    for (var i = 0; i < n; i++) out += ABC[a[i] % ABC.length];
    return out;
  }
  function mine() {
    var c = S.get("code", "");
    if (!CODE_RE.test(c)) { c = rand(7); S.set("code", c); S.set("secret", rand(24)); }
    return c;
  }
  function device() { var d = S.get("device", ""); if (!/^[a-hjkmnp-z2-9]{12}$/.test(d)) { d = rand(12); S.set("device", d); } return d; }
  function nickname() { try { var v = localStorage.getItem("pk-lb:name"); return v ? JSON.parse(v) : ""; } catch (e) { return ""; } }

  function rpc(fn, body) {
    return fetch(RPC + fn, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (b) { if (!r.ok) throw b || {}; return b; }); });
  }

  /* ---- arriving on a friend's link ---- */
  (function capture() {
    var m = /[?&]pp=([a-z0-9]{7})\b/.exec(location.search), h = /^#pp-([a-z0-9]{7})$/.exec(location.hash);
    if (!m && !h) return;
    var code = (m || h)[1];
    try {   // tidy the address bar so the tag isn't passed on by accident
      var u = new URL(location.href); u.searchParams.delete("pp"); if (h) u.hash = "";
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    } catch (e) {}
    if (!CODE_RE.test(code) || code === S.get("code", "") || S.get("credited", "") || S.get("via", null)) return;
    S.set("via", { code: code, at: Date.now() });
  })();

  /* ---- your own count ---- */
  function stats() {
    if (!LIVE) return Promise.resolve({ code: mine(), friends: S.get("mock", 0), today: S.get("mock-today", 0), mock: true });
    var code = mine();
    return register().then(function () { return rpc("pp_stats", { p_code: code }); })
      .then(function (s) {
        if (s) return s;
        S.del("reg");   // code missing on the server (cleared or never saved): save it again
        return register().then(function () { return { code: code, friends: 0, today: 0 }; });
      });
  }
  function register() {
    if (!LIVE) return Promise.resolve();
    var nick = nickname(), done = S.get("reg", null);
    if (done && done.nick === nick) return Promise.resolve();
    return rpc("pp_register", { p_code: mine(), p_secret: S.get("secret", ""), p_nickname: nick || null })
      .then(function () { S.set("reg", { nick: nick }); }, function () {});
  }

  /* ---- a finished drop: credit whoever brought this device in ---- */
  function finished(game) {
    var via = S.get("via", null);
    if (!via || S.get("credited", "")) return Promise.resolve(null);
    if (Date.now() - via.at > 14 * 864e5) { S.del("via"); return Promise.resolve(null); }
    S.set("credited", via.code);
    if (!LIVE) {
      return Promise.resolve({ by: via.code === DEMO.code ? DEMO.nickname : "your friend", total: via.code === DEMO.code ? 3 : null });
    }
    return rpc("pp_credit", { p_code: via.code, p_friend: device(), p_game: String(game || "game").slice(0, 40) })
      .then(function (total) {
        return rpc("pp_stats", { p_code: via.code }).then(function (s) { return { by: (s && s.nickname) || "your friend", total: total }; },
          function () { return { by: "your friend", total: total }; });
      }, function () { return null; });
  }

  /* ---- Pickle Sticker Pack: one free physical pack at 2 friends ---- */
  function claimStatus() {
    if (!LIVE) return Promise.resolve(S.get("mock-claim", null));
    return register().then(function () { return rpc("pp_claim_status", { p_code: mine(), p_secret: S.get("secret", "") }); })
      .then(function (c) { if (c && c.pack) S.set("claim", c.pack); return c || null; });
  }
  function claim(pack, f) {
    if (!LIVE) { var c = { pack: pack, status: "new", mock: true }; S.set("mock-claim", c); return Promise.resolve(c); }
    function send() { return rpc("pp_claim", { p_code: mine(), p_secret: S.get("secret", ""), p_pack: pack,
        p_name: f.name, p_address: f.address, p_country: f.country, p_email: f.email }); }
    return register().then(send).catch(function (x) {
      if (!x || x.message !== "Unknown player") throw x;
      S.del("reg"); return register().then(send);
    }).then(function () { S.set("claim", pack); return { pack: pack, status: "new" }; });
  }

  /* ---- helpers for pages ---- */
  function tag(url) {
    var code = mine();
    try { var u = new URL(url || SITE); u.searchParams.set("pp", code); return u.href; }
    catch (e) { return SITE + "?pp=" + code; }
  }
  function tierOf(n) { var t = null; TIERS.forEach(function (x) { if (n >= x.n) t = x; }); return t; }
  function nextTier(n) { for (var i = 0; i < TIERS.length; i++) if (n < TIERS[i].n) return TIERS[i]; return null; }

  window.PicklePoints = {
    live: LIVE, tiers: TIERS, demo: DEMO,
    code: mine, nickname: nickname, stats: stats, claimStatus: claimStatus, claim: claim, register: register, finished: finished, tag: tag,
    tierOf: tierOf, nextTier: nextTier, site: SITE, base: BASE,
    mock: {   // preview controls only
      add: function () { S.set("mock", S.get("mock", 0) + 1); S.set("mock-today", Math.min(10, S.get("mock-today", 0) + 1)); },
      reset: function () { ["mock", "mock-today", "via", "credited", "mock-claim"].forEach(S.del); }
    }
  };
})();
