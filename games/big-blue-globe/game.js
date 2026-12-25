/* Big Blue Globe (Sprout, ages 4 to 6): turn the globe, find sea and land, and meet the 7 continents. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, st = `stroke="${N}" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"`;
  const C = { // continent: name, who lives there, where they stand, color, how to say them
    af: ["Africa", "giraffe", [24, -2], "#EBC98F", "Giraffes live here."], as: ["Asia", "panda", [103, 34], "#F2B8A0", "Giant pandas live here."],
    eu: ["Europe", "hedgehog", [17, 50], "#CCBFDD", "Hedgehogs live here."], na: ["North America", "bison", [-103, 45], "#F6DE8D", "Bison live here."],
    sa: ["South America", "llama", [-66, -16], "#A9C79A", "Llamas live here."], oc: ["Australia", "kangaroo", [134, -25], "#E9A98F", "Kangaroos live here."],
    an: ["Antarctica", "penguin", [40, -82], "#FBFDFE", "Emperor penguins live here."]
  };
  const ALSO = { af: ["zebra", [33, -14], "Zebras live here."], as: ["tiger", [80, 22], "Tigers live here."], sa: ["toucan", [-56, -8], "Toucans live here."], oc: ["koala", [147, -30], "Koalas live here."] }; // a second animal for some continents
  const WET = ["whale", "fish", "octopus", "boat", "orca", "salmon"], DRY = ["house", "car", "tree", "sheep", "goat", "pig", "rabbit", "dog", "cat"], LOOK = [[15, 10], [-75, 15], [115, 5], [-50, -10], [45, 15], [130, -20], [-15, 35], [80, 10]]; // things of the sea and of the land, and views that show enough of both
  const SEA = [[-150, 5], [-35, 28], [75, -28], [170, 30], [-120, -30], [-20, -30], [-165, -40], [55, -5], [160, 8], [-45, 48], [100, -45], [-95, -15], [-130, 30], [-150, -20], [-25, -5], [-30, 45], [65, 10], [85, -12], [60, -45], [-150, 40], [10, -45], [138, 22]], LAND = [[20, 8], [105, 50], [-100, 45], [-58, -10], [134, -25], [78, 24], [25, 24], [-112, 58], [2, 24], [85, 60], [26, -20], [95, 38], [-65, -28], [60, 55], [-90, 38]];
  const RX = 170, RY = 128, RR = 114;
  let lift = [0, 0]; // where the last touch ended, so a thing stays where it was let go
  ["pointerup", "click"].forEach(t => window.addEventListener(t, e => { lift = [e.clientX, e.clientY]; }, true));
  BP.run({
    key: "gbb", title: "Big Blue Globe", per: 5, grace: 2,
    how: [["🌍", "Drag the globe to turn it. The arrows turn it too."], ["🔎", "Look for land, sea and animals."], ["👆", "Tap what you find, or drag it home."]],
    css: `.bg-g { cursor: grab; touch-action: none; } .bg-t { display: grid; grid-template-columns: repeat(4, 58px); gap: 10px; justify-content: center; } .bg-t .act { padding: 0; } .bg-t svg { width: 30px; height: 30px; } .bg-k { display: flex; gap: 14px; justify-content: center; } .bg-k button { width: 92px; height: 92px; padding: 8px; border: 3px solid #3E5C76; border-radius: 22px; background: #FFFDF8; cursor: grab; touch-action: none; } .bg-k svg { width: 70px; height: 70px; pointer-events: none; } .bg-j { cursor: pointer; } .bg-b, .bg-h { cursor: grab; }`,
    round(R) {
      const hard = R.level - 1, G = BP.geo, order = BP.shuffle(Object.keys(C), R.setRnd), lead = order.indexOf(Object.keys(C)[R.n * 3 % 7]); [order[0], order[lead]] = [order[lead], order[0]]; let lon = 0, lat = 12, spin = null, zone = null, busy = false;
      const C1 = {}; for (const k in C) { const b = ALSO[k] && R.rnd() < .5 ? ALSO[k] : [C[k][1], C[k][2], C[k][4]]; C1[k] = [C[k][0], b[0], b[1], C[k][3], b[2]]; } // this round's animals
      const things = [], met = new Set(order.slice(0, R.i > 2 ? (R.i - 2) * 2 : 0)), shown = {}; // continents get their color when we meet them
      if (R.i < 2) Object.keys(C).forEach(k => met.add(k));
      const svg = R.svg(340, 304, `<rect width="340" height="304" fill="#F3E9D8"/><path d="M0 0h340v14H0z" fill="#EADCC3"/><path d="M0 266h340v38H0z" fill="#D9BD94"/><path d="M0 266h340" stroke="${N}" stroke-width="3"/>` +
        `<path d="M170 246v18M122 270q48-20 96 0z" fill="#C9A98A" ${st}/><path d="M${RX - 62} 21a124 124 0 1 0 124 0" fill="none" stroke="${N}" stroke-width="10" stroke-linecap="round" transform="rotate(0 170 128)"/><path d="M${RX - 62} 21a124 124 0 1 0 124 0" fill="none" stroke="#C9A98A" stroke-width="4" stroke-linecap="round"/>` +
        `<g class="bg-g"><circle data-c="sea" cx="${RX}" cy="${RY}" r="${RR}" fill="#9CC8E4"/>${Object.keys(C).map(k => `<path data-c="${k}" stroke="${N}" stroke-width="1.500" stroke-linejoin="round"/>`).join("")}<g id="who"></g><path d="M${RX - 84} ${RY - 52}q20-34 54-46" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round" pointer-events="none"/><circle cx="${RX}" cy="${RY}" r="${RR}" fill="none" ${st} pointer-events="none"/></g><g id="top"></g>`);
      const sel = q => svg.querySelector(q), who = sel("#who"), paths = {}; Object.keys(C).forEach(k => { paths[k] = sel(`path[data-c="${k}"]`); });
      function draw() {
        const g = G.globe(lon, lat, RR, RX, RY);
        for (const k in C) { paths[k].setAttribute("d", g.path(G.cont[k])); paths[k].setAttribute("fill", met.has(k) ? C[k][3] : "#E6DDCB"); }
        who.innerHTML = Object.keys(shown).map(k => { const [x, y, z] = g.xy(...C1[k][2]), s = 34 + 28 * z; return z > .12 ? `<g data-c="${k}" class="bg-a"><circle cx="${x}" cy="${y}" r="${s * .56}" fill="#FFFDF8" stroke="${N}" stroke-width="2.500"/>${BP.picAt(C1[k][1], x, y, s * .84)}</g>` : ""; }).join("") + things.map(q => { const [x, y, z] = g.xy(q[1], q[2]); return z > .1 ? `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="27" fill="#FFFDF8" stroke="${N}" stroke-width="2.500"/>${BP.picAt(q[0], x, y, 40)}</g>` : ""; }).join("");
      }
      const turnTo = (a, b, then, extra) => { if (spin) spin(); const x0 = lon, y0 = lat, dx = ((a - x0 + 540) % 360) - 180 - (extra || 0); let t = 0; spin = R.loop(dt => { t = Math.min(1, t + dt / (extra ? 1.3 : .55)); const e = t * (2 - t); lon = x0 + dx * e; lat = y0 + (b - y0) * e; draw(); if (t >= 1) { lon = ((a + 540) % 360) - 180; spin = null; if (then) then(); return false; } }); };
      /* drag to turn */
      const ball = sel(".bg-g"); let from = null, moved = 0;
      ball.addEventListener("pointerdown", e => { if (busy || R.over) return; from = [e.clientX, e.clientY, lon, lat]; moved = 0; if (spin) { spin(); spin = null; } });
      const move = e => { if (!from) return; const k = 340 / (svg.getBoundingClientRect().width || 340), dx = (e.clientX - from[0]) * k, dy = (e.clientY - from[1]) * k; if (!moved && Math.hypot(dx, dy) < 7) return; moved = 1; lon = ((from[2] - dx * .52 + 540) % 360 + 360) % 360 - 180; lat = Math.max(-80, Math.min(80, from[3] + dy * .52)); draw(); };
      const up = () => { from = null; }; window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); R.clean(() => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); });
      ball.addEventListener("click", e => { if (moved) { moved = 0; return; } if (document.querySelector(".held")) return; const t = e.target.closest("[data-c]"); if (t && zone && !busy && !R.over) zone(t.dataset.c, !!t.closest(".bg-a")); });
      function arrows() {
        R.ctl.innerHTML = `<div class="bg-t">${[["left", "M20 5L8 16l12 11", -45, 0], ["up", "M5 20L16 8l11 12", 0, 35], ["down", "M5 12l11 12 11-12", 0, -35], ["right", "M12 5l12 11-12 11", 45, 0]].map(a => `<button type="button" class="act sky" data-dx="${a[2]}" data-dy="${a[3]}" aria-label="turn ${a[0]}"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="${a[1]}" fill="none" stroke="${N}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join("")}</div>`;
        R.ctl.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { if (busy || R.over) return; BP.sfx.tap(); turnTo(lon + +b.dataset.dx, Math.max(-75, Math.min(75, lat + +b.dataset.dy))); }));
      }
      const isSea = c => c === "sea";

      if (R.i === 0) { // what belongs on land, and what belongs in the sea
        [lon, lat] = LOOK[(R.n * 3 + R.level) % LOOK.length]; const n = hard ? 4 : 3, wet = R.pick(hard ? [1, 2, 3] : [1, 2]), team = R.mix([...R.mix(WET).slice(0, wet).map(q => [q, 1]), ...R.mix(DRY).slice(0, n - wet).map(q => [q, 0])]); let left = n; draw();
        R.ctl.innerHTML = `<div class="bg-k">${team.map(([q, w]) => `<button type="button" data-w="${w}" data-q="${q}" aria-label="${q}"${hard ? ' style="width:74px;height:74px"' : ""}>${BP.pic(q, hard ? 'style="width:54px;height:54px"' : "")}</button>`).join("")}</div>`;
        const drop = (s, el) => {
          const sea = isSea(s.dataset.c), want = el.dataset.w === "1"; if (busy || R.over) return; if (sea !== want) return R.oops(sea ? "That's the sea. Look for land." : "That's land. Look for the blue.");
          const b = svg.getBoundingClientRect(), k = 340 / (b.width || 340), p = lift[0] || lift[1] ? G.globe(lon, lat, RR, RX, RY).back((lift[0] - b.left) * k, (lift[1] - b.top) * k) : null, near = (sea ? SEA : LAND).slice().sort((x, y) => Math.abs(((x[0] - lon + 540) % 360) - 180) + Math.abs(x[1] - lat) - Math.abs(((y[0] - lon + 540) % 360) - 180) - Math.abs(y[1] - lat)).find(q => things.every(z => Math.hypot(z[1] - q[0], z[2] - q[1]) > 25)), [x, y] = p || near || [lon, lat];
          things.push([el.dataset.q, x, y]); el.remove(); BP.sfx.pop(); draw(); if (--left) R.msg(sea ? "Sea!" : "Land!"); else R.win(["On a globe, all the blue is water.", "The blue is sea, and the rest is land."][R.n % 2]);
        };
        R.ctl.querySelectorAll("button").forEach(b => BP.piece(b, { spots: ".bg-g [data-c]", can: () => !R.over, drop }));
        const next = () => { const el = R.ctl.querySelector(".bg-k button"), w = el.dataset.w === "1"; return [el, w ? sel('[data-c="sea"]') : Object.keys(C).map(k => paths[k]).find(p => p.getAttribute("d"))]; };
        R.msg("Land or sea? Drag each one to its place."); R.helper(() => { lift = [0, 0]; const [el, s] = next(); drop(s, el); }); R.sol = { next }; return;
      }
      if (R.i === 1) { // stop the globe a few times and put each ball in its jar
        const n = R.pick(hard ? [6, 7] : [4, 5, 5, 6]), wet = n - (n > 4 && R.rnd() < .5 ? 2 : 1), fewer = R.rnd() < .45, spots = R.mix([...R.mix(SEA).slice(0, wet).map(p => [p, 1]), ...R.mix(LAND).slice(0, n - wet).map(p => [p, 0])]); let k = 0, now = null; const got = [0, 0]; lon = R.int(-180, 180); lat = R.int(-20, 30); draw();
        const top = sel("#top"), jar = (q, x) => `<g data-j="${q}" class="bg-j" tabindex="0" role="button" aria-label="${q ? "sea" : "land"} jar"><path d="M${x} 184h66v100q0 9-9 9h-48q-9 0-9-9z" fill="#F4F9FB" ${st}/>${q ? `<path d="M${x + 13} 204q6-7 12 0t12 0 12 0" fill="none" stroke="#5E9CC4" stroke-width="5" stroke-linecap="round"/>` : `<path d="M${x + 13} 211l13-18 9 11 6-7 12 14z" fill="#EBC98F" ${st.replace("3.500", "2.400")}/>`}${Array.from({ length: got[q] }, (_, j) => `<circle cx="${x + 20 + (j % 2) * 26}" cy="${279 - Math.floor(j / 2) * 22}" r="10.500" fill="${q ? "#8FC1E0" : "#EBC98F"}" stroke="${N}" stroke-width="2.500"/>`).join("")}</g>`;
        const paint = () => {
          top.innerHTML = jar(1, 6) + jar(0, 268) + `<path d="M170 128v-30" ${st}/><circle cx="170" cy="128" r="4" fill="${N}"/>` + (now === null ? `<circle cx="170" cy="88" r="12" fill="#D9776C" ${st}/>` : `<g class="bg-b" tabindex="0" role="button" aria-label="ball"><circle cx="170" cy="82" r="30" fill="transparent"/><circle cx="170" cy="82" r="19" fill="#F6DE8D" ${st}/><path d="M160 74q4-5 9-5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`);
          const ball = top.querySelector(".bg-b"); if (ball) BP.piece(ball, { spots: ".bg-j", can: () => !R.over && now !== null, drop: s => put(+s.dataset.j) });
          top.querySelectorAll(".bg-j").forEach(j => { j.addEventListener("click", () => { if (document.querySelector(".held")) return; tap(+j.dataset.j); }); j.addEventListener("keydown", e => { if (e.key === "Enter") tap(+j.dataset.j); }); });
        };
        const go = () => { if (busy || k >= n) return; busy = true; const [p, sea] = spots[k++]; turnTo(p[0], p[1], () => { busy = false; now = sea; paint(); R.msg("Is the pin on land or sea?"); }, k === 1 ? 180 : 0); };
        const put = q => { if (busy || now === null) return; if (q !== now) return R.oops(now ? "That's blue. Blue is the sea." : "That's land. Look at the pin again."); got[q]++; now = null; BP.tone(q ? 392 : 523, .16, { type: "triangle" }); paint(); if (k < n) { R.msg(q ? "Sea!" : "Land!"); R.later(go, 700); return; } R.ready = true; R.msg(fewer ? "Which jar has fewer? Tap it." : "Which jar has more? Tap it."); };
        const tap = q => { if (R.over || busy) return; if (now !== null) return put(q); if (!R.ready) return; if (q === (fewer ? 0 : 1)) R.win(fewer ? "Our Earth has less land than sea." : "Most of our Earth is covered by sea."); else R.oops(fewer ? "Count the balls. The other jar has fewer." : "Count the balls. The other jar has more."); };
        paint(); R.msg("Spin the globe."); const b = R.button("Spin", () => { b.remove(); BP.sfx.tap(); go(); }, "butter"); b.innerHTML = `<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" style="vertical-align:-8px;margin-right:8px"><path d="M26 16a10 10 0 1 1-3-7M24 3v7h-7" fill="none" stroke="${N}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>Spin`;
        R.helper(() => { if (now !== null) put(now); else if (R.ready) tap(fewer ? 0 : 1); }); R.sol = () => (now !== null ? now : R.ready ? (fewer ? 0 : 1) : null); return;
      }
      const at = k => C1[k][2];
      if (R.i < 4) { // meet two continents
        const two = order.slice((R.i - 2) * 2, (R.i - 2) * 2 + 2); let j = 0, k = two[0]; shown[k] = 1; const a0 = at(k); lon = ((a0[0] + (R.rnd() < .5 ? 150 : -150) + 540) % 360) - 180; draw(); arrows();
        const say = () => R.msg(`Turn the globe. Find the ${C1[k][1]}.`); say(); R.sol = () => k;
        zone = (c, beast) => {
          if (c !== k) { if (isSea(c)) R.oops("That's the sea. Keep turning."); else if (met.has(c)) R.oops(`That's ${C[c][0]}. Keep turning.`); else R.oops("The animal isn't here. Keep turning."); return; }
          met.add(k); busy = true; BP.sfx.pop(); draw(); turnTo(...at(k)); const line = `This is ${C1[k][0]}. ${C1[k][4]}`; if (++j === 2) return R.win(line); R.msg(line); R.later(() => { busy = false; k = two[1]; shown[k] = 1; draw(); say(); }, 3400);
        };
        R.helper(() => { const [a, b] = at(k); turnTo(a, b, () => zone(k, true)); }); return;
      }
      // take them home again
      const team = R.mix(hard > 1 ? order : order.slice(0, 4)).slice(0, 3 + hard); let j = 0; order.forEach(k => met.add(k)); lon = R.pick([-160, 0, 100]); draw(); arrows();
      const say = () => { const k = team[j]; sel("#top").innerHTML = `<g class="bg-h" tabindex="0" role="button" aria-label="${C1[k][1]}"><circle cx="46" cy="256" r="42" fill="#FFFDF8" ${st}/>${BP.picAt(C1[k][1], 46, 256, 62)}</g>${team.slice(j + 1).map((q, z) => `<g opacity=".6">${BP.picAt(C1[q][1], 316 - z * 40, 284, 32)}</g>`).join("")}`; BP.piece(sel(".bg-h"), { spots: ".bg-g [data-c]", can: () => !R.over && !busy, drop: s => zone(s.dataset.c) }); R.msg(`Take the ${C1[k][1]} home to ${C[k][0]}.`); }; say(); R.sol = () => team[j];
      zone = c => { const k = team[j]; if (c !== k) return R.oops(isSea(c) ? "That's the sea. Look for land." : `That's ${C[c][0]}. Keep turning.`); shown[k] = 1; BP.sfx.pop(); draw(); if (++j === team.length) { sel("#top").innerHTML = ""; R.win("Earth has 7 continents. They are the big pieces of land."); } else say(); };
      R.helper(() => { const [a, b] = at(team[j]); turnTo(a, b, () => zone(team[j])); });
    }
  });
})();
