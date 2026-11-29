/* Pickle Arcade: Pickle Points, the one points balance on the site.
   Earn: 2 points for each drop you finish (20 a day max), 10 for a top-3 finish on any game's daily board
   (counted once that game day closes), 50 for each friend who plays a drop from your link.
   Spend them in the Shop. Every Shop item also needs 1 friend, so play alone can't pull mailed items.
   Each device gets a random code. Brag share links carry it as ?pp=CODE. Playing needs no sign-up.
   An optional email login (Supabase Auth link) keeps points across devices; Shop claims need it plus an 18+ tick.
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
    return token().then(function (t) {
      var h = { apikey: KEY, "Content-Type": "application/json" };
      if (t) h.Authorization = "Bearer " + t;
      return fetch(RPC + fn, { method: "POST", headers: h, body: JSON.stringify(body) });
    }).then(function (r) { return r.json().catch(function () { return null; }).then(function (b) { if (!r.ok) throw b || {}; return b; }); });
  }

  /* ---- optional login: a free email link (Supabase Auth), no password ----
     Playing never needs it. Shop claims do (email + an 18+ tick), and it keeps points safe across phones.
     The login ties this browser's player code to the account. On another browser, that browser's points
     move onto the account's code and it carries on as the same player. */
  var AUTH = "https://qkvxzcrpgxivuvzptwzq.supabase.co/auth/v1/";
  function jwt(t) { try { return JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch (e) { return {}; } }
  function session() { var x = S.get("auth", null); return x && x.refresh_token ? x : null; }
  function token() {
    var x = session();
    if (!x || !LIVE) return Promise.resolve(null);
    if (x.expires_at * 1000 > Date.now() + 60000) return Promise.resolve(x.access_token);
    return fetch(AUTH + "token?grant_type=refresh_token", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: x.refresh_token }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (b) {
        if (!b || !b.access_token) { if (session() === x || (session() || {}).refresh_token === x.refresh_token) S.del("auth"); return null; }
        keep(b); return b.access_token;
      }, function () { return x.access_token; });   // offline: try the old one
  }
  function keep(b) {
    var c = jwt(b.access_token), old = S.get("auth", null) || {};
    S.set("auth", { access_token: b.access_token, refresh_token: b.refresh_token, expires_at: +b.expires_at || (c.exp || 0),
      email: c.email || old.email || "", uid: c.sub || old.uid || "", adult: !!old.adult });
  }
  // Coming back from the login email: the link lands here with the tokens in the address bar's #fragment.
  var authNote = null;
  (function captureLogin() {
    var h = location.hash || "";
    if (!/(^#|&)(access_token|error_description)=/.test(h)) return;
    var q = {}; h.slice(1).split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) q[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " ")); });
    try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {}
    if (q.access_token && q.refresh_token) { keep(q); authNote = "in"; }
    else if (q.error_description) authNote = /expired|invalid/i.test(q.error_description) ? "expired" : "failed";
  })();
  var linking = null;
  function link(adult) {
    if (!LIVE || !session()) return Promise.resolve(null);
    var pend = S.get("auth-pending", null);
    if (adult == null && pend && Date.now() - pend.at < 864e5) adult = !!pend.adult;
    return register().then(function () { return rpc("pp_link", { p_code: mine(), p_secret: S.get("secret", ""), p_adult: adult ? true : null }); })
      .catch(function (x) {
        if (!x || x.message !== "Saved to another account") throw x;
        // this browser's player belongs to someone else's login: start a fresh player here and tie that one instead
        S.del("code"); S.del("secret"); S.del("reg"); mine();
        return register().then(function () { return rpc("pp_link", { p_code: mine(), p_secret: S.get("secret", ""), p_adult: adult ? true : null }); });
      })
      .then(function (r) {
        S.del("auth-pending");
        if (pend && pend.news && Date.now() - pend.at < 864e5) news(true, "login").catch(function () {});
        if (r && r.code && r.code !== mine()) { S.set("code", r.code); S.del("reg"); }   // this browser now plays as the account's player
        var x = S.get("auth", null); if (x) { x.adult = !!(r && r.adult); x.email = (r && r.email) || x.email; x.linked = true; S.set("auth", x); }
        return r;
      });
  }
  // What pages ask: { email, adult } when logged in (and tied to this browser's code), else null.
  function account() {
    if (!LIVE) { var m = S.get("mock-auth", null); return Promise.resolve(m); }
    if (!session()) return Promise.resolve(null);
    if (!linking) linking = link(null).catch(function (x) { linking = null; return { error: (x && x.message) || "failed" }; });
    return linking.then(function (r) {
      var x = session(); if (!x) return null;
      if (r && r.error) return { email: x.email, adult: !!x.adult, error: r.error };
      return { email: x.email, adult: !!x.adult };
    });
  }
  function sendLogin(email, adult, back, wantsNews) {
    email = String(email || "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return Promise.reject({ message: "Check your email." });
    S.set("auth-pending", { adult: !!adult, news: !!wantsNews, at: Date.now() });
    if (!LIVE) { S.set("mock-auth", { email: email, adult: !!adult }); if (wantsNews) S.set("mock-news", true); return Promise.resolve({ mock: true }); }
    var to = back || (location.origin + location.pathname);
    return fetch(AUTH + "otp?redirect_to=" + encodeURIComponent(to), { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, create_user: true }) })
      .then(function (r) {
        if (r.ok) return { sent: true };
        return r.json().catch(function () { return {}; }).then(function (b) {
          var m = (b && (b.msg || b.message || b.error_description)) || "";
          throw { message: r.status === 429 || /rate limit|security purposes/i.test(m) ? "Too many login emails right now. Try again in a little while."
            : /not authori[sz]ed/i.test(m) ? "Email login isn't open yet. Try again soon." : /invalid/i.test(m) || b.error_code === "email_address_invalid" ? "That email doesn't look right. Check it and try again." : "That didn't go through. Try again in a minute." };
        });
      }, function () { throw { message: "That didn't go through. Check your connection." }; });
  }
  /* ---- drop news: opt-in only, never the login email list. Off unless the player ticks it. ---- */
  function news(on, source) {
    if (!LIVE) { if (on != null) S.set("mock-news", !!on); return Promise.resolve({ on: !!S.get("mock-news", false) }); }
    if (!session()) return Promise.resolve({ on: false });
    return on == null ? rpc("pp_news_get", {}) : rpc("pp_news_set", { p_on: !!on, p_source: source || "points" });
  }
  function confirmAdult() {
    if (!LIVE) { var m = S.get("mock-auth", null); if (m) { m.adult = true; S.set("mock-auth", m); } return Promise.resolve(m); }
    linking = link(true); return linking;
  }
  function signOut() {
    var x = session(); S.del("auth"); S.del("mock-auth"); linking = null;
    if (x && LIVE) fetch(AUTH + "logout", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + x.access_token } }).catch(function () {});
    return Promise.resolve();
  }

  /* ---- the "Save your points" nudge: after the 3rd finished drop, until saved or skipped ---- */
  function noteFinished(key) {
    var d = S.get("done", []); if (!Array.isArray(d)) d = [];
    if (d.indexOf(key) < 0) { d.push(key); if (d.length > 50) d = d.slice(-50); S.set("done", d); }
  }
  function askSave() {
    if (/^\/baby-pickle(\/|$)/.test(location.pathname)) return false;
    if (S.get("save-skip", 0) || session() || S.get("mock-auth", null)) return false;
    return (S.get("done", []) || []).length >= 3;
  }
  function skipSave() { S.set("save-skip", Date.now()); }

  /* ---- the login form, shared by the Shop and My points ---- */
  var FORM_CSS = ".pk-su{display:flex;flex-direction:column;gap:10px;margin-top:14px;padding:14px;background:var(--panel-2,#24123F);border:3px solid var(--gold,#FFC83D);border-radius:10px}" +
    ".pk-su[hidden]{display:none}.pk-su h3{font-family:var(--f-display,system-ui);font-weight:700;font-size:20px;color:var(--gold,#FFC83D);margin:0}" +
    ".pk-su p{margin:0;font-size:14.5px;line-height:1.4;color:var(--muted,#C9BCE6)}" +
    ".pk-su label{display:flex;flex-direction:column;gap:4px;font-weight:700;font-size:15px;color:var(--ink,#F6F1FF)}" +
    ".pk-su label.tick{flex-direction:row;align-items:flex-start;gap:9px;font-weight:400}" +
    ".pk-su label.tick input{width:20px;height:20px;margin:1px 0 0;flex:none;accent-color:var(--lime,#A3E635)}" +
    ".pk-su input[type=email]{font:inherit;font-weight:400;color:var(--ink,#F6F1FF);background:var(--panel,#2C1650);border:2px solid var(--line,#7E62AE);border-radius:8px;padding:9px 11px;width:100%;max-width:420px}" +
    ".pk-su input[type=email]:focus{border-color:var(--lime,#A3E635);outline:none}" +
    ".pk-su .pk-su-btns{display:flex;gap:8px;flex-wrap:wrap}.pk-su .pk-su-msg{min-height:1.2em;color:var(--lime,#A3E635)}.pk-su .pk-su-msg.err{color:#FF9DB5}";
  function el(tag, attrs, text) { var e = document.createElement(tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  // opts: { title, why, cancel (label, optional), onCancel, onDone(acct) }. Fills box and returns it.
  function loginForm(box, opts) {
    opts = opts || {};
    if (!document.getElementById("pk-su-css")) { var st = el("style", { id: "pk-su-css" }); st.textContent = FORM_CSS; document.head.appendChild(st); }
    box.className = (box.className ? box.className + " " : "") + "pk-su"; box.innerHTML = "";
    var h = el("h3", {}, opts.title || "Save your Pickle Points"), why = el("p", {}, opts.why || "Log in with your email to keep your points on any phone or computer. No password: we email you a login link.");
    var f = el("form", { novalidate: "" }), msg = el("p", { "class": "pk-su-msg", role: "status", "aria-live": "polite" });
    var lab = el("label", {}, "Email"), inp = el("input", { type: "email", name: "email", autocomplete: "email", maxlength: "120", required: "" }); lab.appendChild(inp);
    var tl = el("label", { "class": "tick" }), tick = el("input", { type: "checkbox", name: "adult" }); tl.appendChild(tick); tl.appendChild(document.createTextNode("I'm 18 or older."));
    var nl = el("label", { "class": "tick" }), ntick = el("input", { type: "checkbox", name: "news" }); nl.appendChild(ntick); nl.appendChild(document.createTextNode("Email me when new games drop. Unsubscribe any time."));
    var row = el("div", { "class": "pk-su-btns" }), go = el("button", { type: "submit", "class": "btn" }, "Email me a login link");
    row.appendChild(go);
    if (opts.cancel) { var no = el("button", { type: "button", "class": "btn alt" }, opts.cancel); no.onclick = function () { if (opts.onCancel) opts.onCancel(); }; row.appendChild(no); }
    var fine = el("p", { "class": "fine" }, "We use your email to log you in. We only send game news if you tick that box. Playing never needs any of it.");
    function err(m) { msg.className = "pk-su-msg err"; msg.textContent = m; }
    function paint(a) {
      f.innerHTML = ""; msg.textContent = ""; msg.className = "pk-su-msg";
      if (a && a.email && !a.adult) {       // logged in on a link opened elsewhere: just the 18+ tick
        why.textContent = "Logged in as " + a.email + ". Confirm your age to use the Shop.";
        go.textContent = "Confirm"; f.appendChild(tl); f.appendChild(row);
      } else { f.appendChild(lab); f.appendChild(tl); f.appendChild(nl); f.appendChild(row); f.appendChild(fine); }
    }
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!tick.checked) return err("Tick the box to say you're 18 or older.");
      go.disabled = true;
      if (session() && !(S.get("auth", {}) || {}).adult) {
        confirmAdult().then(function () { go.disabled = false; return account(); }).then(function (a) { if (opts.onDone) opts.onDone(a); }, function () { go.disabled = false; err("That didn't go through. Try again in a minute."); });
        return;
      }
      sendLogin(inp.value, true, opts.back, ntick.checked).then(function (r) {
        go.disabled = false;
        if (r && r.mock) { account().then(function (a) { if (opts.onDone) opts.onDone(a); }); return; }
        f.hidden = true; msg.className = "pk-su-msg";
        msg.textContent = "Check your email for a login link from Pickle Arcade. Open it on this phone or computer to save your points here.";
      }, function (x) { go.disabled = false; err((x && x.message) || "That didn't go through. Try again in a minute."); });
    };
    box.appendChild(h); box.appendChild(why); box.appendChild(f); box.appendChild(msg);
    account().then(paint, function () { paint(null); });
    return box;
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
    noteFinished(game + "|" + drop);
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
    account: account, sendLogin: sendLogin, news: news, confirmAdult: confirmAdult, signOut: signOut, loginForm: loginForm, loginNote: function () { return authNote; },
    askSave: askSave, skipSave: skipSave,
    mock: {   // preview controls only
      add: function () { S.set("mock", S.get("mock", 0) + 1); S.set("mock-today", Math.min(10, S.get("mock-today", 0) + 1)); },
      play: function () { return play("real-or-fake", "Mock drop " + Date.now()); },
      board: function () { S.set("mock-board", S.get("mock-board", 0) + 1); },
      reset: function () { ["mock", "mock-today", "mock-plays", "mock-day", "mock-board", "via", "credited", "mock-claim", "mock-auth", "mock-news", "done", "save-skip"].forEach(S.del); }
    }
  };
})();
