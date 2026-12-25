/* Pickle Shadows (Sprout, ages 4 to 6): move a flashlight until the puppet's shadow fits the outline on the wall.
   A real shadow: every point of the puppet is sent along a straight line from the lamp to the wall. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, st = `stroke="${N}" stroke-linejoin="round" stroke-linecap="round"`, P = 158, W = 266, FLOOR = 238, A = .92, B = .3, PY = 130, H = 21;
  const star = Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 44 : 100, a = k * .6283 - 1.5708; return `${(r * Math.cos(a)).toFixed(0)} ${(r * Math.sin(a) + 6).toFixed(0)}`; }).join("L");
  // paper puppets: one outline in a box from -100 to 100, a color, and a face or marks
  const eyes = (x, y) => `<circle cx="${-x}" cy="${y}" r="9" fill="${N}"/><circle cx="${x}" cy="${y}" r="9" fill="${N}"/>`;
  const PUP = {
    house: ["M-70-14L0-98 70-14H54V98H-54V-14z", "#D9776C"], star: [`M${star}z`, "#F6DE8D"], tree: ["M0-100L58-34H34L72 26H18V98H-18V26H-72L-34-34H-58z", "#A9C79A"],
    cat: ["M-68-98L-34-54H34L68-98 76-10Q80 92 0 94-80 92-76-10z", "#F2B8A0", eyes(30, 0)], rabbit: ["M-42-16Q-68-100-38-100-12-98-8-30H8Q12-98 38-100 68-100 42-16 78 16 68 58 50 97 0 97-50 97-68 58-78 16-42-16z", "#DCD3E8", eyes(28, 30)],
    pickle: ["M-34-46L0-100 34-46Q46-34 46-14L84-34 92-18 46 10V52Q44 97 0 97T-46 52V10L-92-18-84-34-46-14Q-46-34-34-46z", "#A9C79A", eyes(17, -8) + `<path d="M-34-46Q0-32 34-46" fill="none" stroke="${N}" stroke-width="9"/>`], fish: ["M-96 0Q-40-78 34-18L92-64V64L34 18Q-40 78-96 0z", "#A8CFE8", `<circle cx="-50" cy="-12" r="10" fill="${N}"/>`]
  };
  BP.run({
    key: "sshw", title: "Pickle Shadows", per: 5, grace: 4,
    how: [["🔦", "Slide the flashlight, or tap an arrow."], ["🏠", "The puppet stops the light and makes a shadow."], ["⬜", "Make the shadow fill the outline on the wall."]],
    css: `.sh-t { cursor: grab; touch-action: none; } .opts.sh svg { height: 40px; } .sh .opt { min-height: 60px; }`,
    round(R) {
      const L = R.level, i = R.i, nx = 3 + L, ny = 3 + L, xs = Array.from({ length: nx }, (_, k) => 40 + k * 66 / (nx - 1)), ys = Array.from({ length: ny }, (_, k) => 82 + k * 96 / (ny - 1)), BACK = 212;
      const flip = i === 3 ? R.n % 2 === 0 : i > 0 && R.rnd() < .5, names = R.mix(Object.keys(PUP)), far = i === 3; let pup = names[0];
      const mx = i !== 1, my = i === 1 || i === 2 || i === 4 || (far && L > 1), midY = ys[Math.floor(ny / 2)];
      const cast = (x, y) => { const k = (W - x) / (P - x); return [y + (PY - y) * k, H * k]; }, inside = (x, y) => { const [c, h] = cast(x, y); return c - h * 1.1 > 26 && c + h * 1.1 < FLOOR - 4; };
      const spots = xs.flatMap((x, a) => ys.map((y, b) => [a, b, x, y])).filter(s => inside(s[2], s[3])), fixX = 1;
      const flat = i === 0 || (far && L === 1), pool = spots.filter(s => (i === 1 ? s[0] === fixX : !flat || s[3] === midY || Math.abs(s[3] - PY) < 17)), goal = R.pick(pool.filter(s => !(i === 0 && s[0] === Math.floor(nx / 2))));
      const begin = R.pick((i === 1 ? ys.map((y, b) => [fixX, b, xs[fixX], y]) : flat ? xs.map((x, a) => [a, goal[1], x, goal[3]]) : xs.flatMap((x, a) => ys.map((y, b) => [a, b, x, y]))).filter(s => (i === 1 ? Math.abs(s[1] - goal[1]) > 1 || (ny === 4 && s[1] !== goal[1]) : i === 2 || i === 4 ? s[0] !== goal[0] && s[1] !== goal[1] : Math.abs(s[0] - goal[0]) >= (nx > 4 ? 2 : 1))));
      let gx = far ? nx : begin[0], gy = far && !my ? goal[1] : begin[1], choosing = i === 4; // gx nx means the torch is on the wall side of the puppet
      const lx = () => (gx === nx ? BACK : xs[gx]), ly = () => ys[gy], shape = (n, u, y, h, fill, more) => `<g transform="matrix(${(A * h / 100).toFixed(4)} ${(B * h / 100).toFixed(4)} 0 ${(h / 100).toFixed(4)} ${u} ${y.toFixed(1)})"><path d="${PUP[n][0]}" fill="${fill}" vector-effect="non-scaling-stroke" stroke-linejoin="round" ${more || ""}/>${fill === PUP[n][1] ? PUP[n][2] || "" : ""}</g>`;
      const wall = `M${W - 62} ${14}L${W + 64} 46V${FLOOR + 14}L${W - 62} ${FLOOR - 40}z`;
      const svg = R.svg(340, 262, `<g ${flip ? 'transform="translate(340) scale(-1 1)"' : ""}><rect width="340" height="262" fill="#CBC1DB"/><path d="M0 ${FLOOR - 40}H${W - 62}L${W + 64} ${FLOOR + 14}V262H0z" fill="#B9996F"/><path d="M0 ${FLOOR - 40}H${W - 62}" ${st} stroke-width="4"/><rect x="26" y="26" width="62" height="50" rx="4" fill="#5F7F9A" ${st} stroke-width="4"/><path d="M57 26v50M26 51h62" ${st} stroke-width="3"/><circle cx="43" cy="39" r="4" fill="#F6E9B8"/><path d="M${W + 64} 0V262H340V0z" fill="#A99BC0"/><path d="${wall}" fill="#F3EAD9" ${st} stroke-width="4"/><clipPath id="wl"><path d="${wall}"/></clipPath><g id="lit"></g><g id="ray"></g><g id="sh" clip-path="url(#wl)"></g><g id="goal"></g><g id="dots"></g><ellipse cx="${P}" cy="${FLOOR - 8}" rx="24" ry="7" fill="#8C6D49" ${st} stroke-width="4"/><path d="M${P} ${FLOOR - 9}V${PY + 14}" ${st} stroke-width="6"/><g id="pup"></g><g class="sh-t" id="to"></g></g>`), q = s => svg.querySelector(s);
      function draw(x, y) {
        x = x === undefined ? lx() : x; y = y === undefined ? ly() : y; const front = x < P, [c, h] = cast(x, y), aim = front ? Math.atan2(PY - y, P - x) : Math.PI + Math.atan2(y - PY, x - P);
        q("#sh").innerHTML = front ? shape(pup, W, c, h, "#8494AB") : ""; q("#lit").innerHTML = front ? `<path d="${wall}" fill="#FBF3D3" ${st} stroke-width="4"/>` : "";
        q("#pup").innerHTML = shape(pup, P, PY, H, PUP[pup][1], `stroke="${N}" stroke-width="3.5"`);
        const top = (u, cy, hh) => `${u} ${(cy - hh).toFixed(1)}`, bot = (u, cy, hh) => `${u} ${(cy + hh).toFixed(1)}`;
        q("#ray").innerHTML = front ? `<path d="M${x} ${y}L${top(W, c, h)}V${(c + h).toFixed(1)}z" fill="#F6DE8D" opacity=".45"/>` : `<path d="M${x} ${y}L30 ${(y + (PY - H - y) * (x - 30) / (x - P)).toFixed(1)}V${(y + (PY + H - y) * (x - 30) / (x - P)).toFixed(1)}z" fill="#F6DE8D" opacity=".3"/>`;
        q("#dots").innerHTML = front && L < 3 ? `<path d="M${x} ${y}L${top(W, c, h)}M${x} ${y}L${bot(W, c, h)}" fill="none" stroke="#D9A93F" stroke-width="2.6" stroke-dasharray="1 7" stroke-linecap="round"/>` : "";
        q("#to").innerHTML = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="30" fill="transparent"/><g transform="rotate(${(aim * 57.3).toFixed(1)})"><path d="M-34-7h20l9-7h9v28h-9l-9-7h-20z" fill="#D9776C" ${st} stroke-width="3.5"/><path d="M4-14q8 14 0 28" fill="#F6DE8D" ${st} stroke-width="3.5"/></g></g>`;
      }
      const [gc, gh] = cast(goal[2], goal[3]); q("#goal").innerHTML = shape(pup, W, gc, gh, "none", `stroke="${N}" stroke-width="3.5" stroke-dasharray="7 6"`);
      const off = () => (gx === nx ? 40 : Math.abs(gx - goal[0]) * (mx ? 1 : 0)) + Math.abs(gy - goal[1]), fits = () => gx < nx && Math.abs(gx - goal[0]) + Math.abs(gy - goal[1]) === 0;
      let last = off();
      const LINES = ["A closer light makes a bigger shadow.", "When the light goes up, the shadow goes down.", "Move the light, and the shadow changes too.", "A shadow falls on the side away from the light.", "A shadow has the shape of the thing that makes it."];
      const WINS = i === 0 && goal[0] < nx / 2 ? "A light far away makes a smaller shadow." : LINES[i];
      const why = () => (gx === nx ? "The shadow falls the other way. Move the light to the other side." : gx !== goal[0] && mx ? (gx > goal[0] ? "The shadow is too big. Move the light away from the puppet." : "The shadow is too small. Move the light closer to the puppet.") : gy > goal[1] ? "The shadow is too high. Lift the light up." : "The shadow is too low. Bring the light down.");
      const settle = () => { draw(); if (R.over) return; if (!choosing && fits()) return R.win(WINS); const o = off(); if (choosing) { last = o; return; } if (o >= last) R.oops(why()); else if (o < last) R.msg(why()); last = o; };
      const step = (a, b) => { if (R.over) return; if (a && mx) gx = Math.max(0, Math.min(far ? nx : nx - 1, gx + a)); if (b && my) gy = Math.max(0, Math.min(ny - 1, gy + b)); BP.sfx.tap(); settle(); };
      const near = (l, v) => l.reduce((b, z, k) => (Math.abs(z - v) < Math.abs(l[b] - v) ? k : b), 0);
      let on = false; const pt = e => { const b = svg.getBoundingClientRect(), s = 340 / (b.width || 340), x = (e.clientX - b.left) * s; return [flip ? 340 - x : x, (e.clientY - b.top) * s]; }, el = q("#to");
      el.addEventListener("pointerdown", e => { if (R.over) return; on = true; try { el.setPointerCapture(e.pointerId); } catch (z) {} });
      el.addEventListener("pointermove", e => { if (!on) return; const [x, y] = pt(e), a = mx ? (far && x > P ? nx : near(xs, x)) : gx, b = my ? near(ys, y) : gy; if (a !== gx || b !== gy) { gx = a; gy = b; BP.tone(300 + gx * 30, .04, { vol: .04 }); draw(); } });
      ["pointerup", "pointercancel"].forEach(n => el.addEventListener(n, () => { if (on) { on = false; settle(); } }));
      const arrows = () => {
        R.ctl.innerHTML = ""; const go = [[-1, 0, 180, "left"], [1, 0, 0, "right"], [0, -1, -90, "up"], [0, 1, 90, "down"]].filter(z => (z[0] ? mx : my));
        R.choices(go.map(z => ({ v: flip ? [-z[0], z[1]] : z, html: `<svg viewBox="-24 -24 48 48" aria-hidden="true"><path transform="rotate(${z[2]})" d="M-16 0H14M3-12L15 0 3 12" fill="none" ${st} stroke-width="8"/></svg>`, label: `Light ${z[3]}` })), v => step(v[0], v[1]), go.length === 4 ? "four sh" : "two sh");
      };
      if (choosing) {
        pup = names[1]; draw(); R.msg("Which puppet makes this shadow?"); R.sol = [names[0]];
        const pick = v => { if (v !== names[0]) { pup = v; draw(); return R.oops("That puppet has a different shape."); } pup = v; choosing = false; draw(); BP.sfx.pop(); R.msg("Same shape. Now make it fit."); arrows(); R.sol = how; };
        R.choices(R.mix(names.slice(0, 3)).map(n => ({ v: n, html: `<svg viewBox="-108 -108 216 216" aria-hidden="true"><path d="${PUP[n][0]}" fill="${PUP[n][1]}" ${st} stroke-width="12"/>${PUP[n][2] || ""}</svg>`, label: n })), pick);
      } else { arrows(); draw(); R.msg(["Move the light. Make the shadow fit.", "Move the light up or down.", "Now move it any way you like.", "Put the shadow on the wall. Where should the light go?"][i]); }
      const how = () => { const l = []; for (let a = gx; a !== goal[0]; a += Math.sign(goal[0] - a)) l.push(goal[0] < a === !flip ? "Light left" : "Light right"); for (let b = gy; b !== goal[1]; b += Math.sign(goal[1] - b)) l.push(goal[1] < b ? "Light up" : "Light down"); return l; };
      if (!choosing) R.sol = how;
      R.helper(() => { pup = names[0]; choosing = false; R.msg("Watch the light move."); const x0 = lx(), y0 = ly(); let t = 0; R.loop(dt => { t = Math.min(1, t + dt / 1.6); let x = x0 + (goal[2] - x0) * t; if (x0 > P && x < BACK && x > 112) x = t < .5 ? BACK : 108; draw(x, y0 + (goal[3] - y0) * t); if (t === 1) { gx = goal[0]; gy = goal[1]; R.win(WINS); return false; } }); });
    }
  });
})();
