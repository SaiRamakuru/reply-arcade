/* Decimal Drop (Dill, ages 10 to 12): steer the parachute, then drop onto a decimal on the rope. Hundredths zoom the rope in. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, X0 = 38, LEN = 264, LY = 206, W = `stroke="${N}" stroke-linejoin="round" stroke-linecap="round"`;
  const HUND = [0.12, 0.17, 0.23, 0.28, 0.34, 0.37, 0.41, 0.46, 0.53, 0.59, 0.62, 0.68, 0.74, 0.79, 0.83, 0.86, 0.92, 0.97], D = v => String(+v.toFixed(2));
  // deals the whole list out before a puzzle comes back, and never the same one twice in a row
  const used = {}, deal = (R, l, key) => { const g = (a, b) => (b ? g(b, a % b) : a), n = l.length, u = used[key || R.i] = used[key || R.i] || []; let s = Math.max(1, Math.round(n * .382)), k; while (g(s, n) > 1) s++; if (u.length >= n) u.splice(0, u.length - 1); for (k = (R.n * s + R.i * 7) % n; u.includes(k) && u.length < n; k = (k + s) % n); u.push(k); return l[k]; };
  const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
  // numbers with a recording of their own. The others are read off the sign
  const said = v => (v < 1 ? v * 10 % 1 < 1e-6 || Math.round(v * 100) % 10 === 5 || HUND.includes(v) : v < 3 && Math.round(v * 10) % 5 > 0), r2 = v => Math.round(v * 100) / 100;
  // the sign by the parachute: a decimal, a fraction, or a strip cut into tenths
  const sign = (v, way, right) => { const t = Math.round(v * 10); if (way === 2) return `<g transform="translate(${right ? 78 : -78} 0)"><rect x="-55" y="-18" width="110" height="36" rx="9" fill="#fff" stroke-width="3" ${W}/>${Array.from({ length: 10 }, (_, k) => `<rect x="${-48 + k * 9.6}" y="-10" width="9.600" height="20" fill="${k < t ? "#A9C79A" : "#FBF7EE"}" stroke="${N}" stroke-width="1.800"/>`).join("")}</g>`;
    if (way === 1) { const w = Math.floor(t / 10), x = w ? 13 : 0; return `<g transform="translate(${right ? 56 : -56} 0)"><rect x="-31" y="-25" width="62" height="50" rx="9" fill="#fff" stroke-width="3" ${W}/>${w ? `<text x="-14" y="8" text-anchor="middle" font-size="22" font-weight="800" fill="${N}">${w}</text>` : ""}<text x="${x}" y="-5" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">${t % 10}</text><path d="M${x - 12} 1h24" stroke="${N}" stroke-width="3" stroke-linecap="round"/><text x="${x}" y="19" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">10</text></g>`; }
    return `<g transform="translate(${right ? 50 : -50} 0)"><rect x="-28" y="-15" width="56" height="30" rx="9" fill="#fff" stroke-width="3" ${W}/><text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="${N}">${D(v)}</text></g>`; };
  BP.run({
    key: "mdd", title: "Decimal Drop", per: 4, grace: 2,
    how: [["🪂", "Drag the pickle, or use the slider, to steer."], ["📍", "Each step on the rope is one tenth. When it zooms in, one hundredth."], ["👇", "Tap Drop when you are over the right spot."]],
    css: `#sky { cursor: grab; touch-action: none; }`,
    round(R) {
      const L = R.level; let a = 0, b = 1, div = 10, jobs, on = false, k = 0, pos, y = 0, busy = false, flags = [], zoomed = false;
      let way = 0; const tenth = seq(1, 9);
      if (R.i === 0) { const [v, q] = deal(R, seq(0, 2).flatMap(q => tenth.map(v => [v / 10, q]))); jobs = [v]; way = q; }
      if (R.i === 1) { const wide = L > 1 ? 3 : 2, [from, v, q] = deal(R, [0, 1, 2, 3, 5, 8].flatMap(p => seq(p ? 0 : 1, wide - 1).flatMap(w => tenth.flatMap(t => [0, 1].map(q => [p, r2(p + w + t / 10), q]))))); a = from; b = a + wide; div = wide * 10; jobs = [v]; way = L > 1 || R.n % 3 === 0 ? q : 0; }
      if (R.i === 2) jobs = [deal(R, seq(L > 1 ? 1 : 11, 99).filter(v => v % 10)) / 100];
      if (R.i === 3) jobs = R.mix(deal(R, tenth.flatMap(t => [-25, -15, -5, 5, 15, 25].map(q => [t / 10, (t * 10 + q) / 100])).filter(q => q[1] > 0 && q[1] < 1 && (L < 2 || Math.abs(q[0] - q[1]) < .2))));
      const zoom = R.i === 2, sparse = R.i === 0 && L > 2, px = v => X0 + (v - a) / (b - a) * LEN, step = () => (b - a) / div, COL = ["#A9C79A", "#F6DE8D"]; pos = a + (b - a) * (R.i === 3 ? .5 : .1);
      const svg = R.svg(340, 282, `<rect width="340" height="282" fill="#DCEBF5"/><circle cx="292" cy="36" r="18" fill="#F6DE8D"/><g fill="#fff"><path d="M16 44q2-13 16-11 8-12 21-3 14-2 14 14z"/><path d="M204 66q2-10 13-9 7-9 17-2 12-1 11 11z"/></g><path d="M0 178q50-26 104-10t96-4 140 6v112H0z" fill="#C9DDBD"/><path d="M0 200q28-8 57 0t57 0 56 0 57 0 56 0 57 0v82H0z" fill="#A8CFE8"/><path d="M0 254q28-6 57 0t57 0 56 0 57 0 56 0 57 0v28H0z" fill="#8FBFDC"/><rect x="-5" y="184" width="17" height="80" rx="4" fill="#C9A98A" stroke-width="3" ${W}/><rect x="328" y="184" width="17" height="80" rx="4" fill="#C9A98A" stroke-width="3" ${W}/><rect id="sky" width="340" height="196" fill="transparent"/><g id="ln"></g><g id="fl"></g><g id="pk" pointer-events="none"></g>`);
      const ln = svg.querySelector("#ln"), fl = svg.querySelector("#fl"), pk = svg.querySelector("#pk");
      const rope = () => {
        const s = step(), whole = b - a > 1; let h = `<path d="M12 ${LY}H328" stroke="${N}" stroke-width="7"/><path d="M12 ${LY}H328" stroke="#F3E3C2" stroke-width="3"/>`;
        for (let q = 0; q <= div; q++) { if (sparse && q % 2) continue; const v = a + q * s, x = px(v), end = q === 0 || q === div || (whole && q % 10 === 0), mid = !end && (whole ? q % 5 === 0 : q === 5 && !sparse); h += end ? `<circle cx="${x}" cy="${LY}" r="9" fill="#D9776C" stroke-width="3" ${W}/><text x="${x}" y="${LY + 37}" text-anchor="middle" font-size="19" font-weight="800" fill="${N}">${D(v)}</text>` : `<path d="M${x} ${LY - (mid ? 12 : 9)}v${mid ? 24 : 18}" stroke="${N}" stroke-width="${mid ? 4 : 2.6}" stroke-linecap="round"/>`; }
        ln.innerHTML = h; fl.innerHTML = flags.filter(f => f[0] >= a - 1e-9 && f[0] <= b + 1e-9).map(([v, c, t], _, l) => { const x = px(v), w = 14 + t.length * 10, lean = l.length > 1 ? (l.some(f => f[0] > v + 1e-9) ? -1 : 1) * 27 : 0, tx = Math.max(w / 2 + 4, Math.min(336 - w / 2, x + lean)); return `<path d="M${x} ${LY + 6}L${tx} ${LY + 42}" stroke="${N}" stroke-width="2.500"/><rect x="${tx - w / 2}" y="${LY + 40}" width="${w}" height="26" rx="8" fill="${c}" stroke-width="2.500" ${W}/><text x="${tx}" y="${LY + 59}" text-anchor="middle" font-size="17" font-weight="800" fill="${N}">${t}</text>`; }).join("");
      };
      const fly = () => { const x = px(pos), c = COL[k % 2], t = 76 + y; pk.innerHTML = (y || busy ? "" : `<path d="M${x} ${t + 56}V${LY - 14}" stroke="${N}" stroke-width="2.500" stroke-dasharray="3 7" stroke-linecap="round"/>`) + `<g transform="translate(${x} ${t}) scale(${on ? 1.08 : 1})"><path d="M-34-28L-8 14M34-28L8 14M0-30V8" stroke="${N}" stroke-width="2.200"/><path d="M-37-26q3-38 37-38t37 38q-9-8-18.500 0-9-8-18.500 0-9-8-18.500 0-9.500-8-18.500 0z" fill="${k % 2 ? "#CCBFDD" : "#F2B8A0"}" stroke-width="3.200" ${W}/>${BP.pkAt(0, 54, 50, { c, face: busy ? "wow" : "smile" })}</g><g transform="translate(${x} ${t + 18})">${sign(jobs[Math.min(k, jobs.length - 1)], way, x < (way === 2 ? 170 : 250))}</g>`; };
      const inp = () => R.ctl.querySelector("input"), steer = v => { if (busy || R.over) return; pos = Math.max(a, Math.min(b, v)); fly(); }, sync = () => { const e = inp(); if (e) { e.max = div * 10; e.value = Math.round((pos - a) / (b - a) * div * 10); } };
      const mv = e => { if (!on) return; const q = svg.getBoundingClientRect(); steer(a + ((e.clientX - q.left) * 340 / q.width - X0) / LEN * (b - a)); sync(); }, sky = svg.querySelector("#sky");
      sky.addEventListener("pointerdown", e => { if (busy || R.over) return; on = true; BP.sfx.tap(); try { sky.setPointerCapture(e.pointerId); } catch (x) {} mv(e); }); sky.addEventListener("pointermove", mv); ["pointerup", "pointercancel"].forEach(q => sky.addEventListener(q, () => { on = false; if (!busy && !R.over) fly(); }));
      const ask = () => { const v = jobs[k]; R.msg(R.i === 3 ? (k ? `Now drop on ${D(v)}.` : `Drop on ${D(v)}.`) : zoom ? (zoomed ? `Zoomed in! Now find ${said(v) ? D(v) : "it"}.` : `Where is ${said(v) ? D(v) : "the number on the sign"}? First drop between the right tenths.`) : way === 2 ? "The strip is cut into tenths. Drop where it shows." : way || !said(v) ? "Drop on the number on the sign." : `Drop on ${D(v)}.`); };
      function drop() {
        if (busy) return; busy = true; let t = 0; const down = LY - 6 - 54 - 76;
        R.loop(dt => { t = Math.min(1, t + dt / .9); y = down * t * t * (3 - 2 * t); fly(); if (t === 1) { BP.tone(300, .15, { type: "triangle" }); R.later(land, 350); return false; } });
      }
      function land() {
        const v = jobs[k], back = () => { busy = false; y = 0; fly(); }, tens = Math.floor(v * 10 + 1e-9) / 10;
        if (zoom && !zoomed) { if (pos > tens && pos < tens + .1) { zoomed = true; return zoomIn(tens); } flags = [[pos, "#fff", D(pos)]]; rope(); back(); return R.oops("Look at the first digit after the point. That's the tenths."); }
        const fine = R.i === 3 ? .05 : step(), got = Math.round(pos / fine) * fine;
        if (Math.abs(got - v) < 1e-6 && Math.abs(pos - v) <= fine * .5 + 1e-9) {
          pos = v; flags = flags.filter(f => f[3]); flags.push([v, COL[k % 2], D(v), 1]); rope(); if (++k < jobs.length) { back(); return ask(); }
          if (R.i < 3) return R.win([`${D(v)} means ${Math.round(v * 10)} ${v < .15 ? "tenth" : "tenths"}.`, "Find the whole number first. Then count the tenths.", "Each tenth can be cut into ten hundredths."][R.i]);
          k = 1; busy = true; pk.innerHTML = BP.pkAt(px(jobs[0]), LY - 5, 34, { c: COL[0] }) + BP.pkAt(px(jobs[1]), LY - 5, 34, { c: COL[1] }); const top = Math.max(...jobs); R.msg("Look at the rope. Which number is bigger?");
          R.choices(jobs.map(q => ({ v: q, html: D(q) })), q => q === top ? R.win(Math.floor(jobs[0] * 10 + 1e-6) === Math.floor(jobs[1] * 10 + 1e-6) ? "The tenths match here, so the hundredths decide." : D(top).length > 3 ? "Compare the tenths first." : "Compare the tenths first. A longer decimal isn't always bigger.") : R.oops("Farther right on the rope means bigger."), "two"); R.helper(() => R.msg("The one farther right is bigger.")); R.top = D(top); return;
        }
        flags = flags.filter(f => f[3]); flags.push([got, "#fff", D(got)]); rope(); back();
        R.oops(R.i === 3 && v * 10 % 1 > .01 ? "This one sits halfway between two tenths." : zoom ? "Each small step here is one hundredth. Count them." : R.i === 1 && Math.floor(got + 1e-9) !== Math.floor(v) ? "Find the whole number first. Then count the tenths." : sparse ? "Only every second tenth is marked here. Each gap is 2 tenths." : got > v ? "Too far. Count the tenths from the last whole number." : "Not far enough. Count the tenths from the last whole number.");
      }
      function zoomIn(t0) { flags = []; let t = 0; R.msg("Zooming in between the tenths.", true); R.loop(dt => { t = Math.min(1, t + dt / 1.1); const e = t * t * (3 - 2 * t); a = t0 * e; b = 1 + (t0 + .1 - 1) * e; if (t < 1) { ln.innerHTML = `<path d="M12 ${LY}H328" stroke="${N}" stroke-width="7"/><path d="M12 ${LY}H328" stroke="#F3E3C2" stroke-width="3"/>` + Array.from({ length: 11 }, (_, q) => q / 10).map(v => { const x = px(v); return x < 12 || x > 328 ? "" : `<circle cx="${x}" cy="${LY}" r="6" fill="#D9776C" stroke-width="3" ${W}/><text x="${x}" y="${LY + 37}" text-anchor="middle" font-size="${10 + 9 * e}" font-weight="800" fill="${N}">${D(v)}</text>`; }).join(""); pk.innerHTML = ""; return; } a = t0; b = +(t0 + .1).toFixed(1); div = 10; pos = a + (b - a) * .5; busy = false; y = 0; rope(); sync(); fly(); ask(); return false; }); }
      const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span>Steer</span><input type="range" min="0" max="100" step="1" value="10" aria-label="Steer left or right">`; R.ctl.appendChild(l);
      inp().addEventListener("input", () => steer(a + +inp().value / (div * 10) * (b - a))); sync();
      const box = document.createElement("div"); box.className = "acts"; R.ctl.appendChild(box); R.button("Drop", drop, "butter");
      R.helper(() => { if (busy) return; steer(zoom && !zoomed ? jobs[0] : jobs[k]); sync(); R.msg("Right here. Tap Drop."); });
      rope(); fly(); ask(); R.sol = () => { const v = jobs[Math.min(k, jobs.length - 1)]; return Math.round((v - a) / (b - a) * div * 10); };
    }
  });
})();
