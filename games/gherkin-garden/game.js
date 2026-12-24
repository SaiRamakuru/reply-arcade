/* Gherkin Garden (Gherkin, ages 7 to 9): change one thing at a time and read the leaves to find out what a plant needs. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const PL = {
    sunflower: { sun: 3, water: 2, warm: 2, say: "loves full sun and a good drink" }, fern: { sun: 1, water: 3, warm: 2, say: "grows in shady, wet woods" }, cactus: { sun: 3, water: 1, warm: 3, say: "comes from the hot, dry desert" },
    moss: { sun: 1, water: 3, warm: 1, say: "likes cool, damp, shady places" }, tomato: { sun: 3, water: 2, warm: 3, say: "likes it sunny and hot, with a good drink" }, daisy: { sun: 2, water: 2, warm: 1, say: "is happy with a bit of everything, and copes with cool days" }, cucumber: { sun: 3, water: 3, warm: 3, say: "is a thirsty, sun-loving plant" },
    mint: { sun: 2, water: 3, warm: 2, say: "likes damp soil and a little sun" }, lavender: { sun: 3, water: 1, warm: 2, say: "loves full sun and dry soil" }, ivy: { sun: 1, water: 2, warm: 1, say: "climbs cool, shady walls" },
    aloe: { sun: 2, water: 1, warm: 3, say: "stores water in its thick leaves" }, lettuce: { sun: 2, water: 3, warm: 1, say: "grows best in cool weather with damp soil" }, pine: { sun: 3, water: 2, warm: 1, say: "loves sun and doesn't mind the cold", n: "pine tree" },
    strawberry: { sun: 3, water: 2, warm: 2, say: "needs lots of sun to make sweet berries" }, orchid: { sun: 2, water: 2, warm: 3, say: "comes from warm, misty forests" }, rice: { sun: 3, water: 3, warm: 3, say: "grows in warm, sunny, flooded fields" }
  };
  const LV = { sun: ["shade", "some sun", "full sun"], water: ["a sip", "a cup", "a big soak"], warm: ["cool", "mild", "hot"] };
  const SIGN = { sun: ["The stem is long and pale, reaching for light.", "The leaves have brown scorch marks. Too much sun."], water: ["The leaves are dry and crispy.", "The leaves are yellow and the soil is soggy."], warm: ["The plant is shivering and won't grow. Too cold.", "The leaves have flopped in the heat."] };
  BP.run({
    key: "ggd", title: "Gherkin Garden", per: 3, grace: 9,
    how: [["☀️", "Set the light and water, then let a day pass."], ["🍃", "Read the leaves. They show what's wrong."], ["🔬", "Change one thing at a time, like a scientist."]],
    css: `.kn { display: grid; grid-template-columns: 74px repeat(3, 1fr); gap: 6px; align-items: center; margin-bottom: 8px; font-weight: 800; } .kn button { border: 0; border-radius: 12px; min-height: 44px; background: #fff; font: inherit; font-size: 15px; font-weight: 700; color: var(--navy); padding: 4px; } .kn button[aria-pressed="true"] { background: var(--butter); outline: 3px solid var(--navy); }`,
    round(R) {
      const hot = R.i === 2 || (R.level === 3 && R.i === 1), name = R.deal("plant", Object.keys(PL)), p = PL[name], keys = hot ? ["sun", "water", "warm"] : ["sun", "water"], days = [5, hot ? 10 : 8, 10][R.i], mass = ["moss", "mint", "lavender", "ivy", "lettuce", "rice"].includes(name), called = p.n || name;
      const v = { sun: 2, water: 2, warm: 2 }; let day = 0, grow = 0, sign = null;
      do keys.forEach(k => { v[k] = R.int(1, 3); }); while (keys.every(k => p[k] === v[k])); // it starts somewhere it isn't happy
      R.id = name + keys.map(k => v[k]).join("");
      function plant() {
        const h = 26 + grow * 40, top = 214 - h, sick = sign, leaf = sick && sick[0] === "water" ? (sick[1] ? "#DDCB74" : "#C9A98A") : sick && sick[0] === "sun" ? (sick[1] ? "#A9A56E" : "#D3E2B8") : sick ? "#A9B7A0" : "#8DB87A", droop = sick ? 16 : -10;
        const lean = sick && sick[0] === "sun" && !sick[1] ? 18 : 0;
        let s = `<path d="M170 214Q${170 + lean / 2} ${214 - h / 2} ${170 + lean} ${top}" fill="none" stroke="${N}" stroke-width="11" stroke-linecap="round"/><path d="M170 214Q${170 + lean / 2} ${214 - h / 2} ${170 + lean} ${top}" fill="none" stroke="${leaf}" stroke-width="6" stroke-linecap="round"/>`;
        for (let k = 0; k <= grow; k++) { const y = 200 - k * 34, x = 170 + lean * (214 - y) / h; [-1, 1].forEach(d => { s += `<path d="M${x} ${y}q${d * 16} ${droop - 8} ${d * 38} ${droop}q${-d * 14} 16 ${-d * 38} ${-droop}z" fill="${leaf}" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>`; if (sick && sick[0] === "sun" && sick[1]) s += `<circle cx="${x + d * 24}" cy="${y + droop - 2}" r="4" fill="#8A6F5E"/>`; }); }
        if (grow >= 3) s += name === "cucumber" ? BP.pkAt(150, 170, 44, {}) + BP.pkAt(196, 130, 40, {}) : [0, 72, 144, 216, 288].map(a => `<ellipse cx="170" cy="${top - 16}" rx="10" ry="15" transform="rotate(${a} 170 ${top})" fill="${{ tomato: "#D9776C", cactus: "#E3A79A", fern: "#C4DDB9", moss: "#C4DDB9", mint: "#CCBFDD", lavender: "#9A83B8", ivy: "#C4DDB9", aloe: "#E8A35E", lettuce: "#C4DDB9", pine: "#B98F6B", strawberry: "#D9776C", orchid: "#E3A7C0", rice: "#F0CF6B" }[name] || "#F6DE8D"}" stroke="${N}" stroke-width="3"/>`).join("") + `<circle cx="170" cy="${top}" r="9" fill="#C9A98A" stroke="${N}" stroke-width="3"/>`;
        return s;
      }
      const draw = () => R.svg(340, 268, `<rect width="340" height="268" fill="${["#C5D3DD", "#DCEBF5", "#F6EFD2"][v.sun - 1]}"/>${v.sun > 1 ? `<circle cx="54" cy="50" r="${v.sun === 3 ? 28 : 20}" fill="#F6DE8D" stroke="${N}" stroke-width="3.5"/>` : ""}${v.sun < 3 ? `<path d="M46 74q-14 0-14-13t16-13q6-14 22-10t17 13q15-2 15 11t-13 12z" fill="#fff" stroke="${N}" stroke-width="3.5"/>` : ""}` +
        plant() + `<path d="M112 210h116l-12 50h-92z" fill="#F2B8A0" stroke="${N}" stroke-width="4" stroke-linejoin="round"/><path d="M106 202h128v14H106z" fill="#D99B80" stroke="${N}" stroke-width="4"/>${sign && sign[0] === "water" && sign[1] ? `<path d="M116 202q8-10 18 0M200 202q8-10 18 0" fill="#A8CFE8" stroke="${N}" stroke-width="3"/>` : ""}` +
        `<text x="326" y="30" text-anchor="end" font-size="18" font-weight="800" fill="${N}">Day ${day}</text>${hot ? `<text x="326" y="54" text-anchor="end" font-size="15" font-weight="700" fill="${N}">${LV.warm[v.warm - 1]}</text>` : ""}`, `role="img" aria-label="A plant on day ${day}, size ${grow} of 3"`);
      const cap = { sun: "Light", water: "Water", warm: "Warmth" };
      R.ctl.innerHTML = keys.map(k => `<div class="kn"><span>${cap[k]}</span>${LV[k].map((t, j) => `<button type="button" data-k="${k}" data-v="${j + 1}" aria-pressed="${v[k] === j + 1}">${t}</button>`).join("")}</div>`).join("") + `<div class="acts"></div>`;
      const sync = () => R.ctl.querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-pressed", String(v[b.dataset.k] === +b.dataset.v)));
      R.ctl.querySelectorAll("[data-k]").forEach(b => b.addEventListener("click", () => { if (R.over) return; v[b.dataset.k] = +b.dataset.v; BP.sfx.tap(); sync(); draw(); }));
      R.button("Next day", () => {
        day++;
        const off = keys.filter(k => v[k] !== p[k]);
        if (!off.length) { sign = null; grow++; draw(); if (grow === 3) { const a = `The ${called} ${p.say}.`; R.win(R.i ? `It was ${mass ? called : BP.an(called)}! It ${p.say}.` : a, { star: day <= days }); } else { BP.sfx.good(); R.msg("Green and growing! Keep it the same."); } return; }
        const k = off[(day - 1) % off.length], hi = v[k] > p[k] ? 1 : 0; sign = [k, hi]; draw(); BP.sfx.no(); R.msg(SIGN[k][hi]);
        if (day === days - 1) R.offer();
      }, "butter");
      draw(); R.msg(R.i === 0 ? `This ${called} ${p.say}. Look after it!` : !hot ? "Mystery seed! Watch the leaves to find what it needs." : "Another mystery seed, and now you control the warmth too.");
      R.helper(() => { keys.forEach(k => { v[k] = p[k]; }); sync(); draw(); R.msg("This is what it needs. Let some days pass."); });
      R.sol = keys.map(k => [k, p[k]]);
    }
  });
})();
