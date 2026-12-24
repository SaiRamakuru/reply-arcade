/* Gherkin Grand Ramp (Gherkin, ages 7 to 9): set the ramp, pick the ground, and roll the cart onto the flag. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const G = { ice: ["ice", 1.6, "#D6E9F4"], wood: ["wood", 1, "#D9B98C"], grass: ["grass", .6, "#A9C79A"] };
  const X0 = 92, U = 23; // ramp ends at X0, one track unit is 23 px, 10 units long
  BP.run({
    key: "ggr", title: "Gherkin Grand Ramp", per: 4, grace: 4,
    how: [["⛰️", "Slide to make the ramp taller or shorter."], ["🧊", "Slippery ground lets the cart roll farther."], ["🚩", "Stop on the flag. The marks show your last tries."]],
    round(R) {
      let h = 5, g = "wood", maxH = 10, target, picks = null, marks = [], busy = false, cart = null;
      let minH = 1, why = "", far = false; const half = (a, b) => R.int(Math.ceil(a * 2), Math.floor(b * 2)) / 2, rd = x => Math.round(x * 10) / 10;
      if (R.i === 0) { do target = R.level === 1 ? R.int(3, 9) : half(2, 10); while (target === h); }
      if (R.i === 1) { g = R.level === 1 || R.rnd() < .5 ? "grass" : "ice"; h = 5; let x; do x = g === "ice" ? half(1, 6) : half(3, 10); while (Math.abs(x - h) < 1); target = rd(x * G[g][1]); }
      if (R.i === 2) { picks = R.mix(["ice", "wood", "grass"]); far = R.level === 1 || R.rnd() < .5; // either a low ramp that has to go far, or a high one that mustn't
        if (far) { maxH = R.int(3, 6); minH = 1; h = 2; g = R.pick(["grass", "wood"]); target = rd(half(maxH * .7 + .5, maxH) * 1.6); if (target < maxH + .8) target = rd(maxH * 1.6); }
        else { minH = R.int(5, 8); h = minH + 1; g = R.pick(["ice", "wood"]); target = rd(half(minH, Math.min(10, minH * 1.4)) * .6); if (target > minH - .8) target = rd(minH * .6); } }
      const guess = R.i === 3; let other = null;
      if (guess) { target = R.int(4, 6); h = target; other = R.pick(R.level === 1 ? ["melon", "ice", "grass"] : ["melon", "ice", "grass", "up", "down"]); }
      R.id = [target, g, minH, maxH, other, h].join();
      const dist = () => h * G[g][1];
      const rampTop = () => 176 - h * 11;
      function draw(cx, cy, ang) {
        const y = rampTop();
        let s = `<rect width="340" height="230" fill="#E9F3F8"/><path d="M0 176h340v54H0z" fill="${G[g][2]}" stroke="${N}" stroke-width="4"/>` +
          (g === "grass" ? Array.from({ length: 16 }, (_, k) => `<path d="M${100 + k * 15} 176l3-9 3 9" fill="none" stroke="#7FA372" stroke-width="2.5"/>`).join("") : g === "ice" ? `<path d="M120 212h40M210 218h50M170 210h30" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` : `<path d="M100 212h70M200 210h90M130 220h60" stroke="#B9966A" stroke-width="3" stroke-linecap="round"/>`) +
          Array.from({ length: 11 }, (_, k) => `<path d="M${X0 + k * U} 176v8" stroke="${N}" stroke-width="2.5"/><text x="${X0 + k * U}" y="200" text-anchor="middle" font-size="12" font-weight="700" fill="${N}">${k}</text>`).join("") +
          `<path d="M10 176V${y}L${X0} 176z" fill="#F2B8A0" stroke="${N}" stroke-width="4" stroke-linejoin="round"/>` +
          marks.map(m => `<circle cx="${X0 + m * U}" cy="176" r="5" fill="#fff" stroke="${N}" stroke-width="2.5"/>`).join("") +
          `<g><path d="M${X0 + target * U} 174v-58" stroke="${N}" stroke-width="4"/><path d="M${X0 + target * U} 116l28 11-28 11z" fill="#F6DE8D" stroke="${N}" stroke-width="3"/><rect x="${X0 + target * U - 10}" y="172" width="20" height="8" rx="4" fill="#F6DE8D" stroke="${N}" stroke-width="2.5"/></g>`;
        const a = Math.atan2(176 - y, X0 - 10) * 180 / Math.PI, x = cx === undefined ? 24 : cx, yy = cy === undefined ? y + (176 - y) * (14 / (X0 - 10)) : cy, an = ang === undefined ? a : ang;
        s += `<g transform="translate(${x.toFixed(1)} ${yy.toFixed(1)}) rotate(${an.toFixed(1)})">${guess && marks.big && other === "melon" ? `<path d="M-13-42q14-16 28 0-2 16-14 16t-14-16z" fill="#8DB87A" stroke="${N}" stroke-width="3"/>` : BP.pkAt(0, -12, 36, { face: busy ? "wow" : "smile" })}<path d="M-20-20h40l-5 13h-30z" fill="#A8CFE8" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><circle cx="-11" cy="-5" r="6" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="11" cy="-5" r="6" fill="#fff" stroke="${N}" stroke-width="3"/></g>`;
        R.svg(340, 230, s);
      }
      function roll(end) {
        busy = true; const D = dist(), y0 = rampTop(), L = 1; let t = 0;
        const stop = R.loop(dt => {
          t += dt;
          if (t < L) { const p = (t / L) * (t / L), x = 24 + (X0 - 24) * p; draw(x, y0 + (176 - y0) * ((x - 10) / (X0 - 10))); return; }
          const T = 0.5 + D * 0.13, q = Math.min(1, (t - L) / T), x = X0 + D * U * (1 - (1 - q) * (1 - q));
          draw(x, 176, 0);
          if (q >= 1) { busy = false; end(D); return false; }
        });
        return stop;
      }
      draw();
      if (guess) {
        const flag = target, D0 = target; marks.big = true; if (other === "ice" || other === "grass") g = other; if (other === "up") h += 2; if (other === "down") h -= 2; draw();
        const want = { melon: "same", ice: "far", up: "far", grass: "near", down: "near" }[other];
        const Y = { melon: "Heavy or light, they stop at the same spot. The melon gets more push, but more rubbing too.", ice: "Ice is slippery, so there's less rubbing to slow the cart.", grass: "Grass rubs the wheels, so the cart stops sooner.", up: "A taller ramp gives more speed, so it rolls farther.", down: "A lower ramp gives less speed, so it stops sooner." }[other];
        R.msg("The pickle stopped on the flag. " + { melon: "How far will a heavy melon roll?", ice: "Now the ground is ice. How far this time?", grass: "Now the ground is grass. How far this time?", up: "Now the ramp is taller. How far this time?", down: "Now the ramp is lower. How far this time?" }[other]);
        R.choices([{ v: "far", html: "Farther" }, { v: "same", html: "Just as far" }, { v: "near", html: "Not as far" }], v => {
          if (busy) return; R.ctl.querySelectorAll(".opt").forEach(b => { b.disabled = true; });
          roll(() => R.win(Y, { star: v === want, head: "Good guess!" }));
        }, "words");
        R.sol = "guess:" + { same: "Just as far", far: "Farther", near: "Not as far" }[want]; return;
      }
      R.msg(picks ? far ? `This ramp can only go up to ${maxH}. Pick the ground too!` : `This ramp can't go lower than ${minH}. Pick the ground too!` : `Roll the cart so it stops on the flag.`);
      if (picks) {
        R.ctl.innerHTML = `<div class="acts" style="margin-bottom:10px">${picks.map(p => `<button type="button" class="act quiet" data-g="${p}" aria-pressed="${p === g}">${G[p][0]}</button>`).join("")}</div>`;
        R.ctl.querySelectorAll("[data-g]").forEach(b => b.addEventListener("click", () => { if (busy || R.over) return; g = b.dataset.g; marks = []; R.ctl.querySelectorAll("[data-g]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); BP.sfx.tap(); draw(); }));
      }
      const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span>Ramp</span><input type="range" min="${minH}" max="${maxH}" step="0.5" value="${h}"><b>${h}</b>`; R.ctl.appendChild(l);
      const inp = l.querySelector("input"); inp.addEventListener("input", () => { if (busy) return; h = +inp.value; l.querySelector("b").textContent = h; draw(); });
      const d2 = document.createElement("div"); d2.className = "acts"; d2.innerHTML = `<button type="button" class="act butter">Roll!</button>`; R.ctl.appendChild(d2);
      d2.firstChild.addEventListener("click", () => {
        if (busy || R.over) return; R.msg("Go, go, go!", true);
        roll(D => {
          marks.push(D); draw(X0 + D * U, 176, 0);
          if (Math.abs(D - target) <= 0.45) R.win(R.i === 0 ? `Ramp ${h} rolled it ${D.toFixed(1).replace(".0", "")}. Taller ramp, more speed.` : g === "grass" ? "Grass rubs the wheels and slows them. That's friction." : g === "ice" ? "Ice has less friction, so a small ramp still goes far." : "Wood is smooth, but not as slippery as ice.");
          else R.oops(D > target ? picks && h === minH ? "Too far, and the ramp is as low as it goes. Try other ground." : "Too far! How could it go slower?" : picks && h === maxH ? "Too short, and the ramp is as high as it goes. Try other ground." : "Too short! Give it more speed.");
          if (!R.over) R.later(() => { if (!busy) draw(); }, 1300);
        });
      });
      const best = () => { for (const k of picks || [g]) for (let x = minH; x <= maxH; x += .5) if (Math.abs(x * G[k][1] - target) <= .3) return [k, x]; };
      R.helper(() => { [g, h] = best(); inp.value = h; l.querySelector("b").textContent = h; R.ctl.querySelectorAll("[data-g]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.g === g))); draw(); R.msg("Try this one. Roll!"); });
      R.sol = best();
    }
  });
})();
