/* Word Parts Lab (Dill, ages 10 to 12): science words are built from old Greek and Latin parts. Join them, then decode new ones. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const P = { geo: "earth", bio: "life", photo: "light", thermo: "heat", astro: "star", hydro: "water", micro: "very small", tele: "far away", therm: "heat", dino: "terrible", tri: "three", carni: "meat", herbi: "plant", graphy: "writing or drawing", logy: "study of", meter: "measure", scope: "look at", naut: "sailor", saur: "lizard", sphere: "ball", ceratops: "horned face", vore: "eater", synthesis: "putting together", hemi: "half", baro: "pressure", chrono: "time", electro: "electricity", magnet: "magnet", sub: "under", marine: "sea", inter: "between", stellar: "star", eco: "home", system: "parts that work together", centi: "hundredth" };
  // first part, second part, what the word means, how it is said
  const W = [["geo", "logy", "the study of Earth and its rocks"], ["bio", "logy", "the study of living things"], ["geo", "graphy", "describing places on Earth"], ["thermo", "meter", "a tool that measures heat"], ["micro", "scope", "a tool for looking at tiny things"], ["tele", "scope", "a tool for looking at faraway things"], ["astro", "naut", "someone who travels in space"],
    ["dino", "saur", "a huge reptile from long ago"], ["photo", "graphy", "making pictures with light"], ["hemi", "sphere", "half of a globe"], ["bio", "sphere", "every part of Earth where things live"], ["hydro", "sphere", "all the water on Earth"], ["carni", "vore", "an animal that eats meat"], ["herbi", "vore", "an animal that eats plants"],
    ["photo", "synthesis", "how plants make food using light"], ["baro", "meter", "a tool that measures air pressure"], ["hydro", "logy", "the study of water"], ["sub", "marine", "a ship that travels under the sea"], ["inter", "stellar", "between the stars"], ["eco", "system", "living things and the place they share"], ["chrono", "meter", "a very exact clock"], ["tri", "ceratops", "a dinosaur with three horns"], ["electro", "magnet", "a magnet that runs on electricity"], ["centi", "meter", "one hundredth of a meter"]];
  const HUE = ["#F6DE8D", "#A8CFE8"];
  BP.run({
    key: "wpl", title: "Word Parts Lab", per: 5, grace: 1,
    how: [["🧪", "Every big science word is made of parts."], ["🧩", "Tap a yellow start and a blue end that fit the meaning."], ["🔓", "Then use the parts to crack new words."]],
    css: `.wp { min-height: 214px; padding: 14px 12px; display: flex; flex-direction: column; justify-content: center; gap: 14px; align-items: center; background: #E9EEF3; } .wp-w { display: flex; justify-content: center; gap: 0; max-width: 100%; }
      .wp-b { min-width: 104px; min-height: 66px; padding: 8px 12px; border: 4px solid var(--navy); display: flex; flex-direction: column; align-items: center; justify-content: center; font-weight: 800; font-size: 25px; line-height: 1.1; background: #fff; } .wp-b small { font-size: 14px; font-weight: 700; margin-top: 3px; text-align: center; } .wp-b:first-child { border-radius: 16px 0 0 16px; border-right-width: 2px; } .wp-b:last-child { border-radius: 0 16px 16px 0; border-left-width: 2px; } .wp-b.e { border-style: dashed; color: #7D97AC; }
      .wp-m { font-size: 19px; font-weight: 700; text-align: center; margin: 0; max-width: 300px; } .wp-g { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; } .wp-g button { border: 0; border-radius: 14px; min-height: 50px; font-weight: 800; font-size: 20px; line-height: 1.1; box-shadow: 0 4px 0 rgba(62, 92, 118, .16); padding: 4px 8px; } .wp-g small { display: block; font-size: 14px; font-weight: 700; } .wp-g button[aria-pressed="true"] { outline: 4px solid var(--navy); outline-offset: -2px; }`,
    round(R) {
      const deck = BP.shuffle(W, R.setRnd), [a, b, mean] = deck[R.i], word = a + b, cap = word[0].toUpperCase() + word.slice(1), hint = R.level === 1 && R.i < 3;
      const box = (p, k, on) => `<span class="wp-b${on ? "" : " e"}" style="background:${on ? HUE[k] : "#fff"}">${on ? p : k ? "end" : "start"}${on ? `<small>${P[p]}</small>` : ""}</span>`;
      const draw = (x, y, m) => { R.stage.innerHTML = `<div class="wp"><div class="wp-w">${box(x || a, 0, !!x)}${box(y || b, 1, !!y)}</div><p class="wp-m">${m}</p></div>`; };
      const finish = () => { draw(a, b, `<b>${word}</b><br>${mean}`); R.win(`${cap} means ${mean}.`); };
      if (R.i < 3) { // build the word from its meaning
        const starts = R.mix([a, ...R.mix([...new Set(W.map(w => w[0]))].filter(p => p !== a && P[p] !== P[a] && !W.some(w => w[0] === p && w[1] === b && w[2] === mean))).slice(0, 2)]), ends = R.mix([b, ...R.mix([...new Set(W.map(w => w[1]))].filter(p => p !== b)).slice(0, 2)]);
        let x = null, y = null; const goal = mean[0].toUpperCase() + mean.slice(1); draw(null, null, goal);
        R.ctl.innerHTML = `<div class="wp-g">${[0, 1, 2].map(k => [[starts[k], 0], [ends[k], 1]].map(([p, q]) => `<button type="button" data-p="${p}" data-q="${q}" aria-pressed="false" style="background:${HUE[q]}">${p}${hint ? `<small>${P[p]}</small>` : ""}</button>`).join("")).join("")}</div>`;
        const bs = [...R.ctl.querySelectorAll("button")];
        const pick = el => { const q = +el.dataset.q; bs.filter(z => +z.dataset.q === q).forEach(z => z.setAttribute("aria-pressed", String(z === el))); if (q) y = el.dataset.p; else x = el.dataset.p; BP.sfx.tap(); draw(x, y, goal); if (x && y) test(); };
        const test = () => {
          if (x === a && y === b) return finish();
          const bad = x !== a ? x : y; R.oops(`${bad[0].toUpperCase() + bad.slice(1)} means ${P[bad]}. That's not it.`);
          if (x !== a) x = null; if (y !== b) y = null; bs.forEach(z => { if (z.getAttribute("aria-pressed") === "true" && z.dataset.p !== x && z.dataset.p !== y) z.setAttribute("aria-pressed", "false"); }); draw(x, y, goal);
        };
        bs.forEach(el => el.addEventListener("click", () => { if (!R.over) pick(el); }));
        R.msg(`Build a word that means ${mean}.`);
        R.helper(() => { x = a; y = b; finish(); }); R.sol = [a, b];
      } else { // crack a new word from its parts
        draw(a, b, `<b>${word}</b>`); const no = R.mix(deck.slice(5).filter(w => w[0] !== a || w[1] !== b)).filter(w => w[2] !== mean), near = no.filter(w => w[0] === a || w[1] === b), list = [...near, ...no].filter((w, k, l) => l.indexOf(w) === k).slice(0, 2).map(w => w[2]);
        R.msg(`What does ${word} mean?`);
        R.choices(R.mix([mean, ...list]).map(m => ({ v: m, html: m })), (v, el) => { if (v === mean) finish(); else { el.classList.add("no"); R.oops(`${a[0].toUpperCase() + a.slice(1)} means ${P[a]}, and ${b} means ${P[b]}.`); } }, "one");
        R.helper(finish); R.sol = mean;
      }
    }
  });
})();
