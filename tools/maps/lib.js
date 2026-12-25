/* Baby Pickle maps: one world, drawn from Natural Earth (public domain), for every map game.
   The shapes are small and shipped with the app; nothing is loaded from outside.
   Borders: phones set to India see India's own official outline, all others see the view used in the US.
   Countries are the 193 members of the United Nations. Other land is drawn but never asked about.
   made by tools/maps/build.py; edit the code part in tools/maps/lib.js */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, DATA = __DATA__;
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } })();
  const INDIA = /^Asia\/(Kolkata|Calcutta)$/.test(tz) || /-IN$/i.test((navigator.languages || [navigator.language || ""])[0] || "");
  const undo = (a, s, o) => { const l = []; let x = 0, y = 0; for (let k = 0; k < a.length; k += 2) { x += a[k]; y += a[k + 1]; l.push([x * s[0] + o[0], y * s[1] + o[1]]); } return l; };
  const arcs = [], arc = i => { const k = i < 0 ? ~i : i, a = arcs[k] || (arcs[k] = undo(DATA.a[k], DATA.s, DATA.o)); return i < 0 ? a.slice().reverse() : a; }, shapes = {};
  /* a country's outline: polygons, each a list of rings of [longitude, latitude] */
  function shape(id) {
    if (shapes[id]) return shapes[id];
    const own = INDIA && DATA.in.g[id];
    return shapes[id] = !own && !DATA.g[id] ? [] : own ? own.map(P => P.map(r => undo(r, DATA.in.s, DATA.in.o))) : DATA.g[id].map(P => P.map(r => r.reduce((l, i) => l.concat(l.length ? arc(i).slice(1) : arc(i)), [])));
  }
  const pairs = l => { const o = []; for (let k = 0; k < l.length; k += 2) o.push([l[k], l[k + 1]]); return o; };
  const cont = {}; for (const k in DATA.w) cont[k] = DATA.w[k].map(r => [pairs(r)]);
  const CONT = { na: "North America", sa: "South America", eu: "Europe", as: "Asia", af: "Africa", oc: "Oceania", an: "Antarctica" };
  const list = Object.keys(DATA.c).map(id => { const c = DATA.c[id]; return { id, name: c[0], cont: c[1], at: [c[2], c[3]], cap: c[4] || null, capAt: c[4] ? [c[5], c[6]] : null }; }), byId = {}; list.forEach(c => { byId[c.id] = c; });
  const land = Object.keys(DATA.g); // every drawn piece of land, countries or not

  /* ---- ways to put the round world on a flat screen. Each gives xy(lon, lat) -> [x, y] and path(polygons) -> d ---- */
  const D = Math.PI / 180, f1 = v => v.toFixed(1);
  const flat = xy => ({ xy, path: g => g.map(P => P.map(r => "M" + r.map(p => { const q = xy(p[0], p[1]); return f1(q[0]) + " " + f1(q[1]); }).join("L") + "z").join("")).join("") });
  /* one part of the world, west, south, east, north, made to fit x, y, w, h without stretching */
  function region(b, x, y, w, h) {
    const c = Math.cos((b[1] + b[3]) / 2 * D), k = Math.min(w / ((b[2] - b[0]) * c), h / (b[3] - b[1])), ox = x + (w - (b[2] - b[0]) * c * k) / 2, oy = y + (h - (b[3] - b[1]) * k) / 2;
    const p = flat((lon, lat) => [ox + (lon - b[0]) * c * k, oy + (b[3] - lat) * k]); p.back = (px, py) => [b[0] + (px - ox) / c / k, b[3] - (py - oy) / k]; p.k = k; return p;
  }
  /* the whole world with every country its true size (Equal Earth) */
  function world(x, y, w) {
    const M = Math.sqrt(3) / 2, A = [1.340264, -.081106, .000893, .003796], k = w / 5.4132, h = w * .4867;
    const p = flat((lon, lat) => { const t = Math.asin(M * Math.sin(lat * D)), u = t * t, v = u * u * u; return [x + w / 2 + k * lon * D * Math.cos(t) / (M * (A[0] + 3 * A[1] * u + v * (7 * A[2] + 9 * A[3] * u))), y + h / 2 - k * t * (A[0] + A[1] * u + v * (A[2] + A[3] * u))]; }); p.h = h; return p;
  }
  /* the whole world the way most phone maps draw it, stretched near the poles (Mercator), from 80 north to 60 south */
  function mercator(x, y, w) { const k = w / 360, m = lat => Math.log(Math.tan(Math.PI / 4 + Math.max(-84, Math.min(84, lat)) * D / 2)) / D, top = m(80), p = flat((lon, lat) => [x + (lon + 180) * k, y + (top - m(lat)) * k]); p.h = (top - m(-60)) * k; return p; }
  /* a globe seen from space, turned so that lon, lat is in the middle. xy gives a third number: more than 0 is on the near side */
  function globe(lon0, lat0, r, cx, cy) {
    const sl = Math.sin(lat0 * D), cl = Math.cos(lat0 * D);
    const v = (lon, lat) => { const a = (lon - lon0) * D, c = Math.cos(lat * D), s = Math.sin(lat * D), ca = Math.cos(a); return [c * Math.sin(a), cl * s - sl * c * ca, sl * s + cl * c * ca]; };
    const put = q => f1(cx + r * q[0]) + " " + f1(cy - r * q[1]);
    const xy = (lon, lat) => { const q = v(lon, lat); return [cx + r * q[0], cy - r * q[1], q[2]]; };
    const ring = pts => {
      const V = pts.map(p => v(p[0], p[1])), n = V.length; if (V.every(q => q[2] >= 0)) return "M" + V.map(put).join("L") + "z"; if (V.every(q => q[2] < 0)) return "";
      let d = "", out = null; const st = V.findIndex((q, k) => q[2] >= 0 && V[(k + n - 1) % n][2] < 0), edge = (a, b) => { const t = a[2] / (a[2] - b[2]), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, l = Math.hypot(x, y) || 1; return [x / l, y / l, 0]; };
      for (let k = 0; k <= n; k++) {
        const q = V[(st + k) % n], w = V[(st + k + n - 1) % n];
        if (q[2] >= 0 && w[2] < 0) { const e = edge(w, q); if (out) { let a = Math.atan2(out[1], out[0]), b = Math.atan2(e[1], e[0]) - a; if (b > Math.PI) b -= 2 * Math.PI; if (b < -Math.PI) b += 2 * Math.PI; for (let j = 1; j < 9; j++) d += "L" + put([Math.cos(a + b * j / 9), Math.sin(a + b * j / 9)]); } d += (d ? "L" : "M") + put(e); if (k === n) break; }
        if (q[2] >= 0) d += (d ? "L" : "M") + put(q); else if (w[2] >= 0) { out = edge(w, q); d += "L" + put(out); }
      }
      return d + "z";
    };
    return { xy, path: g => g.map(P => P.map(ring).join("")).join(""), back: (px, py) => { const x = (px - cx) / r, y = -(py - cy) / r, h = x * x + y * y; if (h > 1) return null; const z = Math.sqrt(1 - h), s = cl * y + sl * z; return [lon0 + Math.atan2(x, cl * z - sl * y) / D, Math.asin(s) / D].map((q, k) => (k ? q : ((q + 540) % 360) - 180)); } };
  }
  /* is this place inside the shape? */
  function inside(g, lon, lat) { return g.some(P => P.reduce((on, r) => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > lat) !== (r[j][1] > lat) && lon < (r[j][0] - r[i][0]) * (lat - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; }, false)); }
  /* the box round a shape's biggest piece: west, south, east, north */
  function bounds(g, all) { const size = P => { let a = 0; const r = P[0]; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return Math.abs(a); }, big = all ? g : [g.slice().sort((a, b) => size(b) - size(a))[0]], p = big.flatMap(P => P[0]); return [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))]; }
  const BOX = { eu: [-24, 35, 42, 71], as: [30, -10, 146, 56], af: [-19, -36, 52, 38], na: [-168, 7, -52, 74], sa: [-82, -56, -34, 13], oc: [112, -48, 180, 1] };
  /* land under everything: one path for all of it, or only what touches a box */
  const all = (p, box) => land.filter(id => !box || (b => b[0] < box[2] && b[2] > box[0] && b[1] < box[3] && b[3] > box[1])(bounds(shape(id), true))).map(id => p.path(shape(id))).join("");
  BP.geo = { list, byId, land, shape, cont, CONT, BOX, region, world, mercator, globe, inside, bounds, all, india: INDIA, distance(a, b) { const s = Math.sin((b[1] - a[1]) * D / 2) ** 2 + Math.cos(a[1] * D) * Math.cos(b[1] * D) * Math.sin((b[0] - a[0]) * D / 2) ** 2; return 12742 * Math.asin(Math.sqrt(s)); } };
})();
