/* Letter Twins (Sprout, ages 4 to 6): each jar has a big letter. Put the lid with its small twin on top. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  // twins that look the same, twins that change a little, twins that look different, and look-alikes
  const SETS = ["CKOPSUVWXZ", "FHIJLMNTY", "ABDEGQR", "BDPQGNHU"], BREW = ["#A9C79A", "#F6DE8D", "#A8CFE8", "#F2B8A0", "#CCBFDD"];
  BP.run({
    key: "ltw", title: "Letter Twins", per: 4, grace: 2,
    how: [["🫙", "Every jar has a capital letter."], ["👆", "Find the lid with the same letter, only small."], ["✅", "Drag it on, or tap the lid and then the jar."]],
    css: `.lt-j { cursor: pointer; } .lt-l { cursor: grab; }`,
    round(R) {
      const n = R.i === 0 ? 3 : R.i === 3 && R.level > 1 ? 5 : 4, set = R.mix([...SETS[R.i]]).slice(0, n), lids = R.mix(set), cw = 340 / n, w = Math.min(84, cw - 10);
      const jar = (ch, k) => { const x = cw * (k + .5) - w / 2; return `<g class="lt-j" data-c="${ch}" tabindex="0" role="button" aria-label="jar with capital ${ch}"><rect x="${x}" y="26" width="${w}" height="134" fill="transparent"/><path d="M${x + 4} 60h${w - 8}v80q0 14-14 14H${x + 18}q-14 0-14-14z" fill="#F7FBFD" stroke="${N}" stroke-width="4"/><path d="M${x + 6} 116h${w - 12}v24q0 12-12 12H${x + 18}q-12 0-12-12z" fill="${BREW[k]}"/><g class="lid" stroke-dasharray="6 6"><rect x="${x}" y="40" width="${w}" height="22" rx="7" fill="#fff" stroke="${N}" stroke-width="3"/></g>${let_(ch, cw * (k + .5), 70, .56)}</g>`; };
      const let_ = (ch, cx, y, s, c) => BP.letter(ch, cx - BP.glyph(ch).w * s / 2, y, s, c || N, 8);
      const lid = (ch, k, y) => { const cx = cw * (k + .5); return `<g class="lt-l" data-c="${ch}" tabindex="0" role="button" aria-label="lid with small ${ch.toLowerCase()}"><rect x="${cx - w / 2}" y="${y}" width="${w}" height="78" rx="14" fill="#F2B8A0" stroke="${N}" stroke-width="4"/><rect x="${cx - w / 2 + 7}" y="${y + 7}" width="${w - 14}" height="64" rx="9" fill="#FBE6DC"/>${let_(ch.toLowerCase(), cx, y + (/[gjpqy]/.test(ch.toLowerCase()) ? 2 : 14), .44)}</g>`; };
      const svg = R.svg(340, 300, `<rect width="340" height="300" fill="#E9F3F8"/><path d="M0 160h340v14H0z" fill="#D8BE97"/><path d="M0 174h340v6H0z" fill="#C4A67A"/><rect y="180" width="340" height="120" fill="#F7F1E3"/>` + set.map(jar).join("") + lids.map((c, k) => lid(c, k, 200)).join(""));
      let left = n;
      const put = (spot, el) => {
        const want = spot.dataset.c, got = el.dataset.c;
        if (spot.dataset.done) return;
        if (want !== got) return R.oops(`That's small ${got.toLowerCase()}. This jar is capital ${want}.`);
        spot.dataset.done = "1"; spot.removeAttribute("tabindex"); el.remove(); left--;
        const k = set.indexOf(want), cx = cw * (k + .5); spot.querySelector(".lid").removeAttribute("stroke-dasharray"); spot.querySelector(".lid").innerHTML = `<rect x="${cx - w / 2 - 2}" y="6" width="${w + 4}" height="54" rx="10" fill="#F2B8A0" stroke="${N}" stroke-width="4"/>${let_(want.toLowerCase(), cx, /[gjpqy]/.test(want.toLowerCase()) ? 8 : 12, .34)}`;
        BP.tone(420 + (n - left) * 60, .14, { type: "triangle" });
        if (left) R.msg(`Capital ${want}, small ${want.toLowerCase()}.`); else R.win(["Capital and small letters make the same sound.", "Some twins look a lot alike.", "Some twins look very different.", "You looked so carefully at every letter."][R.i]);
      };
      svg.querySelectorAll(".lt-l").forEach(el => { BP.piece(el, { spots: ".lt-j", can: () => !R.over, drop: put }); });
      svg.querySelectorAll("[tabindex]").forEach(el => el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }));
      R.msg(R.i === 3 ? "Tricky ones! Look at each letter carefully." : "Put each small letter on its capital twin.");
      R.helper(() => { const el = svg.querySelector(".lt-l"); put(svg.querySelector(`.lt-j[data-c="${el.dataset.c}"]`), el); });
      R.sol = set;
    }
  });
})();
