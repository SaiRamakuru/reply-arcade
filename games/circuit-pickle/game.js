/* Circuit Pickle (Dill, ages 10 to 12): turn the wires into one closed loop so the current can get back to the battery. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, D = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up, right, down, left
  function makeLoop(R, G, min, max) {
    for (let tries = 0; tries < 900; tries++) {
      const F = new Set([R.int(0, G - 2) + "," + R.int(0, G - 2)]), size = R.int(2, (G - 1) * (G - 1) - 1);
      for (let k = 0; k < size * 3 && F.size < size; k++) { const [r, c] = R.pick([...F]).split(",").map(Number), d = D[R.int(0, 3)], a = r + d[0], b = c + d[1]; if (a >= 0 && b >= 0 && a < G - 1 && b < G - 1) F.add(a + "," + b); }
      const E = new Map(), flip = (a, b, d) => { const k = a + "|" + b; E.has(k) ? E.delete(k) : E.set(k, d); };
      F.forEach(f => { const [r, c] = f.split(",").map(Number), n = (y, x) => y * G + x; flip(n(r, c), n(r, c + 1), 1); flip(n(r + 1, c), n(r + 1, c + 1), 1); flip(n(r, c), n(r + 1, c), 2); flip(n(r, c + 1), n(r + 1, c + 1), 2); });
      const con = {}; E.forEach((d, k) => { const [a, b] = k.split("|").map(Number); (con[a] = con[a] || []).push(d); (con[b] = con[b] || []).push((d + 2) % 4); });
      const ks = Object.keys(con).map(Number); if (ks.length < min || ks.length > max || ks.some(k => con[k].length !== 2)) continue;
      let at = ks[0], from = -1, len = 0; do { const d = con[at].find(x => x !== from); from = (d + 2) % 4; at += D[d][0] * G + D[d][1]; len++; } while (at !== ks[0] && len < 99);
      if (len !== ks.length) continue;
      const straight = ks.filter(k => (con[k][0] + 2) % 4 === con[k][1]); if (straight.length < 5) continue;
      return { con, straight: R.mix(straight) };
    }
  }
  BP.run({
    key: "cpk", title: "Circuit Pickle", per: 3, grace: 2,
    how: [["👆", "Tap a tile to turn it."], ["🔁", "Join the wires into one loop, out of the battery and back again."], ["💡", "Every bulb has to be on the loop to light up."]],
    css: `.tl { cursor: pointer; } .tl .w { transition: transform .15s; transform-box: view-box; }`,
    round(R) {
      const G = R.i || R.level > 1 ? 5 : 4, S = 340 / G; let L; for (let less = 0; !(L = makeLoop(R, G, (G === 4 ? 8 : 10 + R.level * 2) - less, G === 4 ? 12 : 20)); less += 2);
      const kind = {}, st = L.straight; kind[st[0]] = "bat"; kind[st[1]] = "bulb"; if (R.i > 0) kind[st[2]] = "bulb"; if (R.i === 1) kind[st[3]] = "sw"; if (R.i === 2) kind[st[3]] = "gap";
      const tiles = Array.from({ length: G * G }, (_, k) => { const c = L.con[k]; if (c) { const s = (c[0] + 2) % 4 === c[1]; return { on: 1, s, need: s ? c[0] % 2 : [0, 1, 2, 3].find(r => { const q = [r, (r + 1) % 4]; return c.includes(q[0]) && c.includes(q[1]); }), rot: 0 }; } return { s: R.rnd() < .4, rot: 0 }; });
      const conn = t => t.s ? [t.rot % 2, t.rot % 2 + 2] : [t.rot % 4, (t.rot + 1) % 4]; // straight: up-down at 0. corner: up-right at 0
      let sw = false, mat = null; const bat = st[0];
      function trace() {
        let at = bat, d = conn(tiles[bat])[0], seen = [bat];
        for (let k = 0; k < G * G + 1; k++) {
          const r = Math.floor(at / G) + D[d][0], c = at % G + D[d][1]; if (r < 0 || c < 0 || r >= G || c >= G) return { seen, ok: false };
          at = r * G + c; const back = (d + 2) % 4, cc = conn(tiles[at]); if (!cc.includes(back)) return { seen, ok: false };
          if (at === bat) return { seen, ok: true }; seen.push(at); d = cc.find(x => x !== back);
        }
        return { seen, ok: false };
      }
      const solvedNow = () => { const t = trace(); return t.ok && st.slice(1, 4).every(k => !kind[k] || t.seen.includes(k)); };
      do tiles.forEach(t => { t.rot = R.int(0, 3); }); while (solvedNow());
      const svg = R.svg(340, 340, `<rect width="340" height="340" fill="#F4F9FC"/><g id="t"></g>`), g = svg.querySelector("#t");
      const COND = { coin: ["copper coin", 1, "#D99B80"], pickle: ["pickle", 1, "#A9C79A"], eraser: ["rubber eraser", 0, "#E3A79A"], stick: ["wooden stick", 0, "#C9A98A"] };
      function paint() {
        const t = trace(), loop = t.ok, bulbsOn = loop && solvedNow() && (R.i !== 1 || sw) && (R.i !== 2 || (mat && COND[mat][1]));
        g.innerHTML = tiles.map((q, k) => {
          const x = (k % G) * S, y = Math.floor(k / G) * S, m = S / 2, live = loop && t.seen.includes(k), col = bulbsOn && live ? "#E7B93C" : live ? "#7FA372" : "#8FA1B0", K = kind[k];
          const wire = q.s ? `M${m} 0V${S}` : `M${m} 0Q${m} ${m} ${S} ${m}`;
          let part = "";
          if (K === "bat") part = `<rect x="${m - 15}" y="${m - 24}" width="30" height="48" rx="6" fill="#F6DE8D" stroke="${N}" stroke-width="3.5"/><path d="M${m - 5} ${m - 13}h10M${m} ${m - 18}v10M${m - 5} ${m + 14}h10" stroke="${N}" stroke-width="3"/>`;
          if (K === "bulb") part = (bulbsOn ? `<circle cx="${m}" cy="${m}" r="27" fill="#FFF3B8"/>` : "") + `<circle cx="${m}" cy="${m}" r="17" fill="${bulbsOn ? "#F6DE8D" : "#fff"}" stroke="${N}" stroke-width="3.5"/><path d="M${m - 7} ${m + 4}l4-9 3 7 3-7 4 9" fill="none" stroke="${N}" stroke-width="2.6"/>`;
          if (K === "sw") part = `<rect x="${m - 13}" y="${m - 21}" width="26" height="42" rx="8" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="${m}" cy="${m - 13}" r="4" fill="${N}"/><circle cx="${m}" cy="${m + 13}" r="4" fill="${N}"/><path d="M${m} ${m + 13}L${sw ? m : m + 15} ${m - 13}" stroke="#D9776C" stroke-width="5" stroke-linecap="round"/>`;
          if (K === "gap") part = mat ? `<rect x="${m - 12}" y="${m - 20}" width="24" height="40" rx="11" fill="${COND[mat][2]}" stroke="${N}" stroke-width="3.5"/>` : `<rect x="${m - 13}" y="${m - 17}" width="26" height="34" fill="#F4F9FC"/><path d="M${m - 9} ${m - 15}h18M${m - 9} ${m + 15}h18" stroke="${N}" stroke-width="3" stroke-dasharray="4 3"/>`;
          return `<g class="tl" data-k="${k}" tabindex="0" role="button" aria-label="${{ bat: "battery", bulb: "bulb", sw: "switch", gap: "gap" }[K] || (q.s ? "straight wire" : "corner wire")}, turned ${q.rot}" transform="translate(${x} ${y})"><rect x="2" y="2" width="${S - 4}" height="${S - 4}" rx="10" fill="#fff" stroke="#DCEBF5" stroke-width="2"/><g transform="rotate(${(q.rot % 4) * 90} ${m} ${m})"><path d="${wire}" fill="none" stroke="${N}" stroke-width="11"/><path d="${wire}" fill="none" stroke="${col}" stroke-width="6"/>${part}</g></g>`;
        }).join("");
        g.querySelectorAll(".tl").forEach(el => { const f = () => { if (R.over) return; tiles[+el.dataset.k].rot = (tiles[+el.dataset.k].rot + 1) % 4; BP.sfx.tap(); paint(); check(); const again = g.querySelector(`[data-k="${el.dataset.k}"]`); if (document.activeElement === document.body && el._kb) again.focus(); }; el.addEventListener("click", f); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el._kb = 1; f(); } }); });
        return bulbsOn;
      }
      let told = false;
      function check() {
        if (R.over || !solvedNow()) return;
        if (R.i === 1 && !sw) { if (!told) { told = true; R.msg("The loop is joined, but the switch is open. Close it!"); } return; }
        if (R.i === 2 && !mat) { if (!told) { told = true; R.msg("Joined! Now, what could carry the current across the gap?"); } return; }
        if (R.i === 2 && !COND[mat][1]) { R.oops(`A ${COND[mat][0]} blocks the current. It's an insulator.`); return; }
        R.win(["Current only flows in a closed loop.", "An open switch breaks the loop. Closing it joins it again.", mat === "pickle" ? "Yes, a pickle! Salty water carries current. Small batteries only, never wall plugs." : "Metals like copper are great conductors. A salty pickle works too!"][R.i]);
      }
      if (R.i === 1) { const b = R.button("Switch is open", () => { sw = !sw; b.textContent = sw ? "Switch is closed" : "Switch is open"; b.setAttribute("aria-pressed", String(sw)); BP.sfx.tap(); paint(); check(); }, "coral"); }
      if (R.i === 2) R.choices(R.mix(Object.keys(COND)).map(v => ({ v, html: COND[v][0] })), (v, b) => { mat = v; R.ctl.querySelectorAll(".opt").forEach(x => x.setAttribute("aria-pressed", String(x === b))); BP.sfx.tap(); paint(); check(); }, "words two");
      paint(); R.msg(["Turn the tiles to make one closed loop.", "Two bulbs, one loop, and a switch.", "There's a gap in this one. Join the loop, then fill the gap."][R.i]);
      const solve = () => { tiles.forEach(q => { if (q.on) q.rot = q.need; }); };
      R.helper(() => { solve(); paint(); R.msg("There's the loop."); check(); });
      R.sol = { tiles, need: k => tiles[k].on ? (tiles[k].s ? (tiles[k].need - tiles[k].rot % 2 + 2) % 2 : (tiles[k].need - tiles[k].rot + 4) % 4) : 0 };
      R.later(() => { if (!R.over) R.offer(); }, 90000);
    }
  });
})();
