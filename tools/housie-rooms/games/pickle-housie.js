/* Pickle Housie. Rounds run on the clock: a new one every 5 minutes, one call every 3 seconds, all 90 numbers, then a 30-second break.
   The call order comes from the round number, so everyone playing at the same moment hears the same calls.
   Each player gets their own random ticket per round (kept in this browser). Prizes: Early Five, the three lines, Full House.
   Three house pickles (pretend players, named as such on the page) play tickets from the round number too. Each claims a prize one call
   after their ticket completes it, so a sharp player who gets there first wins it. Join mid-round and the house pickles
   wait as many calls as you missed, so late joiners can catch up from the called-numbers board. A round ends for you once all 5 prizes are taken. Finishing shares "Pickle Housie · #N" (today's drop) for points.
   Hindi and Telugu call lines need a native speaker's read before we rely on them. */
(function () {
  "use strict";
  var $ = PK.$, S = PK.store("housie"), D = PK.D;
  var ROUND = 300000, CALL = 3000, CALLS = 90, HOUSE = ["Dilly", "Ravi", "Hallie"];   // from the Pickle TV cast (PKCast)
  var ROOMMODE = /[?&#]room=[A-Za-z0-9]{4}/.test(location.search + location.hash);
  var PRIZES = [["five", "Early Five"], ["top", "Top line"], ["mid", "Middle line"], ["bot", "Bottom line"], ["full", "Full House 🏠"]];
  // Pickle calls. Numbers without a line here are read plainly.
  var RHYME = {
    1: ["One lonely gherkin", "अकेला अचार", "ఒంటరి ఊరగాయ"], 2: ["Two in a jar", "जार में दो", "జాడీలో రెండు"],
    7: ["Lucky dill", "लकी अचार", "లక్కీ ఊరగాయ"], 8: ["One fat pickle", "मोटा अचार", "లావు ఊరగాయ"],
    11: ["Two pickle spears", "दो डंडे", "రెండు కర్రలు"], 22: ["Two little ducks in brine", "दो बतख", "రెండు బాతులు"],
    44: ["Four and four, pickle store", "चार चार, अचार", "నాలుగు నాలుగు, ఊరగాయ"], 50: ["Half a century of brine", "आधा शतक", "అర సెంచరీ"],
    66: ["Six and six, pickle mix", "छक्के पे छक्का", "ఆరు ఆరు, ఊరగాయ జోరు"], 77: ["Seven and seven, pickle heaven", "सात सात, अचार की बात", "ఏడు ఏడు, ఊరగాయ జోడు"],
    88: ["Two fat jars", "दो मोटे जार", "రెండు లావు జాడీలు"], 90: ["Top of the jar", "जार के ऊपर", "జాడీ పైన"]
  };
  var WORD = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  var lang = S.get("lang", "en"), auto = S.get("auto", false);
  var cur = null;   // { idx, seq, ticket:{rows:[[n|0 x9] x3]}, daub:{}, won:{}, done }

  function say(n) {
    var li = lang === "hi" ? 1 : lang === "te" ? 2 : 0, rh = RHYME[n];
    if (rh) return rh[li] + ", " + n;
    if (li === 1) return "नंबर " + n;
    if (li === 2) return "నంబర్ " + n;
    return n < 10 ? "On its own, number " + n : WORD[Math.floor(n / 10)] ? (WORD[Math.floor(n / 10)] + " and " + (WORD[n % 10] || "oh") + ", " + n).replace(/^./, function (c) { return c.toUpperCase(); }) : "Number " + n;
  }
  function seqFor(idx) { var a = []; for (var i = 1; i <= 90; i++) a.push(i); return D.shuffle(a, D.rng(D.hash("pickle-housie:" + idx))); }
  function makeTicket(rnd) {
    var R = rnd || Math.random, sh = function (a) { return D.shuffle(a, R); };
    for (var tries = 0; tries < 400; tries++) {
      var cnt = [1, 1, 1, 1, 1, 1, 1, 1, 1], extra = 6;
      while (extra) { var c = Math.floor(R() * 9); if (cnt[c] < 3) { cnt[c]++; extra--; } }
      var rows = [[0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0]], per = [0, 0, 0], ok = true;
      var order = sh([0, 1, 2, 3, 4, 5, 6, 7, 8]).sort(function (a, b) { return cnt[b] - cnt[a]; });
      for (var k = 0; k < 9 && ok; k++) {
        var col = order[k], lo = col === 0 ? 1 : col * 10, hi = col === 8 ? 90 : col * 10 + 9, pool = [];
        for (var v = lo; v <= hi; v++) pool.push(v);
        var nums = sh(pool).slice(0, cnt[col]).sort(function (a, b) { return a - b; });
        var rowsFree = [0, 1, 2].filter(function (r) { return per[r] < 5; });
        if (rowsFree.length < cnt[col]) { ok = false; break; }
        var pick = sh(rowsFree).sort(function (a, b) { return per[a] - per[b]; }).slice(0, cnt[col]).sort();
        pick.forEach(function (r, j) { rows[r][col] = nums[j]; per[r]++; });
      }
      if (ok && per[0] === 5 && per[1] === 5 && per[2] === 5) return rows;
    }
    return null;
  }
  function now() { return Date.now(); }
  // When each house pickle would claim each prize: one call after their ticket completes it. Same for every player in a round.
  function houseFor(idx, seq) {
    var at = {}, rr = D.rng(D.hash("pickle-housie:house:" + idx));
    HOUSE.forEach(function (name) {
      var t = makeTicket(rr), pos = function (n) { return seq.indexOf(n) + 1; };
      var rows = t.map(function (row) { return row.filter(Boolean).map(pos).sort(function (a, b) { return a - b; }); });
      var all = rows[0].concat(rows[1], rows[2]).sort(function (a, b) { return a - b; });
      var done = { five: all[4], top: rows[0][4], mid: rows[1][4], bot: rows[2][4], full: all[14] };
      for (var k in done) if (!at[k] || done[k] + 1 < at[k].call) at[k] = { call: done[k] + 1, who: name };
    });
    return at;
  }
  function phase(t) {                           // where the clock is: { idx, calling, count, nextCall, breakLeft }
    var idx = Math.floor(t / ROUND), el = t - idx * ROUND;
    if (el < CALLS * CALL) return { idx: idx, calling: true, count: Math.floor(el / CALL) + 1, nextIn: CALL - (el % CALL) };
    return { idx: idx, calling: false, count: CALLS, breakLeft: ROUND - el };
  }
  function load(idx) {
    var saved = S.get("round", null);
    if (saved && saved.idx === idx) cur = saved;
    else { var ph0 = phase(now()); cur = { idx: idx, ticket: makeTicket(), daub: {}, won: {}, done: false, join: ph0.idx === idx && ph0.calling ? ph0.count - 1 : 0 }; save(); }
    cur.seq = seqFor(idx); cur.house = houseFor(idx, cur.seq); cur.lost = cur.lost || {};
    drawTicket(); drawClaims();
  }
  function save() { var c = {}; for (var k in cur) if (k !== "seq" && k !== "house") c[k] = cur[k]; S.set("round", c); }
  function calledSet(count) { var s = {}; for (var i = 0; i < count; i++) s[cur.seq[i]] = 1; return s; }
  function nums(rowIdx) { var out = []; cur.ticket.forEach(function (row, r) { if (rowIdx == null || r === rowIdx) row.forEach(function (n) { if (n) out.push(n); }); }); return out; }

  function drawTicket() {
    var h = "", called = cur.idx === phase(now()).idx ? calledSet(phase(now()).count) : {};
    cur.ticket.forEach(function (row, r) {
      row.forEach(function (n, c) {
        if (!n) { h += '<span class="ph-cell blank" aria-hidden="true"></span>'; return; }
        var cls = "ph-cell" + (cur.daub[n] ? " on" : "") + (called[n] ? " called" : "");
        h += '<button type="button" class="' + cls + '" data-n="' + n + '" aria-pressed="' + (cur.daub[n] ? "true" : "false") + '" aria-label="' + n + (cur.daub[n] ? ", daubed" : "") + '">' + n + "</button>";
      });
    });
    $("ticket").innerHTML = h;
  }
  function drawClaims() {
    $("claims").innerHTML = PRIZES.map(function (p) {
      var w = cur.won[p[0]], l = cur.lost[p[0]];
      return '<button type="button" data-p="' + p[0] + '" class="' + (p[0] === "full" ? "full " : "") + (w ? "won" : l ? "lost" : "") + '"' + (w || l ? ' aria-disabled="true"' : "") + ">" +
        (w ? "✓ " + p[1] : l ? p[1] + ": " + PKCast.face(l, 18) + l : p[1]) + "</button>";
    }).join("");
  }
  function claim(p) {
    if (cur.won[p] || cur.lost[p] || cur.done) return;
    var need = p === "five" ? null : p === "top" ? nums(0) : p === "mid" ? nums(1) : p === "bot" ? nums(2) : nums();
    var daubed = nums().filter(function (n) { return cur.daub[n]; });
    var ok = need ? need.every(function (n) { return cur.daub[n]; }) : daubed.length >= 5;
    if (!ok) { $("tip").textContent = "Not yet. Daub every number that prize needs, then claim."; return; }
    cur.won[p] = 1; save(); drawClaims();
    S.set("prizes", S.get("prizes", 0) + 1); showBest();
    $("tip").textContent = "🎉 " + PRIZES.filter(function (x) { return x[0] === p; })[0][1] + " is yours!";
    checkDone();
  }
  function checkDone() { if (PRIZES.every(function (p) { return cur.won[p[0]] || cur.lost[p[0]]; })) finish(); }
  function houseMoves(count) {                  // house pickles take any prize they reach first
    var changed = false;
    PRIZES.forEach(function (p) { var h = cur.house[p[0]]; if (h && !cur.won[p[0]] && !cur.lost[p[0]] && count >= h.call + (cur.join || 0)) { cur.lost[p[0]] = h.who; changed = true;
      $("tip").innerHTML = PKCast.tag(h.who, 22) + " claimed " + p[1].replace(" 🏠", "") + '. <q>' + PKCast.line(h.who) + "</q>"; } });
    if (changed) { save(); drawClaims(); checkDone(); }
  }
  function tapNum(n) {
    var ph = phase(now());
    if (cur.done) { $("tip").textContent = "You're done this round. A new ticket comes with the next one."; return; }
    if (cur.idx !== ph.idx || !ph.calling) { $("tip").textContent = "This round hasn't started yet. Hang on for the first call."; return; }
    if (!calledSet(ph.count)[n]) { $("tip").textContent = n + " hasn't been called yet."; return; }
    cur.daub[n] = cur.daub[n] ? 0 : 1; if (!cur.daub[n]) delete cur.daub[n];
    save(); drawTicket();
  }
  function finish() {
    if (cur.done) return;
    cur.done = true; save();
    var won = PRIZES.filter(function (p) { return cur.won[p[0]]; }).map(function (p) { return p[1].replace(" 🏠", ""); });
    var ph = phase(now()), wait = ph.calling ? ROUND - (now() - ph.idx * ROUND) : ph.breakLeft;
    PK.result({ box: "phsb", name: "Pickle Housie", slug: "pickle-housie",
      head: cur.won.full ? "Full House!" : won.length ? "Prizes in the jar!" : "The house pickles got there first!", big: won.length + "/5 prizes",
      sub: won.length ? "You won: " + won.join(", ") + "." : "No prizes this time. Claim fast: a new round starts every 5 minutes.",
      line: (cur.won.full ? "🏠 Full House" : "🎟 " + won.length + "/5 prizes"),
      again: "Next round ▸", againSub: "Starts in about " + Math.max(1, Math.round(wait / 60000)) + " min", onAgain: function () {} });
  }
  function update() {
    var ph = phase(now()), want = ph.calling ? ph.idx : ph.idx + 1;
    if (!cur) load(want);
    if (cur.idx <= ph.idx && !cur.done && !(cur.idx === ph.idx && ph.calling)) finish();   // round over (or slept through)
    if (cur.idx < want && cur.done) load(want);
    var live = cur.idx === ph.idx && ph.calling;
    if (live) {
      var n = cur.seq[ph.count - 1], last = cur.seq.slice(Math.max(0, ph.count - 6), ph.count - 1).reverse();
      if ($("ball").textContent !== String(n)) {
        $("ball").textContent = n; $("line").textContent = say(n);
        $("lastfew").textContent = last.length ? "Before: " + last.join(" · ") : "";
        if (auto && !cur.done) nums().forEach(function (x) { if (calledSet(ph.count)[x]) cur.daub[x] = 1; });
        drawTicket(); drawBoard(ph.count); save();
      }
      if (!cur.done) houseMoves(ph.count);
      $("meta").textContent = "Call " + ph.count + " of " + CALLS + (cur.done ? " · you're done this round" : "");
    } else {
      var wait = cur.idx === ph.idx ? 0 : (ph.calling ? 0 : ph.breakLeft), s = Math.ceil(wait / 1000);
      $("ball").textContent = "–"; $("line").textContent = "Next round in " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
      $("meta").textContent = "Your new ticket is ready below"; $("lastfew").textContent = "";
      if ($("board").childElementCount) drawBoard(0);
    }
  }
  function drawBoard(count) {
    var c = count ? calledSet(count) : {}, h = "";
    for (var i = 1; i <= 90; i++) h += '<span class="' + (c[i] ? "c" : "") + '">' + i + "</span>";
    $("board").innerHTML = h;
  }
  function setLang(l) {
    lang = l; S.set("lang", l);
    [].forEach.call(document.querySelectorAll(".ph-langs .filter"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === l ? "true" : "false"); });
    $("ball").textContent = ""; update();
  }
  function showBest() { PK.chip(S.get("prizes", 0)); }

  window.PHX = { say: say, get lang() { return lang; }, get auto() { return auto; }, setLang: function (l) { lang = l; S.set("lang", l); }, setAuto: function (v) { auto = v; S.set("auto", v); } };
  if (ROOMMODE) return;   // pickle-housie-rooms.js runs this page
  $("ticket").addEventListener("click", function (e) { var b = e.target.closest("button.ph-cell"); if (b) tapNum(+b.getAttribute("data-n")); });
  $("claims").addEventListener("click", function (e) { var b = e.target.closest("button[data-p]"); if (b) claim(b.getAttribute("data-p")); });
  [].forEach.call(document.querySelectorAll(".ph-langs .filter"), function (b) { b.onclick = function () { setLang(b.getAttribute("data-lang")); }; });
  $("auto").onclick = function () { auto = !auto; S.set("auto", auto); this.setAttribute("aria-pressed", auto ? "true" : "false"); this.textContent = "Auto-daub: " + (auto ? "on" : "off"); $("ball").textContent = ""; update(); };
  $("auto").setAttribute("aria-pressed", auto ? "true" : "false"); $("auto").textContent = "Auto-daub: " + (auto ? "on" : "off");
  $("houseTags").innerHTML = HOUSE.map(function (n) { return PKCast.tag(n, 22); }).join(" ");
  drawBoard(0); setLang(lang); showBest();
  setInterval(update, 250);
  window.__housie = { phase: phase, get cur() { return cur; }, claim: claim, tapNum: tapNum, update: update };
})();
