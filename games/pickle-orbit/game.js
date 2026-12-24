/* Pickle Orbit (Dill, ages 10 to 12): launch a rocket and let gravity bend its path to the jar moon. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, W = 340, H = 300;
  function fly(sc, ang, pow, each) {
    let x = sc.x, y = sc.y, vx = Math.cos(ang) * (50 + pow * 14), vy = -Math.sin(ang) * (50 + pow * 14); const h = 1 / 60;
    for (let k = 0; k < 720; k++) {
      let ax = 0, ay = 0;
      for (const p of sc.pl) { const dx = p.x - x, dy = p.y - y, q = dx * dx + dy * dy, r = Math.sqrt(q); if (r < p.r + 5) return { end: "crash", p, k }; ax += p.m * dx / (q * r); ay += p.m * dy / (q * r); }
      vx += ax * h; vy += ay * h; x += vx * h; y += vy * h; if (each) each(x, y);
      if (Math.hypot(x - sc.gx, y - sc.gy) < 19) return { end: "win", k };
      if (x < -60 || y < -60 || x > W + 60 || y > H + 60) return { end: "lost", k };
    }
    return { end: "loop", k: 720 };
  }
  const A = Array.from({ length: 37 }, (_, k) => k * 5 - 90), PW = [2, 4, 6, 8, 10];
  BP.run({
    key: "pob", title: "Pickle Orbit", per: 3, grace: 4,
    how: [["🎯", "Drag in the scene, or use the sliders, to set aim and power."], ["🪐", "Planets pull the rocket. Bigger ones pull harder."], ["🌙", "Reach the jar moon. Dots show your last flight."]],
    css: `.or .scene { touch-action: none; cursor: crosshair; }`, cls: "or",
    round(R) {
      let sc, wins;
      for (let t = 0; t < 400; t++) {
        sc = { x: 30, y: R.int(150, 260), gx: R.int(270, 312), gy: R.int(36, 250), pl: [] };
        const add = (x, y, r) => sc.pl.push({ x, y, r, m: r * r * r * 11, c: ["#F2B8A0", "#CCBFDD", "#A8CFE8"][sc.pl.length] });
        if (R.i === 0) add(R.int(140, 200), R.int(60, 240), R.int(17, 21)); if (R.i === 1) add((sc.x + sc.gx) / 2 + R.int(-10, 10), (sc.y + sc.gy) / 2 + R.int(-8, 8), R.int(27, 32)); if (R.i === 2) { add(R.int(110, 150), R.int(50, 120), R.int(19, 25)); add(R.int(190, 225), R.int(170, 245), R.int(19, 25)); }
        if (sc.pl.some(p => Math.hypot(p.x - sc.gx, p.y - sc.gy) < p.r + 42 || Math.hypot(p.x - sc.x, p.y - sc.y) < p.r + 46) || sc.y > 262) continue;
        wins = []; for (const a of A) for (const p of PW) if (fly(sc, a * Math.PI / 180, p).end === "win") wins.push([a, p]);
        const n = wins.length; if (n >= [6, 4, 4][R.i] - (R.level === 3 ? 2 : 0) && n <= [40, 24, 24][R.i] / (R.level > 1 ? 1.5 : 1)) break;
        if (t > 300 && n) break; if (t === 399) t = 200; // always at least one way there
      }
      let ang = 20, pow = 5, trail = [], busy = false;
      const stars = Array.from({ length: 26 }, () => `<circle cx="${R.int(4, 336)}" cy="${R.int(4, 296)}" r="${R.pick([1.2, 1.8, 2.4])}" fill="#DCEBF5"/>`).join("");
      function draw(rx, ry, ra) {
        const a = ang * Math.PI / 180, L = 26 + pow * 5;
        const h = `<rect width="${W}" height="${H}" fill="#2F4A62"/>${stars}` + sc.pl.map(p => `<circle cx="${p.x}" cy="${p.y}" r="${p.r + 13}" fill="${p.c}" opacity=".16"/><circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="${p.c}" stroke="#fff" stroke-width="3"/><path d="M${p.x - p.r * .7} ${p.y - p.r * .2}q${p.r * .7} ${p.r * .5} ${p.r * 1.4} 0" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>`).join("") +
          `<circle cx="${sc.gx}" cy="${sc.gy}" r="17" fill="#F6DE8D" stroke="#fff" stroke-width="3"/>${BP.pkAt(sc.gx, sc.gy + 12, 25, {})}` + trail.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.4" fill="#F6DE8D"/>`).join("") +
          (busy ? "" : `<path d="M${sc.x} ${sc.y}l${(Math.cos(a) * L).toFixed(1)} ${(-Math.sin(a) * L).toFixed(1)}" stroke="#F2B8A0" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9"/>`) +
          `<g transform="translate(${(rx === undefined ? sc.x : rx).toFixed(1)} ${(ry === undefined ? sc.y : ry).toFixed(1)}) rotate(${(ra === undefined ? -ang : ra).toFixed(1)})"><path d="M-14-8h18q12 2 16 8-4 6-16 8h-18z" fill="#A9C79A" stroke="#fff" stroke-width="2.5"/><path d="M-14-8l-8-6v28l8-6z" fill="#D9776C" stroke="#fff" stroke-width="2.5"/><circle cx="4" cy="0" r="4" fill="#fff"/></g>`;
        const s = R.stage.querySelector("svg"); if (s) s.innerHTML = h; else R.svg(W, H, h, `role="img" aria-label="Space with ${sc.pl.length} planets and a jar moon"`);
      }
      draw(); const svg = R.stage.querySelector("svg");
      R.ctl.innerHTML = `<label class="sld"><span>Aim</span><input id="oa" type="range" min="-90" max="90" step="1"><b></b></label><label class="sld"><span>Power</span><input id="op" type="range" min="1" max="10" step="0.5"><b></b></label><div class="acts"></div>`;
      const oa = R.ctl.querySelector("#oa"), op = R.ctl.querySelector("#op");
      const sync = () => { oa.value = ang; op.value = pow; oa.nextSibling.textContent = ang + "°"; op.nextSibling.textContent = pow; draw(); };
      oa.addEventListener("input", () => { if (!busy) { ang = +oa.value; sync(); } }); op.addEventListener("input", () => { if (!busy) { pow = +op.value; sync(); } });
      let down = false; const aim = e => { if (busy || R.over) return; const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width - sc.x, y = sc.y - (e.clientY - r.top) * H / r.height; ang = Math.max(-90, Math.min(90, Math.round(Math.atan2(y, x) * 180 / Math.PI))); pow = Math.max(1, Math.min(10, Math.round(Math.hypot(x, y) / 22 * 2) / 2)); sync(); };
      svg.addEventListener("pointerdown", e => { down = true; aim(e); }); svg.addEventListener("pointermove", e => { if (down) aim(e); }); const up = () => { down = false; }; window.addEventListener("pointerup", up); R.clean(() => window.removeEventListener("pointerup", up));
      R.button("Launch!", () => {
        if (busy || R.over) return; const pts = [], res = fly(sc, ang * Math.PI / 180, pow, (x, y) => pts.push([x, y])); busy = true; trail = []; let k = 0; BP.tone(120, 0.4, { type: "triangle" });
        R.loop(() => {
          k = Math.min(pts.length - 1, k + 3); const p = pts[k], q = pts[Math.max(0, k - 2)]; if (k % 6 < 3) trail.push(p); draw(p[0], p[1], Math.atan2(p[1] - q[1], p[0] - q[0]) * 180 / Math.PI);
          if (k < pts.length - 1) return;
          busy = false;
          if (res.end === "win") R.win(["The planet's pull bent your path. Real rockets steer this way.", "You flew round a planet. That's called a gravity assist.", "Two planets pulling at once, and you found the way through!"][R.i]);
          else { R.oops(res.end === "crash" ? "Pulled in! Try more power, or aim wider." : res.end === "lost" ? "Off into space! Try less power, or a new aim." : "Round and round! That's an orbit. Try a little more power."); R.later(() => { if (!busy) draw(); }, 900); }
          return false;
        });
      }, "butter");
      sync(); R.msg(["Aim for the jar moon. The planet will bend your path.", "A big planet is in the way. Curve around it!", "Two planets! Thread your way to the moon."][R.i]);
      R.helper(() => { [ang, pow] = wins[Math.floor(wins.length / 2)]; sync(); R.msg("Try this aim. Launch!"); });
      R.sol = { wins, set: (a, p) => { ang = a; pow = p; sync(); } };
    }
  });
})();
