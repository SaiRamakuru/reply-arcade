/* Dress the Dill (Sprout, ages 4 to 6): read the weather and the thermometer, then dress for it. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, s = `stroke="${N}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  // clothes are drawn over the pickle in its own 64 x 64 box
  const IT = {
    sunhat: ["sun hat", `<ellipse cx="32" cy="14" rx="26" ry="5" fill="#F6DE8D" ${s}/><path d="M18 14q0-14 14-14t14 14z" fill="#F6DE8D" ${s}/>`],
    woolhat: ["woolly hat", `<path d="M16 17q0-17 16-17t16 17z" fill="#D9776C" ${s}/><rect x="14" y="13" width="36" height="7" rx="3.5" fill="#fff" ${s}/><circle cx="32" cy="-2" r="4.5" fill="#fff" ${s}/>`],
    hood: ["rain hat", `<path d="M15 17q0-17 17-17t17 17l6 4H9z" fill="#F0CF6B" ${s}/>`],
    tee: ["T-shirt", `<path d="M17 38l-7 4 3 7 4-2v8h30v-8l4 2 3-7-7-4q-15 6-30 0z" fill="#A8CFE8" ${s}/>`],
    coat: ["puffy coat", `<path d="M17 37l-9 6 3 11 6-2v7h30v-7l6 2 3-11-9-6q-15 6-30 0z" fill="#D9776C" ${s}/><path d="M17 46h30M17 53h30M32 40v19" fill="none" ${s}/>`],
    raincoat: ["raincoat", `<path d="M17 37l-8 6 3 10 5-2v9h30v-9l5 2 3-10-8-6q-15 6-30 0z" fill="#F0CF6B" ${s}/><circle cx="32" cy="46" r="1.6" fill="${N}"/><circle cx="32" cy="53" r="1.6" fill="${N}"/>`],
    sandals: ["sandals", `<path d="M17 62h13M34 62h13" stroke="${N}" stroke-width="4.5" stroke-linecap="round"/><path d="M20 61q3-5 7 0M37 61q3-5 7 0" fill="none" ${s}/>`],
    boots: ["snow boots", `<path d="M17 52h13v11H14q0-5 3-5zM34 52h13v6q3 0 3 5H34z" fill="#C9A98A" ${s}/><path d="M16 52h15M33 52h15" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`],
    wellies: ["rain boots", `<path d="M17 50h13v13H14q0-5 3-5zM34 50h13v8q3 0 3 5H34z" fill="#8DB87A" ${s}/>`],
    shades: ["sunglasses", `<rect x="18" y="19" width="12" height="9" rx="4" fill="${N}"/><rect x="34" y="19" width="12" height="9" rx="4" fill="${N}"/><path d="M30 22h4" ${s}/>`],
    mittens: ["mittens", `<path d="M5 40q-4 8 2 10t6-8zM59 40q4 8-2 10t-6-8z" fill="#CCBFDD" ${s}/>`],
    umbrella: ["umbrella", `<path d="M56 50V16" ${s}/><path d="M36 18Q38 0 56 0t20 18q-5-5-10 0-5-5-10 0-5-5-10 0-5-5-10 0z" fill="#A8CFE8" ${s}/>`]
  };
  const SLOTS = [["sunhat", "woolhat", "hood"], ["tee", "coat", "raincoat"], ["sandals", "boots", "wellies"], ["shades", "mittens", "umbrella"]];
  const W = {
    hot: { t: "It's hot and sunny!", c: 32, sky: "#CFE6F2", wear: { sunhat: 1, tee: 1, sandals: 1, shades: 1 }, win: "Light clothes keep you cool, and shade keeps the sun off.", art: `<circle cx="60" cy="54" r="26" fill="#F6DE8D" ${s}/><path d="M60 12v10M60 86v10M18 54h10M92 54h10M30 24l8 8M90 24l-8 8M30 84l8-8" ${s}/>` },
    rain: { t: "It's raining!", c: 13, sky: "#C5D3DD", wear: { hood: 1, raincoat: 1, wellies: 1, umbrella: 1 }, win: "Rain clothes are waterproof, so the water rolls off.", art: `<path d="M30 60q-14 0-14-14t16-14q6-16 24-12t18 14q16-2 16 12t-14 14z" fill="#fff" ${s}/>${[30, 52, 74, 140, 250, 290].map((x, k) => `<path d="M${x} ${74 + k * 12}l-5 14" stroke="#6FA3CF" stroke-width="4" stroke-linecap="round"/>`).join("")}` },
    snow: { t: "It's snowing!", c: -4, sky: "#D5DFE8", wear: { woolhat: 1, coat: 1, boots: 1, mittens: 1 }, win: "Thick clothes trap warm air close to you.", art: [[30, 40], [70, 90], [40, 150], [100, 30], [240, 60], [290, 30], [250, 140], [300, 110]].map(p => `<path d="M${p[0]} ${p[1] - 9}v18M${p[0] - 8} ${p[1] - 5}l16 10M${p[0] + 8} ${p[1] - 5}l-16 10" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`).join("") },
    wind: { t: "Rain and a strong wind! What would the wind do to an umbrella?", c: 10, sky: "#BFCBD5", wear: { hood: 1, raincoat: 1, wellies: 1 }, win: "Strong wind flips umbrellas, so the coat does the job.", art: `<path d="M10 40h70q14 0 14-12t-12-12M10 62h110q14 0 14 12t-12 12M10 86h60M230 130h70q14 0 14-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${[150, 250, 290].map((x, k) => `<path d="M${x} ${40 + k * 40}l-18 8" stroke="#6FA3CF" stroke-width="4" stroke-linecap="round"/>`).join("")}` },
    bright: { t: "Snowy, but the sun is very bright. What helps your eyes?", c: -2, sky: "#CFE6F2", wear: { woolhat: 1, coat: 1, boots: 1, shades: 1 }, win: "Snow bounces sunlight into your eyes. Shades help!", art: `<circle cx="60" cy="50" r="24" fill="#F6DE8D" ${s}/><path d="M60 10v10M20 50h10M90 50h10M32 22l7 7M88 22l-7 7" ${s}/>` }
  };
  const BADFIT = { sunhat: "A sun hat won't keep the weather off today.", woolhat: "A woolly hat is too hot for this.", hood: "A rain hat? Look at the sky again.", tee: "Brr! A T-shirt is too thin for this.", coat: "Phew! A puffy coat is not right for this.", raincoat: "A raincoat? Look at the sky again.", sandals: "Sandals? Cold, wet toes!", boots: "Snow boots? There's no snow today.", wellies: "Rain boots? There are no puddles today.", shades: "Sunglasses? The sun isn't out.", mittens: "Mittens? Think about what you need most.", umbrella: "The umbrella won't help here." };
  BP.run({
    key: "dtd", title: "Dress the Dill", per: 4, grace: 1,
    how: [["🌡️", "Look at the sky and the thermometer."], ["👕", "Tap one thing from each column. Tap again to take it off."], ["🚪", "Ready? Send Dill outside."]],
    css: `.wd { display: grid; grid-template-columns: repeat(4, 1fr); grid-auto-flow: column; grid-template-rows: repeat(3, 58px); gap: 6px; margin-bottom: 10px; } .wd button { border: 3px solid #fff; border-radius: 14px; background: #fff; padding: 2px; } .wd button svg { width: 100%; height: 100%; } .wd button[aria-pressed="true"] { background: #E4EFDC; border-color: var(--navy); }`,
    round(R) {
      const base = BP.shuffle(["hot", "rain", "snow"], R.setRnd), tw = BP.shuffle(["wind", "bright"], R.setRnd)[0];
      const key = [...base, tw][R.i], w = W[key], on = [null, null, null, null];
      const lvl = (w.c + 15) / 55, ground = key === "snow" || key === "bright" ? "#fff" : key === "hot" ? "#F3E3B8" : "#A9C79A";
      const draw = face => R.svg(340, 228, `<rect width="340" height="228" fill="${w.sky}"/>${w.art}<path d="M0 196q170-22 340 0v32H0z" fill="${ground}" ${s}/>` +
        `<g><rect x="302" y="18" width="16" height="112" rx="8" fill="#fff" ${s}/><circle cx="310" cy="140" r="15" fill="#D9776C" ${s}/><rect x="306" y="${(126 - lvl * 100).toFixed(1)}" width="8" height="${(lvl * 100 + 8).toFixed(1)}" fill="#D9776C"/><text x="310" y="172" text-anchor="middle" font-size="15" font-weight="800" fill="${N}">${w.c}°C</text><text x="310" y="188" text-anchor="middle" font-size="13" font-weight="700" fill="${N}">${Math.round(w.c * 9 / 5 + 32)}°F</text></g>` +
        `<g transform="translate(76 22) scale(2.9)">${BP.pkG({ face })}${on[2] ? IT[on[2]][1] : ""}${on[1] ? IT[on[1]][1] : ""}${on[3] ? IT[on[3]][1] : ""}${on[0] ? IT[on[0]][1] : ""}</g>`, `role="img" aria-label="${w.t} ${w.c} degrees"`);
      draw(); R.msg(w.t);
      R.ctl.innerHTML = `<div class="wd">${SLOTS.map(c => c.map(k => `<button type="button" data-k="${k}" aria-pressed="false" aria-label="${IT[k][0]}"><svg viewBox="${{ umbrella: "32 -4 48 58", mittens: "8 30 48 28", shades: "12 12 40 24" }[k] || (SLOTS[0].includes(k) ? "2 -8 60 32" : SLOTS[1].includes(k) ? "4 32 56 32" : "8 44 48 22")}">${k === "mittens" ? `<path d="M17 36q0-4 4.5-4t4.5 4v5q4-4 5-1t-3 8q-2 4-6.5 4t-4.5-4zM47 36q0-4-4.5-4T38 36v5q-4-4-5-1t3 8q2 4 6.5 4t4.5-4z" fill="#CCBFDD" ${s}/>` : IT[k][1]}</svg></button>`).join("")).join("")}</div>`;
      const bs = [...R.ctl.querySelectorAll("[data-k]")], sync = () => { bs.forEach(b => b.setAttribute("aria-pressed", String(on.includes(b.dataset.k)))); draw(); };
      bs.forEach(b => b.addEventListener("click", () => { if (R.over) return; const k = b.dataset.k, c = SLOTS.findIndex(x => x.includes(k)); on[c] = on[c] === k ? null : k; BP.sfx.tap(); if (on[c]) BP.say(IT[k][0]); sync(); }));
      R.button("Go outside", () => {
        const bad = on.find(k => k && !w.wear[k]), miss = SLOTS.findIndex((c, k) => !on[k] && c.some(x => w.wear[x]));
        if (bad) { draw("sad"); return R.oops(key === "wind" && bad === "umbrella" ? "Whoosh! The wind flipped the umbrella." : key === "bright" && bad === "mittens" ? "Good for hands, but the snow is so bright! What helps your eyes?" : BADFIT[bad]); }
        if (miss >= 0) return R.oops(["What about your head?", "You need something on your body.", "Bare feet? Pick some shoes.", "One more thing would help today."][miss]);
        R.win(w.win);
      });
      R.helper(() => { SLOTS.forEach((c, k) => { on[k] = c.find(x => w.wear[x]) || null; }); sync(); R.msg("This works. Tap Go outside!"); });
      R.sol = () => SLOTS.map(c => c.find(x => w.wear[x])).filter(Boolean).map(k => bs.find(b => b.dataset.k === k));
    }
  });
})();
