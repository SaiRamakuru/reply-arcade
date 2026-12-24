/* Laser Jar (Dill, ages 10 to 12): turn mirrors so the beam bounces into the jar. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, G = 6, S = 340 / G, D = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const turn = (d, m) => m ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d]; // m 0 is "/", m 1 is "\"
  function beam(sc) {
    let r = sc.src[0], c = -1, d = 1; const pts = [[r, c]], seen = new Set();
    for (let k = 0; k < 200; k++) {
      r += D[d][0]; c += D[d][1]; pts.push([r, c]); if (r < 0 || c < 0 || r >= G || c >= G) return { pts, seen, hit: false };
      const id = r * G + c; seen.add(id); if (id === sc.goal) return { pts, seen, hit: true }; if (sc.wall.has(id)) return { pts, seen, hit: false };
      if (sc.mir[id] !== undefined) d = turn(d, sc.mir[id]);
    }
    return { pts, seen, hit: false };
  }
  function make(R) {
    let want = [2, 4, 5][R.i] + (R.level > 1 && R.i < 2 ? 1 : 0) + (R.level > 2 && R.i === 0 ? 1 : 0);
    for (let t = 1; ; t++) {
      if (t % 4000 === 0 && want > 2) want--; // no such maze on this board: one mirror fewer
      const sc = { src: [R.int(0, G - 1)], mir: {}, wall: new Set(), gems: [] }; let r = sc.src[0], c = -1, d = 1, turns = 0, bad = false; const used = new Set(), free = [];
      while (!bad) {
        const n = R.int(1, 4), last = turns === want;
        for (let k = 0; k < n && !bad; k++) { r += D[d][0]; c += D[d][1]; const id = r * G + c; if (r < 0 || c < 0 || r >= G || c >= G || sc.mir[id] !== undefined) { bad = true; break; } if (k === n - 1 && used.has(id)) { bad = true; break; } if (k < n - 1 && !used.has(id)) free.push(id); used.add(id); }
        if (bad) break; const id = r * G + c;
        if (last) { sc.goal = id; break; }
        const m = R.int(0, 1); sc.mir[id] = m; d = turn(d, m); turns++;
      }
      if (bad || sc.goal === undefined) continue;
      const clear = free.filter(k => sc.mir[k] === undefined && k !== sc.goal);
      if (R.i === 2) { if (clear.length < 2) continue; sc.gems = R.mix(clear).slice(0, 2); }
      sc.ans = { ...sc.mir }; if (!beam(sc).hit) continue;
      const empty = R.mix(Array.from({ length: G * G }, (_, k) => k).filter(k => !used.has(k)));
      empty.slice(0, [1, 2, 3][R.i]).forEach(k => { sc.mir[k] = R.int(0, 1); sc.ans[k] = sc.mir[k]; }); empty.slice(3, [5, 7, 8][R.i]).forEach(k => sc.wall.add(k));
      const ks = Object.keys(sc.mir); for (let z = 0; z < 30; z++) { ks.forEach(k => { sc.mir[k] = R.int(0, 1); }); const b = beam(sc); if (!b.hit) return sc; }
    }
  }
  BP.run({
    key: "ljr", title: "Laser Jar", per: 3, grace: 2,
    how: [["👆", "Tap a mirror to flip its slant."], ["🔦", "The beam bounces off at the same angle it came in."], ["🫙", "Light up the jar. In round 3, wake the sleepy pickles on the way."]],
    css: `.mr { cursor: pointer; }`,
    round(R) {
      const sc = make(R), cx = c => (c + .5) * S; let flips = 0; const best = Object.keys(sc.ans).filter(k => sc.ans[k] !== sc.mir[k]).length;
      function paint() {
        const b = beam(sc), all = b.hit && sc.gems.every(k => b.seen.has(k));
        let h = `<rect width="340" height="340" fill="#3E5C76"/>`;
        for (let k = 0; k < G * G; k++) h += `<rect x="${(k % G) * S + 2}" y="${Math.floor(k / G) * S + 2}" width="${S - 4}" height="${S - 4}" rx="9" fill="#4C6C88"/>`;
        sc.wall.forEach(k => { h += `<rect x="${(k % G) * S + 7}" y="${Math.floor(k / G) * S + 7}" width="${S - 14}" height="${S - 14}" rx="10" fill="#A7B1B8" stroke="#22384B" stroke-width="3"/>`; });
        const line = b.pts.map(p => `${Math.max(0, Math.min(340, cx(p[1]))).toFixed(1)},${Math.max(0, Math.min(340, cx(p[0]))).toFixed(1)}`).join(" ");
        h += `<polyline points="${line}" fill="none" stroke="#F2B8A0" stroke-width="10" stroke-linejoin="round" opacity=".45"/><polyline points="${line}" fill="none" stroke="#FFF3B8" stroke-width="4" stroke-linejoin="round"/><path d="M0 ${cx(sc.src[0]) - 13}h12l9 13-9 13H0z" fill="#D9776C" stroke="#fff" stroke-width="3"/>`;
        sc.gems.forEach(k => { h += BP.pkAt(cx(k % G), cx(Math.floor(k / G)) + 21, 42, { face: b.seen.has(k) ? "smile" : "sleep" }); });
        const gx = (sc.goal % G) * S, gy = Math.floor(sc.goal / G) * S; h += `<g transform="translate(${gx} ${gy}) scale(${S / 64})"><rect x="16" y="6" width="32" height="10" rx="3" fill="#F2B8A0" stroke="#fff" stroke-width="3"/><path d="M14 16h36v34a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="${b.hit ? "#F6DE8D" : "#DCEBF5"}" stroke="#fff" stroke-width="3"/><rect x="25" y="26" width="14" height="26" rx="7" fill="#A9C79A" stroke="${N}" stroke-width="2.5"/></g>`;
        Object.keys(sc.mir).forEach(k => { const x = cx(k % G), y = cx(Math.floor(k / G)), q = 17, s = sc.mir[k] ? 1 : -1; h += `<g class="mr" data-k="${k}" tabindex="0" role="button" aria-label="Mirror in row ${Math.floor(k / G) + 1}, column ${k % G + 1}"><rect x="${x - S / 2 + 1}" y="${y - S / 2 + 1}" width="${S - 2}" height="${S - 2}" rx="9" fill="#fff" opacity=".16"/><path d="M${x - q} ${y - q * s}L${x + q} ${y + q * s}" stroke="#22384B" stroke-width="13" stroke-linecap="round"/><path d="M${x - q} ${y - q * s}L${x + q} ${y + q * s}" stroke="#DCEBF5" stroke-width="7" stroke-linecap="round"/></g>`; });
        R.svg(340, 340, h);
        R.stage.querySelectorAll(".mr").forEach(el => { const f = () => { if (R.over) return; const k = el.dataset.k; sc.mir[k] = 1 - sc.mir[k]; flips++; BP.sfx.tap(); paint(); const e2 = R.stage.querySelector(`[data-k="${k}"]`); if (el._kb && e2) { e2._kb = 1; e2.focus(); } }; el.addEventListener("click", f); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el._kb = 1; f(); } }); });
        if (all) R.win(["Light bounces off a mirror at the angle it came in.", "Submarines use mirrors like this in a periscope.", "You steered light round corners. Fiber cables do that too."][R.i]);
        else if (b.hit && sc.gems.length) R.msg("The jar is lit! Now wake every sleepy pickle on the way.", true);
        if (flips === 14) R.offer();
      }
      R.msg(["Flip the mirrors to send the beam into the jar.", "More mirrors now. Some are only there to trick you.", "Wake both sleepy pickles and light the jar."][R.i]);
      R.helper(() => { Object.assign(sc.mir, sc.ans); paint(); });
      R.sol = () => Object.keys(sc.ans).find(k => sc.ans[k] !== sc.mir[k]); R.best = best;
      paint();
    }
  });
})();
