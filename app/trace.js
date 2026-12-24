/* Baby Pickle tracing: letters, numbers and lines a child follows with a finger.
   Every stroke has the order and direction schools teach (print letters in the Zaner-Bloser style, starting at the top).
   A letter lives in a box where 0 is the top line, 50 the middle, 100 the ground line and 140 the bottom of a tail.
   The path is forgiving: a finger can lift, wander and come back, and the brine waits where it stopped. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  // letter: [width, stroke, stroke, ...]
  const CAPS = {
    A: [80, "M40 0L6 100", "M40 0L74 100", "M18 64L62 64"], B: [68, "M10 0L10 100", "M10 0L32 0A24 24 0 0 1 32 48L10 48L34 48A26 26 0 0 1 34 100L10 100"], C: [78, "M72 22A38 50 0 1 0 72 78"], D: [80, "M10 0L10 100", "M10 0L28 0A46 50 0 0 1 28 100L10 100"],
    E: [66, "M10 0L10 100", "M10 0L58 0", "M10 48L50 48", "M10 100L58 100"], F: [66, "M10 0L10 100", "M10 0L58 0", "M10 48L50 48"], G: [86, "M73 22A38 50 0 1 0 79 56L50 56"], H: [76, "M10 0L10 100", "M66 0L66 100", "M10 48L66 48"],
    I: [60, "M30 0L30 100", "M10 0L50 0", "M10 100L50 100"], J: [74, "M46 0L46 76A20 24 0 0 1 6 76", "M24 0L68 0"], K: [72, "M10 0L10 100", "M62 0L10 54", "M24 41L64 100"], L: [64, "M10 0L10 100L58 100"],
    M: [90, "M8 0L8 100", "M8 0L45 72L82 0L82 100"], N: [76, "M10 0L10 100", "M10 0L66 100L66 0"], O: [88, "M44 0A40 50 0 0 0 44 100A40 50 0 0 0 44 0"], P: [66, "M10 0L10 100", "M10 0L32 0A26 26 0 0 1 32 52L10 52"],
    Q: [92, "M44 0A40 50 0 0 0 44 100A40 50 0 0 0 44 0", "M52 70L86 104"], R: [68, "M10 0L10 100", "M10 0L32 0A26 26 0 0 1 32 52L10 52", "M30 52L62 100"], S: [72, "M63 18C54 -5 10 -6 10 24C10 48 66 48 66 74C66 106 14 108 6 82"], T: [76, "M38 0L38 100", "M6 0L70 0"],
    U: [76, "M10 0L10 66A28 34 0 0 0 66 66L66 0"], V: [80, "M6 0L40 100L74 0"], W: [100, "M4 0L27 100L50 20L73 100L96 0"], X: [78, "M8 0L70 100", "M70 0L8 100"], Y: [80, "M8 0L40 50", "M72 0L40 50L40 100"], Z: [76, "M8 0L68 0L8 100L68 100"]
  };
  const SMALL = {
    a: [66, "M56 64A25 25 0 1 0 58 75L58 50L58 100"], b: [68, "M10 0L10 100L10 75A25 25 0 1 1 11 82"], c: [58, "M52 60A25 25 0 1 0 52 90"], d: [66, "M56 64A25 25 0 1 0 58 75L58 0L58 100"], e: [64, "M10 74L58 74A24 25 0 1 0 53 91"],
    f: [48, "M44 9C38 -3 22 -2 22 18L22 100", "M6 50L40 50"], g: [66, "M56 64A25 25 0 1 0 58 75L58 50L58 118A23 22 0 0 1 13 124"], h: [64, "M10 0L10 100L10 74A22 24 0 0 1 54 74L54 100"], i: [24, "M12 50L12 100", "M12 28L12 29"], j: [40, "M30 50L30 122A15 17 0 0 1 2 128", "M30 28L30 29"],
    k: [56, "M10 0L10 100", "M46 50L10 80", "M24 69L48 100"], l: [24, "M12 0L12 100"], m: [88, "M10 50L10 100L10 70A17 20 0 0 1 44 70L44 100L44 70A17 20 0 0 1 78 70L78 100"], n: [64, "M10 50L10 100L10 74A22 24 0 0 1 54 74L54 100"], o: [70, "M35 50A25 25 0 0 0 35 100A25 25 0 0 0 35 50"],
    p: [68, "M10 50L10 140L10 75A25 25 0 1 1 11 82"], q: [76, "M56 64A25 25 0 1 0 58 75L58 50L58 126Q58 142 72 134"], r: [50, "M10 50L10 100L10 72A24 21 0 0 1 46 57"], s: [56, "M47 61C40 46 10 46 10 62C10 77 50 73 50 87C50 104 14 104 6 91"], t: [44, "M22 10L22 100", "M6 50L38 50"],
    u: [64, "M10 50L10 78A22 22 0 0 0 54 78L54 50L54 100"], v: [60, "M6 50L30 100L54 50"], w: [80, "M4 50L22 100L40 56L58 100L76 50"], x: [60, "M8 50L52 100", "M52 50L8 100"], y: [62, "M8 50L32 98", "M56 50L14 140"], z: [58, "M8 50L50 50L8 100L50 100"]
  };
  const NUMS = {
    0: [72, "M36 0A30 50 0 0 0 36 100A30 50 0 0 0 36 0"], 1: [40, "M20 0L20 100"], 2: [70, "M9 24A26 26 0 1 1 55 42L8 100L62 100"], 3: [70, "M10 14C24 -6 58 -2 58 24C58 44 40 48 28 48C46 48 64 54 64 74C64 104 22 108 6 84"], 4: [72, "M18 0L10 62L66 62", "M50 0L50 100"],
    5: [70, "M14 0L12 44C30 32 64 38 64 68C64 104 22 106 6 86", "M14 0L58 0"], 6: [68, "M50 0C20 20 8 48 8 70A26 29 0 0 0 60 70A26 25 0 0 0 9 63"], 7: [68, "M8 0L62 0L24 100"], 8: [70, "M56 14C46 -6 12 -4 12 22C12 46 62 48 62 76C62 106 8 106 8 76C8 50 58 44 56 14"], 9: [70, "M57 16A26 26 0 1 0 60 26L60 0L60 100"]
  };
  // joined-up letters: each starts and ends on the ground line, so words run on in one stroke. dots and crosses come last
  const JOIN = {
    a: [60, "C8 76 22 50 46 53C24 44 8 62 10 80C12 104 42 104 48 62L48 52L48 84Q48 100 60 100"], c: [50, "C8 76 22 52 42 57C30 44 10 56 10 78C10 100 34 104 50 100"], d: [60, "C8 76 22 50 46 53C24 44 8 62 10 80C12 104 42 104 48 62L48 2L48 84Q48 100 60 100"],
    e: [46, "C18 96 42 84 40 64C38 46 14 48 14 76C14 98 30 102 46 100"], f: [52, "C18 90 40 50 38 16C36 -4 18 0 18 30L18 128C18 148 36 140 34 120C33 108 26 102 22 98C30 102 40 100 52 100"], g: [60, "C8 76 22 50 46 53C24 44 8 62 10 80C12 104 42 104 48 62L48 52L48 120C48 146 22 146 24 128C26 114 44 108 60 100"],
    h: [66, "C18 90 40 50 38 16C36 -4 18 0 18 30L18 100C20 70 30 52 42 52C54 52 54 64 54 74L54 86Q54 100 66 100"], i: [36, "C10 96 20 74 24 50L24 84Q24 100 36 100", [24, 30]], l: [36, "C18 90 40 50 38 16C36 -4 18 0 18 30L18 82Q18 100 36 100"],
    m: [102, "C4 80 8 52 18 52C26 52 26 60 26 70L26 100C28 72 36 52 44 52C54 52 56 64 56 74L56 100C58 72 66 52 76 52C88 52 90 64 90 74L90 86Q90 100 102 100"], n: [70, "C4 80 8 52 18 52C26 52 26 60 26 70L26 100C28 72 36 52 46 52C58 52 58 64 58 74L58 86Q58 100 70 100"],
    p: [66, "C10 92 20 72 24 50L24 138L24 78C26 56 36 50 46 52C62 56 60 100 40 100C34 100 29 96 27 92C34 102 52 102 66 100"], r: [50, "C10 92 16 64 20 48Q28 58 38 56L38 84Q38 100 50 100"], s: [52, "C10 94 24 70 30 50C32 70 44 82 40 92C36 102 18 102 12 94C22 102 36 102 52 100"],
    t: [38, "C12 94 22 50 26 12L26 84Q26 100 38 100", [12, 44, 42, 44]], u: [68, "C10 96 20 74 24 50L24 80C24 104 52 104 56 78L56 50L56 84Q56 100 68 100"], y: [66, "C4 80 8 52 18 52C26 52 24 64 24 76C24 104 50 104 54 78L54 50L54 120C54 146 28 146 30 128C32 114 50 108 66 100"]
  };
  /* a joined word as strokes, drawn with a slight lean */
  function joined(word) {
    let x = 0, d = "M0 100"; const late = [], lean = (px, py) => [px + (100 - py) * 0.16, py];
    for (const ch of word) {
      const [w, body, end] = JOIN[ch];
      d += body.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, a, b) => lean(x + +a, +b).map(v => v.toFixed(1)).join(" "));
      if (end) { const a = lean(x + end[0], end[1]), b = end.length > 2 ? lean(x + end[2], end[3]) : [a[0], a[1] + 1]; late.push(`M${a.join(" ")}L${b.join(" ")}`); }
      x += w;
    }
    return [x, d, ...late];
  }

  /* a path (M L Q C A) -> points about 2 units apart */
  function points(d, step) {
    const t = d.match(/[MLQCA]|-?[\d.]+/g), out = []; let i = 0, x = 0, y = 0; const n = () => +t[i++], raw = [];
    while (i < t.length) {
      const c = t[i++];
      if (c === "M") { x = n(); y = n(); raw.push([x, y]); }
      if (c === "L") { const a = n(), b = n(); raw.push([a, b]); x = a; y = b; }
      if (c === "Q") { const a = n(), b = n(), e = n(), f = n(); for (let k = 1; k <= 24; k++) { const u = k / 24, v = 1 - u; raw.push([v * v * x + 2 * v * u * a + u * u * e, v * v * y + 2 * v * u * b + u * u * f]); } x = e; y = f; }
      if (c === "C") { const a = n(), b = n(), g = n(), h = n(), e = n(), f = n(); for (let k = 1; k <= 32; k++) { const u = k / 32, v = 1 - u; raw.push([v * v * v * x + 3 * v * v * u * a + 3 * v * u * u * g + u * u * u * e, v * v * v * y + 3 * v * v * u * b + 3 * v * u * u * h + u * u * u * f]); } x = e; y = f; }
      if (c === "A") {
        let rx = n(), ry = n(); n(); const big = n(), sw = n(), e = n(), f = n();
        const mx = (x - e) / 2, my = (y - f) / 2, l = mx * mx / rx / rx + my * my / ry / ry; if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
        const q = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * my * my - ry * ry * mx * mx) / (rx * rx * my * my + ry * ry * mx * mx))) * (big === sw ? -1 : 1);
        const cx = q * rx * my / ry, cy = -q * ry * mx / rx, ox = cx + (x + e) / 2, oy = cy + (y + f) / 2;
        const a0 = Math.atan2((my - cy) / ry, (mx - cx) / rx); let da = Math.atan2((-my - cy) / ry, (-mx - cx) / rx) - a0;
        if (sw && da < 0) da += Math.PI * 2; if (!sw && da > 0) da -= Math.PI * 2;
        for (let k = 1; k <= 48; k++) raw.push([ox + rx * Math.cos(a0 + da * k / 48), oy + ry * Math.sin(a0 + da * k / 48)]);
        x = e; y = f;
      }
    }
    step = step || 2; let left = 0; out.push(raw[0]);
    for (let k = 1; k < raw.length; k++) { const [ax, ay] = raw[k - 1], [bx, by] = raw[k], len = Math.hypot(bx - ax, by - ay); let at = step - left; while (at <= len) { out.push([ax + (bx - ax) * at / len, ay + (by - ay) * at / len]); at += step; } left = len - (at - step); }
    const z = raw[raw.length - 1], o = out[out.length - 1]; if (Math.hypot(z[0] - o[0], z[1] - o[1]) > .4) out.push(z);
    return out;
  }
  const line = p => "M" + p.map(q => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L");

  /* BP.trace(R, { g, strokes, x, y, s, road, juice, off(), stroke(k), done() })
     g: the svg group to draw in. strokes: paths in letter units, put at x,y and made s times bigger.
     road: how wide the path is, in picture units. off: the finger left the path (called once each time). */
  function trace(R, o) {
    const svg = o.g.ownerSVGElement, W = svg.viewBox.baseVal ? svg.viewBox.baseVal.width : +svg.getAttribute("viewBox").split(" ")[2], s = o.s, road = o.road || 34, tol = Math.max(24, road * .8), juice = o.juice || "#8DB87A";
    const P = o.strokes.map(d => points(d, 2 / s).map(p => [o.x + p[0] * s, o.y + p[1] * s])), tap = P.map(p => p.length < 6);
    let k = 0, at = 0, on = false, last = null, out = false, busy = false;
    const el = (n, a) => { const e = document.createElementNS("http://www.w3.org/2000/svg", n); for (const q in a) e.setAttribute(q, a[q]); return e; };
    const join = { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, d = P.map(line);
    d.forEach(q => o.g.appendChild(el("path", { d: q, stroke: N, "stroke-width": road + 6, ...join }))); // one outline behind the whole letter
    d.forEach(q => o.g.appendChild(el("path", { d: q, stroke: "#fff", "stroke-width": road, ...join })));
    const wet = P.map(() => { const e = el("path", { d: "", stroke: juice, "stroke-width": road > 20 ? road - 7 : road - 4, ...join }); o.g.appendChild(e); return e; });
    const dash = el("path", { d: "", stroke: "#B9CBD8", "stroke-width": 3, "stroke-dasharray": "2 9", ...join }); o.g.appendChild(dash);
    const tip = el("path", { d: "", stroke: "#7D97AC", "stroke-width": 4, ...join }); o.g.appendChild(tip);
    const head = el("g", { class: "tr-head", tabindex: "0", role: "button", "aria-label": "Slide along the path" }), hr = Math.max(17, road * .56);
    head.innerHTML = `<circle r="${Math.max(24, hr + 6)}" fill="transparent"/><circle r="${hr}" fill="#A9C79A" stroke="${N}" stroke-width="3.5"/><circle cx="${-hr * .34}" cy="${-hr * .12}" r="2.6" fill="${N}"/><circle cx="${hr * .34}" cy="${-hr * .12}" r="2.6" fill="${N}"/><path d="M${-hr * .28} ${hr * .3}q${hr * .28} ${hr * .3} ${hr * .56} 0" fill="none" stroke="${N}" stroke-width="2.6" stroke-linecap="round"/>`;
    o.g.appendChild(head); svg.style.touchAction = "none"; svg.style.cursor = "pointer";
    function paint() {
      if (k >= P.length) { head.remove(); dash.remove(); tip.remove(); return; }
      const p = P[k]; wet[k].setAttribute("d", at || tap[k] ? line(p.slice(0, at + 1)) + (at ? "" : "h.1") : ""); if (!at) wet[k].setAttribute("d", "");
      head.setAttribute("transform", `translate(${p[at][0].toFixed(1)} ${p[at][1].toFixed(1)})`);
      dash.setAttribute("d", tap[k] ? "" : line(p.slice(at)));
      // an arrow head a little way on, so the way to go is clear
      const j = Math.min(p.length - 1, at + Math.round(hr / 2 + 13)), i = Math.max(0, j - 3); if (tap[k] || j - at < 10) { tip.setAttribute("d", ""); return; }
      const a = Math.atan2(p[j][1] - p[i][1], p[j][0] - p[i][0]), w = 9, q = (r, t) => `${(p[j][0] - r * Math.cos(a + t)).toFixed(1)} ${(p[j][1] - r * Math.sin(a + t)).toFixed(1)}`;
      tip.setAttribute("d", `M${q(w, .7)}L${p[j][0].toFixed(1)} ${p[j][1].toFixed(1)}L${q(w, -.7)}`);
    }
    function move(to) {
      const was = Math.floor(at / 14); at = to; if (Math.floor(at / 14) !== was) BP.tone(300 + 240 * at / P[k].length, .07, { vol: .05, type: "triangle" });
      if (at >= P[k].length - 4) {
        at = P[k].length - 1; wet[k].setAttribute("d", tap[k] ? line(P[k]) : line(P[k])); on = false; out = false; BP.sfx.pop(); const was = k++; at = 0; paint();
        if (o.stroke) o.stroke(was, P.length);
        if (k >= P.length) { stop(); o.done(); }
      } else paint();
    }
    const near = q => { const p = P[k]; let b = -1, m = tol; for (let j = at; j <= Math.min(p.length - 1, at + 15); j++) { const h = Math.hypot(q[0] - p[j][0], q[1] - p[j][1]); if (h < m - .01) { m = h; b = j; } } return b; };
    const pos = e => { const r = svg.getBoundingClientRect(), z = W / (r.width || W); return [(e.clientX - r.left) * z, (e.clientY - r.top) * z]; };
    function down(e) {
      if (busy || k >= P.length || R.over) return;
      const q = pos(e), h = P[k][at]; if (Math.hypot(q[0] - h[0], q[1] - h[1]) > Math.max(38, road)) return;
      if (e.preventDefault) e.preventDefault(); on = true; last = q; try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      if (tap[k]) move(P[k].length);
    }
    function drag(e) {
      if (!on || busy) return;
      const q = pos(e), n = Math.max(1, Math.ceil(Math.hypot(q[0] - last[0], q[1] - last[1]) / 6)), from = last; last = q;
      for (let j = 1; j <= n && on; j++) {
        const c = [from[0] + (q[0] - from[0]) * j / n, from[1] + (q[1] - from[1]) * j / n], b = near(c);
        if (b >= 0) { out = false; if (b > at) move(b); }
        else if (!out && Math.hypot(c[0] - P[k][at][0], c[1] - P[k][at][1]) > tol * 2.1) { out = true; if (o.off) o.off(); }
      }
    }
    const up = () => { on = false; };
    const key = e => { if ((e.key === "Enter" || e.key === " " || /^Arrow/.test(e.key)) && !busy && k < P.length && !R.over) { e.preventDefault(); move(Math.min(P[k].length, at + 12)); if (k < P.length) head.focus(); } };
    svg.addEventListener("pointerdown", down); svg.addEventListener("pointermove", drag); svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up); head.addEventListener("keydown", key);
    const stop = () => { svg.removeEventListener("pointerdown", down); svg.removeEventListener("pointermove", drag); svg.style.cursor = ""; };
    paint();
    /* draws the rest by itself, slowly */
    function show() { if (busy || k >= P.length) return; busy = true; on = false; let run = 0; R.loop(dt => { run += dt * 95; const j = Math.floor(run); if (j) { run -= j; move(Math.min(P[k].length, at + j)); } return k < P.length; }); }
    /* the points a finger would pass, for the test */
    const finger = () => P.slice(k).map((p, n) => p.slice(n ? 0 : at).filter((q, j, l) => j % 4 === 0 || j === l.length - 1));
    return { show, finger, get left() { return P.length - k; }, svg };
  }
  /* puts glyphs side by side: [{ w, strokes }] -> strokes in one box */
  function glyph(ch) { const g = CAPS[ch] || SMALL[ch] || NUMS[ch]; return { w: g[0], strokes: g.slice(1) }; }
  /* the plain letter as one drawing, for labels and shelves */
  function letter(ch, x, y, s, c, w) { return glyph(ch).strokes.map(q => `<path d="${line(points(q, 3).map(p => [x + p[0] * s, y + p[1] * s]))}" fill="none" stroke="${c || N}" stroke-width="${w || 9 * s}" stroke-linecap="round" stroke-linejoin="round"/>`).join(""); }
  Object.assign(BP, { trace, glyph, letter, joined, points });
})();
