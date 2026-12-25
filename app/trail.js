/* Baby Pickle letter trails: trace a letter, then meet a science word that starts with it.
   Big Letter Trail and Little Letter Trail both run on this. Load after trace.js and pics.js. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  // straight letters first, then round ones, then slanted ones: four a set, and round again
  const ORDER = "LTIEFHOCQGDPBRUJSVAXMNWKYZ";
  BP.letterTrail = function (c) {
    const all = Object.keys(c.words);
    BP.run({
      key: c.key, title: c.title, per: 4, grace: 3,
      how: [["✏️", "Put a finger on the pickle and slide it along the path."], ["➡️", "Follow the arrow. You can lift your finger any time."], ["🔎", "Then meet a word that starts with your letter."]],
      css: `.tr-head { cursor: grab; }`,
      round(R) {
        const q = ((R.n - 1) * 4 + R.i) % 26, big = ORDER[q], ch = c.small ? big.toLowerCase() : big, w = c.words[ch], g = BP.glyph(ch);
        const s = c.small ? 1.75 : 2.15, x = 170 - g.w * s / 2, y = c.small ? 30 : 42, road = [38, 32, 27][R.level - 1], ask = R.i > 1;
        const top = y, mid = y + 50 * s, low = y + 100 * s;
        const svg = R.svg(340, 300, `<rect width="340" height="300" fill="#EEF6FA"/><path d="M0 ${low + 24}q90-22 180-4t160-4v90H0z" fill="#DCE8CF"/>` +
          `<path d="M20 ${top}H320M20 ${low}H320" stroke="#BCD5E5" stroke-width="3"/><path d="M20 ${mid}H320" stroke="#BCD5E5" stroke-width="3" stroke-dasharray="12 10"/><g id="lt"></g><g id="pc"></g>`);
        const lt = svg.querySelector("#lt"), pc = svg.querySelector("#pc");
        R.msg(c.small ? `Trace the small ${ch}.` : `Trace the capital ${ch}.`);
        const t = BP.trace(R, {
          g: lt, strokes: g.strokes, x, y, s, road,
          off: () => R.oops("Slide back to the pickle."),
          stroke: (k, n) => { if (k < n - 1) R.msg("Good line! Now the next one."); },
          done: () => R.later(meet, 350)
        });
        R.helper(() => { t.show(); R.msg("Watch the pickle go."); });
        function meet() {
          if (!ask) return reveal();
          const mine = w[0], others = R.mix(all.filter(k => c.words[k][0][0] !== mine[0] && k !== "x")).slice(0, 2).map(k => c.words[k][0]);
          const say = `Which one starts with ${ch}?`;
          if (ch === "X" || ch === "x") return reveal(); // hardly any word starts with x, so it just shows its word
          R.msg(say);
          R.choices(R.mix([mine, ...others]).map(v => ({ v, html: BP.pic(v), label: v })), (v, b) => {
            if (v === mine) { b.classList.add("yes"); reveal(); } else { b.classList.add("no"); R.oops(`That's ${BP.an(v)}. ${say}`); }
          });
          R.sol = mine;
          R.helper(() => R.ctl.querySelector(`[aria-label="${mine}"]`).click());
        }
        function reveal() {
          const k = c.small ? .72 : .66; lt.setAttribute("transform", `translate(${18 - x * k} ${150 - (y + 50 * s) * k}) scale(${k})`);
          pc.innerHTML = `<circle cx="238" cy="148" r="78" fill="#fff" stroke="${N}" stroke-width="4"/>` + BP.picAt(w[0], 238, 148, 116);
          R.win(`${w[2] || `${ch} is for ${w[0]}.`} ${w[1]}`);
        }
        R.sol = null; R.finger = () => t.finger();
      }
    });
  };
})();
