/* Push the Pickle Cart (Sprout, ages 4 to 6): bring the cart to a friend. Soft and hard pushes, ice and sand, heavy loads, a pull with a rope, and a bump from the side.
   The cart really rolls: a push gives it speed (push divided by weight) and the ground slows it down evenly. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, G = 190, X0 = 98, SLOW = 95, st = `stroke="${N}" stroke-linejoin="round" stroke-linecap="round"`;
  const FR = ["bear", "duck", "cat", "frog", "panda", "dog", "penguin", "rabbit", "lion", "mouse", "fox", "pig"], HEAVY = ["rock", "log", "fossil", "crystal"], LIGHT = ["", "ball", "apple", "hat", "leaf", "bun", "banana", "star"];
  const wheel = (x, a) => `<g transform="translate(${x} -9) rotate(${a.toFixed(0)})"><circle r="10" fill="#fff" ${st} stroke-width="3.5"/><path d="M-6 0H6M0-6V6" ${st} stroke-width="2.4"/></g>`;
  const COL = ["#F2B8A0", "#A8CFE8", "#CCBFDD", "#F6DE8D"];
  const cart = (x, o, a, face) => `<g transform="translate(${x.toFixed(1)} ${G})">${o.pal ? BP.picAt(o.pal, 14, -44, 44) : o.load ? BP.picAt(o.load, 14, -40, o.big ? 46 : 32) : ""}${BP.pkAt(o.load || o.pal ? -14 : 0, -16, 52, { face })}<path d="M-31-34h62l-6 22h-50z" fill="${o.c}" ${st} stroke-width="4"/><path d="M-28-23h56" ${st} stroke-width="2.4" opacity=".5"/>${wheel(-16, a)}${wheel(16, a)}</g>`;
  /* the places: sky, far hills, near hills, ground, marks on the ground, and a few things standing about. go: how far a push rolls the cart here */
  const cloud = (x, y) => `<path d="M${x} ${y}a11 11 0 0 1 2-21 15 15 0 0 1 28-3 12 12 0 0 1 6 24z" fill="#fff"/>`, sun = `<circle cx="44" cy="38" r="17" fill="#F6DE8D"/>`, dash = c => `<path d="M24 212h22M96 230h30M170 214h24M236 232h26M298 212h20" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`, at = (n, x, y, s) => BP.picAt(n, x, y - s / 2 + 3, s);
  const land = (sky, far, near, floor) => `<rect width="340" height="250" fill="${sky}"/><path d="M0 132q60-46 130-18t120-16 90 12v80H0z" fill="${far}"/><path d="M0 160q90-24 180-8t160-12v60H0z" fill="${near}"/><path d="M0 ${G}h340v60H0z" fill="${floor}"/>`;
  const PLACE = {
    garden: { go: 1, art: land("#DCEBF5", "#C5DDB9", "#A9C79A", "#E5D2B3") + dash("#CDB48E") + sun + cloud(232, 44) },
    farm: { go: 1, art: land("#F6EAD9", "#E9D79B", "#D9C27C", "#D6BC97") + dash("#BC9C72") + cloud(60, 50) + at("house", 296, 146, 62) + `<path d="M20 160v-26M52 160v-26M84 158v-26M10 142h90" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` },
    forest: { go: 1, art: land("#D7E6E0", "#9DBF9A", "#7FA372", "#C9B493") + dash("#AD9570") + at("tree", 70, 164, 92) + at("forest", 282, 160, 96) + sun.replace("44", "176") },
    town: { go: 1, art: land("#DDE3F0", "#C3CEDC", "#B4C3AE", "#B9C4CC") + `<path d="M10 222h36M82 222h36M154 222h36M226 222h36M298 222h36" stroke="#fff" stroke-width="6" stroke-linecap="round"/>` + at("house", 60, 158, 70) + at("house", 150, 150, 58) + at("tree", 250, 158, 70) },
    ice: { go: 1.5, art: land("#D3E3EE", "#EAF3F8", "#fff", "#BFDDED") + `<path d="M20 208l40 8M120 232l60-6M230 208l54 8M290 236l30-4" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` + [[40, 40], [110, 70], [180, 30], [250, 62], [306, 34]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="#fff"/>`).join("") + at("forest", 60, 158, 70) },
    sand: { go: .6, art: `<rect width="340" height="250" fill="#E6F1F8"/><path d="M0 120h340v80H0z" fill="#A8CFE8"/><path d="M0 170q90-16 180-6t160-8v100H0z" fill="#F3E3C2"/><path d="M0 ${G}h340v60H0z" fill="#EAD3A4"/><path d="M14 206q9-8 18 0t18 0 18 0M108 226q9-8 18 0t18 0 18 0M216 208q9-8 18 0t18 0 18 0M280 232q9-8 18 0t18 0" fill="none" stroke="#D3B67F" stroke-width="4" stroke-linecap="round"/>` + sun + at("boat", 262, 126, 46) }
  };
  const ground = p => PLACE[p].art + `<path d="M0 ${G}h340" ${st} stroke-width="4"/>`;
  const spot = x => `<ellipse cx="${x}" cy="${G + 5}" rx="34" ry="9" fill="#F6DE8D" ${st} stroke-width="3.5"/>`;
  const pal = (who, x, y) => BP.picAt(who, x, G - 27 - (y || 0), 58);
  const arrow = (len, turn, w) => `<svg viewBox="-34 -20 68 40" aria-hidden="true"><g transform="rotate(${turn || 0})"><path d="M${-len / 2} 0H${len / 2 - 7}" fill="none" ${st} stroke-width="${w || 9}"/><path d="M${len / 2 - 11}-11L${len / 2} 0l-11 11z" fill="${N}" ${st} stroke-width="4"/></g></svg>`;
  BP.run({
    key: "sppc", title: "Push the Pickle Cart", per: 5, grace: 3,
    how: [["👈", "Pull the spring back and let go, or tap an arrow."], ["🐻", "Stop the cart on the yellow spot by a friend."], ["🪨", "A heavy cart needs a harder push."]],
    css: `.pc-grab { cursor: grab; touch-action: none; } .opts.pc { grid-template-columns: repeat(var(--n), 1fr); } .pc .opt { min-height: 70px; padding: 4px; transition: transform .2s; } .pc .opt svg { height: 54px; } .pc .opt.on { transform: scale(1.1); background: #F6DE8D; }`,
    round(R) {
      const K = 2 + R.level, unit = s => { const b = s.getBoundingClientRect(); return e => [(e.clientX - b.left) * 340 / (b.width || 340), (e.clientY - b.top) * 340 / (b.width || 340)]; };
      const who = FR[(R.n * 5 + R.i * 2) % 12], color = COL[(R.n + R.i) % 4], go = `Push the cart to the ${who}.`, home = R.pick(["garden", "farm", "forest", "town"]);
      const pick = b => { R.ctl.querySelectorAll(".on").forEach(x => x.classList.remove("on")); if (b) { b.classList.add("on"); BP.sfx.pop(); } };
      if (R.i === 3) return pull(); if (R.i === 4) return bump();
      /* rounds 1 to 3: a spring pushes the cart, on firm ground, then on ice or sand, then with something heavy in it */
      const heavy = R.i === 2, place = R.i === 1 ? (R.n % 2 ? "ice" : "sand") : home, step = 174 / K * (heavy ? .6 : PLACE[place].go), far = k => k * step, fits = Array.from({ length: K }, (_, q) => q + 1).filter(q => far(q) < 180 && (far(q) > 40 || K === 3));
      const need = R.pick(fits), hx = X0 + far(need), o = { load: heavy ? R.pick(HEAVY) : R.pick(LIGHT), big: heavy, c: color }, marks = [];
      let x = X0, k = 0, v = 0, busy = false, face = "smile", hop = 0;
      const svg = R.svg(340, 250, `${ground(place)}${spot(hx)}<g id="mk"></g><g id="pal"></g><path d="M8 ${G}v-58" ${st} stroke-width="9"/><g class="pc-grab" id="mv"></g>`), mv = svg.querySelector("#mv"), pg = svg.querySelector("#pal");
      const friend = () => { pg.innerHTML = o.pal ? "" : pal(who, Math.min(308, hx + 56), hop); }; friend();
      const draw = () => { const px = X0 - 38 - k * 32 / K, w = px - 13; mv.innerHTML = `<rect x="0" y="120" width="${X0 + 34}" height="110" fill="transparent"/><path d="M11 ${G - 26}${Array.from({ length: 6 }, (_, q) => `q${(w / 12).toFixed(2)} ${q % 2 ? 26 : -26} ${(w / 6).toFixed(2)} 0`).join("")}" fill="none" ${st} stroke-width="4"/><rect x="${px - 5}" y="${G - 44}" width="12" height="36" rx="6" fill="#D9776C" ${st} stroke-width="3.5"/>${cart(k && !busy ? px + 38 : x, o, (x - X0) * 5.7, face)}`; };
      const WHY = { ice: "The cart rolls far on ice.", sand: "Sand slows the cart down." };
      const push = q => {
        if (busy || R.over) return; busy = true; k = 0; face = "wow"; v = Math.sqrt(2 * SLOW * far(q)); BP.tone(150 + q * 40, .16, { type: "triangle", vol: .1 });
        R.loop(dt => {
          x += v * dt - SLOW * dt * dt / 2; v -= SLOW * dt; if (v > 0) { draw(); return; }
          x = X0 + far(q); face = q === need ? "smile" : "sad"; draw(); pick();
          if (q === need) return hopIn();
          marks.push(q); svg.querySelector("#mk").innerHTML = marks.map(m => X0 + far(m) > 330 ? "" : `<g transform="translate(${X0 + far(m)} 222)"><path d="M0-14V4" ${st} stroke-width="3"/><circle r="7" cy="4" fill="#F2B8A0" ${st} stroke-width="3"/></g>`).join("");
          R.oops(q > need ? "Too hard. It rolled too far." : heavy ? "It stopped too soon. The cart is heavy now, so push harder." : "Too soft. It stopped too soon."); R.later(back, 1500);
          return false;
        });
      };
      /* the friend hops in, and they roll on out of the picture */
      const hopIn = () => {
        R.win(heavy ? "A heavy cart needs a harder push." : WHY[place] || (need === 1 ? "A soft push rolls it a little way." : need === K ? "A hard push rolls it far." : "Not too soft, and not too hard."));
        let t = 0; R.loop(dt => { t += dt; if (t < .5) { hop = Math.sin(t * 6.28) * 26; friend(); return; } if (!o.pal) { o.pal = who; friend(); } x += Math.min(260, (t - .5) * 420) * dt; draw(); if (x > 390) return false; });
        return false;
      };
      const back = () => { const from = x; let t = 0; R.loop(dt => { t = Math.min(1, t + dt * 1.6); x = from + (X0 - from) * t; face = "smile"; draw(); if (t === 1) { busy = false; return false; } }); };
      let was = null; const put = unit(svg);
      mv.addEventListener("pointerdown", e => { if (busy || R.over) return; was = put(e)[0]; try { mv.setPointerCapture(e.pointerId); } catch (z) {} });
      mv.addEventListener("pointermove", e => { if (was === null) return; const q = Math.max(0, Math.min(K, Math.round((was - put(e)[0]) / (40 / K)))); if (q !== k) { k = q; if (k) BP.tone(260 + k * 50, .06, { vol: .06 }); pick(); if (k) R.ctl.querySelectorAll(".opt")[k - 1].classList.add("on"); draw(); } });
      ["pointerup", "pointercancel"].forEach(n => mv.addEventListener(n, () => { if (was === null) return; was = null; if (k) push(k); }));
      draw();
      R.choices(Array.from({ length: K }, (_, q) => ({ v: q + 1, html: arrow(20 + 44 * (q + 1) / K, 0, 5 + 7 * (q + 1) / K), label: `Push ${q + 1}` })), (q, b) => { if (busy) return; pick(b); push(q); }, "pc"); R.ctl.firstChild.style.setProperty("--n", K);
      R.msg((heavy ? "Now the cart is heavy. " : place === "ice" ? "Ice is slippery. " : place === "sand" ? "Sand is soft. " : "") + go);
      R.helper(() => { k = need; draw(); R.msg("Watch this push."); R.later(() => push(need), 900); }); R.sol = need;

      /* round 4: pull with a rope */
      function pull() {
        const side = R.pick([-1, 1]), n = R.level > 1 ? 3 : R.int(2, 3), hx = 170 + side * 72, x0 = hx - side * n * 46; let x = x0, to = x0, grab = 0, quiet = 0, bad = 0, a = 0, off = false;
        const o = { load: R.pick(LIGHT.concat(HEAVY.slice(0, 2))), c: color }, place = R.pick(["garden", "farm", "forest", "town", "ice", "sand"]);
        const svg = R.svg(340, 250, `${ground(place)}${spot(hx)}<g id="pal">${pal(who, hx + side * 64)}</g><g id="mv"></g>${[-1, 1].map(d => `<g class="pc-grab" data-d="${d}" tabindex="0" role="button" aria-label="Pull the rope to the ${d < 0 ? "left" : "right"}"><path fill="none" ${st} stroke-width="5"/><circle r="32" fill="transparent"/><circle r="15" fill="none" ${st} stroke-width="13"/><circle r="15" fill="none" stroke="#F6DE8D" stroke-width="6"/></g>`).join("")}`), mv = svg.querySelector("#mv"), rings = [...svg.querySelectorAll("[data-d]")], put = unit(svg);
        const draw = () => { mv.innerHTML = cart(x, o, a, "smile"); rings.forEach(r => { const d = +r.dataset.d, rx = grab === d ? to + d * 70 : x + d * 66; r.querySelector("path").setAttribute("d", `M${x + d * 29} ${G - 24}Q${(x + d * 29 + rx) / 2} ${G - 24 + (grab === d ? 0 : 12)} ${rx - d * 15} ${G - 26}`); r.querySelectorAll("circle").forEach(c => { c.setAttribute("cx", rx); c.setAttribute("cy", G - 26); }); }); };
        const go = (d, tx) => { to = Math.max(66, Math.min(274, tx)); quiet = 0; if (d !== side && Math.abs(to - hx) > Math.abs(x - hx) + 8 && (hx - x) * side > 8) bad = 1; else if ((to - hx) * side > 12) bad = 2; };
        rings.forEach(r => {
          const d = +r.dataset.d; let was = null, moved = false;
          r.addEventListener("pointerdown", e => { if (R.over) return; was = put(e)[0]; moved = false; try { r.setPointerCapture(e.pointerId); } catch (z) {} });
          r.addEventListener("pointermove", e => { if (was === null) return; const px = put(e)[0]; if (!moved && Math.abs(px - was) < 6) return; if (!moved) { moved = true; grab = d; BP.sfx.tap(); } if ((px - was) * d > 0) go(d, d > 0 ? Math.max(to, px - 66) : Math.min(to, px + 66)); });
          ["pointerup", "pointercancel"].forEach(n => r.addEventListener(n, () => { was = null; grab = 0; quiet = 0; }));
          const tug = () => { if (R.over || moved) { moved = false; return; } go(d, x + d * 46); BP.sfx.tap(); };
          r.addEventListener("click", tug); r.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tug(); } });
        });
        R.loop(dt => {
          if (off) { x += side * 200 * dt; a += side * 200 * dt * 5.7; draw(); return x < 400 && x > -60 ? undefined : false; }
          const s = Math.max(-120 * dt, Math.min(120 * dt, (to - x) * Math.min(1, dt * 7))); x += s; a += s * 5.7; draw();
          if (grab || Math.abs(to - x) > 1) { quiet = 0; return; } quiet += dt; if (quiet < .25) return;
          if (Math.abs(x - hx) < 15) { off = true; o.pal = who; svg.querySelector("#pal").innerHTML = ""; rings.forEach(r => { r.style.display = "none"; }); R.win("A pull brings the cart toward you."); return; }
          if (bad) { R.oops(bad === 1 ? "That rope pulls it the wrong way. Try the other rope." : "It went too far. Pull it back."); bad = 0; }
        });
        draw(); R.msg("Pull a rope to bring the cart to a friend.");
        const step = () => { if (R.over) return; const d = Math.sign(hx - x); go(d, Math.abs(hx - x) < 46 ? hx : x + d * 46); }; R.helper(() => { R.msg("Watch this rope pull."); for (let q = 0; q < 6; q++) R.later(step, 300 + q * 900); }); R.sol = () => [n, side];
      }
      /* round 5: seen from above, a push from the side turns the cart. A friend waits at the end of each road */
      function bump() {
        const two = R.level > 1, want = [R.pick([-1, 1]), two ? R.pick([1, 2]) : 1], drift = q => (two ? [0, 34, 92][q] : 68), Y = 128, flip = R.pick([0, 1]), M = q => (flip ? 340 - q : q), others = R.mix(FR.filter(f => f !== who)), look = R.pick([["#B5D0A7", "#F1E3CC", "#8DB87A"], ["#EAD3A4", "#FBF1DA", "#A9C79A"], ["#E3EEF4", "#BFDDED", "#A9C79A"], ["#D9C27C", "#F6EAD0", "#C9A98A"]]);
        const pad = d => `<g transform="translate(142 ${Y + d * 74})"><path d="M0 ${d * 42}q-14 ${-d * 7} 0 ${-d * 14}q14 ${-d * 7} 0 ${-d * 14}" fill="none" ${st} stroke-width="4"/><rect id="p${d}" x="-24" y="-7" width="48" height="14" rx="7" fill="#D9776C" ${st} stroke-width="3.5"/></g>`;
        const all = two ? [34, 92] : [68], road = y => `<path d="M150 ${Y}L300 ${y}" stroke="${look[1]}" stroke-width="${two ? 28 : 42}" stroke-linecap="round" fill="none"/>`, r = two ? 25 : 37;
        const ends = all.flatMap((d, q) => [-1, 1].map(s => { const me = s === want[0] && (two ? q + 1 : 1) === want[1], y = Y + s * d; return `<circle cx="${two && q === 0 ? 268 : 298}" cy="${y}" r="${r}" fill="${me ? "#F6DE8D" : "#FFFDF8"}" ${st} stroke-width="3.5"/>` + `<g transform="translate(${two && q === 0 ? 268 : 298} ${y}) scale(${flip ? -1 : 1} 1)">${BP.picAt(me ? who : others.pop(), 0, 0, two ? 38 : 54)}</g>`; })).join("");
        const svg = R.svg(340, 256, `<rect width="340" height="256" fill="${look[0]}"/><g transform="${flip ? "translate(340 0) scale(-1 1)" : ""}">${all.flatMap(d => [Y - d, Y + d]).map(road).join("")}<path d="M-20 ${Y}H156" stroke="${look[1]}" stroke-width="44" stroke-linecap="round"/>${[[40, 38], [84, 70], [36, 210], [92, 196], [212, 16], [210, 242]].map(q => `<g transform="translate(${q})"><circle r="13" fill="${look[2]}"/><circle r="4.500" cx="-3" cy="-3" fill="#FBF7EE"/></g>`).join("")}${ends}${pad(-1)}${pad(1)}<g id="mv"></g></g>`), mv = svg.querySelector("#mv");
        const top = (x, y, r) => { mv.innerHTML = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})"><path d="M-14-19h9M5-19h9M-14 19h9M5 19h9" ${st} stroke-width="7"/><rect x="-22" y="-16" width="44" height="32" rx="7" fill="${color}" ${st} stroke-width="3.5"/><circle r="12" fill="#A9C79A" ${st} stroke-width="3"/><circle cx="5" cy="-4" r="2" fill="${N}"/><circle cx="5" cy="4" r="2" fill="${N}"/></g>`; };
        let busy = false; top(28, Y, 0);
        const roll = ([d, q]) => {
          if (busy || R.over) return; busy = true; let x = 28, y = Y, hit = false, spring = 0; const p = svg.querySelector(`#p${-d}`), vx = 92, vy = d * drift(q) / 154 * vx, turn = Math.atan2(vy, vx) * 57.3, end = two ? (q === 1 ? 236 : 262) : 252;
          R.loop(dt => {
            x += vx * dt; if (x >= 142) { if (!hit) { hit = true; BP.tone(q === 2 ? 210 : 170, .16, { type: "triangle", vol: .1 }); } y += vy * dt; }
            spring = hit ? Math.max(0, spring - dt * 3) : x > 128 ? 1 : 0; p.setAttribute("transform", `translate(0 ${(d * spring * 50).toFixed(1)})`); top(x, y, hit ? turn : 0);
            if (x < end) return; pick();
            if (d === want[0] && q === want[1]) R.win("A push from the side makes it turn.");
            else { R.oops(d !== want[0] ? (d > 0 ? "A push from above sent it down. Try the other side." : "A push from below sent it up. Try the other side.") : q > want[1] ? "Right way, but too hard. Try a soft push." : "Right way, but too soft. Try a hard push."); R.later(() => { busy = false; top(28, Y, 0); p.removeAttribute("transform"); }, 1700); }
            return false;
          });
        };
        const list = two ? [[-1, 1], [-1, 2], [1, 1], [1, 2]] : [[-1, 1], [1, 1]];
        R.choices(list.map(v => ({ v, html: arrow(two && v[1] === 1 ? 20 : 38, v[0] * 90, two && v[1] === 1 ? 6 : 10), label: `Push ${v[0] < 0 ? "up" : "down"}${two ? (v[1] === 1 ? " softly" : " hard") : ""}` })), (v, b) => { if (busy) return; pick(b); roll(v); }, "pc"); R.ctl.firstChild.style.setProperty("--n", list.length);
        R.msg(`${go} Which way should it turn?`); R.helper(() => { R.msg("Watch this push."); R.later(() => { busy = false; roll(want); }, 900); }); R.sol = list.findIndex(v => v.join() === want.join());
      }
    }
  });
})();
