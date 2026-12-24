/* Block Tower (Sprout, ages 4 to 6): stack blocks to lift a toy to the shelf. Each joint is checked for real: where the weight sits, and how wide the flat part is. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, J = `stroke="${N}" stroke-width="3.6" stroke-linejoin="round"`, FLOOR = 226, MID = 146, TILT = .2;
  // w, h, half the flat part on top, half the flat part below, how much of the box is filled, color, shape
  const B = {
    long: [118, 24, 59, 59, 1, "#A9C79A", (w, h) => `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="4"/>`], brick: [80, 32, 40, 40, 1, "#D9776C", (w, h) => `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="4"/>`],
    cube: [44, 42, 22, 22, 1, "#A8CFE8", (w, h) => `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="4"/>`], tall: [30, 60, 15, 15, 1, "#CCBFDD", (w, h) => `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="4"/>`],
    arch: [82, 42, 41, 41, .72, "#F6DE8D", (w, h) => `<path d="M${-w / 2} 0v${-h}h${w}V0H22a22 22 0 0 0-44 0z"/>`], tri: [66, 40, 1, 33, .5, "#F2B8A0", (w, h) => `<path d="M${-w / 2} 0L0 ${-h} ${w / 2} 0z"/>`],
    dome: [72, 36, 2, 36, .78, "#9FB3C2", (w, h) => `<path d="M${-w / 2} 0a${w / 2} ${h} 0 0 1 ${w} 0z"/>`], ball: [42, 42, 2, 2, .78, "#A8CFE8", (w, h) => `<circle cy="${-h / 2}" r="${h / 2}"/>`]
  };
  const TOYS = ["bear", "rabbit", "duck", "robot", "dinosaur", "pig", "lion", "frog"], shape = id => { const b = B[id]; return `<g fill="${b[5]}" ${J}>${b[6](b[0], b[1])}</g>`; };
  /* the tower with the toy on top: which joint gives way first, and how far it can lean before it does */
  function weak(st, toy) {
    const it = st.map(q => { const b = B[q.id]; return { x: q.x, h: b[1], top: b[2], bot: b[3], m: b[0] * b[1] * b[4], c: b[1] * (b[4] < .6 ? .34 : .5), id: q.id }; }); if (toy) it.push({ x: st[st.length - 1].x, h: 40, top: 0, bot: 13, m: 700, c: 18 });
    let low = { lean: 9, k: -1 };
    it.forEach((q, k) => {
      const u = it[k - 1], lo = Math.max(q.x - q.bot, u ? u.x - u.top : -999), hi = Math.min(q.x + q.bot, u ? u.x + u.top : 999); let m = 0, mx = 0, my = 0, y = 0;
      for (let j = k; j < it.length; j++) { m += it[j].m; mx += it[j].m * it[j].x; my += it[j].m * (y + it[j].c); y += it[j].h; }
      const X = mx / m, l = hi - lo < 10 ? -1 : (X - lo) * m / my, r = hi - lo < 10 ? -1 : (hi - X) * m / my, lean = Math.min(l, r);
      if (lean < low.lean) low = { lean, k, dir: r <= l ? 1 : -1, edge: r <= l ? Math.max(lo, hi) : Math.min(lo, hi), point: hi - lo < 10, round: q.bot < 5 ? q.id : u && u.top < 5 ? u.id : null, thin: u ? u.top < q.bot : it.some(z => z.bot > q.bot && z !== q) };
    });
    return low;
  }
  const high = st => st.reduce((a, q) => a + B[q.id][1], 0);
  function orders(tray) { const out = []; const go = (a, left) => { if (a.length) out.push(a); left.forEach((k, i) => go([...a, k], [...left.slice(0, i), ...left.slice(i + 1)])); }; go([], tray.map((q, k) => k)); return out; }
  BP.run({
    key: "cbt", title: "Block Tower", per: 4, grace: 3,
    how: [["🧱", "Pull a block onto the rug, then stack more on top."], ["📏", "Build up to the dotted line."], ["🧸", "Press Hop up. Does the tower stand?"]],
    css: `.bk { cursor: grab; }`,
    round(R) {
      const more = R.i + R.level - 1, need = Math.min(4, [2, 2, 3, 3][R.i] + (R.level > 1 ? 1 : 0)), flat = ["long", "brick", "cube", "tall", "arch"], bad = ["ball", "dome", "tri"]; let tray, goal, good;
      for (let t = 0; ; t++) { // a set of blocks that can do it, and where the order matters more in later rounds
        tray = R.i === 0 ? R.mix(["brick", "long", R.pick(["cube", "arch"])]) : R.mix([...R.mix(flat).slice(0, need + (more > 2 ? 1 : 0)), ...R.mix(bad).slice(0, R.i === 1 ? 1 : more > 3 ? 1 : 0)]).slice(0, 5);
        const all = orders(tray).map(o => ({ o, st: o.map(k => ({ id: tray[k], x: MID })) })).filter(q => q.o.length === need), ok = all.filter(q => weak(q.st, 1).lean > TILT + .02); if (!ok.length) continue;
        goal = Math.max(46, Math.min(148, high(R.pick(ok).st) - 6)); const tallOk = orders(tray).map(o => ({ o, st: o.map(k => ({ id: tray[k], x: MID })) })).filter(q => high(q.st) >= goal), pass = tallOk.filter(q => weak(q.st, 1).lean > TILT + .02);
        const share = pass.length / tallOk.length, few = Math.min(...pass.map(q => q.o.length)); if (few < Math.min(need, 3) || (R.i > 1 && share > .5 && t < 200) || (R.i === 0 && share < .3 && t < 50)) continue;
        good = pass.sort((a, b) => a.o.length - b.o.length || weak(b.st, 1).lean - weak(a.st, 1).lean)[0]; break;
      }
      const [toy, pal] = BP.shuffle(TOYS, BP.rng(R.n * 77 + R.i)), line = FLOOR - goal; let st = [], used = [], busy = false, at = null;
      const svg = R.svg(340, 304, `<defs></defs><rect width="340" height="304" fill="#F4E9DA"/><path d="M0 0h340v226H0z" fill="#E3EDF3"/>${[30, 90, 150, 210, 270, 330].map(x => `<path d="M${x} 0v226" stroke="#D3E2EB" stroke-width="7"/>`).join("")}<path d="M0 226h340" ${J}/><ellipse cx="146" cy="232" rx="112" ry="10" fill="#F2B8A0" ${J}/><path d="M0 246h340v58H0z" fill="#E5D2B3"/><path d="M0 246h340" stroke="#CDB48E" stroke-width="3"/>` +
        `<path d="M16 ${line}h246" stroke="#7FA372" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/><path d="M262 ${line}h82v11h-82zM276 ${line + 11}v14l22-14" fill="#C9A98A" ${J}/>${BP.picAt(pal, 316, line - 19, 38)}<g class="tw"><rect x="20" y="0" width="250" height="244" fill="transparent"/></g><g id="t" class="tw"></g><g id="toy">${BP.picAt(toy, 0, 0, 40)}</g><g id="tr"></g>`);
      const T = svg.querySelector("#t"), toyEl = svg.querySelector("#toy"), tr = svg.querySelector("#tr"), toyAt = (x, y, a) => toyEl.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})${a ? ` rotate(${a.toFixed(1)})` : ""}`), top = () => FLOOR - high(st), topX = () => (st.length ? st[st.length - 1].x : MID);
      function tower(k, tf) { let y = FLOOR, a = "", b = ""; st.forEach((q, j) => { const g = `<g transform="translate(${q.x} ${y})">${shape(q.id)}</g>`; if (tf && j >= k) b += g; else a += g; y -= B[q.id][1]; }); T.innerHTML = a + (b ? `<g transform="${tf}">${b}</g>` : ""); }
      const z = Math.min(.74, 62 / tray.length * 5 / 118);
      function paint() {
        tr.innerHTML = tray.map((id, k) => (used.includes(k) ? "" : `<g transform="translate(${170 + (k - (tray.length - 1) / 2) * Math.min(100, 336 / tray.length)} 275)"><g class="bk" data-k="${k}" tabindex="0" role="button" aria-label="${id} block"><rect x="-32" y="-28" width="64" height="56" fill="transparent"/><g transform="translate(0 ${B[id][1] * z / 2}) scale(${z})">${shape(id).replace("3.6", (3.2 / z).toFixed(1))}</g></g></g>`)).join("");
        tr.querySelectorAll(".bk").forEach(el => {
          el.addEventListener("pointermove", e => { if (el.classList.contains("dragging")) { const r = svg.getBoundingClientRect(); at = (e.clientX - r.left) * 340 / r.width; } }); el.addEventListener("pointerdown", () => { at = null; });
          BP.piece(el, { spots: ".tw", can: () => !R.over && !busy, drop: (s, x) => add(+x.dataset.k, at) }); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); add(+el.dataset.k); } });
        });
        tower(); toyAt(40, 206);
      }
      function why(w) { return w.round ? (w.round === "tri" ? "Nothing can sit on a point." : "Round blocks roll. Flat ones stack.") : w.lean < 0 ? "That was too far over the edge. Put it in the middle." : w.thin ? "It tipped over. Try a wide block at the bottom." : "Too wobbly. Put the big blocks down low."; }
      function fall(w, withToy, from) { // everything above the weak joint tips over its edge
        let y = FLOOR; st.slice(0, w.k).forEach(q => { y -= B[q.id][1]; }); let v = .8, a = Math.abs(from || 0); const tx = topX(), ty = top() - 20; BP.tone(180, .3, { type: "triangle", vol: .08 });
        R.loop(dt => {
          v += dt * 5; a += v * dt; const d = a * w.dir * 57.3; tower(w.k, `rotate(${d.toFixed(1)} ${w.edge} ${y})`);
          if (withToy) { const q = a * w.dir, dx = tx - w.edge, dy = ty - y; toyAt(w.edge + dx * Math.cos(q) - dy * Math.sin(q), Math.min(206, y + dx * Math.sin(q) + dy * Math.cos(q)), d); }
          if (a < 1.5) return; R.oops(why(w)); R.later(() => { used.splice(w.k); st.splice(w.k); busy = false; if (!R.over) paint(); }, 900); return false;
        });
      }
      function add(k, x) {
        if (busy || R.over || used.includes(k)) return; if (high(st) + B[tray[k]][1] > 186) { BP.sfx.no(); return R.msg("That's high enough. Press Hop up."); }
        const c = topX(); x = x == null || Math.abs(x - c) < 15 ? c : Math.max(70, Math.min(222, x)); st.push({ id: tray[k], x }); used.push(k); paint(); BP.tone(260 + st.length * 60, .12, { type: "triangle" });
        const w = weak(st); if (w.lean < .015) { busy = true; R.later(() => fall(w), 260); }
      }
      function hop() {
        if (busy) return; if (!st.length) return R.msg("Pull a block onto the rug first."); busy = true; const w = weak(st, 1), ty = top() - 20, tx = topX(), low = top() > line + 3, lim = Math.min(TILT, Math.max(0, w.lean)) * .8; let t = 0;
        R.loop(dt => {
          t += dt; if (t < .8) { const q = t / .8; toyAt(40 + (tx - 40) * q, 206 + (ty - 206) * q - Math.sin(q * Math.PI) * 26); return; }
          const s = t - .8, tip = w.lean < TILT, a = tip ? (w.lean <= 0 ? 0 : Math.min(1, s / .5) * lim * w.dir) : Math.sin(s * 6) * lim * Math.max(0, 1 - s / 1.5);
          const px = a > 0 ? st[0].x + B[st[0].id][3] : st[0].x - B[st[0].id][3]; if (!tip || w.k === 0) { tower(0, `rotate(${(a * 57.3).toFixed(2)} ${px} ${FLOOR})`); const dx = tx - px, dy = ty - FLOOR; toyAt(px + dx * Math.cos(a) - dy * Math.sin(a), FLOOR + dx * Math.sin(a) + dy * Math.cos(a), a * 57.3); }
          if (tip && s > .5) { fall(w, true, w.k ? 0 : lim); return false; } if (s < 1.5) return;
          if (low) { R.oops("It stands, but it's too low. Add another block."); R.later(() => { busy = false; if (!R.over) toyAt(40, 206); }, 1100); return false; }
          const q = Math.min(1, (s - 1.5) / .6); toyAt(tx + (280 - tx) * q, ty + (line - 20 - ty) * q - Math.sin(q * Math.PI) * 24); if (q < 1) return;
          R.win(["Flat blocks stack up well.", "Round and pointy blocks can't hold things up.", "Wide at the bottom keeps a tower steady.", "Low and wide is steady. Tall and thin tips over."][R.i]); return false;
        });
      }
      R.button("Take one off", () => { if (busy || !st.length) return; st.pop(); used.pop(); BP.sfx.tap(); paint(); }, "quiet"); R.button("Hop up", hop, "butter");
      paint(); R.msg(`The ${toy} wants to get up on the shelf. Build a tower to the line.`);
      R.helper(() => { if (busy) return; used = good.o.slice(); st = used.map(k => ({ id: tray[k], x: MID })); paint(); R.msg("This one will stand. Press Hop up."); });
      R.sol = good.o;
    }
  });
})();
