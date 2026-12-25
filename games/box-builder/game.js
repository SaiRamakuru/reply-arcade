/* Box Builder (Dill, ages 10 to 12): pack crates with cubes, build a box for a given volume, then cut an L into two boxes. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, G = ["#C9DFBE", "#A9C79A", "#86AD78"], O = ["#FADACB", "#F2B8A0", "#DE9A80"], J = 'stroke-linejoin="round" stroke-linecap="round"';
  // the angled view: x runs down to the right, y down to the left, z up
  function view(l, w, h, area) { const [ax, ay, aw, ah] = area, u = Math.min(36, aw / ((l + w) * .866), ah / ((l + w) / 2 + h)), ox = ax + aw / 2 - (l - w) * .433 * u, oy = ay + ah / 2 + h * u / 2 - (l + w) * u / 4 + h * u / 2 - h * u / 2; return (x, y, z) => [ox + (x - y) * .866 * u, oy + (x + y) * u / 2 - z * u]; }
  const poly = (P, l, f, s) => `<path d="M${l.map(p => P(...p).map(v => v.toFixed(1)).join(" ")).join("L")}z" fill="${f}" ${s === undefined ? `stroke="${N}" stroke-width="2"` : s} ${J}/>`;
  const cube = (P, x, y, z, c) => poly(P, [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], c[0]) + poly(P, [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], c[1]) + poly(P, [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], c[2]);
  const stack = (P, l) => [...l].sort((a, b) => a[2] - b[2] || a[0] + a[1] - b[0] - b[1]).map(([x, y, z, c]) => cube(P, x, y, z, c || (z % 2 ? O : G))).join("");
  const fill = (l, w, h) => { const o = []; for (let z = 0; z < h; z++) for (let y = 0; y < w; y++) for (let x = 0; x < l; x++) o.push([x, y, z]); return o; };
  const tag = (P, p, dx, dy, t, on) => { const [x, y] = P(...p); return `<g transform="translate(${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)})"><circle r="${on ? 17 : 13.5}" fill="${on ? "#F6DE8D" : "#FFFDF8"}" stroke="${N}" stroke-width="2.500"/><text y="6" text-anchor="middle" font-size="17" font-weight="800" fill="${N}">${t}</text></g>`; };
  const tags = (P, l, w, h, on) => tag(P, [l / 2, w, 0], -13, 13, l, on === 0) + tag(P, [l, w / 2, 0], 13, 13, w, on === 1) + tag(P, [l, 0, h / 2], 19, 0, h, on === 2);
  const back = (P, l, w, h) => poly(P, [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0]], "#E9D6B8") + poly(P, [[0, 0, 0], [0, w, 0], [0, w, h], [0, 0, h]], "#F6EBD6") + poly(P, [[0, 0, 0], [l, 0, 0], [l, 0, h], [0, 0, h]], "#F0E0C4") + (() => { let s = ""; const ln = (a, b) => { s += `<path d="M${P(...a).join(" ")}L${P(...b).join(" ")}" stroke="#C9A98A" stroke-width="1.500"/>`; }; for (let i = 1; i < l; i++) { ln([i, 0, 0], [i, w, 0]); ln([i, 0, 0], [i, 0, h]); } for (let i = 1; i < w; i++) { ln([0, i, 0], [l, i, 0]); ln([0, i, 0], [0, i, h]); } for (let i = 1; i < h; i++) { ln([0, 0, i], [l, 0, i]); ln([0, 0, i], [0, w, i]); } return s; })();
  const front = (P, l, w, h) => [[[0, w, 0], [l, w, 0]], [[l, w, 0], [l, 0, 0]], [[0, w, h], [l, w, h]], [[l, w, h], [l, 0, h]], [[0, w, 0], [0, w, h]], [[l, 0, 0], [l, 0, h]], [[l, w, 0], [l, w, h]]].map(([a, b]) => `<path d="M${P(...a).join(" ")}L${P(...b).join(" ")}" stroke="${N}" stroke-width="3" stroke-linecap="round"/>`).join("");
  const ROOM = `<rect width="340" height="270" fill="#E4EAEE"/><path d="M0 0h340v128H0z" fill="#EEF3F6"/><path d="M0 128h340" stroke="#C6D2DA" stroke-width="4"/><path d="M0 34h340M0 80h340" stroke="#DDE6EB" stroke-width="3"/><g stroke="#D3DDE3" stroke-width="3"><path d="M40 128L0 178M120 128L70 270M220 128l50 142M300 128l40 50"/></g>`;
  // deals the whole list out before a puzzle comes back, and never the same one twice in a row
  const used = {}, deal = (R, l, key) => { const g = (a, b) => (b ? g(b, a % b) : a), n = l.length, u = used[key || R.i] = used[key || R.i] || []; let s = Math.max(1, Math.round(n * .382)), k; while (g(s, n) > 1) s++; if (u.length >= n) u.splice(0, u.length - 1); for (k = (R.n * s + R.i * 7) % n; u.includes(k) && u.length < n; k = (k + s) % n); u.push(k); return l[k]; };
  const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
  BP.run({
    key: "mbb", title: "Box Builder", per: 4, grace: 2,
    how: [["🧊", "Pack cubes in rows, then rows in layers."], ["📚", "Every layer holds the same number of cubes."], ["✂️", "An odd shape can be cut into plain boxes."]],
    round(R) {
      const L = R.level, near = (v, l) => { const o = [v]; l.forEach(q => { if (q > 0 && !o.includes(q) && o.length < 3) o.push(q); }); for (let k = 2; o.length < 3; k++) if (!o.includes(v + k)) o.push(v + k); return R.mix(o).map(q => ({ v: q, html: String(q) })); };
      const scene = (inner, small) => R.svg(340, 270, ROOM + inner + (small ? "" : BP.pkAt(312, 262, 56)));
      if (R.i === 0) { // pack it yourself: cube, row, layer
        const [l, w, h] = deal(R, seq(2, 5).flatMap(x => seq(2, 4).flatMap(y => seq(2, L > 1 ? 5 : 4).map(z => [x, y, z]))).filter(q => (L > 1 ? q[0] * q[1] * q[2] > 23 : q[0] * q[1] * q[2] < 49))), P = view(l, w, h, [26, 18, 270, 226]), all = fill(l, w, h), full = l * w * h, lay = l * w; let n = 0;
        const draw = () => scene(back(P, l, w, h) + stack(P, all.slice(0, n)) + front(P, l, w, h));
        const add = q => { if (n >= full) return; if (n % q) return R.msg(q === l ? "First finish this row with single cubes." : "First finish this layer."); n += q; BP.tone(300 + n / full * 300, .12, { type: "triangle" }); draw(); if (n === full) return ask(); if (n % lay === 0) R.msg(`That layer has ${lay} cubes.`); };
        const ask = () => { R.ctl.innerHTML = ""; R.msg("Packed! How many cubes fill the crate?"); R.choices(near(full, [full - lay, l + w + h, lay + h]), v => v === full ? R.win(`${h} layers of ${lay} make ${full}.`) : R.oops("Count one layer. Then count how many layers.")); R.helper(() => R.msg(`It's ${full}.`)); R.sol = full; };
        draw(); R.msg("Fill the crate. Start with one row."); [["+ Cube", 1], ["+ Row", l], ["+ Layer", lay]].forEach(([t, q], k) => R.button(t, () => add(q), ["quiet", "sky", "butter"][k])); R.helper(() => { n = full; draw(); ask(); });
        R.sol = null; R.dims = [l, w, h]; return;
      }
      if (R.i === 1) { // one layer, or just the edges, then predict
        const [l, w, h, wall] = deal(R, seq(2, 5).flatMap(x => seq(2, 4).flatMap(y => seq(3, 5).flatMap(z => [0, 1].map(q => [x, y, z, q])))).filter(q => q[0] * q[1] * q[2] <= (L > 1 ? 80 : 48) && q[0] * q[1] * q[2] > 17 && (L < 2 || q[0] > 2 && q[1] > 2))), P = view(l, w, h, [30, 16, 262, 222]), all = fill(l, w, h), up = wall && L < 2, lay = up ? l * h : l * w, many = up ? w : h, full = l * w * h, edge = L > 1; let z = 1;
        const draw = () => scene(back(P, l, w, h) + stack(P, all.filter(q => (up ? q[1] : q[2]) < z || (edge && z === 1 && q[2] === 0) || (z === 1 && edge && q[0] === 0 && q[1] === 0)).filter(q => !edge || z > 1 || q[0] === 0 || q[1] === 0)) + front(P, l, w, h) + tags(P, l, w, h));
        draw(); R.msg(edge ? "Only the edges are packed. How many cubes will fill the crate?" : up ? "One wall is in. How many cubes will fill the crate?" : "One layer is in. How many cubes will fill the crate?");
        const go = v => { if (v !== full) return R.oops(v === lay ? (up ? "That's just one wall." : "That's just one layer.") : v === l + w + h ? "Don't add the sides. Multiply them." : up ? "Count one wall. Then count how many walls fit." : "Find one layer. Then multiply by the number of layers."); R.ctl.querySelectorAll("button").forEach(b => { b.disabled = true; }); let t = 0; const more = () => { z++; draw(); BP.tone(300 + z * 50, .14, { type: "triangle" }); if (z >= many) return R.later(() => R.win(up ? "Walls work too. Any way you slice it, the box holds the same." : "Length times width gives one layer. Times height gives them all."), 350); R.later(more, 420); }; R.later(more, t); };
        R.choices(near(full, [full - lay, R.pick([l + w + h, full + l, lay])]), go); R.helper(() => R.msg(`It's ${full}.`)); R.sol = full; return;
      }
      if (R.i === 2) { // build a box that holds V
        const [ans, set] = deal(R, seq(2, 5).flatMap(x => seq(2, 5).flatMap(y => seq(2, 5).flatMap(z => seq(0, 2).map(q => [[x, y, z], q])))).filter(([q, k]) => { const v = q[0] * q[1] * q[2], [m, n] = q.filter((_, j) => j !== k); return m <= n && (L > 1 ? v > 29 : v > 11 && v < 41); })), V = ans[0] * ans[1] * ans[2], d = [2, 2, 2], nm = ["Long", "Wide", "Tall"]; d[set] = ans[set];
        const draw = () => { const [l, w, h] = d, P = view(l, w, h, [34, 14, 254, 224]); scene(stack(P, fill(l, w, h).filter(q => q[0] === l - 1 || q[1] === w - 1 || q[2] === h - 1).map(q => [...q, G])) + tags(P, l, w, h, set)); };
        nm.forEach((t, k) => { if (k === set) return; const e = document.createElement("label"); e.className = "sld"; e.innerHTML = `<span>${t}</span><input type="range" min="2" max="5" step="1" value="${d[k]}" data-k="${k}" aria-label="${t}"><b>${d[k]}</b>`; e.style.margin = "0"; R.ctl.appendChild(e); e.querySelector("input").addEventListener("input", x => { if (R.over) return; d[k] = +x.target.value; e.querySelector("b").textContent = d[k]; draw(); }); });
        const box = document.createElement("div"); box.className = "acts"; R.ctl.appendChild(box); const v = () => d[0] * d[1] * d[2];
        R.button("Check", () => { if (v() === V) R.win(V === 60 ? "3 times 4 times 5 makes 60, in any order." : R.n % 2 ? "Long times wide times tall gives the number of cubes." : "Different boxes can hold the same number of cubes."); else R.oops(`That box holds ${v()} cubes. ${v() > V ? "Make it smaller." : "Make it bigger."}`); }, "butter");
        R.helper(() => { [...R.ctl.querySelectorAll("input")].forEach(e => { const k = +e.dataset.k; e.value = d[k] = ans[k]; e.parentNode.querySelector("b").textContent = ans[k]; }); draw(); R.msg("This one works. Tap Check."); });
        draw(); R.msg(`Build a box that holds ${V} cubes. Make it ${d[set]} ${nm[set].toLowerCase()}.`); R.sol = ans; return;
      }
      // an L on its side: tall part at the back, low part in front
      const [a, b, w, h, H] = deal(R, seq(1, 3).flatMap(a => seq(1, 3).flatMap(b => seq(2, 4).flatMap(w => seq(1, 3).flatMap(h => [1, 2].map(q => [a, b, w, h, h + q]))))).filter(([a, b, w, h, H]) => { const v = a * w * H + b * w * h; return a + b < 6 && a + b > 2 && H < 5 && (L > 1 ? v > 27 && v < 73 : v > 11 && v < 31 && w < 4); })); let cut = null, step = 0, parts;
      const cells = fill(a + b, w, H).filter(([x, , z]) => x < a || z < h), draw = () => {
        const gx = cut === "down" ? .9 : 0, gz = cut === "across" ? .8 : 0, P = view(a + b + gx, w, H + gz, [30, 16, 262, 222]), one = ([x, , z]) => (cut === "down" ? x < a : z < h);
        const list = [...cells].sort((p, q) => p[2] - q[2] || p[0] + p[1] - q[0] - q[1]); let s = (cut ? list.filter(one) : []).concat(cut ? list.filter(c => !one(c)) : list).map(c => (cut && !one(c) ? cube(P, c[0] + gx, c[1], c[2] + gz, O) : cube(P, ...c, G))).join("");
        if (!cut) s += tag(P, [(a + b) / 2, w, 0], -13, 13, a + b) + tag(P, [a + b, w / 2, 0], 13, 13, w) + tag(P, [0, w, H / 2], -19, 0, H) + tag(P, [a + b, 0, h / 2], 19, 0, h) + tag(P, [a / 2, 0, H], 9, -17, a);
        scene(s);
      };
      const ask = () => { const [n, d] = parts[step], t = step ? "Now the orange box. How many cubes?" : "How many cubes are in the green box?"; R.msg(t); R.ctl.innerHTML = ""; R.choices(near(n, [n + d[0] * d[1], d[0] + d[1] + d[2], n - d[0], n + d[1]]), v => { if (v !== n) return R.oops("Count one layer. Then count how many layers."); if (++step === 1) { BP.sfx.good(); R.helper(() => R.msg(`It's ${parts[1][0]}.`)); R.sol = parts[1][0]; return ask(); } R.win(`${parts[0][0]} and ${parts[1][0]} make ${parts[0][0] + parts[1][0]} cubes.`); }); };
      const slice = k => { cut = k; BP.sfx.pop(); parts = k === "down" ? [[a * w * H, [a, w, H]], [b * w * h, [b, w, h]]] : [[(a + b) * w * h, [a + b, w, h]], [a * w * (H - h), [a, w, H - h]]]; draw(); R.sol = parts[0][0]; R.helper(() => R.msg(`It's ${parts[step][0]}.`)); ask(); };
      draw(); R.msg("This shape is an L. Cut it into two boxes."); R.button("Cut down", () => slice("down"), "butter"); R.button("Cut across", () => slice("across"), "sky"); R.helper(() => slice("down")); R.sol = null;
    }
  });
})();
