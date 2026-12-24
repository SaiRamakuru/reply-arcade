/* Pickle Bus (Sprout, ages 4 to 6): riders hop on and off a ten-seat bus. Adding, taking away and making ten. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, s = `stroke="${N}" stroke-width="4" stroke-linejoin="round"`;
  BP.run({
    key: "pbus", title: "Pickle Bus", per: 4, grace: 1,
    how: [["🚏", "Tap the pickles to help them on or off the bus."], ["🔢", "Then tell the driver how many are on board."], ["💺", "The bus has 10 seats: 5 on top, 5 below."]],
    css: `.rider { cursor: pointer; }`,
    round(R) {
      const q = R.setRnd, ri = (a, b) => a + Math.floor(q() * (b - a + 1));
      const a = ri(1, 3), b = ri(2, 3), c = ri(2, 4), d = ri(2, 4);
      const before = [a, a + b, a + b + c, a + b + c - d][R.i], ch = [b, c, -d, 0][R.i], after = before + ch;
      const COL = ["#A9C79A", "#B9D0A0", "#9FC0A2", "#C3D3A2"];
      const seat = k => [70 + (k % 5) * 44, k < 5 ? 82 : 146];
      const g = (x, y, k, h) => `<g class="rider" data-c="${k}" tabindex="0" role="button" aria-label="Pickle"><rect x="${x - 16}" y="${y - h - 2}" width="32" height="${h + 6}" fill="transparent"/>${BP.pkAt(x, y, h, { c: COL[k % 4] })}</g>`;
      let html = `<rect width="340" height="290" fill="#DCEBF5"/><path d="M0 222h340v68H0z" fill="#C3CDD5"/><path d="M10 238h46M90 238h46M170 238h46M250 238h46" stroke="#fff" stroke-width="5"/>` +
        `<rect x="34" y="28" width="282" height="176" rx="24" fill="#F6DE8D" ${s}/><path d="M34 158h282" ${s}/><circle cx="92" cy="206" r="22" fill="#6E879C" ${s}/><circle cx="256" cy="206" r="22" fill="#6E879C" ${s}/><rect x="278" y="58" width="38" height="50" rx="6" fill="#fff" ${s}/>`;
      for (let k = 0; k < 10; k++) { const [x, y] = seat(k); html += `<rect x="${x - 19}" y="${y - 44}" width="38" height="50" rx="8" fill="#fff" stroke="${N}" stroke-width="3"/>`; }
      html += `<g id="on"></g><g id="stop"></g><g id="lbl" font-size="20" font-weight="800" fill="${N}"></g>`;
      const svg = R.svg(340, 290, html), on = svg.querySelector("#on"), stop = svg.querySelector("#stop");
      let aboard = before, waiting = Math.max(ch, 0), off = 0, asked = false;
      const paint = () => {
        on.innerHTML = Array.from({ length: aboard }, (_, k) => g(seat(k)[0], seat(k)[1] + 3, k, 40)).join("");
        stop.innerHTML = Array.from({ length: waiting }, (_, k) => g(110 + k * 40, 284, k + 1, 50)).join("") + Array.from({ length: off }, (_, k) => g(110 + k * 40, 284, k + 2, 50)).join("");
        svg.querySelectorAll(".rider").forEach(el => { el.addEventListener("click", tap); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap.call(el); } }); });
      };
      function tap() {
        if (R.over || asked) return;
        if (ch > 0 && this.parentNode === stop) { waiting--; aboard++; }
        else if (ch < 0 && this.parentNode === on) { aboard--; off++; }
        else return;
        BP.tone(360 + aboard * 35, 0.12, { type: "triangle" }); BP.say(String(aboard)); paint();
        if (ch > 0 ? !waiting : off === -ch) ask();
      }
      function ask() {
        asked = true;
        const want = R.i === 3 ? 10 - before : after;
        const opts = R.mix([want, want + 1, want - 1 >= 0 ? want - 1 : want + 2]);
        R.msg(R.i === 3 ? `${before} pickles on board. How many seats are empty?` : ch > 0 ? `${before} were on. ${ch} got on. How many now?` : `${before} were on. ${-ch} got off. How many now?`);
        R.choices(opts.map(v => ({ v, html: String(v) })), v => {
          if (v === want) R.win(R.i === 3 ? `${before} and ${want} make 10.` : `${before} ${ch > 0 ? "+" : "−"} ${Math.abs(ch)} = ${want}.`);
          else R.oops(R.i === 3 ? "Count the seats with nobody in them." : "Count the pickles in the windows.");
        });
        R.helper(() => R.msg(`It's ${want}. Tap ${want}!`));
        R.sol = want;
      }
      paint();
      if (R.i === 3) ask();
      else { R.msg(ch > 0 ? `Bus stop! Tap ${ch} pickles to hop on.` : `Bus stop! Tap ${-ch} pickles to hop off.`); R.sol = null; R.ch = ch; }
    }
  });
})();
