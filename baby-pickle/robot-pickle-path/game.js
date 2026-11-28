/* Robot Pickle Path (Baby Pickle, Gherkin lane, ages 7 to 9).
   Line up arrow cards, press Go, and the robot pickle follows them to the jar.
   One new path a day: 3 rounds (easy 4x4, medium 5x5, brain stretch 6x6).
   Every puzzle is built from the day's number and checked for a route before it is shown. */
(function () {
  "use strict";
  var BP = window.BP;
  var PER = 3;
  var TIERS = [
    { n: 4, rocks: 2, min: 3, max: 5, name: "Easy" },
    { n: 5, rocks: 5, min: 5, max: 7, name: "Medium" },
    { n: 6, rocks: 9, min: 7, max: 10, name: "Brain stretch" }
  ];
  var DIRS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  var ORDER = ["up", "left", "right", "down"];
  var STEP_MS = 430;

  /* ---------- art ---------- */
  var ROBOT = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4v8" stroke="#3E5C76" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="4" fill="#F2B8A0" stroke="#3E5C76" stroke-width="2.5"/><rect x="16" y="12" width="32" height="44" rx="16" fill="#A9C79A" stroke="#3E5C76" stroke-width="3"/><rect x="19" y="20" width="26" height="11" rx="5.5" fill="#DCEBF5" stroke="#3E5C76" stroke-width="2.5"/><circle cx="27" cy="25.5" r="2.6" fill="#3E5C76"/><circle cx="37" cy="25.5" r="2.6" fill="#3E5C76"/><path d="M27 38q5 4 10 0" fill="none" stroke="#3E5C76" stroke-width="2.5" stroke-linecap="round"/><circle cx="12" cy="52" r="5" fill="#F6DE8D" stroke="#3E5C76" stroke-width="2.5"/><circle cx="52" cy="52" r="5" fill="#F6DE8D" stroke="#3E5C76" stroke-width="2.5"/><path d="M17 52h-5M47 52h5" stroke="#3E5C76" stroke-width="2.5"/></svg>';
  var BIG_ROBOT = ROBOT.replace('viewBox="0 0 64 64"', 'viewBox="-8 -4 80 72"');
  var JAR = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="6" width="28" height="9" rx="3" fill="#F2B8A0" stroke="#3E5C76" stroke-width="3"/><path d="M16 15h32v36a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#DCEBF5" stroke="#3E5C76" stroke-width="3"/><rect x="25" y="26" width="14" height="26" rx="7" fill="#A9C79A" stroke="#3E5C76" stroke-width="2.5"/></svg>';
  var ROCK = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 48c-4-10 2-22 12-26 4-10 18-12 26-4 10 2 14 14 10 24-2 8-10 12-20 12H22c-6 0-10-2-12-6z" fill="#C3CDD5" stroke="#3E5C76" stroke-width="3"/><path d="M26 30q6-4 12 0" fill="none" stroke="#8FA1B0" stroke-width="2.5" stroke-linecap="round"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="#3E5C76" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:rotate(DEGdeg)"><path d="M12 20V4"/><path d="M5 11l7-7 7 7"/></svg>';
  var DEG = { up: 0, right: 90, down: 180, left: 270 };
  function arrow(d) { return ARROW.replace("DEG", DEG[d]); }
  var SAY_DIR = { up: "up", down: "down", left: "left", right: "right" };

  /* ---------- puzzles ---------- */
  function bfs(n, rocks, s, g) {
    function k(r, c) { return r * n + c; }
    var prev = {}, seen = {}, q = [s];
    seen[k(s[0], s[1])] = true;
    while (q.length) {
      var cur = q.shift();
      if (cur[0] === g[0] && cur[1] === g[1]) break;
      for (var i = 0; i < 4; i++) {
        var d = ORDER[i], v = DIRS[d], r = cur[0] + v[0], c = cur[1] + v[1];
        if (r < 0 || c < 0 || r >= n || c >= n || rocks[k(r, c)] || seen[k(r, c)]) continue;
        seen[k(r, c)] = true; prev[k(r, c)] = { p: cur, d: d }; q.push([r, c]);
      }
    }
    if (!seen[k(g[0], g[1])]) return null;
    var path = [], at = g;
    while (!(at[0] === s[0] && at[1] === s[1])) { var pr = prev[k(at[0], at[1])]; path.unshift(pr.d); at = pr.p; }
    return path;
  }
  function makeLevel(drop, t) {
    var r = BP.rng(drop * 7919 + t * 104729 + 4242), T = TIERS[t], n = T.n, cells = n * n;
    for (var tries = 0; tries < 800; tries++) {
      var s = Math.floor(r() * cells), g = Math.floor(r() * cells);
      var sr = Math.floor(s / n), sc = s % n, gr = Math.floor(g / n), gc = g % n;
      if (sr === gr || sc === gc) continue;
      var rocks = {}, placed = 0, guard = 0;
      while (placed < T.rocks && guard++ < 300) {
        var x = Math.floor(r() * cells);
        if (x === s || x === g || rocks[x]) continue;
        rocks[x] = true; placed++;
      }
      var path = bfs(n, rocks, [sr, sc], [gr, gc]);
      if (path && path.length >= T.min && path.length <= T.max) return { n: n, rocks: rocks, start: [sr, sc], goal: [gr, gc], path: path, max: Math.min(path.length + 4, 14), name: T.name };
    }
    var p = bfs(n, {}, [n - 1, 0], [0, n - 1]);
    return { n: n, rocks: {}, start: [n - 1, 0], goal: [0, n - 1], path: p, max: Math.min(p.length + 4, 14), name: T.name };
  }

  /* ---------- game ---------- */
  var app = document.getElementById("app");
  var drop = 0, round = 0, marks = [], lvl = null, prog = [], tries = 0, hinted = false, running = false, pos = null;

  var G = BP.game({
    key: "rpp", title: "Robot Pickle Path", noun: "path", per: PER,
    blurb: "Line up the arrows to steer the robot to the jar!",
    art: BIG_ROBOT, endTitle: "Great driving!",
    play: function (n) { drop = n; round = 0; marks = []; ask(); }
  });

  function $(id) { return document.getElementById(id); }
  function dotsHtml() {
    var h = "";
    for (var i = 0; i < PER; i++) {
      var c = i < marks.length ? (marks[i] ? "star" : "try") : (i === round ? "now" : "");
      h += '<span class="dot ' + c + '"></span>';
    }
    return h;
  }

  function ask() {
    lvl = makeLevel(drop, round);
    prog = []; tries = 0; hinted = false; running = false; pos = lvl.start.slice();
    var n = lvl.n, cells = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var k = r * n + c, inner = "";
      if (lvl.rocks[k]) inner = ROCK;
      else if (r === lvl.goal[0] && c === lvl.goal[1]) inner = JAR;
      cells += '<div class="cell' + ((r + c) % 2 ? " alt" : "") + '" id="c' + k + '">' + inner + '</div>';
    }
    var pad = "";
    ["up", "left", "down", "right"].forEach(function (d) {
      pad += '<button class="arrow ' + d + '" type="button" data-dir="' + d + '" aria-label="' + d + '">' + arrow(d) + '</button>';
    });
    app.innerHTML =
      '<div class="top-line"><span>Path #' + drop + ' · <span class="round-name">' + lvl.name + '</span></span><span class="dots" aria-label="Round ' + (round + 1) + ' of ' + PER + '">' + dotsHtml() + '</span></div>' +
      '<div class="board" id="board" style="--n:' + n + '" aria-hidden="true">' + cells + '<div class="bot" id="bot"><div class="bot-in">' + ROBOT + '</div></div></div>' +
      '<p class="msg" id="msg">Get the robot to the jar!</p>' +
      '<div class="program" id="prog" aria-label="Your arrows"></div>' +
      '<div class="pad" id="pad">' + pad + '</div>' +
      '<div class="acts" id="acts">' +
        '<button class="big-btn ghost" id="back" type="button" aria-label="Take back the last arrow">⌫ Back</button>' +
        '<button class="big-btn butter" id="go" type="button">Go ▶</button>' +
        '<button class="big-btn coral" id="hint" type="button" hidden>Show me</button>' +
      '</div>' +
      '<div class="result" id="result"></div>';
    placeBot(pos, true);
    paintProg(-1);
    Array.prototype.forEach.call(app.querySelectorAll("[data-dir]"), function (b) {
      b.addEventListener("click", function () { add(b.getAttribute("data-dir")); });
    });
    $("back").addEventListener("click", function () { if (running) return; prog.pop(); paintProg(-1); });
    $("go").addEventListener("click", run);
    $("hint").addEventListener("click", hint);
    BP.say("Round " + (round + 1) + ". Get the robot to the jar!");
  }

  function placeBot(p, instant) {
    var b = $("bot");
    if (!b) return;
    if (instant) b.style.transition = "none";
    b.style.transform = "translate(" + (p[1] * 100) + "%, " + (p[0] * 100) + "%)";
    if (instant) { void b.offsetWidth; b.style.transition = ""; }
  }

  function paintProg(on) {
    var h = "";
    for (var i = 0; i < lvl.max; i++) {
      if (i < prog.length) h += '<button class="slot full' + (i === on ? " on" : "") + '" type="button" data-slot="' + i + '" aria-label="' + prog[i] + ', tap to remove">' + arrow(prog[i]) + '</button>';
      else h += '<span class="slot" aria-hidden="true"></span>';
    }
    var box = $("prog");
    box.innerHTML = h;
    Array.prototype.forEach.call(box.querySelectorAll("[data-slot]"), function (s) {
      s.addEventListener("click", function () {
        if (running) return;
        prog.splice(+s.getAttribute("data-slot"), 1);
        paintProg(-1);
      });
    });
  }

  function say(text) { $("msg").textContent = text; BP.say(text); }

  function add(d) {
    if (running) return;
    if (prog.length >= lvl.max) { say("No more room. Press Go!"); return; }
    prog.push(d);
    paintProg(-1);
  }

  function lock(on) {
    Array.prototype.forEach.call(app.querySelectorAll("[data-dir], #back, #go, #hint"), function (b) { b.disabled = on; });
  }

  function clearTrail() { Array.prototype.forEach.call(app.querySelectorAll(".cell.trail"), function (c) { c.classList.remove("trail"); }); }

  function run() {
    if (running) return;
    if (!prog.length) { say("Tap the arrows first, then press Go."); return; }
    running = true; lock(true); clearTrail();
    pos = lvl.start.slice(); placeBot(pos, true);
    var b = $("bot"), n = lvl.n, i = 0;
    b.classList.remove("left", "bonk", "happy");
    $("msg").textContent = "Go, robot, go!";
    function step() {
      if (!$("bot")) return;
      if (i >= prog.length) { oops("The robot stopped before the jar. Add more arrows!"); return; }
      paintProg(i);
      var d = prog[i], v = DIRS[d], nr = pos[0] + v[0], nc = pos[1] + v[1];
      if (d === "left") b.classList.add("left"); else if (d === "right") b.classList.remove("left");
      if (nr < 0 || nc < 0 || nr >= n || nc >= n || lvl.rocks[nr * n + nc]) {
        b.style.setProperty("--bx", (v[1] * 30) + "%"); b.style.setProperty("--by", (v[0] * 30) + "%");
        b.classList.add("bonk");
        oops(nr < 0 || nc < 0 || nr >= n || nc >= n ? "Bonk! That's the edge. Try again!" : "Bonk! A rock is in the way. Try again!");
        return;
      }
      var cell = $("c" + (pos[0] * n + pos[1])); if (cell) cell.classList.add("trail");
      pos = [nr, nc]; placeBot(pos, false); i++;
      if (nr === lvl.goal[0] && nc === lvl.goal[1]) setTimeout(win, STEP_MS + 80);
      else setTimeout(step, STEP_MS);
    }
    setTimeout(step, 120);
  }

  function oops(text) {
    tries++;
    say(text);
    setTimeout(function () {
      var b = $("bot");
      if (!b) return;
      b.classList.remove("bonk");
      pos = lvl.start.slice(); placeBot(pos, false);
      running = false; lock(false); paintProg(-1);
      if (tries >= 3 && !hinted) $("hint").hidden = false;
    }, 1100);
  }

  function hint() {
    if (running) return;
    hinted = true;
    prog = lvl.path.slice();
    paintProg(-1);
    $("hint").hidden = true;
    say("Here's one way: " + prog.map(function (d) { return SAY_DIR[d]; }).join(", ") + ". Press Go!");
  }

  function win() {
    running = false;
    var star = !hinted;
    marks.push(star);
    var b = $("bot"); if (b) b.classList.add("happy");
    var last = round === PER - 1;
    $("pad").hidden = true; $("acts").hidden = true; $("prog").hidden = true;
    $("msg").textContent = "";
    var head = star ? (tries === 0 ? "First try!" : "You got it!") : "Nice driving!";
    var line = star ? "The robot made it to the jar." : "Next time you'll find the way yourself.";
    $("result").innerHTML = (star ? '<span class="star-pop" aria-hidden="true">⭐</span>' : '') +
      '<h2>' + head + '</h2><p>' + line + '</p>' +
      '<button class="big-btn butter" id="next" type="button">' + (last ? "Finish ▶" : "Next ▶") + '</button>';
    var dots = app.querySelector(".dots"); if (dots) dots.innerHTML = dotsHtml();
    $("next").addEventListener("click", function () {
      if (last) G.finish(drop, marks.filter(Boolean).length);
      else { round++; ask(); try { window.scrollTo(0, 0); } catch (e) {} }
    });
    BP.say(head + " " + line);
  }

  G.boot();
})();
