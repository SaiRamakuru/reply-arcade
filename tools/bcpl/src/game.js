/* Book Cricket Premier League (BCPL). Evergreen, not a drop: a season is yours until you finish it.
   You captain one of 10 teams. League: 5 rounds, every team plays each round (the computer's games are flipped by the same notebook).
   Top 4 go to the playoffs: Qualifier 1 (1v2), Eliminator (3v4), Qualifier 2, Final. 2 overs and 3 wickets a side. You always chase.
   Flip: the left page is even, so its last digit is 0 out, 2/4/6 runs, or 8 a no-ball (1 run, ball doesn't count, next ball is a FREE HIT:
   a 0 on a free hit is a dot ball, not out). A tied match goes to a super over (6 balls, 2 wickets). Tied again: more fours and sixes wins.
   Points (PicklePoints.bcpl): a Premier season costs 2, taken on your first flip. Playoffs: 2 back. Trophy: +5 more. Friendly seasons are free.
   Play a friend: online rooms (bcpl_room_* in Supabase, the server flips every page, 30 s a turn, then the computer flips) or pass and play.
   Both use the same rules as the database's bcpl_apply, written once more below as apply(). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var S = {
    get: function (k, d) { try { var v = localStorage.getItem("bcpl:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("bcpl:" + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem("bcpl:" + k); } catch (e) {} }
  };
  var LIVE = /(^|\.)pickle-arcade\.com$/.test(location.hostname);
  var RPC = "https://qkvxzcrpgxivuvzptwzq.supabase.co/rest/v1/rpc/", KEY = "sb_publishable_FcDEuF1AOC5HgzFGrEUmdA_giruVnns";
  var SITE = "https://pickle-arcade.com/bcpl/";
  var REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ord(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  /* ---- the 10 teams: city parodies, no real team names, colours or logos ---- */
  var TEAMS = [
    { id: "cfk", name: "Chennai Filter Kaapis", short: "Kaapis", code: "CFK", c: ["#F2B705", "#6B3E12"], line: "Strong decoction, stronger batting." },
    { id: "mld", name: "Mumbai Local Danglers", short: "Danglers", code: "MLD", c: ["#2563EB", "#E5E7EB"], line: "Hanging on till the last ball." },
    { id: "btj", name: "Bengaluru Traffic Jammers", short: "Jammers", code: "BTJ", c: ["#DC2626", "#111111"], line: "Slow start. Very, very slow start." },
    { id: "kro", name: "Kolkata Rosogolla Rollers", short: "Rollers", code: "KRO", c: ["#7C3AED", "#FDE68A"], line: "Sweet timing, soft hands." },
    { id: "hbb", name: "Hyderabad Biryani Bosses", short: "Bosses", code: "HBB", c: ["#F97316", "#1F2937"], line: "Slow cooked on dum. Served with sixes." },
    { id: "dcb", name: "Delhi Chhole Bhature Busters", short: "Busters", code: "DCB", c: ["#1D4ED8", "#EF4444"], line: "Heavy hitters, heavier lunch." },
    { id: "rdc", name: "Rajasthan Desert Coolers", short: "Coolers", code: "RDC", c: ["#EC4899", "#38BDF8"], line: "Keeping it cool at 45 degrees." },
    { id: "pmm", name: "Punjab Makhan Maharajas", short: "Maharajas", code: "PMM", c: ["#B91C1C", "#FCD34D"], line: "Extra butter on every shot." },
    { id: "lpa", name: "Lucknow Pehle Aap XI", short: "Pehle Aap", code: "LPA", c: ["#0891B2", "#F59E0B"], line: "After you. No, after you. Run out." },
    { id: "gtt", name: "Gujarat Thepla Travellers", short: "Travellers", code: "GTT", c: ["#0F766E", "#FDE047"], line: "Packed snacks for a five-day Test." }
  ];
  var BY = {}; TEAMS.forEach(function (t) { BY[t.id] = t; });
  function jers(t) { return '<span class="jers" aria-hidden="true" style="background:linear-gradient(135deg,' + t.c[0] + " 0 58%," + t.c[1] + ' 58%)">' + t.code + "</span>"; }

  /* ---- the rules (same as public.bcpl_apply in the database) ---- */
  function inn(bat, so, tgt) { return { bat: bat, so: so, B: so ? 6 : 12, W: so ? 2 : 3, tgt: tgt, pages: [], auto: [], runs: 0, wk: 0, legal: 0, fh: false }; }
  function newMatch(first) { return { phase: "play", first: first, turn: first, inns: [inn(first, false, null)], winner: null, how: null }; }
  function page() { return 2 * (1 + rnd(99)); }               // left pages 2..198
  function apply(m, p, auto) {
    var I = m.inns[m.inns.length - 1], d = p % 10;
    if (d === 8) { I.runs += 1; I.fh = true; }
    else if (d === 0) { I.legal++; if (I.fh) I.fh = false; else I.wk++; }
    else { I.runs += d; I.legal++; I.fh = false; }
    I.pages.push(p); I.auto.push(!!auto);
    if (!(I.wk >= I.W || I.legal >= I.B || (I.tgt != null && I.runs >= I.tgt))) return m;
    if (I.tgt == null) { m.inns.push(inn(1 - I.bat, I.so, I.runs + 1)); m.turn = 1 - I.bat; return m; }
    if (I.runs >= I.tgt) { m.phase = "done"; m.winner = I.bat; m.how = I.so ? "super" : "chase"; m.turn = null; return m; }
    if (I.runs < I.tgt - 1) { m.phase = "done"; m.winner = 1 - I.bat; m.how = I.so ? "super" : "defend"; m.turn = null; return m; }
    if (!I.so) { m.inns.push(inn(I.bat, true, null)); m.turn = I.bat; return m; }
    var b = [0, 0];
    m.inns.forEach(function (x) { x.pages.forEach(function (q) { if (q % 10 === 4 || q % 10 === 6) b[x.bat]++; }); });
    m.phase = "done"; m.winner = b[0] > b[1] ? 0 : b[1] > b[0] ? 1 : null; m.how = "boundaries"; m.turn = null; return m;
  }
  function simMatch() { var m = newMatch(0); while (m.phase === "play") apply(m, page(), true); return m; }
  function overs(l) { return Math.floor(l / 6) + "." + (l % 6); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* How a result reads. side = the seat you want named first ("won by"); teams = {0: team, 1: team}. */
  function margin(m) {
    var I = m.inns[m.inns.length - 1];
    if (m.how === "chase") return "by " + (I.W - I.wk) + " wicket" + (I.W - I.wk === 1 ? "" : "s");
    if (m.how === "defend") { var r = I.tgt - 1 - I.runs; return "by " + r + " run" + (r === 1 ? "" : "s"); }
    if (m.how === "super") return "in the super over";
    return m.winner == null ? "" : "on boundaries after two ties";
  }

  /* ---- commentary ---- */
  var LINES = {
    0: ["OUT! The page ends in zero. Walk back to your bench.", "Gone! Zero on the page, and the class goes quiet.", "OUT. The notebook has spoken.", "Bowled him! That zero was waiting."],
    2: ["Quick two while the teacher writes on the board.", "Pushed into the gap. Two runs.", "Two, and a sneaky look at the clock.", "Nudged and run hard. Two."],
    4: ["FOUR! Past the water bottle at point.", "FOUR! Through the gap between two benches.", "FOUR! Even the back bench is clapping.", "Cracking shot. FOUR."],
    6: ["SIX! Over the blackboard and out of the window!", "SIX! That one landed in the next classroom.", "SIX! Somebody fetch the ball from the canteen.", "Massive. SIX!"],
    8: ["No-ball! A free run, and the next ball is a FREE HIT.", "Overstepped! One extra, and a free hit is coming.", "No-ball. Free run, free hit."],
    fh: ["Free hit! The zero doesn't count. Dot ball, still in.", "Zero on a free hit. Nobody can be out. Phew.", "Saved by the free hit! Just a dot ball."]
  };
  var FLAVOUR = {
    cfk: "Kaapis take a sip between overs.", mld: "Danglers squeeze one more run onto the train.", btj: "Jammers inch forward. Honk honk.",
    kro: "Rollers keep it sweet and simple.", hbb: "Bosses lift the lid. Something's cooking.", dcb: "Busters ordered extra bhature for this.",
    rdc: "Coolers stay chilled in the heat.", pmm: "Maharajas add another dollop of butter.", lpa: "Pehle Aap XI insist the other team goes first.", gtt: "Travellers unpack another thepla."
  };
  function pick(a) { return a[rnd(a.length)]; }
  function lineFor(d, wasFh) { return d === 0 && wasFh ? pick(LINES.fh) : pick(LINES[d]); }
  function cls(d, wasFh) { return d === 0 && !wasFh ? "bad" : d === 0 ? "ok" : d === 4 || d === 6 ? "big" : ""; }

  /* ---- the view: scoreboard rows, need line, notebook ---- */
  function chips(I) {
    var h = "", fh = false;
    I.pages.forEach(function (p, i) {
      var d = p % 10, a = I.auto[i] ? " au" : "", t = I.auto[i] ? ' title="Computer flip"' : "";
      if (d === 0) h += fh ? '<i class="fh' + a + '"' + t + ">0</i>" : '<i class="w' + a + '"' + t + ">W</i>";
      else if (d === 8) h += '<i class="nb' + a + '"' + t + ">nb</i>";
      else h += '<i class="r' + d + a + '"' + t + ">" + d + "</i>";
      fh = d === 8;
    });
    return h;
  }
  function who(t, seat, me, nicks) {
    var n = nicks && nicks[seat] ? " <small>" + esc(nicks[seat]) + "</small>" : "";
    return esc(t.name) + (seat === me ? " <small>(you)</small>" : "") + n;
  }
  function render(m, sides, me, opts) {
    opts = opts || {};
    $("fx").textContent = opts.fx || "";
    var rows = "";
    m.inns.forEach(function (I, i) {
      var t = sides[I.bat], cur = m.phase === "play" && i === m.inns.length - 1;
      rows += '<div class="inn' + (cur ? " cur" : "") + '">' + jers(t) + '<span class="nm">' + (I.so ? "<small>Super over · </small>" : "") + who(t, I.bat, me, opts.nicks) +
        '</span><span class="sc">' + I.runs + "/" + I.wk + " <small>(" + overs(I.legal) + ")</small></span>" +
        '<span class="balls" aria-label="Balls">' + chips(I) + "</span></div>";
    });
    if (m.inns.length === 1) {
      var o = 1 - m.inns[0].bat, t2 = sides[o];
      rows += '<div class="inn">' + jers(t2) + '<span class="nm">' + who(t2, o, me, opts.nicks) + '</span><span class="sc"><small>yet to bat</small></span></div>';
    }
    $("inns").innerHTML = rows;
    var need = "";
    if (m.phase === "play") {
      var I = m.inns[m.inns.length - 1], bt = sides[I.bat], left = I.B - I.legal, you = I.bat === me;
      if (I.tgt != null) need = (you ? "You need " : esc(bt.short) + " need ") + "<b>" + Math.max(0, I.tgt - I.runs) + "</b> off <b>" + left + "</b> ball" + (left === 1 ? "" : "s");
      else need = (I.so ? "Super over! " : "") + (you ? "You're batting first" : esc(bt.short) + " batting first") + " · <b>" + left + "</b> ball" + (left === 1 ? "" : "s") + " left";
      if (I.fh) need += ' · <span class="tick">Free hit!</span>';
      if (opts.extra) need += " · " + opts.extra;
    } else if (opts.done) need = opts.done;
    $("need").innerHTML = need;
  }
  function showPages(left, mark) {
    var s = String(left), last = s.slice(-1), head = s.slice(0, -1);
    $("pl").innerHTML = mark ? head + '<span class="ld' + (last === "0" ? " out" : "") + '">' + last + "</span>" : s;
    $("pr").textContent = left + 1;
  }
  function blankPages() { $("pl").textContent = "–"; $("pr").textContent = "–"; }
  function comm(html) { $("comm").innerHTML = html; }
  // A quick page riffle, then the real page. cb runs once it lands.
  function riffle(p, cb, fast) {
    var k = 0, n = REDUCE ? 0 : fast ? 2 : 6;
    (function spin() {
      if (k++ < n) { showPages(page(), false); setTimeout(spin, 50); return; }
      showPages(p, true); cb();
    })();
  }
  function lastBall(m) {
    var I = null, i, j;
    for (i = m.inns.length - 1; i >= 0; i--) if (m.inns[i].pages.length) { I = m.inns[i]; break; }
    if (!I) return null;
    j = I.pages.length - 1;
    return { p: I.pages[j], auto: I.auto[j], fh: j > 0 && I.pages[j - 1] % 10 === 8, bat: I.bat };
  }
  function ballLine(b, sides, me, autoNote) {
    var d = b.p % 10, line = lineFor(d, b.fh);
    if (b.bat !== me && rnd(4) === 0 && d !== 0) line += " " + FLAVOUR[sides[b.bat].id];
    if (autoNote && b.auto) line = "Time ran out, so the computer flipped. " + line;
    var c = cls(d, b.fh);
    return c ? '<span class="' + c + '">' + esc(line) + "</span>" : esc(line);
  }
  function setFlip(label, sub, on, handler) {
    var a = $("act-area");
    a.innerHTML = '<button type="button" class="btn" id="flip">' + label + (sub ? '<span class="t">' + sub + "</span>" : "") + "</button>";
    $("flip").disabled = !on; $("book").disabled = !on;
    $("flip").onclick = handler; $("book").onclick = on ? handler : null;
  }

  /* ================= THE SEASON (single player) ================= */
  var PP = function () { return window.PicklePoints; };
  var bal = null;                                  // last known Pickle Points balance
  var s;                                           // the season
  var mode = "season";                             // or "friend"

  function roundsOf(ids) {                         // circle method: 9 rounds where every team plays once a round
    var n = ids.length, a = ids.slice(), out = [];
    for (var r = 0; r < n - 1; r++) {
      var pr = []; for (var i = 0; i < n / 2; i++) pr.push([a[i], a[n - 1 - i]]);
      out.push(pr); a.splice(1, 0, a.pop());
    }
    return out;
  }
  function newSeason(team) {
    var rr = shuffle(roundsOf(shuffle(TEAMS.map(function (t) { return t.id; })))).slice(0, 5);
    var n = S.get("seasons", 0) + 1; S.set("seasons", n);
    return { v: 1, no: n, team: team, want: S.get("want", "premier"), entry: null, paidMode: null, started: false,
      round: 0, sched: rr, res: [], po: {}, cur: null, end: null, news: [] };
  }
  function save() { S.set("season", s); }

  function sum(m, seat) {                          // a side's main innings: runs, wickets, balls faced (all out counts as the full 2 overs)
    var I = m.inns[0].bat === seat ? m.inns[0] : m.inns[1];
    return { r: I.runs, w: I.wk, b: I.wk >= I.W ? I.B : I.legal };
  }
  function record(k, a, b, m) {                    // a batted first (seat 0), b chased (seat 1)
    var w = m.winner == null ? null : m.winner === 0 ? a : b;
    return { k: k, a: a, b: b, A: sum(m, 0), B: sum(m, 1), w: w, how: m.how, mg: margin(m) };
  }
  function resLine(r) {
    if (!r.w) return BY[r.a].short + " and " + BY[r.b].short + " tied, points shared";
    var l = r.w === r.a ? r.b : r.a;
    return BY[r.w].short + " beat " + BY[l].short + " " + r.mg;
  }
  function table() {
    var T = {};
    TEAMS.forEach(function (t) { T[t.id] = { id: t.id, p: 0, w: 0, l: 0, pts: 0, rf: 0, bf: 0, ra: 0, bb: 0 }; });
    s.res.forEach(function (r) {
      if (r.k.charAt(0) !== "R") return;
      var x = T[r.a], y = T[r.b];
      x.p++; y.p++;
      x.rf += r.A.r; x.bf += r.A.b; x.ra += r.B.r; x.bb += r.B.b;
      y.rf += r.B.r; y.bf += r.B.b; y.ra += r.A.r; y.bb += r.A.b;
      if (!r.w) { x.pts++; y.pts++; }
      else { var W = T[r.w], L = r.w === r.a ? y : x; W.w++; W.pts += 2; L.l++; }
    });
    var rows = TEAMS.map(function (t) {
      var x = T[t.id]; x.nrr = (x.bf ? x.rf / (x.bf / 6) : 0) - (x.bb ? x.ra / (x.bb / 6) : 0); return x;
    });
    rows.sort(function (a, b) { return b.pts - a.pts || b.nrr - a.nrr || b.rf - a.rf || (a.id < b.id ? -1 : 1); });
    return rows;
  }
  function placeOf(id) { var t = table(); for (var i = 0; i < t.length; i++) if (t[i].id === id) return i + 1; return 0; }

  var PO = [{ k: "Q1", label: "Qualifier 1" }, { k: "EL", label: "Eliminator" }, { k: "Q2", label: "Qualifier 2" }, { k: "F", label: "Final" }];
  function poTeams(k) {
    var sd = s.po.seeds, W = function (x) { return s.po[x] && s.po[x].win; }, L = function (x) { return s.po[x] && s.po[x].lose; };
    if (k === "Q1") return [sd[0], sd[1]];
    if (k === "EL") return [sd[2], sd[3]];
    if (k === "Q2") return [L("Q1"), W("EL")];
    return [W("Q1"), W("Q2")];
  }
  function poStore(k, pair, r) {                   // a shared playoff result goes to the higher seed, like a washed-out IPL playoff
    var sd = s.po.seeds, hi = sd.indexOf(pair[0]) < sd.indexOf(pair[1]) ? pair[0] : pair[1];
    r.win = r.w || hi; r.lose = r.win === pair[0] ? pair[1] : pair[0];
    s.po[k] = r; s.res.push(r);
  }
  function simFixture(k, x, y) { var a = rnd(2) ? x : y, b = a === x ? y : x; return record(k, a, b, simMatch()); }

  // The next match you play, or null when your season is over (every other game is flipped along the way).
  function nextFixture() {
    if (s.round < 5) {
      var pair = s.sched[s.round].filter(function (p) { return p[0] === s.team || p[1] === s.team; })[0];
      return { k: "R" + (s.round + 1), label: "League · Match " + (s.round + 1) + " of 5", opp: pair[0] === s.team ? pair[1] : pair[0] };
    }
    if (!s.po.seeds) {
      s.po.seeds = table().slice(0, 4).map(function (r) { return r.id; });
      if (s.po.seeds.indexOf(s.team) < 0) s.news.unshift("League over. " + s.po.seeds.map(function (id) { return BY[id].short; }).join(", ") + " made the playoffs.");
    }
    for (var i = 0; i < PO.length; i++) {
      var k = PO[i].k; if (s.po[k]) continue;
      var pr = poTeams(k);
      if (pr.indexOf(s.team) >= 0) return { k: k, label: "Playoffs · " + PO[i].label, opp: pr[0] === s.team ? pr[1] : pr[0] };
      var r = simFixture(k, pr[0], pr[1]); poStore(k, pr, r);
      s.news.unshift(PO[i].label + ": " + resLine(r) + ".");
    }
    return null;
  }

  function startFixture() {
    var f = nextFixture();
    if (!f) { save(); return endSeason(); }
    s.cur = { k: f.k, label: f.label, opp: f.opp, m: newMatch(0) };
    save();
    playMatch(true);
  }
  function sidesOf() { return { 0: BY[s.cur.opp], 1: BY[s.team] }; }
  function fxText() { return s.cur.label + " · vs " + BY[s.cur.opp].name; }

  // Whatever the computer has to bat (their innings, or their super over), flipped now and shown ball by ball.
  var animating = false;
  function playMatch(fresh) {
    var c = s.cur, m = c.m, sides = sidesOf();
    if (m.phase === "play" && m.turn === 0) {
      var before = clone(m), seq = [];
      while (m.phase === "play" && m.turn === 0) { var p = page(); seq.push(p); apply(m, p, true); }
      save();
      animating = true;
      setFlip("📖 Flip", "", false, flip);
      comm(esc(sides[0].short) + " are batting. " + esc(sides[0].line));
      var i = 0;
      (function step() {
        if (i >= seq.length) { animating = false; return yourTurn(); }
        apply(before, seq[i], true); i++;
        render(before, sides, 1, { fx: fxText() });
        var b = lastBall(before);
        showPages(b.p, true);
        if (REDUCE) return step();
        comm(ballLine(b, sides, 1));
        setTimeout(step, i === seq.length ? 700 : 380);
      })();
      return;
    }
    if (m.phase === "done") return matchOver(false);
    yourTurn(fresh);
  }
  function yourTurn() {
    var m = s.cur.m, sides = sidesOf(), I = m.inns[m.inns.length - 1];
    render(m, sides, 1, { fx: fxText() });
    if (!I.pages.length) {
      blankPages();
      comm(I.so ? "Tied! Super over: 6 balls, 2 wickets. You bat first. Tap Flip." :
        "Your chase: <b>" + I.tgt + "</b> to win off 12 balls. Tap Flip.");
    }
    var sub = !s.started && s.want === "premier" && bal != null && bal >= 2 ? "Enters this season for 2 🥒" : "";
    setFlip("📖 Flip", sub, true, flip);
    paintBar();
  }
  var flipping = false;
  function flip() {
    if (flipping || animating || !s.cur || s.cur.m.phase !== "play" || s.cur.m.turn !== 1) return;
    flipping = true; $("flip").disabled = true; $("book").disabled = true;
    var go = function () {
      var m = s.cur.m, sides = sidesOf(), p = page();
      riffle(p, function () {
        apply(m, p, false); save();
        render(m, sides, 1, { fx: fxText() });
        comm(ballLine(lastBall(m), sides, 1));
        flipping = false;
        if (m.phase === "done") return matchOver(true);
        if (m.turn === 0) return playMatch();
        $("flip").disabled = false; $("book").disabled = false;
        var sb = $("flip").querySelector(".t"); if (sb) sb.remove();
      });
    };
    if (s.started) return go();
    s.started = true;                                   // first flip of the season: enter it (or play it friendly)
    if (s.want !== "premier" || !PP() || !PP().bcpl || bal == null || bal < 2) { s.paidMode = "friendly"; save(); paintBar(); return go(); }
    PP().bcpl.enter(s.team).then(function (r) {
      s.entry = { id: r.id }; s.paidMode = "premier"; bal = r.points; save(); paintBar(); go();
    }, function (x) {
      var msg = (x && x.message) || "";
      s.paidMode = "friendly"; save();
      paintBar(/a day/.test(msg) ? "You've had today's 2 Premier seasons, so this one is a friendly. Free, no prize." :
        /Needs/.test(msg) ? "You need 2 Pickle Points to enter, so this one is a friendly. Free, no prize." :
        "Couldn't reach the points server, so this one is a friendly. Free, no prize.");
      go();
    });
  }

  function matchOver(animate) {
    var c = s.cur, m = c.m, sides = sidesOf(), r;
    if (c.k.charAt(0) === "R") {
      r = record(c.k, c.opp, s.team, m); s.res.push(r);
      var others = [];
      s.sched[s.round].forEach(function (p) {
        if (p[0] === s.team || p[1] === s.team) return;
        var x = simFixture("R" + (s.round + 1), p[0], p[1]); s.res.push(x); others.push(resLine(x));
      });
      s.news.unshift("Round " + (s.round + 1) + ": " + others.join(". ") + ".");
      s.round++;
    } else {
      r = record(c.k, c.opp, s.team, m); poStore(c.k, [c.opp, s.team], r);
    }
    var won = r.w === s.team, shared = !r.w, label = c.label;
    s.last = { won: won, shared: shared, mg: r.mg, opp: c.opp, label: label, score: m.inns[1].runs + "/" + m.inns[1].wk, k: c.k,
      how: m.how, tgt: m.inns[1].tgt, ov: overs(m.inns[1].legal) };
    s.lastM = m; s.cur = null;
    var nf = nextFixture();
    s.nextUp = nf ? { k: nf.k, label: nf.label, opp: nf.opp } : null;
    save();
    paintTable();
    if (!nf) return endSeason();
    matchCard();
  }
  function headFor(L) {
    if (L.shared) return "Tied twice! Points shared.";
    return (L.won ? "You won " : "Lost ") + L.mg + (L.won ? "!" : "");
  }
  function matchCard() {
    var L = s.last, n = s.nextUp, opp = BY[L.opp];
    $("need").innerHTML = esc(headFor(L));
    var sub = L.won ? (L.how === "chase" ? "Chased " + L.tgt + " against " + opp.name + " in " + L.ov + " overs." : "Beat " + opp.name + ".")
      : L.shared ? "Level with " + opp.name + " after a super over." : opp.name + " take this one.";
    var where = L.k.charAt(0) === "R" ? "You're " + ord(placeOf(s.team)) + " on the table." : L.won ? "On to the " + n.label.replace("Playoffs · ", "") + "." : "";
    $("act-area").innerHTML = '<section class="nres result" aria-label="Result"><p class="nres-h">' + esc(headFor(L)) + '</p><p class="score">' + L.score +
      '</p><p class="nres-sub">' + esc(sub + (where ? " " + where : "")) + '</p><div class="pk-acts"><a class="pk-act" href="../">Back to arcade</a>' +
      '<button type="button" class="pk-act" id="nextm"><span class="l">Next match ▸</span><span class="s">' + esc(n.label.replace("League · ", "") + " · vs " + BY[n.opp].short) + "</span></button></div></section>";
    $("book").disabled = true; $("book").onclick = null;
    $("nextm").onclick = function () { startFixture(); };
  }

  function stageOf() {
    if (!s.po.seeds || s.po.seeds.indexOf(s.team) < 0) return "league";
    return s.po.F && s.po.F.win === s.team ? "champion" : "playoffs";
  }
  function endSeason() {
    var st = stageOf(), place = placeOf(s.team), head, big, sub, champ = s.po.F ? s.po.F.win : null;
    if (!s.end) {
      s.end = { stage: st, place: place, champ: champ, paid: null };
      if (st === "champion") S.set("titles", S.get("titles", 0) + 1);
      save();
    }
    var outIn = s.po.EL && s.po.EL.lose === s.team ? "Eliminator" : s.po.Q2 && s.po.Q2.lose === s.team ? "Qualifier 2" : s.po.F && s.po.F.lose === s.team ? "Final" : "";
    if (st === "champion") { head = "🏆 CHAMPIONS!"; big = "🏆"; sub = BY[s.team].name + " win the Book Cricket Premier League."; }
    else if (st === "playoffs") { head = outIn === "Final" ? "Runners-up!" : "Out in the " + outIn; big = outIn === "Final" ? "2nd" : "Top 4"; sub = BY[champ].name + " lifted the trophy."; }
    else { head = "Season over: " + ord(place) + " on the table"; big = ord(place); sub = "Only the top 4 make the playoffs. " + BY[champ].name + " lifted the trophy."; }
    var share = "Book Cricket Premier League 🏏📒\n" + (st === "champion" ? "🏆 Champions with " + BY[s.team].name : st === "playoffs" ? (outIn === "Final" ? "Runners-up with " : "Made the playoffs with ") + BY[s.team].name
      : ord(place) + " on the table with " + BY[s.team].name) + "\n" + SITE;
    var last = s.last ? '<p class="nres-sub">' + esc(headFor(s.last).replace("!", ".") + " against " + BY[s.last.opp].name + ".") + "</p>" : "";
    $("need").innerHTML = esc(head);
    $("act-area").innerHTML = '<section class="nres result" aria-label="Season result"><p class="nres-h">' + esc(head) + '</p><p class="score">' + big + "</p>" + last +
      '<p class="nres-sub">' + esc(sub) + '</p><p class="pts-line" id="paid"></p><div class="pk-acts"><button type="button" class="pk-act" data-act="brag">📲 Brag</button>' +
      '<a class="pk-act" href="../">Back to arcade</a><button type="button" class="pk-act" id="newsea" style="grid-column:1/-1"><span class="l">New season ▸</span><span class="s">Same team, new fixtures</span></button></div>' +
      '<textarea id="bpsb" class="pk-sharebox" readonly rows="3" tabindex="-1" aria-hidden="true"></textarea></section>';
    $("bpsb").value = share;
    $("book").disabled = true; $("book").onclick = null;
    $("newsea").onclick = function () { s = newSeason(s.team); save(); paintAll(); startFixture(); };
    $("titlechip").textContent = S.get("titles", 0);
    payOut();
    paintTable(); paintBar();
  }
  function payOut() {
    var el = $("paid"); if (!el) return;
    var e = s.end, rules = { playoffs: 2, title: 5 };
    if (!s.entry) { el.textContent = "Friendly season, so no points this time."; return; }
    var show = function (pay) {
      el.textContent = pay >= 7 ? "🥒 +7 Pickle Points: your 2 back and the +5 trophy bonus." : pay === 2 ? "🥒 +2 Pickle Points: your entry back for making the playoffs."
        : "🥒 No points this time. Make the top 4 to get your entry back.";
    };
    if (e.paid != null) return show(e.paid);
    if (!PP() || !PP().bcpl) { el.textContent = "Points will show once the page finishes loading."; return; }
    PP().bcpl.finish(s.entry.id, e.stage).then(function (r) { e.paid = r.payout || 0; bal = r.points; save(); show(e.paid); paintChip(); },
      function (x) {
        var m = (x && x.message) || "";
        el.textContent = /quick/i.test(m) ? "That season went too fast for points (90 seconds at least)." : "Couldn't reach the points server. Open this page again to collect.";
      });
    void rules;
  }

  /* ---- season bar, table, chips ---- */
  function paintChip() { $("ptschip").textContent = bal == null ? "–" : bal; $("titlechip").textContent = S.get("titles", 0); }
  function paintBar(note) {
    var t = BY[s.team];
    $("myjers").outerHTML = jers(t).replace('class="jers"', 'class="jers" id="myjers"');
    $("mytxt").innerHTML = "You captain <b>" + esc(t.name) + "</b>";
    $("swap").hidden = s.started || mode !== "season";
    paintChip();
    var h;
    if (mode === "friend") h = "Friend matches are free and don't use Pickle Points.";
    else if (note) h = esc(note);
    else if (s.paidMode === "premier") h = "Premier season · entered for <b>2 🥒</b> · Top 4: <b>2</b> back · Trophy: <b>+5</b> more";
    else if (s.paidMode === "friendly") h = "Friendly season · free, no prize. Your next season can be Premier.";
    else if (s.want !== "premier") h = 'Friendly season · free, no prize. <button type="button" class="lnk" id="mode-sw">Make it Premier (2 🥒)</button>';
    else if (bal == null) h = "Premier season: <b>2 🥒</b> to enter. Top 4 get it back. Lift the trophy for <b>+5</b> more.";
    else if (bal < 2) h = "Friendly season · free, no prize. Earn 2 Pickle Points from any drop to enter a Premier season.";
    else h = 'Premier season: <b>2 🥒</b>, taken on your first flip. Top 4 get it back. Lift the trophy for <b>+5</b> more. <button type="button" class="lnk" id="mode-sw">Play free instead</button>';
    $("mode").innerHTML = h;
    var sw = $("mode-sw");
    if (sw) sw.onclick = function () { s.want = s.want === "premier" ? "friendly" : "premier"; S.set("want", s.want); save(); paintBar(); if (s.cur && !animating) yourTurn(); };
  }
  function paintTable() {
    var rows = table(), h = '<table class="tbl"><thead><tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>L</th><th>NRR</th><th>Pts</th></tr></thead><tbody>';
    rows.forEach(function (r, i) {
      var t = BY[r.id];
      h += '<tr class="' + (r.id === s.team ? "me" : "") + (i === 4 ? " cut" : "") + '"><td>' + (i + 1) + "</td><td>" + jers(t) + "<span>" + esc(t.short) + (r.id === s.team ? " (you)" : "") +
        "</span></td><td>" + r.p + "</td><td>" + r.w + "</td><td>" + r.l + "</td><td>" + (r.nrr >= 0 ? "+" : "") + r.nrr.toFixed(2) + "</td><td>" + r.pts + "</td></tr>";
    });
    $("tbl").innerHTML = h + '</tbody></table><p class="sub">Top 4 make the playoffs. A win is 2 points. Ties on points go to net run rate (NRR).</p>';
    var b = "";
    if (s.po.seeds) {
      PO.forEach(function (x) {
        var r = s.po[x.k], pr = r ? [r.a, r.b] : null;
        if (!pr) { try { pr = poTeams(x.k); } catch (e) { pr = null; } }
        var txt = r ? esc(BY[r.win].short) + " won" : pr && pr[0] && pr[1] ? esc(BY[pr[0]].short) + " vs " + esc(BY[pr[1]].short) : "To be decided";
        var mine = pr && pr.indexOf(s.team) >= 0;
        b += '<div class="' + (mine ? "me" : "") + '"><b>' + x.label + "</b>" + txt + "</div>";
      });
      b = '<div class="bracket">' + b + "</div>";
    }
    $("bracket").innerHTML = b;
    $("news").innerHTML = s.news.length ? s.news.slice(0, 8).map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") : "<li>The season's first ball is yet to be flipped.</li>";
  }
  function paintAll() { paintBar(); paintTable(); }

  /* ---- team picker ---- */
  function openPick(onPick) {
    var cur = mode === "season" ? s.team : (S.get("team") || s.team);
    $("pick-list").innerHTML = TEAMS.map(function (t) {
      return '<li><button type="button" class="tm" data-id="' + t.id + '" aria-pressed="' + (t.id === cur) + '">' + jers(t) + "<b>" + esc(t.name) + '</b><span class="l">' + esc(t.line) + "</span></button></li>";
    }).join("");
    $("pick").hidden = false;
    var first = $("pick-list").querySelector('[aria-pressed="true"]'); if (first) first.focus();
    $("pick-list").onclick = function (e) {
      var b = e.target.closest("button.tm"); if (!b) return;
      $("pick").hidden = true; onPick(b.getAttribute("data-id"));
    };
  }
  $("pick-close").onclick = function () { $("pick").hidden = true; $("swap").focus(); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("pick").hidden) $("pick").hidden = true; });
  $("swap").onclick = function () {
    if (s.started) return;
    openPick(function (id) {
      if (id === s.team) return;
      S.set("team", id);
      s = newSeason(id); save(); paintAll(); startFixture();     // a new team gets a fresh schedule
    });
  };

  /* ================= PLAY A FRIEND ================= */
  var R = null;            // { kind: "online"|"local", code, token, v (server view) or m (local), sides, me, poll, lastN }
  function token() {
    var t = S.get("token", "");
    if (!/^[a-z0-9]{24}$/.test(t)) { t = ""; var a = "abcdefghijkmnpqrstuvwxyz23456789"; for (var i = 0; i < 24; i++) t += a[rnd(a.length)]; S.set("token", t); }
    return t;
  }
  function rpc(fn, body) {
    return fetch(RPC + fn, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (b) { if (!r.ok) throw b || {}; return b; }); });
  }
  function nick() { try { var v = localStorage.getItem("pk-lb:name"); return v ? JSON.parse(v) : ""; } catch (e) { return ""; } }
  function myTeam() { return s ? s.team : S.get("team") || "hbb"; }

  function setMode(m) {
    mode = m;
    $("tab-season").setAttribute("aria-pressed", m === "season");
    $("tab-friend").setAttribute("aria-pressed", m === "friend");
    $("tablep").hidden = m !== "season";
    if (m === "season") {
      stopPoll();
      $("lobby").hidden = true; $("stage").hidden = false;
      paintAll();
      if (s.end) endSeason(); else if (s.cur) playMatch(); else if (s.last && s.nextUp) { render(lastMatchShell(), sidesFor(s.last.opp), 1, { fx: s.last.label + " · vs " + BY[s.last.opp].name, done: esc(headFor(s.last)) }); matchCard(); } else startFixture();
    } else {
      paintBar();
      if (R && R.kind === "online" && R.v) { R.sig = null; onView(R.v); startPoll(); }
      else if (R && R.kind === "local") showRoom(); else { R = null; showLobby(); }
    }
  }
  function sidesFor(opp) { return { 0: BY[opp], 1: BY[s.team] }; }
  function lastMatchShell() { return s.lastM || { phase: "done", inns: [] }; }

  function showLobby(msg) {
    $("stage").hidden = true; $("lobby").hidden = false;
    $("lob-main").hidden = false; $("lob-wait").hidden = true;
    $("lob-msg").textContent = msg || (LIVE ? "" : "Online rooms switch on at pickle-arcade.com. Pass and play works here.");
    $("lob-new").disabled = !LIVE; $("lob-join").disabled = !LIVE;
  }
  function err(x) { var m = (x && (x.message || x.msg)) || ""; return /full/i.test(m) ? "That room is full." : /No such/i.test(m) ? "No room with that code. Check the letters." : /Too many/i.test(m) ? "Too many rooms from here today. Try tomorrow." : "That didn't go through. Check your connection and try again."; }

  $("tab-season").onclick = function () { if (mode !== "season") setMode("season"); };
  $("tab-friend").onclick = function () { if (mode !== "friend") setMode("friend"); };
  $("lob-new").onclick = function () {
    $("lob-new").disabled = true; $("lob-msg").textContent = "";
    rpc("bcpl_room_create", { p_token: token(), p_team: myTeam(), p_nick: nick() }).then(function (v) {
      R = { kind: "online", code: v.room, lastN: 0 }; S.set("room", { code: v.room, at: Date.now() });
      onView(v); startPoll();
    }, function (x) { $("lob-new").disabled = false; $("lob-msg").textContent = err(x); });
  };
  function joinRoom(code) {
    code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length !== 4) { $("lob-msg").textContent = "A room code has 4 letters."; return; }
    $("lob-join").disabled = true; $("lob-msg").className = "msg ok"; $("lob-msg").textContent = "Joining " + code + "…";
    rpc("bcpl_room_join", { p_room: code, p_token: token(), p_team: myTeam(), p_nick: nick() }).then(function (v) {
      $("lob-msg").className = "msg"; $("lob-msg").textContent = "";
      R = { kind: "online", code: v.room, lastN: 0 }; S.set("room", { code: v.room, at: Date.now() });
      onView(v); startPoll();
    }, function (x) { $("lob-join").disabled = !LIVE; $("lob-msg").className = "msg"; $("lob-msg").textContent = err(x); });
  }
  $("lob-join").onclick = function () { joinRoom($("lob-code").value); };
  $("lob-code").onkeydown = function (e) { if (e.key === "Enter") joinRoom($("lob-code").value); };
  $("lob-share").onclick = function () {
    var url = SITE + "#room-" + R.code, text = "Book cricket, you vs me 🏏📒 Join my room " + R.code + " on Book Cricket Premier League: " + url;
    var say = function (t) { $("lob-wmsg").textContent = t; };
    if (navigator.share) navigator.share({ text: text }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { say("Invite copied. Paste it to your friend. Waiting…"); }, function () { say(url); });
    else say(url);
  };
  $("lob-local").onclick = function () {
    var mine = myTeam(), others = TEAMS.filter(function (t) { return t.id !== mine; });
    R = { kind: "local", m: newMatch(rnd(2)), sides: { 0: BY[mine], 1: others[rnd(others.length)] }, wins: [0, 0], n: 1 };
    showRoom();
  };

  var pollT = null;
  function startPoll() { stopPoll(); pollT = setTimeout(poll, 1000); }
  function stopPoll() { if (pollT) clearTimeout(pollT); pollT = null; }
  function poll() {
    pollT = null;
    if (!R || R.kind !== "online" || mode !== "friend") return;
    if (document.hidden) { pollT = setTimeout(poll, 2000); return; }
    rpc("bcpl_room_get", { p_room: R.code, p_token: token() }).then(function (v) { onView(v); }, function () {})
      .then(function () { if (R && R.kind === "online" && mode === "friend") pollT = setTimeout(poll, R.v && R.v.state.phase === "play" ? 1000 : 2000); });
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && R && R.kind === "online" && mode === "friend" && !pollT) poll(); });

  function pagesIn(st) { var n = 0; (st.inns || []).forEach(function (I) { n += I.pages.length; }); return n; }
  function onView(v) {
    if (!R || v.room !== R.code) return;
    R.v = v; R.me = v.me;
    var sd = {}; (v.seats || []).forEach(function (x) { sd[x.seat] = BY[x.team]; });
    R.sides = sd;
    R.nicks = {}; (v.seats || []).forEach(function (x) { R.nicks[x.seat] = (x.nick || "") + (x.here ? "" : (x.nick ? " · " : "") + "away"); });
    var sig = JSON.stringify([v.state, R.nicks]);
    if (sig === R.sig) return; R.sig = sig;
    if (mode === "friend") showRoom();
  }
  var tick = null;
  function showRoom() {
    stopTick();
    if (R.kind === "local") return showLocal();
    var v = R.v, st = v.state;
    if (st.phase === "waiting") {
      $("stage").hidden = true; $("lobby").hidden = false; $("lob-main").hidden = true; $("lob-wait").hidden = false;
      $("lob-room").textContent = R.code;
      return;
    }
    $("lobby").hidden = true; $("stage").hidden = false;
    var me = R.me, n = pagesIn(st), fresh = n > R.lastN, fx = "Room " + R.code + " · Match " + st.match + " · Series " + st.wins[me == null ? 0 : me] + "–" + st.wins[me == null ? 1 : 1 - me];
    var opp = me == null ? null : 1 - me, extra = "";
    if (st.phase === "play") {
      var mine = st.turn === me, left = v.wait_left;
      extra = (mine ? "Your flip" : esc(R.sides[st.turn].short) + "'s flip") + ' <span class="timer" id="tmr">' + left + "s</span>";
    }
    render(st, R.sides, me, { fx: fx, nicks: R.nicks, extra: extra, done: st.phase === "done" ? esc(roomHead(st, me)) : "" });
    if (fresh && n) { var b = lastBall(st); showPages(b.p, true); comm(ballLine(b, R.sides, me, true)); }
    else if (!n) { blankPages(); comm(st.phase === "play" ? (st.turn === me ? "You won the toss and bat first. Tap Flip." : esc(R.sides[st.turn].short) + " bat first. Watch their pages.") : ""); }
    R.lastN = n;
    if (st.phase === "play") {
      var on = st.turn === me;
      setFlip("📖 Flip", on ? "Your turn" : "Waiting for " + esc(R.sides[st.turn].short), on, roomFlip);
      startTick(v.wait_left);
    } else roomCard(st, me);
  }
  function startTick(n) {
    var left = n;
    tick = setInterval(function () { left = Math.max(0, left - 1); var el = $("tmr"); if (el) el.textContent = left + "s"; }, 1000);
  }
  function stopTick() { if (tick) clearInterval(tick); tick = null; }
  var rflip = false;
  function roomFlip() {
    if (rflip || !R || !R.v || R.v.state.turn !== R.me) return;
    rflip = true; $("flip").disabled = true; $("book").disabled = true;
    rpc("bcpl_room_flip", { p_room: R.code, p_token: token() }).then(function (v) {
      riffle(lastBall(v.state) ? lastBall(v.state).p : page(), function () { rflip = false; onView(v); }, true);
    }, function () { rflip = false; comm("That flip didn't reach the server. Tap Flip again."); $("flip").disabled = false; $("book").disabled = false; });
  }
  function roomHead(st, me) {
    if (st.winner == null) return "Tied twice. Honours even!";
    var w = R.sides[st.winner], mg = margin(st);
    if (me == null) return w.short + " win " + mg;
    return (st.winner === me ? "You won " : w.short + " won ") + mg + (st.winner === me ? "!" : ".");
  }
  function roomCard(st, me) {
    var my = st.inns.filter(function (I) { return I.bat === me && !I.so; })[0];
    $("act-area").innerHTML = '<section class="nres result" aria-label="Result"><p class="nres-h">' + esc(roomHead(st, me)) + '</p><p class="score">' + (my ? my.runs + "/" + my.wk : "") +
      '</p><p class="nres-sub">Series: you ' + st.wins[me] + ", " + esc(R.sides[1 - me].short) + " " + st.wins[1 - me] + '.</p><div class="pk-acts"><button type="button" class="pk-act" id="rback">Back to my season</button>' +
      '<button type="button" class="pk-act" id="rnext"><span class="l">Rematch ▸</span><span class="s">Same room, the other side bats first</span></button></div></section>';
    $("book").disabled = true; $("book").onclick = null;
    $("rback").onclick = function () { leaveRoom(); setMode("season"); };
    $("rnext").onclick = function () { $("rnext").disabled = true; rpc("bcpl_room_rematch", { p_room: R.code, p_token: token() }).then(onView, function () { $("rnext").disabled = false; }); };
  }
  function leaveRoom() { stopPoll(); stopTick(); R = null; S.del("room"); if (/^#room-/i.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); }

  /* Pass and play: the same rules on one phone. Player 1 is your team. */
  function showLocal() {
    $("lobby").hidden = true; $("stage").hidden = false;
    var m = R.m, nk = { 0: "Player 1", 1: "Player 2" };
    render(m, R.sides, null, { fx: "Pass and play · Match " + R.n + " · Series " + R.wins[0] + "–" + R.wins[1], nicks: nk, done: m.phase === "done" ? esc(localHead(m)) : "" });
    if (m.phase === "play") {
      var t = R.sides[m.turn];
      if (!pagesIn(m)) { blankPages(); comm(esc(nk[m.turn]) + " (" + esc(t.short) + ") won the toss and bats first. Tap Flip."); }
      setFlip("📖 Flip for " + esc(t.short), nk[m.turn] + "'s turn", true, localFlip);
    } else localCard(m);
  }
  function localHead(m) { return m.winner == null ? "Tied twice. Honours even!" : R.sides[m.winner].short + " win " + margin(m) + "!"; }
  var lflip = false;
  function localFlip() {
    if (lflip || R.m.phase !== "play") return;
    lflip = true; $("flip").disabled = true; $("book").disabled = true;
    var p = page();
    riffle(p, function () {
      var turn = R.m.turn; apply(R.m, p, false); lflip = false;
      if (R.m.phase === "done" && R.m.winner != null) R.wins[R.m.winner]++;
      var b = lastBall(R.m); comm(ballLine(b, R.sides, null));
      if (R.m.phase === "play" && R.m.turn !== turn) comm(ballLine(b, R.sides, null) + "<br>Innings over. Pass the phone to " + (R.m.turn === 0 ? "Player 1" : "Player 2") + ".");
      showLocal();
    });
  }
  function localCard(m) {
    $("act-area").innerHTML = '<section class="nres result" aria-label="Result"><p class="nres-h">' + esc(localHead(m)) + '</p><p class="nres-sub">Series: ' + esc(R.sides[0].short) + " " + R.wins[0] + ", " + esc(R.sides[1].short) + " " + R.wins[1] +
      '.</p><div class="pk-acts"><button type="button" class="pk-act" id="rback">Back to my season</button><button type="button" class="pk-act" id="rnext"><span class="l">Rematch ▸</span><span class="s">The other side bats first</span></button></div></section>';
    $("book").disabled = true; $("book").onclick = null;
    $("rback").onclick = function () { R = null; setMode("season"); };
    $("rnext").onclick = function () { R.m = newMatch(1 - R.m.first); R.n++; showLocal(); };
  }

  /* ================= START ================= */
  s = S.get("season", null);
  if (!s || s.v !== 1 || !BY[s.team]) { var tm = S.get("team"); if (!BY[tm]) { tm = TEAMS[rnd(TEAMS.length)].id; S.set("team", tm); } s = newSeason(tm); save(); }
  function boot() {
    var P = PP();
    if (P && P.stats) P.stats().then(function (x) { bal = +x.points || 0; paintBar(); if (mode === "season" && s.cur && !animating && !s.started && s.cur.m.turn === 1) yourTurn(); }, function () {});
    var h = /^#room-([A-Za-z0-9]{4})$/.exec(location.hash);
    if (h) { setMode("friend"); if (LIVE) joinRoom(h[1]); else showLobby("Online rooms switch on at pickle-arcade.com. Pass and play works here."); return; }
    var last = S.get("room", null);
    if (LIVE && last && Date.now() - last.at < 3 * 36e5) R = { kind: "online", code: last.code, lastN: 1e9, resume: true };
    setMode("season");
    if (R && R.resume) rpc("bcpl_room_get", { p_room: R.code, p_token: token() }).then(function (v) {
      if (v.me == null || v.state.phase === "done") { R = null; S.del("room"); return; }
      R.lastN = pagesIn(v.state); R.v = v; onView(v);
      $("mode").innerHTML = 'You have a match going in room ' + esc(R.code) + '. <button type="button" class="lnk" id="resume">Back to it</button>';
      $("resume").onclick = function () { setMode("friend"); startPoll(); };
    }, function () { R = null; });
  }
  paintAll();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
