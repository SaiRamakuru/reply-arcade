/* Rhyme Raft (Sprout, ages 4 to 6): the raft carries only things that rhyme with the captain. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const FAM = [["cat", "hat", "bat", "mat"], ["bee", "tree", "key"], ["star", "car", "jar"], ["cake", "snake", "rake"], ["dog", "frog", "log"], ["clock", "sock", "rock"], ["can", "van", "fan", "pan"], ["bear", "pear", "chair"], ["snail", "whale", "pail"]];
  // words that end a bit like a family, so they are never offered as a wrong answer next to it
  const CLOSE = { cat: ["can", "van", "fan", "pan", "kite", "goat"], star: ["bear", "pear", "chair"], dog: ["fox"], clock: ["duck", "snake", "rake", "cake"], can: ["cat", "hat", "bat", "mat", "sun", "moon"], bear: ["star", "car", "jar"], cake: ["clock", "sock", "rock"] };
  const LONE = ["sun", "moon", "fish", "leaf", "egg", "duck", "nest", "pig", "bed", "kite", "goat"];
  BP.run({
    key: "rra", title: "Rhyme Raft", per: 4, grace: 2,
    how: [["🚩", "Look at the picture on the flag and say its name."], ["👂", "Tap a picture to hear it. Does it rhyme?"], ["🛶", "Put every rhyme on the raft."]],
    css: `.rr { cursor: grab; } .rr.on { cursor: default; }`,
    round(R) {
      const more = R.i + (R.level > 1 ? 1 : 0), fam = BP.shuffle(FAM, R.setRnd)[R.i], kids = R.mix(fam), cap = kids[0], yes = kids.slice(1, 1 + (more > 0 ? 2 : 2)), out = CLOSE[fam[0]] || [];
      const rest = [...FAM.filter(q => q !== fam).map(q => R.pick(q)), ...LONE].filter(w => !out.includes(w) && !fam.includes(w));
      const no = R.mix(rest).slice(0, [1, 2, 3, 3][R.i] + (R.level > 1 ? 1 : 0)), all = R.mix([...yes, ...no]).slice(0, 6), per = all.length > 4 ? 3 : all.length, rows = all.length > 4 ? 2 : 1, cw = 340 / per;
      const spot = k => { const last = Math.floor(k / per) === rows - 1, m = last && all.length % per ? all.length % per : per; return [170 + (k % per - (m - 1) / 2) * cw, rows === 2 ? 207 + Math.floor(k / per) * 63 : 238]; }, size = rows === 2 ? 54 : 70;
      const svg = R.svg(340, 304, `<rect width="340" height="304" fill="#DCEBF5"/><path d="M0 104q28-12 57 0t57 0 56 0 57 0 56 0 57 0v80H0z" fill="#A8CFE8"/>` +
        `<g class="raft" id="raft"><rect x="20" y="0" width="300" height="170" fill="transparent"/><path d="M92 8v112" stroke="${N}" stroke-width="7" stroke-linecap="round"/><path d="M96 10h74q10 0 10 10v56q0 10-10 10H96z" fill="#fff" stroke="${N}" stroke-width="4"/>${BP.picAt(cap, 138, 48, 64)}${[0, 1, 2, 3, 4, 5].map(k => `<rect x="${34 + k * 46}" y="118" width="44" height="26" rx="13" fill="#C9A98A" stroke="${N}" stroke-width="3.5"/>`).join("")}${BP.pkAt(60, 122, 62)}</g>` +
        `<path d="M0 142q28-12 57 0t57 0 56 0 57 0 56 0 57 0v30H0z" fill="#8FBFDC"/><path d="M0 168q90-12 180-2t160-2v140H0z" fill="#F3E3C2"/>` +
        all.map((w, k) => { const [x, y] = spot(k); return `<g class="rr" data-w="${w}" tabindex="0" role="button" aria-label="${w}"><circle cx="${x}" cy="${y}" r="${size * .56}" fill="#FFFDF8" stroke="#D9C49C" stroke-width="3"/>${BP.picAt(w, x, y, size * .8)}</g>`; }).join(""));
      let got = 0;
      const load = el => {
        const w = el.dataset.w; if (!yes.includes(w)) return R.oops(`${cap[0].toUpperCase() + cap.slice(1)}, ${w}. Those don't rhyme.`);
        el.remove(); got++; svg.querySelector("#raft").insertAdjacentHTML("beforeend", BP.picAt(w, 196 + (got - 1) * 62 + (yes.length < 3 ? 14 : 0), 92, 56)); BP.tone(420 + got * 70, .14, { type: "triangle" });
        if (got === yes.length) R.win(`${cap[0].toUpperCase() + cap.slice(1)}, ${yes.join(", ")}. They all rhyme!`); else R.msg(`${cap[0].toUpperCase() + cap.slice(1)}, ${w}. They rhyme!`);
      };
      svg.querySelectorAll(".rr").forEach(el => {
        BP.piece(el, { spots: ".raft", can: () => !R.over, drop: (s, x) => load(x), tap: x => { if (x.classList.contains("held")) return; BP.say(x.dataset.w); } });
        el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
      });
      R.msg(`What rhymes with ${cap}?`);
      R.button("Say it again", () => BP.say(`What rhymes with ${cap}?`), "quiet");
      R.helper(() => { const el = svg.querySelector(yes.map(w => `.rr[data-w="${w}"]`).join(",")); load(el); });
      R.sol = yes;
    }
  });
})();
