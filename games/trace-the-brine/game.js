/* Trace the Brine (Sprout, ages 4 to 6): slide a pickle down lines, zigzags, waves and loops, the shapes that letters are made of. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const f = v => v.toFixed(1);
  BP.run({
    key: "ttb", title: "Trace the Brine", per: 4, grace: 3,
    how: [["👆", "Put a finger on the pickle."], ["➡️", "Slide it along the path. The brine follows you."], ["🫙", "Fill the jar at the end."]],
    css: `.tr-head { cursor: grab; }`,
    round(R) {
      const road = [40, 33, 27][R.level - 1], r = R.i; let strokes, line, ask;
      if (r === 0) { // straight lines, always top to bottom and left to right, the way letters go
        const x = R.int(48, 96), y = R.int(44, 78), v = R.int(196, 215), e = R.int(238, 262), q = R.int(130, 176), h = R.int(112, 150), m = R.int(0, 4); ask = "Slide the pickle down the straight path."; line = "Straight lines make letters like L and T.";
        strokes = [[`M${x} 40L${x} ${v}L${e} ${v}`], [`M${x} ${y}L${e} ${y}L${e} 210`], [`M50 ${y}L${q} ${y}L${q} ${v}L262 ${v}`], [`M${x} 40L${x} ${h}L${q + 30} ${h}L${q + 30} 212`], [`M${x} 40L${x} 212`]][m]; if (m === 4 && R.level > 1) strokes = [`M${x} 40L${x} ${h}L${q + 40} ${h}L${q + 40} ${v}L262 ${v}`];
      }
      if (r === 1) { const n = R.level > 1 ? 5 : 3, h = R.int(64, 95), w = 215 / n; ask = "Zigzag! Go slowly at each corner."; line = "Slanted lines make letters like V and W."; let d = `M48 ${130 - h / 1}`; for (let k = 1; k <= n; k++) d += `L${f(48 + w * k)} ${k % 2 ? 130 + h : 130 - h}`; strokes = [d]; }
      if (r === 2) { const n = R.level > 1 ? 4 : R.pick([2, 3]), h = R.int(62, 88), w = 215 / n; ask = "Ride the waves, up and down."; line = "Curvy lines make letters like S and U."; let d = "M46 130"; for (let k = 0; k < n; k++) d += `C${f(46 + w * (k + .36))} ${130 + (k % 2 ? 1.3 : -1.3) * h} ${f(46 + w * (k + .64))} ${130 + (k % 2 ? 1.3 : -1.3) * h} ${f(46 + w * (k + 1))} 130`; strokes = [d + "L268 210"]; }
      if (r === 3) { const n = R.level > 1 ? 3 : 2, w = 200 / n, big = R.int(44, 56) * (n === 3 ? .72 : 1); ask = "Loop the loop! Up, over and round."; line = "Round lines make letters like O and e."; let d = "M40 196"; for (let k = 0; k < n; k++) { const x = 40 + w * (k + .5), y = 118; d += `C${f(x)} 196 ${f(x + big)} ${f(y + big)} ${f(x + big)} ${y}A${f(big)} ${f(big)} 0 0 0 ${f(x - big)} ${y}C${f(x - big)} ${f(y + big)} ${f(x)} 196 ${f(40 + w * (k + 1))} 196`; } strokes = [d + "L272 212"]; }
      const svg = R.svg(340, 300, `<rect width="340" height="300" fill="#E4EFDC"/><path d="M0 0H340V22q-28 14-57 0t-57 0-56 0-57 0-56 0T0 22z" fill="#C9DDBE"/><path d="M0 262q80-16 170-4t170-6v48H0z" fill="#C9DDBE"/>` +
        [[24, 250, 5], [36, 258, 4], [150, 270, 5], [206, 274, 4], [318, 40, 4]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#A9C79A"/>`).join("") +
        `<g id="t"></g><g id="j" transform="translate(246 206)"><path d="M6 14h62v50q0 14-14 14H20Q6 78 6 64z" fill="#F4FAFC"/><path id="b" d="M8 74h58v0H8z" fill="#8DB87A"/><path d="M6 14h62v50q0 14-14 14H20Q6 78 6 64z" fill="none" stroke="${N}" stroke-width="4"/><rect x="0" y="6" width="74" height="12" rx="5" fill="#F2B8A0" stroke="${N}" stroke-width="3.500"/></g>`);
      // the jar stands where the path ends
      const pts = BP.points(strokes[strokes.length - 1], 2), z = pts[pts.length - 1], jx = Math.min(258, Math.max(6, z[0] - 37)), jy = Math.min(214, z[1] - 6);
      svg.querySelector("#j").setAttribute("transform", `translate(${jx} ${jy})`);
      R.msg(ask);
      const t = BP.trace(R, {
        g: svg.querySelector("#t"), strokes, x: 0, y: 0, s: 1, road,
        off: () => R.oops("Slide back to the pickle."),
        done: () => { svg.querySelector("#b").setAttribute("d", "M8 34h58v30q0 12-12 12H20Q8 76 8 64z"); svg.querySelector("#j").insertAdjacentHTML("beforeend", BP.pkAt(37, 74, 46)); R.later(() => R.win(line), 300); }
      });
      R.helper(() => { t.show(); R.msg("Watch the pickle go."); });
      R.finger = () => t.finger();
    }
  });
})();
