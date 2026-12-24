/* Data Globe (Dill, ages 10 to 12): read world maps shaded by numbers, mend a key that misleads, and choose steps that show the most. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, st = (w, f) => `fill="${f || "none"}" stroke="${N}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  /* country, people per square km in 2024 (World Bank), forest as a share of land in 2024 (FAO, United Nations), rain in mm in a usual year (FAO, World Bank), share of people in towns and cities in 2024, share of land used for farms and grazing in 2023 (World Bank) */
  const RAW = "USA,37,33.8,715,80.1,46.1 CAN,5,42.0,537,82.7,6.5 MEX,67,34.2,758,79.8,50.7 GTM,172,33.1,1996,56,46 HND,97,52.8,1976,58.8,28.2 CRI,101,59.1,2926,79.3,31.4 PAN,61,62.2,2928,66,23.6 CUB,106,34.9,1335,77.2,61.7 DOM,237,46.7,1410,72.4,50.4 JAM,262,56.5,2051,58.9,39 COL,48,53.7,3240,78.5,36.5 VEN,32,53.4,2044,89.3,24.4 ECU,73,49.7,2274,63.2,21.5 PER,27,52.7,1738,85.2,19.1 BRA,25,58.5,1761,87.9,28.3 BOL,11,50.2,1146,71.2,36.1 PRY,17,36.5,1130,69.9,54.1 URY,19,11.5,1300,95.6,87.6 ARG,17,17.1,591,92.3,29.4 CHL,27,24.5,1522,89,14.4 GUY,4,87.1,2387,26.5,3.4 SUR,4,91.5,2331,65.8,.4 ISL,4,0.6,1940,94.2,16.2 NOR,15,33.2,1414,83.3,2.7 SWE,26,68.6,624,88.9,7.3 FIN,18,74.2,536,74.3,7.5 DNK,149,16.0,703,88.7,65.5 GBR,286,13.5,1220,83.2,70.3 IRL,78,12.0,1118,64.3,60.8 FRA,127,32.9,867,78.8,52.9 ESP,98,38.2,636,80.3,49.6 PRT,117,36.6,854,61.3,41.8 DEU,239,32.8,700,82,47.5 NLD,534,11.0,778,95.6,53.5 BEL,389,22.0,847,87.6,44.4 CHE,228,32.0,1537,85.5,37.8 AUT,111,47.3,1110,69.5,31.1 ITA,199,31.8,832,69.6,41.5 GRC,81,36.9,652,79,38.9 POL,119,31.0,600,60,47.6 CZE,141,38.4,677,72.8,45.8 HUN,105,22.8,589,70.5,55.7 ROU,83,30.2,637,52.2,55.3 BGR,59,36.4,608,73.9,46.1 UKR,65,17.3,565,69.5,71.3 RUS,9,50.8,460,75.1,13.2 TUR,111,29.5,593,89.3,50.1 KAZ,8,1.3,250,62.1,79.2 MNG,2,9.1,241,71,69 CHN,150,23.9,645,65.9,41.7 KOR,530,64.4,1274,81.2,16.1 JPN,340,68.3,1668,92.2,12.6 IND,488,24.4,1083,35.4,60.1 PAK,326,4.1,494,39.2,46.7 NPL,207,43.6,1500,66.8,26.1 BGD,1333,14.4,2666,32.7,72.2 LKA,354,34.4,1712,20.3,48.6 AFG,65,1.9,327,25.7,58.4 IRN,56,6.6,228,77,29 IRQ,106,1.6,216,69.9,21.6 SAU,16,1.3,59,84.5,81 OMN,17,0.0,125,79.4,4.8 ARE,155,4.6,78,85.8,5.6 YEM,77,1.0,167,36.8,44.4 JOR,130,0.8,111,93,11.6 UZB,83,8.8,206,51,58.4 THA,140,38.7,1622,61.9,43.3 VNM,322,47.1,1821,38.5,39.2 KHM,100,37.6,1904,40.9,34.7 LAO,34,56.6,1834,39.6,9.6 MYS,108,57.7,2875,76.9,25 IDN,150,50.7,2702,58.8,28.9 PHL,389,24.8,2348,55.5,42.6 PNG,23,75.2,3142,15.4,3.1 AUS,4,17.4,534,87.6,47.3 NZL,20,38.9,1732,83.9,36.9 MAR,85,12.8,346,62.8,67.2 DZA,20,0.7,89,75.3,17.4 TUN,79,4.4,207,70.4,62.1 LBY,4,0.1,56,87.9,8.7 EGY,117,0.0,18,42.8,4.1 MRT,5,1.0,92,60.6,38.5 MLI,20,8.7,282,31.6,34.2 NER,21,0.8,151,18,36.8 TCD,16,3.0,322,26.9,40 SEN,96,45.0,686,55.2,49.4 GIN,60,20.0,1651,38.1,73.1 CIV,100,12.1,1348,54,81.4 GHA,151,30.9,1187,58.4,55.4 NGA,255,18.9,1150,63,77.1 CMR,62,40.7,1604,55.4,20.9 GAB,10,91.4,1831,91.9,6.9 COG,19,64.0,1646,63.9,31.2 COD,48,61.5,1543,44.7,16 AGO,30,51.2,1010,70.7,36.3 ZMB,29,60.5,1020,45.5,32.1 TZA,78,49.6,1071,36.2,45.1 KEN,97,6.6,630,31.9,49.9 UGA,249,11.9,1180,31.3,80.3 ETH,118,23.8,848,23.6,34.3 SOM,30,7.8,282,54.6,70.3 MOZ,44,41.3,1032,36.4,56.1 ZWE,43,35.7,657,39.9,48.1 BWA,4,27.8,416,67.5,45.6 NAM,4,9.8,285,50.4,47.1 ZAF,53,18.8,495,63.7,79.4 MDG,55,17.3,1513,32.4,70.4", V = {}; RAW.split(" ").forEach(l => { const [id, d, f, r, c, a] = l.split(","); V[id] = { d: +d, f: +f, r: +r, c: +c, a: +a }; });
  const pct = v => (Math.round(v) % 5 || Math.round(v) <= v ? Math.round(v) : v.toFixed(1)); // 69.5 is not shown as 70, where a new shade starts
  const M = {
    d: { t: "People per square kilometer", y: "2024", cuts: [10, 50, 150, 300], say: ["under 10", "10 to 50", "50 to 150", "150 to 300", "over 300"], c: ["#FBF3DD", "#E6CFE0", "#BFA3CE", "#8A6DAA", "#553F78"], u: v => `${v} people` },
    f: { t: "Share of land that is forest", y: "2024", cuts: [10, 25, 40, 60], say: ["under 10%", "10 to 25%", "25 to 40%", "40 to 60%", "over 60%"], c: ["#FBF3DD", "#D3E0B4", "#A5C48D", "#6A9A66", "#34633F"], u: v => `${pct(v)}% forest` },
    r: { t: "Rain in a usual year", y: "millimeters", cuts: [250, 600, 1200, 2000], say: ["under 250", "250 to 600", "600 to 1200", "1200 to 2000", "over 2000"], c: ["#FBF3DD", "#CFE0D0", "#96BFC9", "#5590B2", "#275A82"], u: v => `${v.toLocaleString("en-US")} mm` },
    c: { t: "People who live in towns and cities", y: "2024", cuts: [35, 55, 70, 85], say: ["under 35%", "35 to 55%", "55 to 70%", "70 to 85%", "over 85%"], c: ["#FBF3DD", "#F6D9B8", "#E8AE8C", "#C97B66", "#8A4A45"], u: v => `${pct(v)}% in cities` },
    a: { t: "Land used for farms and grazing", y: "2023", cuts: [10, 30, 45, 60], say: ["under 10%", "10 to 30%", "30 to 45%", "45 to 60%", "over 60%"], c: ["#FBF7EE", "#F3E3A6", "#DDBF66", "#B08F3E", "#735A22"], u: v => `${pct(v)}% farmland` }
  };
  const BIG = "USA CAN MEX BRA ARG PER COL BOL DZA LBY EGY NGA COD AGO ETH TZA ZAF MDG IND CHN MNG KAZ IRN SAU PAK IDN AUS SWE FRA NOR ESP TUR JPN".split(" ");
  const FIND = {
    d: ["fewer than 10 people per square kilometer.", "10 to 50 people per square kilometer.", "50 to 150 people per square kilometer.", "150 to 300 people per square kilometer.", "more than 300 people per square kilometer."],
    f: ["less than 10 percent forest.", "10 to 25 percent forest.", "25 to 40 percent forest.", "40 to 60 percent forest.", "more than 60 percent forest."],
    r: ["less than 250 millimeters of rain.", "250 to 600 millimeters of rain.", "600 to 1200 millimeters of rain.", "1200 to 2000 millimeters of rain.", "more than 2,000 millimeters of rain."],
    c: ["less than 35 percent city people.", "35 to 55 percent city people.", "55 to 70 percent city people.", "70 to 85 percent city people.", "more than 85 percent city people."],
    a: ["less than 10 percent farmland.", "10 to 30 percent farmland.", "30 to 45 percent farmland.", "45 to 60 percent farmland.", "more than 60 percent farmland."]
  };
  /* true and false claims are made from the numbers. The rest are about things no such map can show. */
  const MORE = { d: "is more crowded than", f: "has a bigger share of forest than", r: "gets more rain than", c: "has a bigger share of city people than", a: "has a bigger share of farmland than" };
  const NAMED = "NGA EGY KEN ZAF DZA ETH MDG MLI IND CHN JPN IDN MNG KAZ SAU THA FRA ESP FIN UKR ITA NOR BRA CAN MEX ARG PER COL AUS".split(" ");
  const HID = {
    d: [["Houses in Japan are taller than houses in Brazil.", "JPN BRA"], ["Most people in Egypt live near the Nile.", "EGY"], ["People in Mongolia have bigger families than people in Peru.", "MNG PER"], ["The biggest city in Mexico is the capital.", "MEX"]],
    f: [["Trees in Sweden are taller than trees in Kenya.", "SWE KEN"], ["Brazil's forests are home to more kinds of birds than Canada's.", "BRA CAN"], ["Finland planted new trees this year.", "FIN"], ["The forests of Gabon are older than the forests of Japan.", "GAB JPN"]],
    r: [["It's raining in India today.", "IND"], ["Every part of Peru gets the same rain.", "PER"], ["Japan gets more rain in July than in January.", "JPN"], ["Norway has more rivers than Spain.", "NOR ESP"]],
    c: [["Cities in Argentina are older than cities in Mexico.", "ARG MEX"], ["Most people in Italy ride a bus to school.", "ITA"], ["Australia's biggest city is by the sea.", "AUS"], ["Every city in China has a tall tower.", "CHN"]],
    a: [["Farmers in India grow more rice than wheat.", "IND"], ["Cows in Kenya are bigger than cows in France.", "KEN FRA"], ["Kazakhstan has more tractors than Nigeria.", "KAZ NGA"], ["Farms in Spain grow olives.", "ESP"]]
  };
  const bin = (v, cuts) => { let k = 0; while (k < cuts.length && v >= cuts[k]) k++; return k; }, name = id => BP.geo.byId[id].name, key = el => el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
  const NONE = "#D5D2CA", MW = 332, MX = 4, MY = 26;
  /* the whole world, or a closer look at one part. The outlines of each view are drawn once and only recolored. */
  const VIEW = { w: null, af: BP.geo.BOX.af, as: [34, -11, 146, 56], eu: [-24, 35, 42, 71], am: [-128, -56, -34, 58] }, VK = Object.keys(VIEW), MADE = {}; let MH = 162;
  let W = null, LAND = null, HERE = [];
  function look(v, tall) { // the closer looks can be taller, where there is room
    MH = tall && v !== "w" ? tall : 162; const kk = v + MH;
    if (!MADE[kk]) { const p = v === "w" ? BP.geo.world(MX, MY, MW) : BP.geo.region(VIEW[v], MX + 4, MY + 3, MW - 8, MH - 6), here = Object.keys(V).filter(id => { const [x, y] = p.xy(...BP.geo.byId[id].at); return x > MX + 8 && x < MX + MW - 8 && y > MY + 8 && y < MY + MH - 8 && (v === "w" || (v === "am" ? /[ns]a/ : RegExp(v)).test(BP.geo.byId[id].cont)); }); MADE[kk] = [p, BP.geo.land.map(id => { const d = p.path(BP.geo.shape(id)); return d ? `<path class="dg-l" data-id="${id}" d="${d}"/>` : ""; }).join(""), here]; }
    [W, LAND, HERE] = MADE[kk];
  }
  /* lands big enough to tap, name and paint in this view */
  const wide = id => { const b = BP.geo.bounds(BP.geo.shape(id)), a = W.xy(b[0], b[1]), z = W.xy(b[2], b[3]); return Math.min(Math.abs(z[0] - a[0]), Math.abs(a[1] - z[1])); };
  const at = id => W.xy(...BP.geo.byId[id].at);
  function board(R, m, v, h, more) {
    const rim = VIEW[v] ? `M${MX} ${MY}H${MX + MW}V${MY + MH}H${MX}` : "M" + Array.from({ length: 13 }, (_, k) => W.xy(-180, -90 + k * 15)).concat(Array.from({ length: 13 }, (_, k) => W.xy(180, 90 - k * 15))).map(p => p.map(z => z.toFixed(1)).join(" ")).join("L");
    const svg = R.svg(340, h, `<clipPath id="dgc"><path d="${rim}z"/></clipPath><rect width="340" height="${h}" fill="#F3E7D3"/><path class="dg-w" d="${rim}z" ${st(3, "#DCEBF5")}/><g clip-path="url(#dgc)" stroke="${N}" stroke-width=".7" stroke-linejoin="round" fill="${NONE}">${LAND}</g><path d="${rim}z" ${st(3)} pointer-events="none"/><text x="170" y="17" text-anchor="middle" font-size="14" font-weight="800" fill="${N}">${M[m].t}<tspan font-size="11" font-weight="700" dx="6">${M[m].y}</tspan></text><g id="k"></g><g id="top" pointer-events="none"></g>${more || ""}`);
    const paths = {}; svg.querySelectorAll(".dg-l").forEach(p => { paths[p.dataset.id] = p; });
    return { svg, paths, top: svg.querySelector("#top"), k: svg.querySelector("#k"), paint(f) { for (const id in paths) { const c = V[id] && (!VIEW[v] || HERE.includes(id)) ? f(id, V[id][m]) : NONE; if (paths[id].f !== c) { paths[id].f = c; paths[id].setAttribute("fill", c); } } } };
  }
  /* a tag beside a country, with a ring round it */
  const tag = (id, text, ring) => { const [x, y] = at(id), w = text.length * 6.8 + 16, lx = Math.max(w / 2 + 4, Math.min(336 - w / 2, x)), up = y > 70; return `${ring ? `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#fff" stroke-width="6"/><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#C7604F" stroke-width="3"/>` : ""}<rect x="${lx - w / 2}" y="${up ? y - 37 : y + 17}" width="${w}" height="19" rx="9.500" fill="#FFFDF8" stroke="${N}" stroke-width="2"/><text x="${lx}" y="${up ? y - 23.5 : y + 31}" text-anchor="middle" font-size="12" font-weight="800" fill="${N}">${text}</text>`; };
  const keyRow = (m, y, cls, cols) => M[m].say.map((s, k) => `<g class="${cls || ""}" data-k="${k}" ${cls ? `tabindex="0" role="button" aria-label="${s}"` : ""}><rect x="${6 + k * 66}" y="${y}" width="64" height="${cls ? 46 : 38}" fill="transparent"/><rect x="${9 + k * 66}" y="${y}" width="58" height="${cls ? 28 : 21}" rx="5" ${st(2.5, (cols || M[m].c)[k])}/><text x="${38 + k * 66}" y="${y + (cls ? 41 : 34)}" text-anchor="middle" font-size="${m === "r" ? 10 : 11}" font-weight="800" fill="${N}">${s}</text></g>`).join("");
  const which = R => "dfrca"[(R.n + R.i) % 5], where = (R, q) => VK[(R.n * 2 + Math.floor(R.n / 5) + R.i + (q || 0)) % 5]; // 25 maps before one comes back
  const swatch = (g, put, ok) => BP.piece(g, { spots: ".dg-l, .dg-w", can: ok, drop: (s, el) => put(+el.dataset.k), tap: el => { put(+el.dataset.k); return 1; } });

  /* 1: from the key to the map */
  function find(R) {
    const m = which(R), v = where(R); look(v, 214); const dy = MH - 162, min = v === "w" ? 9 : 14, of = k => HERE.filter(id => bin(V[id][m], M[m].cuts) === k), good = k => of(k).filter(id => wide(id) > min && M[m].cuts.every(c => Math.abs(V[id][m] - c) > c * .03)).sort((a, b) => wide(b) - wide(a)), all = R.mix([0, 1, 2, 3, 4].filter(k => good(k).length)), ends = all.filter(k => k === 0 || k === 4), jobs = (R.level > 1 ? all.filter(k => k && k < 4).concat(ends) : all).slice(0, 2).map(k => [k, `Tap a country with ${FIND[m][k]}`]); let j = 0;
    const b = board(R, m, v, 246 + dy), ok = () => of(jobs[j][0]).sort((x, y) => wide(y) - wide(x));
    b.paint((id, v) => M[m].c[bin(v, M[m].cuts)]); b.k.innerHTML = keyRow(m, 199 + dy);
    const tap = id => { if (R.over) return; b.top.innerHTML = tag(id, `${name(id)}: ${M[m].u(V[id][m])}`, 1); if (!ok().includes(id)) return R.oops("That shade means a different number. Find your number on the key first."); BP.sfx.pop(); j++; if (j === jobs.length) R.win("The key turns every shade into a number."); else { R.later(() => { if (!R.over) R.msg(jobs[j][1]); }, 500); R.sol = { tap: ok()[0] }; } };
    b.svg.style.cursor = "pointer"; b.svg.addEventListener("click", e => {
      const p = e.target.closest(".dg-l"); let id = p && p.dataset.id; if (!id || !HERE.includes(id)) { const r = b.svg.getBoundingClientRect(), x = (e.clientX - r.left) * 340 / r.width, y = (e.clientY - r.top) * 340 / r.width; let best = 16; for (const q of HERE) { const c = at(q), d = Math.hypot(c[0] - x, c[1] - y); if (d < best) { best = d; id = q; } } if (!HERE.includes(id)) { if (id) R.msg("Gray means there's no number for that land here."); return; } } tap(id);
    });
    R.msg(jobs[0][1]); R.sol = { tap: ok()[0] }; R.helper(() => tap(ok()[0]));
  }

  /* 2: from the numbers to the map */
  function paint(R) {
    const m = which(R), v = where(R); look(v, 214); const dy = MH - 162, far = (id) => M[m].cuts.every(c => Math.abs(V[id][m] - c) > (R.level > 1 ? 1 : m === "d" || m === "r" ? c * .12 : 3)), pool = R.mix((v === "w" ? BIG : HERE.filter(id => wide(id) > 15)).filter(far)), pick = []; const seen = {};
    for (const most of [1, 2, 3]) for (const id of pool) { const k = bin(V[id][m], M[m].cuts); if (pick.length < (most > 1 ? 4 : 5) && !pick.includes(id) && (seen[k] || 0) < most + (R.level > 1 ? 1 : 0) && pick.every(q => Math.hypot(at(q)[0] - at(id)[0], at(q)[1] - at(id)[1]) > 24)) { pick.push(id); seen[k] = (seen[k] || 0) + 1; } }
    const done = {}; let j = 0; const b = board(R, m, v, 256 + dy), show = () => { b.paint(id => (done[id] !== undefined ? M[m].c[done[id]] : pick.includes(id) ? "#fff" : "#E9E4D8")); if (j < pick.length) b.top.innerHTML = tag(pick[j], `${name(pick[j])}: ${M[m].u(V[pick[j]][m])}`, 1); };
    b.k.innerHTML = keyRow(m, 200 + dy, "dg-k"); show(); R.msg("Paint each country the shade that matches its number.");
    const put = k => { if (R.over) return; const id = pick[j]; if (k !== bin(V[id][m], M[m].cuts)) return R.oops("Read the number on the tag. Which box on the key does it fall in?"); done[id] = k; j++; BP.tone(400 + j * 60, .14, { type: "triangle" }); show(); if (j === pick.length) { b.top.innerHTML = ""; b.paint((q, v) => M[m].c[bin(v, M[m].cuts)]); R.win("A shaded map is really a table of numbers you can see."); } else R.sol = { k: bin(V[pick[j]][m], M[m].cuts) }; };
    b.k.querySelectorAll(".dg-k").forEach(g => { swatch(g, put, () => !R.over); key(g); }); R.sol = { k: bin(V[pick[0]][m], M[m].cuts) }; R.helper(() => put(R.sol.k));
  }
  /* 3: what the map can and can't tell */
  function claims(R) {
    const m = which(R); look("w"); const cuts = M[m].cuts, pool = R.mix(NAMED), gap = (a, b) => { const p = at(a), q = at(b); return Math.abs(p[0] - q[0]) > 62 || Math.abs(p[1] - q[1]) > 34; }, used = [];
    const duel = () => { for (const a of pool) for (const b of pool) { const p = V[a][m], q = V[b][m]; if (a !== b && !used.includes(a) && !used.includes(b) && gap(a, b) && bin(p, cuts) - bin(q, cuts) >= (R.level > 1 ? 1 : 2) && p > q * 1.25) { used.push(a, b); return [a, b]; } } }, say = (a, b) => `${name(a)} ${MORE[m]} ${name(b)}.`, [a, b2] = duel(), [c1, c2] = duel(), hid = HID[m][(Math.floor(R.n / 5) + R.n) % 4], list = R.mix([[say(a, b2), "y", `${a} ${b2}`], [say(c2, c1), "n", `${c2} ${c1}`], [hid[0], "?", hid[1]]]); let j = 0;
    const b = board(R, m, "w", 274, `<g id="c"></g>`), c = b.svg.querySelector("#c"); b.paint((id, v) => M[m].c[bin(v, cuts)]); b.k.innerHTML = keyRow(m, 194);
    const card = () => { const [t, , ids] = list[j], w = t.split(" "), h = Math.ceil(w.length / 2); b.top.innerHTML = ids.split(" ").map(id => tag(id, name(id), 1)).join(""); c.innerHTML = `<rect x="14" y="234" width="312" height="36" rx="8" ${st(3, "#FFF6D2")}/>${t.length > 40 ? `<text x="170" y="249" text-anchor="middle" font-size="12.500" font-weight="800" fill="${N}">${w.slice(0, h).join(" ")}</text><text x="170" y="263" text-anchor="middle" font-size="12.500" font-weight="800" fill="${N}">${w.slice(h).join(" ")}</text>` : `<text x="170" y="257" text-anchor="middle" font-size="14" font-weight="800" fill="${N}">${t}</text>`}`; R.msg(`What does the map say? ${t}`); R.sol = { say: list[j][1] }; };
    card(); R.choices([{ v: "y", html: "True" }, { v: "n", html: "False" }, { v: "?", html: "Can't tell" }], v => { const a = list[j][1]; if (v !== a) return R.oops(a === "?" ? `This map only shows one thing. It says nothing about that.` : v === "?" ? "It can tell you. Compare the two shades on the key." : "Look again. Match both shades to the key."); BP.sfx.pop(); j++; if (j === 3) { b.top.innerHTML = ""; R.win("A map can only answer questions about the thing it measures."); } else card(); }, "words");
    const go = a => R.ctl.querySelectorAll(".opt")[{ y: 0, n: 1, "?": 2 }[a]].click(); R.helper(() => go(list[j][1]));
  }

  /* 4: a key whose shades are out of order */
  function mend(R) {
    const m = which(R), v = where(R); look(v, 196); const dy = MH - 162, good = [0, 1, 2, 3, 4], ord = good.slice(), sw = (a, b) => { const t = ord[a]; ord[a] = ord[b]; ord[b] = t; }; let sel = -1;
    if (R.level === 1) { const [a, z] = R.pick([[0, 2], [0, 3], [0, 4], [1, 3], [1, 4], [2, 4], [1, 2], [2, 3]]); sw(a, z); if (R.rnd() < .4) { const f = good.filter(q => q !== a && q !== z); sw(f[0], f[2]); } } else if (R.level === 2) { sw(0, 3); sw(1, 4); } else { sw(0, 2); sw(2, 4); sw(1, 3); }
    const b = board(R, m, v, 256 + dy), show = () => { b.paint((id, v) => M[m].c[ord[bin(v, M[m].cuts)]]); b.k.innerHTML = keyRow(m, 200 + dy, "dg-k", ord.map(o => M[m].c[o])) ; if (sel >= 0) b.k.children[sel].classList.add("on"); b.k.querySelectorAll(".dg-k").forEach(g => { BP.piece(g, { spots: ".dg-k", can: () => !R.over, tap: el => { tap(+el.dataset.k); return 1; }, drop: (s, el) => { if (s !== el) { sel = +el.dataset.k; tap(+s.dataset.k); } } }); key(g); }); };
    const tap = k => { if (R.over) return; if (sel < 0) { sel = k; BP.sfx.tap(); } else { if (sel !== k) { sw(sel, k); BP.sfx.pop(); } sel = -1; } show(); };
    show(); R.msg("This key misleads. Swap shades until more is always darker.");
    R.button("The key is fair", () => { if (ord.every((o, k) => o === k)) R.win("When darker always means more, a map can be read at a glance."); else R.oops("Look along the key. A bigger number still has a lighter shade than a smaller one."); }, "butter");
    R.helper(() => { ord.sort(); sel = -1; show(); R.msg("Now it runs from light to dark. Tap The key is fair."); }); R.sol = { order: () => ord.slice() };
  }

  /* 5: choose steps that spread the countries out */
  let FAIR = null;
  function steps(R) {
    const S0 = { d: [[10, 25, 50, 75, 100, 150, 200, 300], [1, 2, 5, 10, 20, 50]], f: [[5, 10, 15, 20], [1, 2, 5, 10, 20]], r: [[100, 250, 400, 500, 600, 800, 1000], [10, 25, 50, 100, 250, 500]], c: [[5, 10, 15, 20], [1, 2, 5, 10, 20]], a: [[5, 10, 15, 20], [1, 2, 5, 10, 20]] }, mul = [[1, 2, 3, 4], [1, 3, 9, 27]]; let m, v, S, ids, g = 0, i = 0, sol = null, hi, lo;
    /* a map only comes up when some step spreads its countries out, and the first step shown doesn't */
    const set = (a, b) => { m = a; v = b; look(v); ids = HERE; S = S0[m]; hi = Math.round(ids.length * (v === "w" ? .36 : .4)); lo = Math.max(2, Math.floor(ids.length * (v === "w" ? .075 : .06))); };
    FAIR = FAIR || BP.shuffle([..."dfrca"].flatMap(a => VK.flatMap(b => { set(a, b); const l = []; if (ids.length > 13) [0, 1].forEach(x => S[x].forEach((_, k) => { g = x; i = k; if (fair(count())) l.push([x, k]); })); return l.length ? [[a, b, l[0]]] : []; })), BP.rng(5));
    const f = FAIR[(R.n * (R.level > 1 ? 5 : 1) + R.level) % FAIR.length]; set(f[0], f[1]); sol = f[2];
        const starts = R.mix([0, 1].flatMap(a => S[a].map((_, k) => [a, k]))); [g, i] = starts.find(q => { [g, i] = q; const n = count(); return !fair(n) && Math.max(...n) > hi * 1.3; }) || starts[0]; const tall = 38 / hi;
    function cuts() { return mul[g].map(x => x * S[g][i]); } function count() { const n = [0, 0, 0, 0, 0]; ids.forEach(id => n[bin(V[id][m], cuts())]++); return n; } function fair(n) { return Math.max(...n) <= hi && Math.min(...n) >= lo; }
    const b = board(R, m, v, 268), show = () => { const c = cuts(), n = count(), u = m === "d" || m === "r" ? "" : "%"; b.paint((id, v) => M[m].c[bin(v, c)]); b.k.innerHTML = `<path d="M4 ${244 - 38 * .72}h332" stroke="#C7604F" stroke-width="2" stroke-dasharray="6 5"/>` + n.map((q, k) => { const x = 9 + k * 66, h = Math.min(53, q * .72 * tall); return `<rect x="${x + 8}" y="${244 - h}" width="42" height="${h}" ${st(q ? 2.5 : 0, M[m].c[k])}/>${q ? "" : `<path d="M${x + 8} 243h42" stroke="#9FB3C2" stroke-width="3" stroke-dasharray="4 4"/>`}<text x="${x + 29}" y="260" text-anchor="middle" font-size="${String(c[3]).length > 3 ? 9.4 : c[3] > 99 ? 10.4 : 11.5}" font-weight="800" fill="${N}">${k === 0 ? "under " + c[0] + u : k === 4 ? "over " + c[3] + u : c[k - 1] + " to " + c[k] + u}</text>`; }).join("") + `<path d="M4 244h332" ${st(2.5)}/>`; };
    show(); R.msg("Spread the countries out. No pile over the red line, and none tiny.");
    R.ctl.innerHTML = `<label class="sld"><span>Step</span><input type="range" min="0" max="${S[0].length - 1}" step="1" value="${i}" aria-label="Step size"><b></b></label><div class="acts" style="gap:8px"><button class="act quiet" type="button" data-g="0" aria-pressed="true">Even</button><button class="act quiet" type="button" data-g="1" aria-pressed="false">Growing</button></div>`;
    const inp = R.ctl.querySelector("input"), lab = () => { R.ctl.querySelector("b").textContent = S[g][i]; }; lab(); inp.addEventListener("input", () => { if (R.over) return; i = Math.max(0, Math.min(S[g].length - 1, +inp.value)); lab(); show(); });
    const kind = v => { g = v; i = Math.min(i, S[g].length - 1); inp.max = S[g].length - 1; inp.value = i; R.ctl.querySelectorAll("[data-g]").forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.g === g))); lab(); show(); }; R.ctl.querySelectorAll("[data-g]").forEach(x => { x.style.padding = "8px 16px"; x.addEventListener("click", () => { if (!R.over) { BP.sfx.tap(); kind(+x.dataset.g); } }); });
    R.button("Use it", () => { const n = count(); if (fair(n)) return R.win(g ? (m === "d" ? "A few numbers here are huge, so steps that grow show the rest." : "Steps that grow show small numbers in more detail.") : "These numbers are spread out, so even steps work well."); R.oops(Math.max(...n) > hi ? (n[0] === Math.max(...n) ? "Too many are in the lightest shade. Try smaller steps, or steps that grow." : n[4] === Math.max(...n) ? "Too many are in the darkest shade. Try bigger steps." : "One pile is still too tall. Try another step.") : "One shade is hardly used. Try another step."); }, "butter"); R.ctl.querySelector(".act.butter").style.padding = "8px 16px";
    R.sol = { step: sol }; R.helper(() => { i = sol[1]; kind(sol[0]); i = sol[1]; inp.value = i; lab(); show(); R.msg("This spreads them out. Tap Use it."); });
  }
  BP.run({
    key: "ddg", title: "Data Globe", per: 5, grace: 3,
    how: [["🎨", "Each shade stands for a number. The key tells you which."], ["🔎", "Gray land has no number on these maps."], ["⚖️", "A fair key makes the pattern easy to see."]],
    css: `.dg-k { cursor: pointer; } .dg-k > rect, .dg-k > text { transition: transform .15s; transform-box: fill-box; transform-origin: center; } .dg-k.on > rect:nth-child(2), .dg-k:active > rect:nth-child(2) { transform: scale(1.1, 1.3); stroke-width: 4; }`,
    round(R) { [find, paint, claims, mend, steps][R.i](R); }
  });
})();
