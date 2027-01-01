/* Sankranti look, up to and including Jan 17, 2027 (Bhogi Jan 14, Sankranti Jan 15, Kanuma Jan 16, Mukkanuma Jan 17) on the
   visitor's own clock. Loaded by nav.js. Home page only: the mascot leaves the joystick and flies a patang from a rooftop.
   One 18 second story on repeat: small tugs, three big pulls, a rival kite, its string is cut, a cheer, more string let out.
   Our own pixel art, drawn live on one small canvas behind the page title: it takes no space, shifts nothing, never catches a tap.
   It draws 30 times a second, stops while the tab is hidden or the mascot is scrolled away, and is one still picture with reduced motion.
   To end it early, delete this file or the line in nav.js that loads it. */
(function () {
  "use strict";
  if (window.__paSank) return;
  window.__paSank = 1;
  if (/^\/baby-pickle(\/|$)/.test(location.pathname)) return;   // the kids' corner keeps its own calm look

  var END = new Date(2027, 0, 18).getTime();

  /* ---- scene: pure drawing into an RGBA buffer, W x 160 pixels. The pickle's 196 pixels sit at the right end.
     `edge` is where the page title ends, in the same pixels: small kites stay right of it, and on narrow phones the big one keeps closer. ---- */
  function Scene(W, edge) {
    var H = 160, OX = W - 196, NEAR = Math.max(0, Math.min(24, edge - OX - 8)), buf, LOOP = 18;
    var C = {}, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, PI = Math.PI;
    function rgb(h) { return C[h] || (C[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function ease(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
    function mix(a, b, t) { return a + (b - a) * t; }
    function put(x, y, h, a) {
      x = Math.floor(x + OX); y = Math.floor(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      var i = (y * W + x) * 4, c = rgb(h), A = a === undefined ? 1 : a, B = buf[i + 3] / 255, O = A + B * (1 - A);
      if (O <= 0) return;
      for (var k = 0; k < 3; k++) buf[i + k] = (c[k] * A + buf[i + k] * B * (1 - A)) / O;
      buf[i + 3] = O * 255;
    }
    function box(x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) put(x + i, y + j, c); }

    /* the pickle, one letter per pixel pair: the same shape and greens as the everyday mascot, without arms */
    var PAL = { D: "#1C3A0B", G: "#7BC63A", L: "#B4EB5A", M: "#559A22", S: "#3E7A16", K: "#121016", W: "#FFFFFF", P: "#FF9DB5", T: "#3A0D1A", o: "#FF7096" };
    var F = "DLLLGGGGGGGGGGGGGMMMD", BODY = [
      "       DDDDDDD       ", "     DDGGGGGGGDD     ", "    DGGGGGGGGGGGD    ", "   DGGGGGGGGGGGGGD   ", "  DLGGGGGGGGGLGGGMD  ", " DLLGGGLGGGGGSSGGMMD ", " DLLGGGSSGGGGGGGGMMD ",
      F, F, F, F, F, F, F, F, F, F, F, F, F, F, "DLLLGGGLGGGGGGGGGMMMD", "DLLLGGGSSGGGGGGGGMMMD", F, F, "DLLLGGGGGGGGGGGSSMMMD", F, "DLLLGLGGGGGGGGGGGMMMD", "DLLLGSSGGGGGGGGGGMMMD", F, F,
      " DLLGGGGGGGGGGLGMMMD ", " DLLLGGGGGGGGSSMMMMD ", "  DLLGGGGGGGGGGMMMD  ", "   DLLGGGGGGGGMMMD   ", "    DDGGGGGGMMMDD    ", "      DDDDDDDDD      "];
    var ROWS = BODY.length, TALL = ROWS * 2;
    // the face is its own layer, 23 wide, so it can turn toward the kite
    var EYES = ["     DDD       DDD     ", "    D   D     D   D    ", "", "", "KKKKKKKKKKKKKKKKKKKKKKK", "KKKKKWKWKKKKKKKKKWKWKK ", "KKKKWKKKKK  KKKKWKKKKK ", "KKKWKKKKKK  KKKWKKKKKK ", "KKKKKKKKKK  KKKKKKKKKK ", " KKKKKKKK    KKKKKKKK  ", "", "   PP             PP   "];
    var MOUTH = {
      grin: ["      TTTTTTTTTTT      ", "       TWWWWWWWWWT     ", "       TTTTTTTTT       ", "        TTooooT        ", "         TTTT          "],
      yay: ["      TTTTTTTTTTT      ", "      TWWWWWWWWWT      ", "      TTTTTTTTTTT      ", "      TTTTTTTTTTT      ", "       TTooooooT       ", "        TooooooT       ", "         TTTTT         "],
      grit: ["       TTTTTTTTT       ", "      TWWTWWTWWTT      ", "      TTTTTTTTTTT      ", "      TWWTWWTWWTT      ", "       TTTTTTTTT       "]
    };

    /* ---- moving state ---- */
    function spring(v, k, d) { return { v: v, s: 0, k: k, d: d, to: v }; }
    function run(q, dt) { q.s += ((q.to - q.v) * q.k - q.s * q.d) * dt; q.v += q.s * dt; }
    var lean = spring(0, 90, 11), bend = spring(0, 70, 8), squash = spring(1, 160, 13), hop = spring(0, 400, 30), hx = spring(-16, 260, 24), hy = spring(-22, 260, 24),
      rx = spring(14, 120, 14), ry = spring(10, 120, 14), lookX = spring(-1, 60, 11), lookY = spring(-1, 60, 11), slide = spring(0, 60, 12),
      kx = spring(62, 16, 5), ky = spring(58, 16, 5), ka = spring(-0.2, 60, 8), taut = spring(0.4, 50, 9), all = [lean, bend, squash, hop, hx, hy, rx, ry, lookX, lookY, slide, kx, ky, ka, taut];
    var t = 0, spin = 0, size = 1.12, riv = { x: -400, y: 40, a: 0, on: 0, cut: 0 }, mouth = "grin", flash = null, sparks = [];

    // the pulls: [when, how hard, how long]. A pull snaps down fast and comes back up slowly.
    var TUGS = [[0.7, .5, .9], [2, .5, .9], [3.3, .6, .9], [4.8, 1, .75], [5.6, 1, .75], [6.4, 1.1, .8]];
    for (var f = 0; f < 7; f++) TUGS.push([8.9 + f * .36, .85, .34]);
    function pull(p) {
      var best = 0;
      TUGS.forEach(function (g) { var q = (p - g[0]) / g[2]; if (q > 0 && q < 1) best = max(best, g[1] * (q < .22 ? ease(q / .22) : 1 - ease((q - .34) / .66))); });
      return best;
    }

    function step(dt) {
      t += dt;
      var p = t % LOOP, pl = pull(p), fight = p > 8.6 && p < 11.5, cheer = p > 11.6 && p < 14.1, give = p > 14.5 && p < 17.3, w;
      // the kite: low to start, each big pull lifts it, then the duel, a victory loop, and a long drift out on fresh string
      var x = 66 + 9 * sin(t * .9), y = 62 + 5 * sin(t * 1.7);
      if (p > 4.8) { w = ease((p - 4.8) / .5) + ease((p - 5.6) / .5) + ease((p - 6.4) / .5); x = mix(x, 48, w / 3); y = 62 - w * 9 + 3 * sin(t * 1.7); }
      if (fight) { w = (p - 8.6) * 4.2; x = 40 + 9 * sin(w); y = 36 + 6 * cos(w); }
      if (cheer) { w = (p - 11.6) * 4.6; x = 56 - 22 * sin(w); y = 46 - 18 * (1 - cos(w)) / 2 + 8; }
      if (p >= 14.1) { w = ease((p - 14.3) / 2.2); x = mix(54, 22, w) + 4 * sin(t * 1.3); y = mix(44, 30, w) + 3 * sin(t * 1.9); }
      x += NEAR * (fight ? .6 : 1);
      kx.to = x; ky.to = y; kx.k = ky.k = cheer ? 60 : fight ? 34 : 16; kx.d = ky.d = cheer ? 12 : fight ? 8 : 5;
      size += ((p > 14.8 && p < 17.8 ? .86 : 1.12) - size) * dt * 1.6;
      ky.s -= pl * 70 * dt; kx.s += pl * 40 * dt;
      ka.to = clamp(kx.s * .014, -.9, .9) - .22 + .1 * sin(t * 2.3) + pl * .28;
      if (cheer && p < 13.2) ka.to = .5 * sin((p - 11.6) * 4.6);
      taut.to = give ? .15 : .35 + pl * .8 + (fight ? .3 : 0);

      // the body follows the string: it throws its weight back on a pull and stretches after the kite when giving line
      lean.to = -.06 + pl * .30 + (fight ? .16 : 0) - (give ? .14 : 0) + .02 * sin(t * 1.5);
      bend.to = -.10 - pl * .16 + (fight ? .05 : 0) - (give ? .12 : 0) + .04 * sin(t * 1.5 + 1);
      squash.to = 1 - pl * .07 + .012 * sin(t * 3);
      slide.to = fight ? 2 + 1.2 * sin(p * 9) : pl * 2;
      hop.to = 0;
      if (cheer) { w = (p - 11.7) / .62 % 1; hop.to = p < 13.6 ? max(0, sin(w * PI)) * 15 : 0; squash.to = p < 13.6 ? (w < .12 || w > .9 ? .9 : 1.05) : 1; lean.to = .05 * sin(p * 5); bend.to = .08 * sin(p * 10); }
      // hands, measured from the shoulders
      hx.to = mix(-19, -13, min(1, pl)); hy.to = mix(-20, 15, min(1, pl));
      if (give) { hx.to = -24 + 2 * sin(t * 9); hy.to = -13 + 2 * cos(t * 9); }
      if (cheer) { hx.to = -15 + 5 * sin(p * 10); hy.to = -25; }
      rx.to = cheer ? 13 + 4 * sin(p * 10 + 1) : 12 - pl * 3; ry.to = cheer ? -24 : give ? 7 + sin(t * 20) : 13 - pl * 5;
      spin += dt * (give ? 26 : pl > .05 ? -9 * pl : 0);
      lookX.to = clamp((kx.v - 120) / 34, -2.6, -.6); lookY.to = clamp((ky.v - 74) / 20, -2.2, .4) - (cheer ? .4 : 0);
      mouth = cheer ? "yay" : fight || pl > .75 ? "grit" : "grin";
      for (var i = 0; i < all.length; i++) run(all[i], dt);

      // the rival: in from the left, across to the far side so the strings cross, cut at 11.5, then it tumbles away on the wind
      if (p < 7) { riv.on = riv.cut = 0; }
      else if (p < 11.5) {
        riv.on = 1; w = ease((p - 7) / 1.9);
        x = mix(-OX - 40, 90, w) ; y = mix(46, 30, w) - 8 * sin(w * PI);
        if (fight) { x += 7 * sin((p - 8.6) * 4.2 + PI); y += 5 * cos((p - 8.6) * 4.2 + PI) * ease((p - 8.6) * 2); }
        riv.a += (clamp((x - riv.x) / dt * .006, -.7, .7) + .12 * sin(t * 3.1) - riv.a) * dt * 6; riv.x = x; riv.y = y; riv.vx = -30; riv.vy = 6;
      } else if (riv.on) {
        if (!riv.cut) { riv.cut = t; var h = hand(), q = cross(h.x, h.y, kx.v, ky.v, riv.x, riv.y, -OX - 30, 175) || { x: 78, y: 50 }; flash = { x: q.x, y: q.y, t: t }; }
        w = t - riv.cut;
        riv.vx += (-25 - riv.vx) * dt * 1.4; riv.vy += (31 - riv.vy) * dt * 1.5;
        riv.x += (riv.vx + 26 * cos(w * 3.4)) * dt; riv.y += (riv.vy + 9 * sin(w * 6.8)) * dt; riv.a = 1.0 * sin(w * 3.4) - .5 * min(1, w);
        if (riv.x < -OX - 60 || w > 4.4) riv.on = 0;
      }
    }

    function cross(ax, ay, bx, by, cx, cy, dx, dy) {
      var d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx), u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d;
      return d && u > 0 && u < 1 ? { x: ax + u * (bx - ax), y: ay + u * (by - ay) } : null;
    }

    /* ---- the body is bent along a curved spine, pixel by pixel, so it flexes instead of tipping like a cut-out ---- */
    var hipX, hipY;
    function spine(s) { var a = lean.v + bend.v * s, l = s * TALL * squash.v; return { x: hipX + sin(lean.v + bend.v * s * .5) * l, y: hipY - cos(lean.v + bend.v * s * .5) * l, a: a }; }
    function at(u, v) { var q = spine(1 - v / ROWS), o = (u - 10.5) * 2 / squash.v; return { x: q.x + cos(q.a) * o, y: q.y + sin(q.a) * o }; }
    function place() { hipX = 145 + slide.v; hipY = 136 - hop.v; }
    function hand() { place(); var s = at(1, 21); return { x: s.x + hx.v, y: s.y + hy.v, sx: s.x, sy: s.y }; }
    function look(rows, u, v) { var r = rows[v]; r = r && r[u]; return r && r !== " " ? r : 0; }
    function skin(u, v) {
      var fu = Math.floor(u + 1 - lookX.v), fv = Math.floor(v - lookY.v), c = look(EYES, fu, fv - 9) || look(MOUTH[mouth], fu, fv - 21), b = look(BODY, Math.floor(u), Math.floor(v));
      if (c && (b && b !== "D" || c === "K" && u > -2.2 && u < 23 && v > 8)) return c;
      return b;
    }
    var SP = new Float32Array(81 * 4);       // the spine for this frame, worked out once: x, y, cos, sin
    function body() {
      var k, q, x, y, n, o, i, c, len = TALL * squash.v, lo = 1e9, hi = -1e9;
      for (k = 0; k < 81; k++) { q = spine((k - 8) / 64); SP[k * 4] = q.x; SP[k * 4 + 1] = q.y; SP[k * 4 + 2] = cos(q.a); SP[k * 4 + 3] = sin(q.a); lo = min(lo, q.x); hi = max(hi, q.x); }
      for (y = Math.floor(hipY - len - 6); y < hipY + 8; y++) for (x = Math.floor(lo - 27); x < hi + 27; x++) {
        var s = (hipY - y) / len;
        for (k = 0; k < 2; k++) {
          i = clamp(Math.round(s * 64) + 8, 0, 80) * 4; n = (x + .5 - SP[i]) * SP[i + 3] - (y + .5 - SP[i + 1]) * SP[i + 2];
          s = ((i >> 2) - 8) / 64 + n / len;
        }
        if (s < 0 || s > 1) continue;
        o = (x + .5 - SP[i]) * SP[i + 2] + (y + .5 - SP[i + 1]) * SP[i + 3];
        if (c = skin(o * squash.v / 2 + 10.5, (1 - s) * ROWS)) put(x, y, PAL[c]);
      }
    }

    // a rounded limb through three points, outlined first, lit from the left
    function limb(pts, r, dark, fill, lite) {
      [[r + 1.9, dark], [r, fill]].forEach(function (L) {
        for (var i = 0; i < pts.length - 1; i++) {
          var a = pts[i], b = pts[i + 1], n = Math.ceil(max(abs(a.x - b.x), abs(a.y - b.y))) + 1;
          for (var j = 0; j <= n; j++) dot(mix(a.x, b.x, j / n), mix(a.y, b.y, j / n), L[0], L[1]);
        }
      });
      if (lite) for (var i = 0; i < pts.length - 1; i++) for (var j = 0; j < 12; j++) put(mix(pts[i].x, pts[i + 1].x, j / 12) - r * .5, mix(pts[i].y, pts[i + 1].y, j / 12) - r * .4, lite);
    }
    function dot(x, y, r, c) { for (var j = Math.floor(-r); j <= r; j++) for (var i = Math.floor(-r); i <= r; i++) if (i * i + j * j <= r * r) put(x + i, y + j, c); }
    function joint(a, b, l, side) {        // the elbow or knee between two points
      var dx = b.x - a.x, dy = b.y - a.y, d = max(.01, Math.sqrt(dx * dx + dy * dy)), h = Math.sqrt(max(0, l * l - d * d / 4));
      return { x: (a.x + b.x) / 2 + side * h * -dy / d, y: (a.y + b.y) / 2 + side * h * dx / d };
    }

    /* ---- a patang: a diamond of paper on a spine and a bowed spar, with a little fin for a tail ---- */
    function patang(cx, cy, a, sc, K, alpha, puff) {
      var RW = 25, RH = 23, c = cos(a), s = sin(a), R = Math.ceil(36 * sc), yaw = 1 - .16 * abs(sin(t * 2.1 + cx * .02));
      for (var y = -R; y <= R; y++) for (var x = -R; x <= R; x++) {
        var u = (x * c + y * s) / sc / yaw, v = (-x * s + y * c) / sc, n = u / RW;
        if (n > 1.05 || n < -1.05 || v > RH + 8 || v < -RH - 8) continue;
        v += n * n * puff;                                             // the wind bends the wings back
        var e = abs(n) + abs(v) / RH, col = 0;
        if (e <= 1) {
          col = v < -3 ? K[0] : K[1];
          if (abs(n) + abs(v + 3) / RH < .46) col = K[2];
          if (u > 0 && col === K[0]) col = K[4];
          if (u > 0 && col === K[1]) col = K[5];
          if (sc > .5 && (abs(v + 13 * (1 - n * n) - 1) < .75 || abs(u) < .75)) col = "#5B2A12";       // bamboo
          if (u * u + (v + 2) * (v + 2) < 30) col = K[3];
          if (e > 1 - 1.7 / RH / sc && sc > .5) col = "#120720";
        } else if (v > RH - 5 && v < RH + 8) {
          var wag = sin(t * 11 + v * .35) * (v - RH + 5) * .16, half = 1.6 + (v - RH + 5) * .52;
          if (abs(u - wag) < half) col = abs(u - wag) > half - .9 / sc || v > RH + 6.8 ? "#120720" : Math.floor(v / 3) % 2 ? K[0] : K[2];
        }
        if (col) put(cx + x, cy + y, col, alpha);
      }
    }
    var MINE = ["#FF2E74", "#FFC83D", "#FFF3D6", "#FF2E74", "#D91A5C", "#EDA91E"], THEIRS = ["#19C3E6", "#FF8A1F", "#FFFFFF", "#19C3E6", "#0E9CC4", "#DE6C08"],
      FAR = [["#FF8A1F", "#FFF3D6", "#FF8A1F", "#FFF3D6", "#D96C0B", "#D8CDB4"], ["#A3E635", "#19C3E6", "#A3E635", "#19C3E6", "#7DB81C", "#0E9CC4"], ["#FFC83D", "#FF5A6E", "#FFC83D", "#FF5A6E", "#D9A21C", "#D93C50"]];

    function line(ax, ay, bx, by, sag, c, alpha, wave, fade) {
      var n = Math.ceil(max(abs(ax - bx), abs(ay - by)) * 1.3) + 2, mx = (ax + bx) / 2, my = (ay + by) / 2 + sag, lx, ly;
      for (var i = 0; i <= n; i++) {
        var q = i / n, r = 1 - q, x = Math.floor(r * r * ax + 2 * r * q * mx + q * q * bx), y = Math.floor(r * r * ay + 2 * r * q * my + q * q * by + (wave || 0) * sin(q * 9 - t * 14) * q * r * 4);
        if (x !== lx || y !== ly) put(x, y, c, fade ? alpha * max(0, 1 - q / fade) : alpha);
        lx = x; ly = y;
      }
    }

    function firki(x, y, a) {              // the wooden spool: two handles, two end plates, pink thread that turns with the line
      for (var j = -17; j <= 17; j++) for (var i = -17; i <= 17; i++) {
        var u = i * cos(a) + j * sin(a), v = abs(-i * sin(a) + j * cos(a)), w = -i * sin(a) + j * cos(a), c = 0;
        if (abs(u) <= 16 && v <= 2.4) c = v > 1.4 || abs(u) > 15 ? "#120720" : "#C98A12";
        if (abs(u) <= 9.6 && v <= 8.2) c = v > 7 || abs(u) > 8.6 ? "#120720" : "#FFC83D";
        if (abs(u) <= 5.6 && v <= 6) c = abs(u) > 4.9 ? "#8A5A10" : Math.floor((w + u * .5 + spin) / 2) % 2 ? "#FF2E74" : "#FF8FB3";
        if (c) put(x + i, y + j, c);
      }
    }

    var SHOE = ["OO             ", "OYO            ", "OYO            ", "OYYO   OOOOO   ", " OYYOOOYYYYYO  ", " OYYYYYYYYYYYO ", "  OCCCCCCCCCCO ", "   OOOOOOOOOO  "];
    function shoe(x, y, tilt) {            // gold mojaris with a curled toe, pointing at the kite
      SHOE.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (r[i] !== " ") put(x + i - 9, y + j - 5 + Math.round((i - 9) * tilt), { O: "#120720", Y: "#FFC83D", C: "#C98A12" }[r[i]]); });
    }

    function roof() {                      // a terrace wall with a marigold garland
      box(102, 146, 94, 14, "#120720"); box(103, 147, 92, 3, "#8E6FC4"); box(103, 150, 92, 1, "#5E4A8A"); box(104, 151, 90, 8, "#4A3A70");
      for (var i = 0; i < 45; i++) {
        var q = i * 2 % 18 / 18, x = 104 + i * 2, y = 150 + Math.round(5 * 4 * q * (1 - q));
        box(x, y, 2, 2, i % 3 ? "#FF8A1F" : "#FFC83D"); put(x, y, i % 3 ? "#FFC83D" : "#FFF3D6");
      }
      for (i = 0; i < 6; i++) { x = 103 + i * 18; box(x, 150, 2, 7, "#559A22"); box(x, 150, 1, 6, "#A3E635"); }
    }

    function draw(out) {
      buf = out; buf.fill(0);
      var h = hand(), i, q, n = clamp(Math.round((W - edge) / 75), 2, 6);
      // far-off kites drifting over the town, in the open sky right of the title
      var sky = W - edge + 16;
      for (i = 0; i < n; i++) {
        q = (i * sky / n + 30 + t * (2.2 + i % 3 * .5)) % sky;
        patang(196 - q, 20 + (i * 53 % 46) + 5 * sin(t * .7 + i * 2), .25 * sin(t * .9 + i), .3 + i % 2 * .08, FAR[i % 3], .6 * clamp(min(q, sky - 16 - q) / 12, 0, 1), 3);
      }
      if (riv.on) {
        if (!riv.cut) line(riv.x, riv.y, -OX - 30, 175, 10, "#BFEFFF", .7, 0, clamp(190 / (riv.x + OX + 30), .3, .6));      // its flyer is out of sight, so the string fades away
        else line(riv.x + 3, riv.y, riv.x + 24 + 8 * sin(t * 5), riv.y + 38, -6, "#BFEFFF", .55, 3, 1.3);
        patang(riv.x, riv.y, riv.a, .92, THEIRS, clamp((4.4 - (riv.cut ? t - riv.cut : 0)) / 1.2, 0, 1), 4 + 2 * sin(t * 9));
      }
      patang(kx.v, ky.v, ka.v, size, MINE, 1, 3 + taut.v * 4 + 1.2 * sin(t * 10));
      var bx = kx.v + sin(ka.v) * 4 * size, by = ky.v - cos(ka.v) * 4 * size;
      line(h.x, h.y, bx, by, 26 * clamp(1 - taut.v, 0, 1), "#FFF3D6", 1, taut.v > .6 ? 1.6 : .5);
      if (riv.on && !riv.cut && t % LOOP > 9) { q = cross(h.x, h.y, bx, by, riv.x, riv.y, -OX - 30, 175); if (q && Math.floor(t * 12) % 2) star(q.x, q.y, 3); }
      if (flash && t - flash.t < .5) star(flash.x, flash.y, 5 + (t - flash.t) * 26);

      roof();
      var footY = 143, L = { x: 136 - slide.v * .3, y: footY - hop.v * .8 }, R = { x: 156 + slide.v, y: footY - hop.v * .7 };
      if (lean.v > .14) L.y -= (lean.v - .14) * 14;          // the front heel lifts when it leans right back
      var a = at(6, 34), b = at(15, 34);
      limb([b, joint(b, R, 7.5, 1), R], 2.3, "#1C3A0B", "#559A22"); shoe(R.x - 1, R.y, hop.v * .03);
      limb([a, joint(a, L, 7.5, 1), L], 2.3, "#1C3A0B", "#7BC63A", "#B4EB5A"); shoe(L.x - 1, L.y, max(0, lean.v - .14) * 3 + hop.v * .04);
      // the thread runs from the spool round the back to the pulling hand
      var s = at(18.5, 21), r = { x: s.x + rx.v, y: s.y + ry.v };
      line(r.x, r.y, h.x, h.y, 12, "#FF8FB3", 1);
      body();
      limb([s, joint(s, r, 11, -1), r], 2.9, "#1C3A0B", "#559A22", "#7BC63A");
      q = .25 + lean.v + (ry.v < 0 ? .3 * sin(t * 9) : 0);
      firki(r.x, r.y, q); limb([{ x: r.x + 9 * cos(q), y: r.y + 9 * sin(q) }, { x: r.x + 11 * cos(q), y: r.y + 11 * sin(q) }], 2.6, "#1C3A0B", "#7BC63A", "#B4EB5A");
      q = { x: h.sx, y: h.sy };
      limb([q, joint(q, h, 15, -1), h], 2.9, "#1C3A0B", "#7BC63A", "#B4EB5A");
      dot(h.x, h.y, 4.9, "#1C3A0B"); dot(h.x, h.y, 3.4, "#B4EB5A"); dot(h.x + 1, h.y + 1, 2, "#7BC63A");
    }
    function star(x, y, r) {
      for (var i = -r; i <= r; i++) { put(x + i, y, "#FFFFFF"); put(x, y + i, "#FFFFFF"); if (abs(i) < r * .6) { put(x + i, y + i, "#FFC83D"); put(x + i, y - i, "#FFC83D"); } }
    }
    return { step: step, draw: draw, time: function () { return t; }, W: W, H: H };
  }
  /* ---- end of scene ---- */

  var SHARE = .8 / 100;                     // one canvas pixel as a share of the mascot's width
  var canvas, ctx, scene, img, art, mascot, eye, sizer, near = true, raf = 0, last = 0, acc = 0, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)"), lastW = 0;
  var css = [
    ".pa-sank .hero:not(.shop) .mascot,.pa-sank .hero:not(.shop) .spark{visibility:hidden}",
    ".pa-sank .hero:not(.shop) .copy{position:relative;z-index:1}",
    ".sk-sky{position:absolute;right:0;bottom:0;z-index:0;pointer-events:none;image-rendering:pixelated;max-width:none}",
    ".pa-sank .pa-snow{display:none}"       // no snow under a kite sky; it stays on the other pages until festive.js ends
  ].join("\n");

  function layout() {
    var box = art.getBoundingClientRect(), text = document.createRange(), end = 0, hero = art.parentNode.getBoundingClientRect(), px = box.width * SHARE;
    if (!px) return;
    var w = Math.max(196, Math.min(900, Math.floor((box.right - hero.left) / px)));
    document.querySelectorAll(".hero h1 span").forEach(function (n) { text.selectNodeContents(n); end = Math.max(end, text.getBoundingClientRect().right); });
    var edge = w - Math.round((box.right - Math.max(end, hero.left)) / px);
    if (w + ":" + edge !== lastW) {
      lastW = w + ":" + edge; scene = Scene(w, edge); canvas.width = w; canvas.height = scene.H; img = ctx.createImageData(w, scene.H);
      for (var i = 0; i < (still() ? 318 : 60); i++) scene.step(1 / 60);
    }
    canvas.style.width = w * px + "px"; canvas.style.height = scene.H * px + "px";
    paint();
  }
  function still() { return !!(calm && calm.matches); }
  function paint() { scene.draw(img.data); ctx.putImageData(img, 0, 0); }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var gone = now - last;
    if (gone < 30) return;                  // about 30 pictures a second is plenty for pixel art
    last = now; acc = Math.min(acc + gone / 1000, .1);
    while (acc >= 1 / 60) { scene.step(1 / 60); acc -= 1 / 60; }
    paint();
  }
  function play() {
    var go = canvas && near && !document.hidden && !still();
    if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  function on() {
    mascot = document.querySelector(".hero:not(.shop) .art .mascot");
    if (!mascot || canvas) return;
    canvas = document.createElement("canvas"); ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) { canvas = null; return; }
    art = mascot.parentNode;
    var st = document.createElement("style"); st.id = "pa-sank-css"; st.textContent = css; document.head.appendChild(st);
    canvas.className = "sk-sky"; canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Pickle Arcade mascot for Sankranti: a grinning pickle in sunglasses on a rooftop, flying a pink and gold kite and holding a spool of string");
    art.appendChild(canvas); layout();
    document.documentElement.classList.add("pa-sank");
    if (window.ResizeObserver) { sizer = new ResizeObserver(layout); sizer.observe(art); } else window.addEventListener("resize", layout);
    if (window.IntersectionObserver) { eye = new IntersectionObserver(function (e) { near = e[e.length - 1].isIntersecting; play(); }); eye.observe(canvas); }
    if (calm && calm.addEventListener) calm.addEventListener("change", function () { lastW = 0; if (canvas) { layout(); play(); } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (canvas) layout(); });      // the title's own font can change where it ends
    play();
  }
  function off() {
    if (!canvas) return;
    if (raf) cancelAnimationFrame(raf);
    raf = 0; if (eye) eye.disconnect(); if (sizer) sizer.disconnect(); else window.removeEventListener("resize", layout);
    document.documentElement.classList.remove("pa-sank"); canvas.remove(); canvas = null;
    var st = document.getElementById("pa-sank-css"); if (st) st.remove();
  }
  function check() {                        // a tab left open past the last day goes back to the everyday mascot
    var left = END - Date.now();
    if (left <= 0) { off(); return; }
    on(); setTimeout(check, Math.min(36e5, left) + 50);
  }
  document.addEventListener("visibilitychange", play);
  if (document.body) check(); else document.addEventListener("DOMContentLoaded", check);
})();
