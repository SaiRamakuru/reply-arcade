/* Pickle Sort (Sprout, ages 4 to 6): sort a mixed pile into stacks. The stacks are a picture chart, so the tallest has the most. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const COL = { green: ["#8DB87A", "#5F8557"], yellow: ["#F9E39B", "#C9A23F"], purple: ["#BBA8D6", "#7D6A9E"] };
  const F = { c: ["green", "yellow", "purple"], s: ["big", "small"], p: ["stripes", "dots", "plain"] };
  const WHY = { green: "This one is green.", yellow: "This one is yellow.", purple: "This one is purple.", big: "This one is big.", small: "This one is small.", stripes: "This one has stripes.", dots: "This one has dots.", plain: "This one is plain." };
  const ASK = { c: "Sort the pickles by color.", s: "Put big ones in one stack and small ones in the other.", p: "Stripes, dots or plain? Sort them into stacks." };
  // a pickle lying down, middle at x,y
  function lie(x, y, o, face) {
    const [c, d] = o.c ? COL[o.c] : ["#FBF7EE", "#6E879C"], small = o.s === "small", w = small ? 36 : 60, h = small ? 18 : 27, q = w / 2;
    const mark = o.p === "stripes" ? [-.36, -.26, .26, .36].map(k => `<path d="M${k * w} ${-h * .3}v${h * .6}" stroke="${d}" stroke-width="${small ? 2.4 : 3.6}" stroke-linecap="round"/>`).join("") : o.p === "dots" ? [[-.36, -.1], [-.26, .2], [.27, -.18], [.37, .12]].map(k => `<circle cx="${k[0] * w}" cy="${k[1] * h}" r="${small ? 1.9 : 3}" fill="${d}"/>`).join("") : "";
    const e = small ? 3.6 : 5.5, f = face === false ? "" : `<circle cx="${-e}" cy="-2" r="${small ? 1.5 : 2.2}" fill="${N}"/><circle cx="${e}" cy="-2" r="${small ? 1.5 : 2.2}" fill="${N}"/><path d="M${-e * .7} ${h * .13}q${e * .7} ${e * .7} ${e * 1.4} 0" fill="none" stroke="${N}" stroke-width="2" stroke-linecap="round"/>`;
    return `<g transform="translate(${x} ${y})"><rect x="${-q}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${c}" stroke="${N}" stroke-width="3"/>${mark}${f}</g>`;
  }
  BP.run({
    key: "msr", title: "Pickle Sort", per: 4, grace: 2,
    how: [["👀", "Look at a pickle. Which stack is it like?"], ["👆", "Drag it there, or tap it and then tap the stack."], ["📊", "Look at the stacks. Which has the most?"]],
    css: `.it { cursor: grab; } .col .hi { opacity: .45; } svg:has(.held) .col .hi, svg.ask .col .hi { opacity: 1; } svg.ask .col { cursor: pointer; }`,
    round(R) {
      const hard = R.level - 1, vals = {}; let feat = ["c", "s", "p", null][R.i], items, svg, col = {}, done = 0;
      const split = (n, k) => { const l = k === 2 ? { 6: [[4, 2]], 7: [[5, 2], [4, 3]], 8: [[5, 3], [6, 2]], 9: [[6, 3], [5, 4]] }[n] : { 7: [[4, 2, 1]], 8: [[4, 3, 1], [5, 2, 1]], 9: [[4, 3, 2], [5, 3, 1]] }[n]; return R.pick(l); };
      const deal = (f, n, k) => { vals[f] = R.mix(F[f]).slice(0, k); const cut = split(n, k); return R.mix(vals[f].flatMap((v, j) => Array(cut[j]).fill(v))); };
      const n = [6, 7, 8, 8][R.i] + (hard && R.i !== 2 ? 1 : 0) + (hard > 1 && !R.i ? 1 : 0), own = R.i === 3;
      const c = R.i === 0 ? deal("c", n, hard ? 3 : 2) : own ? deal("c", n, 2) : Array.from({ length: n }, () => R.pick(F.c)), s = R.i === 1 || own ? deal("s", n, 2) : Array(n).fill("big"), p = R.i === 2 ? deal("p", n, 3) : own ? deal("p", n, 2) : Array.from({ length: n }, () => (hard ? R.pick(F.p) : "plain"));
      if (vals.s) vals.s = F.s;
      items = c.map((q, k) => ({ c: q, s: s[k], p: p[k] }));
      const cx = k => (vals[feat].length === 2 ? [100, 240] : [60, 170, 280])[k], CELL = 27, BASE = 172;
      function scene() {
        const V = feat ? vals[feat] : [], tag = v => feat === "c" ? { c: v } : feat === "s" ? { s: v } : { p: v };
        svg = R.svg(340, 312, `<rect width="340" height="312" fill="#F8EBD0"/>${[0, 1, 2, 3, 4].map(k => `<path d="M${34 + k * 68} 0v172" stroke="#EFDDB8" stroke-width="3"/>`).join("")}<path d="M0 222h340v90H0z" fill="#A8CFE8"/><path d="M0 230h340M0 304h340" stroke="#DCEBF5" stroke-width="4" stroke-dasharray="14 10"/>` +
          V.map((v, k) => `<g class="col" data-v="${v}" role="button" tabindex="0" aria-label="${v} stack"><rect x="${cx(k) - 48}" y="6" width="96" height="208" fill="transparent"/><rect class="hi" x="${cx(k) - 45}" y="8" width="90" height="166" rx="14" fill="#FFFDF8" stroke="#D9C49C" stroke-width="3" stroke-dasharray="7 7"/>${[1, 2, 3, 4, 5].map(q => `<path d="M${cx(k) - 36} ${BASE - q * CELL}h72" stroke="#E5CF9F" stroke-width="2"/>`).join("")}<g class="st"></g></g>`).join("") +
          (feat ? "" : BP.pkAt(170, BASE, 116) + `<circle cx="212" cy="66" r="4" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="224" cy="52" r="6" fill="#fff" stroke="${N}" stroke-width="3"/><rect x="228" y="8" width="96" height="40" rx="20" fill="#fff" stroke="${N}" stroke-width="3"/><g transform="translate(276 28) scale(.62)">${lie(-36, 0, { c: vals.c[0] }, false)}${lie(36, 0, { s: "small", c: vals.c[1], p: "dots" }, false)}</g>`) + `<rect x="-6" y="${BASE}" width="352" height="12" fill="#C9A98A" stroke="${N}" stroke-width="3.5"/>` + V.map((v, k) => `<g pointer-events="none"><path d="M${cx(k) - 20} 182v6M${cx(k) + 20} 182v6" stroke="${N}" stroke-width="3"/><rect x="${cx(k) - 40}" y="186" width="80" height="35" rx="8" fill="#fff" stroke="${N}" stroke-width="3"/>${lie(cx(k), 203.5, tag(v), false)}</g>`).join("") +
          items.map((o, k) => { const row = k < Math.ceil(n / 2) ? 0 : 1, m = row ? n - Math.ceil(n / 2) : Math.ceil(n / 2), j = row ? k - Math.ceil(n / 2) : k, x = 170 + (j - (m - 1) / 2) * 67 + (row ? 0 : 0), y = 249 + row * 38; return `<g class="it" data-k="${k}" tabindex="0" role="button" aria-label="${[o.s, o.p, o.c].join(" ")} pickle"><rect x="${x - 33}" y="${y - 22}" width="66" height="44" fill="transparent"/>${lie(x, y, o)}</g>`; }).join(""));
        col = {}; V.forEach(v => { col[v] = 0; });
        const put = (el, spot) => {
          const o = items[+el.dataset.k], v = spot.dataset.v; if (o[feat] !== v) return R.oops(WHY[o[feat]]);
          el.remove(); col[v]++; done++; spot.querySelector(".st").insertAdjacentHTML("beforeend", `<g class="one">${lie(cx(V.indexOf(v)), BASE - 1 - (col[v] - .5) * CELL, o)}</g>`);
          BP.tone(330 + col[v] * 45, .13, { type: "triangle" }); if (done === n) ask(); else BP.say(String(col[v]));
        };
        const key = el => el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
        svg.querySelectorAll(".it").forEach(el => { key(el); BP.piece(el, { spots: ".col", can: () => !R.over, drop: (q, x) => put(x, q) }); });
        svg.querySelectorAll(".col").forEach(el => { key(el); el.addEventListener("click", () => { if (R.want && !R.over) guess(el); }); });
        R.helper(() => { const el = svg.querySelector(".it"), v = items[+el.dataset.k][feat]; put(el, svg.querySelector(`.col[data-v="${v}"]`)); if (!R.want) R.offer(); });
        R.sol = () => items.map((o, k) => [`.it[data-k="${k}"]`, `.col[data-v="${o[feat]}"]`]);
      }
      function say(t) { R.ctl.innerHTML = ""; R.msg(t); R.button("Say it again", () => BP.say(t), "quiet"); }
      function guess(el) {
        if (el.dataset.v === R.want) return R.win(R.i === 1 ? "The shortest stack has the fewest." : R.i ? "Once they are sorted, you can see the most right away." : "The tallest stack has the most.");
        R.oops(R.i === 1 ? "Look for the shortest stack." : "Look for the tallest stack.");
      }
      function ask() {
        const l = Object.keys(col).sort((a, b) => col[b] - col[a]);
        if (own) {
          const d = col[l[0]] - col[l[1]], t = "How many more are in the tall stack?"; R.msg(t); R.want = null;
          const lo = d < 3 ? 1 : d - 1; R.choices([lo, lo + 1, lo + 2].map(v => ({ v, html: String(v) })), v => v === d ? R.win(`${d} more! You sorted them your own way.`) : (ring(), R.oops("Count only the pickles that stick up past the short stack.")));
          const ring = () => [...svg.querySelector(`.col[data-v="${l[0]}"] .st`).children].slice(col[l[1]]).forEach(g => { if (!g.dataset.r) { g.dataset.r = 1; const b = cx(vals[feat].indexOf(l[0])), at = [...g.parentNode.children].indexOf(g); g.insertAdjacentHTML("afterbegin", `<rect x="${b - 36}" y="${BASE - 1 - (at + 1) * CELL}" width="72" height="${CELL}" rx="9" fill="#F2B8A0"/>`); } });
          R.helper(() => { ring(); R.msg(`It's ${d}.`); }); R.sol = d; return;
        }
        svg.classList.add("ask"); R.want = R.i === 1 ? l[l.length - 1] : l[0];
        say(R.i === 1 ? "Which stack has the fewest? Tap it." : "Which stack has the most? Tap it."); R.helper(() => guess(svg.querySelector(`.col[data-v="${R.want}"]`)));
      }
      if (!own) { scene(); say(ASK[feat]); return; }
      scene(); R.msg("You pick! How will you sort them?");
      const two = (a, b) => `<svg viewBox="0 0 70 62" aria-hidden="true">${lie(35, 16, a, false)}${lie(35, 46, b, false)}</svg>`, V = vals;
      R.choices([{ v: "c", label: "by color", html: two({ c: V.c[0] }, { c: V.c[1] }) }, { v: "s", label: "by size", html: two({ s: "big" }, { s: "small" }) }, { v: "p", label: "by pattern", html: two({ p: V.p[0] }, { p: V.p[1] }) }], v => { feat = v; BP.sfx.tap(); scene(); say(ASK[v]); });
      R.sol = "s";
    }
  });
})();
