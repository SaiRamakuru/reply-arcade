/* Mystery Jar (Dill, ages 10 to 12): keep the scale level while you take things off, until one jar stands alone. That's algebra. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  BP.run({
    key: "mjr", title: "Mystery Jar", per: 4, grace: 2,
    how: [["⚖️", "Every jar hides the same number of weights."], ["👆", "Tap a jar or weight to take it off. Do the same on the other side to stay level."], ["🫙", "Get one jar alone, then read its weight."]],
    css: `.thg { cursor: pointer; }`,
    round(R) {
      let L, Rt, x;
      const mk = () => {
        x = R.int(2, 4 + R.level * 2); const a = R.int(1, 5);
        if (R.i === 0) { L = { j: 1, u: a + 1 }; Rt = { j: 0, u: x + a + 1 }; }
        if (R.i === 1) { L = { j: 2, u: a }; Rt = { j: 0, u: 2 * x + a }; }
        if (R.i === 2) { L = { j: 2, u: a }; Rt = { j: 1, u: x + a }; }
        if (R.i === 3) { const c = R.int(3, 4), d = R.int(1, c - 2); L = { j: c, u: a }; Rt = { j: d, u: (c - d) * x + a }; }
      };
      do mk(); while (Rt.u > 14);
      if (R.rnd() < .4) [L, Rt] = [Rt, L];
      const first = JSON.stringify([L, Rt]), wt = s => s.j * x + s.u, eq = () => { const t = s => [s.j ? (s.j > 1 ? s.j + " " : "") + "jar" + (s.j > 1 ? "s" : "") : "", s.u ? s.u : ""].filter(Boolean).join(" + ") || "0"; return `${t(L)} ${wt(L) === wt(Rt) ? "=" : "≠"} ${t(Rt)}`; };
      let hist = [], asked = false;
      function paint() {
        const d = wt(Rt) - wt(L), tilt = Math.max(-11, Math.min(11, d * 3)), rad = tilt * Math.PI / 180;
        const pan = (s, side) => {
          const px = side ? 254 : 86, py = 176 + (side ? 1 : -1) * Math.sin(rad) * 84; let h = `<path d="M170 58L${px} ${py - 62}" stroke="none"/><path d="M${px - 74} ${py}h148q-8 20-30 20h-88q-22 0-30-20z" fill="#F2B8A0" stroke="${N}" stroke-width="3.5"/><path d="M${px} ${74 + (side ? 1 : -1) * Math.sin(rad) * 84}L${px - 70} ${py}M${px} ${74 + (side ? 1 : -1) * Math.sin(rad) * 84}L${px + 70} ${py}" stroke="${N}" stroke-width="2.5" opacity=".5"/>`;
          const cols = 5, jw = 36; let ox = px - 68, y = py;
          for (let k = 0; k < s.j; k++) h += `<g class="thg" data-s="${side}" data-t="j" tabindex="0" role="button" aria-label="Take a jar off the ${side ? "right" : "left"}"><g transform="translate(${ox + k * jw - (s.j > 3 ? k * 4 : 0)} ${y - 48})"><rect x="3" y="0" width="28" height="9" rx="3" fill="#F6DE8D" stroke="${N}" stroke-width="3"/><path d="M1 9h32v31q0 7-7 7H8q-7 0-7-7z" fill="#C4DDB9" stroke="${N}" stroke-width="3"/><text x="17" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="${N}">?</text></g></g>`;
          const top = s.j > 3, uy = top ? y - 50 : y, bx = s.j && !top ? ox + s.j * jw + 2 : ox, room = Math.max(1, Math.floor((px + 72 - bx) / 25)); for (let k = 0; k < s.u; k++) h += `<g class="thg" data-s="${side}" data-t="u" tabindex="0" role="button" aria-label="Take a weight off the ${side ? "right" : "left"}"><rect x="${bx + (k % room) * 25}" y="${uy - 24 - Math.floor(k / room) * 24}" width="23" height="22" rx="5" fill="#A8CFE8" stroke="${N}" stroke-width="2.6"/><text x="${bx + (k % room) * 25 + 11.5}" y="${uy - 8 - Math.floor(k / room) * 24}" text-anchor="middle" font-size="14" font-weight="800" fill="${N}" pointer-events="none">1</text></g>`;
          return h;
        };
        R.svg(340, 262, `<rect width="340" height="262" fill="#EEF6FA"/><path d="M170 74v156" stroke="${N}" stroke-width="9"/><path d="M116 236h108l-14-14h-80z" fill="#C9A98A" stroke="${N}" stroke-width="3.5"/><g transform="rotate(${tilt} 170 74)"><rect x="82" y="68" width="176" height="12" rx="6" fill="#C9A98A" stroke="${N}" stroke-width="3.5"/></g><circle cx="170" cy="74" r="9" fill="#F6DE8D" stroke="${N}" stroke-width="3.5"/><text x="170" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="${N}">${eq()}</text>${pan(L, 0)}${pan(Rt, 1)}`);
        R.stage.querySelectorAll(".thg").forEach(el => { const f = () => take(+el.dataset.s, el.dataset.t); el.addEventListener("click", f); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
      }
      const push = () => hist.push(JSON.stringify([L, Rt]));
      function take(s, t) {
        if (R.over || asked) return; const p = s ? Rt : L, q = s ? L : Rt; if (!p[t]) return; push(); p[t]--; BP.sfx.pop(); paint();
        if (wt(L) !== wt(Rt)) { R.msg(q[t] >= 0 && wt(p) < wt(q) ? `Tilted! Take ${t === "j" ? "a jar" : "a weight"} off the other side too.` : "Still tilted. Keep going, or undo."); return; }
        R.msg("Level again. Whatever you do to one side, do to the other."); ready();
      }
      const alone = () => wt(L) === wt(Rt) && ((L.j === 1 && !L.u && !Rt.j) || (Rt.j === 1 && !Rt.u && !L.j));
      function ready() { if (alone()) ask(); }
      function ask() {
        asked = true; R.msg("One jar, all alone! How much does a jar weigh?");
        R.choices(R.mix([x, x + 1, x > 2 ? x - 1 : x + 2]).map(v => ({ v, html: String(v) })), v => v === x ? R.win(["You found a number you couldn't see. That's what algebra is for.", "Taking off and sharing out equally keeps both sides equal.", "Jars can come off both sides too, even if you don't know what's inside.", "That's an equation grown-ups write with x. You solved it with a scale."][R.i]) : R.oops("Count the weights on the other side."));
        R.helper(() => R.msg(`It's ${x}.`)); R.sol = { ask: x };
      }
      R.button("Undo", () => { if (asked || !hist.length) return; [L, Rt] = JSON.parse(hist.pop()); BP.sfx.tap(); paint(); R.msg("Back one step.", true); }, "quiet");
      if (R.i > 0) R.button("Share equally", () => {
        if (asked) return; if (wt(L) !== wt(Rt)) return R.oops("Make it level first.");
        const j = L.j && !Rt.j ? L : Rt.j && !L.j ? Rt : null, o = j === L ? Rt : L; if (!j) return R.oops("There are jars on both sides. Take jars off both first.");
        if (j.u) return R.oops("Loose weights next to the jars get in the way. Take them off both sides first.");
        if (j.j < 2) return; push(); o.u /= j.j; const k = j.j; j.j = 1; BP.sfx.good(); paint(); R.msg(`Split into ${k} equal shares. Here's one share.`, true); R.later(ready, 700);
      }, "sky");
      paint(); R.msg(["How much does the jar weigh? Get it alone.", "Two jars this time. Clear the loose weights, then share.", "Jars on both sides! What can come off both?", "The big one. Take it step by step."][R.i]);
      R.helper(() => { // do the next right step on both sides
        [L, Rt] = JSON.parse(first); const m = Math.min(L.u, Rt.u), k = Math.min(L.j, Rt.j); L.u -= m; Rt.u -= m; L.j -= k; Rt.j -= k; hist = []; paint(); R.msg(`I took the same off both sides: ${m} ${m === 1 ? "weight" : "weights"}${k ? ` and ${k} ${k > 1 ? "jars" : "jar"}` : ""}.`); ready();
      });
      R.sol = { get L() { return L; }, get R() { return Rt; }, x }; if (alone()) ask();
    }
  });
})();
