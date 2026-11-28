/* Pickle Arcade: Pickle Points, the one points balance on the site.
   Earn: 2 points for each drop you finish (20 a day max), 10 for a top-3 finish on any game's daily board
   (counted once that game day closes), 50 for each friend who plays a drop from your link.
   Spend them in the Shop. Every Shop item also needs 1 friend, so play alone can't pull mailed items.
   Each device gets a random code. Brag share links carry it as ?pp=CODE. No sign-up, no email.
   The database does the counting and the checks. Load on every page with <script src="(../)points.js" defer>, before brag.js.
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
  var EARN = { drop: 2, dayCap: 20, board: 10, friend: 50 };
  // Shop prices (spend points) and the two badges you keep once your lifetime points reach them.
  var ITEMS = [
    { key: "stickers", price: 100, name: "Pickle Sticker Pack", what: "Pick one of three sticker packs. We mail it to you." },
    { key: "notebook", price: 250, name: "Pickle-Book", what: "The Save Point notebook: quest lists, a high score line and dotted pages, mailed to you. Claim it now, it ships once it's ready.", soon: true, img: "shop/rewards/pickle-book.jpg" },
    { key: "surprise", price: 500, name: "Surprise gift", what: "A surprise gift we pick and mail by hand." }
  ];
  var LEVELS = [
    { at: 150, key: "gold", name: "Gold frame + pickle badge", what: "Your name gets a gold frame and a 🥒 badge on every leaderboard." },
    { at: 500, key: "eps", name: "Elite Pickle Society", what: "An EPS tag on leaderboards and early access to new games. Yours for good, even after you spend." }
  ];
  var TIERS = LEVELS;   // old name, kept for any page still reading it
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
    if (!LIVE) return Promise.resolve(mockStats());
    var code = mine();
    return register().then(function () { return rpc("pp_stats", { p_code: code }); })
      .then(function (s) {
        if (s) return s;
        S.del("reg");   // code missing on the server (cleared or never saved): save it again
        return register().then(function () { return { code: code, friends: 0, today: 0 }; });
      });
  }
  function mockStats() {
    var f = S.get("mock", 0), plays = S.get("mock-plays", {}), play = 0, today = S.get("mock-day", "") === dayKey() ? (plays[dayKey()] || []).length : 0;
    Object.keys(plays).forEach(function (d) { play += Math.min(10, plays[d].length) * EARN.drop; });
    var board = S.get("mock-board", 0) * EARN.board, earned = f * EARN.friend + play + board, spent = 0, c = S.get("mock-claim", null);
    ((c && c.items) || []).forEach(function (x) { spent += price(x.item); });
    return { code: mine(), friends: f, today: S.get("mock-today", 0), play: play, board: board, earned: earned, spent: spent, points: earned - spent, play_today: today, mock: true };
  }
  function dayKey() { return new Date().toISOString().slice(0, 10); }
  function price(item) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].key === item) return ITEMS[i].price; return 0; }

  /* ---- a finished drop: +2 points, once per drop, 20 a day ---- */
  function play(game, drop) {
    drop = String(drop || "").replace(/\s+/g, " ").trim().slice(0, 80);
    game = String(game || "").toLowerCase();
    if (!drop || !/^[a-z0-9-]{2,40}$/.test(game)) return Promise.resolve(null);
    if (!LIVE) {
      var plays = S.get("mock-plays", {}), d = dayKey(), list = plays[d] || [], k = game + "|" + drop, added = false;
      if (list.length < 10 && list.indexOf(k) < 0) { list.push(k); plays[d] = list; S.set("mock-plays", plays); S.set("mock-day", d); added = true; }
      return Promise.resolve({ added: added, today: list.length, points: mockStats().points });
    }
    function send() { return rpc("pp_play", { p_code: mine(), p_secret: S.get("secret", ""), p_game: game, p_drop: drop }); }
    return register().then(send).catch(function (x) {
      if (!x || x.message !== "Unknown player") throw x;
      S.del("reg"); return register().then(send);
    }).catch(function () { return null; });
  }
  /* ---- after posting a leaderboard score: tie it to this player, so a top-3 finish pays 10 ---- */
  function boardLink(game, nickname) {
    if (!LIVE || !game || !nickname) return Promise.resolve(false);
    return register().then(function () {
      return rpc("pp_board_link", { p_code: mine(), p_secret: S.get("secret", ""), p_game: game, p_nickname: nickname });
    }).catch(function () { return false; });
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

  /* ---- Shop: sticker pack (100 points), Pickle-Book (250), Surprise gift (500). Each needs 1 friend. One of each per player. ---- */
  function claimStatus() {
    if (!LIVE) return Promise.resolve(S.get("mock-claim", null));
    return register().then(function () { return rpc("pp_claim_status", { p_code: mine(), p_secret: S.get("secret", "") }); })
      .then(function (c) { if (c && c.pack) S.set("claim", c.pack); return c || null; });
  }
  function has(c, item) {   // was this reward claimed, per a claimStatus() result
    if (!c) return false;
    if (item === "stickers" && c.pack) return true;
    return (c.items || []).some(function (x) { return x.item === item; });
  }
  function claimItem(item, pack, f) {
    if (!LIVE) {
      var m = S.get("mock-claim", null) || { items: [] }; m.items = (m.items || []).concat([{ item: item, status: "new" }]);
      if (item === "stickers") { m.pack = pack; m.status = "new"; }
      S.set("mock-claim", m); return Promise.resolve({ item: item, pack: pack, status: "new", mock: true });
    }
    function send() { return rpc("pp_claim_item", { p_code: mine(), p_secret: S.get("secret", ""), p_item: item, p_pack: pack || null,
        p_name: f.name, p_address: f.address, p_country: f.country, p_email: f.email }); }
    return register().then(send).catch(function (x) {
      if (!x || x.message !== "Unknown player") throw x;
      S.del("reg"); return register().then(send);
    }).then(function () { if (item === "stickers") S.set("claim", pack); return { item: item, pack: pack, status: "new" }; });
  }
  function claim(pack, f) { return claimItem("stickers", pack, f); }

  /* ---- helpers for pages ---- */
  // src (optional) names where the link is being shared, e.g. "whatsapp". GoatCounter reads utm_source as the
  // referrer and utm_campaign as the campaign, so player shares show up by channel in the stats.
  function tag(url, src) {
    var code = mine();
    try {
      var u = new URL(url || SITE); u.searchParams.set("pp", code);
      if (src) { u.searchParams.set("utm_source", src); u.searchParams.set("utm_campaign", "player-share"); }
      return u.href;
    }
    catch (e) { return SITE + "?pp=" + code + (src ? "&utm_source=" + encodeURIComponent(src) + "&utm_campaign=player-share" : ""); }
  }
  function levelOf(earned) { var t = null; LEVELS.forEach(function (x) { if (earned >= x.at) t = x; }); return t; }
  function nextLevel(earned) { for (var i = 0; i < LEVELS.length; i++) if (earned < LEVELS[i].at) return LEVELS[i]; return null; }

  window.PicklePoints = {
    live: LIVE, earn: EARN, items: ITEMS, levels: LEVELS, tiers: TIERS, demo: DEMO, price: price,
    code: mine, nickname: nickname, stats: stats, claimStatus: claimStatus, claim: claim, claimItem: claimItem, has: has, register: register, finished: finished, tag: tag,
    play: play, boardLink: boardLink, levelOf: levelOf, nextLevel: nextLevel, site: SITE, base: BASE,
    mock: {   // preview controls only
      add: function () { S.set("mock", S.get("mock", 0) + 1); S.set("mock-today", Math.min(10, S.get("mock-today", 0) + 1)); },
      play: function () { return play("real-or-fake", "Mock drop " + Date.now()); },
      board: function () { S.set("mock-board", S.get("mock-board", 0) + 1); },
      reset: function () { ["mock", "mock-today", "mock-plays", "mock-day", "mock-board", "via", "credited", "mock-claim"].forEach(S.del); }
    }
  };
})();
