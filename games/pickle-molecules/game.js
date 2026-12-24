/* Pickle Molecules (Dill, ages 10 to 12): every atom has a set number of hands. Join them all and you've built a molecule. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const V = { H: 1, O: 2, N: 3, C: 4, S: 2, Cl: 1 }, COL = { H: "#FFFFFF", O: "#E3A79A", N: "#A8CFE8", C: "#A39A8C", S: "#F6DE8D", Cl: "#C4DDB9" }, NM = { H: "hydrogen", O: "oxygen", N: "nitrogen", C: "carbon", S: "sulfur", Cl: "chlorine" };
  const M = [
    [["H₂O", "OHH", "Water! Two hydrogens share one oxygen."], ["H₂", "HH", "Hydrogen gas. It's the lightest gas of all, and stars are full of it."], ["HCl", "HCl", "Hydrogen chloride. In water, it's the acid in your stomach."], ["H₂S", "SHH", "Hydrogen sulfide. It smells like rotten eggs."], ["Cl₂", "ClCl", "Chlorine gas. Swimming pools are kept clean with chlorine."]],
    [["NH₃", "NHHH", "Ammonia. Farmers use it to help plants grow."], ["CH₄", "CHHHH", "Methane. It's the gas many kitchen stoves burn."], ["H₂O₂", "OOHH", "Hydrogen peroxide. It's water with one extra oxygen."], ["N₂H₄", "NNHHHH", "Hydrazine. Some spacecraft burn it in their small engines."], ["CH₄O", "COHHHH", "Methanol. Factories use it to make plastics and fuel."], ["CH₅N", "CNHHHHH", "Methylamine. It smells like old fish."], ["HOCl", "OClH", "Hypochlorous acid. Your white blood cells make it to fight germs."], ["CH₃Cl", "CClHHH", "Chloromethane. Tiny sea plants give it off."], ["CH₄S", "CSHHHH", "Methanethiol. It's so smelly that it's added to gas, so people notice a leak."]],
    [["CO₂", "COO", "Carbon dioxide. You breathe it out, and it makes soda fizz."], ["O₂", "OO", "Oxygen gas. You're breathing it right now."], ["N₂", "NN", "Nitrogen gas. It makes up most of the air."], ["CH₂O", "COHH", "Formaldehyde. It's used to make wood glue, and trees give off a tiny bit."], ["CS₂", "CSS", "Carbon disulfide. Volcanoes let out a little of it."], ["COS", "COS", "Carbonyl sulfide. It drifts up from the sea and from volcanoes."]],
    [["C₂H₄", "CCHHHH", "Ethylene. Fruit gives it off, and it helps bananas ripen."], ["C₂H₆", "CCHHHHHH", "Ethane. It comes out of the ground with natural gas."], ["C₂H₂", "CCHH", "Acetylene. It burns hot enough to join metal."]]
  ];
  BP.run({
    key: "pml", title: "Pickle Molecules", per: 4, grace: 2,
    how: [["✋", "Each atom has a number of hands: H 1, O 2, N 3, C 4."], ["👆", "Drag one atom onto another to hold hands. Do it again for a double hold."], ["✂️", "Tap a line to let go. Done when no hand is empty."]],
    css: `.at { cursor: pointer; } .bd { cursor: pointer; } .fm { position: absolute; left: 14px; top: 8px; font-size: 26px; font-weight: 800; }`,
    round(R) {
      const [f, spell, fact] = R.deal("mol" + R.i, M[R.i], m => m[0]), atoms = spell.match(/[A-Z][a-z]?/g), big = [...atoms].map((a, k) => k).filter(k => atoms[k] !== "H"), hs = [...atoms].map((a, k) => k).filter(k => atoms[k] === "H");
      const pos = []; const heavy = big.length ? big : [hs[0]], rest = big.length ? hs : hs.slice(1);
      heavy.forEach((k, j) => { pos[k] = [170 + (j - (heavy.length - 1) / 2) * 104, 150]; });
      const turn = R.rnd() * .5; rest.forEach((k, j) => { const a = (j + .5 + turn * 0) / rest.length * 2 * Math.PI - Math.PI / 2 + (rest.length === 1 ? Math.PI / 2 : 0); pos[k] = rest.length === 1 ? [250, 150] : [170 + Math.cos(a) * 138, 150 + Math.sin(a) * 104]; });
      if (!big.length) pos[hs[0]] = [100, 150], pos[hs[1]] = [240, 150];
      let bonds = {}, sel = -1; const id = (a, b) => Math.min(a, b) + "-" + Math.max(a, b);
      const used = k => Object.entries(bonds).reduce((s, [q, n]) => s + (q.split("-").includes(String(k)) ? n : 0), 0), free = k => V[atoms[k]] - used(k);
      const joined = () => { const seen = new Set([0]), q = [0]; while (q.length) { const a = q.pop(); Object.keys(bonds).forEach(z => { const [x, y] = z.split("-").map(Number); if (x === a && !seen.has(y)) { seen.add(y); q.push(y); } if (y === a && !seen.has(x)) { seen.add(x); q.push(x); } }); } return seen.size === atoms.length; };
      function paint() {
        let h = `<rect width="340" height="300" fill="#F4F9FC"/>`;
        Object.entries(bonds).forEach(([z, n]) => { const [a, b] = z.split("-").map(Number), [x1, y1] = pos[a], [x2, y2] = pos[b], L = Math.hypot(x2 - x1, y2 - y1), ox = -(y2 - y1) / L, oy = (x2 - x1) / L; h += `<g class="bd" data-b="${z}" tabindex="0" role="button" aria-label="Let go of ${NM[atoms[a]]} and ${NM[atoms[b]]}">`; for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * 13; h += `<path d="M${x1 + ox * o} ${y1 + oy * o}L${x2 + ox * o} ${y2 + oy * o}" stroke="${N}" stroke-width="7"/>`; } h += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="transparent" stroke-width="34"/></g>`; });
        [...atoms].forEach((a, k) => { const [x, y] = pos[k], r = a === "H" ? 24 : 33, e = free(k); for (let j = 0; j < e; j++) { const t = (j / Math.max(e, 1)) * 2 * Math.PI + (a === "H" ? Math.PI / 2 : Math.PI / 4); h += `<path d="M${x + Math.cos(t) * r} ${y + Math.sin(t) * r}l${Math.cos(t) * 13} ${Math.sin(t) * 13}" stroke="${N}" stroke-width="6" stroke-linecap="round"/><circle cx="${x + Math.cos(t) * (r + 14)}" cy="${y + Math.sin(t) * (r + 14)}" r="6" fill="#F6DE8D" stroke="${N}" stroke-width="2.5"/>`; } h += `<g class="at" data-k="${k}" tabindex="0" role="button" aria-pressed="${sel === k}" aria-label="${NM[a]}, ${e} empty ${e === 1 ? "hand" : "hands"}"><circle cx="${x}" cy="${y}" r="${r}" fill="${COL[a]}" stroke="${N}" stroke-width="${sel === k ? 7 : 3.5}"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="24" font-weight="800" fill="${N}" pointer-events="none">${a}</text></g>`; });
        R.svg(340, 300, h); R.stage.insertAdjacentHTML("beforeend", `<div class="fm">${f}</div>`);
        const key = (el, fn) => { el.addEventListener("click", fn); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } }); };
        R.stage.querySelectorAll(".at").forEach(el => { const k = +el.dataset.k; key(el, () => {}); BP.piece(el, { spots: ".at", can: () => !R.over, fits: (s) => free(+s.dataset.k) > 0 && free(k) > 0, tap: () => { tap(k); return true; }, drop: s => { const z = +s.dataset.k; if (z === k) return paint(); sel = -1; if (!free(k)) return R.oops("No empty hands there."), paint(); sel = k; tap(z); } }); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") tap(k); }); });
        R.stage.querySelectorAll(".bd").forEach(el => key(el, () => { if (R.over) return; const z = el.dataset.b; if (--bonds[z] < 1) delete bonds[z]; sel = -1; BP.sfx.tap(); paint(); }));
      }
      function tap(k) {
        if (R.over) return;
        if (sel < 0) { if (!free(k)) return R.msg(`That ${NM[atoms[k]]} has no empty hands. Tap a line to let go.`, true); sel = k; BP.sfx.tap(); return paint(); }
        if (sel === k) { sel = -1; return paint(); }
        const a = sel; if (!free(k) || !free(a)) { sel = free(k) ? k : -1; R.oops("No empty hands there."); return paint(); }
        const z = id(a, k); bonds[z] = (bonds[z] || 0) + 1; BP.sfx.pop(); if (!free(a) || a === undefined) sel = -1; paint();
        if ([...atoms].every((_, q) => !free(q))) { if (joined()) R.win(fact); else R.oops("Every hand is full, but it's in two bits. Join it all together."); }
      }
      function answer() { // hydrogens go to whichever heavy atom has most room, then heavy atoms share what's left
        const b = {}, left = [...atoms].map(a => V[a]), add = (x, y) => { b[id(x, y)] = (b[id(x, y)] || 0) + 1; left[x]--; left[y]--; };
        if (!big.length) { add(0, 1); return b; }
        for (let k = 1; k < big.length; k++) add(atoms[0] === "C" && atoms.length === 3 ? big[0] : big[k - 1], big[k]);
        hs.forEach(h => add([...big].sort((x, y) => left[y] - left[x])[0], h));
        for (let g = 0; g < 9; g++) for (let x = 0; x < big.length; x++) for (let y = x + 1; y < big.length; y++) if (left[big[x]] > 0 && left[big[y]] > 0) add(big[x], big[y]);
        return b;
      }
      paint(); R.msg([`Build ${f}. Give every atom's hands something to hold.`, `Build ${f}. Count the hands first.`, `Build ${f}. Some atoms hold on twice or more!`, `Build ${f}. The two carbons hold each other.`][R.i]);
      R.helper(() => { bonds = answer(); const z = Object.keys(bonds)[0]; if (--bonds[z] < 1) delete bonds[z]; sel = -1; paint(); R.msg("One hold is missing. Can you finish it?"); });
      R.sol = answer;
    }
  });
})();
