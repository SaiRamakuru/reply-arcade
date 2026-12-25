/* Mirror Pickle (Gherkin, ages 7 to 9): paint tiles so both sides of the fold match, then find the fold in a finished picture. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, U = 40, GX = 86, GY = 26, W = `stroke="${N}" stroke-linejoin="round" stroke-linecap="round"`;
  const HUE = { a: ["green", "#8DB87A"], b: ["coral", "#F2B8A0"], c: ["yellow", "#F6DE8D"] };
  const LEFT = [["aa.", "aaa", "aba", ".aa", "..a", "..a"], ["aa.", "abc", "aac", ".ac", "abc", "aa."], ["..a", ".aa", ".ab", "aaa", "..c", "..c"], ["..b", ".bb", "bbb", "aaa", "aca", "aaa"], [".bb", "bbc", "bbc", ".bb", "a.a", ".aa"], ["..c", ".aa", ".ab", ".aa", "aaa", "b.c"], [".aa", ".ca", ".aa", ".ab", ".aa", "..a"], ["a..", "aaa", "aca", "aab", ".aa", "..."], ["c..", "c.c", "ccc", "cbc", "ccc", "..."]];
  const TOP = [["..b...", ".bbb..", "aaaaa."], ["....c.", ".a..aa", "aaaaaa"], ["a..b..", "a.bb.c", "aabbbc"], [".cc...", "...b..", "aabbba"], ["b.....", "bb..a.", "bbbaaa"], ["c...a.", "cc.aaa", ".b..b."]];
  const DIA = [["aaaaa.", "aabb..", "abc...", "ab.c..", "a...c.", ".....c"], ["......", ".aaa..", ".aaba.", ".abaa.", "..aaa.", ".....c"], ["bb.a..", "bba.a.", ".aca.a", "a.a...", ".a....", "..a..."]];
  // more half pictures: a head, a body and feet, stacked in every way
  const HEAD = ["..a aaa", "a.a aaa", "..b .bb", ".aa aca", "c.. aaa", "b.b bbb", ".cc cac", ".b. bbb"], BODY = ["aaa aba", "bbb bcb", ".aa .ac", ".bb abb", "ccc c.c", "aba bab", "aac a.a"], FEET = ["a.a a.a", ".aa ..a", "aaa b.b", "..c ..c", "bbb b.b", ".a. aa.", "aca ..."];
  // deals the whole list out before a puzzle comes back, and never the same one twice in a row
  const used = {}, deal = (R, l, key) => { const g = (a, b) => (b ? g(b, a % b) : a), n = l.length, u = used[key || R.i] = used[key || R.i] || []; let s = Math.max(1, Math.round(n * .382)), k; while (g(s, n) > 1) s++; if (u.length >= n) u.splice(0, u.length - 1); for (k = (R.n * s + R.i * 7) % n; u.includes(k) && u.length < n; k = (k + s) % n); u.push(k); return l[k]; };
  const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
  const wide = h => h.map(s => s + [...s].reverse().join("")), turn = g => g.map((_, r) => g.map(q => q[r]).join("")), tall = t => [...t, ...[...t].reverse()], lean = g => g.map((_, r) => g.map((_, c) => (c < r ? g[c][r] : g[r][c])).join("")), flip = g => g.map(s => [...s].reverse().join(""));
  const TOTEM = HEAD.flatMap(h => BODY.flatMap(b => FEET.map(f => [h, b, f].join(" ").split(" ")))).filter(t => { const n = t.join("").replace(/\./g, "").length; return n > 9 && n < 15; });
  const V = [...LEFT, ...TOTEM].map(wide), H = [...TOP.map(tall), ...V.map(turn)], D = [...DIA, ...V.map(lean)];
  // harder: scattered tiles with no picture to lean on
  const ROW = ["a..", ".b.", "..c", "ab.", ".ca", "b.c", "a.b", ".cb", "ca."], WILD = seq(1, 8).flatMap(q => seq(0, 8).map(p => wide(seq(0, 5).map(r => ROW[(p + r * q + (r >> 1)) % 9])))).filter(g => new Set(g).size > 3);
  const QUAD = ROW.flatMap(p => ROW.flatMap(q => ROW.map(r => [p, q, r]))).filter(t => { const j = t.join(""), n = j.replace(/\./g, "").length; return n > 3 && n < 7 && t[2][2] !== "." && (t[1][2] !== "." || t[2][1] !== ".") && new Set(t).size === 3; }).map(t => tall(wide(t)));
  const same = (pic, k) => pic.every((s, r) => [...s].every((v, c) => { const [y, x] = TWIN[k](r, c); return pic[y][x] === v; }));
  const tile = (r, c, v) => { const x = GX + c * U, y = GY + r * U; return `<rect x="${x + 1.5}" y="${y + 1.5}" width="${U - 3}" height="${U - 3}" rx="7" fill="${HUE[v][1]}" stroke="${N}" stroke-width="2.5"/>` + mark(v, x + U / 2, y + U / 2); };
  const mark = (v, x, y) => (v === "a" ? `<circle cx="${x}" cy="${y}" r="5" fill="#5F8557"/>` : v === "b" ? `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="2" fill="none" stroke="#B5654A" stroke-width="3.500"/>` : `<path d="M${x - 7} ${y}h14M${x} ${y - 7}v14" stroke="#B08A2E" stroke-width="4" stroke-linecap="round"/>`);
  const FOLD = { V: [1, 0], H: [0, 1], D: [Math.SQRT1_2, -Math.SQRT1_2], E: [Math.SQRT1_2, Math.SQRT1_2] }, TWIN = { V: (r, c) => [r, 5 - c], H: (r, c) => [5 - r, c], D: (r, c) => [c, r], E: (r, c) => [5 - c, 5 - r] };
  const line = (k, x, y, s, w) => { const q = s / 2 + (s > 100 ? 9 : 0), [a, b] = { V: [0, 1], H: [1, 0], D: [1, 1], E: [1, -1] }[k]; return `<path d="M${x - a * q} ${y - b * q}L${x + a * q} ${y + b * q}" stroke="#D9776C" stroke-width="${w}" stroke-dasharray="${w * 2.4} ${w * 2}" stroke-linecap="round"/>`; };
  const HIDE = ["VHD", "VHDE"].map(q => V.flatMap((v, n) => [...q].map((k, j) => [k, k === "V" ? v : k === "H" ? turn(v) : k === "D" ? lean(v) : flip(lean(v)), (n * 5 + j) % 4])).filter(([k, p, r]) => r < 2 && [..."VHDE"].every(z => same(p, z) === (z === k))));
  BP.run({
    key: "mmp", title: "Mirror Pickle", per: 4, grace: 2,
    how: [["🎨", "Pick a paint pot. Then tap or drag over the tiles."], ["🪞", "Make the empty side match across the fold."], ["📏", "A tile and its twin are the same distance from the fold."]],
    css: `.pot { transition: transform .15s; transform-box: fill-box; transform-origin: center; } .pot[aria-pressed="true"] { transform: scale(1.08); } .pot, .tl.my { cursor: pointer; } .tl.my { touch-action: none; } .fold { pointer-events: none; }`,
    round(R) {
      const L = R.level, find = R.i === 3, all = [];
      let kind = ["V", L > 2 ? "D" : "H", "X", null][R.i], pic, cur = "a";
      if (find) { [kind, pic] = deal(R, HIDE[L > 1 ? 1 : 0]); } else pic = deal(R, kind === "V" ? (L > 1 ? WILD : V) : { H, D, X: QUAD }[kind]);
      const mine = (r, c) => !find && (kind === "V" ? c > 2 : kind === "H" ? r > 2 : kind === "D" ? r > c : r > 2 || c > 2), now = pic.map((s, r) => [...s].map((v, c) => (mine(r, c) ? "." : v)));
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) if (mine(r, c)) all.push([r, c]);
      const svg = R.svg(340, 292, `<rect width="340" height="292" fill="#D9C3A5"/><path d="M0 58h340M0 146h340M0 234h340" stroke="#CDB48E" stroke-width="3"/><path d="M110 58v88M250 146v88M60 234v58M200 0v58" stroke="#CDB48E" stroke-width="3"/><path d="M72 12h260v266H72z" fill="#C2A987" opacity=".6"/><path d="M68 8h260v268H68z" fill="#FFFDF8" stroke-width="3.5" ${W}/>` +
        `<g id="grid"></g><g class="fold">${find ? "" : (kind === "X" ? ["V", "H"] : [kind]).map(k => line(k, GX + 120, GY + 120, 240, 4)).join("")}</g>` + (find ? `<g transform="translate(34 150) rotate(-14)"><path d="M-8-52l16 60M8-52L-8 8" stroke-width="6" ${W}/><circle cx="-12" cy="18" r="10" fill="none" stroke-width="6" ${W}/><circle cx="12" cy="18" r="10" fill="none" stroke-width="6" ${W}/></g>${BP.pkAt(34, 268, 66)}` : "abc".split("").map((v, k) => `<g class="pot" data-v="${v}" tabindex="0" role="button" aria-label="${HUE[v][0]} paint"><rect x="2" y="${14 + k * 84}" width="62" height="76" fill="transparent"/><circle class="ring" cx="33" cy="${52 + k * 84}" r="31" fill="#FFFDF8" stroke="${N}" stroke-width="3.500"/><path d="M14 ${40 + k * 84}h38l-4 32q-1 5-6 5H24q-5 0-6-5z" fill="#DCEBF5" stroke-width="3" ${W}/><ellipse cx="33" cy="${40 + k * 84}" rx="19" ry="7" fill="${HUE[v][1]}" stroke-width="3" ${W}/>${mark(v, 33, 61 + k * 84)}</g>`).join("")));
      const grid = svg.querySelector("#grid"), key = (el, f) => { el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); };
      const cell = (r, c) => { const x = GX + c * U, y = GY + r * U, v = now[r][c]; return `<rect x="${x}" y="${y}" width="${U}" height="${U}" fill="${mine(r, c) ? "#EAF4F8" : "#FBF7EE"}" stroke="#D3DDE4" stroke-width="1.5"/>${v === "." ? "" : tile(r, c, v)}`; };
      grid.innerHTML = now.map((q, r) => q.map((_, c) => `<g class="tl${mine(r, c) ? " my" : ""}" data-r="${r}" data-c="${c}"${mine(r, c) ? ` tabindex="0" role="button" aria-label="row ${r + 1}, tile ${c + 1}"` : ""}>${cell(r, c)}</g>`).join("")).join("");
      const g = (r, c) => grid.children[r * 6 + c], put = (r, c, v) => { now[r][c] = v; g(r, c).innerHTML = cell(r, c); };
      const ring = l => l.forEach(([r, c]) => g(r, c).insertAdjacentHTML("beforeend", `<circle cx="${GX + c * U + 20}" cy="${GY + r * U + 20}" r="16" fill="none" stroke="#D9776C" stroke-width="4.500"/>`)), clear = () => now.forEach((q, r) => q.forEach((_, c) => { g(r, c).innerHTML = cell(r, c); }));
      if (find) {
        const two = k => `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="7" y="7" width="46" height="46" rx="5" fill="#EAF4F8" stroke="${N}" stroke-width="3"/>${line(k, 30, 30, 52, 4)}</svg>`, nm = { V: "up and down fold", H: "sideways fold", D: "slanted fold", E: "other slanted fold" }; let busy = false;
        R.msg("Where can you fold it so both halves match?");
        const bad = k => { const o = []; pic.forEach((s, r) => [...s].forEach((v, c) => { const [y, x] = TWIN[k](r, c); if (pic[y][x] !== v && v !== ".") o.push([r, c]); })); return o; };
        const pick = k => {
          if (busy) return; clear(); svg.querySelector(".fold").innerHTML = line(k, GX + 120, GY + 120, 240, 5); if (k !== kind) { ring(bad(k)); return R.oops("Fold there and the ringed tiles have no twin."); }
          busy = true; const [a, b] = FOLD[k], cx = GX + 120, cy = GY + 120, half = [...grid.children].filter(el => (+el.dataset.c - 2.5) * a + (+el.dataset.r - 2.5) * b > .1); half.forEach(el => grid.appendChild(el)); let t = 0;
          R.loop(dt => { t = Math.min(1, t + dt / 1.1); const s = Math.cos(t * Math.PI), q = 1 - s; const m = [1 - q * a * a, -q * a * b, -q * a * b, 1 - q * b * b]; half.forEach(el => el.setAttribute("transform", `matrix(${m.map(v => v.toFixed(3)).join(" ")} ${(cx - m[0] * cx - m[2] * cy).toFixed(1)} ${(cy - m[1] * cx - m[3] * cy).toFixed(1)})`)); if (t === 1) { R.win("When both halves match, the fold is a line of symmetry."); return false; } });
        };
        R.choices((L > 1 ? ["V", "H", "D", "E"] : ["V", "H", "D"]).map(k => ({ v: k, label: nm[k], html: two(k) })), pick, L > 1 ? "four" : ""); R.helper(() => pick(kind)); R.sol = nm[kind]; return;
      }
      const pots = [...svg.querySelectorAll(".pot")], choose = v => { cur = v; pots.forEach(p => { const on = p.dataset.v === v; p.querySelector(".ring").setAttribute("fill", on ? "#FFFDF8" : "transparent"); p.querySelector(".ring").setAttribute("stroke", on ? N : "transparent"); p.setAttribute("aria-pressed", String(on)); }); };
      pots.forEach(p => { const f = () => { BP.sfx.tap(); choose(p.dataset.v); }; p.addEventListener("click", f); key(p, f); }); choose("a");
      let brush = null, last = 0; const dab = (r, c, v) => { if (!R.over && mine(r, c) && now[r][c] !== v) { put(r, c, v); if (v !== ".") BP.sfx.pop(); else BP.sfx.tap(); } };
      grid.addEventListener("pointerdown", e => { const t = e.target.closest(".my"); if (!t) return; const r = +t.dataset.r, c = +t.dataset.c; brush = now[r][c] === cur ? "." : cur; last = Date.now(); dab(r, c, brush); });
      grid.addEventListener("pointermove", e => { if (brush === null) return; const el = document.elementFromPoint(e.clientX, e.clientY), t = el && el.closest(".my"); if (t) dab(+t.dataset.r, +t.dataset.c, brush); });
      const up = () => { brush = null; if (last) last = Date.now(); }; ["pointerup", "pointercancel"].forEach(k => window.addEventListener(k, up)); R.clean(() => ["pointerup", "pointercancel"].forEach(k => window.removeEventListener(k, up)));
      const flip = t => { const r = +t.dataset.r, c = +t.dataset.c; dab(r, c, now[r][c] === cur ? "." : cur); };
      grid.addEventListener("click", e => { if (last && Date.now() - last < 600) { last = 0; return; } const t = e.target.closest(".tl"); if (!t || R.over) return; if (t.classList.contains("my")) flip(t); else R.msg("That side is done. Paint its twin across the fold."); });
      grid.querySelectorAll(".my").forEach(t => key(t, () => flip(t)));
      R.msg(kind === "X" ? "Two folds! Copy the corner into the other three parts." : kind === "D" ? "This fold leans. Paint the other half to match." : kind === "H" ? "The fold goes sideways now. Paint the bottom to match." : "Paint the other half so it matches across the fold.");
      R.button("Check", () => {
        clear(); const off = all.filter(([r, c]) => now[r][c] !== "." && now[r][c] !== pic[r][c]), miss = all.filter(([r, c]) => now[r][c] === "." && pic[r][c] !== ".");
        if (off.length) { ring(off); return R.oops(off.some(([r, c]) => pic[r][c] === ".") ? "The ringed tiles have no twin. Count steps from the fold." : "The ringed tiles need the color of their twin."); }
        if (miss.length) return R.oops("So far so good. Some tiles are still missing.");
        R.win(kind === "X" ? "Two folds make four matching parts." : kind === "D" ? "A fold can lean, and twins still match." : kind === "H" ? "A sideways fold flips the top to the bottom." : "Each tile is as far from the fold as its twin.");
      }, "butter");
      R.helper(() => { all.forEach(([r, c]) => { if (now[r][c] !== pic[r][c]) put(r, c, pic[r][c]); }); R.msg("Like this. Now tap Check."); });
      R.sol = all.filter(([r, c]) => pic[r][c] !== ".").map(([r, c]) => [r, c, pic[r][c]]);
    }
  });
})();
