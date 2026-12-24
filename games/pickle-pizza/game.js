/* Pickle Pizza (Gherkin, ages 7 to 9): cut the pizza into equal slices and top the right fraction. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const TOP = { p: ["pickles", "#8DB87A"], t: ["tomato", "#D9776C"], c: ["corn", "#F0CF6B"] };
  const CUTS = [2, 3, 4, 6, 8];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  /* every order a pizza cut into 2, 3, 4, 6 or 8 can carry */
  const FR = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6], [1, 8], [3, 8], [5, 8], [7, 8]], fits = os => CUTS.find(c => os.every(o => o[0] * c % o[1] === 0)), PAIRS = [];
  FR.forEach(a => FR.forEach(b => { const c = fits([a, b]); if (c && a[0] / a[1] + b[0] / b[1] <= 1.0001) PAIRS.push([...a, ...b, c]); }));
  const SAME = PAIRS.filter(p => p[4] === Math.max(p[1], p[3]) && p[1] !== p[3]), NEW = PAIRS.filter(p => p[4] > Math.max(p[1], p[3])), BOTH = PAIRS.filter(p => p[1] === p[3]);
  BP.run({
    key: "ppz", title: "Pickle Pizza", per: 4, grace: 1,
    how: [["🔪", "Pick how many equal slices to cut."], ["👆", "Tap slices to add the topping, or drag it on. Tap again to clear."], ["🛎️", "Match the order, then serve."]],
    css: `.cuts { display: flex; gap: 6px; align-items: center; justify-content: center; margin-bottom: 10px; font-weight: 800; } .cuts button { width: 46px; height: 46px; border: 0; border-radius: 14px; background: #fff; font: inherit; font-size: 20px; color: var(--navy); } .cuts button[aria-pressed="true"] { background: var(--butter); outline: 3px solid var(--navy); } .cuts button[disabled] { opacity: .35; } .slice { cursor: pointer; }
      .ord { display: flex; justify-content: center; gap: 22px; padding: 10px 6px 0; font-weight: 800; font-size: 18px; } .ord div { display: flex; align-items: center; gap: 8px; } .fr { display: inline-flex; flex-direction: column; text-align: center; line-height: 1.05; font-size: 22px; } .fr i { font-style: normal; border-top: 3px solid var(--navy); padding: 0 4px; } .ord em { width: 18px; height: 18px; border-radius: 50%; border: 3px solid var(--navy); }`,
    round(R) {
      const tops = R.mix(["p", "t", "c"]); let order, fixed = 0, cuts = 0, text;
      if (R.i === 0) { const o = R.pick(R.level === 1 ? FR.slice(0, 7) : FR); order = [[tops[0], ...o]]; text = "New order! Cut it, top it, serve it."; }
      if (R.i === 1) { const o = R.pick(R.level === 1 ? BOTH.concat(SAME) : SAME); order = [[tops[0], o[0], o[1]], [tops[1], o[2], o[3]]]; text = "Two toppings on one pizza! Which cut fits both?"; }
      if (R.i === 2) { const f = R.pick(FR.filter(q => q[1] < 6)), o = [R.pick(CUTS.filter(c => c > f[1] && c % f[1] === 0)), ...f]; fixed = cuts = o[0]; order = [[tops[0], o[1], o[2]]]; text = `Already cut into ${o[0]}. How many slices make that fraction?`; }
      if (R.i === 3) { const o = R.pick(R.level === 1 || R.rnd() < .4 ? NEW : SAME.concat(NEW)); order = [[tops[0], o[0], o[1]], [tops[1], o[2], o[3]]]; text = "Tricky order! Find a cut that works for both."; }
      let on = [], cur = order[0][0];
      const head = `<div class="ord">${order.map(o => `<div><em style="background:${TOP[o[0]][1]}"></em>${TOP[o[0]][0]} on <span class="fr"><span>${o[1]}</span><i>${o[2]}</i></span></div>`).join("")}</div>`;
      R.stage.innerHTML = head + `<div id="pz"></div>`;
      const pz = R.stage.querySelector("#pz");
      function draw() {
        const n = cuts || 1, cx = 170, cy = 122, r = 104, a = k => (k / n) * 2 * Math.PI - Math.PI / 2, pt = (q, t) => [cx + q * Math.cos(t), cy + q * Math.sin(t)];
        let h = `<circle cx="${cx}" cy="${cy}" r="114" fill="#D9A066" stroke="${N}" stroke-width="4"/>`;
        for (let k = 0; k < n; k++) {
          const p = pt(r, a(k)), q = pt(r, a(k + 1));
          const d = n === 1 ? `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z` : `M${cx} ${cy}L${p[0].toFixed(1)} ${p[1].toFixed(1)}A${r} ${r} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}z`;
          h += `<g class="slice" data-k="${k}" tabindex="0" role="button" aria-label="Slice ${k + 1}, ${on[k] ? TOP[on[k]][0] : "plain"}"><path d="${d}" fill="${on[k] ? "#FFF3C9" : "#F8E9B4"}" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>`;
          if (on[k]) { const m = a(k) + Math.PI / n, sp = Math.min(.42, 1.1 / n); [[.42, 0], [.72, -sp], [.72, sp]].forEach(z => { const c = pt(r * z[0], m + z[1]); h += on[k] === "c" ? `<rect x="${(c[0] - 8).toFixed(1)}" y="${(c[1] - 8).toFixed(1)}" width="16" height="16" rx="5" fill="${TOP.c[1]}" stroke="${N}" stroke-width="2.5"/>` : `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="11" fill="${TOP[on[k]][1]}" stroke="${N}" stroke-width="2.5"/>${on[k] === "p" ? `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="5" fill="#C4DDB9"/>` : ""}`; }); }
          h += "</g>";
        }
        pz.innerHTML = `<svg class="scene" viewBox="0 0 340 244" style="max-height:44vh">${h}</svg>`;
        pz.querySelectorAll(".slice").forEach(g => { const f = () => { if (R.over) return; if (!cuts) { R.msg("Cut the pizza first."); return; } const k = +g.dataset.k; on[k] = on[k] === cur ? null : cur; BP.sfx.pop(); draw(); }; g.addEventListener("click", f); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
      }
      R.ctl.innerHTML = `<div class="cuts"><span>Slices</span>${CUTS.map(c => `<button type="button" data-c="${c}" aria-pressed="${c === cuts}" ${fixed && c !== fixed ? "disabled" : ""}>${c}</button>`).join("")}</div><div class="acts"></div>`;
      const setCut = c => { cuts = c; on = []; R.ctl.querySelectorAll("[data-c]").forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.c === c))); draw(); };
      R.ctl.querySelectorAll("[data-c]").forEach(b => b.addEventListener("click", () => { if (R.over || fixed) return; BP.sfx.tap(); setCut(+b.dataset.c); }));
      const tb = order.length > 1 ? order.map(o => R.button(TOP[o[0]][0], b => { cur = o[0]; tb.forEach(x => x.setAttribute("aria-pressed", String(x === b))); BP.sfx.tap(); }, "quiet")) : [];
      if (tb[0]) tb[0].setAttribute("aria-pressed", "true");
      tb.forEach((b, j) => BP.piece(b, { spots: ".slice", can: () => !R.over, tap: () => true, drop: s => { if (!cuts) { R.msg("Cut the pizza first."); return; } on[+s.dataset.k] = order[j][0]; BP.sfx.pop(); draw(); } })); // a topping can be dragged onto a slice too
      R.button("Serve", () => {
        if (!cuts) return R.oops("Pick how many slices first.");
        for (const [t, a, d] of order) {
          const have = on.filter(x => x === t).length, want = a * cuts / d;
          if (want % 1) return R.oops(`${cuts} slices can't make ${a}/${d}. Try another cut.`);
          if (have !== want) return R.oops(`${TOP[t][0][0].toUpperCase() + TOP[t][0].slice(1)} ${t === "p" ? "are" : "is"} on ${have} of ${cuts}. The order says ${a}/${d}.`);
        }
        R.win(order.map(([t, a, d]) => a * cuts / d + "/" + cuts + (cuts === d ? "" : ` is the same as ${a}/${d}`)).join(", and ") + ". Delicious!");
      }, "butter");
      const need = CUTS.find(c => (!fixed || c === fixed) && order.every(o => o[1] * c % o[2] === 0));
      R.helper(() => { setCut(need); let k = 0; order.forEach(([t, a, d]) => { for (let j = 0; j < a * need / d; j++) on[k++] = t; }); draw(); R.msg("Like this. Now serve it!"); });
      draw(); R.msg(text); R.sol = { need, order };
    }
  });
})();
