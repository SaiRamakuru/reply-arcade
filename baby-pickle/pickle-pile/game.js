/* Pickle Pile (Baby Pickle, Dill lane, ages 10 to 12). Force chains.
   A jar of pickle slices. Guess which slice is pushed the hardest, then put on stress glasses:
   lines show every push, thicker for stronger. The push is uneven: it travels in chains. */
(function () {
  "use strict";
  var BP = window.BP, P = window.PilePhys;
  var PER = 3, NAVY = "#3E5C76", raf = 0;
  var ROUNDS = [
    { lid: 0, kind: "floor", ask: "Which bottom slice pushes hardest on the floor? Tap it." },
    { lid: 45, kind: "floor", ask: "Now a heavy lid sits on top. Which bottom slice pushes hardest now? Tap it." },
    { lid: 45, kind: "any", ask: "Which slice is squeezed the most of all? Tap it." },
  ];

  function play(n) {
    var round = 0, stars = 0, marks = [], app = document.getElementById("app");
    function dots() { var h = ""; for (var i = 0; i < PER; i++) h += '<span class="dot ' + (marks[i] || (i === round ? "now" : "")) + '"></span>'; return h; }

    function startRound() {
      cancelAnimationFrame(raf);
      var R = ROUNDS[round], S = P.make(n * 131 + round * 17 + 3);
      P.settle(S, 15000);
      if (R.lid) { S.lid.on = true; S.lid.y = Math.min.apply(null, S.discs.map(function (d) { return d.y - d.r; })) - 1; S.lid.load = R.lid; P.settle(S, 15000); }
      P.measure(S);
      var score = function (d) { return R.kind === "floor" ? d.floor : d.push; };
      var pool = S.discs.filter(function (d) { return R.kind !== "floor" || d.floor > 0; });
      var best = pool.reduce(function (a, b) { return score(b) > score(a) ? b : a; });
      var glasses = false, picked = null, done = false;

      app.innerHTML =
        '<div class="top-line"><span>Lab #' + n + '</span><span class="dots" aria-label="Round ' + (round + 1) + ' of ' + PER + '">' + dots() + '</span></div>' +
        '<div class="msg" id="msg">' + R.ask + '</div>' +
        '<div class="sim"><canvas id="jar" aria-label="A jar full of pickle slices"></canvas></div>' +
        '<div class="controls" id="ctl" hidden><label class="ctl"><span>Lid weight</span><input id="load" type="range" min="0" max="80" step="5" value="' + R.lid + '"></label>' +
        '<p class="note">Slide it and watch the push lines change. Thick lines carry the most.</p></div>' +
        '<div class="result" id="result"></div>' +
        '<div class="row" id="skiprow" style="display:flex;justify-content:center"><button class="big-btn ghost" id="show" type="button">Show me</button></div>';
      BP.say("Round " + (round + 1) + ". " + R.ask);

      var cv = document.getElementById("jar"), ctx = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1);
      var TOP = 96, PAD = 0, CW = P.W, CH = P.H - TOP;
      cv.width = CW * dpr; cv.height = CH * dpr; cv.style.aspectRatio = CW + " / " + CH;
      function draw() {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, CW, CH);
        ctx.save(); ctx.translate(0, -TOP);
        ctx.fillStyle = "#EEF5FA"; ctx.fillRect(0, TOP, P.W, P.H);
        var cs = S.contacts, mx = 1;
        cs.forEach(function (c) { if (c.f > mx) mx = c.f; });
        S.discs.forEach(function (d) { slice(d, glasses); });
        if (glasses) {
          ctx.lineCap = "round";
          cs.forEach(function (c) {
            var a = S.discs[c.a], w = 0.6 + 7 * c.f / mx;
            if (w < 1.2) return;
            ctx.strokeStyle = c.f / mx > 0.45 ? "#D9785A" : "#F2B8A0"; ctx.lineWidth = w;
            ctx.beginPath(); ctx.moveTo(a.x, a.y);
            if (c.b >= 0) ctx.lineTo(S.discs[c.b].x, S.discs[c.b].y); else ctx.lineTo(c.x, c.y);
            ctx.stroke();
          });
        }
        if (S.lid.on) {
          ctx.fillStyle = "#F6DE8D"; ctx.strokeStyle = NAVY; ctx.lineWidth = 2;
          ctx.fillRect(2, S.lid.y - 12, P.W - 4, 12); ctx.strokeRect(2, S.lid.y - 12, P.W - 4, 12);
          ctx.fillStyle = NAVY; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center"; ctx.fillText("LID · weight " + S.lid.load, P.W / 2, S.lid.y - 3);
        }
        if (picked) ring(picked, glasses && picked !== best ? "#E39E83" : NAVY, 3);
        if (done) { ring(best, "#E7C766", 4); ctx.font = "16px sans-serif"; ctx.textAlign = "center"; ctx.fillText("⭐", best.x, best.y - best.r - 4); }
        ctx.restore();
      }
      function slice(d, faded) {
        ctx.globalAlpha = faded ? 0.55 : 1;
        ctx.fillStyle = "#A9C79A"; ctx.strokeStyle = NAVY; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r - 0.4, 0, 6.283); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#D6E6C9"; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.58, 0, 6.283); ctx.fill();
        ctx.fillStyle = "#7FA372";
        for (var k = 0; k < 5; k++) { var a = k * 1.2566; ctx.beginPath(); ctx.arc(d.x + Math.cos(a) * d.r * 0.32, d.y + Math.sin(a) * d.r * 0.32, 1.3, 0, 6.283); ctx.fill(); }
        ctx.globalAlpha = 1;
      }
      function ring(d, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 3, 0, 6.283); ctx.stroke(); }
      draw();

      cv.addEventListener("pointerdown", function (e) {
        if (done) return;
        var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * CW / r.width - PAD, y = (e.clientY - r.top) * CH / r.height + TOP;
        var hit = null, bd = 1e9;
        S.discs.forEach(function (d) { var q = (d.x - x) * (d.x - x) + (d.y - y) * (d.y - y); if (q < bd) { bd = q; hit = d; } });
        if (!hit || bd > (hit.r + 8) * (hit.r + 8)) return;
        if (R.kind === "floor" && !(hit.floor > 0)) { document.getElementById("msg").textContent = "Pick a slice that touches the bottom of the jar."; BP.say("Pick a slice that touches the bottom of the jar."); return; }
        picked = hit; reveal();
      });
      document.getElementById("show").addEventListener("click", function () { if (!done) { picked = null; reveal(); } });

      function reveal() {
        done = true; glasses = true;
        var got = !!picked && score(picked) >= 0.82 * score(best);
        document.getElementById("skiprow").hidden = true;
        document.getElementById("msg").textContent = got ? "Stress glasses on! You found it." : "Stress glasses on! The biggest push is the starred slice.";
        document.getElementById("result").innerHTML = (got ? '<span class="star-pop" aria-hidden="true">⭐</span><p>Nice pick!</p>' : (picked ? '<p>Pushes travel in chains, not evenly. Tricky!</p>' : '<p>The thick lines are force chains. The starred slice gets the biggest push.</p>')) +
          '<button class="big-btn sage" id="next" type="button">' + (round + 1 < PER ? "Next ▶" : "Finish ▶") + '</button>';
        BP.say(got ? "Nice pick! See the thick lines? That's a force chain." : "Good guess! The push travels in chains, so the biggest one is the starred slice.");
        document.getElementById("ctl").hidden = false;
        var load = document.getElementById("load");
        load.addEventListener("input", function () {
          var v = +load.value;
          if (!S.lid.on && v > 0) { S.lid.on = true; S.lid.y = Math.min.apply(null, S.discs.map(function (d) { return d.y - d.r; })) - 1; S.lid.vy = 0; }
          if (S.lid.on && v === 0) S.lid.on = false;
          S.lid.load = v; live();
        });
        document.getElementById("next").addEventListener("click", function () { end(got); });
        draw();
      }
      var liveUntil = 0;
      function live() {
        liveUntil = Date.now() + 2500;
        if (raf) return;
        (function tick() { P.step(S, 60); P.measure(S); draw(); raf = Date.now() < liveUntil ? requestAnimationFrame(tick) : 0; })();
      }

      function end(got) {
        cancelAnimationFrame(raf); raf = 0;
        marks[round] = got ? "star" : "try"; if (got) stars++; round++;
        if (round < PER) startRound(); else G.finish(n, stars);
      }
    }
    startRound();
  }

  var G = BP.game({ key: "pickle-pile", title: "Pickle Pile", noun: "lab", blurb: "Guess which pickle slice gets squished the most, then see the hidden push lines.", per: PER, endTitle: "Force chain finder!", play: play });
  G.boot();
})();
