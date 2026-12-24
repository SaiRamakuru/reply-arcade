/* Bridge the Brine (Gherkin, ages 7 to 9): lay planks end to end so the van can cross. Joints need a post, and long planks snap under heavy loads. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, U = 26;
  BP.run({
    key: "btb", title: "Bridge the Brine", per: 3, grace: 1,
    how: [["🪵", "Tap planks to lay them from left to right."], ["🪨", "Where two planks meet, there must be a post under them."], ["🚐", "Drive across. A heavy van snaps planks longer than 4."]],
    css: `.pl { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; min-height: 52px; margin-bottom: 10px; } .pl button { height: 46px; border: 3px solid var(--navy); border-radius: 8px; background: #E0C49B; font: inherit; font-weight: 800; font-size: 20px; color: var(--navy); padding: 0; } .pl button[disabled] { opacity: .3; }`,
    round(R) {
      const heavy = R.i === 2, up = R.level - 1, L = [R.int(5 + up, 7 + up), R.int(7 + up, 9 + up), R.int(9 + up, 10 + up)][R.i], big = heavy ? 4 : 5;
      // build one good answer, then add spare planks
      let parts;
      do { parts = []; let left = L; while (left > 0) { const p = R.int(2, Math.min(big, left)); if (left - p === 1) continue; parts.push(p); left -= p; } } while (parts.length < 2 + (R.i > 0 ? 1 : 0) || parts.length > 4 + (up ? 1 : 0));
      const joints = []; let acc = 0; parts.slice(0, -1).forEach(p => joints.push(acc += p));
      const posts = R.i === 0 ? Array.from({ length: L - 1 }, (_, k) => k + 1) : joints.slice();
      const spare = R.i === 0 ? [R.int(3, 5), R.int(2, 4)] : heavy ? [R.pick([5, 6]), R.int(2, 4)] : [R.int(2, 5), R.int(2, 5)];
      const planks = R.mix([...parts, ...spare]);
      let laid = [], busy = false, X = (340 - L * U) / 2;
      const sum = a => a.reduce((q, k) => q + planks[k], 0);
      function draw(van, broke) {
        let s = `<rect width="340" height="220" fill="#E9F3F8"/><path d="M0 170q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0v50H0z" fill="#BFDDB4"/><path d="M0 186q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#8DB87A" stroke-width="3"/>` +
          `<path d="M-4 112h${X + 4}v112H-4zM${X + L * U} 112h200v112H${X + L * U}z" fill="#C9A98A" stroke="${N}" stroke-width="4"/>` +
          posts.map(p => `<rect x="${X + p * U - 7}" y="122" width="14" height="100" fill="#A39A8C" stroke="${N}" stroke-width="3"/>`).join("") +
          Array.from({ length: L + 1 }, (_, k) => `<path d="M${X + k * U} 98v6" stroke="${N}" stroke-width="2" opacity=".5"/>`).join("") + `<text x="${X + L * U / 2}" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="${N}">${L} long${laid.length ? `, ${sum(laid)} laid` : ""}</text>`;
        let x = X; laid.forEach((k, j) => { const w = planks[k] * U, b = broke === j; s += b ? `<path d="M${x} 112l${w / 2} 26 ${w / 2} -26v10l-${w / 2} 26 -${w / 2} -26z" fill="#E0C49B" stroke="${N}" stroke-width="3"/>` : `<rect x="${x + 1}" y="110" width="${w - 2}" height="13" rx="3" fill="#E0C49B" stroke="${N}" stroke-width="3"/>`; x += w; });
        const [vx, vy, va] = van || [Math.max(26, X - 34), 110, 0], c = heavy ? "#D9776C" : "#A8CFE8", z = heavy ? 1.12 : .9;
        s += `<g transform="translate(${vx.toFixed(1)} ${vy.toFixed(1)}) rotate(${va || 0}) scale(${z})"><path d="M-26-10v-26q0-6 6-6h30l12 16 6 3v13z" fill="${c}" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>${BP.pkAt(12, -12, 26, { face: va ? "wow" : "smile" })}${heavy ? `<rect x="-22" y="-58" width="26" height="16" rx="3" fill="#A39A8C" stroke="${N}" stroke-width="3"/>` : ""}<circle cx="-14" cy="-7" r="7" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="14" cy="-7" r="7" fill="#fff" stroke="${N}" stroke-width="3"/></g>`;
        R.svg(340, 220, s, `role="img" aria-label="A gap ${L} long with posts at ${posts.join(", ")}"`);
      }
      const tray = document.createElement("div"); tray.className = "pl"; R.ctl.appendChild(tray);
      const paint = () => { tray.innerHTML = planks.map((p, k) => `<button type="button" data-k="${k}" style="width:${Math.max(40, p * 17)}px" ${laid.includes(k) ? "disabled" : ""} aria-label="Plank ${p} long">${p}</button>`).join(""); tray.querySelectorAll("button").forEach(b => b.addEventListener("click", () => add(+b.dataset.k))); draw(); };
      const add = k => { if (busy || R.over || laid.includes(k)) return; if (sum(laid) + planks[k] > L) { R.msg(`A ${planks[k]} is too long here. Only ${L - sum(laid)} left to cover.`); BP.sfx.no(); return; } laid.push(k); BP.sfx.pop(); paint(); };
      function drive() {
        if (busy || R.over) return;
        let pos = 0, bad = null;
        for (let j = 0; j < laid.length && !bad; j++) {
          const p = planks[laid[j]], a = pos; pos += p;
          if (heavy && p > 4) bad = [a + p / 2, `Crack! ${p} is too long for a heavy van. Use 4 or shorter.`, j];
          else if (pos < L && !posts.includes(pos)) bad = [pos - .4, "Splash! That joint has no post under it."];
        }
        if (!bad && pos < L) bad = [pos + .3, `Splash! The bridge is ${L - pos} short.`];
        busy = true; let x = Math.max(26, X - 34), y = 110, a = 0, fall = 0; const stopX = bad ? X + bad[0] * U : X + L * U + 32;
        R.loop(dt => {
          if (x < stopX) { x += dt * 120; draw([x, y, 0]); return; }
          if (!bad) { busy = false; R.win(heavy ? "Short planks and more posts carry heavy loads." : R.i === 1 ? "Every joint sat on a post. That's how real bridges work." : `${laid.map(k => planks[k]).join(" + ")} = ${L}.`); return false; }
          fall += dt; y = 110 + fall * 90; a = Math.min(35, fall * 60); draw([x, y, a], bad[2]);
          if (fall > .7) { busy = false; R.oops(bad[1]); R.later(() => draw(), 1200); return false; }
        });
      }
      const undo = R.button("Take back", () => { if (busy) return; laid.pop(); BP.sfx.tap(); paint(); }, "quiet");
      R.button("Drive!", drive, "butter");
      paint(); R.msg([`Cover the gap. It's ${L} long.`, "Fewer posts now. Every joint must sit on one.", "Heavy van! Planks longer than 4 will snap."][R.i]);
      const answer = () => { const used = []; parts.forEach(p => used.push(planks.findIndex((q, k) => q === p && !used.includes(k)))); return used; };
      R.helper(() => { laid = answer(); paint(); R.msg("These fit. Drive across!"); });
      R.sol = answer();
    }
  });
})();
