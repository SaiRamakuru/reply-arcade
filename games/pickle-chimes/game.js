/* Pickle Chimes (Gherkin, ages 7 to 9): jars of brine that ring. More brine means slower wobbles and a lower note. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, F = [784, 659, 587, 523, 440]; // least brine to most brine
  const COL = ["#F6DE8D", "#F2B8A0", "#A9C79A", "#A8CFE8", "#CCBFDD"];
  BP.run({
    key: "pch", title: "Pickle Chimes", per: 4, grace: 1,
    how: [["🫙", "Tap a jar to hear it ring."], ["〰️", "Tight waves are high notes. Wide waves are low notes."], ["💧", "More brine makes the jar wobble slower, so the note is lower."]],
    css: `.ch { padding: 10px; } .wave { height: 74px; background: #fff; border-radius: 16px; } .wave svg { width: 100%; height: 74px; display: block; } .jars { display: flex; gap: 8px; margin-top: 12px; align-items: flex-end; } .jr { flex: 1 1 0; min-width: 0; border: 0; background: transparent; padding: 0; } .jr svg { display: block; width: 100%; } .jr.hit { transform: translateY(-5px); } .jr.pickd { background: var(--butter); border-radius: 14px; }`,
    round(R) {
      let busy = false;
      const jarSvg = (lv, c, hide) => `<svg viewBox="0 0 64 120" aria-hidden="true"><path d="M8 18h48v82q0 14-14 14H22Q8 114 8 100z" fill="#fff" stroke="${N}" stroke-width="4"/>${hide ? `<path d="M8 40h48v60q0 14-14 14H22Q8 114 8 100z" fill="${c}" stroke="${N}" stroke-width="4"/><path d="M8 58l12 10 12-10 12 10 12-10M8 82l12 10 12-10 12 10 12-10" fill="none" stroke="#fff" stroke-width="4"/>` : `<path d="M10 ${100 - lv * 70}h44v${lv * 70}q0 12-12 12H22q-12 0-12-12z" fill="${c}"/>`}<rect x="4" y="8" width="56" height="12" rx="4" fill="#F2B8A0" stroke="${N}" stroke-width="4"/></svg>`;
      const wave = f => { const w = R.stage.querySelector(".wave"), n = (f - 380) / 34 + 3; let d = "M0 37"; for (let x = 0; x <= 320; x += 3) d += `L${x} ${(37 + 25 * Math.sin(x / 320 * n * 2 * Math.PI)).toFixed(1)}`; w.innerHTML = `<svg viewBox="0 0 320 74" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#6FA3CF" stroke-width="5"/></svg>`; };
      const ring = f => { BP.tone(f, 0.55, { vol: .16, type: "triangle" }); BP.tone(f * 2.01, 0.25, { vol: .04 }); wave(f); };
      R.stage.innerHTML = `<div class="ch"><div class="wave"></div><div class="jars"></div></div>`;
      const row = R.stage.querySelector(".jars");
      const flash = b => { b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 220); };
      if (R.i === 0 || R.i === 3) {
        const len = (R.i ? 5 : 3) + R.level - 1, tune = Array.from({ length: len }, () => R.int(0, 4)); let at = 0;
        for (let k = 1; k < len; k++) if (tune[k] === tune[k - 1]) tune[k] = (tune[k] + 1 + R.int(0, 2)) % 5;
        row.innerHTML = F.map((f, k) => `<button type="button" class="jr" data-k="${k}" aria-label="Jar ${k + 1}">${jarSvg(.2 + k * .2, COL[k])}</button>`).join("");
        R.id = tune.join(""); const bs = [...row.children];
        const play = () => { if (busy) return; busy = true; at = 0; tune.forEach((t, k) => R.later(() => { ring(F[t]); flash(bs[t]); if (k === len - 1) R.later(() => { busy = false; R.msg("Your turn!", true); }, 500); }, 350 + k * 560)); };
        bs.forEach((b, k) => b.addEventListener("click", () => {
          if (busy || R.over) return; ring(F[k]); flash(b);
          if (!started) return;
          if (k === tune[at]) { at++; if (at === len) R.later(() => R.win(R.i ? `${["Five", "Six", "Seven"][len - 5]} notes from memory!` : "The jar with the least brine rings highest."), 350); }
          else { R.oops("Not that one. Listen again."); R.later(play, 900); }
        }));
        let started = false; const pb = R.button("Play the tune", () => { started = true; pb.textContent = "Hear it again"; play(); R.msg("Listen and watch...", true); }, "sky");
        R.msg(`Copy the tune! It has ${len} notes. Press play first.`);
        R.helper(() => { R.msg(`Jars ${tune.map(t => t + 1).join(", ")} from the left.`); at = 0; });
        R.sol = { tune, bs, pb };
      }
      if (R.i === 1) {
        const use = R.mix([0, 1, 2, 3, 4]).slice(0, R.level === 1 ? 4 : 5), goal = use.slice().sort((a, b) => b - a), ok = () => ord.join() === goal.join(); let ord = R.mix(use); while (ok()) ord = R.mix(use); R.id = "o" + ord.join("");
        /* a tap rings a jar, a drag onto another jar swaps the two */
        const paint = () => { row.innerHTML = ord.map((t, k) => `<button type="button" class="jr" data-k="${k}" aria-label="Jar in place ${k + 1}">${jarSvg(0, COL[t], true)}</button>`).join(""); [...row.children].forEach((b, k) => BP.piece(b, { spots: ".jars .jr", can: () => !R.over, lift: () => ring(F[ord[k]]), tap: () => { ring(F[ord[k]]); flash(b); return true; }, drop: s => swap(k, +s.dataset.k) })); };
        const done = () => R.win("Low to high. The lowest jar was hiding the most brine.");
        const swap = (a, b) => { if (R.over || a === b) return; [ord[a], ord[b]] = [ord[b], ord[a]]; BP.sfx.pop(); paint(); R.settle(ok, done, 1600); };
        R.button("Check", () => { if (ok()) done(); else R.oops("Not yet. Low notes go on the left."); }, "butter");
        paint(); R.msg("The brine is hidden! Tap to listen, and drag the jars so the low notes are on the left.");
        R.helper(() => { ord = goal.slice(); paint(); R.msg("This is low to high. Tap Check!"); });
        R.sol = { goal, get ord() { return ord; }, swap };
      }
      if (R.i === 2 && R.rnd() < .6) { // three jars ring the same and one doesn't
        const f = v => 820 - v * 42, base = R.int(1, 9), gap = [3, 2, 1][R.level - 1], up = base + gap > 10 || (base - gap >= 0 && R.rnd() < .5) ? base - gap : base + gap, odd = R.int(0, 3); let sel = -1;
        R.id = "x" + base + "," + up + "," + odd;
        row.innerHTML = [0, 1, 2, 3].map(k => `<button type="button" class="jr" data-k="${k}" aria-label="Jar ${k + 1}">${jarSvg(0, COL[(k + base) % 5], true)}</button>`).join("");
        const bs = [...row.children]; bs.forEach((b, k) => b.addEventListener("click", () => { if (R.over) return; ring(f(k === odd ? up : base)); flash(b); sel = k; bs.forEach(x => x.classList.toggle("pickd", x === b)); }));
        R.button("It's this one", () => { if (sel < 0) return R.oops("Tap every jar and listen first."); if (sel !== odd) return R.oops("That one matches the others. Listen again."); R.win(up > base ? "More brine, slower wobbles, a lower note." : "Less brine, faster wobbles, a higher note."); }, "butter");
        R.msg("One jar has a different amount of brine. Listen to them all, then pick it.");
        R.helper(() => { bs[odd].click(); R.msg("It's the yellow one."); }); R.sol = { odd, bs };
      } else if (R.i === 2) {
        const f = v => 820 - v * 42, goal = R.int(1, 9); let v = goal > 5 ? 1 : 10; R.id = "m" + goal;
        const paint = () => { row.innerHTML = `<button type="button" class="jr" style="flex:0 0 32%" aria-label="Mystery jar">${jarSvg(0, COL[4], true)}</button><button type="button" class="jr" style="flex:0 0 32%;margin-left:auto" aria-label="Your jar">${jarSvg(v / 10, COL[3])}</button>`; row.children[0].addEventListener("click", () => { ring(f(goal)); flash(row.children[0]); }); row.children[1].addEventListener("click", () => { ring(f(v)); flash(row.children[1]); }); };
        const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span>Brine</span><input type="range" min="0" max="10" step="1" value="${v}">`; R.ctl.appendChild(l);
        const inp = l.querySelector("input"); inp.addEventListener("input", () => { if (R.over) return; v = +inp.value; paint(); ring(f(v)); });
        R.button("They match", () => { if (Math.abs(v - goal) <= 0) R.win("Same brine, same note. You tuned a jar!"); else { ring(f(goal)); R.oops(v < goal ? "Yours is higher. Would more brine help?" : "Yours is lower. Would less brine help?"); } }, "butter");
        paint(); R.msg("Tap both jars. Fill yours until the notes match.");
        R.helper(() => { v = goal; inp.value = v; paint(); R.msg("That's a match. Tap They match!"); }); R.sol = goal;
      }
      wave(R.i === 2 ? 600 : 587);
    }
  });
})();
