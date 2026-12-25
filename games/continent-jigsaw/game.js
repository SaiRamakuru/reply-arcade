/* Continent Jigsaw (Gherkin, ages 7 to 9): a wooden peg puzzle of the world. Continents, then oceans, then compass hops, then the whole map from memory. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, G = BP.geo;
  // color, where its peg goes, one true line that places it
  const C = {
    na: ["#F6DE8D", [-102, 47], "North America reaches up to the icy Arctic."], sa: ["#A9C79A", [-60, -14], "South America sits south of North America."], eu: ["#CCBFDD", [17, 53], "Europe sits north of Africa."], af: ["#E9C998", [20, 7], "The equator runs through the middle of Africa."],
    as: ["#F2B8A0", [92, 46], "Asia is the biggest, and sits east of Europe."], oc: ["#7FB2D4", [134, -25], "Oceania sits south and east of Asia."], an: ["#FFFFFF", [40, -80], "Antarctica covers the South Pole."]
  };
  // name on the boat, where it can dock, its clue
  const SEA = {
    p: ["Pacific", [[-124, -8], [152, 16]], "The Pacific is the biggest. It lies between Asia and the Americas."], a: ["Atlantic", [[-43, 29]], "The Atlantic lies between the Americas and Africa."], i: ["Indian", [[78, -20]], "The Indian Ocean lies between Africa and Australia."],
    s: ["Southern", [[-10, -61]], "The Southern Ocean circles Antarctica."], r: ["Arctic", [[40, 84]], "The Arctic Ocean is at the top of the world."]
  };
  const HOP = { af: { north: "eu", west: "sa", south: "an" }, eu: { south: "af", east: "as", west: "na" }, as: { west: "eu" }, na: { south: "sa", east: "eu" }, sa: { north: "na", east: "af", south: "an" }, oc: { north: "as", west: "af" } };
  const nums = d => d.match(/-?\d+\.\d/g).map(Number), box = d => { const n = nums(d), x = n.filter((v, k) => k % 2 === 0), y = n.filter((v, k) => k % 2); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  const peg = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#C9A98A" stroke="${N}" stroke-width="2"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .3}" fill="#fff" opacity=".6"/>`;
  BP.run({
    key: "kcj", title: "Continent Jigsaw", per: 4, grace: 3,
    how: [["🧩", "Drag each wooden continent onto the sea board."], ["⛵", "Then send each boat to its own ocean."], ["🧭", "Follow the compass from one continent to the next."]],
    css: `.kcj-p, .kcj-b { cursor: grab; } .kcj-s { cursor: pointer; } .kcj-s:hover .sh { fill: #fff; fill-opacity: .55; }`,
    round(R) {
      const south = R.i === 3 && R.level === 3, kind = ["set", "sea", "hop", "blank"][R.i], P = G.world(-23, 27, 368), H = 200, d = {}, at = {};
      const tray = {}; // the piece without its far away specks
      for (const k in C) { const b = G.bounds(G.cont[k]); tray[k] = P.path(G.cont[k].filter(q => { const [w, s, e, n] = G.bounds([q]); return w < b[2] + 26 && e > b[0] - 20 && s < b[3] + 12 && n > b[1] - 16; })); d[k] = P.path(G.cont[k]); at[k] = P.xy(...C[k][1]); }
      const eq = P.xy(0, 0)[1], jig = kind === "set" || kind === "blank", tall = kind === "hop" ? 266 : 338;
      const here = jig ? R.mix(Object.keys(C)).slice(0, kind === "set" ? [2, 1, 0][R.level - 1] : [2, 1, 1][R.level - 1]) : Object.keys(C), todo = R.mix(Object.keys(C).filter(k => !here.includes(k)));
      const land = k => `<path d="${d[k]}" fill="${C[k][0]}" stroke="${N}" stroke-width="2" stroke-linejoin="round"/>${peg(at[k][0], at[k][1], 5)}`;
      const slot = k => { const [x, y] = at[k], show = kind !== "blank"; return `<g class="kcj-s" data-c="${k}" tabindex="0" role="button" aria-label="empty spot"><path class="sh" d="${d[k]}" fill="${show ? "#BFD9E8" : "transparent"}" stroke="${show ? N : "none"}" stroke-width="1.500" stroke-dasharray="4 3"/>${k === "an" ? `<rect x="40" y="176" width="256" height="44" fill="transparent"/>` : `<circle cx="${x}" cy="${y}" r="26" fill="transparent"/>`}</g>`; };
      const rose = `<g transform="translate(${south ? "318 36) rotate(180" : "30 186"})"><circle r="15" fill="#FFFDF8" stroke="${N}" stroke-width="2"/><path d="M0-11l4 11H-4z" fill="#D9776C"/><path d="M0 11l4-11H-4z" fill="#9FB3C2"/></g><text x="${south ? 318 : 30}" y="${south ? 64 : 168}" text-anchor="middle" font-size="12" font-weight="800" fill="${N}">N</text>`;
      const svg = R.svg(340, tall, `<rect width="340" height="${tall}" fill="#F3E7D3"/><path d="M0 ${H + 38}h340M0 ${H + 84}h340" stroke="#E5D2B3" stroke-width="3"/><rect x="3" y="5" width="334" height="${H + 18}" rx="14" fill="#C9A98A" stroke="${N}" stroke-width="3.500"/><clipPath id="kc"><rect x="12" y="13" width="316" height="${H + 2}" rx="8"/></clipPath><g clip-path="url(#kc)"><rect x="12" y="13" width="316" height="${H + 2}" fill="#DCEBF5"/>` +
        `<g id="w"${south ? ` transform="rotate(180 170 ${13 + (H + 1) / 2})"` : ""}><rect class="kcj-s" data-c="" x="12" y="13" width="316" height="${H + 2}" fill="transparent"/><path d="M12 ${eq}h316" stroke="#7FA9C4" stroke-width="2" stroke-dasharray="6 5" pointer-events="none"/><g id="on">${here.map(land).join("")}</g><g id="sl">${jig ? todo.map(slot).join("") : ""}</g><g id="fx"></g></g></g>` +
        `<rect x="12" y="13" width="316" height="${H + 2}" rx="8" fill="none" stroke="${N}" stroke-width="2" pointer-events="none"/><g pointer-events="none">${kind === "sea" ? "" : rose}</g><g id="tr"></g>`);
      const $ = q => svg.querySelector(q), tr = $("#tr"), on = $("#on"), sl = $("#sl"), fx = $("#fx");
      svg.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target !== svg) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });

      if (jig) {
        const cols = Math.min(4, Math.ceil(todo.length / 2)), rows = Math.ceil(todo.length / cols), cw = 332 / cols, ch = 112 / rows; let left = todo.length;
        tr.innerHTML = todo.map((k, n) => {
          const b = box(tray[k]), r = Math.floor(n / cols), m = r === rows - 1 && todo.length % cols ? todo.length % cols : cols, x = 170 + (n % cols - (m - 1) / 2) * cw, y = H + 24 + ch * (r + .5), s = Math.min(1, (cw - 10) / (b[2] - b[0]), (ch - 5) / (b[3] - b[1]));
          return `<g class="kcj-p" data-c="${k}" tabindex="0" role="button" aria-label="${G.CONT[k]}"><rect x="${x - cw / 2 + 2}" y="${y - ch / 2}" width="${cw - 4}" height="${ch}" fill="transparent"/><g transform="translate(${x} ${y}) rotate(${south ? 180 : 0}) scale(${s}) translate(${-(b[0] + b[2]) / 2} ${-(b[1] + b[3]) / 2})"><path d="${tray[k]}" transform="translate(0 3)" fill="${N}" opacity=".18"/><path d="${tray[k]}" fill="${C[k][0]}" stroke="${N}" stroke-width="${2.6 / s}" stroke-linejoin="round"/>${peg(at[k][0], at[k][1], 5.500 / s)}</g></g>`;
        }).join("");
        const put = k => { on.insertAdjacentHTML("beforeend", land(k)); sl.querySelector(`[data-c="${k}"]`).remove(); tr.querySelector(`[data-c="${k}"]`).remove(); BP.tone(300 + (7 - left) * 50, .15, { type: "triangle" }); if (--left) R.msg(C[k][2]); else R.win(kind === "set" ? "Seven continents make up all the big land on Earth." : south ? "A map can have south at the top. Space has no up or down." : "You carry a map of the world in your head."); };
        const drop = (s, el) => { const k = el.dataset.c, to = s.dataset.c; if (to === k) return put(k); R.oops(`${to ? `${G.CONT[to]} goes there.` : "That spot is open sea."} ${C[k][2]}`); };
        tr.querySelectorAll(".kcj-p").forEach(el => BP.piece(el, { spots: ".kcj-s", fits: (s, el) => s.dataset.c === el.dataset.c, reach: 16, can: () => !R.over, drop, tap: el => { if (!el.classList.contains("held")) BP.say(G.CONT[el.dataset.c] + "."); } }));
        R.msg(kind === "set" ? "Put each continent in its place." : south ? "South is at the top now. Build the world upside down." : "No outlines this time. Put them back from memory.");
        R.helper(() => put(tr.firstChild.dataset.c)); R.sol = () => tr.firstChild && tr.firstChild.dataset.c; return;
      }

      if (kind === "sea") {
        const ids = R.mix(Object.keys(SEA)); let left = 5;
        sl.innerHTML = Object.keys(SEA).flatMap(k => SEA[k][1].map(q => { const [x, y0] = P.xy(...q), y = Math.max(23, y0); return `<g class="kcj-s" data-c="${k}" tabindex="0" role="button" aria-label="empty sea"><ellipse cx="${x}" cy="${y}" rx="30" ry="22" fill="transparent"/><ellipse class="sh" cx="${x}" cy="${y}" rx="${k === "r" ? 40 : 27}" ry="${k === "r" || k === "s" ? 9 : 17}" fill="#BFD9E8" stroke="${N}" stroke-width="1.800" stroke-dasharray="4 3"/></g>`; })).join("");
        const boat = k => `<path d="M0-26v18M0-26q17 5 15 16H0z" fill="#FFFDF8" stroke="${N}" stroke-width="2.200" stroke-linejoin="round"/><path d="M-33-8h66l-7 18h-52z" fill="${{ p: "#F2B8A0", a: "#F6DE8D", i: "#A9C79A", s: "#CCBFDD", r: "#FFFFFF" }[k]}" stroke="${N}" stroke-width="2.500" stroke-linejoin="round"/><text y="5" text-anchor="middle" font-size="11.500" font-weight="800" fill="${N}">${SEA[k][0]}</text>`;
        tr.innerHTML = `<path d="M0 ${H + 34}q21-9 42 0t43 0 42 0 43 0 42 0 43 0 42 0 43 0v100H0z" fill="#A8CFE8"/>` + ids.map((k, n) => { const x = n < 3 ? 62 + n * 108 : 116 + (n - 3) * 108, y = H + 68 + (n < 3 ? 0 : 51); return `<g class="kcj-b" data-c="${k}" tabindex="0" role="button" aria-label="${SEA[k][0]} Ocean boat"><rect x="${x - 40}" y="${y - 28}" width="80" height="44" fill="transparent"/><g transform="translate(${x} ${y})">${boat(k)}</g></g>`; }).join("");
        const put = k => { sl.querySelectorAll(`[data-c="${k}"]`).forEach((q, n) => { const c = q.lastChild; if (!n) fx.insertAdjacentHTML("beforeend", `<text x="${c.getAttribute("cx")}" y="${+c.getAttribute("cy") + 4}" text-anchor="middle" font-size="12" font-weight="800" font-style="italic" fill="${N}">${SEA[k][0]}</text>`); q.remove(); }); tr.querySelector(`[data-c="${k}"]`).remove(); BP.tone(520 - left * 40, .2); if (--left) R.msg(SEA[k][2]); else R.win("Five oceans, but the water joins up as one."); };
        tr.querySelectorAll(".kcj-b").forEach(el => BP.piece(el, { spots: ".kcj-s", fits: (s, el) => s.dataset.c === el.dataset.c, reach: 16, can: () => !R.over, tap: el => { if (!el.classList.contains("held")) R.msg(SEA[el.dataset.c][2]); }, drop: (s, el) => { const k = el.dataset.c, to = s.dataset.c; if (to === k) return put(k); R.oops(`${to ? `That is the ${SEA[to][0]} Ocean.` : "Aim for a ring in the sea."} ${SEA[k][2]}`); } }));
        R.msg("Send each boat to its ocean. Tap one for a clue."); const first = () => tr.querySelector(".kcj-b"); R.helper(() => put(first().dataset.c)); R.sol = () => first() && first().dataset.c; return;
      }

      /* compass hops: a balloon rides the wind from one continent to the next */
      const hops = 3 + (R.level > 1 ? 1 : 0), path = [R.pick(["af", "eu", "na", "sa", "oc", "as"])], dirs = [];
      while (dirs.length < hops) { const now = path[path.length - 1], o = Object.entries(HOP[now]).filter(([, k]) => !path.includes(k) && (k !== "an" || dirs.length === hops - 1)); if (!o.length) { path.length = 1; dirs.length = 0; path[0] = R.pick(["af", "eu", "na", "sa", "oc", "as"]); continue; } const [w, k] = R.pick(o); dirs.push(w); path.push(k); }
      const word = { north: "north", south: "south", east: "east", west: "west" }, ball = $("#fx"); let n = 0, pos = at[path[0]].slice(), go = null;
      ball.setAttribute("pointer-events", "none");
      const paint = () => { ball.innerHTML = path.slice(0, n).map((k, j) => `<path d="M${at[k][0]} ${at[k][1]}L${at[path[j + 1]][0]} ${at[path[j + 1]][1]}" stroke="${N}" stroke-width="2.500" stroke-dasharray="2 6" stroke-linecap="round" fill="none"/>`).join("") + `<g transform="translate(${pos[0]} ${pos[1]})"><path d="M-6-14L-4-4M6-14L4-4" stroke="${N}" stroke-width="1.800"/><path d="M0-46c15 0 19 12 15 20-3 7-8 9-9 13H-6c-1-4-6-6-9-13-4-8 0-20 15-20z" fill="#D9776C" stroke="${N}" stroke-width="2.500"/><path d="M0-46c-7 6-7 26-2 33M0-46c7 6 7 26 2 33" fill="none" stroke="${N}" stroke-width="1.500"/><rect x="-6" y="-6" width="12" height="9" rx="2" fill="#C9A98A" stroke="${N}" stroke-width="2"/></g>`; };
      sl.innerHTML = Object.keys(C).map(k => slot(k).replace(/fill="#BFD9E8"/, `fill="transparent"`).replace("empty spot", G.CONT[k]).replace(/stroke-dasharray="4 3"/, "")).join("");
      tr.innerHTML = `<g transform="translate(170 ${H + 44})"><path d="M-9 0h18" stroke="${N}" stroke-width="0"/><rect x="-92" y="-15" width="184" height="32" rx="10" fill="#FFFDF8" stroke="${N}" stroke-width="2.500"/><text id="tx" y="7" text-anchor="middle" font-size="17" font-weight="800" fill="${N}"></text></g>`;
      const ask = () => { $("#tx").textContent = `Wind to the ${word[dirs[n]]}`; R.msg(`The wind blows ${dirs[n]}. Where will the balloon land?`); };
      const land1 = k => { const a = pos.slice(), z = at[k]; let t = 0; n++; paint(); go = R.loop(dt => { t = Math.min(1, t + dt / .8); const e = t * t * (3 - 2 * t); pos = [a[0] + (z[0] - a[0]) * e, a[1] + (z[1] - a[1]) * e - Math.sin(e * Math.PI) * 16]; paint(); if (t >= 1) { go = null; if (n === hops) R.win("North is up on this map, so east is on your right."); else ask(); return false; } }); };
      sl.querySelectorAll(".kcj-s").forEach(s => s.addEventListener("click", () => {
        if (R.over || go) return; const k = s.dataset.c, a = at[path[n]], z = at[k]; if (k === path[n + 1]) { BP.sfx.pop(); return land1(k); }
        const dx = z[0] - a[0], dy = z[1] - a[1], way = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "east" : "west") : dy > 0 ? "south" : "north";
        R.oops(k === path[n] ? "The balloon is there now. Follow the wind." : way === dirs[n] ? "Close. A nearer continent lies that way." : `That would be ${way}. Look at the compass.`);
      }));
      paint(); ask(); R.helper(() => { if (!go) land1(path[n + 1]); }); R.sol = () => path[n + 1];
    }
  });
})();
