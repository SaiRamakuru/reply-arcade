/* Number Trail (Sprout, ages 4 to 6): trace a number, then pack that many into the crate. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const THINGS = [["apple", "apples"], ["egg", "eggs"], ["star", "stars"], ["fish", "fish"], ["leaf", "leaves"], ["nut", "nuts"], ["pear", "pears"], ["ball", "balls"]];
  const WORD = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  BP.run({
    key: "nut", title: "Number Trail", per: 4, grace: 3,
    how: [["✏️", "Slide the pickle along the number."], ["🔢", "Then tap that many things."], ["📦", "Count along and close the crate."]],
    css: `.nt { position: relative; background: #F3E7D3; padding: 12px 10px; min-height: 300px; display: flex; flex-direction: column; justify-content: center; gap: 10px; }
      .nt-top { display: flex; align-items: center; justify-content: center; gap: 14px; height: 92px; } .nt-top svg { height: 88px; width: auto; }
      .nt-g { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; } .nt-g button { border: 3px solid transparent; border-radius: 16px; background: #FFFDF8; height: 72px; padding: 5px; box-shadow: 0 3px 0 rgba(62, 92, 118, .14); }
      .nt-g button svg { width: 100%; height: 100%; } .nt-g button[aria-pressed="true"] { border-color: var(--navy); background: #F6DE8D; outline: none; }`,
    round(R) {
      // easy numbers to draw come first, and every number turns up within three sets
      const order = [1, 4, 7, 2, 3, 5, 0, 6, 9, 8], v = order[((R.n - 1) * 4 + R.i) % 10], g = BP.glyph(v), s = 2.1, x = 170 - g.w * s / 2, y = 44, road = [38, 32, 27][R.level - 1];
      const svg = R.svg(340, 300, `<rect width="340" height="300" fill="#F3E7D3"/><path d="M0 ${y + 100 * s + 22}h340v60H0z" fill="#E5D2B3"/><path d="M0 ${y + 100 * s + 22}h340" stroke="#CDB48E" stroke-width="3"/><g id="t"></g>`);
      R.msg(`Trace the number ${v}.`);
      const t = BP.trace(R, { g: svg.querySelector("#t"), strokes: g.strokes, x, y, s, road, juice: "#E9CB6C", off: () => R.oops("Slide back to the pickle."), stroke: (k, n) => { if (k < n - 1) R.msg("Good line! Now the next one."); }, done: () => R.later(count, 350) });
      R.helper(() => { t.show(); R.msg("Watch the pickle go."); });
      R.finger = () => t.finger();
      function count() {
        const [pic, many] = R.pick(THINGS); let on = 0;
        R.stage.innerHTML = `<div class="nt"><div class="nt-top"><svg viewBox="-14 -14 ${g.w + 28} 128" aria-hidden="true">${BP.letter(v, 0, 0, 1, "#D9A93F", 14)}</svg></div><div class="nt-g">${Array.from({ length: 10 }, (_, k) => `<button type="button" aria-pressed="false" aria-label="${pic} ${k + 1}">${BP.pic(pic)}</button>`).join("")}</div></div>`;
        R.msg(v ? `Now tap ${v} ${v === 1 ? pic : many}.` : `Zero means none. Leave all the ${many} and tap Done.`);
        const all = [...R.stage.querySelectorAll("button")];
        all.forEach(b => b.addEventListener("click", () => { if (R.over) return; const go = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(go)); on += go ? 1 : -1; BP.tone(330 + on * 40, .12, { type: "triangle" }); BP.say(String(on)); R.settle(() => on === v, check, 2000); }));
        const check = () => { if (on === v) R.win(v ? `${v} ${v === 1 ? pic : many}. You counted ${WORD[v]}!` : "Zero means nothing at all."); else R.oops(`That's ${on}. ${on < v ? `Tap ${v - on} more.` : `Take away ${on - v}.`}`); };
        R.button("Done", check, "butter"); if (!v) R.settle(() => on === 0, check, 7000);
        R.helper(() => { all.forEach((b, k) => { b.setAttribute("aria-pressed", String(k < v)); }); on = v; R.msg("Here they are. Tap Done."); });
        R.sol = v;
      }
    }
  });
})();
