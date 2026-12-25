/* Capital Quest (Dill, ages 10 to 12): a night map with a lamp for each capital. Every clue puts part of the map in the dark, until one lamp is left. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, G = BP.geo, D = Math.PI / 180;
  // each board: the part of the world to show, and its capitals with countries that their country touches ("" for none, ! for no others)
  const BOARD = [
    [[-20, -36, 54, 38.5], { EGY: "LBY SDN", TUN: "DZA LBY", SEN: "MLI MRT", NGA: "NER CMR", ETH: "KEN SOM", KEN: "ETH TZA", ZMB: "AGO MOZ", NAM: "AGO ZAF", MOZ: "TZA ZAF", MDG: "" }],
    [[-120, -48, -30, 27], { MEX: "GTM USA", CUB: "", CRI: "NIC PAN", COL: "ECU VEN", PER: "ECU BOL", BRA: "ARG VEN", CHL: "!PER BOL ARG", ARG: "CHL URY" }],
    [[-25, 35.5, 34, 66], { ISL: "", IRL: "!GBR", FRA: "ESP BEL", ESP: "PRT FRA", ITA: "SVN FRA", DEU: "POL DNK", NOR: "SWE FIN", FIN: "SWE NOR", POL: "DEU LTU", GRC: "ALB BGR", ROU: "HUN BGR", AUT: "ITA CZE" }],
    [[30, -4, 148, 55], { TUR: "BGR IRN", SAU: "IRQ YEM", IRN: "TUR PAK", KAZ: "RUS UZB", IND: "NPL BGD", THA: "MMR MYS", MYS: "THA IDN", CHN: "MNG VNM", MNG: "!RUS CHN", JPN: "", PHL: "" }],
    [null, { USA: "!CAN MEX", COL: "ECU VEN", ARG: "CHL URY", BRA: "ARG VEN", ISL: "", FRA: "ESP BEL", EGY: "LBY SDN", KEN: "ETH TZA", MDG: "", IND: "NPL BGD", JPN: "", AUS: "", NAM: "AGO ZAF", KAZ: "RUS UZB", THA: "MMR MYS", CHN: "MNG VNM", MEX: "GTM USA" }]
  ];
  const cap = id => G.byId[id].cap.replace(/\.$/, ""), at = id => G.byId[id].capAt, of = id => (["GBR", "USA", "PHL"].includes(id) ? "the " : "") + G.byId[id].name;
  const list = l => (l.length > 2 ? l.slice(0, -1).join(", ") + " and " + l[l.length - 1] : l.join(" and "));
  const DIR = ["northeast", "southeast", "southwest", "northwest"], num = v => String(v).replace(/(\d)(\d{3})$/, "$1,$2");
  BP.run({
    key: "kcq", title: "Capital Quest", per: 4, grace: 1,
    how: [["🔎", "Read the clue. Tap the part of the map where the city must be."], ["🌙", "The rest goes dark. See which lamps are left."], ["💡", "Tap the lamp when you know it, or ask for one more clue."]],
    css: `.kcq-z, .kcq-l, .kcq-n { cursor: pointer; } .kcq-z:hover { fill: #fff; fill-opacity: .12; } .scene text { font-weight: 800; fill: ${N}; }`,
    round(R) {
      const world = R.i === 3, B = world ? 4 : BP.shuffle([0, 1, 2, 3], R.setRnd)[R.i], [frame, all] = BOARD[B], P = world ? G.world(-45, 21, 430) : G.region(frame, 5, 5, 330, 242), xy = p => P.xy(p[0], p[1]);
      const a = world ? [-179.9, 89] : P.back(0, 0), z = world ? [179.9, -89] : P.back(340, 252), W = [a[0], z[1], z[0], a[1]], ids = [];
      R.mix(Object.keys(all)).forEach(id => { const p = xy(at(id)); if (p[0] > 18 && p[0] < 322 && ids.every(o => { const q = xy(at(o)); return Math.hypot(p[0] - q[0], p[1] - q[1]) > 31; })) ids.push(id); });
      /* clues: each cuts the map into parts. part(p) tells which part a place is in, and edge(p) if it is too near a line to be fair */
      const cut = {
        half: () => [{ kind: "half", say: "", text: "", part: p => (p[1] > 0 ? 0 : 1), edge: p => Math.abs(p[1]) < 3, zones: [[W[0], 0, W[2], W[3]], [W[0], W[1], W[2], 0]] }],
        lat: () => { const s = world ? 30 : B === 2 ? 5 : 15; const l = []; for (let v = Math.ceil(W[1] / s) * s; v < W[3]; v += s) if (Math.abs(v) < 85) l.push(v); return [{ kind: "lat", lines: l, part: p => l.filter(v => p[1] > v).length, edge: p => l.some(v => Math.abs(p[1] - v) < s * .14), zones: [W[1], ...l].map((v, k) => [W[0], v, W[2], k < l.length ? l[k] : W[3]]) }]; },
        dir: () => ids.map(x => { const [lo, la] = at(x); return { kind: "dir", x, part: p => (p[0] > lo ? (p[1] > la ? 0 : 1) : p[1] > la ? 3 : 2), edge: p => { const u = Math.abs(p[0] - lo) * Math.cos((p[1] + la) / 2 * D), v = Math.abs(p[1] - la); return Math.max(u, v) < 1 || Math.min(u, v) / Math.max(u, v) < .24; }, zones: [[lo, la, W[2], W[3]], [lo, W[1], W[2], la], [W[0], W[1], lo, la], [W[0], la, lo, W[3]]] }; }),
        ring: () => ids.flatMap(x => (B === 2 ? [[1000, 2000]] : [[2000, 4000], [1500, 3000], [3000, 5000]]).map(rr => ({ kind: "ring", x, rr, part: p => rr.filter(r => G.distance(at(x), p) > r).length, edge: p => rr.some(r => Math.abs(G.distance(at(x), p) - r) < r * .07), zones: [0, 1, 2] })))
      };
      const kinds = [["half", "dir"], ["lat", "ring"], ["ring", "dir"], ["half", "lat", "dir"]][R.i].concat(R.level > 1 ? ["dir"] : []), fits = (id, o) => (all[id] === "" ? all[o] === "" : id === o);
      let secret, clues, lit, known;
      for (let tries = 0; tries < 300; tries++) {
        secret = R.pick(ids); clues = []; known = []; lit = ids.filter(o => o !== secret).concat(secret);
        for (const kind of kinds) {
          const opts = cut[kind]().filter(c => c.x !== secret && !c.edge(at(secret))).map(c => { const next = lit.filter(o => o !== c.x && c.part(at(o)) === c.part(at(secret))); return { ...c, next }; }).filter(c => c.next.length > 1 && c.next.length < lit.length - (known.includes(c.x) || !c.x ? 0 : 1));
          if (!opts.length) continue; const c = R.pick(opts.sort((p, q) => p.next.length - q.next.length).slice(0, 4)); clues.push(c); if (c.x) known.push(c.x); lit = c.next;
        }
        if (clues.length >= Math.min(2, kinds.length) && lit.length <= 4 && lit.filter(o => fits(secret, o)).length === 1) break;
      }
      lit = ids.slice(); const [slon, slat] = at(secret), touch = all[secret].replace("!", "").split(" ").filter(Boolean);
      clues.forEach(c => {
        c.want = c.part([slon, slat]);
        if (c.kind === "half") { c.say = c.want ? "It is south of the equator." : "It is north of the equator."; c.text = [c.want ? "South of" : "North of", "the equator"]; }
        if (c.kind === "lat") { c.say = "The card gives its latitude. Read the lines on the map."; c.text = ["Latitude", `${Math.round(Math.abs(slat))}° ${slat > 0 ? "north" : "south"}`]; }
        if (c.kind === "dir") { c.say = `It is ${DIR[c.want]} of ${cap(c.x)}.`; c.text = [`${DIR[c.want][0].toUpperCase() + DIR[c.want].slice(1)} of`, cap(c.x)]; }
        if (c.kind === "ring") { c.say = `The card tells how far it is from ${cap(c.x)}. Read the rings on the map.`; c.text = [`${num(Math.round(G.distance(at(c.x), at(secret)) / 100) * 100)} km from`, cap(c.x)]; }
      });
      clues.push({ kind: "touch", say: touch.length ? `Its country touches ${all[secret][0] === "!" ? "only " : ""}${list(touch.map(of))}.` : "Its country touches no other country.", text: touch.length ? [all[secret][0] === "!" ? "Touches only" : "Touches", list(touch.map(o => G.byId[o].name))] : ["Its country touches", "no other country"] });

      const svg = R.svg(340, 338, `<rect width="340" height="338" fill="#8AA5B8"/><clipPath id="kz"><rect x="5" y="5" width="330" height="242" rx="10"/></clipPath><g clip-path="url(#kz)"><rect width="340" height="250" fill="#6C8BA3"/><path d="${G.all(P, world ? null : W)}" fill="#A9BFCB" stroke="#5C7990" stroke-width="1" stroke-linejoin="round"/><g id="dark" pointer-events="none"></g><g id="lines" pointer-events="none"></g><g id="zone"></g><g id="tags" pointer-events="none"></g><g id="lamps"></g></g><rect x="5" y="5" width="330" height="242" rx="10" fill="none" stroke="${N}" stroke-width="3" pointer-events="none"/><g id="card"></g>`);
      const $ = q => svg.querySelector(q), dark = $("#dark"), lines = $("#lines"), zone = $("#zone"), tags = $("#tags"), lamps = $("#lamps"), card = $("#card"), F = v => v.toFixed(1);
      const walk = pts => "M" + pts.map(p => { const q = xy(p); return F(q[0]) + " " + F(q[1]); }).join("L"), mix = (p, q) => Array.from({ length: 13 }, (_, k) => [p[0] + (q[0] - p[0]) * k / 12, p[1] + (q[1] - p[1]) * k / 12]);
      const rect = ([w, s, e, n]) => walk([...mix([w, s], [w, n]), ...mix([w, n], [e, n]), ...mix([e, n], [e, s]), ...mix([e, s], [w, s])]) + "z";
      const far = (p, km, deg) => { const c = km / 6371, b = deg * D, la = Math.asin(Math.sin(p[1] * D) * Math.cos(c) + Math.cos(p[1] * D) * Math.sin(c) * Math.cos(b)); return [p[0] + Math.atan2(Math.sin(b) * Math.sin(c) * Math.cos(p[1] * D), Math.cos(c) - Math.sin(p[1] * D) * Math.sin(la)) / D, la / D]; }, circle = (p, km) => walk(Array.from({ length: 60 }, (_, k) => far(p, km, k * 6))) + "z", BIG = "M-900 -900H1200V1200H-900z";
      const shape = (c, k) => (c.kind === "ring" ? [circle(at(c.x), c.rr[0]), circle(at(c.x), c.rr[1]) + circle(at(c.x), c.rr[0]), BIG + circle(at(c.x), c.rr[1])][k] : rect(c.zones[k]));
      const tag = (t, x, y, sz) => { const w = t.length * sz * .3; return `<text x="${F(Math.max(12 + w, Math.min(328 - w, x)))}" y="${F(y)}" text-anchor="middle" font-size="${sz}" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${t}</text>`; };
      let k = -1, phase = "", names = {};
      const lampsOn = () => { lamps.innerHTML = ids.map(id => { const [x, y] = xy(at(id)), on = lit.includes(id); if (names[id]) return `<path transform="translate(${F(x)} ${F(y)})" d="M0-9l2.700 6 6.500.6-5 4.300 1.600 6.400L0 5l-5.800 3.300 1.600-6.400-5-4.300 6.500-.6z" fill="#fff" stroke="${N}" stroke-width="1.800" pointer-events="none"/>`; return on ? `<g class="kcq-l" data-l="${id}" ${phase === "guess" ? `tabindex="0" role="button" aria-label="a lamp"` : `pointer-events="none"`}><circle cx="${F(x)}" cy="${F(y)}" r="19" fill="#F6DE8D" opacity=".28"/><circle cx="${F(x)}" cy="${F(y)}" r="7.500" fill="#F6DE8D" stroke="${N}" stroke-width="2.500"/></g>` : `<circle cx="${F(x)}" cy="${F(y)}" r="3.500" fill="#4E6A81" pointer-events="none"/>`; }).join(""); };
      const note = (head, big, btn) => { const sz = Math.min(20, 330 / big.length * (btn ? 1 : 1.500)); card.innerHTML = `<rect x="8" y="254" width="324" height="78" rx="8" fill="#FFFDF8" stroke="${N}" stroke-width="3"/><path d="M34 256v74" stroke="#F2B8A0" stroke-width="2"/><circle cx="21" cy="273" r="4" fill="#8AA5B8" stroke="${N}" stroke-width="1.500"/><circle cx="21" cy="313" r="4" fill="#8AA5B8" stroke="${N}" stroke-width="1.500"/><text x="44" y="283" font-size="14">${head}</text><text x="44" y="308" font-size="${F(sz)}">${big}</text>${btn ? `<g class="kcq-n" tabindex="0" role="button" aria-label="Next clue"><rect x="232" y="268" width="92" height="50" rx="14" fill="#F6DE8D" stroke="${N}" stroke-width="2.500"/><text x="278" y="298" text-anchor="middle" font-size="15">Next clue</text></g>` : ""}`; };
      const star = id => { names[id] = 1; lit = lit.filter(o => o !== id); const [x, y] = xy(at(id)); tags.insertAdjacentHTML("beforeend", tag(cap(id), x, y > 218 ? y - 13 : y + 20, 12)); };
      const next = () => {
        k++; const c = clues[k]; if (c.x && !names[c.x]) star(c.x);
        if (c.kind === "touch") { phase = "guess"; lampsOn(); if (R.level < 3) tags.innerHTML += touch.map(o => { const [x, y] = xy(G.byId[o].at); const under = lit.some(i => { const q = xy(at(i)); return Math.hypot(q[0] - x, q[1] - y) < 20; }); return x > 0 && x < 340 && y > 8 && y < 230 ? tag(G.byId[o].name, x, y + (under ? 24 : 4), 11) : ""; }).join(""); note(c.text[0], c.text[1]); R.msg(`${c.say} Tap its lamp.`); return; }
        phase = "zone"; lampsOn(); lines.innerHTML = c.zones.map((q, j) => `<path d="${shape(c, j)}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>`).join("") + (c.kind === "half" ? tag("Equator", 40, xy([0, 0])[1] - 5, 11) : c.kind === "lat" ? c.lines.map(v => { const y = xy([0, v])[1]; return y > 18 && y < 240 ? tag(v ? `${Math.abs(v)}° ${v > 0 ? "N" : "S"}` : "0°", 30, y + 4, 11) : ""; }).join("") : c.kind === "ring" ? c.rr.map(r => { const s = [0, 180, 90, 270, 45, 135, 225, 315].map(b => xy(far(at(c.x), r, b))).find(q => q[0] > 36 && q[0] < 304 && q[1] > 16 && q[1] < 236); return s ? tag(`${num(r)} km`, s[0], s[1] + 4, 11) : ""; }).join("") : "");
        zone.innerHTML = c.zones.map((q, j) => `<path class="kcq-z" data-z="${j}" d="${shape(c, j)}" fill="#fff" fill-opacity="0" fill-rule="evenodd" tabindex="0" role="button" aria-label="part ${j + 1} of the map"/>`).join("");
        note(...c.text); R.msg(c.kind === "half" || c.kind === "dir" ? `${c.say} Tap that part.` : c.say);
      };
      const shade = () => { const c = clues[k]; dark.innerHTML += c.zones.map((q, j) => (j === c.want ? "" : `<path d="${shape(c, j)}" fill="#35506A" fill-opacity=".5" fill-rule="evenodd"/>`)).join(""); zone.innerHTML = ""; lines.innerHTML = ""; lit = lit.filter(o => c.part(at(o)) === c.want); BP.tone(420 - k * 50, .3, { vol: .1 }); phase = "guess"; lampsOn(); note(`Clue ${k + 1}: ${c.text[0]}`, c.text[1], true); R.msg(lit.length > 1 ? `${lit.length} lamps left. Tap one, or ask for another clue.` : "One lamp left. Tap it."); };
      const tapZone = j => { const c = clues[k]; if (j === c.want) return shade(); R.oops(c.kind === "half" ? "That is the other side of the equator." : c.kind === "dir" ? `That part is ${DIR[j]}. North is up.` : c.kind === "ring" ? (j < c.want ? "Too close. Read the rings." : "Too far away. Read the rings.") : j > c.want ? "Too far north. Read the lines." : "Too far south. Read the lines."); };
      const found = () => { lit = [secret]; phase = "done"; lampsOn(); tags.parentNode.appendChild(tags); const [x, y] = xy([slon, slat]); tags.innerHTML = tag(`${cap(secret)}, ${G.byId[secret].name}`, x, y > 205 ? y - 24 : y + 32, 13); card.querySelector(".kcq-n")?.remove(); R.win(`It is ${cap(secret)}. You needed ${k + 1} ${k ? "clues" : "clue"}.`); };
      const guess = id => { if (id === secret) return found(); lit = lit.filter(o => o !== id); const [x, y] = xy(at(id)); tags.insertAdjacentHTML("beforeend", tag(cap(id), x, y + 16, 10.500)); lampsOn(); R.oops(`That is ${cap(id)}. ${clues[k].kind === "touch" ? "Look at the countries on the card." : "It fits so far, but another clue rules it out."}`); };
      svg.addEventListener("click", e => { if (R.over) return; const zz = e.target.closest(".kcq-z"), l = e.target.closest(".kcq-l"), n = e.target.closest(".kcq-n"); if (n) { BP.sfx.tap(); next(); } else if (zz && phase === "zone") tapZone(+zz.dataset.z); else if (l && phase === "guess") guess(l.dataset.l); });
      svg.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target !== svg) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
      next(); R.helper(() => { if (phase === "zone") shade(); else found(); R.later(() => { if (!R.over) R.offer(); }, 50); }); R.sol = () => (phase === "zone" ? { z: clues[k].want } : clues[k].kind === "touch" ? { l: secret } : { n: 1 }); R.quest = { ids, clues, secret, lit: () => lit };
    }
  });
})();
