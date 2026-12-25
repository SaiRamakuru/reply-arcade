/* States of Brine (Gherkin, ages 7 to 9): heat and cool a jar, watch the particles lock, slide and fly, and find where they change. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, W = 340, H = 256, F = c => Math.round(c * 9 / 5 + 32), deg = c => String(c).replace("-", "−");
  // name: color, melts at, boils at (Celsius, rounded)
  const S = { water: ["#A8CFE8", 0, 100], mercury: ["#B9C4CC", -39, 357], gallium: ["#CCBFDD", 30, 2229], bromine: ["#D9776C", -7, 59] };
  const is = (s, t) => (t < S[s][1] ? "solid" : t < S[s][2] ? "liquid" : "gas");
  const LOOK = { solid: "The particles lock in place.", liquid: "The particles slide past each other.", gas: "The particles fly apart." };
  // round 4: what to find, slider from and to, the line to keep
  const FIND = [["mercury", 1, -75, -10, "Mercury is a metal that melts at 38 below zero Fahrenheit."], ["gallium", 1, 0, 70, "Gallium is a metal that melts on a hot day, at 86 degrees Fahrenheit."], ["bromine", 2, 25, 85, "Bromine boils at 138 degrees Fahrenheit, much sooner than water."], ["bromine", 1, -40, 25, "Bromine melts at 19 degrees Fahrenheit, a little colder than ice."]];
  const BOTH = [[["water", "solid"], ["mercury", "liquid"]], [["water", "liquid"], ["gallium", "solid"]], [["water", "gas"], ["mercury", "liquid"]], [["water", "liquid"], ["bromine", "gas"]], [["water", "liquid"], ["gallium", "liquid"]], [["water", "solid"], ["bromine", "liquid"]], [["mercury", "liquid"], ["bromine", "solid"]]];
  /* one jar of round particles. Below the melting point each has its own place and only shakes. In between they pull on each other and sink in a slippery heap. Above the boiling point nothing holds them. */
  function jar(R, sub, x0, x1, n, per) {
    const yb = 206, d = 20, r = 8.6, rows = Math.ceil(n / per), shut = yb - rows * d - 12, open = n < 20 ? 60 : 46, gx = (x0 + x1) / 2 - (per - 1) * d / 2, site = Array.from({ length: n }, (_, k) => [gx + (k % per) * d, yb - r - 1 - Math.floor(k / per) * 18.6]); let lid = shut;
    const ps = site.map(([x, y], k) => ({ x, y, vx: 0, vy: 0, m: "", s: k, late: 0, hue: R.rnd() }));
    const g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.4, [col, mp, bp] = S[sub]; // only the shaking uses Math.random, never the puzzle
    function want(k, t) { const f = (k * 7 % n) / n; return t < mp - .5 ? "solid" : t <= mp + .5 && mp > -99 ? (f < .5 ? "solid" : "liquid") : t < bp - .5 ? "liquid" : t <= bp + .5 ? (f < .5 ? "liquid" : "gas") : "gas"; }
    const seat = p => { const used = new Set(ps.filter(q => q !== p && q.m === "solid").map(q => q.s)); let best = 0, bd = 1e9; site.forEach((s, k) => { const q = (s[0] - p.x) ** 2 + (s[1] - p.y) ** 2 * 2 + Math.floor(k / per) * 500; if (!used.has(k) && q < bd) { bd = q; best = k; } }); p.s = best; };
    function step(dt, t) {
      let gas = 0;
      ps.forEach((p, k) => { const w = want(k, t); if (p.m !== w) { if (!p.m) p.m = w; else if ((p.late += dt) > .15 + p.hue * .9) { p.late = 0; p.m = w === "solid" && p.m === "gas" ? "liquid" : w; if (p.m === "solid") seat(p); if (p.m === "gas") { p.vx = g() * 90; p.vy = -60 - Math.random() * 40; } } } else p.late = 0; if (p.m === "gas") gas++; });
      lid += ((shut + (open - shut) * gas / n) - lid) * Math.min(1, dt * 2.2);
      for (let q = 0; q < 3; q++) {
        const h = dt / 3;
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
          const p = ps[a], o = ps[b], dx = o.x - p.x, dy = o.y - p.y, L = Math.hypot(dx, dy) || .1; if (L > 30) continue; const free = p.m === "gas" || o.m === "gas"; let f = 0;
          if (L < 18) f = -(18 - L) * 190; else if (!free) f = (L < 24 ? L - 18 : 30 - L) * 7; if (!f) continue; const ux = dx / L * f * h, uy = dy / L * f * h; p.vx += ux; p.vy += uy; o.vx -= ux; o.vy -= uy;
        }
        for (const p of ps) {
          if (p.m === "solid") { const s = site[p.s], hot = 5 + 9 * Math.max(0, Math.min(1, (t - mp + 60) / 60)); p.vx += (s[0] - p.x) * 130 * h - p.vx * 9 * h + g() * hot; p.vy += (s[1] - p.y) * 130 * h - p.vy * 9 * h + g() * hot; }
          else if (p.m === "liquid") { const hot = 6 + 7 * Math.max(0, Math.min(1, (t - mp) / Math.min(100, bp - mp))); p.vy += 170 * h; p.vx += g() * hot - p.vx * 1.6 * h; p.vy += g() * hot - p.vy * 1.6 * h; }
          else { const v = Math.hypot(p.vx, p.vy) || 1, to = 84 + Math.min(50, (t - bp) * .8), z = 1 + (to / v - 1) * h * 3; p.vx = p.vx * z + g() * 2; p.vy = p.vy * z + g() * 2; }
          p.x += p.vx * h; p.y += p.vy * h; const top = lid + 8 + r;
          if (p.x < x0 + r + 3) { p.x = x0 + r + 3; p.vx = Math.abs(p.vx) * .8; } if (p.x > x1 - r - 3) { p.x = x1 - r - 3; p.vx = -Math.abs(p.vx) * .8; } if (p.y > yb - r) { p.y = yb - r; p.vy = -Math.abs(p.vy) * (p.m === "gas" ? .95 : .2); } if (p.y < top) { p.y = top; p.vy = Math.abs(p.vy) * .8; }
        }
      }
    }
    const back = `<path d="M${x0} 40V${yb - 6}q0 9 9 9H${x1 - 9}q9 0 9-9V40" fill="#F4FAFD" stroke="none"/>`, dots = ps.map(() => `<circle r="${r}" fill="${col}" stroke="${N}" stroke-width="2.500"/>`).join("");
    const front = `<g class="lid"><rect x="${x0 + 2}" y="-6" width="${x1 - x0 - 4}" height="13" rx="4" fill="#C9A98A" stroke="${N}" stroke-width="3"/><path d="M${(x0 + x1) / 2} -6v-10M${(x0 + x1) / 2 - 11} -17h22" stroke="${N}" stroke-width="4" stroke-linecap="round"/></g><path d="M${x0} 34V${yb - 6}q0 9 9 9H${x1 - 9}q9 0 9-9V34" fill="none" stroke="${N}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x0 + 9} 150V74" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
    return { sub, html: `<g class="jr">${back}<g class="ps">${dots}</g>${front}<rect x="${(x0 + x1) / 2 - 37}" y="212" width="74" height="21" rx="6" fill="#FFFDF8" stroke="${N}" stroke-width="2.500"/><text x="${(x0 + x1) / 2}" y="227" text-anchor="middle" font-size="13" font-weight="700" fill="${N}">${sub}</text></g>`,
      wire(el) { const c = [...el.querySelectorAll(".ps circle")], l = el.querySelector(".lid"); return (dt, t) => { step(dt, t); ps.forEach((p, k) => { c[k].setAttribute("cx", p.x.toFixed(1)); c[k].setAttribute("cy", p.y.toFixed(1)); }); l.setAttribute("transform", `translate(0 ${lid.toFixed(1)})`); }; } };
  }
  BP.run({
    key: "vsb", title: "States of Brine", per: 5, grace: 2,
    how: [["🌡️", "Slide to heat the jar up or cool it down."], ["🔵", "Watch the particles. Do they lock, slide or fly?"], ["✅", "Stop at the right spot and tap the button."]],
    css: `.sld b.tmp { min-width: 104px; font-size: 15px; line-height: 1.15; } .sld b.tmp i { font-style: normal; font-weight: 400; }`,
    round(R) {
      const two = R.i === 4, find = R.i === 1 ? ["water", 1, -40, 25, "Ice melts at 32 degrees Fahrenheit. That is zero Celsius."] : R.i === 2 ? ["water", 2, 70, 135, "At sea level, water boils at 212 degrees Fahrenheit. That is 100 Celsius."] : R.i === 3 ? FIND[(R.n - 1) % FIND.length] : null, duo = two ? BOTH[(R.n - 1 + (R.level > 1 ? 5 : 0)) % BOTH.length] : null;
      const lo = find ? find[2] : two ? -60 : -40, hi = find ? find[3] : 130, goals = R.i ? [] : R.mix(R.level > 1 ? ["solid", "gas", "liquid", "solid"] : ["solid", "gas", "liquid"]).filter((g, k, l) => g !== l[k - 1]); if (goals[0] === "liquid") goals.reverse(); if (goals[0] === "liquid") goals.unshift("gas");
      let t = find ? (find[1] === 1 ? lo + 6 : lo + 5) : two ? 20 : 20, step = 0;
      const jars = two ? duo.map((q, k) => jar(R, q[0], 12 + k * 132, 130 + k * 132, 15, 5)) : [jar(R, find ? find[0] : "water", 26, 206, 28, 7)], tx = two ? 303 : 276, Y = c => 196 - (c - lo) / (hi - lo) * 148, gap = hi - lo > 100 ? 50 : 20, tick = []; for (let c = Math.ceil(lo / gap) * gap; c <= hi; c += gap) tick.push(c);
      const flake = x => [0, 60, 120].map(a => `<path d="M${x - 8} 230h16" transform="rotate(${a} ${x} 230)" stroke="${N}" stroke-width="2.200" stroke-linecap="round"/>`).join(""), flame = x => `<path d="M${x} 242q-10-1-10-11 1-6 6-9 0 4 3 5 2-6-2-13 13 6 13 18-1 9-10 10z" fill="#F2B8A0" stroke="${N}" stroke-width="2.200" stroke-linejoin="round"/>`;
      const px = two ? [21, 121, 153, 253] : [38, 62, 170, 194];
      const svg = R.svg(W, H, `<rect width="${W}" height="${H}" fill="#F3E7D3"/><path d="M0 20h${W}M0 60h${W}M0 100h${W}M0 140h${W}M0 180h${W}M40 20v40M120 20v40M200 20v40M280 20v40M80 60v40M160 60v40M240 60v40M320 60v40M40 100v40M120 100v40M200 100v40M280 100v40M80 140v40M160 140v40M240 140v40M320 140v40" stroke="#E9D9BE" stroke-width="2.500"/><path d="M0 206h${W}v50H0z" fill="#D8BE97"/><path d="M0 206h${W}" stroke="#BFA073" stroke-width="3"/>` +
        `<rect id="pad" x="${two ? 4 : 16}" y="209" width="${two ? 266 : 200}" height="42" rx="10" stroke="${N}" stroke-width="3.500"/><g id="ic"></g>` + jars.map(j => j.html).join("") +
        `<g><rect x="${tx - 34}" y="12" width="68" height="${218}" rx="12" fill="#FFFDF8" stroke="${N}" stroke-width="3"/><text x="${tx - 20}" y="31" text-anchor="middle" font-size="12.500" font-weight="800" fill="${N}">°F</text><text x="${tx + 20}" y="31" text-anchor="middle" font-size="12.500" font-weight="800" fill="${N}">°C</text><rect x="${tx - 5}" y="38" width="10" height="168" rx="5" fill="#fff" stroke="${N}" stroke-width="2.500"/><circle cx="${tx}" cy="211" r="11" fill="#D9776C" stroke="${N}" stroke-width="2.500"/><rect id="hg" x="${tx - 2.6}" width="5.200" fill="#D9776C"/>${tick.map(c => `<path d="M${tx - 10} ${Y(c)}h4M${tx + 6} ${Y(c)}h4" stroke="${N}" stroke-width="2"/><text x="${tx - 12}" y="${Y(c) + 4}" text-anchor="end" font-size="10.500" font-weight="700" fill="${N}">${deg(F(c))}</text><text x="${tx + 12}" y="${Y(c) + 4}" font-size="10.500" font-weight="700" fill="${N}">${deg(c)}</text>`).join("")}</g>` +
        (two ? duo.map((q, k) => `<g transform="translate(${71 + k * 132} 17)"><rect x="-56" y="-13" width="112" height="25" rx="12.500" fill="#F6DE8D" stroke="${N}" stroke-width="2.500"/><text y="4.500" text-anchor="middle" font-size="13" font-weight="800" fill="${N}">make it ${q[1]}</text></g>`).join("") : ""), `role="img" aria-label="${jars.map(j => "a jar of " + j.sub).join(" and ")} and a thermometer"`);
      const run = [...svg.querySelectorAll(".jr")].map((el, k) => jars[k].wire(el)), pad = svg.querySelector("#pad"), ic = svg.querySelector("#ic"), hg = svg.querySelector("#hg");
      const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span style="min-width:0">Heat</span><input type="range" min="${lo}" max="${hi}" step="1" value="${t}" aria-label="temperature"><b class="tmp"></b>`; R.ctl.appendChild(l); const inp = l.querySelector("input"), out = l.querySelector("b");
      const show = () => { out.innerHTML = `${deg(F(t))} °F<br><i>${deg(t)} °C</i>`; inp.setAttribute("aria-valuetext", `${F(t)} degrees Fahrenheit, ${t} Celsius`); hg.setAttribute("y", Y(t).toFixed(1)); hg.setAttribute("height", (204 - Y(t)).toFixed(1)); pad.setAttribute("fill", t < 5 ? "#CFE3EF" : t < 45 ? "#E9E3D4" : "#F6CDB9"); ic.innerHTML = px.map(x => (t < 5 ? flake(x) : t < 45 ? "" : flame(x))).join(""); };
      inp.addEventListener("input", () => { if (R.over) return; t = +inp.value; show(); }); const put = v => { t = v; inp.value = v; show(); }; show(); R.loop(dt => { run.forEach(f => f(dt, t)); });
      const say = () => R.msg(`${step ? "Now make" : "Make"} the water a ${goals[step]}. ${LOOK[goals[step]]}`), way = up => (up ? "Go warmer." : "Go colder."), rank = { solid: 0, liquid: 1, gas: 2 };
      if (find) {
        const [sub, k] = find, at = S[sub][k], tol = R.level > 1 ? 1 : 3;
        R.button(k === 1 ? "It melts here" : "It boils here", () => { if (Math.abs(t - at) <= tol) { put(at); return R.win(find[4]); } R.oops(k === 1 ? (t < at ? "Still locked in place. Go warmer." : "Already sliding around. Go colder.") : t < at ? "Still sliding around. Go warmer." : "Already flying apart. Go colder."); }, "butter");
        R.msg(k === 1 ? `${R.i === 1 ? "Warm the ice slowly." : `This is solid ${sub}. Warm it slowly.`} Stop where the particles start to slide.` : `${R.i === 2 ? "Heat the water slowly." : `This is liquid ${sub}. Heat it slowly.`} Stop where the particles start to fly.`);
        R.helper(() => { put(at); R.msg("Look, it changes right here. Tap the button."); }); R.sol = () => [at]; return;
      }
      R.button("Check", () => {
        if (two) { const bad = duo.find(([s, g]) => is(s, t) !== g); return bad ? R.oops(`The ${bad[0]} is a ${is(bad[0], t)} now. ${way(rank[bad[1]] > rank[is(bad[0], t)])}`) : R.win("Everything has its own melting point and boiling point."); }
        const st = is("water", t), g = goals[step]; if (st !== g) return R.oops(`This is still a ${st}. ${way(rank[g] > rank[st])}`);
        step++; if (step === goals.length) return R.win("Solid, liquid, gas. The same water every time."); BP.sfx.pop(); say();
      }, "butter");
      const good = () => { if (!two) return { solid: -15, liquid: 40, gas: 118 }[goals[step]]; for (let c = lo; c <= hi; c++) if (duo.every(([s, g]) => is(s, c) === g && is(s, c + 2) === g)) return c + 1; };
      if (two) R.msg("Two jars, one heater. Find a spot that works for both."); else say();
      R.helper(() => { put(good()); R.msg("Try this spot. Tap Check."); }); R.sol = () => (two ? [good()] : goals.map(g => ({ solid: -15, liquid: 40, gas: 118 })[g]));
    }
  });
})();
