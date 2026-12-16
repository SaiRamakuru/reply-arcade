/* Stand-in for the housie_room_* database functions, for the private preview and tests. Same rules as rooms.sql:
   server clock calls, tickets made here, first valid claim wins, house pickles the host invited (all 8 when one real player starts with none invited).
   Test players (bots) can fill a room: each claims a prize 1 to 4 calls after their ticket completes it. Keeps everything in memory. */
function makeHousieMock(opts) {
  "use strict";
  opts = opts || {};
  var rooms = {}, now = opts.now || function () { return Date.now(); };
  if (opts.store) try { rooms = JSON.parse(opts.store.getItem("housie-mock") || "{}"); } catch (e) { rooms = {}; }
  function persist() { if (opts.store) try { opts.store.setItem("housie-mock", JSON.stringify(rooms)); } catch (e) {} }
  var NAMES = ["Dilly", "Gerry", "Bea", "Dylan", "Ravi", "Hallie", "Vince", "Pip"], PZ = ["five", "top", "mid", "bot", "full"];
  var BOTN = ["Neha", "Arya", "Sandeep", "Priya", "Kiran", "Ammu", "Raju", "Lakshmi", "Vikram", "Divya", "Sameer", "Anu", "Rohit", "Meera", "Teja", "Swathi", "Bunny", "Chintu", "Pinky", "Babloo"];
  function err(m) { return Promise.reject({ message: m }); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }
  function ticket() {
    var t, used, r, c;
    do { t = []; used = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (r = 0; r < 27; r++) t.push(0);
      for (r = 0; r < 3; r++) shuffle(range(0, 8)).slice(0, 5).forEach(function (c) { t[r * 9 + c] = 1; used[c]++; });
    } while (used.indexOf(0) >= 0);
    for (c = 0; c < 9; c++) {
      var nums = shuffle(range(c === 0 ? 1 : c * 10, c === 8 ? 90 : c * 10 + 9)).slice(0, used[c]).sort(function (a, b) { return a - b; }), i = 0;
      for (r = 0; r < 3; r++) if (t[r * 9 + c]) t[r * 9 + c] = nums[i++];
    }
    return t;
  }
  function need(t, p) { return t.map(function (n, i) { return (n && (p === "five" || p === "full" || (p === "top" && i < 9) || (p === "mid" && i >= 9 && i < 18) || (p === "bot" && i >= 18))) ? n : 0; }).filter(Boolean); }
  function doneAt(t, seq, p) {
    var pos = need(t, p).map(function (n) { return seq.indexOf(n) + 1; }).sort(function (a, b) { return a - b; });
    return p === "five" ? pos[4] : pos[pos.length - 1];
  }
  function cnt(R) { if (R.status === "lobby" || !R.start || now() < R.start) return 0; return Math.min(90, Math.floor((now() - R.start) / R.ms) + 1); }
  function nick(s) { return String(s || "").replace(/[<>&"'`\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, 16); }
  function seatOf(R, tok) { for (var k in R.seats) if (R.seats[k].tok === tok) return +k; return null; }
  function settle(R) {
    if (R.status !== "live") return;
    var c = cnt(R), ch = false;
    Object.keys(R.house || {}).forEach(function (p) { var h = R.house[p]; if (h.call <= c && !R.prizes[p]) { R.prizes[p] = { prize: p, who: h.who, seat: null, house: true, call: h.call, at: now() }; ch = true; } });
    // test players claim 1-4 calls after their ticket has the prize
    Object.keys(R.seats).forEach(function (k) { var s = R.seats[k]; if (!s.bot || s.tgame !== R.game) return;
      PZ.forEach(function (p) { if (!R.prizes[p] && s.delay[p] != null && doneAt(s.ticket, R.seq, p) + s.delay[p] <= c) { R.prizes[p] = { prize: p, who: s.nick, seat: +k, house: false, call: c, at: now() }; ch = true; } }); });
    if (Object.keys(R.prizes).length >= 5 || now() > R.start + 90 * R.ms + 20000) { R.status = "done"; ch = true; }
    if (ch) R.ver++;
  }
  function view(R, me, v) {
    var c = cnt(R), s = R.seats[me];
    return JSON.parse(JSON.stringify({ room: R.room, v: R.ver, now: now(), status: R.status, game: R.game, start: R.start, ms: R.ms, count: c,
      calls: R.status === "lobby" || !R.seq ? [] : R.seq.slice(0, Math.min(90, c + 1)), house: !!R.house, host: R.host,
      pickles: R.pickles || [], playing: R.house ? R.hplay || [] : [],
      me: s ? { seat: me, nick: s.nick, ticket: s.tgame === R.game && R.game > 0 ? s.ticket : null } : null,
      n: Object.keys(R.seats).length,
      players: v !== R.ver ? Object.keys(R.seats).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { var x = R.seats[k]; return { seat: k, nick: x.nick, here: x.bot || now() - x.seen < 30000 }; }) : null,
      prizes: PZ.map(function (p) { return R.prizes[p]; }).filter(Boolean).sort(function (a, b) { return a.call - b.call || a.at - b.at; }).map(function (p) { return { prize: p.prize, who: p.who, seat: p.seat, house: p.house, call: p.call }; }) }));
  }
  function addSeat(R, tok, nk, bot) {
    var n = Object.keys(R.seats).length; if (n >= 50) return null;
    var me = range(1, 50).filter(function (x) { return !R.seats[x]; })[0], base = nk || "Pickle " + me, name = base, i = 1;
    var taken = function (x) { return Object.keys(R.seats).some(function (k) { return R.seats[k].nick.toLowerCase() === x.toLowerCase(); }); };
    while (taken(name)) { i++; name = base.slice(0, 13) + " " + i; }
    R.seats[me] = { tok: tok, nick: name, ticket: R.status === "live" ? ticket() : null, tgame: R.status === "live" ? R.game : 0, seen: now(), bot: !!bot,
      delay: { five: 1 + Math.floor(Math.random() * 4), top: 1 + Math.floor(Math.random() * 4), mid: 1 + Math.floor(Math.random() * 4), bot: 1 + Math.floor(Math.random() * 4), full: 1 + Math.floor(Math.random() * 4) } };
    R.ver++; return me;
  }
  var fns = {
    housie_room_create: function (b) {
      if (String(b.p_token || "").length < 16) return err("Bad request");
      var abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", code; do { code = ""; for (var i = 0; i < 4; i++) code += abc[Math.floor(Math.random() * abc.length)]; } while (rooms[code]);
      var R = rooms[code] = { room: code, host: 1, ver: 0, game: 0, status: "lobby", seq: null, start: null, ms: 4000, house: null, seats: {}, prizes: {} };
      addSeat(R, b.p_token, nick(b.p_nick)); return view(R, 1, -1);
    },
    housie_room_join: function (b) {
      var R = rooms[String(b.p_room || "").toUpperCase()]; if (!R) return err("No such room");
      var me = seatOf(R, b.p_token), nk = nick(b.p_nick);
      if (me == null) { me = addSeat(R, b.p_token, nk); if (me == null) return err("Room is full (50 players)"); }
      else { var s = R.seats[me]; if (nk) s.nick = nk; s.seen = now(); if (R.status === "live" && s.tgame !== R.game) { s.ticket = ticket(); s.tgame = R.game; } R.ver++; }
      return view(R, me, -1);
    },
    housie_room_state: function (b) {
      var R = rooms[String(b.p_room || "").toUpperCase()]; if (!R) return err("No such room");
      var me = seatOf(R, b.p_token); if (me == null) return err("Not in this room");
      settle(R); R.seats[me].seen = now(); return view(R, me, b.p_ver);
    },
    housie_room_start: function (b) {
      var R = rooms[String(b.p_room || "").toUpperCase()]; if (!R) return err("No such room");
      var me = seatOf(R, b.p_token); if (me == null) return err("Not in this room");
      settle(R);
      if (me !== R.host) { var h = R.seats[R.host]; if (h && now() - h.seen < 90000) return err("Only the host can start"); R.host = me; }
      if (R.status === "live") return err("A game is already on");
      R.seq = shuffle(range(1, 90)); R.ms = [3000, 4000, 5000, 6000].indexOf(+b.p_ms) >= 0 ? +b.p_ms : 4000;
      var real = Object.keys(R.seats).filter(function (k) { return R.seats[k].bot || now() - R.seats[k].seen < 120000; }).length;
      R.house = null;
      var play = (R.pickles || []).length ? R.pickles.slice() : real < 2 ? NAMES.slice() : []; R.hplay = play;
      if (play.length) { R.house = {}; shuffle(play.slice()).forEach(function (nm) { var t = ticket(); PZ.forEach(function (p) { var d = doneAt(t, R.seq, p) + 2; if (d <= 90 && (!R.house[p] || d < R.house[p].call)) R.house[p] = { call: d, who: nm }; }); }); }
      R.game++; R.status = "live"; R.start = now() + 6000; R.prizes = {}; R.ver++;
      Object.keys(R.seats).forEach(function (k) { R.seats[k].ticket = ticket(); R.seats[k].tgame = R.game; });
      return view(R, me, -1);
    },
    housie_room_pickles: function (b) {
      var R = rooms[String(b.p_room || "").toUpperCase()]; if (!R) return err("No such room");
      var me = seatOf(R, b.p_token); if (me == null) return err("Not in this room");
      settle(R);
      if (me !== R.host) return err("Only the host can invite house pickles");
      if (R.status === "live") return err("Invite house pickles between games");
      var want = b.p_names || []; R.pickles = NAMES.filter(function (n) { return want.indexOf(n) >= 0; }); R.ver++; R.seats[me].seen = now();
      return view(R, me, -1);
    },
    housie_room_claim: function (b) {
      var R = rooms[String(b.p_room || "").toUpperCase()]; if (!R) return err("No such room");
      var me = seatOf(R, b.p_token); if (me == null) return err("Not in this room");
      settle(R);
      var s = R.seats[me], c = cnt(R), p = b.p_prize, res;
      if (R.status !== "live") res = "over"; else if (R.prizes[p]) res = "taken"; else if (s.tgame !== R.game) res = "noticket";
      else if (doneAt(s.ticket, R.seq, p) > c) res = "notyet";
      else { R.prizes[p] = { prize: p, who: s.nick, seat: me, house: false, call: c, at: now() }; R.ver++; res = "won"; settle(R); }
      s.seen = now(); return { result: res, view: view(R, me, -1) };
    },
    housie_room_leave: function (b) {
      var R = rooms[String(b.p_room || "").toUpperCase()]; if (!R) return { ok: true };
      var me = seatOf(R, b.p_token); if (me == null) return { ok: true };
      delete R.seats[me]; var left = Object.keys(R.seats).map(Number).sort(function (a, b) { return a - b; });
      if (!left.length) delete rooms[R.room]; else { if (R.host === me) R.host = left[0]; R.ver++; }
      return { ok: true };
    }
  };
  function api(fn, body) {
    return new Promise(function (ok, no) { setTimeout(function () { try { Promise.resolve(fns[fn](body)).then(function (v) { persist(); ok(v); }, no); } catch (e) { no({ message: String(e) }); } }, opts.lag == null ? 80 : opts.lag); });
  }
  api.addBots = function (code, k) {
    var R = rooms[String(code).toUpperCase()]; if (!R) return 0; var added = 0;
    for (var i = 0; i < k; i++) { if (addSeat(R, "bot-" + Math.random().toString(36).slice(2) + "xxxxxxxxxxxxxxxx", BOTN[i % BOTN.length] + (i >= BOTN.length ? " " + Math.floor(i / BOTN.length + 1) : ""), true) == null) break; added++; }
    persist(); return added;
  };
  api.rooms = rooms; api.doneAt = doneAt;
  return api;
}
if (typeof module !== "undefined") module.exports = makeHousieMock;
