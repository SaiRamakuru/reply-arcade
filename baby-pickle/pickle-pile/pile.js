/* Pickle Pile physics: soft pickle slices in a jar, settled by gravity, plus an optional heavy lid.
   Contact push = stiffness x overlap. Shared by the game page (window.PilePhys) and node tests. */
(function (root) {
  "use strict";
  var W = 240, H = 300, G = 600, K = 30000, DT = 0.0018, DAMP = 4, TDAMP = 6;
  function make(seed, count) {
    var s = seed >>> 0, r = function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    var ds = [], cols = 9, n = count || 60;
    for (var i = 0; i < n; i++) {
      var rad = 9 + r() * 6;
      ds.push({ x: 18 + (i % cols) * (W - 36) / (cols - 1) + (r() - 0.5) * 4, y: H - 20 - Math.floor(i / cols) * 30 - r() * 6 - 40, vx: 0, vy: 0, r: rad, m: rad * rad / 100 });
    }
    return { discs: ds, lid: { on: false, y: -40, vy: 0, load: 0 }, contacts: [], t: 0 };
  }
  function step(S, n) {
    var ds = S.discs, L = S.lid;
    for (var it = 0; it < (n || 1); it++) {
      var i, j, a, b;
      for (i = 0; i < ds.length; i++) { a = ds[i]; a.fx = 0; a.fy = a.m * G - DAMP * a.m * a.vy; a.fx -= DAMP * a.m * a.vx; }
      var lidF = 0;
      for (i = 0; i < ds.length; i++) {
        a = ds[i];
        for (j = i + 1; j < ds.length; j++) {
          b = ds[j];
          var dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r;
          if (dx > rr || dx < -rr || dy > rr || dy < -rr) continue;
          var d2 = dx * dx + dy * dy; if (d2 >= rr * rr) continue;
          var d = Math.sqrt(d2) || 0.001, nx = dx / d, ny = dy / d, ov = rr - d;
          var rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny;
          var f = K * ov - 2 * Math.sqrt(K * Math.min(a.m, b.m)) * 0.3 * vn; if (f < 0) f = 0;
          var tx = -ny, ty = nx, vt = rvx * tx + rvy * ty, ft = -TDAMP * Math.min(a.m, b.m) * vt * 20; var lim = 0.5 * f; if (ft > lim) ft = lim; if (ft < -lim) ft = -lim;
          var fx = f * nx + ft * tx, fy = f * ny + ft * ty;
          a.fx -= fx; a.fy -= fy; b.fx += fx; b.fy += fy;
        }
        // walls, floor, lid
        if (a.x - a.r < 0) a.fx += K * (a.r - a.x) - 20 * a.m * a.vx;
        if (a.x + a.r > W) a.fx -= K * (a.x + a.r - W) + 20 * a.m * a.vx;
        if (a.y + a.r > H) a.fy -= K * (a.y + a.r - H) + 20 * a.m * a.vy;
        if (L.on && a.y - a.r < L.y) { var fl = K * (L.y - (a.y - a.r)); a.fy += fl; lidF += fl; }
      }
      for (i = 0; i < ds.length; i++) { a = ds[i]; a.vx += a.fx / a.m * DT; a.vy += a.fy / a.m * DT; a.x += a.vx * DT; a.y += a.vy * DT; }
      if (L.on) { var lm = 6 + L.load; L.vy += ((lm * G) - lidF - 30 * L.vy) / lm * DT; L.y += L.vy * DT; }
      S.t += DT;
    }
  }
  // Measure contact pushes at rest (stiffness x overlap), for drawing chains and checking answers.
  function measure(S) {
    var ds = S.discs, L = S.lid, cs = [], i, j, a, b;
    ds.forEach(function (d) { d.push = 0; d.floor = 0; d.wall = 0; });
    for (i = 0; i < ds.length; i++) {
      a = ds[i];
      for (j = i + 1; j < ds.length; j++) {
        b = ds[j]; var dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 < rr * rr) { var f = K * (rr - Math.sqrt(d2)); cs.push({ a: i, b: j, f: f }); a.push += f; b.push += f; }
      }
      if (a.y + a.r > H) { var ff = K * (a.y + a.r - H); a.floor = ff; a.push += ff; cs.push({ a: i, b: -1, f: ff, x: a.x, y: H }); }
      if (a.x - a.r < 0) { var fw = K * (a.r - a.x); a.wall = fw; a.push += fw; cs.push({ a: i, b: -2, f: fw, x: 0, y: a.y }); }
      if (a.x + a.r > W) { var fw2 = K * (a.x + a.r - W); a.wall = Math.max(a.wall, fw2); a.push += fw2; cs.push({ a: i, b: -3, f: fw2, x: W, y: a.y }); }
      if (L.on && a.y - a.r < L.y) { var fl = K * (L.y - (a.y - a.r)); a.push += fl; cs.push({ a: i, b: -4, f: fl, x: a.x, y: L.y }); }
    }
    S.contacts = cs; return cs;
  }
  function energy(S) { var e = 0; S.discs.forEach(function (d) { e += d.m * (d.vx * d.vx + d.vy * d.vy); }); if (S.lid.on) e += (6 + S.lid.load) * S.lid.vy * S.lid.vy; return e; }
  function settle(S, maxSteps) { var k = 0; do { step(S, 200); k += 200; } while (k < (maxSteps || 12000) && energy(S) > 0.5); return k; }
  root.PilePhys = { W: W, H: H, make: make, step: step, measure: measure, settle: settle, energy: energy };
  if (typeof module !== "undefined") module.exports = root.PilePhys;
})(typeof window !== "undefined" ? window : globalThis);
