/* Gherkin Hop (Gherkin, ages 7 to 9): cross the pond on lily pads that are in the right times table. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, ROWS = 6, still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  BP.run({
    key: "ghp", title: "Gherkin Hop", per: 4, grace: 1,
    how: [["🐸", "Tap a pad in the next row to hop on it."], ["✖️", "Only pads in the times table hold you up."], ["💦", "Wrong pad? It sinks. Pick another."]],
    css: `.pond { position: relative; height: min(410px, 58vh); background: #A8CFE8; overflow: hidden; } .bank { position: absolute; left: 0; right: 0; height: 11%; background: #A9C79A; } .bank.t { top: 0; border-bottom: 5px solid #7FA372; } .bank.b { bottom: 0; border-top: 5px solid #7FA372; } .bank.t b { display: block; text-align: center; font-size: 17px; line-height: 1; padding-top: 10px; }
      .pad { position: absolute; width: 76px; height: 50px; margin-left: -38px; border: 4px solid var(--navy); border-radius: 50%; background: #8DB87A; font: inherit; font-weight: 800; font-size: 22px; color: #22384B; padding: 0; } .pad.next { background: #C4DDB9; } .pad.sunk { opacity: .25; } .hopper { position: absolute; width: 34px; margin-left: -17px; z-index: 5; pointer-events: none; transition: left .22s, top .22s; } .hopper svg { display: block; }`,
    round(R) {
      const n = R.pick([[2, 10], [3, 5], [4, 6], [7, 8, 9]][Math.min(3, R.i + (R.i < 3 && R.level > 1 ? R.int(0, R.level - 1) : 0))]), hi = Math.max(20, n * 10);
      const mult = R.mix(Array.from({ length: 10 }, (_, k) => (k + 1) * n)).slice(0, ROWS + 2);
      const rows = Array.from({ length: ROWS }, (_, r) => { const a = [mult[r]]; if (r % 3 === 1) a.push(mult[ROWS + (r > 3 ? 1 : 0)]); while (a.length < 3) { const v = R.pick([mult[r] + 1, mult[r] - 1, mult[r] + 2, R.int(3, hi), mult[r] + n + 1]); if (v > 0 && v % n && !a.includes(v)) a.push(v); } return R.mix(a); });
      const top = r => 100 - 11 - (r + 1) * 12.6; // percent from the top
      R.stage.innerHTML = `<div class="pond"><div class="bank t"><b>Times table of ${n}</b></div><div class="bank b"></div>${rows.map((a, r) => a.map((v, k) => `<button type="button" class="pad" data-r="${r}" data-k="${k}" style="top:${top(r)}%;left:${18 + k * 32}%" aria-label="Pad ${v}, row ${r + 1}">${v}</button>`).join("")).join("")}<div class="hopper">${BP.pk({})}</div></div>`;
      const pads = [...R.stage.querySelectorAll(".pad")], me = R.stage.querySelector(".hopper"); let at = -1, on = null, T = R.rnd() * 5, done = false;
      const dx = r => still ? 0 : Math.sin(T * (0.6 + r * .05) + r * 1.7) * (R.i > 0 ? 7 : 6) * (r % 2 ? 1 : -1);
      const pos = () => { pads.forEach(p => { p.style.left = 18 + p.dataset.k * 32 + dx(+p.dataset.r) + "%"; }); if (done) { me.style.top = "0%"; } else if (on) { me.style.left = on.style.left; me.style.top = `calc(${on.style.top} - 4px)`; } else { me.style.left = "50%"; me.style.top = "calc(89% + 1px)"; } };
      const mark = () => pads.forEach(p => { const nx = +p.dataset.r === at + 1; p.classList.toggle("next", nx && !p.dataset.sunk); });
      pads.forEach(p => p.addEventListener("click", () => {
        if (R.over || done || p.dataset.sunk) return;
        const r = +p.dataset.r, v = rows[r][+p.dataset.k];
        if (r !== at + 1) { R.msg(r <= at ? "Keep going forward!" : "Too far! Hop to the light green row first.", true); return; }
        if (v % n) { p.dataset.sunk = "1"; p.classList.add("sunk"); mark(); R.oops(`Splash! ${v} is not in the ${n} times table. ${v % n === 1 || v % n === n - 1 ? "So close!" : ""}`); return; }
        at = r; on = p; BP.tone(400 + at * 60, 0.12, { type: "triangle" }); mark(); pos(); R.msg(`${n} × ${v / n} = ${v}`);
        if (at === ROWS - 1) R.later(() => { done = true; pos(); R.win(`All across! You hopped on ${rows.map(a => a.find(x => x % n === 0)).length} numbers in the ${n} times table.`); }, 450);
      }));
      R.loop(dt => { T += dt; pos(); if (R.over) return false; }); pos(); mark();
      R.msg(n === 2 ? "Hop only on even numbers. Those are the 2 times table." : `Hop only on numbers in the ${n} times table.`);
      R.helper(() => { const p = pads.find(z => +z.dataset.r === at + 1 && !(rows[at + 1][+z.dataset.k] % n)); p.style.background = "#F6DE8D"; R.msg("The yellow pad is safe."); });
      R.sol = () => pads.find(z => +z.dataset.r === at + 1 && rows[at + 1] && !(rows[at + 1][+z.dataset.k] % n));
    }
  });
})();
