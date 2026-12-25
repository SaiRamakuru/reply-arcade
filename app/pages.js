/* Baby Pickle pages: Home, All games and My stars. Fills in this child's stars, "Welcome back" and Help me pick.
   Reads what family.js saved on this device. Nothing is sent anywhere. */
(function () {
  "use strict";
  var F = window.BPFam, S, me = F.now();
  S = F.stats(me && me.id);
  function $(id) { return document.getElementById(id); }
  function $$(s) { return [].slice.call(document.querySelectorAll(s)); }
  function Fkids() { return F.kids().length; }
  var STAR = '<i class="st"></i> '; // our own star, drawn in look.css
  function many(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  $$("[data-key]").forEach(function (a) {
    var n = S.games[a.getAttribute("data-key")], t = a.querySelector(".t-star");
    if (t && n) t.innerHTML = STAR + n;
  });

  /* ---------- Home ---------- */
  var Go = window.BPGo, step = me && Go.next(), today = Go.play();
  if ($("ph-start")) {
    if (Fkids()) $("setup-t").textContent = "Grown-ups: start play time";
    if (today && today.r) { document.body.classList.add("resting"); }
    if (S.stars) { $("all-stars").hidden = false; $("all-stars-n").innerHTML = STAR + many(S.stars, "star") + " so far: My stars"; }
    var last = S.last;
    if (step) { // this child has a path
      $("ph-start").hidden = true; $("ph-back").hidden = false;
      $("back-h").textContent = (S.stars ? "Welcome back, " : "Hi, ") + me.name;
      $("ph-cont").href = "games/" + step.slug + "/index.html#path"; $("ph-cont-t").textContent = step.title;
      $("ph-cont-k").textContent = "Next on your path"; $("ph-cont-d").textContent = step.quiz ? "A quick quiz, then on to the next game" : "Game " + step.at + " of " + step.of; $("ph-cont-go").textContent = "Keep going \u25b8";
      $("ph-try").innerHTML = 'Or pick any game you like: <a class="ph-link" href="games/index.html">All games</a>'; $("ph-try").hidden = false;
      if (S.row >= 2) { $("ph-streak").textContent = S.row + " days in a row"; $("ph-streak").hidden = false; }
      if (today && today.r) {
        $("back-h").textContent = "Time for a rest, " + me.name; $("ph-cont").removeAttribute("href"); $("ph-cont-go").hidden = true;
        $("ph-cont-k").textContent = "Today"; $("ph-cont-t").textContent = today.g ? many(today.g, "game") + " finished" : "You played well"; $("ph-cont-d").innerHTML = (today.s ? STAR + many(today.s, "star") + " earned. " : "") + "Your games will wait for you.";
        $("ph-try").innerHTML = '<button class="ph-link su-link" type="button" data-setup>Grown-ups: more time</button>';
      }
    } else if (last && /^[a-z0-9-]+$/.test(last.s) && Date.now() - (last.t || 0) < 30 * 864e5) {
      $("ph-start").hidden = true; $("ph-back").hidden = false;
      if (me) $("back-h").textContent = "Welcome back, " + me.name;
      $("ph-cont").href = "games/" + last.s + "/index.html"; $("ph-cont-t").textContent = last.n;
      $("ph-cont-d").textContent = S.today ? "You\u2019ve played " + many(S.today, "game") + " today." : "Ready when you are.";
      if (S.row >= 2) { $("ph-streak").textContent = S.row + " days in a row"; $("ph-streak").hidden = false; }
      var tried = {}; Object.keys(S.days).forEach(function (d) { S.days[d].forEach(function (g) { tried[g] = 1; }); });
      /* something new from the same age first */
      var card = $$("#games-all [data-slug]").filter(function (a) { return a.getAttribute("data-slug") === last.s; })[0], lane = card && card.closest("section");
      var next = (lane ? $$("#" + lane.id + " [data-slug]") : []).concat($$("#games-all [data-slug]")).filter(function (a) { return !tried[a.getAttribute("data-slug")]; })[0];
      if (next) { $("ph-try-a").href = next.getAttribute("href"); $("ph-try-a").textContent = next.querySelector("h3").textContent; $("ph-try").hidden = false; }
    }
  }

  /* ---------- All games: two taps bring up one game, "Surprise me" opens one ---------- */
  if ($("pick")) {
    var lastPick = "", cards = $$(".ph-all a.ph-card");
    var val = function (c) { return document.querySelector("." + c + " .ph-chip[aria-pressed=true]").getAttribute("data-v"); };
    var any = function (l) { return l[Math.floor(Math.random() * l.length)]; };
    var pick = function () {
      var age = cards.filter(function (a) { return a.getAttribute("data-age") === val("ph-pa"); }), like = val("ph-pi");
      var m = age.filter(function (a) { return like === "any" || a.getAttribute("data-like") === like; });
      if (!m.length) m = age; // no game of that kind for this age yet
      var other = m.filter(function (a) { return a.getAttribute("data-slug") !== lastPick; });
      var a = any(other.length ? other : m); lastPick = a.getAttribute("data-slug");
      $("ph-again").hidden = m.length < 2;
      $("ph-res-card").innerHTML = ""; $("ph-res-card").className = a.closest("ul").className.replace("ph-cards", ""); $("ph-res-card").appendChild(a.cloneNode(true));
    };
    ["ph-pa", "ph-pi"].forEach(function (c) {
      var bs = $$("." + c + " .ph-chip");
      bs.forEach(function (b) { b.addEventListener("click", function () { bs.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); pick(); }); });
    });
    $("ph-again").addEventListener("click", pick);
    $("gd-rand").addEventListener("click", function () { location.href = any(cards).href; });
    /* open on the age this child played last */
    var was = S.last && cards.filter(function (a) { return a.getAttribute("data-slug") === S.last.s; })[0];
    if (was) $$(".ph-pa .ph-chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === was.getAttribute("data-age"))); });
    pick();
  }

  /* ---------- My stars ---------- */
  if ($("st-n")) {
    if (me) $("st-h").textContent = me.name + "\u2019s stars";
    $("st-n").textContent = S.stars; $("st-w").textContent = S.stars === 1 ? "star" : "stars";
    $("st-g").textContent = Object.keys(S.games).length + " of " + $$("[data-key]").length; $("st-s").textContent = S.sets;
    $$("[data-key]").forEach(function (a) { var n = S.games[a.getAttribute("data-key")]; if (n) a.querySelector(".ph-time").innerHTML = STAR + many(n, "star"); });
  }
})();
