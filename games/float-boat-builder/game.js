/* Float Boat Builder (Gherkin, ages 7 to 9): the same lump of clay, any shape you like. The waterline, the sinking and the leaning all come from real weight and volume. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, J = `stroke="${N}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"`, SEA = 112, BED = 212, CLAY = 2400, HEAVY = 1.8, JAR = 900, THIN = 6.4;
  // a slice through the boat: outside width w and depth d. The wall is as thick as the clay allows.
  const wall = (w, d) => ((w + 2 * d) - Math.sqrt((w + 2 * d) ** 2 - 8 * CLAY)) / 4, holds = (w, d) => (w * d - CLAY * HEAVY) / JAR;
  const steady = (w, d, load) => { const m = CLAY * HEAVY + load, dr = m / w; return dr / 2 + w * w / (12 * dr) - (CLAY * HEAVY * d * .4 + load * (wall(w, d) + 13)) / m; }; // how strongly it rights itself. Below zero it rolls over.
  const pot = (x, y, t, s) => `<g transform="translate(${x} ${y})${s ? ` scale(${s})` : ""}"><rect x="-10" y="-20" width="20" height="20" rx="4" fill="#A9C79A" stroke="${N}" stroke-width="2.800"/><rect x="-11.500" y="-25" width="23" height="7" rx="2.500" fill="#F2B8A0" stroke="${N}" stroke-width="2.800"/>${t ? `<text y="-4.500" text-anchor="middle" font-size="14" font-weight="800" fill="${N}">${t}</text>` : ""}</g>`;
  BP.run({
    key: "cfb", title: "Float Boat Builder", per: 4, grace: 3,
    how: [["🫳", "It's always the same lump of clay. Make the boat wider or deeper."], ["🫙", "Press Load and watch the water climb the side."], ["🔧", "If it sinks, change the shape and try again."]],
    css: `.msg { min-height: 2.6em !important; } .fb { display: flex; justify-content: center; gap: 9px; min-height: 62px; margin-bottom: 8px; } .fb button { width: 52px; height: 58px; border: 0; border-radius: 14px; background: #fff; box-shadow: 0 4px 0 rgba(62, 92, 118, .16); padding: 3px; touch-action: none; } .fb svg { width: 100%; height: 100%; } .bj { cursor: pointer; }`,
    round(R) {
      const even = R.i === 2, dock = R.i === 1, maxW = dock ? 120 : 200, minW = 60, want = even ? 0 : [[3, 4, 5], [4, 5, 5], 0, [9, 12, 14]][R.i][R.level - 1];
      let w = even ? 200 : dock ? 80 : 90, d = even ? 70 : 30, n = 0, dip = 40, v = 0, lean = 0, lv = 0, mode = "calm", busy = false, t0 = 0, side = [], jars = [], bays = R.level > 2 ? [-2, -1, 1, 2] : [-1, 1], plan;
      if (even) for (;;) { const k = 3 + Math.min(2, R.level); jars = Array.from({ length: k }, () => R.int(1, 6)); const all = []; for (let c = 0; c < bays.length ** k; c++) { let q = c; const a = jars.map(() => { const b = q % bays.length; q = Math.floor(q / bays.length); return b; }); if (jars.reduce((s, m, i) => s + m * bays[a[i]], 0) === 0) all.push(a); } if (new Set(jars).size < 3 || !all.length || all.length > (R.level > 2 ? 60 : 6)) continue; plan = R.pick(all); side = jars.map(() => null); break; }
      const load = () => (even ? side.reduce((a, s, k) => a + (s === null ? 0 : jars[k]), 0) * 420 : n * JAR), turn = () => side.reduce((a, s, k) => a + (s === null ? 0 : jars[k] * bays[s]), 0) * 420 * (bays.length > 2 ? 34 : 52);
      const svg = R.svg(340, 226, `<g id="bk"></g><g id="bt"></g><g id="ft"></g>`), bt = svg.querySelector("#bt");
      svg.querySelector("#bk").innerHTML = `<rect width="340" height="226" fill="#DCEBF5"/><path d="M150 ${SEA}q50-44 110-22 40-30 90-8v40z" fill="#C4DDB9"/><path d="M286 ${SEA - 20}v-46h18v46z" fill="#fff" ${J}/><path d="M282 46h26l-5-14h-16z" fill="#D9776C" ${J}/><path d="M287 76h16" stroke="#D9776C" stroke-width="8"/><path id="wv" d="" fill="#A8CFE8" stroke="#7FB2D4" stroke-width="3.5"/><path d="M0 ${BED}q60-10 130-2t210-4v24H0z" fill="#F1D3A0" ${J}/><path d="M318 ${BED - 4}q-10-16 2-28t-2-22M306 ${BED - 2}q8-10-1-22" fill="none" stroke="#7FA372" stroke-width="5" stroke-linecap="round"/>`;
      svg.querySelector("#ft").innerHTML = `<path d="M-4 ${SEA - 10}h44v14H-4z" fill="#C9A98A" ${J}/><path d="M30 ${SEA + 4}v${BED - SEA - 6}" stroke="${N}" stroke-width="12"/><path d="M30 ${SEA + 4}v${BED - SEA - 6}" stroke="#C9A98A" stroke-width="5.500"/>${dock ? [100, 240].map(x => `<path d="M${x} ${SEA - 34}v${BED - SEA + 32}" stroke="${N}" stroke-width="14" stroke-linecap="round"/><path d="M${x} ${SEA - 34}v${BED - SEA + 32}" stroke="#C9A98A" stroke-width="7" stroke-linecap="round"/>`).join("") : ""}${BP.pkAt(18, SEA - 11, 52)}<g id="sg"></g>`;
      const sign = () => { svg.querySelector("#sg").innerHTML = even ? "" : `<rect x="58" y="8" width="118" height="30" rx="8" fill="#FBF7EE" ${J}/><text x="117" y="29" text-anchor="middle" font-size="16" font-weight="800" fill="${N}">Jars ${n} of ${want}</text>`; };
      function boat() {
        const t = Math.max(4, wall(w, d)), per = Math.max(1, Math.floor((w - 2 * t) / 23)); let s = "";
        if (even) { const at = {}; side.forEach((b, k) => { if (b === null) return; at[b] = (at[b] || 0) + 1; const x = bays[b] * (bays.length > 2 ? 36 : 46) + (bays.length > 2 ? 0 : at[b] % 2 ? -14 : 14), y = -t - Math.floor((at[b] - 1) / (bays.length > 2 ? 1 : 2)) * 27; s += `<g class="bj" data-j="${k}" role="button" tabindex="0" aria-label="Take off jar ${jars[k]}"><rect x="${x - 14}" y="${y - 28}" width="28" height="30" fill="transparent"/>${pot(x, y, jars[k])}</g>`; }); s = (bays.length > 2 ? bays.map(b => `<text x="${b * 36}" y="17" text-anchor="middle" font-size="14" font-weight="800" fill="${N}">${Math.abs(b)}</text>`).join("") : "") + `<path d="M0 ${-t}v${-d - 46}" stroke="${N}" stroke-width="5"/><path d="M2 ${-d - 44}l30 9-30 9z" fill="#F6DE8D" ${J}/>` + s; }
        else for (let k = 0; k < n; k++) { const r = Math.floor(k / per), row = Math.min(per, n - r * per); s += pot((k % per - (row - 1) / 2) * 23, -t - r * 26); }
        bt.innerHTML = `<g transform="translate(170 ${(SEA + dip).toFixed(1)}) rotate(${(lean * 57.3).toFixed(1)} 0 ${-d / 2})"><rect x="${-w / 2 + 2}" y="${-d}" width="${w - 4}" height="${d - 2}" fill="${mode === "sink" || load() + CLAY * HEAVY > w * d ? "#8FBFDC" : mode === "crack" ? "none" : "#F3F8FB"}"/>${mode === "crack" ? "" : s}<path d="M${-w / 2} ${-d}V-8q0 8 8 8h${w - 16}q8 0 8-8v${-d + 8}${d - t < 6 ? "" : `h${-t}v${d - t - 3}q0 3-3 3h${-(w - 2 * t - 6)}q-3 0-3-3v${-(d - t - 3)}`}z" fill="#DDA582" ${J}/>${mode === "crack" ? `<path d="M${-w / 6} 2l7-10-9-8 8-12M${w / 4} 2l-6-9 8-9" fill="none" stroke="#fff" stroke-width="4"/>` : ""}</g>`;
        bt.querySelectorAll(".bj").forEach(g => g.addEventListener("click", () => { if (busy || R.over) return; side[+g.dataset.j] = null; BP.sfx.tap(); tray(); boat(); }));
      }
      let mark = "";
      R.loop((dt, now) => {
        t0 += dt; const m = CLAY * HEAVY + load(), under = m > w * d, goal = mode === "sink" || mode === "crack" || under ? BED - SEA : m / w; v += ((goal - dip) * (under || mode === "sink" ? 9 : 46) - v * 7) * dt; dip += v * dt; if (dip > BED - SEA) { dip = BED - SEA; v = 0; }
        const gm = steady(w, d, load()), tip = mode === "tip" ? 1.35 : even && mode === "calm" ? Math.max(-.5, Math.min(.5, Math.atan(turn() / (m * gm)))) : mode === "sink" ? .14 : 0; lv += ((tip - lean) * 26 - lv * 6) * dt; lean += lv * dt; if (mode === "calm" && !even) lean += Math.sin(now * 2) * .0006;
        const key = [w, d, n, dip.toFixed(1), lean.toFixed(3), mode].join(); if (key !== mark) { mark = key; boat(); } const o = Math.sin(now * 1.3) * 5; svg.querySelector("#wv").setAttribute("d", `M-10 ${SEA}${Array.from({ length: 9 }, (_, k) => `q${10} ${-5 + (k % 2 ? o * .3 : -o * .3)} 20 0t20 0`).join("")}V230H-10z`);
      });
      const miss = (why, how) => { mode = how; BP.tone(150, .3, { type: "triangle", vol: .09 }); R.oops(why); R.later(() => { mode = "calm"; busy = false; n = 0; if (how !== "crack") dip = 30; if (even) { side = jars.map(() => null); tray(); } sign(); }, 2300); };
      function go() {
        if (busy || R.over) return; busy = true;
        if (even) {
          if (side.includes(null)) { busy = false; return R.msg("Every jar has to come aboard."); } const k = turn(); if (!k) return R.win(bays.length > 2 ? "Weight times distance matches on both sides, so it floats level." : "The two sides weigh the same, so it floats level."); busy = false;
          return R.oops(k > 0 ? "It leans to the right. Move some weight left." : "It leans to the left. Move some weight right.");
        }
        n = 0; if (wall(w, d) < THIN) return miss("The walls got so thin that they cracked. Make it a bit smaller.", "crack"); if (w * d <= CLAY * HEAVY) return miss("Clay in a small lump sinks. Spread it out, wider or deeper.", "sink");
        if (steady(w, d, 0) < 0) return miss("Tall and thin rolls over. Make it wider.", "tip"); R.msg("Loading. Watch the water line.");
        const next = () => { n++; sign(); BP.tone(300 + n * 25, .1, { type: "triangle" }); R.later(() => { if (steady(w, d, n * JAR) < 0) return miss("Tall and thin rolls over. Make it wider.", "tip"); if (holds(w, d) < n) return miss("Too heavy, so it sank. A bigger boat pushes more water aside.", "sink"); if (n < want) return next(); busy = false; R.win(["A wide, hollow boat pushes lots of water aside. That holds it up.", "No room to go wider? Go deeper.", "", "Same clay, better shape, much more cargo."][R.i]); }, Math.max(420, 900 - n * 60)); };
        next();
      }
      const inputs = {};
      if (even) { svg.insertAdjacentHTML("beforeend", bays.map((b, k) => `<rect class="bay" data-b="${k}" x="${bays.length > 2 ? 170 + b * 36 - (b > 0 ? 18 : 18) : b < 0 ? 66 : 172}" y="46" width="${bays.length > 2 ? 36 : 102}" height="120" fill="transparent"/>`).join("")); svg.insertBefore(svg.querySelectorAll(".bay")[0].parentNode === svg ? svg.querySelectorAll(".bay")[0] : null, bt); svg.querySelectorAll(".bay").forEach(b => svg.insertBefore(b, bt)); }
      else [["w", "Wide", minW, maxW], ["d", "Deep", 30, 100]].forEach(([k, name, a, b]) => { const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span>${name}</span><input type="range" id="i${k}" min="${a}" max="${b}" step="10" value="${k === "w" ? w : d}">`; R.ctl.appendChild(l); const i = inputs[k] = l.querySelector("input"); i.addEventListener("input", () => { if (busy || R.over) { i.value = k === "w" ? w : d; return; } if (k === "w") w = +i.value; else d = +i.value; }); });
      let box = null;
      function tray() {
        if (!box) { box = document.createElement("div"); box.className = "fb"; R.ctl.prepend(box); }
        box.innerHTML = jars.map((m, k) => (side[k] === null ? `<button type="button" data-j="${k}" aria-label="Jar ${m}"><svg viewBox="-15 -29 30 32">${pot(0, 0, m)}</svg></button>` : "")).join("");
        box.querySelectorAll("button").forEach(b => BP.piece(b, { spots: ".bay", can: () => !busy && !R.over, drop: (s, x) => { side[+x.dataset.j] = +s.dataset.b; BP.sfx.pop(); tray(); const tot = CLAY * HEAVY + load(), gm = steady(w, d, load()); boat(); if (Math.abs(Math.atan(turn() / (tot * gm))) > .3) { busy = true; R.later(() => miss("Too much on one side, so it tipped. Take turns, left then right.", "tip"), 500); } } }));
      }
      if (even) tray(); R.button(even ? "Set sail" : "Load", go, "butter"); sign();
      R.msg([`Shape a clay boat that holds ${want} jars.`, `The gap is narrow here. Make a boat that holds ${want} jars.`, bays.length > 2 ? "Load every jar and keep it level. Farther out pushes harder." : "Load every jar so the boat floats level.", `Big job! Make a boat that holds ${want} jars.`][R.i]);
      if (!even) { plan = null; for (let a = minW; a <= maxW; a += 10) for (let b = 30; b <= 100; b += 10) if (wall(a, b) >= THIN && holds(a, b) >= want && Array.from({ length: want }, (_, k) => steady(a, b, (k + 1) * JAR)).every(q => q > 0) && (!plan || holds(a, b) > holds(...plan))) plan = [a, b]; }
      R.helper(() => { if (busy) return; if (even) { side = plan.slice(); tray(); boat(); R.msg("Both sides match now. Press Set sail."); } else { [w, d] = plan; inputs.w.value = w; inputs.d.value = d; R.msg("This shape works. Press Load."); } });
      R.sol = { even, plan };
    }
  });
})();
