/* Baby Pickle flags: real flags made of plain shapes, for the flag games. Colors are each flag's own, a little softened.
   BP.flags.JPN = { w, h, parts }: width and height in the flag's own units, parts from back to front. A part is { s: shape, c: color, d: path } */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const COL = { white: "#FDFCF8", red: "#CF5A62", dred: "#B9505C", blue: "#5474AC", dblue: "#4A5A8A", sky: "#4F86B6", yellow: "#F2CF6C", gold: "#EFC45C", green: "#5D9E7A", dgreen: "#4C8570", orange: "#E79C62", black: "#3C424F" };
  const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`, round = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
  const star = (x, y, r) => "M" + Array.from({ length: 10 }, (_, k) => { const a = Math.PI * k / 5, q = k % 2 ? r * .382 : r; return `${(x + q * Math.sin(a)).toFixed(3)} ${(y - q * Math.cos(a)).toFixed(3)}`; }).join("L") + "z";
  /* stripes across (h) or standing up (v): [color, size]... */
  const bars = (dir, w, h, list) => { const sum = list.reduce((a, q) => a + (q[1] || 1), 0); let at = 0; return list.map(q => { const k = q[1] || 1, z = (dir === "h" ? h : w) / sum, p = { s: "stripe", c: q[0], share: [k, sum], d: dir === "h" ? box(0, at * z, w, k * z) : box(at * z, 0, k * z, h) }; at += k; return p; }); };
  const F = {}, put = (id, w, h, parts, dir) => { F[id] = { id, w, h, parts, dir }; }, B = (id, w, h, dir, ...l) => put(id, w, h, bars(dir, w, h, l.map(q => (typeof q === "string" ? [q] : q))), dir);
  B("FRA", 3, 2, "v", "blue", "white", "red"); B("ITA", 3, 2, "v", "green", "white", "red"); B("NGA", 2, 1, "v", "green", "white", "green"); B("PER", 3, 2, "v", "red", "white", "red");
  B("CIV", 3, 2, "v", "orange", "white", "green"); B("IRL", 2, 1, "v", "green", "white", "orange"); B("IDN", 3, 2, "h", "red", "white"); B("POL", 8, 5, "h", "white", "red");
  B("DEU", 5, 3, "h", "black", "red", "gold"); B("AUT", 3, 2, "h", "red", "white", "red"); B("NLD", 3, 2, "h", "dred", "white", "dblue"); B("GAB", 4, 3, "h", "green", "yellow", "sky");
  B("MUS", 3, 2, "h", "red", "dblue", "yellow", "green"); B("COL", 3, 2, "h", ["yellow", 2], "dblue", "red"); B("THA", 3, 2, "h", "dred", "white", ["dblue", 2], "white", "dred"); B("CRI", 5, 3, "h", "dblue", "white", ["red", 2], "white", "dblue");
  put("GHA", 3, 2, [...bars("h", 3, 2, [["red"], ["yellow"], ["green"]]), { s: "star", c: "black", d: star(1.5, 1.035, .368) }], "h");
  put("CZE", 3, 2, [...bars("h", 3, 2, [["white"], ["red"]]), { s: "triangle", c: "dblue", d: "M0 0L1.500 1L0 2z" }], "h");
  put("JPN", 3, 2, [{ s: "cloth", c: "white", d: box(0, 0, 3, 2) }, { s: "circle", c: "red", d: round(1.5, 1, .6) }]);
  put("BGD", 10, 6, [{ s: "cloth", c: "dgreen", d: box(0, 0, 10, 6) }, { s: "circle", c: "red", d: round(4.5, 3, 2) }]);
  /* crosses: pole side, bar, far side; above, bar, below; an inner cross when there is one */
  const cross = (id, a, b, c, d, field, col, inner) => { const w = a + b + c, h = d * 2 + b, x = q => `M${a + q} 0h${b - 2 * q}v${d + q}h${c + q}v${b - 2 * q}h${-c - q}v${d + q}h${2 * q - b}v${-d - q}h${-a - q}v${2 * q - b}h${a + q}z`; put(id, w, h, [{ s: "cloth", c: field, d: box(0, 0, w, h) }, { s: "cross", c: col, d: x(0) }, ...(inner ? [{ s: "cross", c: inner, d: x(1) }] : [])]); F[id].cross = { a, b, c, d, field, col, inner }; };
  cross("SWE", 5, 2, 9, 4, "sky", "yellow"); cross("FIN", 5, 3, 10, 4, "white", "blue"); cross("DNK", 6, 2, 9, 6, "red", "white"); cross("NOR", 6, 4, 12, 6, "red", "white", "dblue");
  /* a flag drawn at x, y, w wide. o.skip: parts to leave out */
  const flagAt = (f, x, y, w, o) => { const q = typeof f === "string" ? F[f] : f, k = w / q.w; o = o || {}; return `<g transform="translate(${x} ${y}) scale(${k.toFixed(4)})">${q.parts.map((p, i) => (o.skip && o.skip(p, i) ? "" : `<path d="${p.d}" fill="${COL[p.c]}"/>`)).join("")}<path d="${box(0, 0, q.w, q.h)}" fill="none" stroke="${N}" stroke-width="${((o.line || 3) / k).toFixed(4)}" stroke-linejoin="round"/></g>`; };
  Object.assign(BP, { flags: F, flagAt, flagCol: COL });
})();
