/* Flag Factory (Gherkin, ages 7 to 9): cut cloth into equal parts, dye the right share, set a cross, then send the flags home. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, st = `stroke="${N}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const WORD = { white: "white", red: "red", dred: "red", blue: "blue", dblue: "blue", sky: "blue", yellow: "yellow", gold: "yellow", green: "green", orange: "orange", black: "black" };
  const EVEN = ["FRA", "POL", "NGA", "DEU", "IDN", "ITA", "AUT", "PER", "CIV", "GAB", "IRL"], ODD = ["COL", "THA", "MUS", "CRI"], CROSS = [["SWE", "DNK"], ["FIN", "DNK"], ["NOR", "FIN"]];
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), cap = s => s[0].toUpperCase() + s.slice(1);
  const PART = { 2: "half", 3: "third", 4: "quarter", 5: "fifth", 6: "sixth", 8: "eighth", 12: "twelfth" }, NUM = ["none", "one", "two", "three", "four", "five"];
  const frac = (a, b) => { const g = gcd(a, b); a /= g; b /= g; return b === 1 ? "all of it" : `${NUM[a]} ${PART[b]}${a > 1 ? "s" : ""}`; };
  // where each flag goes: something true about the place, to read off the map
  const CLUE = {
    COL: "Colombia is in the top left corner of South America.", THA: "Thailand is in Asia, between India and Vietnam.", DEU: "Germany is in the middle of Europe.", NGA: "Nigeria is in the bend on the west side of Africa.",
    PER: "Peru is on the west coast of South America.", IDN: "Indonesia is a long chain of islands on the equator.", SWE: "Sweden is in the north of Europe.", ITA: "Italy is shaped like a boot.",
    CRI: "Costa Rica is on the thin strip of land between two oceans.", GAB: "Gabon is in the middle of Africa, on the west coast.", FIN: "Finland is in the north of Europe, next to Russia."
  };
  const SPOT = { IDN: [114, -1], NGA: [8, 9.5], CRI: [-84, 10], ITA: [12.5, 42.8] };
  BP.run({
    key: "gff", title: "Flag Factory", per: 5, grace: 3,
    how: [["✂️", "Cut the cloth into equal parts."], ["🎨", "Tap a dye pot. It dyes the marked part. Tap a part to move the mark."], ["🌍", "Match the order card, then send the flags home."]],
    css: `.ff-p { cursor: pointer; } .ff-f { cursor: grab; }`,
    round(R) {
      const F = BP.flags, C = BP.flagCol, hard = R.level - 1, name = id => BP.geo.byId[id].name;
      const room = h => `<rect width="340" height="${h}" fill="#F1E8DA"/><path d="M0 0h340v26H0z" fill="#E4D5BC"/><path d="M20 26v${h}M320 26v${h}" stroke="#E4D5BC" stroke-width="10"/><path d="M0 ${h - 92}h340v92H0z" fill="#D9BD94"/><path d="M0 ${h - 92}h340" stroke="${N}" stroke-width="3"/>`;
      const clip = (x, y) => `<rect x="${x - 11}" y="${y - 6}" width="22" height="12" rx="4" fill="#9FB3C2" stroke="${N}" stroke-width="2.500"/>`;
      const ticket = (x, y, w, inner, h) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#FFFDF8" stroke="${N}" stroke-width="2.500"/>${clip(x + w / 2, y)}${inner}</g>`;
      const text = (x, y, s, t, a) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" fill="${N}" ${a || ""}>${t}</text>`;
      const miss = t => { R.oops(t); R.ctl.style.paddingBottom = R.ctl.style.paddingBottom ? "" : "1px"; }; // a two-line reason: let the kit fit the picture again
      let pot = null, cur = 0; const pots = (list, y) => { const w = Math.min(66, 324 / list.length); return list.map((c, k) => { const x = 170 + (k - (list.length - 1) / 2) * w; return `<g class="ff-p" data-c="${c}" tabindex="0" role="button" aria-label="${WORD[c]} dye"><rect x="${x - w / 2}" y="${y - 40}" width="${w}" height="80" fill="transparent"/><path class="ring" d="M${x - 27} ${y - 26}h54l-4 46q-1 8-9 8h-28q-8 0-9-8z" fill="${pot === c ? "#FFFDF8" : "#EFE4D0"}" stroke="${N}" stroke-width="${pot === c ? 5 : 3}" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y - 25}" rx="27" ry="8.500" fill="${C[c]}" stroke="${N}" stroke-width="${pot === c ? 4 : 3}"/>${text(x, y + 9, 12, WORD[c])}</g>`; }).join(""); };
      const press = (root, sel, fn) => root.querySelectorAll(sel).forEach(e => { e.addEventListener("click", () => { if (!R.over) fn(e); }); e.addEventListener("keydown", v => { if (v.key === "Enter" || v.key === " ") { v.preventDefault(); if (!R.over) fn(e); } }); });
      /* the marked part takes the next dye, then the mark moves on to the next empty part */
      const brush = (svg, dye, draw) => { press(svg, ".ff-c", e => { cur = +e.dataset.k; BP.sfx.tap(); draw(); }); press(svg, ".ff-p", e => { pot = e.dataset.c; dye[cur] = pot; BP.sfx.pop(); const n = dye.length; for (let j = 1; j <= n; j++) if (!dye[(cur + j) % n]) { cur = (cur + j) % n; break; } draw(); }); };
      const slider = (label, max, v, fn, min) => { const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span>${label}</span><input type="range" min="${min || 0}" max="${max}" step="1" value="${v}"><b>${v}</b>`; R.ctl.appendChild(l); const i = l.querySelector("input"); i.addEventListener("input", () => { l.querySelector("b").textContent = i.value; fn(+i.value); }); return { set(x) { i.value = x; l.querySelector("b").textContent = x; fn(x); }, el: i }; };

      if (R.i < 2) { // cut and dye
        const id = R.i ? ODD[(R.n + hard) % 4] : EVEN[(R.n * 3 + hard) % EVEN.length], f = F[id], want = f.parts.filter(p => p.s === "stripe"), sum = want[0].share[1], cw = 200, ch = cw * f.h / f.w, X = 24, Y = 42 + Math.max(0, (134 - ch) / 2);
        const need = [...new Set(want.map(p => p.c))], extra = R.mix(["orange", "green", "blue", "yellow", "red", "black"].filter(c => !need.some(q => WORD[q] === WORD[c]))).slice(0, hard || R.i ? 1 : 1), list = R.mix([...need, ...extra]), tot = {}; want.forEach(p => { tot[p.c] = (tot[p.c] || 0) + p.share[0]; });
        const seq = (a, n) => a.flatMap(c => Array(60 / n).fill(c)).join(), goal = want.flatMap(p => Array(60 / sum * p.share[0]).fill(p.c)).join(); let n = R.i ? 3 : 2, dye = [], svg = R.svg(340, 300, "");
        if (!R.i && sum === 2) n = 3; dye = Array(n).fill(null);
        const rows = need.map((c, k) => { const g = gcd(tot[c], sum); return `<rect x="256" y="${46 + 56 + k * 21}" width="14" height="14" rx="3" fill="${C[c]}" stroke="${N}" stroke-width="2"/><text x="277" y="${46 + 68 + k * 21}" font-size="15" font-weight="800" fill="${N}">${tot[c] / g}/${sum / g}</text>`; }).join("");
        const tk = ticket(242, 34, 88, BP.flagAt(f, 254, 46, 64, { line: 2 }) + (hard ? "" : rows), hard ? 62 : 70 + need.length * 21);
        const spot = () => { if (cur < 0) return ""; const h = f.dir === "h", z = (h ? ch : cw) / n; return `<rect x="${h ? X : X + cur * z}" y="${h ? Y + cur * z : Y}" width="${h ? cw : z}" height="${h ? z : ch}" fill="none" stroke="${N}" stroke-width="6" pointer-events="none"/><circle cx="${h ? X + cw / 2 : X + (cur + .5) * z}" cy="${h ? Y + (cur + .5) * z : Y + ch / 2}" r="6" fill="#fff" stroke="${N}" stroke-width="3" pointer-events="none"/>`; };
        function draw() {
          svg.innerHTML = room(300) + `<rect x="${X - 9}" y="${Y - 9}" width="${cw + 18}" height="${ch + 18}" rx="7" fill="#C9A98A" ${st}/>` + dye.map((c, k) => { const h = f.dir === "h", z = (h ? ch : cw) / n; return `<rect class="ff-c" data-k="${k}" tabindex="0" role="button" aria-label="part ${k + 1}" x="${h ? X : X + k * z}" y="${h ? Y + k * z : Y}" width="${h ? cw : z}" height="${h ? z : ch}" fill="${c ? C[c] : "#FBF6EA"}" stroke="${N}" stroke-width="2.500" ${c ? "" : `stroke-dasharray="7 5"`}/>`; }).join("") + spot() + tk + pots(list, 252);
          brush(svg, dye, draw);
        }
        draw(); R.msg(`Make the flag of ${name(id)}.`);
        const s = slider("Equal parts", 6, n, v => { if (R.over) return; n = v; cur = 0; dye = Array(n).fill(null); draw(); }, 2);
        R.button("Check it", () => {
          if (dye.includes(null)) return miss("Dye every part first.");
          if (seq(dye, n) === goal) { const c = need.slice().sort((a, b) => (WORD[a] === "white") - (WORD[b] === "white") || tot[b] - tot[a])[0]; cur = -1; draw(); return R.win(`${name(id)}'s flag is ${frac(tot[c], sum)} ${WORD[c]}.`); }
          const bad = need.find(c => dye.filter(q => q === c).length / n !== tot[c] / sum), mine = bad && dye.filter(q => q === bad).length; if (!bad) return miss("Each color has the right share. Now fix the order.");
          miss(`${cap(WORD[bad])} should cover ${frac(tot[bad], sum)}. ${mine ? `Yours covers ${frac(mine, n)}.` : "Yours has none."}`);
        }, "butter");
        const fill = () => { s.set(sum); dye = want.flatMap(p => Array(p.share[0]).fill(p.c)); draw(); };
        R.helper(() => { fill(); R.msg("Here is one way. Tap Check it."); }); R.sol = { parts: sum, dye: want.flatMap(p => Array(p.share[0]).fill(p.c)) }; return;
      }

      if (R.i === 2) { // a cross that sits off center
        const id = CROSS[hard][R.n % 2], f = F[id], q = f.cross, z = Math.floor(208 / f.w * 100) / 100, cw = z * f.w, ch = z * f.h, X = 22, Y = 44; let x = Math.round((f.w - q.b) / 2) + R.pick([1, 2]), y = R.pick([0, 1, f.h - q.b]); const svg = R.svg(340, 270, ""), good = gcd(q.a, q.c);
        const sign = hard ? `<text x="288" y="${64 + 64 * f.h / f.w}" text-anchor="middle" font-size="12.500" font-weight="800" fill="${N}"><tspan x="287">pole side is</tspan><tspan x="287" dy="17" font-size="16">${q.a / good}/${q.c / good}</tspan><tspan x="287" dy="16">of far side</tspan></text>` : text(287, 68 + 64 * f.h / f.w, 15, `${q.a} | ${q.b} | ${q.c}`) + text(287, 84 + 64 * f.h / f.w, 11, "squares");
        function draw() {
          const bar = (a, b, s, c) => `<path d="M${X + a * z} ${Y}h${s * z}v${ch}h${-s * z}z" fill="${C[c]}"/><path d="M${X} ${Y + b * z}h${cw}v${s * z}h${-cw}z" fill="${C[c]}"/>`;
          let g = ""; for (let k = 1; k < f.w; k++) g += `M${X + k * z} ${Y}v${ch}`; for (let k = 1; k < f.h; k++) g += `M${X} ${Y + k * z}h${cw}`;
          const lab = (px, py, t) => `<rect x="${px - 14}" y="${py - 14}" width="28" height="21" rx="7" fill="#FFFDF8" stroke="${N}" stroke-width="2"/>${text(px, py + 2, 14, t)}`, r = f.w - q.b - x, d = f.h - q.b - y;
          svg.innerHTML = room(270) + `<path d="M${X - 5} ${Y - 14}v${ch + 60}" stroke="${N}" stroke-width="9" stroke-linecap="round"/><path d="M${X - 5} ${Y - 14}v${ch + 60}" stroke="#C9A98A" stroke-width="4" stroke-linecap="round"/><rect x="${X}" y="${Y}" width="${cw}" height="${ch}" fill="${C[q.field]}"/>` + bar(x, y, q.b, q.col) + (q.inner ? bar(x + 1, y + 1, q.b - 2, q.inner) : "") + `<path d="${g}" stroke="${N}" stroke-opacity=".22" stroke-width="1"/><rect x="${X}" y="${Y}" width="${cw}" height="${ch}" fill="none" ${st}/>` +
            (x ? lab(X + x * z / 2 + (x < 3 ? 4 : 0), Y + ch + 20, x) : "") + (r ? lab(X + (x + q.b + r / 2) * z, Y + ch + 20, r) : "") + (y ? lab(X + cw - 16, Y + y * z / 2 + 4, y) : "") + (d ? lab(X + cw - 16, Y + (y + q.b + d / 2) * z + 4, d) : "") + ticket(242, 34, 90, BP.flagAt(f, 255, 46, 64, { line: 2 }) + sign, (hard ? 72 : 58) + 64 * f.h / f.w);
        }
        draw(); R.msg(`Slide the cross into place for ${name(id)}.`);
        const a = slider("Sideways", f.w - q.b, x, v => { if (!R.over) { x = v; draw(); } }), b = slider("Up and down", f.h - q.b, y, v => { if (!R.over) { y = v; draw(); } }); R.ctl.querySelectorAll(".sld b").forEach(e => { e.hidden = true; });
        R.button("Check it", () => {
          if (y !== q.d) return miss("Leave the same space above and below."); if (x > q.a) return miss("The cross should be nearer the pole."); if (x < q.a) return miss("Now it's too near the pole.");
          R.win(q.c === 2 * q.a ? "The pole side is one half as long as the far side." : q.c * 2 === q.a * 3 ? "The pole side is two thirds as long as the far side." : "The cross sits near the pole. 5 squares on one side and 9 on the other.");
        }, "butter");
        R.helper(() => { a.set(q.a); b.set(q.d); R.msg("Here is one way. Tap Check it."); }); R.sol = [q.a, q.d]; return;
      }

      if (R.i === 3) { // a flag of your own, with a rule
        const M = hard ? 12 : 8, list = R.mix(["red", "blue", "yellow", "green"]), X = 24, Y = 40, cw = 204, ch = 136, tri = !hard && R.n % 2 === 0;
        const goals = hard ? (R.level === 2 ? [[1, 2], [1, 3]] : R.pick([[[1, 4], [2, 3]], [[1, 3], [1, 4]], [[1, 2], [1, 4]]])).map((q, k) => [list[k], ...q]) : [[list[0], 1, 2]], dye = Array(M).fill(null), svg = R.svg(340, 300, "");
        const cells = Array.from({ length: M }, (_, k) => { // equal parts that don't all look alike
          if (tri) { const P = [[0, 0], [.5, 0], [1, 0], [1, .5], [1, 1], [.5, 1], [0, 1], [0, .5]], p = P[k], q = P[(k + 1) % 8]; return `M${X + cw / 2} ${Y + ch / 2}L${X + p[0] * cw} ${Y + p[1] * ch}L${X + q[0] * cw} ${Y + q[1] * ch}z`; }
          const c = 4, w = cw / c, h = ch / (M / c); return `M${X + (k % c) * w} ${Y + Math.floor(k / c) * h}h${w}v${h}h${-w}z`; });
        const card = ticket(242, 34, 88, text(286, 58, 12.5, "Make it") + goals.map((q, k) => `<rect x="253" y="${68 + k * 30}" width="20" height="20" rx="4" fill="${C[q[0]]}" stroke="${N}" stroke-width="2"/><text x="281" y="${85 + k * 30}" font-size="19" font-weight="800" fill="${N}">${q[1]}/${q[2]}</text>`).join("") + text(286, 82 + goals.length * 30, 11.5, "rest: you pick"), 60 + goals.length * 30);
        function draw() {
          svg.innerHTML = room(300) + `<rect x="${X - 9}" y="${Y - 9}" width="${cw + 18}" height="${ch + 18}" rx="7" fill="#C9A98A" ${st}/>` + cells.map((d, k) => `<path class="ff-c" data-k="${k}" tabindex="0" role="button" aria-label="part ${k + 1}" d="${d}" fill="${dye[k] ? C[dye[k]] : "#FBF6EA"}" stroke="${N}" stroke-width="2.500" stroke-linejoin="round" ${dye[k] ? "" : `stroke-dasharray="7 5"`}/>`).join("") + (cur < 0 ? "" : `<path d="${cells[cur]}" fill="none" stroke="${N}" stroke-width="6" stroke-linejoin="round" pointer-events="none"/>`) + card + pots([...list, "white"], 252);
          brush(svg, dye, draw);
        }
        draw(); R.msg(`Design your own flag. ${goals.map(q => `Make ${frac(q[1], q[2])} of it ${WORD[q[0]]}.`).join(" ")}`);
        R.button("Check it", () => {
          if (dye.includes(null)) return miss("Dye every part first.");
          const bad = goals.find(q => dye.filter(c => c === q[0]).length !== M * q[1] / q[2]); if (bad) return miss(`You have ${M} equal parts. ${cap(frac(bad[1], bad[2]))} of ${M} is ${M * bad[1] / bad[2]}.`);
          const q = goals[0]; cur = -1; draw(); R.win(`${M * q[1] / q[2]} out of ${M} equal parts is ${frac(q[1], q[2])}.`);
        }, "butter");
        const plan = () => { const l = goals.flatMap(q => Array(M * q[1] / q[2]).fill(q[0])); while (l.length < M) l.push("white"); return l; };
        R.helper(() => { plan().forEach((c, k) => { dye[k] = c; }); draw(); R.msg("Here is one way. Tap Check it."); }); R.sol = { dye: plan() }; return;
      }

      // send them home
      const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), W = BP.geo.world(-42, 17, 424), xy = id => W.xy(...(SPOT[id] || BP.geo.byId[id].at)), H = 312, pick = []; R.mix(Object.keys(CLUE)).forEach(id => { if (pick.length < 4 + Math.min(1, hard) && pick.every(q => far(xy(q), xy(id)) > 47)) pick.push(id); });
      const team = pick.slice(0, 3), left = new Set(team), G = BP.geo;
      const svg = R.svg(340, H, `<rect width="340" height="${H}" fill="#F1E8DA"/><path d="M0 0h340v196H0z" fill="#CFE3EF"/><path d="${G.all(W)}" fill="#EFE7D6" stroke="${N}" stroke-width=".8" stroke-linejoin="round"/><path d="M0 ${W.xy(0, 0)[1]}h340" stroke="#D9776C" stroke-width="1.500" stroke-dasharray="6 5"/><path d="M0 196h340v${H - 196}H0z" fill="#F1E8DA"/><path d="M0 196h340" stroke="${N}" stroke-width="3"/>` +
        pick.map(id => { const [x, y] = xy(id); return `<g class="ff-h" data-h="${id}"><path d="${W.path(G.shape(id))}" fill="#F6DE8D" stroke="${N}" stroke-width="1.200"/><circle cx="${x}" cy="${y}" r="24" fill="transparent"/><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${N}" stroke-width="3"/></g>`; }).join("") +
        `<path d="M0 210q170 26 340 0" fill="none" stroke="${N}" stroke-width="2.500"/>` + team.map((id, k) => { const x = 14 + k * 108, y = 216 + (k === 1 ? 7 : 3), h = 88 * F[id].h / F[id].w; return `<g class="ff-f" data-f="${id}" tabindex="0" role="button" aria-label="flag of ${name(id)}"><rect x="${x - 6}" y="${y - 6}" width="104" height="${H - y}" fill="transparent"/>${BP.flagAt(id, x + 2, y, 88)}${[x + 14, x + 78].map(q => `<rect x="${q - 3}" y="${y - 9}" width="7" height="15" rx="2" fill="#C9A98A" stroke="${N}" stroke-width="2"/>`).join("")}${text(x + 46, y + h + 17, 13.500, name(id))}</g>`; }).join(""));
      const send = (spot, el) => {
        const id = el.dataset.f, h = spot.dataset.h; if (h !== id) return miss(`That's ${name(h)}. ${CLUE[id]}`);
        el.remove(); left.delete(id); const [x, y] = xy(id); spot.querySelectorAll("circle").forEach(c => c.remove()); svg.insertAdjacentHTML("beforeend", `<g pointer-events="none"><path d="M${x} ${y}v-26" stroke="${N}" stroke-width="3" stroke-linecap="round"/>${BP.flagAt(id, x, y - 27, 26, { line: 1.800 })}<circle cx="${x}" cy="${y}" r="2.500" fill="${N}"/></g>`); BP.sfx.pop();
        if (!left.size) R.win("Every flag is home. The red dashes mark the equator."); else R.msg("It's home! Send the next one.");
      };
      svg.querySelectorAll(".ff-f").forEach(el => { BP.piece(el, { spots: ".ff-h", can: () => !R.over, drop: send, tap: x => { if (!x.classList.contains("held")) R.msg(CLUE[x.dataset.f]); } }); el.addEventListener("keydown", e => { if (e.key === "Enter") el.dispatchEvent(new MouseEvent("click", { bubbles: true })); }); });
      R.msg("Send each flag home. Tap one for a clue."); R.helper(() => { const id = [...left][0]; send(svg.querySelector(`.ff-h[data-h="${id}"]`), svg.querySelector(`.ff-f[data-f="${id}"]`)); }); R.sol = () => [...left];
    }
  });
})();
