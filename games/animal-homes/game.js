/* Animal Homes (Sprout, ages 4 to 6): carry each animal to the place its body is made for. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, st = `stroke="${N}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  // each place, drawn in a 160 x 120 box
  const tree = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-26" width="10" height="28" fill="#C9A98A" ${st}/><path d="M0-84a22 22 0 0 1 21 18 19 19 0 0 1-4 42h-34a19 19 0 0 1-4-42A22 22 0 0 1 0-84z" fill="${f}" ${st}/></g>`;
  const HOME = {
    sea: `<rect width="160" height="120" fill="#A8CFE8"/><path d="M0 0h160v14q-10 7-20 0t-20 0-20 0-20 0-20 0-20 0-20 0-20 0z" fill="#EAF4FA"/><path d="M0 44h160v76H0z" fill="#8FBFDC"/><path d="M0 112q40-14 80-4t80-6v18H0z" fill="#F1DDB0"/><path d="M14 112q-8-14 0-26t-2-24M146 110q8-12 0-24t3-20" fill="none" stroke="#7FA372" stroke-width="6" stroke-linecap="round"/><g fill="none" stroke="#EAF4FA" stroke-width="2.500"><circle cx="126" cy="36" r="5"/><circle cx="136" cy="25" r="3.500"/><circle cx="30" cy="34" r="4"/></g>`,
    ice: `<rect width="160" height="120" fill="#CFE0EC"/><path d="M8 66l18-34 16 14 14-26 26 46z" fill="#F7FBFD" stroke="#9FB3C2" stroke-width="3" stroke-linejoin="round"/><path d="M104 66l16-24 24 24z" fill="#F7FBFD" stroke="#9FB3C2" stroke-width="3" stroke-linejoin="round"/><path d="M0 64h160v20H0z" fill="#8FB6CF"/><path d="M0 80q40-9 84-3t76-2v45H0z" fill="#FBFDFE"/><path d="M18 100h30M100 108h40" stroke="#CFE0EC" stroke-width="4" stroke-linecap="round"/><g fill="#fff"><circle cx="98" cy="18" r="2.500"/><circle cx="122" cy="28" r="2.500"/><circle cx="142" cy="14" r="2.500"/><circle cx="20" cy="16" r="2.500"/></g>`,
    desert: `<rect width="160" height="120" fill="#FBEBC8"/><circle cx="80" cy="24" r="12" fill="#F6DE8D" stroke="#DDBB62" stroke-width="3"/><path d="M0 66q30-20 66-4t94-10v68H0z" fill="#EBC98F"/><path d="M0 92q50-20 92-6t68-6v40H0z" fill="#E0B878"/><path d="M22 82V44M22 66H11V54M22 60h11V48" fill="none" stroke="${N}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 82V44M22 66H11V54M22 60h11V48" fill="none" stroke="#A9C79A" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"/>`,
    forest: `<rect width="160" height="120" fill="#DDEBD3"/><g opacity=".75">${tree(60, 74, .62, "#BFD6B2")}${tree(98, 74, .66, "#BFD6B2")}</g><path d="M0 74q50-9 90-2t70-4v52H0z" fill="#A9C79A"/>${tree(22, 92, .92, "#7FA372")}${tree(140, 92, .96, "#8DB87A")}<path d="M50 110l4-9 4 9M100 112l4-9 4 9" fill="none" stroke="#7FA372" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
  };
  // animal: home, name, why it fits there, what it misses anywhere else
  const A = {
    fish: ["sea", "Fish", "A fish breathes in the water with its gills.", "A fish can't breathe out of the water."],
    turtle: ["sea", "Sea turtle", "A sea turtle paddles with its flippers.", "A sea turtle needs water to paddle in."],
    whale: ["sea", "Whale", "Thick fat under its skin keeps a whale warm in the sea.", "A whale needs deep water to swim in."],
    "polar-bear": ["ice", "Polar bear", "Thick fur keeps a polar bear warm on the ice.", "A polar bear hunts from the sea ice."],
    penguin: ["ice", "Emperor penguin", "Emperor penguins stand close together to stay warm.", "Emperor penguins raise their chicks on the ice."],
    "arctic-fox": ["ice", "Arctic fox", "An Arctic fox has furry feet, like snow boots.", "An Arctic fox has thick fur made for the snow."],
    camel: ["desert", "Camel", "A camel saves food as fat in its hump.", "A camel has wide feet made for sand."],
    fennec: ["desert", "Fennec fox", "Big ears help a fennec fox stay cool.", "A fennec fox has big ears made for hot places."],
    tortoise: ["desert", "Desert tortoise", "A desert tortoise digs a hole to hide from the heat.", "A desert tortoise needs dry ground to dig in."],
    squirrel: ["forest", "Squirrel", "A squirrel holds on to trees with strong claws.", "A squirrel needs trees to climb."],
    woodpecker: ["forest", "Woodpecker", "A woodpecker drills into trees to find bugs.", "A woodpecker needs trees to drill."],
    frog: ["forest", "Tree frog", "A tree frog holds on to leaves with sticky toes.", "A tree frog needs wet leaves to sit on."]
  };
  // penguins live in the south and polar bears in the north, so they never share a round
  const P = ["sea", "ice", "desert", "forest"], ALL = Object.keys(A);
  BP.run({
    key: "gah", title: "Animal Homes", per: 4, grace: 2,
    how: [["👆", "Tap an animal to hear its name."], ["🏠", "Carry it to the place where it can live."], ["👂", "Listen to why it fits there."]],
    css: `.ah { cursor: grab; }`,
    round(R) {
      const swap = R.i === 3, two = R.i < 2, ice = R.rnd() < .4 ? ["penguin"] : ["polar-bear", "arctic-fox"], of = h => (h === "ice" ? ice : ALL.filter(a => A[a][0] === h)), homes = two ? R.mix(R.n % 2 ? [["sea", "forest"], ["ice", "desert"]][R.i] : [["desert", "sea"], ["forest", "ice"]][R.i]) : R.mix(P), hard = R.level - 1;
      const H = swap ? 320 : 310, pw = 163, ph = two ? 196 : swap ? 153 : 104, at = homes.map((h, k) => [5 + (k % 2) * (pw + 4), 5 + Math.floor(k / 2) * (ph + 4)]), used = homes.map(() => 0);
      const pens = homes.map((h, k) => `<g class="home" data-h="${h}" id="h-${h}"><svg x="${at[k][0]}" y="${at[k][1]}" width="${pw}" height="${ph}" viewBox="0 0 160 120" preserveAspectRatio="${h === "forest" ? "xMid" : "xMin"}YMax slice">${HOME[h]}</svg><rect x="${at[k][0]}" y="${at[k][1]}" width="${pw}" height="${ph}" rx="14" fill="transparent" stroke="#FBF7EE" stroke-width="5"/><rect x="${at[k][0]}" y="${at[k][1]}" width="${pw}" height="${ph}" rx="12" fill="none" ${st}/></g>`).join("");
      const beast = (a, x, y, s, here) => `<g class="ah" data-a="${a}"${here ? ` data-in="${here}"` : ""} tabindex="0" role="button" aria-label="${A[a][1]}"><circle cx="${x}" cy="${y}" r="${s * .56}" fill="${here ? "#fff" : "#FFFDF8"}" fill-opacity="${here ? .55 : 1}" stroke="${here ? "none" : "#D9C49C"}" stroke-width="3"/>${BP.picAt(a, x, y, s * .84)}</g>`;
      let todo, inner;
      if (swap) { // everyone sits somewhere, and some of them sit in the wrong place
        const who = homes.map(h => R.pick(of(h))), k = R.int(0, 3), off = Math.min(3, 1 + hard + (hard ? 1 : 0)), seat = who.slice(), idx = R.mix([0, 1, 2, 3]).slice(0, Math.max(2, off));
        const from = hard ? idx : [k]; todo = from.map(q => who[q]);
        const place = who.map((_, q) => q); if (hard) from.forEach((q, j) => { place[q] = from[(j + 1) % from.length]; }); else place[k] = (k + R.int(1, 3)) % 4;
        inner = seat.map((a, q) => { const w = place[q], many = place.filter(z => z === w).length, nth = place.slice(0, q).filter(z => z === w).length, x = at[w][0] + pw / 2 + (many > 1 ? (nth ? 38 : -38) : 0); return beast(a, x, at[w][1] + ph - 52, 74, homes[w]); }).join("");
      } else {
        const max = two ? 3 + hard : 4 + hard, pool = R.mix(homes.flatMap(h => R.mix(of(h)).slice(0, two ? 3 : 2).map((a, k) => [a, k]))).sort((a, b) => a[1] - b[1]).map(q => q[0]).slice(0, max), n = pool.length; todo = R.mix(pool);
        const top = two ? 206 : 218, cw = 330 / n, s = Math.min(82, cw - 6); inner = `<path d="M0 ${top + 4}h340v${H - top}H0z" fill="#F3E3C2"/>` + todo.map((a, k) => beast(a, 5 + cw * (k + .5), top + (H - top) / 2 + 2, s)).join("");
      }
      const svg = R.svg(340, H, `<rect width="340" height="${H}" fill="#FBF7EE"/>${pens}<g id="in"></g>${inner}`), left = new Set(todo), ask = swap ? (hard ? "Some animals are in the wrong place. Take them home." : "One animal is in the wrong place. Take it home.") : "Where does each animal live?";
      const go = (spot, el) => {
        const a = el.dataset.a, h = spot.dataset.h, [home, , why, lack] = A[a];
        if (h === el.dataset.in) { BP.say(left.has(a) ? lack : why); return; }
        if (h !== home) return R.oops(lack);
        if (swap && !left.has(a)) return;
        const k = homes.indexOf(h), n = used[k]++, all = todo.filter(q => A[q][0] === h).length, busy = swap && svg.querySelector(`.ah[data-in="${h}"]:not([data-a="${a}"])`);
        el.remove(); left.delete(a); const big = two ? (all > 1 ? 66 : 80) : swap ? 74 : 62, dx = swap ? (busy ? 38 : 0) : all < 2 ? 0 : all === 2 || n < 2 ? (n ? 36 : -36) : 0;
        const x = at[k][0] + pw / 2 + dx, y = at[k][1] + ph - (two ? (all > 2 && n < 2 ? 122 : 52) : swap ? 52 : 40);
        svg.querySelector("#in").insertAdjacentHTML("beforeend", BP.picAt(a, x, y, big)); BP.tone(392 + used[k] * 80, .15, { type: "triangle" });
        if (left.size) R.msg(why); else R.win(why);
      };
      svg.querySelectorAll(".ah").forEach(el => {
        BP.piece(el, { spots: ".home", can: () => !R.over, drop: go, tap: x => { if (x.classList.contains("held")) return; BP.say(A[x.dataset.a][1] + "."); } });
        el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
      });
      R.msg(ask); R.button("Say it again", () => BP.say(ask), "quiet");
      const next = () => [...left][0];
      R.helper(() => { const a = next(); go(svg.querySelector(`#h-${A[a][0]}`), svg.querySelector(`.ah[data-a="${a}"]`)); });
      R.sol = () => [...left].map(a => [a, A[a][0]]);
    }
  });
})();
