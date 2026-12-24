/* Stack-a-Pickle (Gherkin, ages 7 to 9): answer a science question to win a crate, then drop it so the tower balances. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  // question, right answer, two wrong answers
  const Q = [
    ["Which planet do we live on?", "Earth", "Mars", "Venus"], ["What do plants need to make food?", "Sunlight", "Moonlight", "Music"], ["How many legs does an insect have?", "6", "8", "4"], ["How many legs does a spider have?", "8", "6", "10"],
    ["What is ice made of?", "Water", "Glass", "Salt"], ["Which is the biggest planet?", "Jupiter", "Earth", "Mars"], ["What pulls things down to the ground?", "Gravity", "Wind", "Light"], ["Which animal is a mammal?", "Whale", "Shark", "Frog"],
    ["What does a caterpillar turn into?", "Butterfly", "Beetle", "Bee"], ["Which part of a plant drinks water?", "Roots", "Petals", "Fruit"], ["What gas do we need to breathe in?", "Oxygen", "Helium", "Neon"], ["What is a baby frog called?", "Tadpole", "Cub", "Chick"],
    ["Which one is a star?", "The Sun", "The Moon", "Mars"], ["What do bees make?", "Honey", "Milk", "Silk"], ["What do we call frozen rain that falls as balls?", "Hail", "Fog", "Dew"], ["Which organ pumps your blood?", "Heart", "Lungs", "Stomach"],
    ["Which organ do you breathe with?", "Lungs", "Heart", "Brain"], ["What is the Moon mostly made of?", "Rock", "Cheese", "Ice"], ["What color do blue and yellow paint make?", "Green", "Purple", "Orange"], ["Which animal lays eggs?", "Penguin", "Dolphin", "Bat"],
    ["What do you call an animal that eats only plants?", "Herbivore", "Carnivore", "Omnivore"], ["Which is a solid?", "Brick", "Milk", "Steam"], ["Which is a liquid?", "Juice", "Stone", "Air"], ["Which is a gas?", "Air", "Sand", "Oil"],
    ["What happens to water at 100°C?", "It boils", "It freezes", "Nothing"], ["What happens to water at 0°C?", "It freezes", "It boils", "Nothing"], ["Which planet has the famous rings?", "Saturn", "Mars", "Mercury"], ["How long does Earth take to go round the Sun?", "A year", "A day", "A month"],
    ["How long does Earth take to spin once?", "A day", "A week", "A year"], ["Which dinosaur had three horns?", "Triceratops", "T. rex", "Stegosaurus"], ["What do we call a scientist who studies fossils?", "Paleontologist", "Astronaut", "Dentist"], ["Which material lets light through?", "Glass", "Wood", "Metal"],
    ["What makes a shadow?", "Blocked light", "Cold air", "Loud sound"], ["Which sense uses your tongue?", "Taste", "Smell", "Sight"], ["Where do polar bears live?", "The Arctic", "Antarctica", "The desert"], ["Where do most penguins live?", "The south", "The north", "The jungle"],
    ["What covers most of Earth?", "Water", "Sand", "Forest"], ["What comes out of a volcano?", "Lava", "Honey", "Snow"], ["Which animal sleeps through winter?", "Hedgehog", "Horse", "Goldfish"], ["What do we call a group of stars that makes a picture?", "Constellation", "Rainbow", "Tornado"],
    ["What do your bones make together?", "Skeleton", "Muscle", "Skin"], ["Which force slows a sliding sock?", "Friction", "Magnetism", "Sunlight"], ["What do we call a baby plant?", "Seedling", "Acorn", "Pebble"], ["Which tool makes tiny things look bigger?", "Microscope", "Thermometer", "Compass"],
    ["Which tool tells you how hot it is?", "Thermometer", "Ruler", "Scale"], ["Which tool points north?", "Compass", "Clock", "Magnifier"], ["A cucumber in salty water becomes a...", "Pickle", "Melon", "Pea"], ["Which one can you recycle?", "Glass jar", "Banana peel", "Snowman"],
    ["Which planet is closest to the Sun?", "Mercury", "Neptune", "Earth"], ["Which planet looks red?", "Mars", "Neptune", "Saturn"], ["What does a thirsty plant do?", "It droops", "It sings", "It jumps"], ["Which animal breathes with gills?", "Fish", "Whale", "Duck"],
    ["What is steam made of?", "Water", "Smoke", "Sand"], ["Which one is a reptile?", "Snake", "Frog", "Mouse"], ["Which one is an amphibian?", "Frog", "Lizard", "Penguin"], ["What protects your brain?", "Skull", "Ribs", "Knee"],
    ["What protects your heart and lungs?", "Ribs", "Skull", "Toes"], ["What do we call animals that hunt other animals?", "Predators", "Prey", "Plants"], ["Which material sticks to a magnet?", "Iron", "Wood", "Plastic"], ["What do seeds need to start growing?", "Water", "Paint", "Noise"],
    ["What carries pollen from flower to flower?", "Bees", "Snails", "Moles"], ["Which season comes after winter?", "Spring", "Autumn", "Summer"], ["What melts when it gets warm?", "Ice", "Rock", "Wood"], ["Which one floats?", "Cork", "Coin", "Stone"],
    ["What do we call a scientist who studies stars?", "Astronomer", "Baker", "Botanist"], ["Which bird can't fly?", "Ostrich", "Robin", "Eagle"], ["What is the center of an atom called?", "Nucleus", "Shell", "Crust"], ["Which travels faster?", "Light", "Sound", "A racing car"],
    ["What do we call water falling from clouds?", "Rain", "Lava", "Steam"], ["Which animal makes silk?", "Silkworm", "Ladybug", "Snail"], ["What is the hard outside of an insect for?", "Protection", "Singing", "Eating"], ["What does a barometer measure?", "Air pressure", "Weight", "Length"]
  ];
  /* and some made from numbers, so the pile of questions stays high */
  const add = (q, a, x) => { const w = [...new Set([a + x, a - x, a + 1, a - 1])].filter(v => v > 0 && v !== a); Q.push([q, String(a), String(w[0]), String(w[1])]); };
  [["ants", 6], ["spiders", 8], ["dogs", 4], ["owls", 2], ["cows", 4]].forEach(([n, l]) => [2, 3, 4, 5].forEach(k => add(`How many legs do ${k} ${n} have?`, k * l, l)));
  [["triangles", 3], ["squares", 4], ["hexagons", 6]].forEach(([n, l]) => [2, 3, 4].forEach(k => add(`How many corners do ${k} ${n} have?`, k * l, l)));
  [2, 3, 4].forEach(k => { add(`How many days are in ${k} weeks?`, k * 7, 7); add(`How many wheels do ${k} tricycles have?`, k * 3, 3); });
  [[1, 60], [2, 120], [3, 180]].forEach(([k, a]) => Q.push([`How many minutes are in ${k} ${k > 1 ? "hours" : "hour"}?`, String(a), String(a + 40), String(a / 2)]));
  [[1, 100], [2, 200], [3, 300]].forEach(([k, a]) => Q.push([`How many centimeters are in ${k} ${k > 1 ? "meters" : "meter"}?`, String(a), String(a / 10), String(a * 10)]));
  const BASE = 262, CW = 340, BH = 34;
  BP.run({
    key: "sap", title: "Stack-a-Pickle", per: 3, grace: 2,
    how: [["❓", "Answer right for a wide crate. Miss it and the crate is narrow."], ["👇", "Tap the scene to drop the crate."], ["⚖️", "Keep the weight over the middle, or it topples."]],
    round(R) {
      const goal = 3 + R.i, qs = Array.from({ length: 12 }, () => R.deal("q", Q, x => x[0])); let qi = 0, blocks = [], cur = null, t = 0, falling = [], state = "ask";
      const colors = ["#F2B8A0", "#A8CFE8", "#F6DE8D", "#A9C79A", "#CCBFDD"];
      const svg = R.svg(CW, 300, `<rect width="340" height="300" fill="#E9F3F8"/><path d="M0 ${BASE + 14}h340v40H0z" fill="#A9C79A" stroke="${N}" stroke-width="4"/><rect x="110" y="${BASE}" width="120" height="16" rx="4" fill="#C9A98A" stroke="${N}" stroke-width="4"/><path d="M14 ${BASE - goal * BH + 4}h312" stroke="#D9776C" stroke-width="4" stroke-dasharray="10 8"/><text x="20" y="${BASE - goal * BH - 6}" font-size="15" font-weight="800" fill="${N}">Reach this line</text><g id="g"></g>`, `style="cursor:pointer"`);
      const g = svg.querySelector("#g");
      const crate = (b, tilt) => `<g transform="translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(tilt || 0).toFixed(1)})"><rect x="${-b.w / 2}" y="${-BH}" width="${b.w}" height="${BH}" rx="5" fill="${b.c}" stroke="${N}" stroke-width="3.5"/>${b.w > 60 ? BP.pkAt(0, -3, 27, { face: tilt ? "wow" : "smile" }) : ""}</g>`;
      const paint = () => { g.innerHTML = blocks.map(b => crate(b)).join("") + falling.map(b => crate(b, b.a)).join("") + (cur ? `<path d="M${cur.x} 0V${cur.y - BH}" stroke="${N}" stroke-width="3"/>` + crate(cur) : ""); };
      function ask() {
        state = "ask"; cur = null; const [q, a, b, c] = qs[qi++ % qs.length];
        R.msg(q); paint();
        R.choices(R.mix([a, b, c]).map(v => ({ v, html: v })), v => { const ok = v === a; if (ok) BP.sfx.good(); else BP.sfx.no(); R.ctl.innerHTML = ""; R.button("Drop it", drop, "butter"); hang(ok ? 92 : 50, ok ? "Yes! A wide crate. Drop it on the tower." : `The answer is ${a}. You get a narrow crate this time.`); }, "words");
        R.sol = a;
      }
      function hang(w, line) { cur = { x: 170, y: 52, w, c: colors[blocks.length % 5] }; t = R.rnd() * 6; state = "hang"; R.msg(line); R.sol = null; }
      function drop() { if (state !== "hang" || R.over) return; state = "fall"; }
      svg.addEventListener("click", drop);
      // the first block whose load above it (centre of mass) is not over it gives way
      const unstable = () => { const sup = [{ x: 170, w: 120 }, ...blocks]; for (let k = 0; k < blocks.length; k++) { const up = blocks.slice(k), m = up.reduce((s, b) => s + b.w, 0), com = up.reduce((s, b) => s + b.x * b.w, 0) / m; if (Math.abs(com - sup[k].x) > sup[k].w / 2) return k; } return -1; };
      R.loop(dt => {
        if (R.over) return false;
        if (state === "hang") { t += dt * (1.5 + R.i * .3); cur.x = 170 + Math.sin(t) * 105; }
        if (state === "fall") {
          cur.v = (cur.v || 0) + 900 * dt; cur.y += cur.v * dt; const floor = BASE - blocks.length * BH;
          if (cur.y >= floor) {
            cur.y = floor; const top = blocks[blocks.length - 1] || { x: 170, w: 120 }, off = Math.abs(cur.x - top.x) - (cur.w + top.w) / 2;
            const b = cur; cur = null;
            if (off >= 0) { falling = [{ ...b, a: 0, dir: Math.sign(b.x - top.x) }]; topple("Missed! Wait until it's over the tower."); }
            else { blocks.push(b); BP.tone(180, 0.12, { type: "triangle", vol: .16 }); const u = unstable(); if (u >= 0) { const gone = blocks.splice(u), s = blocks[blocks.length - 1] || { x: 170 }; falling = gone.map(z => ({ ...z, a: 0, dir: Math.sign(gone.reduce((q, y) => q + y.x, 0) / gone.length - s.x) || 1 })); topple("Whoa! The weight went past the edge."); } else if (blocks.length >= goal) { paint(); R.win(["Weight in the middle keeps a tower up.", "Each crate holds up everything above it.", "Tall towers need careful balance. Ask any builder!"][R.i]); return false; } else ask(); }
          }
        }
        if (falling.length) { falling.forEach(b => { b.v = (b.v || 0) + 700 * dt; b.y += b.v * dt; b.x += b.dir * 90 * dt; b.a += b.dir * 160 * dt; }); if (falling.every(b => b.y > 360)) falling = []; }
        paint();
      });
      function topple(line) { state = "wait"; R.oops(line); R.later(ask, 1500); }
      ask(); R.state = () => ({ state, cur, blocks });
    }
  });
})();
