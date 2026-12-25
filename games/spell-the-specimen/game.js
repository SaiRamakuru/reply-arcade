/* Spell the Specimen (Gherkin, ages 7 to 9): read the clue, then build the science word from letter tiles. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  // word, picture, clue, the bit worth remembering
  const W = [
    ["comet", "comet", "A ball of ice and dust with a long tail.", "A comet's tail points away from the sun."], ["fossil", "fossil", "A clue left in rock by something that lived long ago.", "Two letters s in the middle. Fossil."], ["planet", "planet", "A huge round world that goes around a star.", "Earth is a planet, and so is Mars."],
    ["magnet", "magnet", "It pulls on iron.", "Listen for mag, then net."], ["insect", "insect", "An animal with 6 legs.", "In, then sect. Six legs every time."], ["desert", "desert", "A place where it hardly ever rains.", "Desert has one s. Dessert, the sweet one, has two."],
    ["island", "island", "Land with water all around it.", "The s in island is silent."], ["forest", "forest", "A place packed with trees.", "For, then est. Forest."], ["rocket", "rocket", "It pushes gas down to fly up.", "Rock, then et. Rocket."],
    ["robot", "robot", "A machine that follows a program.", "Robot comes from a Czech word for hard work."], ["crystal", "crystal", "A solid with flat, shiny faces.", "The y in crystal sounds like a short i."], ["volcano", "volcano", "A mountain that can let out hot melted rock.", "Vol, can, o. Three beats."],
    ["octopus", "octopus", "A sea animal with 8 arms.", "Octo means 8."], ["rainbow", "rainbow", "Sunlight split into colors by rain.", "Rain and bow make one word."], ["gear", "gear", "A wheel with teeth.", "E and a team up in gear."], ["whale", "whale", "The biggest kind of animal in the sea.", "The h in whale is quiet."],
    ["quartz", "quartz", "A hard mineral found in sand.", "Q is nearly always followed by u."], ["zebra", "zebra", "A striped animal from Africa.", "Zebra ends with just an a."], ["dinosaur", "dinosaur", "A giant reptile from long ago.", "Dinosaur means terrible lizard."], ["umbrella", "umbrella", "It lets the rain slide off.", "Two letters l in umbrella."]
  ];
  BP.run({
    key: "sps", title: "Spell the Specimen", per: 4, grace: 1,
    how: [["🔎", "Read the clue and look at the specimen."], ["🔤", "Tap tiles to spell its name. Tap a letter to take it back."], ["✅", "Tap Check. Right letters stay put."]],
    css: `.sp { padding: 12px 10px 14px; min-height: 250px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; background: #F3E7D3; }
      .sp-card { width: 172px; background: #FFFDF8; border: 4px solid var(--navy); border-radius: 8px; padding: 14px 12px 10px; position: relative; } .sp-card::before { content: ""; position: absolute; left: 50%; top: -12px; width: 44px; height: 16px; margin-left: -22px; background: #A8CFE8; opacity: .85; transform: rotate(-3deg); } .sp-card svg { height: 118px; margin: 0 auto; }
      .sp-row { display: flex; gap: 5px; justify-content: center; } .sp-row button { width: 42px; max-width: calc((100vw - 90px) / 8); height: 50px; border-radius: 10px; border: 3px solid var(--navy); background: #fff; font-size: 27px; font-weight: 800; padding: 0; color: var(--navy); } .sp-row button.nx { background: #FFF6D2; } .sp-row button.ok { background: var(--sage); }
      .sp-t { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-bottom: 12px; } .sp-t button { width: 50px; height: 52px; border: 0; border-radius: 12px; background: #fff; box-shadow: 0 4px 0 rgba(62, 92, 118, .18); font-size: 27px; font-weight: 800; padding: 0; } .sp-t button:disabled { opacity: .25; }`,
    round(R) {
      const deck = BP.shuffle(W, BP.rng(77)), easy = deck.filter(w => w[0].length < 7), hard = deck.filter(w => w[0].length > 6), at = R.n - 1;
      const [word, pic, clue, tip] = R.i < 3 ? easy[(at * 3 + R.i) % easy.length] : hard[at % hard.length], len = word.length;
      const extra = R.mix([..."abcdefghilmnoprstuy"].filter(c => !word.includes(c))).slice(0, Math.min(10 - len, 1 + R.level)), tiles = R.mix([...word, ...extra]); let row = Array(len).fill(null), ok = Array(len).fill(false);
      R.stage.innerHTML = `<div class="sp"><div class="sp-card">${BP.pic(pic)}</div><div class="sp-row"></div></div>`;
      R.ctl.innerHTML = `<div class="sp-t">${tiles.map((c, k) => `<button type="button" data-t="${k}" aria-label="${c}">${c}</button>`).join("")}</div><div class="acts"></div>`;
      const rowEl = R.stage.querySelector(".sp-row"), tb = [...R.ctl.querySelectorAll("[data-t]")];
      function paint() {
        const nx = row.indexOf(null);
        rowEl.innerHTML = row.map((t, k) => `<button type="button" data-k="${k}" class="${ok[k] ? "ok" : k === nx ? "nx" : ""}" aria-label="${t === null ? "empty spot " + (k + 1) : tiles[t] + (ok[k] ? ", right" : ", tap to take back")}">${t === null ? "" : tiles[t]}</button>`).join("");
        rowEl.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { const k = +b.dataset.k; if (R.over || ok[k] || row[k] === null) return; row[k] = null; BP.sfx.tap(); paint(); }));
        tb.forEach((b, k) => { b.disabled = row.includes(k); });
      }
      tb.forEach((b, k) => b.addEventListener("click", () => { const nx = row.indexOf(null); if (R.over || nx < 0) return; row[nx] = k; BP.sfx.tap(); paint(); }));
      const check = () => {
        if (row.includes(null)) return R.msg("Fill every spot first.");
        ok = row.map((t, k) => tiles[t] === word[k]);
        if (ok.every(Boolean)) { paint(); return R.win(tip); }
        row = row.map((t, k) => (ok[k] ? t : null)); paint(); const n = ok.filter(Boolean).length;
        R.oops(n ? `${n} ${n === 1 ? "letter is" : "letters are"} in the right spot. Try the rest again.` : "None of those are in the right spot yet. Say the word slowly.");
      };
      R.button("Check", check, "butter"); R.button("Say it", () => BP.say(word), "quiet");
      paint(); R.msg(clue);
      R.helper(() => { const nx = ok.indexOf(false); row = row.map((t, k) => (ok[k] ? t : null)); const used = new Set(row.filter(t => t !== null)); row[nx] = tiles.findIndex((c, k) => c === word[nx] && !used.has(k)); ok[nx] = true; for (let k = nx + 1; k < len; k++) if (!ok[k]) { used.add(row[k - 1]); row[k] = tiles.findIndex((c, q) => c === word[k] && !used.has(q) && !row.includes(q)); } ok = ok.map(() => false); paint(); R.msg("There it is. Tap Check."); });
      R.sol = word;
    }
  });
})();
