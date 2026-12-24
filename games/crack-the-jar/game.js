/* Crack the Jar (Dill, ages 10 to 12): guess the hidden row and use the clues to rule codes out. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, s = `stroke="${N}" stroke-width="4" stroke-linejoin="round"`;
  const T = [["pickle", `<g transform="translate(-1 0)">${BP.pkG({})}</g>`], ["tomato", `<circle cx="32" cy="34" r="24" fill="#D9776C" ${s}/><path d="M32 12l5 6 8-2-5 8M32 12l-5 6-8-2 5 8" fill="#8DB87A" ${s}/>`], ["star", `<path d="M32 5l8 17 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z" fill="#F6DE8D" ${s}/>`], ["drop", `<path d="M32 6q22 26 22 36a22 22 0 0 1-44 0Q10 32 32 6z" fill="#A8CFE8" ${s}/>`], ["moon", `<path d="M42 6a27 27 0 1 0 14 38A22 22 0 0 1 42 6z" fill="#CCBFDD" ${s}/>`], ["block", `<rect x="9" y="9" width="46" height="46" rx="7" fill="#F2B8A0" ${s}/>`]];
  const ic = k => `<svg viewBox="0 0 64 64" aria-hidden="true">${T[k][1]}</svg>`;
  const score = (g, c) => { let a = 0, b = 0; g.forEach((v, k) => { if (c[k] === v) a++; else if (c.includes(v)) b++; }); return [a, b]; };
  const codes = (n, len) => { const o = [], go = p => { if (p.length === len) return o.push(p); for (let k = 0; k < n; k++) if (!p.includes(k)) go([...p, k]); }; go([]); return o; };
  BP.run({
    key: "ctj", title: "Crack the Jar", per: 3, grace: 0,
    how: [["🔐", "Fill the row with different shapes, then tap Check."], ["🟢", "Green: right shape, right place. Yellow: right shape, wrong place."], ["🧠", "Each clue rules codes out. Watch how many still fit."]],
    css: `.cj { padding: 12px; min-height: min(330px, 46vh); display: flex; flex-direction: column; gap: 5px; } .cj .r { display: flex; align-items: center; gap: 5px; } .cj .c { width: 42px; height: 42px; border-radius: 12px; background: #fff; padding: 4px; border: 0; } .cj .c svg { width: 100%; height: 100%; display: block; } .cj .now .c { border: 3px solid var(--navy); } .cj .now .c.nx { background: #FFF6D2; } .cj .k { display: flex; gap: 4px; margin-left: auto; } .cj .k i { width: 18px; height: 18px; border-radius: 50%; border: 3px solid var(--navy); background: #fff; } .cj .k .g { background: #7FA372; } .cj .k .y { background: #F6DE8D; } .cj .q { margin-top: auto; font-weight: 800; text-align: center; font-size: 17px; }
      .pl2 { display: grid; gap: 8px; margin-bottom: 10px; } .pl2 button { border: 0; border-radius: 14px; background: #fff; height: 58px; padding: 6px; } .pl2 svg { width: 100%; height: 100%; }`,
    round(R) {
      const n = [3 + R.level, 6, 6][R.i], len = [3, 3, 4][R.i], max = [6, 7, 8][R.i], all = codes(n, len), code = R.pick(all); R.id = code.join(""); let rows = [], cur = [], fit = all.slice();
      function paint() {
        R.stage.innerHTML = `<div class="cj">${rows.map(([g, [a, b]]) => `<div class="r" aria-label="${g.map(k => T[k][0]).join(", ")}: ${a} right place, ${b} wrong place">${g.map(k => `<span class="c">${ic(k)}</span>`).join("")}<span class="k">${"<i class='g'></i>".repeat(a)}${"<i class='y'></i>".repeat(b)}${"<i></i>".repeat(len - a - b)}</span></div>`).join("")}${R.over ? "" : `<div class="r now">${Array.from({ length: len }, (_, k) => cur[k] === undefined ? `<span class="c${k === cur.length ? " nx" : ""}"></span>` : `<button type="button" class="c" data-x="${k}" aria-label="${T[cur[k]][0]}, tap to remove">${ic(cur[k])}</button>`).join("")}</div>`}<div class="q">${fit.length} ${fit.length === 1 ? "code still fits" : "codes still fit"}</div></div>`;
        R.stage.querySelectorAll("[data-x]").forEach(b => b.addEventListener("click", () => { if (R.over) return; cur.splice(+b.dataset.x, 1); paint(); }));
        R.ctl.querySelectorAll("[data-t]").forEach(b => { b.disabled = cur.includes(+b.dataset.t); b.style.opacity = b.disabled ? .35 : 1; });
      }
      R.ctl.innerHTML = `<div class="pl2" style="grid-template-columns:repeat(${n},1fr)">${Array.from({ length: n }, (_, k) => `<button type="button" data-t="${k}" aria-label="${T[k][0]}">${ic(k)}</button>`).join("")}</div><div class="acts"></div>`;
      R.ctl.querySelectorAll("[data-t]").forEach(b => b.addEventListener("click", () => { if (R.over || cur.length >= len) return; cur.push(+b.dataset.t); BP.sfx.tap(); paint(); }));
      R.button("Check", () => {
        if (cur.length < len) return R.msg(`Pick ${len - cur.length} more.`);
        const sc = score(cur, code), was = fit.length; rows.push([cur, sc]); fit = fit.filter(c => score(cur, c).join() === sc.join()); const g = cur; cur = [];
        if (sc[0] === len) { R.win(`Cracked in ${rows.length}! You ruled out ${all.length - 1} other codes.`, { star: rows.length <= max && !shown }); paint(); return; }
        BP.sfx.pop(); paint();
        R.msg(sc[0] + sc[1] === 0 ? "None of those are in it. That's a great clue!" : fit.length === 1 ? "Only one code is left. Can you work it out?" : `That clue ruled out ${was - fit.length} codes.`);
        if (rows.length >= max - 1) R.offer();
      }, "butter");
      let shown = false; paint(); R.msg([`3 different shapes are hidden. ${max} tries for a star.`, "3 shapes are hidden, and there are 6 to pick from.", "4 hidden shapes. Think before you tap!"][R.i]);
      R.helper(() => { shown = true; cur = fit[0].slice(); paint(); R.msg("This code still fits every clue. Try it."); });
      R.sol = () => fit[0];
    }
  });
})();
