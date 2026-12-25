/* Day and Night Pickle (Sprout, ages 4 to 6): the sun stays still. Turn the Earth to bring Pickle into the light or the dark.
   The globe is drawn for real, seen from above the northern half, so land and houses move from west to east (left to right in front). */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, CX = 168, CY = 166, RR = 84, rad = Math.PI / 180, sT = Math.sin(48 * rad), cT = Math.cos(48 * rad), st = `stroke="${N}" stroke-linejoin="round" stroke-linecap="round"`;
  const LAND = ["-168,66 -156,71 -128,70 -95,72 -82,68 -95,60 -80,52 -78,60 -65,59 -56,52 -66,45 -75,38 -81,31 -81,25 -84,30 -97,27 -95,18 -87,21 -84,10 -78,8 -92,14 -106,22 -114,31 -124,40 -125,49 -140,59 -152,59 -165,55 -158,62", "-70,77 -40,83 -18,78 -24,70 -43,60 -53,67", "-78,8 -60,9 -50,0 -35,-7 -40,-22 -58,-36 -68,-54 -74,-45 -71,-18 -81,-5", "-6,35 10,37 32,31 43,12 51,11 40,-5 35,-22 20,-35 12,-17 9,4 -8,5 -17,14 -10,29", "-9,43 -2,48 8,54 5,60 14,68 28,71 42,67 70,73 105,77 140,73 178,68 165,60 156,52 155,60 136,54 140,47 128,40 121,30 108,20 105,9 100,14 92,22 80,10 73,20 57,26 56,18 44,13 35,30 36,36 27,38 20,38 13,45 8,44 -1,37 -9,37"].map(s => s.split(" ").map(p => p.split(",").map(Number)));
  const at = (lon, lat, spin) => { const l = (lon + spin) * rad, f = lat * rad, x = Math.cos(f) * Math.sin(l), y = cT * Math.sin(f) - sT * Math.cos(f) * Math.cos(l), z = sT * Math.sin(f) + cT * Math.cos(f) * Math.cos(l); return [x, y, z]; };
  const hour = (lon, spin) => (((12 + (lon + spin + 90) / 15) % 24) + 24) % 24; // the sun is on the left, so the left edge is noon
  const part = h => h >= 9.5 && h <= 14.5 ? "noon" : h > 4.5 && h < 7.5 ? "morning" : h > 16.5 && h < 19.5 ? "evening" : h >= 7.5 && h <= 16.5 ? "day" : "night";
  /* the sky seen from a window: the sun comes up on the left and goes down on the right, as it does when you look south */
  let no = 0;
  const sky = (h, x, y, w, t, shut) => {
    const id = `dn${no++}`, a = (h - 6) / 12 * Math.PI, up = h > 5.2 && h < 18.8, low = part(h) === "morning" || part(h) === "evening", sx = x + w / 2 - Math.cos(a) * w * .36, sy = y + t * .74 - Math.sin(a) * t * .5;
    if (shut) return `<rect x="${x}" y="${y}" width="${w}" height="${t}" rx="12" fill="#CCBFDD" ${st} stroke-width="4"/><path d="M${x + w * .25} ${y + 6}v${t - 12}M${x + w * .5} ${y + 4}v${t - 8}M${x + w * .75} ${y + 6}v${t - 12}" stroke="#A99BC0" stroke-width="4" stroke-linecap="round"/>`;
    return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${t}" rx="12"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${t}" fill="${low ? "#F4CDB6" : up ? "#A8CFE8" : "#4A6B85"}"/>${up ? `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${w * .15}" fill="#F6DE8D" ${st} stroke-width="3"/>` : [[.2, .25], [.5, .16], [.78, .34], [.36, .46], [.66, .52]].map(q => `<circle cx="${x + w * q[0]}" cy="${y + t * q[1]}" r="2.6" fill="#F6E9B8"/>`).join("")}<path d="M${x} ${y + t * .76}q${w * .5} ${-t * .12} ${w} 0v${t}h${-w}z" fill="${up ? "#A9C79A" : "#5F7F78"}" ${st} stroke-width="3"/></g><rect x="${x}" y="${y}" width="${w}" height="${t}" rx="12" fill="none" ${st} stroke-width="4"/>`;
  };
  const icon = d => `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true"><path d="${d}" fill="none" ${st} stroke-width="6"/></svg>`;
  /* who lives where (all on land, all far enough north to see the whole way round), and what they want to do */
  const WHO = ["pickle", "bear", "duck", "rabbit", "cat", "pig", "dog", "frog", "mouse", "sheep", "fox"], SPOT = [[-100, 47], [15, 50], [105, 52], [-122, 54], [62, 54], [-74, 50], [38, 58], [128, 60], [84, 48], [-108, 62]], PAIR = [[-100, 80], [-75, 105], [-120, 60], [-108, 72], [-85, 95], [-70, 110]];
  const fig = (w, x, y, h, face) => w === "pickle" ? BP.pkAt(x, y, h, { face }) : BP.picAt(w, x, y - h / 2, h * .98); // feet at x,y
  const bub = (x, y, r, inner) => `<circle cx="${x - r * .75}" cy="${y + r * 1.12}" r="5" fill="#FFFDF8" ${st} stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFFDF8" ${st} stroke-width="3.5"/>${inner}`;
  /* a wish tells what time it has to be. pic: the thing in the bubble */
  const WISH = [["Time to fly a kite.", "day", "kite"], ["Time to sleep.", "night", "bed"], ["Time to dry the sock in the sun.", "day", "sock"], ["Time to look at the stars.", "night", "star"], ["Time to build a sandcastle.", "day", "pail"], ["Time for the bat to fly.", "night", "bat"], ["Time to pick apples.", "day", "apple"], ["Time for the owl to wake up.", "night", "owl"]];
  BP.run({
    key: "sdnp", title: "Day and Night Pickle", per: 5, grace: 2,
    how: [["🌍", "Slide the Earth to turn it, or tap Turn."], ["☀️", "The sun stays still. Its light falls on one side."], ["✅", "Tap Done when the house is in the right place."]],
    css: `.dn-g { cursor: grab; touch-action: none; } .two .opt { transition: transform .2s; } .two .opt svg { height: 84px; } .two .opt.on { transform: scale(1.08); background: #F6DE8D; }`,
    round(R) {
      const L = R.level, i = R.i, n = R.n, pair = PAIR[(n * 5 + i) % 6], who = WHO[(n * 3 + i * 2) % 11], pal = WHO[(n * 3 + i * 2 + 1 + n % 9) % 11], wish = i === 1 ? WISH[(n * 3) % 8] : null, clock = ["morning", "noon", "evening", "night"];
      const two = i === 3, whole = i === 4, HOME = two ? pair[0] : SPOT[(n * 3 + i * 7) % 10][0], LAT = two ? 46 : SPOT[(n * 3 + i * 7) % 10][1], FAR = two ? pair[1] : null;
      /* two homes: the friend on the far side gets the light or the dark, then say what the other one sees. Or one whole turn, back to where it began */
      const want = i === 0 ? (L > 2 ? "noon" : R.pick(["day", "night"])) : wish ? wish[1] : i === 2 ? ["morning", "evening", "noon"][(n + L) % (L === 1 ? 3 : 2)] : two ? ["night", "day"][(n >> 1) % 2] : clock[(n * 3) % 4], turner = two ? FAR : HOME, name = two ? pal : who;
      const START = { day: [0, 21, 3], noon: [18, 21, 3], night: [9, 12, 15], morning: [9, 12, 21], evening: [21, 6, 9] }, FROM = { morning: 6, noon: 12, evening: 18, night: 0 }, h0 = whole ? FROM[want] : R.pick(START[want]);
      let spin = (h0 - 12) * 15 - 90 - turner, turned = 0, to = spin, seen = want, busy = false, asked = false, hint = 0;
      const stars = [[100, 34], [142, 18], [214, 24], [66, 262], [240, 270], [108, 274], [20, 88], [330, 268], [300, 240]];
      const svg = R.svg(340, 290, `<rect width="340" height="290" fill="#7A97AD"/>${stars.map((q, k) => `<circle cx="${q[0]}" cy="${q[1]}" r="${k % 2 ? 2 : 3}" fill="#F6E9B8"/>`).join("")}<path d="M34 ${CY}L${CX} ${CY - RR}V${CY + RR}z" fill="#F6E9B8" opacity=".34"/><g transform="translate(-4 ${CY})"><circle r="62" fill="#F6DE8D" opacity=".35"/><circle r="46" fill="#F6DE8D" ${st} stroke-width="4"/><circle cx="16" cy="-9" r="3.5" fill="${N}"/><circle cx="34" cy="-9" r="3.500" fill="${N}"/><path d="M18 4q7 7 14 0" fill="none" ${st} stroke-width="3.500"/></g><g class="dn-g" id="gl"></g><path d="M${CX - 46} ${CY + RR + 12}q46 22 88 2" fill="none" stroke="#FBF7EE" stroke-width="5" stroke-linecap="round"/><path d="M${CX + 32} ${CY + RR + 6}l12 7-9 11" fill="none" stroke="#FBF7EE" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g id="win"></g>${wish ? bub(46, 48, 36, BP.picAt(wish[2], 46, 48, 50)) : ""}`), gl = svg.querySelector("#gl"), win = svg.querySelector("#win");
      const place = (lon, w) => {
        const [x, y] = at(lon, LAT, spin), px = CX + x * RR, py = CY - y * RR, dark = x > .04;
        return [y, `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)})">${dark ? `<circle cx="0" cy="-16" r="32" fill="#F6DE8D" opacity=".45"/>` : ""}${BP.picAt("house", -13, -19, 46)}${fig(w, 17, 6, 38, dark ? "sleep" : "smile")}</g>`];
      };
      function draw() {
        const land = LAND.map(p => { const q = p.map(z => at(z[0], z[1], spin)); return q.every(z => z[2] < 0) ? "" : "M" + q.map(z => { const m = z[2] < 0 ? 1 / Math.hypot(z[0], z[1]) : 1; return `${(CX + z[0] * m * RR).toFixed(1)} ${(CY - z[1] * m * RR).toFixed(1)}`; }).join("L") + "z"; }).join("");
        const homes = [place(HOME, who)].concat(two ? [place(FAR, pal)] : []).sort((a, b) => b[0] - a[0]).map(q => q[1]).join("");
        gl.innerHTML = `<circle cx="${CX}" cy="${CY}" r="${RR}" fill="#A8CFE8"/><path d="${land}" fill="#A9C79A" stroke="#7FA372" stroke-width="2" stroke-linejoin="round"/><path d="M${CX} ${CY - RR}A${RR} ${RR} 0 0 1 ${CX} ${CY + RR}z" fill="#33506A" opacity=".6"/><path d="M${CX - 7} ${CY - RR}h7v${2 * RR}h-7z" fill="#33506A" opacity=".25"/><circle cx="${CX}" cy="${CY}" r="${RR}" fill="none" ${st} stroke-width="4"/>${homes}`;
        const shut = L > 1 && !R.over && !asked, a = hour(HOME, spin), b = two ? hour(FAR, spin) : 0; no = 0;
        win.innerHTML = two ? sky(b, 262, 10, 68, 70, shut) + fig(pal, 296, 116, 38) + sky(a, 262, 146, 68, 70, !R.over) + fig(who, 296, 252, 38) : sky(a, 250, 12, 80, 84, shut) + fig(who, 290, 140, 46);
      }
      const move = d => {
        if (R.over || busy || asked || d <= 0) return; spin += d; turned += d; draw(); R.settle(right, check); const p = part(hour(HOME, spin));
        if (whole && p !== seen && p !== "day") { seen = p; BP.say({ morning: "Morning.", noon: "Noon.", evening: "Evening.", night: "Night." }[p]); }
      };
      let px = null; const X = e => { const b = svg.getBoundingClientRect(); return e.clientX * 340 / (b.width || 340); };
      gl.addEventListener("pointerdown", e => { px = X(e); hint = 0; BP.sfx.tap(); try { gl.setPointerCapture(e.pointerId); } catch (z) {} });
      gl.addEventListener("pointermove", e => { if (px === null) return; const n = X(e), d = n - px; px = n; if (d > 0) { to = spin + d * .95; move(d * .95); } else if ((hint -= d) > 40 && !R.over) { hint = -999; R.msg("Earth turns the other way. Slide to the right."); } });
      ["pointerup", "pointercancel"].forEach(n => gl.addEventListener(n, () => { px = null; }));
      let rolling = false;
      const turn = by => { if (R.over || asked) return; to = Math.max(to, spin) + by; if (rolling) return; rolling = true; R.loop(dt => { move(Math.min(to - spin, 110 * dt)); if (to - spin < .01 || R.over || asked) { rolling = false; return false; } }); };
      const good = p => p === want || (want === "day" && p === "noon"), right = () => { const p = part(hour(turner, spin)); return whole ? p === want && turned > 300 : good(p); };
      const LINE = { day: "The side that faces the sun has day.", noon: "At noon, the house faces the sun.", night: "The side that faces away from the sun has night.", morning: "Earth turned into the light. That is morning.", evening: "Earth turned away from the light. That is evening." };
      const check = () => {
        if (asked) return; const p = part(hour(turner, spin));
        if (right()) { if (two) return ask(); R.win(whole ? "One whole turn of the Earth is one day." : LINE[want]); return draw(); }
        if (whole) return R.oops("Not a whole day yet. Keep turning.");
        R.oops(want === "night" ? (p === "evening" || p === "morning" ? "The house is at the edge. Turn more, into the dark." : "The sun still shines on the house. Turn more, into the dark.") : want === "morning" ? (p === "evening" ? "Here the light is going away. That is evening." : "Morning is where the dark turns to light.") : want === "evening" ? (p === "morning" ? "Here the light is coming. That is morning." : "Evening is where the light turns to dark.") : p === "night" ? "The house is in the dark. Turn toward the sun." : want === "noon" ? "Turn until the house faces the sun." : "The house is at the edge. Turn more, into the light.");
      };
      const pics = [{ v: "day", html: `<svg viewBox="0 0 100 64">${sky(12, 3, 3, 94, 58)}</svg>`, label: "sunny sky" }, { v: "night", html: `<svg viewBox="0 0 100 64">${sky(0, 3, 3, 94, 58)}</svg>`, label: "dark sky" }];
      function ask() {
        const ans = want === "night" ? "day" : "night", end = () => { R.win("Day on one side is night on the other."); draw(); };
        asked = true; draw(); R.msg(`What does the ${who} see?`);
        R.choices(R.mix(pics), (v, b) => { R.ctl.querySelectorAll(".on").forEach(x => x.classList.remove("on")); b.classList.add("on"); BP.sfx.pop(); if (v === ans) end(); else R.oops("Look at the Earth. Is that house in the light?"); }, "two");
        R.helper(end); R.sol = ans === "day" ? "sunny sky" : "dark sky";
      }
      R.button(icon("M8 28q0-16 17-16h12M29 3l10 9-10 9") + "Turn", () => { BP.sfx.tap(); turn(45); }, "sky"); R.button(icon("M9 26l11 11 20-26") + "Done", check, "butter");
      const need = () => { for (let k = whole ? 8 : 0; k < 17; k++) if (good(part(hour(turner, spin + k * 45)))) return k; };
      R.helper(() => { R.msg("Watch the Earth turn. Then tap Done."); to = spin; for (let d = whole ? Math.max(0, 330 - turned) : 0; d < 720; d += 5) if (good(part(hour(turner, spin + d)))) return turn(d ? d + 15 : 0); });
      draw(); R.sol = need();
      const MAKE = { day: "Turn the Earth to make it day.", noon: "Turn the Earth to make it noon.", night: "Turn the Earth to make it night.", morning: "Turn the Earth to make it morning.", evening: "Turn the Earth to make it evening." };
      R.msg(whole ? `It is ${want}. Turn the Earth until it is ${want} again.` : wish ? `${wish[0]} Turn the Earth.` : `The ${name} lives here. ${MAKE[want]}`);
    }
  });
})();
