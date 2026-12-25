/* Treasure Grid (Gherkin, ages 7 to 9): an island on a grid. Compass steps, letter and number squares, a key, a scale, then a route the child writes. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, C = 7, H = 5, G = 43, X0 = 31, Y0 = 8, st = (w, c) => `stroke="${c || N}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const D = { east: [1, 0], west: [-1, 0], north: [0, 1], south: [0, -1] }, DIR = Object.keys(D);
  const cx = c => X0 + (c + .5) * G, cy = r => Y0 + (H - 1 - r + .5) * G; // row 0 is the bottom row, as on a street map
  /* the marks a map maker might use. All drawn in a box about 30 wide around 0,0 */
  const M = {
    "palm tree": `<path d="M1 14Q4 2 0-6" fill="none" ${st(4)}/><path d="M0-6Q-9-15-15-5-7-7 0-6zM0-6Q9-15 15-5 7-7 0-6zM0-6Q-8-2-9 6-4-2 0-6zM0-6Q8-2 9 6 4-2 0-6z" fill="#8DB87A" ${st(2.2)}/>`,
    hut: `<path d="M-11 13V0H11v13z" fill="#FBF3E3" ${st(2.4)}/><path d="M-15 1L0-13 15 1z" fill="#D9776C" ${st(2.4)}/><path d="M-3 13V5h6v8" fill="none" ${st(2.2)}/>`,
    cave: `<path d="M-15 13Q-15-13 0-13T15 13z" fill="#9FB3C2" ${st(2.4)}/><path d="M-7 13Q-7-2 0-2T7 13z" fill="#4A6B85" ${st(2)}/>`,
    lighthouse: `<path d="M-7 14L-4-5H4L7 14z" fill="#fff" ${st(2.4)}/><path d="M-5.500 4h11" ${st(3.4, "#D9776C")}/><path d="M-5-5v-7h10v7z" fill="#F6DE8D" ${st(2.2)}/><path d="M-7-11L0-16 7-11z" fill="#D9776C" ${st(2.2)}/>`,
    boat: `<path d="M0 3V-14L11 1H0" fill="#fff" ${st(2.2)}/><path d="M-14 5h28l-5 8H-9z" fill="#D9776C" ${st(2.4)}/>`
  };
  // the short marks that need the key
  const K = { hill: `<path d="M-13 9L-3-10 4 2 7-3 14 9z" fill="#C9A98A" ${st(2.4)}/>`, well: `<circle r="10" fill="#fff" ${st(3)}/><circle r="3.500" fill="${N}"/>`, spring: `<path d="M-12-5q4-5 8 0t8 0 8 0M-12 4q4-5 8 0t8 0 8 0" fill="none" ${st(3.4, "#5F94B8")}/>`, camp: `<path d="M-12 10L0-11 12 10z" fill="#F6DE8D" ${st(2.6)}/><path d="M-4 10L0 1l4 9" fill="none" ${st(2.4)}/>`, bridge: `<path d="M-13-6q13 7 26 0M-13 6q13 7 26 0M-7-3v11M0-1v11M7-3v11" fill="none" ${st(2.8)}/>` };
  const jar = (x, y, s) => BP.picAt("jar", x, y, s || 34), hole = (x, y) => `<ellipse cx="${x}" cy="${y + 5}" rx="14" ry="8" fill="#A87F5C" ${st(2.4)}/><path d="M${x - 17} ${y + 1}q5-9 12-5M${x + 6} ${y - 5}q8-1 11 7" fill="none" ${st(3.4, "#C9A98A")}/>`;
  const rose = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="17" fill="#FBF7EE" ${st(2.4)}/><path d="M0-15L4-4 15 0 4 4 0 15-4 4-15 0-4-4z" fill="#A8CFE8" ${st(2)}/><path d="M0-15L4-4H-4z" fill="#D9776C" ${st(2)}/>${[["N", 0, -20], ["S", 0, 30], ["E", 24, 5], ["W", -25, 5]].map(q => `<text x="${q[1]}" y="${q[2]}" text-anchor="middle" font-size="13" font-weight="800" fill="${N}">${q[0]}</text>`).join("")}</g>`;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1], inn = p => p[0] >= 0 && p[1] >= 0 && p[0] < C && p[1] < H, name = p => "ABCDEFG"[p[0]] + (p[1] + 1), sq = n => `${n} ${n === 1 ? "square" : "squares"}`;
  BP.run({
    key: "ptg", title: "Treasure Grid", per: 5, grace: 2,
    how: [["🧭", "The compass shows north, south, east and west."], ["🔠", "Letters go across. Numbers go up. Together they name a square."], ["⛏️", "Tap the square where you want to dig."]],
    css: `.tg-d { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-bottom: 8px; } .tg-d .act { padding: 6px 2px; font-size: 17px; }`,
    round(R) {
      const more = R.level - 1, used = [[0, 0], [C - 1, 0], [0, H - 1], [C - 1, H - 1]], has = p => used.some(q => same(q, p)), free = (f) => { for (let t = 0; t < 400; t++) { const p = [R.int(0, C - 1), R.int(0, H - 1)]; if (!has(p) && (!f || f(p))) { used.push(p); return p; } } return null; };
      let busy = false;
      /* the island: sea all round the grid, a sandy shore, grass inside */
      const wob = R.setRnd() * 6, shore = (d) => { const a = []; for (let k = 0; k < 28; k++) { const q = k / 28 * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), e = Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s), 5), m = Math.pow(e, -.2) * (.985 + .02 * Math.sin(k * 1.9 + wob) + .018 * Math.sin(k * 3.1 + wob * 2)); a.push([X0 + C * G / 2 + c * m * (C * G / 2 - d), Y0 + H * G / 2 + s * m * (H * G / 2 - d)]); } return a.map((p, k) => { const n = a[(k + 1) % 28]; return `${k ? "Q" : "M" + ((a[27][0] + p[0]) / 2).toFixed(1) + " " + ((a[27][1] + p[1]) / 2).toFixed(1) + "Q"}${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + n[0]) / 2).toFixed(1)} ${((p[1] + n[1]) / 2).toFixed(1)}`; }).join("") + "z"; };
      function map(marks, foot, h) {
        const W = C * G, Hh = H * G;
        return R.svg(340, h || 292, `<rect width="340" height="${h || 292}" fill="#F3E7D3"/><rect x="${X0}" y="${Y0}" width="${W}" height="${Hh}" fill="#A8CFE8"/><path d="${shore(4)}" fill="#F6E7C4" ${st(2.4)}/><path d="${shore(15)}" fill="#C6DBB9"/>${[0, 1, 2].map(k => { const a = wob + k * 2.1, x = X0 + C * G / 2 + Math.cos(a) * 82, y = Y0 + H * G / 2 + Math.sin(a) * 52; return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${34 + k * 5}" ry="${19 + k * 2}" fill="#B7D0A6"/>`; }).join("")}<path d="M${X0 + 5} ${Y0 + 12}q4-4 8 0t8 0M${X0 + W - 23} ${Y0 + 14}q4-4 8 0t8 0M${X0 + 5} ${Y0 + Hh - 12}q4-4 8 0t8 0M${X0 + W - 23} ${Y0 + Hh - 10}q4-4 8 0t8 0" fill="none" ${st(2.4, "#DCEBF5")}/>` +
          `<path d="${Array.from({ length: C - 1 }, (_, k) => `M${X0 + (k + 1) * G} ${Y0}v${Hh}`).join("")}${Array.from({ length: H - 1 }, (_, k) => `M${X0} ${Y0 + (k + 1) * G}h${W}`).join("")}" stroke="${N}" stroke-opacity=".28" stroke-width="1.6"/><rect x="${X0}" y="${Y0}" width="${W}" height="${Hh}" fill="none" ${st(3.4)}/>` +
          Array.from({ length: C }, (_, k) => `<text x="${cx(k)}" y="${Y0 + Hh + 17}" text-anchor="middle" font-size="15" font-weight="800" fill="${N}">${"ABCDEFG"[k]}</text>`).join("") + Array.from({ length: H }, (_, k) => `<text x="${X0 - 14}" y="${cy(k) + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="${N}">${k + 1}</text>`).join("") +
          marks.map(m => `<g transform="translate(${cx(m[1][0]) + (m[2] ? 9 : 0)} ${cy(m[1][1]) - (m[2] ? 3 : 0)}) scale(${m[2] ? .82 : 1})">${M[m[0]] || K[m[0]]}</g>`).join("") + `<g id="tr" fill="none"></g><g id="hl"></g><g id="me"></g><g id="cd"></g>` + (foot || "") +
          Array.from({ length: C * H }, (_, k) => `<rect class="tg" data-c="${k % C}" data-r="${Math.floor(k / C)}" x="${cx(k % C) - G / 2}" y="${cy(Math.floor(k / C)) - G / 2}" width="${G}" height="${G}" fill="transparent" tabindex="0" role="button" aria-label="${name([k % C, Math.floor(k / C)])}"/>`).join(""));
      }
      const $ = s => R.stage.querySelector(s), taps = f => R.stage.querySelectorAll(".tg").forEach(el => { const go = () => { if (!busy && !R.over) f([+el.dataset.c, +el.dataset.r]); }; el.addEventListener("click", go); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
      const stand = p => { $("#me").innerHTML = BP.pkAt(cx(p[0]) - 10, cy(p[1]) + 18, 31); };
      const track = pts => { $("#tr").innerHTML = `<path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L")}" ${st(3.6, "#D9776C")} stroke-dasharray="1 8"/>`; };
      /* the pickle walks corner by corner, leaving a dotted track */
      function walk(pts, end, stop) {
        busy = true; let k = 0, q = 0; const P = pts.map(p => [cx(p[0]), cy(p[1])]);
        R.loop(dt => {
          if (k >= P.length - 1) { busy = false; end(); return false; } const a = P[k], b = P[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; q = Math.min(1, q + dt * 150 / l); const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
          track([...P.slice(0, k + 1), [x, y]]); $("#me").innerHTML = BP.pkAt(x, y + 16, 30); if (q >= 1) { k++; q = 0; }
        });
      }
      const dig = (p, ok) => { $("#hl").insertAdjacentHTML("beforeend", hole(cx(p[0]), cy(p[1])) + (ok ? jar(cx(p[0]) + 8, cy(p[1]) - 4) : "")); BP.tone(ok ? 520 : 200, .16, { type: "triangle" }); };
      // the cards with the orders, under the map
      const chips = (list, on, w) => { $("#cd").innerHTML = list.map((t, k) => `<rect x="${X0 + k * (w + 6)}" y="${more && list.length > 4 ? 249 : 248}" width="${w}" height="34" rx="8" fill="${on && on(k) ? "#A9C79A" : "#FFFDF8"}" ${st(2.4)}/><text x="${X0 + k * (w + 6) + w / 2}" y="271" text-anchor="middle" font-size="${w < 50 ? 17 : 15}" font-weight="800" fill="${N}">${t}</text>`).join(""); };
      /* steps: a way with 2 or 3 legs that stays on the map */
      function legs(from, n) { for (let t = 0; t < 500; t++) { let p = from; const out = [], pts = [from]; let ax = R.int(0, 1); for (let k = 0; k < n; k++) { const d = R.pick(ax ? ["east", "west"] : ["north", "south"]), m = R.int(1, ax ? 4 : 3), q = [p[0] + D[d][0] * m, p[1] + D[d][1] * m]; if (!inn(q)) break; out.push([m, d]); pts.push(q); p = q; ax = 1 - ax; } if (out.length === n && !same(p, from) && !has(p) && (n < 3 || out[0][1] !== out[2][1])) return { out, pts, end: p }; } return null; }
      function missed(p, from, end) { // compare the hole with the start: turned the wrong way, or miscounted
        for (const [i, a, b] of [[0, "east", "west"], [1, "north", "south"]]) { const g = p[i] - from[i], w = end[i] - from[i]; if (g === w) continue; if (Math.sign(g) !== Math.sign(w) && w) return g ? `You went ${g > 0 ? a : b}. The compass shows ${w > 0 ? a : b} is the other way.` : `You didn't go ${w > 0 ? a : b} yet.`; return w ? "Right way, wrong count. The square you start on doesn't count." : "You went too far off to one side."; }
        return "Not here.";
      }
      const foot = (t) => rose(300, 0, 0) + (t || "");
      if (R.i === 0 || R.i === 3) return R.i ? scale() : steps(); if (R.i === 1) return squares(); if (R.i === 2) return key(); return write();

      function steps() {
        const names = R.mix(Object.keys(M)).slice(0, 4), from = free(p => p[0] > 0 && p[0] < C - 1), L = (() => { let q; for (let t = 0; !((q = legs(from, 2 + (more ? 1 : 0))) && q.out.reduce((a, z) => a + z[0], 0) > 3) && t < 80; t++); return q; })(); used.push(L.end); const marks = names.map((n, k) => [n, k ? free() : from, !k]);
        map(marks, rose(306, 264, .72)); stand(from); chips(L.out.map(([m, d]) => `${m} ${d}`), 0, 72);
        const line = `Start at the ${names[0]}. ${L.out.map(([m, d], k) => `${k ? "Then go" : "Go"} ${sq(m)} ${d}.`).join(" ")}`; R.msg(line);
        taps(p => { const ok = same(p, L.end); if (same(p, from)) return R.msg(line); if (ok) return walk(L.pts, () => { dig(p, true); R.win("You followed the compass right to the jar."); }); dig(p, false); R.oops(missed(p, from, L.end)); });
        R.button("Say it again", () => BP.say(line), "quiet"); R.helper(() => walk(L.pts, () => { dig(L.end, true); R.win("Count the squares you move, not the one you start on."); })); R.sol = [L.end];
      }
      function squares() {
        const n = 3 + more, marks = R.mix(Object.keys(M)).slice(0, 3).map(k => [k, free()]), want = Array.from({ length: n }, () => free()), got = [];
        map(marks, rose(306, 264, .72)); const show = () => chips(want.map(name), k => got.includes(k), 42); show(); R.msg("Dig in each of these squares.");
        const go = p => { if (got.some(k => same(want[k], p))) return; const k = want.findIndex((w, j) => same(w, p) && !got.includes(j)); dig(p, k >= 0); if (k < 0) { const c = want.some((w, j) => !got.includes(j) && w[0] === p[1] && w[1] === p[0]); return R.oops(c ? "You mixed them up. Letters go across. Numbers go up." : "Nothing here. Slide a finger up from the letter and across from the number."); } got.push(k); show(); if (got.length === n) R.win("A letter and a number name just one square."); else R.msg("A jar! Now the next square."); };
        taps(go); R.helper(() => { const f = () => { go(want.find((w, j) => !got.includes(j))); if (!R.over) R.later(f, 1200); }; f(); }); R.sol = want;
      }
      function key() {
        const [a, b, c] = R.mix(Object.keys(K)), d = R.pick(DIR), v = D[d], mid = free(p => inn([p[0] + 2 * v[0], p[1] + 2 * v[1]]) && inn([p[0] - v[0], p[1] - v[1]])), dist = more ? 2 : 1, spot = [mid[0] + v[0] * dist, mid[1] + v[1] * dist]; used.push(spot, [mid[0] + v[0], mid[1] + v[1]]);
        // other marks of the same kind stand on the other sides, so the direction and the key both matter
        const marks = [[b, mid], [a, spot]]; DIR.filter(x => x !== d).slice(0, 2 + more).forEach(x => { const p = [mid[0] + D[x][0] * dist, mid[1] + D[x][1] * dist]; if (inn(p) && !has(p)) { used.push(p); marks.push([a, p]); } }); for (let k = 0; k < 2; k++) { const p = free(); if (p) marks.push([c, p]); } if (marks.filter(m => m[0] === a).length < 2) { const p = free(q => (q[0] - mid[0]) * v[0] + (q[1] - mid[1]) * v[1] <= 0); if (p) marks.push([a, p]); }
        const list = R.mix([a, b, c]); map(marks, rose(306, 264, .72) + `<rect x="31" y="246" width="240" height="40" rx="6" fill="#FFFDF8" ${st(2.4)}/>` + list.map((k, j) => `<g transform="translate(${48 + j * 78} 266) scale(.8)">${K[k]}</g><text x="${63 + j * 78}" y="271" font-size="14" font-weight="800" fill="${N}">${k}</text>`).join(""));
        const line = `Find the ${b} with the key. Dig at the ${a} that's ${d} of it.`; R.msg(line);
        const go = p => { if (same(p, spot)) { dig(p, true); return R.win("The key tells you what each mark on a map means."); } const m = marks.find(q => same(q[1], p)); if (same(p, mid)) return R.oops(`That's the ${b}. Now look ${d} of it.`); dig(p, false); R.oops(m ? (m[0] === a ? `That's a ${a}, but it isn't on that side.` : `The key says that mark is a ${m[0]}.`) : "No mark here. Look at the key."); };
        taps(go); R.button("Say it again", () => BP.say(line), "quiet"); R.helper(() => go(spot)); R.sol = [spot];
      }
      function scale() {
        const u = [10, 5, 20][more], names = R.mix(Object.keys(M)).slice(0, 4), from = free(p => p[0] > 0 && p[0] < C - 1), L = (() => { let q; for (let t = 0; !((q = legs(from, 2)) && q.out.some(z => z[0] > 1)) && t < 60; t++); return q; })(); used.push(L.end); const marks = names.map((n, k) => [n, k ? free() : from, !k]);
        map(marks, rose(306, 264, .72) + `<path d="M196 276h${G}m0-6v12M196 270v12" fill="none" ${st(3.4)}/><rect x="196" y="272" width="${G}" height="8" fill="${N}"/><text x="${196 + G / 2}" y="264" text-anchor="middle" font-size="14" font-weight="800" fill="${N}">${u} steps</text>`);
        stand(from); chips(L.out.map(([m, d]) => `${m * u} ${d}`), 0, 72); const line = `Start at the ${names[0]}. Use the scale to turn the steps into squares.`; R.msg(line);
        const go = p => { if (same(p, from)) return; if (same(p, L.end)) return walk(L.pts, () => { dig(p, true); R.win("A scale turns squares on the map into real steps."); }); dig(p, false); R.oops(missed(p, from, L.end).replace("The square you start on doesn't count.", `1 square is ${u} steps.`)); };
        taps(go); R.helper(() => walk(L.pts, () => { dig(L.end, true); R.win("A scale turns squares on the map into real steps."); })); R.sol = [L.end];
      }
      function write() { // the child gives the orders. Water is in the way, so one straight line won't do
        let from, end, wet, best; const n = 6 + more * 3, key = p => p[0] + p[1] * C;
        for (let t = 0; t < 900; t++) {
          from = [R.int(0, 1), R.int(0, H - 1)]; end = [R.int(4, C - 1), R.int(0, H - 1)]; if (R.rnd() < .5) [from, end] = [end, from]; wet = new Set(); while (wet.size < n) { const p = [R.int(1, C - 2), R.int(0, H - 1)]; if (!same(p, from) && !same(p, end)) wet.add(key(p)); }
          // fewest turns first: search over square and direction
          const q = [[from, null, []]], seen = {}; best = null; while (q.length) { const [p, d, w] = q.shift(); if (same(p, end)) { best = w; break; } for (const e of DIR) { if (e === d) continue; let z = p; for (let m = 1; m < C; m++) { z = [z[0] + D[e][0], z[1] + D[e][1]]; if (!inn(z) || wet.has(key(z))) break; if (seen[key(z) + e]) continue; seen[key(z) + e] = 1; q.push([z, e, [...w, [m, e]]]); } } }
          if (best && best.length === (more ? 4 : 3)) break;
        }
        let plan = []; const boat = R.pick(["hut", "cave", "lighthouse", "palm tree"]);
        map([[boat, from, 1]], rose(306, 264, .72)); const pond = p => `<path d="M${cx(p[0]) - 19} ${cy(p[1])}q-1-17 17-18 21-1 21 17t-19 18-19-17z" fill="#8FBFDC" ${st(2.2)}/><path d="M${cx(p[0]) - 9} ${cy(p[1]) - 3}q5-5 9 0t9 0M${cx(p[0]) - 9} ${cy(p[1]) + 6}q5-5 9 0t9 0" fill="none" ${st(2.2, "#DCEBF5")}/>`;
        $("#tr").insertAdjacentHTML("beforebegin", [...wet].map(k => pond([k % C, Math.floor(k / C)])).join("") + `<path d="M${cx(end[0]) - 10} ${cy(end[1]) - 10}l20 20m0-20l-20 20" ${st(6, "#D9776C")}/>`); stand(from);
        R.ctl.innerHTML = `<div class="tg-d">${["west", "north", "south", "east"].map(d => `<button type="button" class="act quiet" data-d="${d}">${d[0].toUpperCase() + d.slice(1)}</button>`).join("")}</div>`;
        const list = () => { chips(plan.length ? plan.map(([m, d]) => `${m}${d[0].toUpperCase()}`) : ["Your steps"], 0, plan.length ? 36 : 100); };
        R.ctl.querySelectorAll("[data-d]").forEach(b => b.addEventListener("click", () => { if (busy || R.over) return; const d = b.dataset.d, z = plan[plan.length - 1]; if (z && z[1] === d) { if (z[0] < 6) z[0]++; } else if (plan.length < 6) plan.push([1, d]); else return R.msg("That's a lot of turns. Take some back."); BP.sfx.tap(); list(); }));
        const go = () => {
          if (busy) return; if (!plan.length) return R.msg("Tap a direction. Tap it again to go farther."); const pts = [from]; let p = from, bad = null; for (const [m, d] of plan) { for (let k = 0; k < m && !bad; k++) { const z = [p[0] + D[d][0], p[1] + D[d][1]]; if (!inn(z)) bad = "That step walks off the map."; else if (wet.has(key(z))) { bad = "Splash! That way goes into the pond. Go around it."; pts.push(z); } else { p = z; pts.push(z); } } if (bad) break; }
          walk(pts, () => { if (!bad && same(p, end)) { dig(p, true); return R.win("You wrote directions that anyone can follow."); } R.oops(bad || "Good walking, but the X is still ahead. Fix your steps."); busy = true; R.later(() => { busy = false; if (R.over) return; $("#tr").innerHTML = ""; stand(from); }, 1500); });
        };
        R.button("Take one back", () => { if (busy) return; const z = plan[plan.length - 1]; if (z && --z[0] < 1) plan.pop(); list(); }, "quiet"); R.button("Walk", go, "butter"); list(); R.msg("Write the way to the X. Stay out of the ponds.");
        R.helper(() => { if (busy) return; plan = best.map(q => q.slice()); list(); R.msg("This way works. Press Walk."); }); R.sol = best;
      }
    }
  });
})();
