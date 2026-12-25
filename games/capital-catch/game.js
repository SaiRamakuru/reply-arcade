/* Capital Catch (Gherkin, ages 7 to 9): a pickle pilot carries air mail to capital cities. Two are new, then they come back, then all five are mixed. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, G = BP.geo;
  const SEA = "It sits beside the sea.", MID = "It sits near the middle of the country.", HIGH = "It sits high up, in the mountains.", BAY = "It sits beside a big bay.", riv = r => `It sits on the ${r} River.`;
  // each route: the part of the world to show, then five countries and where their capital sits
  const ROUTE = [
    [[-10, 37.6, 18, 55.2], [["FRA", riv("Seine")], ["ESP", MID], ["ITA", riv("Tiber")], ["GBR", riv("Thames")], ["DEU", riv("Spree")]]],
    [[-83, -44, -33, 13], [["BRA", "It was built from scratch, far from the sea."], ["PER", SEA], ["ARG", "It sits on a very wide river mouth."], ["COL", HIGH], ["CHL", "It sits in a long valley beside the Andes."]]],
    [[-19, 0, 50, 38], [["EGY", riv("Nile")], ["NGA", MID], ["ETH", HIGH], ["SEN", SEA], ["TUN", "It sits near the Mediterranean Sea."]]],
    [[66, 6, 112, 38], [["IND", riv("Yamuna")], ["NPL", "It sits in a valley in the Himalayas."], ["THA", riv("Chao Phraya")], ["VNM", "It sits in the Red River Delta."], ["BGD", "It sits on a low, wet plain."]]],
    [[-107, 5, -65, 49.4], [["USA", riv("Potomac")], ["MEX", "It is built on the bed of an old lake."], ["CAN", riv("Ottawa")], ["CUB", SEA], ["CRI", "It sits in a valley between two mountain ranges."]]],
    [[92, 7, 147, 53], [["JPN", SEA], ["CHN", "It sits where a plain meets the mountains."], ["MNG", "It is one of the coldest capitals on Earth."], ["KOR", riv("Han")], ["PHL", BAY]]],
    [[8, -36, 54, 6], [["KEN", "It sits close to the equator."], ["MDG", "It sits in the middle of a huge island."], ["ZMB", "It sits on a high plain."], ["NAM", MID], ["MOZ", SEA]]],
    [[-26, 53, 33, 71], [["NOR", "It sits at the end of a long fjord."], ["SWE", "It is spread over 14 islands."], ["ISL", "No other capital is farther north."], ["FIN", SEA], ["DNK", "It sits on the east coast of an island."]]],
    [[24, 14, 80, 55], [["TUR", MID], ["SAU", "It sits in a desert."], ["KAZ", riv("Ishim")], ["IRN", "It sits on a plain below tall mountains."], ["OMN", SEA]]],
    [[96, -53, 180, 40], [["AUS", "It sits inland, in the southeast."], ["NZL", "No other capital is farther south."], ["MYS", "It sits where two rivers meet."], ["JPN", SEA], ["PHL", BAY]]]
  ];
  const near = (p, all) => Math.min(...all.filter(q => q !== p).map(q => Math.hypot(p[0] - q[0], p[1] - q[1])));
  const INK = ["#F2B8A0", "#F6DE8D", "#A9C79A", "#CCBFDD", "#E9C998"];
  const FLY = `<path d="M-24-2q0-10 14-10h20q14 0 16 8-2 7-16 7h-24q-10 0-10-5z" fill="#D9776C" stroke="${N}" stroke-width="2.500" stroke-linejoin="round"/><path d="M-22-4l-6-12h8l7 6z" fill="#D9776C" stroke="${N}" stroke-width="2.500" stroke-linejoin="round"/>${BP.pkAt(2, -8, 24)}<path d="M-9-7h22q3 0 3 3H-9z" fill="#F2B8A0" stroke="${N}" stroke-width="2"/><path d="M-8 0h18l-8 9h-10z" fill="#FFFDF8" stroke="${N}" stroke-width="2.200" stroke-linejoin="round"/><path d="M28-12v17" stroke="${N}" stroke-width="3" stroke-linecap="round"/>`;
  BP.run({
    key: "kcc", title: "Capital Catch", per: 4, grace: 2,
    how: [["✈️", "Fly the letter to the right capital city. Drag the plane or tap the city."], ["👀", "Notice where each city sits: on a river, by the sea or up high."], ["🧠", "The names fade. Bring the letters in from memory."]],
    css: `.kcc-t { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform; } .kcc-f { cursor: grab; pointer-events: auto; } .kcc-s, .kcc-w { cursor: pointer; } .scene text { font-weight: 800; fill: ${N}; }`,
    round(R) {
      const [frame, five0] = ROUTE[(R.n - 1) % ROUTE.length], five = BP.shuffle(five0, R.setRnd).map(([id, sit]) => ({ id, sit, name: G.byId[id].name, of: (["GBR", "USA", "PHL"].includes(id) ? "the " : "") + G.byId[id].name, cap: G.byId[id].cap })), by = {}; five.forEach(c => { by[c.id] = c; });
      const P = G.region(frame, 8, 8, 324, 226), pos = {}; five.forEach(c => { pos[c.id] = P.xy(...G.byId[c.id].capAt); });
      const [a, b, c, d, e] = five, L = q => ["learn", q], C = q => ["cap", q], W = q => ["write", q], H = q => ["sit", q], lone = five.filter(q => five.filter(o => o.sit === q.sit).length === 1);
      const plan = [[L(a), L(b), ...R.mix([C(a), C(b)])], [L(c), L(d), ...R.mix([C(c), C(d), C(R.pick([a, b]))])], [L(e), C(R.pick([a, b])), W(e), W(R.pick([c, d]))], [...R.mix(five).slice(0, 4).map(C), H(R.pick(lone))]][R.i]; if (R.i === 3 && R.level > 1) plan.splice(0, 2, ...R.mix(lone.filter(q => q !== plan[4][1])).slice(0, R.level - 1).map(H));
      const named = R.i < (R.level > 1 ? 1 : 3);
      const svg = R.svg(340, 338, `<rect width="340" height="338" fill="#D9C3A5"/><path d="M0 268h340M0 304h340" stroke="#CDB48E" stroke-width="2.500"/><clipPath id="kq"><rect x="5" y="5" width="330" height="232" rx="10"/></clipPath><g clip-path="url(#kq)"><rect width="340" height="240" fill="#CFE3EF"/><path d="${G.all(P, [frame[0] - 14, frame[1] - 8, frame[2] + 14, frame[3] + 8])}" fill="#EEF0E6" stroke="#B4C0BF" stroke-width="1"/>${five.map((q, k) => `<path d="${P.path(G.shape(q.id))}" fill="${INK[k]}" stroke="${N}" stroke-width="1.300" stroke-linejoin="round"/>`).join("")}<g id="air"></g><g id="pins"></g><g id="lab" pointer-events="none"></g></g><rect x="5" y="5" width="330" height="232" rx="10" fill="none" stroke="${N}" stroke-width="3" pointer-events="none"/><g id="desk"></g>`);
      /* the plane flies on its own sheet, so the big map is not drawn again in every frame */
      R.stage.insertAdjacentHTML("beforeend", `<svg class="scene kcc-t" viewBox="0 0 340 338"><g class="kcc-f" tabindex="0" role="button" aria-label="mail plane"><g id="fl"><rect x="-30" y="-34" width="62" height="48" fill="transparent"/>${FLY}</g></g></svg>`); const top = R.stage.lastChild;
      const $ = q => svg.querySelector(q), air = $("#air"), lab = $("#lab"), desk = $("#desk"), plane = top.querySelector(".kcc-f"), fl = top.querySelector("#fl");
      let k = 0, busy = false, at = [288, 298], small = 1, shown = null; const place = () => fl.setAttribute("transform", `translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) scale(${small})`); place();
      $("#pins").innerHTML = five.map(q => { const [x, y] = pos[q.id]; return `<g class="kcc-s" data-c="${q.id}" tabindex="0" role="button" aria-label="a capital city"><circle cx="${x}" cy="${y}" r="${Math.min(24, near(pos[q.id], Object.values(pos)) / 2 + 2).toFixed(1)}" fill="transparent"/><circle cx="${x}" cy="${y}" r="6.500" fill="#fff" stroke="${N}" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="2.500" fill="#D9776C"/></g>`; }).join("");
      const txt = (t, x, y, sz) => { const w = t.length * sz * .3; return `<text x="${Math.max(10 + w, Math.min(330 - w, x))}" y="${y}" text-anchor="middle" font-size="${sz}" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${t}</text>`; };
      const labels = () => { lab.innerHTML = five.map(q => { const [x, y] = pos[q.id], on = shown === q.id; if (on && busy && y > 200) return txt(`${q.cap}, ${q.name}`, x, y + 20, 11.500); return (named || on ? txt(q.name, x, y + (on && busy ? 33 : 18), 10.500) : "") + (on ? txt(q.cap, x, busy ? y + 20 : y - 11, 13) : ""); }).join(""); };
      const letter = (top, big, sub) => { const sz = big.length > 14 ? 14 : big.length > 10 ? 18 : 22; desk.innerHTML = `<g transform="rotate(-1.500 128 290)"><rect x="18" y="248" width="222" height="82" rx="5" fill="#FFFDF8" stroke="${N}" stroke-width="2.500"/><rect x="23" y="253" width="212" height="72" fill="none" stroke="#D9776C" stroke-width="4" stroke-dasharray="10 20"/><rect x="23" y="253" width="212" height="72" fill="none" stroke="#7FB2D4" stroke-width="4" stroke-dasharray="10 20" stroke-dashoffset="15"/><text x="36" y="275" font-size="12">${top}</text><text x="36" y="298" font-size="${sz}">${big}</text>${sub ? `<text x="36" y="315" font-size="12">${sub}</text>` : ""}<rect x="198" y="262" width="28" height="32" fill="#A9C79A" stroke="${N}" stroke-width="1.800" stroke-dasharray="3 2"/>${BP.pkAt(212, 291, 25)}</g>`; };
      const ask = () => {
        const [how, q] = plan[k], dot = t => t.replace("..", "."); shown = how === "learn" ? q.id : null; labels(); const old = desk.querySelectorAll(".kcc-w"); old.forEach(o => o.remove());
        if (how === "learn") { letter("New city", q.cap, q.name); R.msg(dot(`Fly to ${q.cap}. It is the capital of ${q.of}.`)); }
        if (how === "cap") { letter("To", q.cap); R.msg(dot(`Fly to ${q.cap}.`)); }
        if (how === "sit") { letter("The rain washed off", "the name!", "Use the clue."); R.msg(`Which capital is this? ${q.sit}`); }
        if (how === "write") {
          const [x, y] = pos[q.id]; lab.innerHTML += `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${N}" stroke-width="3"/>` + (named ? "" : txt(q.name, x, y + 24, 10.500)); plane.style.display = "none";
          const set = R.mix([q, ...R.mix(five.filter(o => o !== q)).slice(0, 2)]); desk.innerHTML = `<text x="170" y="262" text-anchor="middle" font-size="15">${q.name}</text>` + set.map((o, j) => `<g class="kcc-w" data-w="${o.id}" tabindex="0" role="button" aria-label="${o.cap}"><rect x="${10 + j * 108}" y="274" width="104" height="50" rx="6" fill="#FFFDF8" stroke="${N}" stroke-width="2.500"/><rect x="${14 + j * 108}" y="278" width="96" height="42" fill="none" stroke="${["#D9776C", "#7FB2D4", "#A9C79A"][j]}" stroke-width="2.500" stroke-dasharray="7 5"/><text x="${62 + j * 108}" y="303" text-anchor="middle" font-size="${o.cap.length > 11 ? 10.500 : o.cap.length > 9 ? 12.500 : 14}">${o.cap}</text></g>`).join(""); R.msg(`Stamp the letter. What is the capital of ${q.of}?`);
        } else plane.style.display = "";
      };
      const next = () => { busy = false; k++; if (k < plan.length) return ask(); shown = null; R.win(["Two capitals are in your head now.", "Bringing old ones back helps them stick.", "You wrote the address from memory.", "Five capitals, all delivered."][R.i]); };
      const land = () => { const q = plan[k][1], from = at.slice(), [x, y] = pos[q.id], to = [x, y - 7], s0 = small; busy = true; let t = 0; if (from[1] < 240) air.insertAdjacentHTML("beforeend", `<path d="M${from[0]} ${from[1] + 7}L${x} ${y}" stroke="${N}" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" opacity=".6"/>`); BP.sfx.pop(); if (plan[k][0] !== "write") fl.parentNode.style.display = "";
        R.loop(dt => { t = Math.min(1, t + dt / .7); const e = t * t * (3 - 2 * t); at = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e - Math.sin(e * Math.PI) * 18]; small = s0 + (.72 - s0) * e; place(); if (t < 1) return; shown = q.id; labels(); R.msg(`${q.cap}, ${q.of}. ${q.sit}`); R.later(next, k === plan.length - 1 ? 1500 : 2700); return false; }); };
      const guess = id => { if (busy || R.over) return; const q = plan[k][1]; if (id === q.id) return land(); const o = by[id]; R.oops(plan[k][0] === "sit" ? `That is ${o.cap}. ${o.sit}`.replace("..", ".") : `That is ${o.cap}, ${o.of}. Look for ${q.of}.`); };
      const stamp = id => { if (busy || R.over) return; const q = plan[k][1]; if (id === q.id) { plane.style.display = ""; return land(); } R.oops(`${by[id].cap} is the capital of ${by[id].of}. Try again.`); };
      BP.piece(plane, { spots: ".kcc-s", can: () => !R.over && !busy, drop: s => guess(s.dataset.c) });
      svg.addEventListener("click", e => { const s = e.target.closest(".kcc-s"), w = e.target.closest(".kcc-w"); if (w) stamp(w.dataset.w); else if (s && plan[k] && plan[k][0] !== "write" && !plane.classList.contains("held")) guess(s.dataset.c); });
      [svg, top].forEach(q => q.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target !== q) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }));
      ask(); R.helper(() => { if (busy) return; plane.style.display = ""; land(); }); R.sol = () => (busy || k >= plan.length ? null : { how: plan[k][0], id: plan[k][1].id });
    }
  });
})();
