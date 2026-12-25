/* Room Map (Sprout, ages 4 to 6): what a map is. One room is really built out of boxes and rounds, and one tilt turns it from the way you see it to the way a map shows it. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, rad = Math.PI / 180, WALL = 58;
  /* bits of furniture: b box [x, y, wide, deep, from, to, top color, front color], c round [x, y, radius, from, to, top, side], o ball [x, y, z, radius, color], t the drawing seen from above */
  const F = {
    bed: [["b", -22, -32, 44, 5, 0, 34, "#C9A98A"], ["b", -21, -27, 42, 58, 0, 15, "#A8CFE8", "#C9A98A"], ["b", -14, -23, 28, 13, 15, 20, "#fff"]],
    table: [["c", 0, 0, 4, 0, 24, "#C9A98A"], ["c", 0, 0, 27, 24, 29, "#D9BC9B"], ["c", -6, -4, 9, 29, 31, "#fff"], ["c", 12, 7, 5, 29, 36, "#D9776C"]],
    chair: [["b", -15, -15, 30, 5, 0, 42, "#B08D6E", "#C9A98A"], ["b", -14, 10, 5, 4, 0, 14, "#C9A98A"], ["b", 9, 10, 5, 4, 0, 14, "#C9A98A"], ["b", -14, -10, 28, 25, 14, 18, "#F2B8A0"]],
    sofa: [["b", -32, -17, 64, 9, 0, 34, "#8DB87A"], ["b", -23, -8, 46, 22, 0, 15, "#C3DAB6", "#8DB87A"], ["b", -32, -8, 9, 25, 0, 23, "#8DB87A"], ["b", 23, -8, 9, 25, 0, 23, "#8DB87A"]],
    plant: [["c", 0, 0, 11, 0, 17, "#8A6048", "#D9776C"], ["o", -8, 0, 34, 13, "#A9C79A"], ["o", 9, 0, 36, 13, "#A9C79A"], ["o", 0, 8, 28, 13, "#8DB87A"], ["o", 0, -6, 46, 12, "#A9C79A"]],
    lamp: [["c", 0, 0, 12, 0, 4, "#9FB3C2"], ["c", 0, 0, 2.500, 4, 38, "#9FB3C2"], ["c", 0, 0, 19, 36, 54, "#F6DE8D"], ["c", 0, 0, 7, 54, 54.500, "#FFF9E6"]],
    rug: [["b", -33, -23, 66, 46, 0, 1, "#F2B8A0"], ["b", -24, -15, 48, 30, 1, 1.500, "#FBF3E3"], ["b", -14, -7, 28, 14, 1.500, 2, "#F2B8A0"]],
    shelf: [["b", -32, -14, 64, 20, 0, 54, "#C9A98A", "#E2C7AB"], ["f", -26, 6, 9, 32, 48, "#D9776C"], ["f", -16, 6, 9, 32, 45, "#A8CFE8"], ["f", -6, 6, 9, 32, 49, "#F6DE8D"], ["f", 10, 6, 14, 32, 43, "#A9C79A"], ["f", -24, 6, 20, 8, 22, "#CCBFDD"], ["f", 4, 6, 9, 8, 25, "#A9C79A"], ["f", 14, 6, 9, 8, 22, "#D9776C"]],
    basket: [["c", 0, 0, 16, 0, 20, "#B08D6E", "#E2C7AB"], ["c", 0, 0, 11, 20, 20.400, "#8A6048"]]
  }, TALL = ["bed", "sofa", "plant", "lamp"], LOW = ["rug", "table", "chair"]; // tall things stand at the back, so nothing is hidden
  /* v: { s size, x, y where the back left corner of the floor lands, tilt in degrees: 90 is straight down } */
  function look(v) {
    const S = Math.sin(v.tilt * rad), C = Math.cos(v.tilt * rad), sc = v.s, X = x => v.x + x * sc, Y = (y, z) => v.y + y * sc * S - z * sc * C, n = q => q.toFixed(1), w = Math.max(1.8, Math.min(2.8, 2.6 * sc));
    const st = `stroke="${N}" stroke-width="${w.toFixed(1)}" stroke-linejoin="round"`, dark = c => ({ "#A8CFE8": "#8FBFDC", "#D9BC9B": "#C9A98A", "#fff": "#E3EAEE", "#F6DE8D": "#EBCB6C", "#C9A98A": "#B8977A", "#8DB87A": "#7FA372", "#F2B8A0": "#DF9F85" })[c] || c;
    const bit = (q, ox, oy) => {
      if (q[0] === "b") { const [, x, y, a, d, z0, z1, f, g] = q, h = (z1 - z0) * sc * C; return (h > .6 ? `<rect x="${n(X(ox + x))}" y="${n(Y(oy + y + d, z1))}" width="${n(a * sc)}" height="${n(h)}" fill="${g || dark(f)}" ${st}/>` : "") + `<rect x="${n(X(ox + x))}" y="${n(Y(oy + y, z1))}" width="${n(a * sc)}" height="${n(d * sc * S)}" rx="${n(2.5 * sc)}" fill="${f}" ${st}/>`; }
      if (q[0] === "f") { const [, x, y, a, z0, z1, f] = q, h = (z1 - z0) * sc * C; return h > 3 ? `<rect x="${n(X(ox + x))}" y="${n(Y(oy + y, z1))}" width="${n(a * sc)}" height="${n(h)}" fill="${f}" stroke="${N}" stroke-width="1.6"/>` : ""; }
      if (q[0] === "c") { const [, x, y, r, z0, z1, f, g] = q, a = r * sc, b = a * S, cx = X(ox + x), t = Y(oy + y, z1), u = Y(oy + y, z0); return `<path d="M${n(cx - a)} ${n(t)}V${n(u)}A${n(a)} ${n(b)} 0 0 0 ${n(cx + a)} ${n(u)}V${n(t)}z" fill="${g || dark(f)}" ${st}/><ellipse cx="${n(cx)}" cy="${n(t)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${st}/>`; }
      const [, x, y, z, r, f] = q; return `<circle cx="${n(X(ox + x))}" cy="${n(Y(oy + y, z))}" r="${n(r * sc)}" fill="${f}" ${st}/>`;
    };
    const thing = (id, x, y) => F[id].map(q => bit(q, x, y)).join("");
    const floor = (W, D, f) => (C > .02 ? `<rect x="${n(X(0))}" y="${n(Y(0, WALL))}" width="${n(W * sc)}" height="${n(WALL * sc * C)}" fill="#E9E3F1" ${st}/>` + (C > .3 ? `<rect x="${n(X(W * .62))}" y="${n(Y(0, 50))}" width="${n(44 * sc)}" height="${n(32 * sc * C)}" fill="#DCEBF5" ${st}/><path d="M${n(X(W * .62 + 22))} ${n(Y(0, 50))}v${n(32 * sc * C)}" ${st}/>` : "") : "") + `<rect x="${n(X(0))}" y="${n(Y(0, 0))}" width="${n(W * sc)}" height="${n(D * sc * S)}" fill="${f || "#F3E7D3"}" stroke="${N}" stroke-width="${(w + 1).toFixed(1)}" stroke-linejoin="round"/>`;
    return { X, Y, thing, floor, S, C };
  }
  const RUG = "rug", order = a => a.slice().sort((p, q) => (q.id === RUG) - (p.id === RUG) || p.y - q.y);
  const star = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 27})"><path d="M0-27l8 17 19 2-14 13 4 19L0 14l-17 10 4-19L-27-8l19-2z" fill="#F6DE8D" stroke="${N}" stroke-width="4" stroke-linejoin="round"/></g>`;
  BP.run({
    key: "prm", title: "Room Map", per: 4, grace: 3,
    how: [["🎈", "Slide up and look at the room from above."], ["🗺️", "That's what a map shows."], ["⭐", "The star on the map shows where the jar is."]],
    css: `.rm-p { cursor: grab; }`,
    round(R) {
      const more = R.level > 1, svgAt = (h, inner) => R.svg(340, h, `<rect width="340" height="${h}" fill="#CFE2EE"/>` + inner), keys = svg => svg.querySelectorAll("[role=button]").forEach(el => el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }));
      const hint = (a, b) => (a.r !== b.r ? "Is it at the back or the front? The back of the room is the top of the map." : "That's the right row. Now look left and right.");
      if (R.i === 0) return fly(); if (R.i === 1) return build(); return hunt(R.i === 3);

      /* round 1: fly up until the room turns into its map, then find things from up there */
      function fly() {
        const ids = [...R.mix(TALL).slice(0, 3), ...R.mix(LOW)], room = ids.map((id, k) => ({ id, x: 42 + (k % 3) * 78, y: 38 + Math.floor(k / 3) * 74 })), want = R.mix(ids).slice(0, more ? 3 : 2); let t = 32, up = false, n = 0;
        const svg = svgAt(286, `<g id="v"></g>`), draw = () => {
          const v = look({ s: 1.24, x: 21, y: 50 + 62 * Math.cos(t * rad), tilt: t }), ly = 262 - (t - 32) * 1.9;
          svg.querySelector("#v").innerHTML = v.floor(240, 150) + order(room).map(q => `<g class="rm" data-id="${q.id}" tabindex="0" role="button" aria-label="${q.id}"><rect x="${v.X(q.x - 37)}" y="${v.Y(q.y - 35, 0)}" width="${74 * 1.24}" height="${70 * 1.24 * v.S}" fill="transparent"/>${v.thing(q.id, q.x, q.y)}</g>`).join("") + (up ? "" : `<g transform="translate(300 ${Math.max(116, ly)})"><path d="M-9-34L-5-20M9-34L5-20" stroke="${N}" stroke-width="2.4"/><circle cy="-58" r="25" fill="#D9776C" stroke="${N}" stroke-width="3.4"/><path d="M-9-81q-8 23 0 46M9-81q8 23 0 46" fill="none" stroke="${N}" stroke-width="2.4"/><path d="M-10-20H10l-2 14H-8z" fill="#C9A98A" stroke="${N}" stroke-width="3"/>${BP.pkAt(0, -9, 24)}</g>`);
          svg.querySelectorAll(".rm").forEach(el => el.addEventListener("click", () => tap(el.dataset.id))); keys(svg);
        };
        const ask = () => R.msg(`Tap the ${want[n]}.`);
        function tap(id) {
          if (R.over) return; if (!up) return R.msg("Slide up first. Fly over the room.");
          if (id !== want[n]) return R.oops(`That's the ${id} from above. Slide down to check, then slide up again.`);
          BP.tone(480 + n * 90, .16, { type: "triangle" }); n++; if (n === want.length) R.win("A map shows a place from straight above."); else ask();
        }
        const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span>Fly up</span><input type="range" min="32" max="90" step="1" value="32" aria-label="Fly up">`; R.ctl.appendChild(l); const inp = l.querySelector("input");
        const set = q => { t = q; if (t >= 84 && !up) { up = true; t = 90; draw(); R.msg(`Now you're looking straight down. This is a map! Tap the ${want[0]}.`); } else draw(); }; inp.addEventListener("input", () => { if (!R.over) set(+inp.value); });
        draw(); R.msg("Slide up and fly over the room."); R.helper(() => { inp.value = 90; set(90); const f = () => { tap(want[n]); if (!R.over) R.later(f, 1500); }; f(); });
        R.sol = { want, inp };
      }
      /* round 2: finish the map. The room above and the map below are the same room */
      function build() {
        const cols = 3, put2 = (a, n, c) => { const q = R.mix(a), z = R.mix(c); return q.slice(0, n).map((id, k) => ({ id, k: z[k], r: Math.floor(z[k] / cols), x: 42 + (z[k] % cols) * 78, y: 38 + Math.floor(z[k] / cols) * 74 })); }, room = [...put2(TALL, more ? 3 : 2, [0, 1, 2]), ...put2(LOW, 2, [3, 4, 5])], gone = R.mix(room).slice(0, Math.min(4, 2 + R.level)); let done = 0;
        const v = look({ s: .98, x: 10, y: 56, tilt: 38 }), m = look({ s: .98, x: 10, y: 162, tilt: 90 });
        const step = Math.min(78, 296 / gone.length), py = k => 162 + (k - (gone.length - 1) / 2) * step;
        const svg = svgAt(320, v.floor(240, 150) + order(room).map(q => v.thing(q.id, q.x, q.y)).join("") + m.floor(240, 150, "#FBF7EE") + `<g id="on"></g>` + [0, 1, 2, 3, 4, 5].map(k => (room.some(q => q.k === k && !gone.includes(q)) ? "" : `<g class="rm-s" data-k="${k}"><rect x="${10 + (5 + (k % 3) * 78) * .98}" y="${162 + (2 + Math.floor(k / 3) * 74) * .98}" width="${74 * .98}" height="${71 * .98}" rx="8" fill="#DCEBF5" fill-opacity=".6" stroke="${N}" stroke-opacity=".6" stroke-width="2.4" stroke-dasharray="3 7" stroke-linecap="round"/></g>`)).join("") + `<g id="new"></g>` +
          R.mix(gone).map((q, k) => { const u = look({ s: .86, x: 292, y: py(k), tilt: 90 }); return `<g class="rm-p" data-id="${q.id}" tabindex="0" role="button" aria-label="${q.id}"><rect x="${292 - 38}" y="${py(k) - 34}" width="76" height="68" rx="12" fill="#FBF7EE"/>${u.thing(q.id, 0, 0)}</g>`; }).join(""));
        const lay = (q, id) => { svg.querySelector(id).insertAdjacentHTML("beforeend", m.thing(q.id, q.x, q.y)); }; order(room.filter(q => !gone.includes(q))).forEach(q => lay(q, "#on"));
        const put = (spot, el) => {
          if (R.over) return; const q = room.find(z => z.id === el.dataset.id), k = +spot.dataset.k; if (k !== q.k) return R.oops(`Look up at the ${q.id} in the room. ${hint({ r: Math.floor(k / 3) }, q)}`);
          el.remove(); spot.remove(); lay(q, "#new"); done++; BP.tone(420 + done * 70, .14, { type: "triangle" }); if (done === gone.length) { svg.querySelectorAll(".rm-s").forEach(z => z.remove()); R.win("The room and its map match. Everything is in the same place."); } else R.msg("It fits!");
        };
        svg.querySelectorAll(".rm-p").forEach(el => BP.piece(el, { spots: ".rm-s", can: () => !R.over, drop: put })); keys(svg);
        R.msg("Finish the map. Put each thing where it is in the room."); R.helper(() => { const f = () => { const el = svg.querySelector(".rm-p"), q = room.find(z => z.id === el.dataset.id); put(svg.querySelector(`.rm-s[data-k="${q.k}"]`), el); if (!R.over) R.later(f, 1100); }; f(); });
        R.sol = gone;
      }
      /* rounds 3 and 4: every basket looks the same, so only the map can tell which one. Then the child marks the map */
      function hunt(mark) {
        const cols = more ? 4 : 3, W = 240, cw = W / cols, all = Array.from({ length: cols * 2 }, (_, k) => ({ k, r: Math.floor(k / cols), x: cw * (k % cols + .5), y: 38 + Math.floor(k / cols) * 74 }));
        const big = R.mix(TALL), nb = more ? 2 : 1, back = R.mix(all.slice(0, cols)), mix = [...back.slice(0, nb), ...R.mix([...back.slice(nb), ...all.slice(cols)])], room = mix.map((q, k) => ({ ...q, id: k < nb ? big[k] : "basket" })), bs = room.filter(q => q.id === "basket"), want = R.mix(bs).slice(0, 2 + (R.level > 2 ? 1 : 0)); let n = 0, busy = false;
        const v = look({ s: 1.24, x: 21, y: 60, tilt: 38 }), ms = .97, mx = mark ? 14 : 54, my = 184, m = look({ s: ms, x: mx, y: my, tilt: 90 }), fit = q => (more && q.id !== "basket" ? .8 : 1);
        const at = (u, q, s) => (fit(q) === 1 ? u.thing(q.id, q.x, q.y) : `<g transform="translate(${u.X(q.x) * .2} ${u.Y(q.y, 0) * .2}) scale(.8)">${u.thing(q.id, q.x, q.y)}</g>`);
        const svg = svgAt(338, v.floor(W, 150) + order(room).map(q => `${at(v, q)}<g data-j="${q.k}"></g>`).join("") + (mark ? "" : bs.map(q => `<g class="rm-b" data-k="${q.k}" tabindex="0" role="button" aria-label="basket"><rect x="${v.X(q.x) - 28}" y="${v.Y(q.y, 0) - 34}" width="56" height="52" fill="transparent"/></g>`).join("")) +
          m.floor(W, 150, "#FBF7EE") + order(room).map(q => at(m, q)).join("") + `<g id="st"></g>` + (mark ? bs.map(q => `<g class="rm-s" data-k="${q.k}" tabindex="0" role="button" aria-label="basket on the map"><rect x="${m.X(q.x) - 27}" y="${m.Y(q.y, 0) - 32}" width="54" height="64" fill="transparent"/></g>`).join("") + `<g class="rm-p" tabindex="0" role="button" aria-label="star"><rect x="262" y="224" width="64" height="64" rx="14" fill="#FBF7EE"/>${star(294, 256, 22)}</g>` : ""));
        const inRoom = q => svg.querySelector(`[data-j="${q.k}"]`), jar = q => { inRoom(q).innerHTML = BP.picAt("jar", v.X(q.x), v.Y(q.y, 0) - 40, 40); }, set = q => { svg.querySelector("#st").innerHTML = star(m.X(q.x), m.Y(q.y, 0), 15); };
        const peek = q => { inRoom(q).innerHTML = BP.pkAt(v.X(q.x), v.Y(q.y, 0) - 16, 36); };
        const say = mark ? "Dilly is in one of the baskets. Put the star there on the map." : "The star on the map shows where the jar is. Tap that basket in the room.", win = mark ? "You marked it on the map. Now anyone can find Dilly." : "All the baskets look the same. The map told you which one.";
        const start = () => { busy = false; if (mark) peek(want[n]); else set(want[n]); };
        function go(k) {
          if (busy || R.over) return; const q = want[n], g = all[k]; if (k !== q.k) { if (mark) return R.oops(`Not that basket. Look at Dilly. ${hint(g, q)}`); return R.oops(`That basket is empty. Look at the star. ${hint(g, q)}`); }
          busy = true; BP.tone(480 + n * 90, .16, { type: "triangle" }); if (mark) { set(q); const p = svg.querySelector(".rm-p"); p.style.opacity = 0; } else jar(q); n++; if (n === want.length) return R.later(() => R.win(win), 500);
          R.msg(mark ? "That's the one!" : "You found a jar!"); R.later(() => { inRoom(q).innerHTML = ""; svg.querySelector("#st").innerHTML = ""; if (mark) svg.querySelector(".rm-p").style.opacity = ""; start(); R.msg(mark ? "Dilly moved. Put the star there on the map." : "The star moved. Where is the jar now?"); }, 1500);
        }
        if (mark) BP.piece(svg.querySelector(".rm-p"), { spots: ".rm-s", can: () => !R.over && !busy, drop: s => go(+s.dataset.k) }); else svg.querySelectorAll(".rm-b").forEach(el => el.addEventListener("click", () => go(+el.dataset.k))); keys(svg);
        start(); R.msg(say); R.helper(() => { const f = () => { if (!busy) go(want[n].k); if (!R.over && n < want.length) R.later(f, 1000); }; f(); });
        R.sol = { want: want.map(q => q.k), mark };
      }
    }
  });
})();
