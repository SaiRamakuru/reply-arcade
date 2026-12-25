/* Latitude Launch (Dill, ages 10 to 12): read a rescue call in latitude and longitude, and land the balloon there. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, W = 340, H = 306, TOP = 40, D = Math.PI / 180;
  const wrap = o => ((o + 540) % 360) - 180, side = (v, a, b) => (Math.abs(v) < 1e-6 ? "" : " " + (v > 0 ? a : b));
  const deg = (v, a, b) => { const q = Math.abs(v), d = Math.floor(q + 1e-6), m = Math.round((q - d) * 60); return `${d}°${m ? ` ${m}′` : ""}${side(v, a, b)}`; };
  const LAT = v => deg(v, "N", "S"), LON = v => (Math.abs(Math.abs(v) - 180) < 1e-6 ? "180°" : deg(wrap(v), "E", "W"));
  // the same numbers with N or S, E or W: four very different places. [lat, lon, NE, NW, SE, SW]
  const AO = "the Atlantic Ocean", IO = "the Indian Ocean", PO = "the Pacific Ocean";
  const CALLS = [[8, 64, IO, "Venezuela", IO, "Brazil"], [12, 20, "Chad", AO, "Angola", AO], [25, 30, "Egypt", AO, "South Africa", AO], [13, 76, "India", "", IO, "Peru"], [8, 37, "Ethiopia", AO, "Tanzania", "Brazil"], [35, 65, "", AO, IO, "Argentina"], [20, 46, "Saudi Arabia", AO, "Madagascar", "Brazil"], [30, 22, "Libya", AO, "South Africa", AO], [15, 26, "Sudan", AO, "Zambia", AO], [5, 75, IO, "Colombia", IO, "Peru"], [26, 18, "Libya", AO, "Namibia", AO], [28, 67, "Pakistan", AO, IO, "Argentina"]];
  const NEAR = { Venezuela: ["Peru", "Argentina"], Brazil: ["Argentina", "Peru"], Chad: ["Egypt", "South Africa"], Angola: ["Egypt", "Nigeria"], Egypt: ["Nigeria", "Kenya"], "South Africa": ["Egypt", "Kenya"], India: ["China", "Thailand"], Peru: ["Brazil", "Argentina"], Ethiopia: ["Egypt", "Nigeria"], Tanzania: ["Egypt", "Nigeria"], Argentina: ["Brazil", "Venezuela"], "Saudi Arabia": ["Egypt", "Kenya"], Madagascar: ["Kenya", "South Africa"], Libya: ["Nigeria", "South Africa"], Sudan: ["Nigeria", "South Africa"], Zambia: ["Egypt", "Nigeria"], Namibia: ["Egypt", "Kenya"], Colombia: ["Brazil", "Argentina"], Pakistan: ["Thailand", "China"] };
  const WHERE = { Brazil: "Brazil fills the east side of South America.", Argentina: "Argentina is in the south of South America.", Peru: "Peru is on the west coast of South America.", Venezuela: "Venezuela is on the north coast of South America.", Egypt: "Egypt is in the northeast corner of Africa.", "South Africa": "South Africa is at the southern tip of Africa.", Nigeria: "Nigeria is in West Africa.", Kenya: "Kenya is in East Africa, on the equator.", China: "China is farther north and east.", Thailand: "Thailand is farther east.", [AO]: "The Atlantic lies between the Americas and Africa.", [IO]: "The Indian Ocean lies between Africa and Australia.", [PO]: "The Pacific lies between Asia and the Americas." };
  const LANDS = [[10, 45], [78, 22], [-60, -14], [134, -25], [22, 4], [-98, 40], [105, 32], [-72, -36], [30, -22], [45, 30], [-3, 15], [-100, 22], [100, 15], [20, 62], [-75, 50]], SEA = [[-38.3, 32.4], [80.4, -20.3], [-128.4, -34.6], [165.6, 32.3], [-20.4, -24.7], [-140.3, 40.6]];
  BP.run({
    key: "glt", title: "Latitude Launch", per: 5, grace: 3,
    how: [["📻", "Read the call at the top of the map."], ["🎈", "Drag the balloon or use the sliders. N is up, E is right."], ["📐", "Latitude comes first, then longitude. Between two lines, estimate."]],
    css: `.ll-m { cursor: grab; touch-action: none; } .ll-p { cursor: pointer; transition: transform .15s; transform-box: fill-box; transform-origin: center; } .ll-p:active { transform: scale(1.18); } .ll-o { position: absolute; inset: 0; pointer-events: none; will-change: transform; } .ll-c { display: grid; grid-template-columns: 1fr auto; column-gap: 14px; align-items: center; } .ll-c .sld { gap: 9px; margin: 0; } .ll-c .sld span, .ll-c .sld b { min-width: 16px; text-align: center; } .ll-c .act { grid-column: 2; grid-row: 1 / span 2; padding: 10px 16px; }`,
    round(R) {
      const G = BP.geo, L = R.level, hard = L - 1;
      /* a map window: middle, height in degrees, and how far apart its lines are */
      function view(lon, lat, tall, line) {
        const h = H - TOP, wide = tall * W / h / Math.cos(lat * D), b = [lon - wide / 2, lat - tall / 2, lon + wide / 2, lat + tall / 2], p = G.region(b, 0, TOP, W, h), over = b[2] > 180 ? 360 : 0;
        const box = q => G.all(q, over ? null : [b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2]);
        let land = box(p); if (over) land = G.all({ path: g => p.path(g.filter(P => P[0].some(z => z[0] > b[0] - 5))) + p.path(g.filter(P => P[0].some(z => z[0] + 360 < b[2] + 5)).map(P => P.map(r => r.map(z => [z[0] + 360, z[1]])))) });
        return { b, p, line, land, sea: line < 2 };
      }
      const pill = (x, y, t, w) => `<rect x="${x - w / 2}" y="${y - 10}" width="${w}" height="19" rx="6" fill="#FFFDF8" fill-opacity=".9"/><text x="${x}" y="${y + 4.500}" text-anchor="middle" font-size="12.500" font-weight="800" fill="${N}">${t}</text>`;
      function grid(v, o) {
        o = o || {}; let g = "", t = ""; const [w, s, e, n] = v.b, q = v.line, f = z => Math.abs(z) < 1e-6, wideL = q < 1 ? 52 : 46;
        for (let a = Math.ceil(s / q) * q; a <= n; a += q) { const y = v.p.xy(0, a)[1]; g += `<path d="M0 ${y}h${W}" stroke="${f(a) ? "#C4685E" : "#7E97AC"}" stroke-width="${f(a) ? 3 : 1.300}" ${f(a) ? "" : `stroke-opacity=".75"`}/>`; if (y > TOP + 12 && y < H - 30) t += pill(o.mid ? W / 2 + 26 : wideL / 2 + 3, y, LAT(a), wideL); }
        if (o.lat) t += f(0) && n > 0 && s < 0 ? pill(286, v.p.xy(0, 0)[1], "Equator", 66) : "";
        else for (let a = Math.ceil(w / q) * q; a <= e; a += q) { const x = v.p.xy(a, 0)[0], main = f(a) || f(a - 180); g += `<path d="M${x} ${TOP}v${H - TOP}" stroke="${main ? "#6B5B95" : "#7E97AC"}" stroke-width="${main ? 3 : 1.300}" ${main ? "" : `stroke-opacity=".75"`}/>`; if (x > 58 && x < W - 22 && !(o.every && Math.round(a / q) % o.every)) t += pill(x, H - 12, o.ask && a > 180 ? "?" : LON(a), o.ask && a > 180 ? 26 : q < 1 ? 50 : 44); }
        return [g, t];
      }
      const call = t => `<rect width="${W}" height="${TOP}" fill="#EADCC3"/><path d="M0 ${TOP}h${W}" stroke="${N}" stroke-width="3"/><g transform="translate(20 6)"><rect x="-8" y="6" width="32" height="21" rx="4" fill="#A9C79A" stroke="${N}" stroke-width="2.500"/><path d="M18 6l7-9" stroke="${N}" stroke-width="2.500" stroke-linecap="round"/><circle cx="2" cy="16.500" r="5" fill="#FFFDF8" stroke="${N}" stroke-width="2"/><path d="M12 13h7M12 19h7" stroke="${N}" stroke-width="2" stroke-linecap="round"/></g><text x="${W / 2 + 14}" y="27" text-anchor="middle" font-size="19" font-weight="800" fill="${N}">${t}</text>`;
      const sheet = (v, t, o) => { const [g, tx] = grid(v, o); return R.svg(W, H, `<rect width="${W}" height="${H}" fill="#CFE3EF"/><path d="${v.land}" fill="#EFE3C8" stroke="#8FA3B3" stroke-opacity=".6" stroke-width=".9" stroke-linejoin="round"/>${v.sea ? [[70, 92], [214, 74], [140, 138], [282, 150], [92, 196], [226, 214], [306, 246], [150, 262]].map(q => `<path d="M${q[0]} ${q[1]}q6-7 12 0t12 0 12 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join("") : ""}<g class="ll-m"><rect y="${TOP}" width="${W}" height="${H - TOP}" fill="transparent"/>${g}</g><g id="tried" pointer-events="none"></g><g pointer-events="none">${tx}</g><g id="fly" pointer-events="none"></g>${call(t)}`); };
      const balloon = (x, y, up) => { const by = y - 26 - up * 22; return `<ellipse cx="${x}" cy="${y}" rx="${9 - up * 3}" ry="${3.500 - up}" fill="${N}" opacity=".28"/><path d="M${x} ${TOP}V${H}M0 ${y}h${W}" stroke="${N}" stroke-width="1.300" stroke-dasharray="3 5" opacity=".6"/><path d="M${x - 7} ${by + 2}l3 12M${x + 7} ${by + 2}l-3 12" stroke="${N}" stroke-width="2"/><path d="M${x} ${by + 4}q-17-11-17-24a17 17 0 0 1 34 0q0 13-17 24z" fill="#F2B8A0" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M${x} ${by + 3}q-8-11-8-24t8-16q8 3 8 16t-8 24z" fill="#FBF7EE" stroke="${N}" stroke-width="2"/><rect x="${x - 6}" y="${by + 14}" width="12" height="9" rx="2.500" fill="#C9A98A" stroke="${N}" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="3" fill="#D9776C" stroke="${N}" stroke-width="1.500"/>`; };
      const slider = (label, a, b, step, get, set) => { const l = document.createElement("label"), box = R.ctl.querySelector(".ll-c") || R.ctl.appendChild(Object.assign(document.createElement("div"), { className: "ll-c" })), ends = label === "South to north" ? "SN" : "WE"; l.className = "sld"; l.innerHTML = `<span>${ends[0]}</span><input type="range" min="0" max="${Math.round((b - a) / step)}" step="1" aria-label="${label}"><b>${ends[1]}</b>`; box.appendChild(l); const i = l.querySelector("input"); i.addEventListener("input", () => { if (!R.over) set(a + i.value * step); }); return () => { i.value = Math.round((get() - a) / step); }; };

      /* fly to a place and land. aim [lon, lat], tol in degrees, o.lat: latitude only, o.lon: longitude only */
      function fly(v, start, aim, step, tol, text, done, o) {
        o = o || {}; const svg = sheet(v, text, o), [w, s, e, n] = v.b, snap = z => Math.round(z / step) * step; let at = start.slice(), busy = false; const tried = [], lab = o.lab || (q => (o.lat ? LAT(q[1]) : `${LAT(q[1])}, ${LON(q[0])}`));
        const lo = [snap(w + (e - w) * .04 + step / 2), snap(s + (n - s) * .04 + step / 2)], hi = [snap(e - (e - w) * .04 - step / 2), snap(n - (n - s) * .16 - step / 2)], clamp = (z, k) => Math.max(lo[k], Math.min(hi[k], z)), syncs = [];
        const draw = up => { const [x, y] = v.p.xy(at[0], at[1]); air.innerHTML = balloon(x, y, up === undefined ? 1 : up); }, show = () => { syncs.forEach(f => f()); draw(); };
        at = [clamp(at[0], 0), clamp(at[1], 1)];
        if (!o.lon) syncs.push(slider("South to north", lo[1], hi[1], step, () => at[1], z => { at[1] = z; draw(); })); if (!o.lat) syncs.push(slider("West to east", lo[0], hi[0], step, () => at[0], z => { at[0] = z; draw(); }));
        R.stage.insertAdjacentHTML("beforeend", `<svg class="scene ll-o" viewBox="0 0 ${W} ${H}" aria-hidden="true"><clipPath id="llc"><rect y="${TOP + 1.5}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#llc)"></g></svg>`); const air = R.stage.querySelector(".ll-o g"); // the balloon has a layer of its own, so the map is not redrawn while it moves
        const map = svg.querySelector(".ll-m"); let on = false; const to = ev => { const r = svg.getBoundingClientRect(), k = W / (r.width || W), g = v.p.back((ev.clientX - r.left) * k, (ev.clientY - r.top) * k); if (!o.lat) at[0] = clamp(snap(g[0]), 0); if (!o.lon) at[1] = clamp(snap(g[1]), 1); show(); };
        map.addEventListener("pointerdown", ev => { if (busy || R.over) return; on = true; try { map.setPointerCapture(ev.pointerId); } catch (x) {} to(ev); }); map.addEventListener("pointermove", ev => { if (on && !busy) to(ev); }); const off = () => { on = false; }; map.addEventListener("pointerup", off); map.addEventListener("pointercancel", off);
        const judge = () => {
          const dLat = at[1] - aim[1], dLon = at[0] - aim[0];
          if (Math.abs(dLat) <= tol + 1e-6 && Math.abs(dLon) <= tol + 1e-6) { at = aim.slice(); show(); draw(0); return done(); }
          tried.push(at.slice()); svg.querySelector("#tried").innerHTML = tried.slice(-2).map(q => { const [x, y] = v.p.xy(q[0], q[1]), t = lab(q), tw = t.length * 7.200 + 10; return `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="${N}" stroke-width="2.500"/>` + pill(Math.max(tw / 2 + 2, Math.min(W - tw / 2 - 2, x)), y + 17, t, tw); }).join("");
          const wrongLat = Math.abs(dLat) > tol; R.oops(o.miss ? o.miss(dLon) : wrongLat ? (at[1] * aim[1] < 0 ? (aim[1] > 0 ? "That's the south half. Go north." : "That's the north half. Go south.") : dLat > 0 ? "Too far north." : "Too far south.") : at[0] * aim[0] < 0 && Math.abs(aim[0]) < 90 ? (aim[0] > 0 ? "That's the west half. Go east." : "That's the east half. Go west.") : dLon > 0 ? "Too far east." : "Too far west.");
          draw();
        };
        const land = R.button("Land here", () => { if (busy) return; busy = true; let t = 0; R.loop(dt => { t = Math.min(1, t + dt / .7); draw(1 - t); if (t < 1) return; busy = false; judge(); return false; }); }, "butter"); const row = land.parentNode; R.ctl.querySelector(".ll-c").appendChild(land); row.remove();
        show(); R.helper(() => { at = aim.slice(); show(); R.msg("The balloon is over the right spot. Now land it."); }); R.fly = { aim, set: z => { at = z.slice(); show(); }, idx: () => [Math.round((aim[1] - lo[1]) / step), Math.round((aim[0] - lo[0]) / step)] };
        return svg;
      }
      const sign = () => (R.rnd() < .5 ? -1 : 1);

      if (R.i === 0) { // north or south
        const [lon, lat] = [[-82, 4], [18, 8], [112, 8], [-50, 6], [70, 4], [-100, 8], [0, 4], [95, 6]][(R.n + L) % 8], v = view(lon, lat, 124, 20), a = [R.pick([20, 40]) * sign(), R.pick([10, 30, -10, -30]), R.pick([15, 35, 45, 25, -15, -35, -25])][hard];
        R.msg("Find the latitude. Land the balloon there.");
        fly(v, [lon, a > 0 ? 2 : 30], [lon, a], 1, hard ? 2 : 3, `Land at ${LAT(a)}`, () => R.win("Latitude counts degrees north or south of the equator."), { lat: true }); return;
      }
      if (R.i === 1) { // both numbers
        const mid = [4, -84, 96, 60, -44, 104][(R.n + L) % 6], v = view(mid, 6, 112, 20), a = [R.pick([20, 40]), R.pick([10, 30]), R.pick([15, 25, 35])][hard] * sign(), lons = Array.from({ length: 73 }, (_, k) => -180 + k * 5).filter(o => o && Math.abs(o - mid) < 52 && Math.abs(o - mid) > 9 && Math.abs(o) < 156 && [o % 20 === 0, Math.abs(o % 20) === 10, Math.abs(o % 10) === 5][hard]), aim = [R.pick(lons), a];
        R.msg("Latitude comes first, then longitude."); fly(v, [mid - 2, 2], aim, 1, hard ? 2 : 3, `Land at ${LAT(aim[1])}, ${LON(aim[0])}`, () => R.win("Longitude counts degrees east or west of the prime meridian.")); return;
      }
      if (R.i === 2) { // between the lines
        const z = L === 3, list = z ? SEA : LANDS, [lon, lat] = list[(R.n * 4 + L) % list.length], v = z ? view(lon, lat, 3.4, 1) : view(lon, lat, 44, 10), m = z ? R.pick([15, 30, 45]) / 60 : 0, m2 = z ? R.pick([15, 30, 45]) / 60 : 0;
        const near = (c, r) => (z ? Math.floor(Math.abs(c)) * Math.sign(c) + Math.sign(c) * r : Math.round(c / 10) * 10 + (L === 1 ? 5 * sign() : R.pick([2, 3, 7, 8, -2, -3, -7, -8]))), aim = [near(lon, m2), near(lat, m)];
        R.msg(z ? "One degree has 60 minutes." : "This spot is between two lines.");
        fly(v, [lon + (v.b[2] - lon) * .4, lat - (v.b[3] - lat) * .5], aim, z ? 1 / 12 : 1, z ? 1 / 11 : L === 1 ? 1 : 1, `Land at ${LAT(aim[1])}, ${LON(aim[0])}`, () => R.win(z ? "30 minutes is half a degree, because a degree has 60 minutes." : "You can read a spot between two lines by its share of the gap.")); return;
      }
      if (R.i === 3) { // the same numbers can point to four places
        const v = view(0, 5, 142, 20), c = CALLS[(R.n + hard * 2) % CALLS.length], four = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map((q, k) => ({ lat: c[0] * q[0], lon: c[1] * q[1], place: c[2 + k] })), good = four.filter(q => q.place), land = good.filter(q => !q.place.startsWith("the")), aim = R.rnd() < .7 ? R.pick(land) : R.pick(good.filter(q => q.place.startsWith("the")).concat(land));
        const svg = sheet(v, `Call from ${LAT(aim.lat)}, ${LON(aim.lon)}`, { every: 2, mid: true }), pin = (q, k) => { const [x, y] = v.p.xy(q.lon, q.lat); return `<g class="ll-p" data-k="${k}" tabindex="0" role="button" aria-label="pin ${k + 1}"><g transform="translate(${x} ${y})${q.lat < 0 ? " scale(1 -1)" : ""}"><circle cy="-14" r="23" fill="transparent"/><path d="M0 0q-12-13-12-21a12 12 0 0 1 24 0q0 8-12 21z" fill="#F6DE8D" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><circle cy="-21" r="4" fill="${N}"/></g></g>`; };
        svg.querySelector("#fly").insertAdjacentHTML("beforebegin", `<g id="land"></g>` + four.map(pin).join("")); R.msg("Which pin sent the call?"); const at = four.indexOf(aim); let found = false;
        const name = () => {
          const sea = aim.place.startsWith("the"), id = !sea && G.list.find(q => q.name === aim.place).id, opts = R.mix(sea ? [AO, IO, PO] : [aim.place, ...NEAR[aim.place]]); found = true; if (id) svg.querySelector("#land").innerHTML = `<path d="${v.p.path(G.shape(id))}" fill="#F2B8A0" stroke="${N}" stroke-width="2.200" stroke-linejoin="round" pointer-events="none"/>`; { const [x, y] = v.p.xy(aim.lon, aim.lat); svg.querySelectorAll(".ll-p").forEach(e => e.remove()); svg.querySelector("#fly").innerHTML = `<circle cx="${x}" cy="${y}" r="6" fill="#F6DE8D" stroke="${N}" stroke-width="3"/>`; }
          R.msg(sea ? "That's the pin. Which ocean is it in?" : "That's the pin. Which country is it in?");
          R.choices(opts.map(o => ({ v: o, html: o.replace("the ", ""), label: o.replace("the ", "") })), o => { if (o === aim.place) R.win("North or south, east or west. The letters matter as much as the numbers."); else R.oops(WHERE[o]); }, "words"); R.sol = () => aim.place.replace("the ", "");
        };
        const tap = k => { if (found || R.over) return; const q = four[k]; if (k === at) { BP.sfx.pop(); return name(); } R.oops(q.lat !== aim.lat ? (aim.lat > 0 ? "That's the south half. Go north." : "That's the north half. Go south.") : aim.lon > 0 ? "That's the west half. Go east." : "That's the east half. Go west."); };
        svg.querySelectorAll(".ll-p").forEach(e => { e.addEventListener("click", () => tap(+e.dataset.k)); e.addEventListener("keydown", x => { if (x.key === "Enter") tap(+e.dataset.k); }); });
        R.helper(() => { if (!found) tap(at); else R.ctl.querySelectorAll(".opt").forEach(b => { if (b.getAttribute("aria-label") === aim.place.replace("the ", "")) b.classList.add("yes"); }); }); R.sol = () => at; return;
      }
      // over the date line
      const hops = hard ? [[165, 25], [170, 25], [175, 15], [165, 35], [170, 30], [175, 35], [155, 45], [175, 25], [160, 35]] : [[160, 30], [170, 20], [150, 50], [160, 40], [170, 30], [150, 40], [170, 40], [160, 50], [150, 60]], hop = R.n * 5 % 18, east = hop % 2 === 0, [from, far] = hops[hop >> 1], a0 = east ? from : 360 - from, a1 = east ? from + far : 360 - from - far, y0 = R.pick([-12, 14, 26]), v = view(180, 2, 100, 10), way = `${far}° ${east ? "east" : "west"}`;
      R.msg(east ? "Fly east, past the date line." : "Fly west, past the date line.");
      const svg = fly(v, [a0, y0], [a1, y0], 1, 2, `From ${LON(a0)}, fly ${way}`, () => {
        const q = a1 > 180 ? 360 - a1 : a1, right = LON(a1), list = R.mix([right, `${from + far}° ${east ? "E" : "W"}`, `${q}° ${east ? "E" : "W"}`]);
        R.ctl.innerHTML = ""; R.msg("Good landing. What is the longitude here?"); R.sol = () => right; R.fly = null;
        R.choices(list.map(o => ({ v: o, html: o, label: o })), o => { if (o === right) R.win(east ? "Going east over the date line, the calendar goes back a day." : "Going west over the date line, the calendar moves ahead a day."); else R.oops(/^(1[89]|2)\d+/.test(o) && parseInt(o) > 180 ? "Longitude stops at 180. Then it counts down again." : east ? "Past 180 going east, you are in the west half." : "Past 180 going west, you are in the east half."); }, "words");
        R.helper(() => R.ctl.querySelectorAll(".opt").forEach(b => { if (b.getAttribute("aria-label") === right) b.classList.add("yes"); }));
      }, { lon: true, every: 2, ask: true, lab: q => `${Math.abs(Math.round(q[0] - a0))}° flown`, miss: d => ((east ? d : -d) > 0 ? "That's too far. Each line is 10 degrees." : "Not far enough yet. Each line is 10 degrees.") });
      const [sx, sy] = v.p.xy(a0, y0); svg.querySelector("#tried").insertAdjacentHTML("beforebegin", `<circle cx="${sx}" cy="${sy}" r="6" fill="#D9776C" stroke="${N}" stroke-width="2.500" pointer-events="none"/>`);
    }
  });
})();
