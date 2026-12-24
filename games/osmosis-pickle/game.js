/* Osmosis Pickle (Dill, ages 10 to 12): salt the brine and watch water leave or enter a cucumber cell through a skin that only water can cross. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, W = 340, H = 250, CX = 219, CY = 125, HW = 66, HH = 75, T = [106, 10, 332, 240], ALL = 200, FULL = 82, SIN = 8, PER = 4;
  /* How it works: every dot wanders at random. Water that bumps the skin can go through either way, salt bounces back. The cell is as big as what's in it, and a stiff wall stops it at full size.
     Each dot stands for a huge crowd of molecules, so the net flow keeps to the law a crowd obeys (it grows with the difference in the share of water on the two sides) and only the coming and going is random. */
  const rest = s => Math.min(FULL, ALL * SIN / (SIN + PER * s)); // the size it settles at, for s spoons
  const pct = (a, b) => Math.round(a / b * 100);
  function tank(R, svg, size, spoons) {
    const ps = [], q = s => svg.querySelector(s), rnd = Math.random; let nin = 0, skin = 1, avg = size, ins = 0, outs = 0, due = 0, shown = 0; // only the wandering uses Math.random, never the puzzle
    const sd = (x, y, k) => { const r = 26 * k, a = Math.abs(x - CX) - HW * k + r, b = Math.abs(y - CY) - HH * k + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };
    const add = (inn, salt) => { let x, y, d, c = 0; do { x = inn ? CX + (rnd() * 2 - 1) * HW : T[0] + 6 + rnd() * (T[2] - T[0] - 12); y = inn ? CY + (rnd() * 2 - 1) * HH : T[1] + 6 + rnd() * (T[3] - T[1] - 12); d = sd(x, y, skin); } while ((inn ? d > -7 : d < 7) || (c++ < 12 && ps.some(p => Math.hypot(p.x - x, p.y - y) < 11))); const a = rnd() * 6.28, v = salt ? 26 : 72; ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v, inn, salt }); };
    skin = Math.sqrt(size / FULL); for (let k = 0; k < SIN; k++) add(true, true); for (let k = SIN; k < size; k++) add(true, false); nin = Math.round(size); for (let k = nin; k < ALL; k++) add(false, false);
    const salt = s => { let have = ps.filter(p => p.salt && !p.inn).length; const want = s * PER; while (have !== want) { const l = ps.filter(p => !p.inn && p.salt === have > want); if (!l.length) break; const p = l[Math.floor(rnd() * l.length)]; p.salt = !p.salt; p.v = p.salt ? 26 : 72; have += have < want ? 1 : -1; } }; salt(spoons);
    function step(dt) {
      const so = ps.reduce((a, p) => a + (p.salt && !p.inn ? 1 : 0), 0); due += 90 * (so / (ALL - nin) - SIN / nin) * -dt; if (nin >= FULL && due > 0) due = 0; // due: how many should have come in by now, less those that did
      for (let a = 0; a < ALL; a++) for (let b = a + 1; b < ALL; b++) { const p = ps[a], o = ps[b], dx = o.x - p.x, dy = o.y - p.y; if (dx > 12 || dx < -12 || dy > 12 || dy < -12 || p.inn !== o.inn) continue; const L = Math.hypot(dx, dy) || 1; if (L < 12) { const f = (12 - L) * .22 / L; p.x -= dx * f; p.y -= dy * f; o.x += dx * f; o.y += dy * f; } }
      for (const p of ps) {
        if (rnd() < dt * 2.4) { const a = rnd() * 6.28; p.vx = Math.cos(a) * p.v; p.vy = Math.sin(a) * p.v; }
        const d0 = sd(p.x, p.y, skin); if (p.inn ? d0 > -3 : d0 < 3) { const gx = p.x - CX, gy = (p.y - CY) * HW / HH, L = Math.hypot(gx, gy) || 1, m = p.inn ? -1.6 : 1.6; if (p.inn ? d0 > 0 : d0 < 0) { p.x += gx / L * m; p.y += gy / L * m; } }
        let x = p.x + p.vx * dt, y = p.y + p.vy * dt; if (x < T[0] + 6 || x > T[2] - 6) { p.vx *= -1; x = Math.max(T[0] + 6, Math.min(T[2] - 6, x)); } if (y < T[1] + 6 || y > T[3] - 6) { p.vy *= -1; y = Math.max(T[1] + 6, Math.min(T[3] - 6, y)); }
        const d = sd(x, y, skin), edge = p.salt ? 6 : 0;
        if (p.inn ? d > -edge && d > d0 : d < edge && d < d0) { // at the skin
          if (!p.salt && p.inn && due < 1.6) { p.inn = false; nin--; outs++; due++; } else if (!p.salt && !p.inn && nin < FULL && due > -1.6) { p.inn = true; nin++; ins++; due--; } else { p.vx *= -1; p.vy *= -1; x = p.x; y = p.y; }
        }
        p.x = x; p.y = y;
      }
      skin += (Math.sqrt(nin / FULL) - skin) * Math.min(1, dt * 5); avg += (nin - avg) * Math.min(1, dt * 1.1);
    }
    const line = f => ps.filter(f).map(p => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h.1`).join("");
    function draw() {
      const w = HW * skin, h = HH * skin, r = 26 * skin, d = `M${CX - w + r} ${CY - h}H${CX + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${CY + h - r}a${r} ${r} 0 0 1-${r} ${r}H${CX - w + r}a${r} ${r} 0 0 1-${r}-${r}V${CY - h + r}a${r} ${r} 0 0 1 ${r}-${r}z`; q("#sk").setAttribute("d", d);
      const a = line(p => !p.salt), b = line(p => p.salt && !p.inn), c = line(p => p.salt && p.inn); q("#w1").setAttribute("d", a); q("#w2").setAttribute("d", a); q("#s1").setAttribute("d", b); q("#s2").setAttribute("d", b); q("#c1").setAttribute("d", c); q("#c2").setAttribute("d", c);
      if (shown++ % 6) return; // the side card can move at a slower beat
      const f = Math.min(1, avg / FULL), bend = (1 - f) * 100; q("#sp").innerHTML = [[N, 25], ["#7FA372", 19], ["#CFE0B2", 11]].map(([col, wd]) => `<path d="M28 54Q${52 - bend * .05} 54 ${76 - bend * .42} ${54 + bend * .62}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round"/>`).join("");
      q("#gf").setAttribute("y", (222 - f * 104).toFixed(1)); q("#gf").setAttribute("height", (f * 104).toFixed(1));
      const io = q("#io"); if (io) io.innerHTML = `<text x="66" y="150" text-anchor="middle" font-size="11">water in</text><text x="66" y="166" text-anchor="middle" font-size="15">${ins}</text><text x="66" y="188" text-anchor="middle" font-size="11">water out</text><text x="66" y="204" text-anchor="middle" font-size="15">${outs}</text>`;
      const pc = q("#pc"); if (pc) { const so = ps.filter(p => p.salt && !p.inn).length; pc.innerHTML = [[CX, CY - 4, pct(SIN, nin)], [CX, 26, pct(so, ALL - nin)]].map(([x, y, v]) => `<rect x="${x - 44}" y="${y - 12}" width="88" height="23" rx="11.500" fill="#FFFDF8" stroke="${N}" stroke-width="2.500"/><text x="${x}" y="${y + 4.500}" text-anchor="middle" font-size="13">${v}% squares</text>`).join(""); }
    }
    return { step, draw, salt, get avg() { return avg; }, get n() { return nin; }, zero() { ins = outs = 0; } };
  }
  BP.run({
    key: "vop", title: "Osmosis Pickle", per: 5, grace: 2,
    how: [["🔬", "One cucumber cell, up close. Dots are water. Squares are salt, or the cell's own salt and sugar."], ["💧", "Water slips through the cell's skin. Salt can hardly get through."], ["🧂", "Change the salt and watch where the water goes."]],
    css: `.op text { font-weight: 700; fill: ${N}; }`, cls: "op",
    round(R) {
      const live = [0, 1, 4].includes(R.i), at = R.i === 3 ? [5, 4, 6][(R.n + R.level) % 3] : R.i === 4 ? [6, 5, 4][(R.n + R.level) % 3] : 0;
      const CASE = [["out", FULL, 8], ["in", 44, 1], ["same", rest(5), 5], ["out", 74, 10], ["in", 50, 3], ["same", rest(4), 4]][(R.n - 1) % 6];
      let s = [0, 9, CASE[2], R.pick([1, 2, 9]), 0][R.i], size = [FULL, 38, CASE[1], rest(at), FULL][R.i], run = live, busy = false;
      const band = R.i === 0 ? [28, 47] : R.i === 1 ? [77, FULL] : R.i === 4 ? [rest(at) - 4.4, rest(at) + 4.4] : null, Y = n => 222 - n / FULL * 104, pc = !live && R.level === 1;
      const svg = R.svg(W, H, `<rect width="${W}" height="${H}" fill="#EAD9BE"/><path d="M0 60h${W}M0 124h${W}M0 188h${W}" stroke="#DCC7A4" stroke-width="3"/>` +
        `<rect x="6" y="10" width="92" height="230" rx="14" fill="#FFFDF8" stroke="${N}" stroke-width="3"/><g id="sp"></g><g><path d="M12 54h18" stroke="${N}" stroke-width="13" stroke-linecap="round"/><path d="M12 54h18" stroke="#9FB3C2" stroke-width="7" stroke-linecap="round"/></g><path d="M10 112h84" stroke="#DCEBF5" stroke-width="3"/>` +
        `<rect x="16" y="117" width="18" height="106" rx="6" fill="#EEF4F7" stroke="${N}" stroke-width="2.500"/><rect id="gf" x="18" width="14" rx="3" fill="#A9C79A"/>${band ? `<rect x="12" y="${Y(band[1]).toFixed(1)}" width="26" height="${Math.max(9, Y(band[0]) - Y(band[1])).toFixed(1)}" rx="5" fill="#F6DE8D" fill-opacity=".55" stroke="${N}" stroke-width="2.500"/>` : ""}<text x="27" y="236" text-anchor="middle" font-size="10.500">firm</text>${R.level < 3 ? `<g id="io"></g>` : ""}` +
        `<rect x="${T[0] - 3}" y="${T[1] - 3}" width="${T[2] - T[0] + 6}" height="${T[3] - T[1] + 6}" rx="16" fill="#DCEEF6" stroke="${N}" stroke-width="3.500"/><rect x="${CX - HW - 9}" y="${CY - HH - 9}" width="${HW * 2 + 18}" height="${HH * 2 + 18}" rx="34" fill="none" stroke="#7FA372" stroke-width="7" stroke-dasharray="17 5"/><path id="sk" fill="#D9E8C6" stroke="#8DB87A" stroke-width="4"/><circle cx="${CX + 14}" cy="${CY + 22}" r="13" fill="#CCBFDD" stroke="#9A8FB3" stroke-width="2.500"/>` +
        [["w1", N, 10, "round"], ["w2", "#8FC3E3", 6, "round"], ["s1", N, 11.5, "square"], ["s2", "#fff", 7, "square"], ["c1", N, 11.5, "square"], ["c2", "#F2B8A0", 7, "square"]].map(([i, c, w, l]) => `<path id="${i}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${l}"/>`).join("") + (pc ? `<g id="pc"></g>` : R.i === 0 ? [["cell", CX, CY], ["brine", CX, 27]].map(([t, x, y]) => `<g><rect x="${x - 25}" y="${y - 11}" width="50" height="22" rx="11" fill="#FFFDF8" stroke="${N}" stroke-width="2.500"/><text x="${x}" y="${y + 4.500}" text-anchor="middle" font-size="13">${t}</text></g>`).join("") : ""), `role="img" aria-label="a cucumber cell in salty water, up close"`);
      let tk = tank(R, svg, size, s); tk.draw(); if (!live) { const g = svg.querySelector("#sk").cloneNode(); g.removeAttribute("id"); g.setAttribute("fill", "none"); g.setAttribute("stroke", N); g.setAttribute("stroke-width", "2.500"); g.setAttribute("stroke-dasharray", "2 6"); svg.querySelector("#s1").before(g); } /* where the skin was at the start */ R.loop(dt => { if (run) { tk.step(dt); } tk.draw(); });
      const slider = () => { const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span>Salt</span><input type="range" min="0" max="10" step="1" value="${s}" aria-label="spoons of salt"><b>${s}</b>`; R.ctl.appendChild(l); const inp = l.querySelector("input"), put = v => { s = v; inp.value = v; l.querySelector("b").textContent = v; tk.salt(v); }; inp.addEventListener("input", () => { if (R.over || busy) { inp.value = s; return; } put(+inp.value); }); return put; };
      const soak = (secs, then) => { busy = run = true; tk.zero(); R.later(() => { busy = false; then(); }, secs * 1000); };
      if (live) {
        const put = slider(), end = ["Water moved to the saltier side. That's called osmosis.", "Water flowed back in and pushed on the wall. Crisp again.", "", "", "Salt pulls out water. That's how a cucumber starts to become a pickle."][R.i];
        R.button("Check", () => { const a = tk.avg, to = rest(s); if (a >= band[0] - .5 && a <= band[1] + .5) return R.win(end); if (to >= band[0] && to <= band[1]) return R.msg("The salt looks right. Give the water time to move."); R.oops(to > band[1] ? "Too much water stays in. Add more salt." : "Too much water leaves. Use less salt."); }, "butter");
        const good = R.i === 0 ? 9 : R.i === 1 ? 0 : at; R.msg(["The cell is full of water and crisp. Add salt until it goes limp.", "This slice is limp. How can you make it crisp again?", "", "", "Now make a pickle. Bring the gauge to the yellow mark and keep it there."][R.i]);
        R.helper(() => { put(good); R.msg("Try this much salt. Watch the gauge, then tap Check."); }); R.sol = { salt: good };
      } else if (R.i === 2) {
        const ask = "Which way will most of the water go?", ans = CASE[0], why = { out: "More went out. It's saltier outside the cell.", in: "More went in. It's saltier inside the cell.", same: "It went both ways evenly. It's just as salty on both sides." };
        const reset = () => { run = false; tk = tank(R, svg, size, s); };
        R.choices([{ v: "in", html: "Into the cell" }, { v: "same", html: "Evenly both ways" }, { v: "out", html: "Out of the cell" }], v => { if (busy) return; R.ctl.querySelectorAll(".opt").forEach(b => { b.disabled = true; }); R.msg("Let's see."); soak(4.5, () => { if (v === ans) return R.win(why[ans]); R.oops(why[ans]); R.later(() => { if (R.over) return; reset(); R.ctl.querySelectorAll(".opt").forEach(b => { b.disabled = false; }); }, 2600); }); }, "words");
        R.msg(ask); R.helper(() => { R.ctl.querySelectorAll(".opt")[["in", "same", "out"].indexOf(ans)].style.background = "#F6DE8D"; R.msg("Water moves toward the saltier side. Tap this one."); }); R.sol = { pick: { in: "Into the cell", same: "Evenly both ways", out: "Out of the cell" }[ans] };
      } else {
        const put = slider(); R.button("Soak it", () => { if (busy) return; R.msg("Watch the cell."); soak(4.5, () => { if (s === at) return R.win("Just as salty on both sides. Water still moves, but it evens out."); R.oops(s > at ? "It shrank. The brine was too salty." : "It swelled. The brine needed more salt."); R.later(() => { if (R.over || busy) return; run = false; tk = tank(R, svg, size, s); }, 2600); }); }, "butter");
        R.msg("Set the salt so the cell stays the same size. Then soak it."); R.helper(() => { put(at); R.msg("Try this much. Tap Soak it."); }); R.sol = { soak: at };
      }
    }
  });
})();
