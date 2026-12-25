/* Cursive Vines (Gherkin, ages 7 to 9): trace a joined-up word in one go and it grows into a vine. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const W = [["leaf", "A leaf makes food from sunlight."], ["seed", "A seed holds a tiny baby plant."], ["stem", "The stem carries water up to the leaves."], ["fern", "Ferns grow from spores, not seeds."], ["sun", "The sun gives plants their energy."], ["air", "Leaves take in air through tiny holes."], ["rain", "Roots drink up the rain."]],
    M = [["petal", "Bright petals bring in bees."], ["plant", "A plant makes its own food."], ["light", "Plants grow toward the light."], ["grain", "Rice and wheat are grains."], ["fruit", "A fruit has seeds inside."], ["earth", "Worms help keep the soil healthy."]],
    H = [["nature", "Nature is every living thing and its home."], ["garden", "A garden is full of tiny living things."], ["planet", "Plants help make the air we breathe."], ["sunlight", "Sunlight is plant power."], ["seaside", "Seaweed makes food from sunlight too."]];
  // more words, printed on a garden tag. Words of one kind share a line to keep
  const F = {
    mammal: "Mammals feed their babies milk.", bird: "Birds have feathers and lay eggs.", bug: "Insects have six legs.", fish: "Fish breathe with gills.", scale: "Reptiles have scaly skin.", spider: "Spiders have eight legs.",
    plant: "A plant makes its own food.", fruit: "A fruit has seeds inside.", planet: "Earth and its neighbor planets go around the sun.", star: "The sun is a star.", rock: "Rocks are made of minerals.", ice: "Ice is frozen water.", magnet: "A magnet can pull on iron.", heart: "Your heart is a muscle that pumps blood.", gear: "When one gear turns, it turns the next one."
  };
  const MORE = [
    { mammal: "pig seal cat rat hare deer puma", bird: "hen tern teal egg nest", bug: "ant gnat", fish: "fish eel ray", plant: "tree pine iris lily mint", fruit: "pear nut fig plum lime", planet: "mars", star: "star", rock: "clay sand", ice: "ice", gear: "gear" },
    { mammal: "sheep camel panda llama hyena tiger lemur", bird: "eagle finch crane egret", bug: "midge", fish: "guppy", plant: "grass tulip lilac daisy maple cedar aspen thyme", fruit: "apple peach grape", rock: "flint shale slate", heart: "heart" },
    { mammal: "giraffe fennec hamster cheetah panther elephant reindeer alpaca impala ferret marten", bird: "penguin puffin", bug: "insect cicada termite", fish: "sardine", scale: "turtle reptile iguana", spider: "spider", plant: "cactus lettuce radish spinach parsley turnip celery ginger", fruit: "cherry peanut", planet: "saturn uranus", rock: "crystal granite mineral", ice: "glacier", magnet: "magnet" }
  ].map(o => Object.keys(o).flatMap(k => o[k].split(" ").map(w => [w, F[k], 1]))), ALL = [W, M, H].map((l, k) => { const o = [...MORE[k]], gap = Math.floor(o.length / l.length); l.forEach((w, j) => o.splice(j * (gap + 1), 0, w)); return o; });
  // what grows on the finished vine
  const BUD = [`<path d="M0 0q9-10 23 0-14 10-23 0z" fill="#A9C79A" stroke="${N}" stroke-width="2"/>`, `<path d="M0 0h9" stroke="${N}" stroke-width="2.400"/><circle cx="15" r="7" fill="#D9776C" stroke="${N}" stroke-width="2"/><path d="M12.500-2.500q1-2 3-2" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>`, `<path d="M0 0h8" stroke="${N}" stroke-width="2.400"/><g transform="translate(16 0)" fill="#CCBFDD" stroke="${N}" stroke-width="1.800"><circle cy="-6" r="4.500"/><circle cx="6" r="4.500"/><circle cy="6" r="4.500"/><circle cx="-6" r="4.500"/><circle r="3.500" fill="#F6DE8D"/></g>`];
  // deals the whole list out before a puzzle comes back, and never the same one twice in a row
  const used = {}, deal = (R, l, key) => { const g = (a, b) => (b ? g(b, a % b) : a), n = l.length, u = used[key || R.i] = used[key || R.i] || []; let s = Math.max(1, Math.round(n * .382)), k; while (g(s, n) > 1) s++; if (u.length >= n) u.splice(0, u.length - 1); for (k = (R.n * s + R.i * 7) % n; u.includes(k) && u.length < n; k = (k + s) % n); u.push(k); return l[k]; };
  BP.run({
    key: "cvi", title: "Cursive Vines", per: 3, grace: 3,
    how: [["✍️", "Slide the pickle along the joined-up word."], ["🔗", "The letters hold hands, so keep going without lifting."], ["🌱", "Dots and crosses come last. Then your vine grows."]],
    css: `.tr-head { cursor: grab; }`,
    round(R) {
      const [word, fact, tag] = deal(R, ALL[Math.min(2, R.i + (R.level > 2 ? 1 : 0))]), bud = R.n % 3, pic = BP.pics.includes(word), [w, ...strokes] = BP.joined(word);
      const s = Math.min(1.5, 288 / (w + 14)), x = 170 - (w + 8) * s / 2, y = 140 - 62 * s, road = [16, 14, 12][R.level - 1];
      const svg = R.svg(340, 270, `<rect width="340" height="270" fill="#EAF3E4"/><path d="M12 ${y}H328M12 ${y + 100 * s}H328" stroke="#C3D8B8" stroke-width="3"/><path d="M12 ${y + 50 * s}H328" stroke="#C3D8B8" stroke-width="3" stroke-dasharray="10 9"/><path d="M0 252q90-10 180-2t160-2v22H0z" fill="#C9A98A"/><g id="t"></g><g id="v"></g><g transform="translate(170 21)"><path d="M-66-30V-17M66-30V-17" stroke="${N}" stroke-width="2.500"/><rect x="-84" y="-18" width="168" height="37" rx="9" fill="#F1E3CF" stroke="${N}" stroke-width="3"/>${pic ? BP.picAt(word, -58, 0, 30) : ""}<text x="${pic ? 16 : 0}" y="7.500" text-anchor="middle" font-size="22" font-weight="700" fill="${N}">${word}</text></g>`);
      R.msg(tag ? "Trace the word on the tag. Keep it flowing." : `Trace the word ${word}. Keep it flowing.`);
      const t = BP.trace(R, {
        g: svg.querySelector("#t"), strokes, x, y, s, road, juice: "#7FA372",
        off: () => R.oops("Slide back to the pickle."),
        stroke: (k, n) => { if (k < n - 1) R.msg("Now the dots and crosses."); },
        done: () => {
          const p = BP.points(strokes[0], 2).map(q => [x + q[0] * s, y + q[1] * s]), v = svg.querySelector("#v"); let h = "";
          for (let k = 24, side = 1; k < p.length - 8; k += Math.round(p.length / (word.length * (bud ? 1.7 : 2.4))), side = -side) { const a = Math.atan2(p[k + 3][1] - p[k - 3][1], p[k + 3][0] - p[k - 3][0]) * 57.3 + side * 62; h += `<g transform="translate(${p[k][0].toFixed(1)} ${p[k][1].toFixed(1)}) rotate(${a.toFixed(0)})">${BUD[bud]}</g>`; }
          v.innerHTML = h; R.later(() => R.win(fact), 450);
        }
      });
      R.helper(() => { t.show(); R.msg("Watch how the letters join."); });
      R.finger = () => t.finger();
    }
  });
})();
