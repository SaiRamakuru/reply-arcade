/* Pickle Pattern Train (Sprout, ages 4 to 6): spot what repeats and load the empty wagon. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, s = `stroke="${N}" stroke-width="4" stroke-linejoin="round"`;
  const T = {
    pickle: `<svg viewBox="12 2 40 62">${BP.pkG({})}</svg>`,
    ball: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="25" fill="#F2B8A0" ${s}/><path d="M9 32q23-14 46 0" fill="none" ${s}/></svg>`,
    star: `<svg viewBox="0 0 64 64"><path d="M32 5l8 17 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z" fill="#F6DE8D" ${s}/></svg>`,
    block: `<svg viewBox="0 0 64 64"><rect x="9" y="9" width="46" height="46" rx="6" fill="#A8CFE8" ${s}/></svg>`,
    heart: `<svg viewBox="0 0 64 64"><path d="M32 56C6 38 6 12 22 12q8 0 10 10 2-10 10-10c16 0 16 26-10 44z" fill="#E3A79A" ${s}/></svg>`,
    moon: `<svg viewBox="0 0 64 64"><path d="M42 6a27 27 0 1 0 14 38A22 22 0 0 1 42 6z" fill="#C9BFDF" ${s}/></svg>`
  };
  const KEYS = Object.keys(T);
  BP.run({
    key: "ppt", title: "Pickle Pattern Train", per: 5, grace: 1,
    how: [["🚂", "Say the wagons out loud from left to right."], ["🔁", "Find the part that repeats."], ["👆", "Tap what goes in the empty wagon."]],
    css: `.pt { padding: 26px 8px 40px; position: relative; display: flex; gap: 4px; align-items: flex-end; }
      .pt::after { content: ""; position: absolute; left: 0; right: 0; bottom: 22px; height: 6px; background: var(--navy); opacity: .5; }
      .pt-eng { flex: 0 0 60px; } .pt-eng svg { display: block; width: 100%; }
      .wag { flex: 1 1 0; min-width: 0; height: 58px; border: 4px solid var(--navy); border-top: 0; border-radius: 0 0 12px 12px; background: #fff; display: flex; align-items: center; justify-content: center; position: relative; font-size: 20px; font-weight: 800; }
      .wag svg { width: 86%; height: 44px; } .wag.gap { background: #FFF6D2; border-style: dashed; border-top: 4px dashed var(--navy); border-radius: 12px; } .wag.now { background: var(--butter); }
      .wag::before, .wag::after { content: ""; position: absolute; bottom: -15px; width: 11px; height: 11px; border-radius: 50%; background: var(--navy); } .wag::before { left: 4px; } .wag::after { right: 4px; }`,
    round(R) {
      const [a, b, c] = R.mix(KEYS);
      let cars, gaps, opts, text, fact;
      if (R.i === 0) { cars = [a, b, a, b, a, b]; gaps = [5]; text = "What comes next on the train?"; fact = "Two things take turns."; }
      if (R.i === 1) { cars = [a, b, b, a, b, b, a].slice(0, 6); gaps = [5]; text = "Listen for the beat. What comes next?"; fact = "One, then two, then again."; }
      if (R.i === 2) { cars = [a, b, c, a, b, c]; gaps = [R.int(2, 4)]; text = "One wagon in the middle is empty!"; fact = "Three things take turns."; }
      if (R.i === 3) { cars = [a, a, b, b, a, a]; gaps = [2, 5]; text = "Two wagons are empty. Fill the yellow one."; fact = "Two and two, then again."; }
      const nums = R.i === 4;
      if (nums) { const st = R.int(1, 4), up = R.pick([2, 2, 1, 3]); cars = Array.from({ length: 6 }, (_, k) => st + up * k); gaps = [R.int(3, 5)]; text = "The numbers grow. Which one is missing?"; fact = `It goes up by ${up} each time.`; }
      const html = v => nums ? String(v) : T[v];
      R.stage.innerHTML = `<div class="pt"><div class="pt-eng" aria-hidden="true"><svg viewBox="0 0 70 82"><rect x="6" y="34" width="44" height="30" rx="6" fill="#A9C79A" ${s}/><rect x="4" y="10" width="26" height="34" rx="5" fill="#F2B8A0" ${s}/><rect x="11" y="18" width="12" height="12" fill="#fff" ${s}/><rect x="38" y="20" width="9" height="16" fill="#A8CFE8" ${s}/><circle cx="18" cy="68" r="10" fill="#F6DE8D" ${s}/><circle cx="42" cy="68" r="10" fill="#F6DE8D" ${s}/></svg></div>${cars.map((v, k) => `<div class="wag${gaps.includes(k) ? " gap" : ""}" data-k="${k}">${gaps.includes(k) ? "?" : html(v)}</div>`).join("")}</div>`;
      const wag = k => R.stage.querySelector(`.wag[data-k="${k}"]`);
      let g = 0; wag(gaps[0]).classList.add("now");
      if (nums) { const v = cars[gaps[0]]; opts = R.mix([v, v + 1, v - 1]); }
      else opts = R.mix(R.i < 2 ? [a, b, c] : [a, b, c]);
      const spoken = () => cars.map((v, k) => gaps.includes(k) && k >= gaps[g] ? "what?" : v).join(", ");
      R.msg(text);
      R.choices(opts.map(v => ({ v, label: String(v), html: html(v) })), v => {
        const k = gaps[g];
        if (v !== cars[k]) { R.oops(nums ? `Not ${v}. Look at the jump between two wagons.` : `Not the ${v}. Say it: ${spoken()}`); return; }
        const w = wag(k); w.classList.remove("gap", "now"); w.innerHTML = html(v); BP.sfx.pop(); g++;
        if (g === gaps.length) { wag(k); R.win((nums ? cars.join(", ") + ". " : "") + fact); } else { wag(gaps[g]).classList.add("now"); R.msg("Yes! Now the other empty wagon."); }
      });
      R.helper(() => R.msg(`It's the ${cars[gaps[g]]}. ${nums ? fact : ""}`));
      R.sol = () => gaps.map(k => String(cars[k]));
    }
  });
})();
