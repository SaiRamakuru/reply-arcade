/* Time Zone Hop (Dill, ages 10 to 12): spin Earth to find who is awake, then hop from zone to zone and over the date line.
   Every offset is standard time, checked against the IANA time zone data. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, st = (w, f) => `fill="${f || "none"}" stroke="${N}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // hours from London, longitude, latitude
  const C = { "London": [0, -.1, 51.5], "Lagos": [1, 3.4, 6.5], "Cairo": [2, 31.2, 30], "Nairobi": [3, 36.8, -1.3], "New Delhi": [5.5, 77.2, 28.6], "Dhaka": [6, 90.4, 23.8], "Bangkok": [7, 100.5, 13.8], "Beijing": [8, 116.4, 39.9], "Tokyo": [9, 139.7, 35.7], "Brisbane": [10, 153, -27.5], "Honolulu": [-10, -157.9, 21.3], "Los Angeles": [-8, -118.2, 34], "Mexico City": [-6, -99.1, 19.4], "New York": [-5, -74, 40.7], "Lima": [-5, -77, -12], "Brasília": [-3, -47.9, -15.8] };
  const FILL = { na: "#F6DE8D", sa: "#A9C79A", eu: "#CCBFDD", as: "#F2B8A0", af: "#E7C79A", oc: "#B9D7A8", an: "#fff" }, D = Math.PI / 180, day = h => ((h % 24) + 24) % 24, awake = h => day(h) >= 7 && day(h) <= 21;
  const say = h => { h = day(h); const H = Math.floor(h), m = h % 1 ? "30" : "00"; return `${H % 12 || 12}:${m} ${H < 12 ? "AM" : "PM"}`; };
  const AT = [[7, "Make it 7 in the morning here:"], [12, "Make it noon here:"], [20, "Make it 8 at night here:"]];
  const MEET = [[["New York", "London", "Nairobi"], ["Lagos", "New Delhi", "Beijing"], ["Mexico City", "Brasília", "London"], ["Nairobi", "Bangkok", "Brisbane"], ["Brasília", "Lagos", "New Delhi"], ["Los Angeles", "New York", "Lagos"]], [["Los Angeles", "Brasília", "Nairobi"], ["New York", "Cairo", "Bangkok"], ["Honolulu", "New York", "Lagos"], ["London", "New Delhi", "Brisbane"], ["Lima", "Cairo", "Dhaka"]]];
  const key = el => el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });

  /* rounds 1 to 3: Earth from above. The ring of hours stays still, with noon toward the Sun, and Earth turns inside it */
  function globe(R) {
    const X = 170, Y = 162, RR = 94, hard = R.level > 1, polar = { put: (lon, lat) => { const r = (90 - Math.max(-52, lat)) / 142 * RR, a = lon * D; return [r * Math.cos(a), -r * Math.sin(a)]; } };
    const land = ["oc", "as", "af", "eu", "sa", "na"].map(c => `<path d="${BP.geo.cont[c].map(P => "M" + P[0].map(p => polar.put(p[0], p[1]).map(v => v.toFixed(1)).join(" ")).join("L") + "z").join("")}" fill="${FILL[c]}" stroke="${N}" stroke-width="1.100" stroke-linejoin="round"/>`).join("");
    const ang = h => (h - 6) * 15 * D, pt = (h, r) => [X + r * Math.cos(ang(h)), Y - r * Math.sin(ang(h))], arc = (a, b, r1, r2) => { const p = [pt(a, r2), pt(b, r2), pt(b, r1), pt(a, r1)].map(q => q.map(v => v.toFixed(1)).join(" ")), big = b - a > 12 ? 1 : 0; return `M${p[0]}A${r2} ${r2} 0 ${big} 0 ${p[1]}L${p[2]}A${r1} ${r1} 0 ${big} 1 ${p[3]}z`; };
    let names, ask = null, h = R.int(0, 23), on = {}, busy = false;
    const names5 = () => { for (; ;) { const l = []; for (const n of R.mix(Object.keys(C))) if (l.length < (hard ? 6 : 5) && l.every(q => { const g = Math.abs(C[q][0] - C[n][0]); return Math.min(g, 24 - g) >= 2.5; })) l.push(n); if (l.length < 5) continue; h = R.int(0, 47) / 2; const loc = l.map(n => day(h + C[n][0])), up = loc.filter(awake).length; if (up > 1 && up < l.length && loc.every(t => Math.abs(t - 7) > .9 && Math.abs(t - 21) > .9)) return l; } };
    if (R.i === 0) { const pool = Object.keys(C).filter(n => hard || C[n][0] % 1 === 0); names = [R.pick(pool)]; ask = R.pick(AT); h = day(ask[0] - C[names[0]][0] + R.pick([5, 7, 9, 12, 15, 17])); }
    if (R.i === 1) names = names5();
    if (R.i === 2) { const l = MEET[hard ? 1 : 0]; names = l[(R.n - 1) % l.length]; h = R.int(0, 23); if (names.every(n => awake(h + C[n][0]))) h = day(h + 12); }
    const nums = Array.from({ length: 24 }, (_, k) => { const [x, y] = pt(k, 107.5), t = k % 12 || 12, w = k % 6 === 0; return `<text x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle" font-size="${w ? 13.5 : 12}" font-weight="800" fill="${k >= 6 && k <= 18 ? N : "#fff"}">${t}</text>`; }).join("");
    const svg = R.svg(340, 306, `<rect width="340" height="306" fill="#CFE3F0"/><path d="M0 162h340v144H0z" fill="#6F8AA3"/>${[[22, 200], [44, 268], [14, 246], [318, 206], [300, 272], [326, 250], [62, 292], [284, 296]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="2.200" fill="#F6DE8D"/>`).join("")}` +
      `<circle cx="170" cy="17" r="13" ${st(3, "#F6DE8D")}/><path d="M144 17h-9M205 17h-9M150 5l-6-4M190 5l6-4" ${st(3)}/>` +
      `<circle cx="${X}" cy="${Y}" r="121" ${st(3, "#7F98AE")}/><path d="${arc(6, 18, RR, 119.5)}" fill="#FBF3DC"/>${R.i > 0 ? `<path d="${arc(7, 21, 115, 119.5)}" fill="#E0B84F"/>` : ""}${nums}` +
      `<text x="314" y="157" text-anchor="middle" font-size="12" font-weight="800" fill="${N}">6 AM</text><text x="26" y="157" text-anchor="middle" font-size="12" font-weight="800" fill="${N}">6 PM</text><text x="216" y="22" font-size="12" font-weight="800" fill="${N}">noon</text><text x="170" y="299" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">midnight</text>` +
      `<g class="tz-e"><circle cx="${X}" cy="${Y}" r="${RR}" ${st(3.5, "#A8CFE8")}/><g id="land">${land}</g><path d="M${X - RR} ${Y}a${RR} ${RR} 0 0 0 ${2 * RR} 0z" fill="#3E5C76" fill-opacity=".42"/><circle cx="${X}" cy="${Y}" r="3" fill="${N}"/></g><g id="pins"></g>`);
    const pins = svg.querySelector("#pins"), g = svg.querySelector("#land");
    pins.innerHTML = names.map(n => `<g class="${R.i === 1 ? "tz-c" : ""}" data-c="${n}" ${R.i === 1 ? `tabindex="0" role="button" aria-label="${n}" aria-pressed="false"` : `pointer-events="none"`}></g>`).join("");
    const face = R.i === 2 && !hard;
    function paint() {
      g.setAttribute("transform", `translate(${X} ${Y}) rotate(${-(h - 6) * 15})`);
      const dots = names.map(n => { const [z, lon, lat] = C[n], q = polar.put(lon, lat), r = Math.hypot(...q), a = lon * D + (h - 6) * 15 * D; return { n, t: h + z, x: X + r * Math.cos(a), y: Y - r * Math.sin(a), e: pt(h + z, 98) }; }), used = dots.map(d => [d.x - 9, d.y - 9, d.x + 9, d.y + 9]);
      dots.forEach(({ n, t, x, y, e }) => {
        const w = n.length * 7 + 14, el = pins.querySelector(`[data-c="${n}"]`), lit = face ? awake(t) : on[n], cost = b => used.reduce((c, u) => c + Math.max(0, Math.min(b[2], u[2]) - Math.max(b[0], u[0])) * Math.max(0, Math.min(b[3], u[3]) - Math.max(b[1], u[1])), 0);
        const tries = [[0, 19], [0, -19], [w / 2 + 11, 0], [-w / 2 - 11, 0], [w / 3, 21], [-w / 3, 21], [w / 3, -21], [-w / 3, -21], [0, 32], [0, -32]].map(([p, q], k) => { const cx = Math.max(X - 96 + w / 2, Math.min(X + 96 - w / 2, x + p)), cy = y + q, b = [cx - w / 2, cy - 9, cx + w / 2, cy + 9]; return [cost(b) + k * 4 + Math.max(0, Math.hypot(cx - X, cy - Y) - 88) * 3, b]; }).sort((p, q) => p[0] - q[0]), b = tries[0][1], lx = (b[0] + b[2]) / 2, ly = (b[1] + b[3]) / 2; used.push(b);
        el.innerHTML = `${R.i === 1 ? `<circle cx="${x}" cy="${y}" r="23" fill="transparent"/>` : ""}<path d="M${x} ${y}L${e[0]} ${e[1]}" stroke="${N}" stroke-width="3"/><path d="M${x} ${y}L${e[0]} ${e[1]}" stroke="#fff" stroke-width="1" stroke-dasharray="3 3"/><circle cx="${e[0]}" cy="${e[1]}" r="4.500" ${st(2, "#D9776C")}/><circle cx="${x}" cy="${y}" r="8" ${st(3, lit ? "#F6DE8D" : face ? "#9FB3C2" : "#fff")}/>${lit ? `<path d="M${x - 3.5} ${y}l2.500 3 4.500-5.500" ${st(2.2)}/>` : ""}<rect x="${lx - w / 2}" y="${ly - 9}" width="${w}" height="18" rx="9" fill="${lit ? "#F6DE8D" : "#FFFDF8"}" stroke="${N}" stroke-width="2"/><text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${N}">${n}</text>`;
      });
    }
    paint();
    if (R.i === 1) {
      R.msg("The gold edge is when kids are awake. Tap every city that's awake now.");
      names.forEach(n => { const el = pins.querySelector(`[data-c="${n}"]`); el.addEventListener("click", () => { if (R.over) return; on[n] = !on[n]; el.setAttribute("aria-pressed", String(!!on[n])); BP.sfx.tap(); paint(); }); key(el); });
      const want = names.filter(n => awake(h + C[n][0]));
      R.button("Call them", () => { const bad = names.some(n => on[n] && !want.includes(n)), miss = want.some(n => !on[n]); if (bad) R.oops("Someone you picked is asleep. Follow their line to the hour."); else if (miss) R.oops("Someone else is awake too. Look along the gold edge."); else R.win("It's always day on one side of Earth and night on the other."); }, "butter");
      R.helper(() => { names.forEach(n => { on[n] = want.includes(n); }); paint(); R.msg("These are the cities that are awake."); }); R.sol = { tap: want }; return;
    }
    const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span>Spin</span><input type="range" min="0" max="23.5" step="0.5" value="${h}" aria-label="Spin Earth">`; R.ctl.appendChild(l);
    const inp = l.querySelector("input"), set = v => { h = day(Math.round(v * 2) / 2); inp.value = h; paint(); }; inp.addEventListener("input", () => { if (!R.over) set(+inp.value); });
    const e = svg.querySelector(".tz-e"), where = ev => { const r = svg.getBoundingClientRect(), k = 340 / r.width; return Math.atan2(Y - (ev.clientY - r.top) * k, (ev.clientX - r.left) * k - X) / D; }; let from = null, h0 = 0;
    e.addEventListener("pointerdown", ev => { if (R.over) return; from = where(ev); h0 = h; try { e.setPointerCapture(ev.pointerId); } catch (x) {} }); e.addEventListener("pointermove", ev => { if (from === null || R.over) return; const a = where(ev); let d = a - from; if (d > 180) d -= 360; if (d < -180) d += 360; from = a; h0 += d / 15; set(h0); }); ["pointerup", "pointercancel"].forEach(t => e.addEventListener(t, () => { from = null; }));
    if (R.i === 0) {
      const z = C[names[0]][0], want = day(ask[0] - z); R.msg(`${ask[1]} ${names[0]}.`);
      R.button("Stop here", () => { let d = day(h + z - ask[0]); if (d > 12) d -= 24; if (Math.abs(d) <= .5) R.win("Earth spins toward the east, once around in a day."); else R.oops(d < 0 ? "It's too early there. Spin Earth a bit more." : "It's too late there. Spin Earth back a bit."); }, "butter");
      R.helper(() => { set(want); R.msg("There. Now tap Stop here."); }); R.sol = { h: want, press: "Stop here" };
    } else {
      const ok = v => names.every(n => awake(v + C[n][0])), good = Array.from({ length: 48 }, (_, k) => k / 2).filter(ok), want = good[good.length >> 1];
      R.msg("Plan a call. Spin Earth until all three lines reach the gold edge.");
      R.button("Call now", () => { if (ok(h)) R.win("The farther apart the cities are, the fewer waking hours they share."); else R.oops("Someone is still asleep. Get all three lines onto the gold edge."); }, "butter");
      R.helper(() => { set(want); R.msg("Now all three are awake. Tap Call now."); }); R.sol = { h: want, press: "Call now" };
    }
  }

  /* rounds 4 and 5: a flat map cut into 24 zones. Hop to count, then set the far clock */
  function hops(R) {
    const line = R.i === 4, hard = R.level > 1, flat = ["London", "New York", "Los Angeles", "Lima", "Brasília", "Cairo", "Dhaka", "Bangkok", "Beijing", "Tokyo", "Brisbane"];
    let A, B, t0, leg = 0;
    if (line) { [A, B] = R.pick(hard ? [["Honolulu", "Tokyo"], ["Los Angeles", "Brisbane"], ["Los Angeles", "Tokyo"], ["Brisbane", "Honolulu"]] : [["Tokyo", "Honolulu"], ["Brisbane", "Honolulu"], ["Brisbane", "Los Angeles"], ["Tokyo", "Los Angeles"]]); }
    else { const max = hard ? 10 : 6; const l = []; flat.forEach(a => flat.forEach(b => { const d = Math.abs(C[a][0] - C[b][0]); if (d > 1 && d <= max && (!hard || d > 5)) l.push([a, b]); })); [A, B] = R.pick(l); }
    const LON = line ? 0 : -180, K = 340 / 360, MX = lon => { let x = (lon - LON) * K; while (x < 0) x += 340; while (x >= 340) x -= 340; return x; }, MY = lat => 14 + (74 - lat) * K * 1.08, land = Object.keys(FILL).filter(c => c !== "an").map(c => `<path d="${BP.geo.cont[c].map(P => "M" + P[0].map(p => `${((p[0] - LON) * K).toFixed(1)} ${MY(p[1]).toFixed(1)}`).join("L") + "z").join("")}" fill="${FILL[c]}" stroke="${N}" stroke-width="1" stroke-linejoin="round"/>`).join("");
    const start = () => { // a start time that keeps the easy level away from midnight
      const d = step(); for (let k = 0; k < 200; k++) { t0 = R.int(1, 22); const e = t0 + d; if (hard ? e < 0 || e >= 24 || k > 60 : e >= 1 && e <= 23) return; } };
    const step = () => { let d = C[B][0] - C[A][0]; if (line) d += d < 0 ? 24 : -24; return d; }; start();
    let at = 0, tb = 12, db = 1; const DAY = ["Monday", "Tuesday", "Wednesday"];
    const answer = () => { const e = t0 + step(), over = Math.floor(e / 24); return { t: day(e), d: 1 + over + (line ? (step() > 0 ? -1 : 1) : 0) }; };
    if (line) while (answer().d < 0 || answer().d > 2) t0 = R.int(6, 17);
    const svg = R.svg(340, 282, `<rect width="340" height="282" fill="#F3E7D3"/><g id="map"></g><g id="clk"></g>`), mp = svg.querySelector("#map"), ck = svg.querySelector("#clk");
    const zx = z => MX(z * 15); // the middle of a zone
    const clock = (x, t, name, d, mine) => { const H = day(t), dark = H < 6 || H >= 18, a = (H % 12) * 30, m = (H % 1) * 360, p = (q, r) => `${(x + r * Math.sin(q * D)).toFixed(1)} ${(209 - r * Math.cos(q * D)).toFixed(1)}`;
      return `<text x="${x}" y="163" text-anchor="middle" font-size="14.500" font-weight="800" fill="${N}">${name}</text><circle cx="${x}" cy="209" r="36" ${st(4, dark ? "#7F98AE" : "#FFFDF8")}/>${Array.from({ length: 12 }, (_, k) => `<path d="M${p(k * 30, 31)}L${p(k * 30, k % 3 ? 28.5 : 25)}" stroke="${dark ? "#fff" : N}" stroke-width="2.500"/>`).join("")}<path d="M${x} 209L${p(a, 17)}" stroke="${dark ? "#fff" : N}" stroke-width="5" stroke-linecap="round"/><path d="M${x} 209L${p(m, 26)}" stroke="${mine ? "#D9776C" : dark ? "#fff" : N}" stroke-width="3.500" stroke-linecap="round"/><text x="${x}" y="268" text-anchor="middle" font-size="17" font-weight="800" fill="${N}">${say(t)}</text>` +
        (line ? `<g class="${mine ? "tz-b tz-d" : ""}" ${mine ? `tabindex="0" role="button" aria-label="Day: ${DAY[d]}. Tap to change"` : ""}><rect x="${x + (mine ? 42 : -98)}" y="186" width="56" height="46" rx="8" ${st(3, mine ? "#FFF6D2" : "#FFFDF8")}/><path d="M${x + (mine ? 44 : -96)} 199h52" stroke="#D9776C" stroke-width="6"/><text x="${x + (mine ? 70 : -70)}" y="222" text-anchor="middle" font-size="16" font-weight="800" fill="${N}">${DAY[d].slice(0, 3)}</text></g>` : ""); };
    function map() {
      const z = C[A][0] + at, dir = Math.sign(step()), n = step();
      mp.innerHTML = `<rect width="340" height="146" fill="#CFE3F0"/><g>${land}</g><g transform="translate(${line ? 340 : -340} 0)">${land}</g>${Array.from({ length: 24 }, (_, k) => `<path d="M${(MX(k * 15 + 7.5)).toFixed(1)} 14v132" stroke="${N}" stroke-opacity=".32" stroke-width="1"/>`).join("")}` +
        `<rect x="${(zx(z) - 7.1).toFixed(1)}" y="14" width="14.200" height="132" fill="#F6DE8D" fill-opacity=".75"/><rect width="340" height="15" fill="#FFFDF8"/><path d="M0 15h340" stroke="${N}" stroke-width="2"/>${line ? `<path d="M170 14v132" stroke="#D9776C" stroke-width="3.500" stroke-dasharray="7 4"/><text x="170" y="11" text-anchor="middle" font-size="11.500" font-weight="800" fill="#A44B3C">date line</text>` : `<text x="170" y="11" text-anchor="middle" font-size="11.500" font-weight="800" fill="${N}">24 time zones, 1 hour each</text>`}` +
        [A, B].map((c, k) => { const x = MX(C[c][1]), y = MY(C[c][2]), w = c.length * 6.7 + 12, lx = Math.max(w / 2 + 3, Math.min(337 - w / 2, x)), up = y > 75 || y < 44; return `<circle cx="${x}" cy="${y}" r="5.500" ${st(2.5, k ? "#D9776C" : "#fff")}/><rect x="${lx - w / 2}" y="${up ? y + 9 : y - 25}" width="${w}" height="16" rx="8" fill="#FFFDF8" stroke="${N}" stroke-width="1.800"/><text x="${lx}" y="${up ? y + 21 : y - 13}" text-anchor="middle" font-size="11.500" font-weight="800" fill="${N}">${c}</text>`; }).join("") +
        BP.pkAt(zx(z), 145, 34) + `<path d="M0 146h340" stroke="${N}" stroke-width="3"/>`;
    }
    const hop = d => { if (Math.abs(at + d) > 12) return; if (leg && at === 5 && d > 0) at = 5.5; else if (at % 1) at = d > 0 ? 6 : 5; else at += d; BP.tone(380 + Math.abs(at) * 25, .1, { type: "triangle" }); paint(); };
    function paint() {
      map(); const n = at, half = n % 1 !== 0;
      ck.innerHTML = clock(line ? 104 : 78, t0, A, 1, false) + clock(line ? 236 : 262, tb, B, db, true) + `<rect x="${line ? 144 : 130}" y="186" width="${line ? 52 : 80}" height="46" rx="12" fill="#FFFDF8" stroke="#9FB3C2" stroke-width="2.500"/><text x="170" y="206" text-anchor="middle" font-size="${17}" font-weight="800" fill="${N}">${Math.abs(Math.trunc(n))}${half ? "½" : ""}</text><text x="170" y="224" text-anchor="middle" font-size="${line ? 10.500 : 12}" font-weight="700" fill="${N}">hop${Math.abs(n) === 1 ? "" : "s"}${n ? (n > 0 ? " east" : " west") : ""}</text>`;
      const dd = ck.querySelector(".tz-d"); if (dd) { dd.addEventListener("click", () => { if (R.over) return; db = (db + 1) % 3; BP.sfx.tap(); paint(); }); key(dd); }
    }
    R.ctl.innerHTML = `<label class="sld"><span>Set</span><input type="range" min="0" max="23.5" step="0.5" value="12" aria-label="Set the clock"><b style="min-width:84px">${say(12)}</b></label>`;
    const inp = R.ctl.querySelector("input"), set = v => { tb = v; inp.value = v; R.ctl.querySelector("b").textContent = say(v); paint(); }; inp.addEventListener("input", () => { if (!R.over) set(+inp.value); });
    const sol = () => { const a = answer(); R.sol = { set: a.t, day: line ? a.d : null }; }, ask = () => R.msg(line ? "Hop across the date line. Then set the clock and tap the day." : `Hop there to count the hours. Then set the clock for ${B}.`);
    if (day(answer().t) === 12) tb = 15; set(tb); sol(); ask();
    R.button("◀ West", () => hop(-1), "quiet");
    R.button("Check", () => {
      const a = answer(), east = step() > 0;
      if (tb !== a.t) return R.oops(leg ? "India runs on a half hour. Add 5 hours, then 30 minutes more." : line || at !== step() ? "Each hop east adds an hour. Each hop west takes one away." : east ? "You went east, so add the hours." : "You went west, so take the hours away.");
      if (line && db !== a.d) return R.oops(east ? "Going east over the date line, the calendar goes back a day." : "Going west over the date line, the calendar jumps ahead a day.");
      if (!line && !leg) { leg = 1; A = "London"; B = "New Delhi"; at = 0; start(); if (hard) t0 = R.pick([15, 17, 20, 21, 22]); BP.sfx.pop(); set(12); sol(); R.msg("Right. Now New Delhi, India. It's 5 and a half hours ahead of London."); return; }
      R.win(line ? (step() > 0 ? "Fly east over the date line and you live the same day twice." : "Fly west over the date line and the calendar jumps ahead a day.") : "Going east adds hours. Going west takes them away.");
    }, "butter");
    R.button("East ▶", () => hop(1), "quiet"); R.ctl.querySelectorAll(".act").forEach(b => { b.style.padding = "8px 14px"; });
    R.helper(() => { const a = answer(); at = step(); db = line ? a.d : db; set(a.t); R.msg("Like this. Now tap Check."); });
  }
  BP.run({
    key: "dtz", title: "Time Zone Hop", per: 5, grace: 3,
    how: [["🌍", "This is Earth from above the North Pole. Slide or drag to spin it."], ["🕒", "Follow a city's line out to the ring to read its hour."], ["🧭", "Clocks here show standard time, the kind used in the northern winter."]],
    css: `.tz-c, .tz-b { cursor: pointer; } .tz-e { cursor: grab; touch-action: none; }`,
    round(R) { if (R.i < 3) globe(R); else hops(R); }
  });
})();
