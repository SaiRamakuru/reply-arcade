/* Pickle Housie rooms: up to 50 players in one game. The page at /pickle-housie/?room=CODE drops you straight into the room
   (no extra tap); your nickname is the only thing you share. The server (housie_room_* in Supabase) holds the call order,
   every ticket and every prize: calls run on the server clock, and the first valid claim wins each prize.
   The page polls about every 2 seconds and shows each call at its time using the server clock.
   The host can invite house pickles from Pickle TV into any game. If you're the only real player and invited none, all 8 play with you.
   Points: finishing a room game counts like a solo round (2 Pickle Points once per drop, via the Brag box). Prizes are bragging rights. */
(function () {
  "use strict";
  var $ = PK.$, esc = PK.esc, S = PK.store("housie"), X = window.PHX;
  var RPC = "https://qkvxzcrpgxivuvzptwzq.supabase.co/rest/v1/rpc/", KEY = "sb_publishable_FcDEuF1AOC5HgzFGrEUmdA_giruVnns";
  var NAMES = { five: "Early Five", top: "Top line", mid: "Middle line", bot: "Bottom line", full: "Full House 🏠" };
  var ORDER = ["five", "top", "mid", "bot", "full"];
  var api = window.HOUSIE_API || function (fn, body) {      // the preview page swaps in a stand-in server
    return fetch(RPC + fn, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (b) { if (!r.ok) throw b || {}; return b; }); });
  };
  function token() {
    var t = S.get("tok", "");
    if (t.length < 16) { var a = new Uint8Array(18); (window.crypto || window.msCrypto).getRandomValues(a); t = Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); S.set("tok", t); }
    return t;
  }
  function errText(e) { return (e && e.message) || "That didn't go through. Check your connection and try again."; }
  function roomUrl(code) { return location.origin + location.pathname + "?room=" + code; }
  function goRoom(code) {                                   // the preview page is one file, so it switches rooms by #room=CODE
    if (window.HOUSIE_PREVIEW) { location.hash = code ? "room=" + code : ""; location.reload(); } else location.href = code ? roomUrl(code) : location.pathname;
  }
  var m = (location.search + location.hash).match(/[?&#]room=([A-Za-z0-9]{4})/);

  /* ---------- not in a room: the Play with friends panel ---------- */
  if (!m) {
    var go = function (code) { goRoom(code.toUpperCase()); };
    $("mkroom").onclick = function () {
      var b = this; b.disabled = true; $("ferr").textContent = "Making your room…";
      api("housie_room_create", { p_token: token(), p_nick: S.get("nick", "") }).then(function (v) { go(v.room); },
        function (e) { b.disabled = false; $("ferr").textContent = errText(e); });
    };
    $("joinf").onsubmit = function (e) {
      e.preventDefault(); var c = $("joincode").value.trim().toUpperCase();
      if (!/^[A-Z0-9]{4}$/.test(c)) { $("ferr").textContent = "Room codes are 4 letters or numbers."; return; }
      go(c);
    };
    return;
  }

  /* ---------- in a room ---------- */
  var CODE = m[1].toUpperCase(), TOK = token();
  var V = null, ver = -1, off = 0, busy = false, lastShown = 0, shownGame = -1, finishedGame = 0, pollT = null, failN = 0;
  var players = [];
  $("friends").hidden = true;
  document.title = "Room " + CODE + " · Pickle Housie";
  var bar = document.createElement("section"); bar.className = "ph-room"; bar.id = "roombar";
  bar.innerHTML = '<div class="ph-rtop"><b>Room <span class="ph-code">' + CODE + '</span></b> <span id="rcount">joining…</span>' +
    '<button type="button" class="filter" id="rshare">Invite</button><button type="button" class="filter" id="rleave">Leave</button></div>' +
    '<div class="ph-rhost" id="rhost"></div><div class="ph-rpk" id="rpk"></div><p class="ph-rnote" id="rnote" role="status"></p>' +
    '<details class="ph-rplayers" id="rpl"><summary id="rplsum">Players</summary><div id="rplist" class="ph-plist"></div>' +
    '<form id="nickf" class="ph-join"><input id="nick" maxlength="16" autocomplete="off" aria-label="Your nickname" placeholder="Your nickname"><button type="submit" class="pk-act">Save name</button></form></details>';
  $("stage").insertBefore(bar, $("stage").querySelector(".ph-caller"));
  $("house").innerHTML = "Everyone in this room gets their own ticket. The first good claim takes each prize.";
  $("tip").textContent = "Joining room " + CODE + "…";

  function srvNow() { return Date.now() + off; }
  function call(fn, body) {
    var t0 = Date.now();
    return api(fn, body).then(function (v) {
      var view = v && v.view ? v.view : v;
      if (view && view.now) { var t1 = Date.now(), o = view.now - (t0 + t1) / 2; off = Math.abs(o - off) > 400 || !V ? o : off * .8 + o * .2; }
      return v;
    });
  }
  function take(view) {
    if (!view || !view.room) return;
    if (view.players) { players = view.players; ver = view.v; }
    V = view; draw();
  }
  function poll() {
    clearTimeout(pollT);
    if (busy) { pollT = setTimeout(poll, 500); return; }
    busy = true;
    call("housie_room_state", { p_room: CODE, p_token: TOK, p_ver: ver }).then(function (v) { busy = false; failN = 0; take(v); next(); }, function (e) {
      busy = false; failN++;
      var msg = errText(e);
      if (/Not in this room/.test(msg)) { join(); return; }
      if (/No such room/.test(msg)) { gone(); return; }
      $("rnote").textContent = failN > 2 ? "Connection is shaky. Still trying…" : ""; next();
    });
  }
  function next() {
    clearTimeout(pollT);
    var live = V && V.status === "live", ms = document.hidden ? 10000 : live ? 2000 : 3000;
    pollT = setTimeout(poll, ms);
  }
  function join(nick) {
    call("housie_room_join", { p_room: CODE, p_token: TOK, p_nick: nick != null ? nick : S.get("nick", "") }).then(function (v) {
      take(v); if (V.me) $("nick").value = V.me.nick; $("tip").textContent = ""; next();
    }, function (e) {
      var msg = errText(e);
      if (/No such room/.test(msg)) return gone();
      $("tip").textContent = msg + (/full/.test(msg) ? " Ask the host for a new room, or play the solo round." : "");
      $("rcount").textContent = "";
    });
  }
  function gone() {
    clearTimeout(pollT);
    $("stage").innerHTML = '<p class="ph-gone">Room ' + CODE + ' has closed (rooms last 12 hours after their last game).</p>' +
      '<p class="ph-gone"><button type="button" class="pk-act pri" id="gosolo">Play the solo round</button></p>'; $("gosolo").onclick = function () { goRoom(""); };
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && V) poll(); });

  /* ---------- drawing ---------- */
  function daubKey() { return "rdaub:" + CODE + ":" + (V ? V.game : 0); }
  function count() {                                  // calls showing now, from the server clock
    if (!V || V.status === "lobby" || !V.start) return 0;
    var c = Math.floor((srvNow() - V.start) / V.ms) + 1;
    return Math.max(0, Math.min(90, c, V.calls.length));
  }
  function ticketNums(row) { var t = V.me && V.me.ticket, out = []; if (!t) return out; for (var i = 0; i < 27; i++) if (t[i] && (row == null || Math.floor(i / 9) === row)) out.push(t[i]); return out; }
  function prizeOf(k) { for (var i = 0; i < V.prizes.length; i++) if (V.prizes[i].prize === k) return V.prizes[i]; return null; }
  function who(p) { return p.house ? PKCast.tag(p.who, 18) : '<span class="ph-who' + (V.me && p.seat === V.me.seat ? " me" : "") + '">' + esc(p.who) + "</span>"; }
  function isHost() { return V && V.me && V.host === V.me.seat; }
  function hostNick() { for (var i = 0; i < players.length; i++) if (players[i].seat === V.host) return players[i]; return null; }

  function pks() { return V.status === "live" ? V.playing || [] : V.pickles || []; }   // pickles in this game, or invited for the next
  function pkWord(k) { return k + " house pickle" + (k === 1 ? "" : "s"); }
  function drawPickles() {
    var el = $("rpk"), inv = V.pickles || [];
    if (V.status === "live") { setHtml(el, ""); return; }
    if (!isHost()) { setHtml(el, inv.length ? "<span>House pickles in the next game:</span> " + inv.map(function (x) { return PKCast.tag(x, 18); }).join("") : ""); return; }
    setHtml(el, '<span class="ph-rpkh">Invite house pickles from Pickle TV</span><div class="ph-pkrow">' + PKCast.ALL.map(function (x) {
      var on = inv.indexOf(x) >= 0;
      return '<button type="button" class="ph-pkb" data-pk="' + x + '" aria-pressed="' + on + '" title="' + (on ? "Remove " : "Invite ") + x + '">' + PKCast.face(x, 30) + "<span>" + x + "</span></button>";
    }).join("") + '</div><div class="ph-pkrow"><button type="button" class="filter" data-pk="*all">All 8</button><button type="button" class="filter" data-pk="*none">None</button></div>');
  }
  function draw() {
    var n = V.n, h = hostNick(), pk = pks();
    $("rcount").textContent = n + "/50 players" + (pk.length ? " + " + pk.length + (pk.length === 1 ? " pickle" : " pickles") : "");
    $("rplsum").textContent = "Players (" + n + ")" + (pk.length ? " + " + pkWord(pk.length) : "");
    setHtml($("rplist"), players.map(function (p) {
      return '<span class="ph-pl' + (p.here ? "" : " away") + (V.me && p.seat === V.me.seat ? " me" : "") + '">' + esc(p.nick) + (p.seat === V.host ? " 👑" : "") + "</span>";
    }).join("") + pk.map(function (x) { return PKCast.tag(x, 18); }).join(""));
    drawPickles();
    // host controls between games
    var hc = $("rhost");
    if (V.status === "live") hc.innerHTML = "";
    else if (isHost()) {
      if (!$("rstart")) hc.innerHTML = '<label>Call every <select id="rspeed"><option value="3000">3 s</option><option value="4000" selected>4 s</option><option value="5000">5 s</option><option value="6000">6 s</option></select></label>' +
        '<button type="button" class="pk-act pri" id="rstart">' + (V.game ? "Start next game" : "Start the game") + "</button>";
      var inv = (V.pickles || []).length;
      $("rnote").textContent = n < 2 && !inv ? "Share the link, or invite house pickles. If nobody joins, all 8 house pickles from Pickle TV play with you." :
        (n < 2 ? "You" : n + " players") + (inv ? " and " + pkWord(inv) : "") + " in. Start when you're ready.";
    } else {
      var away = h && !h.here;
      hc.innerHTML = away ? '<button type="button" class="pk-act" id="rstart">Host is away. Start it</button>' : "";
      $("rnote").textContent = "Waiting for " + (h ? h.nick : "the host") + " to start" + (V.game ? " the next game." : " the game.");
    }
    if (V.status === "live") $("rnote").textContent = "";
    if ($("rstart")) $("rstart").onclick = start;
    if (V.game !== shownGame) { shownGame = V.game; lastShown = 0; $("act-area").innerHTML = ""; drawTicket(); }
    drawClaims(); tick(true);
    if (V.status === "done" && V.game && finishedGame < V.game) finish();
  }
  function drawTicket() {
    var t = V.me && V.me.ticket, d = S.get(daubKey(), {}), c = {}, i, h = "";
    if (!t) { $("ticket").innerHTML = '<p class="ph-wait">' + (V.status === "lobby" ? "Your ticket comes when the game starts." : "Your ticket comes with the next game.") + "</p>"; return; }
    for (i = 0; i < count(); i++) c[V.calls[i]] = 1;
    for (i = 0; i < 27; i++) {
      var n = t[i];
      if (!n) { h += '<span class="ph-cell blank" aria-hidden="true"></span>'; continue; }
      h += '<button type="button" class="ph-cell' + (d[n] ? " on" : "") + (c[n] ? " called" : "") + '" data-n="' + n + '" aria-pressed="' + (d[n] ? "true" : "false") + '" aria-label="' + n + (d[n] ? ", daubed" : "") + '">' + n + "</button>";
    }
    $("ticket").innerHTML = h;
  }
  function setHtml(el, h) { if (el.__h !== h) { el.__h = h; el.innerHTML = h; } }   // redraw only on change, so a tap never lands on a replaced button
  function drawClaims() {
    setHtml($("claims"), ORDER.map(function (k) {
      var p = V.game ? prizeOf(k) : null, mine = p && V.me && p.seat === V.me.seat;
      return '<button type="button" data-p="' + k + '" class="' + (k === "full" ? "full " : "") + (mine ? "won" : p ? "lost" : "") + '"' + (p || V.status !== "live" ? ' aria-disabled="true"' : "") + ">" +
        (mine ? "✓ " + NAMES[k] : p ? NAMES[k] + ": " + (p.house ? PKCast.face(p.who, 18) + esc(p.who) : esc(p.who)) : NAMES[k]) + "</button>";
    }).join(""));
  }
  function drawBoard(cnt) {
    var c = {}, h = "", i; for (i = 0; i < cnt; i++) c[V.calls[i]] = 1;   // cnt is 0 before the room loads
    for (i = 1; i <= 90; i++) h += '<span class="' + (c[i] ? "c" : "") + '">' + i + "</span>";
    $("board").innerHTML = h;
  }
  function tick(force) {
    if (!V) return;
    var cnt = count();
    if (V.status === "live" && srvNow() < V.start) {
      var s = Math.ceil((V.start - srvNow()) / 1000);
      $("ball").textContent = s; $("line").textContent = "Eyes down…"; $("meta").textContent = "Game " + V.game + " starts in " + s + " s"; $("lastfew").textContent = "";
      return;
    }
    if (V.status === "lobby" || !V.game) {
      $("ball").textContent = "–"; $("line").textContent = "Room " + CODE; $("meta").textContent = "Waiting to start"; $("lastfew").textContent = ""; if (force) drawBoard(0); return;
    }
    if (cnt !== lastShown || force) {
      lastShown = cnt;
      var n = V.calls[cnt - 1], last = V.calls.slice(Math.max(0, cnt - 6), Math.max(0, cnt - 1)).reverse();
      $("ball").textContent = n || "–"; $("line").textContent = n ? X.say(n) : "";
      $("lastfew").textContent = last.length ? "Before: " + last.join(" · ") : "";
      if (X.auto && V.me && V.me.ticket) { var d = S.get(daubKey(), {}); for (var i = 0; i < cnt; i++) if (ticketNums().indexOf(V.calls[i]) >= 0) d[V.calls[i]] = 1; S.set(daubKey(), d); }
      drawTicket(); drawBoard(cnt);
    }
    $("meta").textContent = V.status === "done" ? "Game " + V.game + " is over" : "Call " + cnt + " of 90 · game " + V.game;
  }
  setInterval(function () { tick(false); }, 250);

  /* ---------- playing ---------- */
  $("ticket").addEventListener("click", function (e) {
    var b = e.target.closest("button.ph-cell"); if (!b || !V) return;
    var n = +b.getAttribute("data-n"), c = V.calls.slice(0, count());
    if (V.status !== "live") { $("tip").textContent = "This game is over. A new ticket comes with the next one."; return; }
    if (c.indexOf(n) < 0) { $("tip").textContent = n + " hasn't been called yet."; return; }
    var d = S.get(daubKey(), {}); if (d[n]) delete d[n]; else d[n] = 1; S.set(daubKey(), d); drawTicket();
  });
  $("claims").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-p]"); if (!b || !V || b.getAttribute("aria-disabled")) return;
    var k = b.getAttribute("data-p"), d = S.get(daubKey(), {});
    var need = k === "five" ? null : k === "full" ? ticketNums() : ticketNums({ top: 0, mid: 1, bot: 2 }[k]);
    var ok = need ? need.every(function (n) { return d[n]; }) : ticketNums().filter(function (n) { return d[n]; }).length >= 5;
    if (!ok) { $("tip").textContent = "Not yet. Daub every number that prize needs, then claim."; return; }
    b.disabled = true; $("tip").textContent = "Claiming " + NAMES[k] + "…";
    call("housie_room_claim", { p_room: CODE, p_token: TOK, p_prize: k }).then(function (r) {
      var p; take(r.view);
      if (r.result === "won") { $("tip").textContent = "🎉 " + NAMES[k] + " is yours!"; S.set("rprizes", S.get("rprizes", 0) + 1); }
      else if (r.result === "taken") { p = prizeOf(k); $("tip").innerHTML = (p ? who(p) : "Someone") + " got " + NAMES[k] + " first." + (p && p.house ? " <q>" + esc(PKCast.line(p.who)) + "</q>" : ""); }
      else if (r.result === "notyet") $("tip").textContent = "The caller hasn't reached that yet. Check your daubs.";
      else $("tip").textContent = "This game is over.";
      b.disabled = false;
    }, function (e2) { b.disabled = false; $("tip").textContent = errText(e2); });
  });
  function start() {
    var b = $("rstart"); if (b) b.disabled = true;
    call("housie_room_start", { p_room: CODE, p_token: TOK, p_ms: +(($("rspeed") || {}).value || 4000) }).then(function (v) { ver = -1; take(v); $("tip").textContent = ""; poll(); },
      function (e) { if (b) b.disabled = false; $("tip").textContent = errText(e); });
  }
  $("rpk").addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-pk]"); if (!b || !isHost() || V.status === "live") return;
    var k = b.getAttribute("data-pk"), cur = (V.pickles || []).slice(), want;
    if (k === "*all") want = PKCast.ALL.slice(); else if (k === "*none") want = [];
    else want = cur.indexOf(k) >= 0 ? cur.filter(function (x) { return x !== k; }) : cur.concat([k]);
    want = PKCast.ALL.filter(function (x) { return want.indexOf(x) >= 0; });
    V.pickles = want; draw();                                // show the change at once, then save it
    call("housie_room_pickles", { p_room: CODE, p_token: TOK, p_names: want }).then(function (v) { take(v); },
      function (e2) { $("tip").textContent = errText(e2); ver = -1; poll(); });
  });
  /* The flat results: who won what (real players first, then house pickles), your prizes, then the usual result card. */
  function finish() {
    finishedGame = V.game;
    var real = V.prizes.filter(function (p) { return !p.house; }), house = V.prizes.filter(function (p) { return p.house; });
    var mine = real.filter(function (p) { return V.me && p.seat === V.me.seat; }).map(function (p) { return NAMES[p.prize].replace(" 🏠", ""); });
    var list = real.concat(house).map(function (p) { return "<li><b>" + esc(NAMES[p.prize].replace(" 🏠", "")) + "</b> " + who(p) + ' <small>call ' + p.call + "</small></li>"; }).join("");
    var playedIt = !!(V.me && V.me.ticket);
    PK.result({ box: "phsb", name: "Pickle Housie", slug: "pickle-housie",
      head: mine.indexOf("Full House") >= 0 ? "Full House!" : mine.length ? "Prizes in the jar!" : "Game " + V.game + " is over",
      big: mine.length + "/5 prizes", sub: mine.length ? "You won: " + mine.join(", ") + "." : (playedIt ? "No prizes for you this time." : "You joined after this game started."),
      line: (mine.indexOf("Full House") >= 0 ? "🏠 Full House" : "🎟 " + mine.length + "/5 prizes") + " in a room of " + V.n,
      again: isHost() ? "Start next game ▸" : "Next game ▸", againSub: isHost() ? "Same room, new tickets" : "When the host starts it",
      onAgain: function () { if (isHost()) start(); } });
    var res = $("act-area").querySelector(".nres");
    if (res && list) res.insertAdjacentHTML("afterbegin", '<p class="nres-h">Who won what</p><ul class="ph-winners">' + list + "</ul>");
  }

  /* ---------- room bar buttons ---------- */
  $("rshare").onclick = function () {
    var url = roomUrl(CODE), txt = "Join my Pickle Housie room " + CODE + " on Pickle Arcade";
    if (navigator.share) { navigator.share({ title: "Pickle Housie", text: txt, url: url }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { $("rnote").textContent = "Link copied. Code " + CODE + "."; },
      function () { $("rnote").textContent = "Share this link: " + url; });
  };
  $("rleave").onclick = function () {
    call("housie_room_leave", { p_room: CODE, p_token: TOK }).then(null, function () {}).then(function () { goRoom(""); });
  };
  $("nickf").onsubmit = function (e) {
    e.preventDefault(); var v = $("nick").value.trim().slice(0, 16);
    if (!v) return; S.set("nick", v); join(v); $("rnote").textContent = "Name saved.";
  };
  function langBtns() { [].forEach.call(document.querySelectorAll(".ph-langs .filter"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === X.lang ? "true" : "false"); }); }
  [].forEach.call(document.querySelectorAll(".ph-langs .filter"), function (b) { b.onclick = function () { X.setLang(b.getAttribute("data-lang")); langBtns(); tick(true); }; });
  function autoBtn() { $("auto").setAttribute("aria-pressed", X.auto ? "true" : "false"); $("auto").textContent = "Auto-daub: " + (X.auto ? "on" : "off"); }
  $("auto").onclick = function () { X.setAuto(!X.auto); autoBtn(); tick(true); };
  langBtns(); autoBtn(); drawBoard(0);
  if (window.HOUSIE_PREVIEW && window.HOUSIE_API.addBots) {   // preview only: fill the room with test players
    bar.insertAdjacentHTML("beforeend", '<p class="ph-rnote">Preview tools: <button type="button" class="filter" id="bots10">Add 10 test players</button> <button type="button" class="filter" id="bots50">Fill to 50</button></p>');
    $("bots10").onclick = function () { window.HOUSIE_API.addBots(CODE, 10); ver = -1; poll(); };
    $("bots50").onclick = function () { window.HOUSIE_API.addBots(CODE, 50); ver = -1; poll(); };
  }
  join();
})();
