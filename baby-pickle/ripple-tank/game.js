/* Pickle Ripple Tank (Baby Pickle, Dill lane, ages 10 to 12).
   Two droppers make ripples. Slide Wave size until the ripples cancel at the sleeping pickle.
   First draft written by deepseek/deepseek-chat through the OpenRouter bridge, then fixed and tested. */
(function () {
  "use strict";
  var BP = window.BP;
  var PER = 3, W = 240, LO = 16, HI = 60;
  var S1 = { x: 90, y: 40 }, S2 = { x: 150, y: 40 };
  var FLOATS = [{ x: 50, y: 110 }, { x: 196, y: 120 }, { x: 120, y: 92 }];
  var NAVY = "#3E5C76";
  var raf = 0;

  function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
  function gap(p) { return Math.abs(dist(p, S1) - dist(p, S2)); }
  function meterAt(p, L) { return Math.abs(Math.cos(Math.PI * gap(p) / L)); }
  function calmL(p) { /* wave sizes in range that make p calm: d/L = m + 0.5 */
    var d = gap(p), out = [];
    for (var m = 0; m < 20; m++) { var L = d / (m + 0.5); if (L >= 18 && L <= 58) out.push(L); }
    return out;
  }
  function pickRound(n, k) {
    var r = BP.rng(n * 97 + k);
    for (var i = 0; i < 200; i++) {
      var p = { x: Math.round(30 + r() * 180), y: Math.round(130 + r() * 90) };
      if (gap(p) < 12) continue;
      var c = calmL(p);
      if (!c.length) continue;
      for (var j = 0; j < 60; j++) { /* start somewhere clearly rocking */
        var L0 = Math.round((LO + r() * (HI - LO)) * 2) / 2;
        if (meterAt(p, L0) > 0.75) return { p: p, L: L0 };
      }
    }
    return { p: { x: 120, y: 180 }, L: 30 };
  }

  function pickle(ctx, x, y, tilt, sleeping) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * Math.PI / 180);
    ctx.fillStyle = "#A9C79A"; ctx.strokeStyle = NAVY; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, -11); ctx.arc(0, -5, 6, Math.PI, 0); ctx.lineTo(6, 5); ctx.arc(0, 5, 6, 0, Math.PI); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = NAVY;
    if (sleeping) {
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(-2.5, -5, 1.8, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(2.5, -5, 1.8, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.rotate(-tilt * Math.PI / 180); ctx.font = "bold 11px sans-serif"; ctx.fillText("z", 9, -12);
    } else {
      ctx.beginPath(); ctx.arc(-2.5, -5, 1.6, 0, 2 * Math.PI); ctx.fill();
      ctx.beginPath(); ctx.arc(2.5, -5, 1.6, 0, 2 * Math.PI); ctx.fill();
    }
    ctx.restore();
  }

  /* crest white, flat sky-soft, trough navy-soft */
  function shade(v, out, i) {
    var a, b, f;
    if (v < 0) { a = [110, 135, 156]; b = [220, 235, 245]; f = 1 + Math.max(-1, v); }
    else { a = [220, 235, 245]; b = [255, 255, 255]; f = Math.min(1, v); }
    out[i] = a[0] + (b[0] - a[0]) * f; out[i + 1] = a[1] + (b[1] - a[1]) * f; out[i + 2] = a[2] + (b[2] - a[2]) * f; out[i + 3] = 255;
  }

  function play(n) {
    var round = 0, stars = 0, marks = [];
    var app = document.getElementById("app");

    function dots() {
      var h = "";
      for (var i = 0; i < PER; i++) h += '<span class="dot ' + (marks[i] || (i === round ? "now" : "")) + '"></span>';
      return h;
    }

    function startRound() {
      cancelAnimationFrame(raf);
      var R = pickRound(n, round), P = R.p, L = R.L;
      var splashes = [], t = 0, last = 0, calm = 0, won = false;
      app.innerHTML =
        '<div class="top-line"><span>Lab #' + n + '</span><span class="dots" aria-label="Round ' + (round + 1) + ' of ' + PER + '">' + dots() + '</span></div>' +
        '<div class="msg">Round ' + (round + 1) + ': slide Wave size until the sleeping pickle stops rocking.</div>' +
        '<div class="meter" aria-hidden="true"><span id="bar"></span></div>' +
        '<div class="sim"><canvas id="pond" width="' + W + '" height="' + W + '" aria-label="A pond with two droppers making ripples"></canvas></div>' +
        '<div class="controls"><label class="ctl"><span>Wave size</span><input id="wave" type="range" min="' + LO + '" max="' + HI + '" step="0.5" value="' + L + '"></label></div>' +
        '<div class="result" id="result"></div>' +
        '<div class="row"><button class="big-btn ghost" id="skip" type="button">Skip</button></div>';
      BP.say("Round " + (round + 1) + ". Slide wave size until the sleeping pickle stops rocking.");

      var cv = document.getElementById("pond"), ctx = cv.getContext("2d");
      var off = document.createElement("canvas"); off.width = 120; off.height = 120;
      var octx = off.getContext("2d"), img = octx.createImageData(120, 120);
      var bar = document.getElementById("bar"), wave = document.getElementById("wave");
      wave.addEventListener("input", function () { L = +wave.value; });
      cv.addEventListener("pointerdown", function (e) {
        var r = cv.getBoundingClientRect();
        splashes.push({ x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * W / r.height, t: t });
        if (splashes.length > 4) splashes.shift();
      });
      document.getElementById("skip").addEventListener("click", function () { end(false); });

      function height(x, y) {
        var h = 0, r1 = Math.sqrt((x - S1.x) * (x - S1.x) + (y - S1.y) * (y - S1.y)), r2 = Math.sqrt((x - S2.x) * (x - S2.x) + (y - S2.y) * (y - S2.y));
        h += Math.sin(2 * Math.PI * (r1 / L - t * 0.8)) / (1 + r1 / 40);
        h += Math.sin(2 * Math.PI * (r2 / L - t * 0.8)) / (1 + r2 / 40);
        for (var i = 0; i < splashes.length; i++) {
          var s = splashes[i], age = t - s.t, r = Math.sqrt((x - s.x) * (x - s.x) + (y - s.y) * (y - s.y)), ring = r - 60 * age;
          if (age < 3 && Math.abs(ring) < 30) h += 0.8 * Math.sin(2 * Math.PI * ring / 20) * (1 - age / 3);
        }
        return h;
      }

      function frame(now) {
        var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; t += dt;
        splashes = splashes.filter(function (s) { return t - s.t < 3; });
        var d = img.data;
        for (var y = 0; y < 120; y++) for (var x = 0; x < 120; x++) shade(height(x * 2 + 1, y * 2 + 1), d, (y * 120 + x) * 4);
        octx.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(off, 0, 0, W, W);
        ctx.fillStyle = "#F6DE8D"; ctx.strokeStyle = NAVY; ctx.lineWidth = 2;
        [S1, S2].forEach(function (s) { ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); });
        FLOATS.forEach(function (p) { pickle(ctx, p.x, p.y - height(p.x, p.y) * 4, 0, false); });
        var m = meterAt(P, L);
        pickle(ctx, P.x, P.y - height(P.x, P.y) * 3, m * 15 * Math.sin(t * 5), true);
        bar.style.width = Math.max(4, m * 100) + "%";
        bar.style.background = m > 0.3 ? "#F2B8A0" : "#A9C79A";
        if (!won) {
          calm = m < 0.18 ? calm + dt : 0;
          if (calm >= 1.5) win();
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      function win() {
        won = true; wave.disabled = true;
        document.getElementById("skip").hidden = true;
        document.getElementById("result").innerHTML = '<span class="star-pop" aria-hidden="true">⭐</span><p>Shh, the pickle is asleep!</p>' +
          '<button class="big-btn sage" id="next" type="button">' + (round + 1 < PER ? "Next ▶" : "Finish ▶") + '</button>';
        document.getElementById("next").addEventListener("click", function () { end(true); });
        BP.say("Shh, the pickle is asleep!");
      }

      function end(got) {
        cancelAnimationFrame(raf);
        marks[round] = got ? "star" : "try";
        if (got) stars++;
        round++;
        if (round < PER) startRound(); else G.finish(n, stars);
      }
    }
    startRound();
  }

  var G = BP.game({
    key: "ripple-tank",
    title: "Pickle Ripple Tank",
    noun: "lab",
    blurb: "Make ripples and find the calm spot so the sleeping pickle can snooze.",
    per: PER,
    endTitle: "Ripple master!",
    play: play
  });
  G.boot();
})();
