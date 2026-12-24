/* Element Speller (Dill, ages 10 to 12): spell everyday words with the symbols of the chemical elements. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const E = "H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminum,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,Cs Cesium,Ba Barium".split(",").map((s, k) => { const [y, n] = s.split(" "); return { y, n, z: k + 1 }; });
  const EX = { W: { y: "W", n: "Tungsten", z: 74 }, U: { y: "U", n: "Uranium", z: 92 }, Au: { y: "Au", n: "Gold", z: 79 }, Ra: { y: "Ra", n: "Radium", z: 88 }, Ho: { y: "Ho", n: "Holmium", z: 67 }, Pt: { y: "Pt", n: "Platinum", z: 78 } }, T = {}; E.forEach(e => { T[e.y] = e; }); Object.assign(T, EX);
  // three-letter words, then longer ones, then the long ones
  const EASY = ["cow", "sun", "fin", "bun", "win", "ship", "fish", "coin", "lion", "cub", "bus"], MID = ["snow", "brain", "bacon", "phone", "snack", "nacho", "clock", "cash", "scone", "spoon", "nine", "hippo"], LONG = ["banana", "cuckoo", "physics", "genius", "pirate", "bison", "cousin"];
  const FACT = { C: "Carbon is in every living thing.", O: "You breathe in oxygen every second.", S: "Matches and volcanoes both use sulfur.", N: "Most of the air is nitrogen.", He: "Helium makes balloons float.", K: "Bananas are rich in potassium.", Na: "Table salt has sodium in it.", Ca: "Calcium keeps bones strong.", Cu: "Many wires are made of copper.", H: "The sun is mostly hydrogen.", W: "The symbol W comes from wolfram, another name for tungsten.", I: "Your body needs a tiny bit of iodine.", F: "Many toothpastes have fluoride, made from fluorine.", U: "Uranium was named after the planet Uranus.", Ni: "Some coins have nickel in them.", Co: "Cobalt can make glass deep blue." };
  FACT.S = "Sulfur is the yellow stuff around some volcanoes.";
  const split = w => { const out = [], go = (i, p) => { if (i === w.length) return out.push(p); for (const n of [2, 1]) { const y = w[i].toUpperCase() + w.slice(i + 1, i + n); if (i + n <= w.length && T[y]) go(i + n, [...p, y]); } }; go(0, []); return out; };
  const HUE = z => ["#F2B8A0", "#A8CFE8", "#F6DE8D", "#A9C79A", "#CCBFDD"][z % 5];
  const cell = (y, cls, at) => `<button type="button" class="es-c ${cls || ""}" ${at} aria-label="${T[y].n}, ${y}" style="background:${HUE(T[y].z)}"><i>${T[y].z}</i><b>${y}</b><small>${T[y].n}</small></button>`;
  BP.run({
    key: "esp", title: "Element Speller", per: 4, grace: 1,
    how: [["⚛️", "Every element has a symbol of one or two letters."], ["🔤", "Tap symbols in order to spell the word."], ["🧪", "Some words can be spelled in more than one way."]],
    css: `.es { background: #E9EEF3; padding: 14px 10px; min-height: 214px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; } .es-w { font-size: 34px; font-weight: 800; letter-spacing: .1em; line-height: 1; } .es-w span { color: #9FB3C2; } .es-r { display: flex; gap: 5px; justify-content: center; min-height: 82px; }
      .es-c { position: relative; width: 74px; height: 76px; border: 3px solid var(--navy); border-radius: 8px; padding: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1; overflow: hidden; } .es-c i { position: absolute; left: 6px; top: 5px; font: 700 13px/1 var(--f-round); } .es-c b { font-size: 29px; margin-top: 8px; } .es-c small { font-size: 11.5px; font-weight: 700; margin-top: 5px; } .es-r .es-c { max-width: calc((100vw - 90px) / 6); } .es-r small { display: none; }
      .es-t { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; } .es-t .es-c { width: 100%; height: 70px; border: 0; box-shadow: 0 4px 0 rgba(62, 92, 118, .18); }`,
    round(R) {
      const bank = [EASY, MID, MID, LONG][R.i], pick = BP.shuffle(bank, BP.rng(R.i === 0 ? 5 : R.i === 3 ? 9 : 7)), word = pick[((R.n - 1) * (R.i === 1 || R.i === 2 ? 2 : 1) + (R.i === 2 ? 1 : 0)) % pick.length], ways = split(word), best = ways.slice().sort((a, b) => a.length - b.length)[0];
      const pool = R.mix(Object.keys(T).filter(y => !best.includes(y) && (R.level > 1 ? [...word].some(c => y.toLowerCase().includes(c)) : true) && T[y].n.length < 11)), want = 8, uniq = [...new Set(best)], tiles = R.mix([...uniq, ...pool.slice(0, want - uniq.length)]); let got = [];
      const made = () => got.join("").toLowerCase();
      function paint() {
        const n = made().length;
        R.stage.innerHTML = `<div class="es"><div class="es-w" aria-label="${word}">${word.slice(0, n).toUpperCase()}<span>${word.slice(n).toUpperCase()}</span></div><div class="es-r">${got.map((y, k) => cell(y, "", `data-x="${k}"`)).join("")}</div></div>`;
        const l = R.stage.querySelectorAll("[data-x]"); l.forEach(b => b.addEventListener("click", () => { if (R.over || +b.dataset.x !== got.length - 1) return; got.pop(); BP.sfx.tap(); paint(); }));
      }
      const add = y => {
        const w = made() + y.toLowerCase();
        if (!word.startsWith(w)) return R.oops(`${T[y].n} is ${[...y].join(", ")}. The next letter is ${word[made().length]}.`);
        got.push(y); BP.sfx.pop(); paint();
        if (w === word) { const f = got.find(q => FACT[q]); return R.win(`${FACT[f] || "Every word you spelled is made of real elements."}${ways.length > 1 ? ` This word has ${ways.length} spellings.` : ""}`); }
        if (!split(word.slice(w.length)).length) { got.pop(); paint(); return R.oops("That leaves letters no element can spell. Try another start."); }
        BP.say(T[y].n + ".");
      };
      R.ctl.innerHTML = `<div class="es-t">${tiles.map(y => cell(y, "", `data-y="${y}"`)).join("")}</div>`;
      R.ctl.querySelectorAll("[data-y]").forEach(b => b.addEventListener("click", () => { if (!R.over) add(b.dataset.y); }));
      paint(); R.msg(`Spell ${word} with element symbols.`);
      R.helper(() => { got = []; const go = k => { if (k < best.length) { add(best[k]); R.later(() => go(k + 1), 700); } }; go(0); });
      R.sol = best;
    }
  });
})();
