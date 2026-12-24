/* Pickle Ripple Tank (Dill, ages 10 to 12): two droppers make ripples. Find the wave size that cancels out at the sleeping pickle.
   First built as a preview on Dec 7; moved onto the play kit on Dec 24. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, W = 240, LO = 16, HI = 60, S1 = { x: 90, y: 40 }, S2 = { x: 150, y: 40 };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), gap = p => Math.abs(dist(p, S1) - dist(p, S2)), rock = (p, L) => Math.abs(Math.cos(Math.PI * gap(p) / L));
  const calm = p => { const o = []; for (let m = 0; m < 20; m++) { const L = gap(p) / (m + .5); if (L >= 18 && L <= 58) o.push(L); } return o; };
  BP.run({
    key: "ripple-tank", title: "Pickle Ripple Tank", per: 3, grace: 9,
    how: [["🌊", "Two droppers make rings that cross each other."], ["🎚️", "Slide to stretch or squeeze the waves."], ["😴", "Find the size where the waves cancel out and the pickle sleeps."]],
    css: `.rk { height: 14px; border-radius: 8px; background: #fff; overflow: hidden; margin: 0 0 8px; } .rk i { display: block; height: 100%; border-radius: 8px; } .stage canvas { max-height: 46vh; object-fit: contain; }`,
    round(R) {
      let P, L; for (;;) { P = { x: R.int(30, 210), y: R.int(120, 215) }; if (gap(P) < 12 || !calm(P).length) continue; L = R.int(LO * 2, HI * 2) / 2; if (rock(P, L) > .75) break; }
      R.id = P.x + "," + P.y;
      const cv = document.createElement("canvas"); cv.width = cv.height = W * 2; cv.setAttribute("aria-label", "A pond with two droppers making ripples"); R.stage.appendChild(cv);
      const c = cv.getContext("2d"), off = document.createElement("canvas"); off.width = off.height = 120; const oc = off.getContext("2d"), img = oc && oc.createImageData(120, 120); if (c) c.scale(2, 2);
      R.ctl.innerHTML = `<div class="rk" aria-hidden="true"><i></i></div><label class="sld"><span>Wave size</span><input type="range" min="${LO}" max="${HI}" step="0.5" value="${L}"></label>`;
      const bar = R.ctl.querySelector("i"), inp = R.ctl.querySelector("input"); inp.addEventListener("input", () => { L = +inp.value; });
      let t = 0, still = 0;
      const ht = (x, y) => { const a = Math.hypot(x - S1.x, y - S1.y), b = Math.hypot(x - S2.x, y - S2.y); return Math.sin(2 * Math.PI * (a / L - t * .8)) / (1 + a / 40) + Math.sin(2 * Math.PI * (b / L - t * .8)) / (1 + b / 40); };
      const pk = (x, y, tilt, zz) => { c.save(); c.translate(x, y); c.rotate(tilt); c.fillStyle = "#A9C79A"; c.strokeStyle = N; c.lineWidth = 2; c.beginPath(); c.arc(0, -5, 7, Math.PI, 0); c.lineTo(7, 6); c.arc(0, 6, 7, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 1.6; [-3, 3].forEach(q => { c.beginPath(); if (zz) c.arc(q, -5, 1.9, .1, Math.PI - .1); else c.arc(q, -5, 1, 0, 7); c.stroke(); }); c.restore(); if (zz) { c.fillStyle = N; c.font = "bold 13px sans-serif"; c.fillText("z", x + 10, y - 12); } };
      R.loop(dt => {
        t += dt; const m = rock(P, L); bar.style.width = Math.max(4, m * 100) + "%"; bar.style.background = m > .3 ? "#F2B8A0" : "#7FA372";
        if (c) {
          const d = img.data; for (let y = 0; y < 120; y++) for (let x = 0; x < 120; x++) { const v = Math.max(-1, Math.min(1, ht(x * 2 + 1, y * 2 + 1))), i = (y * 120 + x) * 4, u = v < 0 ? 1 + v : v, a = v < 0 ? [120, 158, 190] : [205, 226, 240], b = v < 0 ? [205, 226, 240] : [255, 255, 255]; for (let k = 0; k < 3; k++) d[i + k] = a[k] + (b[k] - a[k]) * u; d[i + 3] = 255; }
          oc.putImageData(img, 0, 0); c.drawImage(off, 0, 0, W, W); c.fillStyle = "#F6DE8D"; c.strokeStyle = N; c.lineWidth = 2.5; [S1, S2].forEach(s => { c.beginPath(); c.arc(s.x, s.y, 7, 0, 7); c.fill(); c.stroke(); });
          [[46, 96], [198, 104]].forEach(p => pk(p[0], p[1] - ht(p[0], p[1]) * 5, 0, false)); pk(P.x, P.y - ht(P.x, P.y) * 3 * m, m * .3 * Math.sin(t * 5), true);
        }
        still = m < .18 ? still + dt : 0;
        if (still > 1.3) { R.win(["Where a high meets a low, the waves cancel out.", "Noise-cancelling headphones use the same trick.", "Same drops, new size, new calm spots. That's a wave pattern."][R.i]); }
      });
      R.msg(["Slide until the sleeping pickle stops rocking.", "It moved! Find a new wave size.", "Last one. Watch the bar shrink."][R.i]);
      R.later(() => { if (!R.over) R.offer(); }, 40000);
      R.helper(() => { L = calm(P)[0]; inp.value = L; R.msg("This size makes the waves cancel at the pickle."); });
      R.sol = { L: () => calm(P)[0], inp };
    }
  });
})();
