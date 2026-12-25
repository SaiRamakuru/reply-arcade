/* Jars of Ten (Gherkin, ages 7 to 9): pack pickles into jars of ten and crates of a hundred, and load the truck. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, W = 'stroke="' + N + '" stroke-linejoin="round" stroke-linecap="round"';
  const jar = (x, y, h) => { const s = h / 50; return `<g transform="translate(${x - 19 * s} ${y - h}) scale(${s})"><path d="M3 10h32q3 4 3 9v24q0 7-7 7H7q-7 0-7-7V19q0-5 3-9z" fill="#EAF4F8" stroke-width="3.5" ${W}/><path d="M4 24h30v18q0 4-4 4H8q-4 0-4-4z" fill="#A9C79A"/><path d="M11 27v16M19 25v20M27 27v16" stroke="#7FA372" stroke-width="4" stroke-linecap="round"/><rect x="2" y="1" width="34" height="10" rx="3" fill="#F2B8A0" stroke-width="3.5" ${W}/></g>`; };
  const crate = (x, y, w) => { const s = w / 60; return `<g transform="translate(${x - w / 2} ${y - 44 * s}) scale(${s})"><rect x="1" y="1" width="58" height="42" rx="4" fill="#D9B98C" stroke-width="3.5" ${W}/><path d="M2 15h56M2 29h56" stroke="#A8835F" stroke-width="2.5"/><rect x="13" y="11" width="34" height="21" rx="4" fill="#FFFDF8" stroke-width="2.5" ${W}/><text x="30" y="27.500" text-anchor="middle" font-size="16" font-weight="800" fill="${N}">100</text></g>`; };
  const cap = [["crate", "crates"], ["jar", "jars"], ["pickle", "loose pickles"]];
  BP.run({
    key: "mjt", title: "Jars of Ten", per: 4, grace: 2,
    how: [["🫙", "Ten pickles fill a jar. Ten jars fill a crate."], ["👆", "Tap the dock to load the truck. Tap the truck to take one off."], ["🚚", "Match the order, then drive off."]],
    css: `.ld, .bay, .fill { cursor: pointer; }`,
    round(R) {
      const L = R.level, key = (el, f) => { el.addEventListener("click", () => { if (!R.over) f(); }); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!R.over) f(); } }); };
      if (R.i === 0) return heap();
      let H = 1, max = 9, want, tag = "", odd = R.i === 3 && L > 1, n = [0, 0, 0];
      const a = R.int(1, L > 1 ? 4 : 2), b = R.int(2, 7), c = R.int(3, 8);
      if (R.i === 1) { want = L > 1 ? 100 + b * 10 + c : a * 100 + b * 10 + c; if (L > 1) tag = `${10 + b} jars|and ${c}`; }
      if (R.i === 2) want = R.rnd() < .5 ? a * 100 + 20 + c : a * 100 + c; if (R.i === 2 && want % 100 > 9) want = a * 100 + b * 10;
      if (R.i === 3) { H = 0; if (odd) { max = R.int(3, 5); want = max * 10 + R.int(12, 17); } else { max = 15; want = 100 + R.int(1, 4) * 10 + (R.rnd() < .5 ? 0 : R.int(2, 6)); } }
      const bays = H ? [[14, 80], [97, 80], [180, 80]] : odd ? [null, [14, 104], [121, 139]] : [null, [14, 163], [180, 80]], total = () => n[0] * 100 + n[1] * 10 + n[2];
      const svg = R.svg(340, 306, `<rect width="340" height="306" fill="#DCEBF5"/><path d="M0 120q40-34 90-16t90-10 90 6 70-8v80H0z" fill="#C9DDBd"/><path d="M0 166h340v44H0z" fill="#B9C6CF"/><path d="M0 206h340v100H0z" fill="#E0C49C"/><path d="M0 207h340" stroke="${N}" stroke-width="4"/><path d="M114 214v88M226 214v88" stroke="#CDAE82" stroke-width="3" stroke-dasharray="6 7"/>
        <g id="truck"><path d="M266 74h34q8 0 12 8l16 34q2 4 2 10v50h-64z" fill="#F2B8A0" stroke-width="4" ${W}/><path d="M276 86h21q4 0 6 4l12 26h-39z" fill="#EAF4F8" stroke-width="3" ${W}/><circle cx="322" cy="150" r="5" fill="#F6DE8D" stroke-width="2.5" ${W}/><rect x="6" y="30" width="262" height="146" rx="8" fill="#A8CFE8" stroke-width="4" ${W}/><g id="bays"></g>${[58, 292].map(x => `<circle cx="${x}" cy="187" r="16" fill="#6E879C" stroke-width="4" ${W}/><circle cx="${x}" cy="187" r="5" fill="#fff"/>`).join("")}</g>
        <g><path d="M272 8h58v50h-58z" fill="#FFFDF8" stroke-width="3" ${W}/><rect x="288" y="3" width="26" height="9" rx="3" fill="#F6DE8D" stroke-width="2.5" ${W}/>${tag ? tag.split("|").map((t, k) => `<text x="301" y="${32 + k * 18}" text-anchor="middle" font-size="16" font-weight="800" fill="${N}">${t}</text>`).join("") : `<text x="301" y="43" text-anchor="middle" font-size="${want > 99 ? 26 : 30}" font-weight="800" fill="${N}">${want}</text>`}</g>
        ${[0, 1, 2].map(k => k || H ? `<g class="ld" data-k="${k}" tabindex="0" role="button" aria-label="Load a ${cap[k][0]}"><rect x="${4 + k * 112}" y="212" width="108" height="92" fill="transparent"/>${[crate(58, 276, 74), jar(170, 278, 60), BP.pkAt(282, 278, 58)][k]}<text x="${58 + k * 112}" y="298" text-anchor="middle" font-size="16" font-weight="800" fill="${N}">${["100", "10", "1"][k]}</text></g>` : `<text x="58" y="252" text-anchor="middle" font-size="15" font-weight="700" fill="${N}">No crates</text><text x="58" y="270" text-anchor="middle" font-size="15" font-weight="700" fill="${N}">today</text>`).join("")}`);
      const paint = () => {
        svg.querySelector("#bays").innerHTML = bays.map((q, k) => { if (!q) return ""; const [x, w] = q, m = n[k], per = k ? Math.max(3, Math.floor(w / (k === 1 ? 31 : 27))) : 2, sp = w / per, rh = k ? (k === 2 && odd ? 25 : 32) : 44; return `<g class="bay" data-k="${k}" tabindex="0" role="button" aria-label="${m} ${cap[k][m === 1 && k < 2 ? 0 : 1]}, tap to take one off"><rect x="${x}" y="38" width="${w}" height="102" rx="6" fill="#F5FAFD" stroke-width="3" ${W}/>${Array.from({ length: m }, (_, j) => { const cx = x + sp * (j % per + .5), y = 137 - Math.floor(j / per) * rh; return k === 0 ? crate(cx, y, 37) : k === 1 ? jar(cx, y, 30) : BP.pkAt(cx, y, odd ? 23 : 30); }).join("")}<rect x="${x + w / 2 - 22}" y="142" width="44" height="26" rx="6" fill="#FFFDF8" stroke-width="3" ${W}/><text x="${x + w / 2}" y="163" text-anchor="middle" font-size="21" font-weight="800" fill="${N}">${m}</text></g>`; }).join("");
        svg.querySelectorAll(".bay").forEach(el => key(el, () => { const k = +el.dataset.k; if (n[k]) { n[k]--; BP.sfx.tap(); paint(); } }));
      };
      const load = k => {
        if (k === 2 && n[2] === 9 && n[1] < max) { n[2] = 0; n[1]++; BP.sfx.pop(); paint(); return R.msg("10 loose pickles fill a jar."); }
        if (k === 2 && n[2] === 19) return R.msg("That's too many loose ones. Use a jar."); if (k === 0 && n[0] === 4) return R.msg("The truck can't take more crates.");
        if (k === 1 && n[1] === max) { if (H && n[0] < 4) { n[1] = 0; n[0]++; BP.sfx.pop(); paint(); return R.msg("10 jars fill a crate."); } return R.msg(odd ? "No more jars. The rest must go loose." : "The truck can't take more jars."); }
        n[k]++; BP.tone([300, 420, 560][k], .12, { type: "triangle" }); paint();
      };
      svg.querySelectorAll(".ld").forEach(el => key(el, () => load(+el.dataset.k)));
      const goal = H ? [Math.floor(want / 100), Math.floor(want / 10) % 10, want % 10] : odd ? [0, max, want - max * 10] : [0, Math.floor(want / 10), want % 10];
      R.msg(R.i === 3 ? (odd ? `Only ${max} jars left. Load ${want}.` : `No crates today. Load ${want}.`) : tag ? `Load ${10 + b} jars and ${c} loose pickles. Crates save room.` : `Load ${want}.`);
      R.button("Drive off", () => {
        const t = total();
        if (t === want) { let v = 0; R.loop(dt => { v += dt; svg.querySelector("#truck").setAttribute("transform", `translate(${Math.min(26, v * 40)} 0)`); return v < .7; }); return R.win(odd ? `${max} tens and ${goal[2]} ones make ${want}.` : R.i === 3 ? `${goal[1]} jars of ten make ${goal[1] * 10}.` : R.i === 2 ? "The 0 shows that place is empty." : tag ? "10 jars make 1 crate." : "Each spot in a number has its own size: hundreds, tens and ones."); }
        if (odd) return R.oops(n[1] < max ? "Fill all the jars first. Then add loose ones." : t < want ? "Not enough yet. Keep adding loose pickles." : "Too many. Take some loose ones off.");
        if (!H) return R.oops(n[1] !== goal[1] ? "A crate is 10 jars. So use 10 jars for the 100." : "Now check the loose pickles. That's the last digit.");
        R.oops(tag ? "10 jars go in a crate. Which jars are left over?" : n[0] !== goal[0] ? "Check the crates. That's the first digit." : n[1] !== goal[1] ? "Check the jars. That's the middle digit." : "Check the loose pickles. That's the last digit.");
      }, "butter");
      R.helper(() => { n = [...goal]; paint(); R.msg("Loaded! Now tap Drive off."); });
      paint(); R.sol = goal;
      function heap() { // a loose pile, ten at a time
        const t = R.int(2, L > 1 ? 4 : 3), o = R.int(2, 8), all = t * 10 + o; let left = all, jars = 0;
        const spots = Array.from({ length: all }, (_, k) => [22 + (k % 12) * 26.900 + R.int(-3, 3), 176 + Math.floor(k / 12) * 38 + R.int(-3, 3)]);
        const s = R.svg(340, 306, `<rect width="340" height="306" fill="#E9F0E2"/><path d="M0 34h340M0 78h340M0 122h340" stroke="#D8E3CD" stroke-width="3"/><path d="M0 128h340v178H0z" fill="#E0C49C"/><path d="M0 128h340" stroke="${N}" stroke-width="4"/><rect x="14" y="92" width="206" height="11" rx="3" fill="#C9A98A" stroke-width="3" ${W}/><path d="M34 103v13M200 103v13" stroke-width="4" ${W}/><g id="h"></g>`);
        const show = () => {
          s.querySelector("#h").innerHTML = Array.from({ length: jars }, (_, k) => jar(44 + k * 48, 92, 62)).join("") + spots.slice(jars * 10).map((p, k) => BP.pkAt(p[0], p[1], 36, { c: ["#A9C79A", "#B9D0A0", "#9FC0A2"][k % 3] })).join("") +
            `<g class="fill" tabindex="0" role="button" aria-label="Fill a jar with ten"><rect x="232" y="4" width="104" height="122" rx="16" fill="#FFFDF8" stroke="#A8CFE8" stroke-width="3"/><path d="M256 42h56q6 7 6 16v44q0 12-12 12h-44q-12 0-12-12V58q0-9 6-16z" fill="#EAF4F8" stroke-width="4" ${W}/><rect x="253" y="26" width="62" height="16" rx="5" fill="#F2B8A0" stroke-width="4" ${W} transform="rotate(-9 284 34)"/><text x="284" y="92" text-anchor="middle" font-size="28" font-weight="800" fill="${N}">10</text></g>`;
          key(s.querySelector(".fill"), () => { if (left < 10) return; left -= 10; jars++; BP.tone(330 + jars * 60, .16, { type: "triangle" }); show(); if (left < 10) ask(); else R.msg("Ten in a jar. Fill the next one."); });
        };
        const ask = () => {
          R.msg("No more full tens. How many pickles in all?"); const swap = o * 10 + jars, near = swap === all ? all + 10 : swap;
          R.choices(R.mix([all, near, jars + o]).map(v => ({ v, html: String(v) })), v => v === all ? R.win(`${jars} tens and ${o} ones make ${all}.`) : R.oops(v === jars + o ? "Each jar holds 10 pickles, not 1." : "Count the jars by tens first, then the loose ones."));
          R.helper(() => R.msg(`It's ${all}.`)); R.sol = all;
        };
        show(); R.msg("What a pile! Tap the jar to pack ten at a time."); R.helper(() => {}); R.sol = null; R.need = t;
      }
    }
  });
})();
