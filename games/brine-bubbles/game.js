/* Brine Bubbles (Sprout, ages 4 to 6): pop the numbers in order. Up, down, then in twos. */
(function () {
  "use strict";
  const BP = window.BP;
  const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  BP.run({
    key: "bbl", title: "Brine Bubbles", per: 4, grace: 1,
    how: [["🫧", "Bubbles float up with numbers inside."], ["👆", "Pop them in the order the top row asks for."], ["🔁", "Missed one? It floats round again."]],
    css: `.bb { position: relative; height: min(400px, 56vh); background: linear-gradient(#E9F3F8, #BFDDEB); overflow: hidden; }
      .bb-row { position: absolute; left: 0; right: 0; top: 0; z-index: 3; display: flex; gap: 4px; justify-content: center; padding: 8px 6px; background: rgba(255,255,255,.85); }
      .bb-row span { flex: 1 1 0; max-width: 40px; height: 34px; border-radius: 10px; background: var(--sky-soft); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px; }
      .bb-row .on { background: var(--sage); } .bb-row .now { outline: 3px solid var(--navy); }
      .bub { position: absolute; left: 0; top: 0; width: 70px; height: 70px; border-radius: 50%; border: 4px solid var(--navy); background: radial-gradient(circle at 32% 28%, #FFFFFF 0 14%, #DCEBF5 16% 100%); font: inherit; font-size: 28px; font-weight: 800; color: var(--navy); z-index: 1; touch-action: manipulation; }
      .bub.no { background: var(--coral); }
      .bb-pk { position: absolute; bottom: -8px; left: 50%; width: 74px; margin-left: -37px; }`,
    round(R) {
      let seq, ask;
      const lv = R.level, run = (a, by, n) => Array.from({ length: n }, (_, k) => a + by * k); let won;
      if (R.i === 0) { const a = lv === 1 ? R.pick([1, 1, 2, 3]) : R.int(4, 12 * lv); seq = run(a, 1, 6); ask = a === 1 ? "Pop the bubbles from 1 to 6." : `Start at ${a}. What comes next?`; won = a === 1 ? "You counted up to 6." : `From ${a} up to ${a + 5}.`; }
      if (R.i === 1) { const a = lv === 1 ? R.int(4, 9) : R.int(8, lv === 2 ? 34 : 90); seq = run(a, 1, 7); ask = `Start at ${a}. What comes next?`; won = `From ${a} up to ${a + 6}.`; }
      if (R.i === 2) { const a = lv === 1 ? R.int(6, 10) : R.int(9, lv === 2 ? 20 : 60), n = a < 7 ? 6 : 7; seq = run(a, -1, n); ask = `Count down from ${a}!`; won = `${seq.join(", ")}. Counting down!`; }
      if (R.i === 3) { const by = R.pick(lv === 1 ? [2, 2, 10] : lv === 2 ? [2, 5, 10] : [2, 3, 5, 10]), a = by === 10 ? 10 * R.int(1, 3) : by === 5 ? 5 * R.int(1, 6) : by === 3 ? 3 * R.int(1, 5) : R.int(1, lv === 1 ? 4 : 20); seq = run(a, by, 7);
        ask = by === 2 ? "Count in twos. Jump one each time!" : by === 10 ? "Count in tens!" : by === 5 ? "Count in fives!" : "Count in threes!"; won = `${seq.join(", ")}. ` + (by === 2 ? a % 2 ? "Those are odd numbers." : "Those are even numbers." : by === 10 ? "Counting in tens!" : by === 5 ? "Counting in fives!" : "Counting in threes!"); }
      R.id = seq.join();
      let at = 0;
      R.stage.innerHTML = `<div class="bb"><div class="bb-row">${seq.map((v, k) => `<span>${k ? "" : v}</span>`).join("")}</div><div class="bb-pk" aria-hidden="true">${BP.pk({ face: "wow" })}</div></div>`;
      const box = R.stage.firstChild, cells = box.querySelectorAll(".bb-row span");
      const paint = () => cells.forEach((c, k) => { c.className = k < at ? "on" : k === at ? "now" : ""; if (k < at) c.textContent = seq[k]; else if (k) c.textContent = "?"; });
      const cols = 4, order = R.mix(seq), W = () => box.clientWidth || 340, H = () => box.clientHeight || 380;
      const bubs = order.map((v, k) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "bub"; b.textContent = v; b.setAttribute("aria-label", "Bubble " + v);
        const o = { b, v, col: k % cols, row: Math.floor(k / cols), ph: R.rnd() * 6 };
        b.addEventListener("click", () => {
          if (R.over || !o.b.isConnected) return;
          if (v === seq[at]) {
            at++; BP.tone(420 + at * 55, 0.12, { type: "triangle" }); BP.say(String(v)); b.remove(); paint();
            if (at === seq.length) R.win(won);
          } else { b.classList.add("no"); R.later(() => b.classList.remove("no"), 500); R.oops(at ? `That's ${v}. What comes after ${seq[at - 1]}?` : `That's ${v}. Find ${seq[0]} first.`); }
        });
        box.appendChild(b); return o;
      });
      const place = t => bubs.forEach(o => {
        const span = H() + 90, gap = span / 2, w = W() / cols;
        const y = ((H() - o.row * gap - (o.col % 2) * 60 - t * (still ? 0 : 26 + R.i * 3)) % span + span) % span - 80;
        const x = o.col * w + (w - 70) / 2 + (still ? 0 : Math.sin(t * 1.3 + o.ph) * Math.max(0, (w - 72) / 2));
        o.b.style.transform = `translate(${x.toFixed(1)}px, ${(still ? 56 + o.row * 130 + (o.col % 2) * 40 : y).toFixed(1)}px)`;
      });
      let T = 0; place(0); if (!still) R.loop(dt => { T += dt; place(T); });
      paint(); R.msg(ask);
      R.helper(() => { const o = bubs.find(x => x.v === seq[at]); o.b.style.background = "#F6DE8D"; R.msg(`Pop ${seq[at]} next. It's the yellow one.`); });
      R.sol = () => seq.slice();
    }
  });
})();
