/* Pickle Patch (Gherkin, ages 7 to 9): plant rectangles of pickles. Rows times columns is the times table you can see. */
(function () {
  "use strict";
  const BP = window.BP, ROWS = 8, COLS = 9;
  BP.run({
    key: "ppa", title: "Pickle Patch", per: 4, grace: 1,
    how: [["👆", "Tap a square, or drag from the top left corner, to size your patch."], ["🔢", "Rows times the number in each row gives the total."], ["🥒", "Plant it when it matches the order."]],
    css: `.patch { display: grid; grid-template-columns: repeat(${COLS}, 1fr); gap: 3px; padding: 10px; background: #C9A98A; touch-action: none; } .patch button { aspect-ratio: 1; border: 0; border-radius: 8px; background: #B8946F; padding: 1px; min-width: 0; } .patch button svg { width: 100%; height: 100%; display: none; pointer-events: none; } .patch .on { background: #DCE9D2; } .patch .on svg { display: block; } .patch .old { background: #F6DE8D; }
      .eq { text-align: center; font-size: 26px; font-weight: 800; min-height: 38px; margin-bottom: 8px; }`,
    round(R) {
      let r = 0, c = 0, found = [], step = 0, want;
      const T = {};
      const nums = Array.from({ length: 67 }, (_, k) => k + 6), ways = n => { let w = 0; for (let a = 1; a * a <= n; a++) if (n % a === 0 && a <= ROWS && n / a <= COLS) w++; return w; }, top = [30, 48, 72][R.level - 1];
      if (R.i === 0) { T.r = R.int(2, 3 + R.level * 2 - (R.level === 3 ? 1 : 0)); T.c = R.int(3, R.level === 1 ? 7 : 9); if (T.r === T.c) T.c += T.c === 9 ? -1 : 1; want = "Plant " + T.r + " rows with " + T.c + " in each row."; }
      if (R.i === 1) { T.n = R.pick(nums.filter(n => n >= 10 && n <= top && ways(n) && !(n % 7 && n % 5 && n % 3 && n % 2))); want = `Plant exactly ${T.n} pickles.`; }
      if (R.i === 2) { T.c = R.int(R.level === 1 ? 3 : 6, 9); T.r = R.int(R.level === 1 ? 2 : 4, 8); T.n = T.r * T.c; want = `${T.n} pickles, ${T.c} in each row. How many rows?`; }
      if (R.i === 3) { T.n = R.pick(nums.filter(n => ways(n) > 1)); want = `Find 2 different patches with ${T.n} pickles.`; }
      R.id = want; R.stage.innerHTML = `<div class="patch" data-own>${Array.from({ length: ROWS * COLS }, (_, k) => `<button type="button" data-k="${k}" aria-label="${Math.floor(k / COLS) + 1} by ${k % COLS + 1}">${BP.pk({})}</button>`).join("")}</div>`;
      R.ctl.innerHTML = `<div class="eq" aria-live="polite"></div><div class="acts"></div>`;
      const cells = [...R.stage.querySelectorAll("button")], eq = R.ctl.querySelector(".eq");
      const show = () => { cells.forEach((b, k) => b.classList.toggle("on", Math.floor(k / COLS) < r && k % COLS < c)); eq.textContent = r ? `${r} × ${c}${R.i === 0 ? "" : " = " + r * c}` : "Tap to size your patch"; };
      const set = k => { if (R.over || step) return; const nr = Math.floor(k / COLS) + 1, nc = k % COLS + 1; if (nr === r && nc === c) return; r = nr; c = nc; BP.tone(260 + r * c * 8, 0.07, { type: "triangle", vol: .06 }); show(); };
      let down = false;
      R.stage.firstChild.addEventListener("pointerdown", e => { down = true; const b = e.target.closest("button"); if (b) set(+b.dataset.k); });
      R.stage.firstChild.addEventListener("pointermove", e => { if (!down) return; const b = document.elementFromPoint(e.clientX, e.clientY), q = b && b.closest(".patch button"); if (q) set(+q.dataset.k); });
      const up = () => { down = false; }; window.addEventListener("pointerup", up); R.clean(() => window.removeEventListener("pointerup", up));
      cells.forEach(b => b.addEventListener("click", () => set(+b.dataset.k)));
      function plant() {
        if (!r) return R.oops("Size your patch first.");
        const n = r * c;
        if (R.i === 0) {
          if (r === T.c && c === T.r) return R.oops(`That's ${r} by ${c}. We need ${T.r} rows of ${T.c}.`);
          if (r !== T.r || c !== T.c) return R.oops(`That's ${r} by ${c}. We need ${T.r} rows of ${T.c}.`);
          step = 1; R.msg(`That's ${T.r} by ${T.c}. How many pickles is that?`);
          const w = r * c; R.choices(R.mix([w, w + T.c, w - T.r]).map(v => ({ v, html: String(v) })), v => v === w ? R.win(`${T.r} × ${T.c} = ${w}.`) : R.oops(`Count by ${T.c}s: ${Array.from({ length: T.r }, (_, k) => (k + 1) * T.c).slice(0, -1).join(", ")}, ...`));
          R.helper(() => R.msg(`It's ${w}.`)); R.sol = w; return;
        }
        if (n !== T.n) return R.oops(`${r} × ${c} is ${n}. We need ${T.n}.`);
        if (R.i === 2) return c === T.c ? R.win(`${T.n} ÷ ${T.c} = ${T.r}. Dividing is times tables backwards.`) : R.oops(`Right total, but it needs ${T.c} in each row.`);
        if (R.i === 1) return R.win(`${r} × ${c} = ${n}.`);
        const id = [r, c].sort((a, b) => a - b).join("x");
        if (found.includes(id)) return R.oops("That's the same patch turned round. Find a new one.");
        found.push(id);
        if (found.length === 2) return R.win(`${found.map(f => f.replace("x", " × ")).join(" and ")} both make ${T.n}.`);
        BP.sfx.good(); r = c = 0; show(); R.msg(`${found[0].replace("x", " × ")} works. Now a different one!`);
      }
      R.button("Plant it", plant, "butter");
      const pairs = n => { const o = []; for (let a = 1; a <= ROWS; a++) if (n % a === 0 && n / a <= COLS) o.push([a, n / a]); return o; };
      const answer = () => R.i === 0 || R.i === 2 ? [T.r, T.c] : pairs(T.n).find(q => !found.includes([...q].sort((a, b) => a - b).join("x")));
      R.helper(() => { [r, c] = answer(); show(); R.msg("This one works. Plant it!"); });
      show(); R.msg(want); R.sol = answer;
    }
  });
})();
