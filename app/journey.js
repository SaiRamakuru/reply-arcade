/* Baby Pickle journey: the path of games for this child, and how long they play today.
   A grown-up says who is playing, their age and how long (setup.js). This picks the games and ends calmly.
   Path rules (from the "90 games and the journeys" plan): the order of app/path.js, five games to a jar, nothing is
   ever locked, any game a child picks alone counts too, and a set with under half its stars comes back a jar later.
   Ages 7 and up get a quick quiz after every fifth game. It is a treat, not one of the games counted: any other game skips it.
   Time rules: only time inside a game counts, never with the screen off. When it is up, the child finishes the round
   they are on (three more minutes at most). No countdown is ever shown to the child. A new day starts fresh.
   Everything stays on this device:
     bp.play = { k: child, d: day, m: minutes (0 = no limit), u: ms used, r: resting, g: sets finished, s: stars }
     path (one per child) = { lane, did: [games done this trip], trip, n: sets finished, again: [{ s, at }], q: 1 when the quiz is next } */
(function () {
  "use strict";
  var F = window.BPFam, P = window.BPPath, Q = window.BPQuiz || {}, GRACE = 3 * 6e4, JAR = 5;
  function read(k, d) { try { return JSON.parse(F.get(k)) || d; } catch (e) { return d; } }
  function day() { return F.ymd(new Date()); }

  /* ---------- the path ---------- */
  function lane(age) { return !age ? "" : age < 4 ? "little" : age < 7 ? "sprout" : age < 10 ? "gherkin" : "dill"; }
  function path() {
    var me = F.now(), l = lane(me && me.age); if (!l) return null;
    var p = read("path", null);
    if (!p || p.lane !== l) p = { lane: l, did: [], trip: 1, n: 0, again: [] };
    return p;
  }
  function next() {
    var p = path(); if (!p) return null;
    var l = P[p.lane], quiz = p.q && Q[p.lane];
    if (quiz) return { slug: quiz[0], title: quiz[1], at: p.did.length, of: l.length, quiz: true };
    var due = p.again.filter(function (a) { return a.at <= p.n; })[0], i = 0;
    while (i < l.length - 1 && p.did.indexOf(l[i][0]) >= 0) i++;
    var g = due ? l.filter(function (x) { return x[0] === due.s; })[0] || l[i] : l[i];
    return { slug: g[0], title: g[1], at: p.did.length + 1, of: l.length, jar: Math.floor(i / JAR) + 1, back: !!due };
  }
  function done(slug, stars, per) {
    var p = path(), t = play();
    if (t) { t.g++; t.s += stars; save(t); }
    if (p && p.q && Q[p.lane] && Q[p.lane][0] === slug) { p.q = 0; F.set("path", JSON.stringify(p)); return; }
    if (!p || !P[p.lane].some(function (g) { return g[0] === slug; })) return;
    p.n++;
    p.again = p.again.filter(function (a) { return a.s !== slug; });
    p.q = 0;
    if (p.did.indexOf(slug) < 0) { p.did.push(slug); if (Q[p.lane] && p.did.length % JAR === 0) p.q = 1; }
    if (stars < per / 2) p.again.push({ s: slug, at: p.n + JAR });
    if (p.did.length >= P[p.lane].length) { p.did = []; p.trip++; }
    F.set("path", JSON.stringify(p));
  }

  /* ---------- today's play time ---------- */
  function save(t) { F.set("play", JSON.stringify(t)); }
  function play() { var t = read("play", null), me = F.now(); return t && t.d === day() && me && t.k === me.id ? t : null; }
  function start(m) { var me = F.now(); if (me) save({ k: me.id, d: day(), m: m, u: 0, r: false, g: 0, s: 0 }); }
  function up() { var t = play(); return !!(t && t.m && t.u >= t.m * 6e4); }
  function resting() { var t = play(); return !!(t && t.r); }
  function rest() { var t = play(); if (t) { t.r = true; save(t); } }
  /* counts while a game is on the screen. over() is called if a round runs far past the end */
  function clock(over) {
    var t = play(); if (!t || !t.m || t.r) return;
    var last = Date.now(), wait = 0, id = setInterval(function () {
      var n = Date.now(), d = Math.min(n - last, 2000); last = n;
      if (document.hidden) return;
      wait += d; if (wait >= 5000) push();
    }, 1000);
    function push() {
      var x = play(); if (!x || x.r) { clearInterval(id); return; }
      x.u += wait; wait = 0; save(x);
      if (x.u >= x.m * 6e4 + GRACE) { clearInterval(id); over(); }
    }
    window.addEventListener("pagehide", function () { if (wait) push(); });
  }
  /* trip 1, 2, 3 around the path: games that have harder levels read this as R.level */
  function level() { var p = path(); return p ? Math.min(3, p.trip) : 1; }
  window.BPGo = { level: level, lane: lane, next: next, done: done, play: play, start: start, up: up, resting: resting, rest: rest, clock: clock };
})();
