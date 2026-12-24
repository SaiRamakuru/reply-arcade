/* Pickle Shape Builder (Sprout, ages 4 to 6): put each shape on its matching outline and a picture appears. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const INFO = { circle: "Circle. No corners at all.", square: "Square. 4 sides, all the same.", rect: "Rectangle. 4 sides, 2 long and 2 short.", tri: "Triangle. 3 sides and 3 corners.", semi: "Half circle. One flat side.", oval: "Oval. A squashed circle.", hex: "Hexagon. 6 sides.", diamond: "Diamond. 4 sides on its tip.", trap: "Trapezoid. 4 sides, like a boat." };
  const NAME = { circle: "circle", square: "square", rect: "rectangle", tri: "triangle", semi: "half circle", oval: "oval", hex: "hexagon", diamond: "diamond", trap: "trapezoid" };
  const HINT = { circle: "a round spot", square: "a spot with 4 sides the same", rect: "a long spot with 4 sides", tri: "a spot with 3 corners", semi: "a spot with one flat side", oval: "a squashed round spot", hex: "a spot with 6 sides", diamond: "a spot that stands on its tip", trap: "a spot shaped like a boat" };
  function path(t, x, y, w, h, d) {
    const r = p => "M" + p.map(q => (x + q[0] * w).toFixed(1) + " " + (y + q[1] * h).toFixed(1)).join("L") + "z";
    if (t === "circle" || t === "oval") return `M${x} ${y + h / 2}a${w / 2} ${h / 2} 0 1 0 ${w} 0a${w / 2} ${h / 2} 0 1 0 ${-w} 0z`;
    if (t === "square" || t === "rect") return r([[0, 0], [1, 0], [1, 1], [0, 1]]);
    if (t === "tri") return r({ up: [[.5, 0], [1, 1], [0, 1]], down: [[0, 0], [1, 0], [.5, 1]], left: [[0, .5], [1, 0], [1, 1]], right: [[0, 0], [1, .5], [0, 1]] }[d || "up"]);
    if (t === "semi") return d === "down" ? `M${x} ${y}h${w}a${w / 2} ${h} 0 0 1 ${-w} 0z` : `M${x} ${y + h}h${w}a${w / 2} ${h} 0 0 0 ${-w} 0z`;
    if (t === "hex") return r([[.25, 0], [.75, 0], [1, .5], [.75, 1], [.25, 1], [0, .5]]);
    if (t === "diamond") return r([[.5, 0], [1, .5], [.5, 1], [0, .5]]);
    if (t === "trap") return r([[0, 0], [1, 0], [.78, 1], [.22, 1]]);
  }
  const G = "#A9C79A", S = "#A8CFE8", B = "#F6DE8D", C = "#F2B8A0", L = "#CCBFDD";
  // each piece: type, x, y, w, h, color, direction. Drawn in this order, back to front, in a 340 x 220 scene.
  const EASY = {
    house: [["square", 115, 95, 110, 110, B], ["tri", 100, 25, 140, 70, C], ["rect", 152, 145, 36, 60, S], ["circle", 150, 105, 40, 34, "#fff"]],
    fish: [["tri", 215, 65, 75, 90, C, "left"], ["oval", 70, 55, 170, 110, S], ["circle", 98, 88, 26, 26, "#fff"], ["semi", 130, 30, 60, 28, B]],
    tree: [["rect", 154, 150, 32, 56, "#C9A98A"], ["tri", 95, 80, 150, 76, G], ["circle", 262, 22, 52, 52, B], ["diamond", 156, 34, 28, 46, C]],
    icecream: [["tri", 120, 105, 100, 105, B, "down"], ["semi", 112, 45, 116, 60, C], ["circle", 156, 18, 30, 30, "#D9776C"], ["oval", 20, 150, 70, 40, S]]
  };
  const MID = {
    rocket: [["tri", 92, 120, 44, 66, C, "left"], ["tri", 204, 120, 44, 66, C, "right"], ["rect", 130, 70, 80, 116, S], ["tri", 130, 14, 80, 56, B], ["circle", 150, 92, 40, 40, "#fff"], ["trap", 146, 188, 48, 22, L]],
    boat: [["trap", 60, 150, 220, 52, C], ["rect", 162, 34, 12, 116, "#C9A98A"], ["tri", 178, 42, 80, 100, B, "right"], ["circle", 22, 18, 48, 48, B], ["semi", 80, 122, 60, 28, S], ["oval", 270, 20, 58, 28, "#fff"]],
    truck: [["rect", 40, 66, 160, 100, G], ["square", 204, 92, 74, 74, S], ["rect", 220, 102, 44, 26, "#fff"], ["circle", 66, 146, 50, 50, L], ["circle", 212, 146, 50, 50, L], ["diamond", 100, 92, 40, 46, B]]
  };
  const HARD = {
    robot: [["square", 120, 84, 100, 92, S], ["rect", 136, 28, 68, 48, G], ["circle", 146, 40, 18, 18, "#fff"], ["circle", 176, 40, 18, 18, "#fff"], ["rect", 76, 96, 40, 20, B], ["rect", 224, 96, 40, 20, B], ["hex", 148, 108, 44, 40, C], ["trap", 126, 180, 88, 28, L]],
    castle: [["rect", 40, 84, 60, 122, L], ["rect", 240, 84, 60, 122, L], ["square", 112, 104, 116, 102, B], ["tri", 34, 28, 72, 54, C], ["tri", 234, 28, 72, 54, C], ["semi", 146, 160, 48, 46, S], ["diamond", 154, 114, 32, 38, "#fff"]],
    train: [["rect", 40, 90, 130, 76, G], ["square", 172, 50, 92, 116, C], ["circle", 56, 152, 46, 46, B], ["circle", 116, 152, 46, 46, B], ["circle", 196, 152, 46, 46, B], ["trap", 62, 48, 40, 40, S], ["square", 196, 66, 44, 40, "#fff"], ["tri", 266, 130, 42, 36, S, "right"]]
  };
  /* pictures made up on the spot: the same idea every time, other shapes, sizes and colors. small: 4 or 5 shapes, big: 6 to 8 */
  const TINT = [G, S, B, C, L, "#C4DDB9", "#E3A79A"];
  function make(R, big) {
    const c = R.mix(TINT), p = R.pick, k = R.int.bind(R), W = "#fff", one = (...a) => R.pick(a), sun = [["circle", 12, 12, 44, 44, B]], cloud = [["oval", 268, 14, 62, 30, W]], extra = () => one(sun, cloud);
    const inn = (x, y, z, col) => [one("circle", "square", "diamond", "hex"), x, y, z, z, col];
    const KIND = {
      house() { const w = k(100, 140), h = k(90, 108), x = 170 - w / 2, y = 210 - h; return [["rect", x, y, w, h, c[0]], [one("tri", "semi"), x - 14, y - 66, w + 28, 66, c[1]], one(["rect", 176, 154, 34, 56, c[2]], ["semi", 172, 160, 46, 50, c[2], "up"]), inn(x + 14, y + 16, 36, W), ...(big ? [["rect", x + w - 34, y - 78, 18, 46, c[3]], ...sun, ["tri", 14, 120, 60, 90, "#A9C79A"]] : [])]; },
      fish() { const w = k(130, 170), h = k(86, 112), y = 112 - h / 2, d = one("oval", "hex", "diamond"); return [["tri", 48 + w, 72, 70, 80, c[1], "left"], [d, 66, y, w, h, c[0]], ["circle", 66 + w * .24, 92, 24, 24, W], [one("semi", "tri"), 66 + w / 2 - 28, y - 22, 56, 30, c[2]], ...(big ? [["semi", 66 + w / 2 - 22, y + h - 6, 44, 26, c[2], "down"], ["circle", 22, 40, 26, 26, S], ["circle", 34, 8, 18, 18, S]] : [])]; },
      robot() { const w = k(84, 116), hw = k(60, 84), x = 170 - w / 2, e = one("circle", "square", "diamond"); return [["rect", x, 88, w, 86, c[0]], [one("square", "rect", "hex", "oval"), 170 - hw / 2, 24, hw, 58, c[1]], [e, 170 - 26, 40, 20, 20, W], [e, 170 + 6, 40, 20, 20, W], ...(big ? [["rect", x - 42, 98, 38, 20, c[2]], ["rect", x + w + 4, 98, 38, 20, c[2]], inn(150, 108, 40, c[3]), ["trap", x + 8, 178, w - 16, 30, c[4]]] : [])]; },
      flower() { const z = k(44, 56), e = one("circle", "diamond", "square", "hex"), o = 34; return [["rect", 163, 110, 14, 100, "#8DB87A"], [e, 170 - z / 2, 70 - o - z / 2, z, z, c[0]], [e, 170 - z / 2, 70 + o - z / 2, z, z, c[0]], [e, 170 - o - z / 2 - 4, 70 - z / 2, z, z, c[0]], [e, 170 + o + 4 - z / 2, 70 - z / 2, z, z, c[0]], ...(big ? [["circle", 150, 50, 40, 40, c[1]], ["oval", 182, 150, 62, 30, "#A9C79A"], ["tri", 100, 146, 58, 40, "#A9C79A", "right"]] : [])].slice(big ? 0 : 0, big ? 8 : 5); },
      boat() { const h = one("trap", "semi"), w = k(170, 220), sl = k(90, 112), r = one("left", "right"); return [[h, 170 - w / 2, 150, w, 54, c[0], h === "semi" ? "down" : undefined], ["rect", 164, 22, 12, 128, "#C9A98A"], ["tri", r === "right" ? 180 : 160 - 78, 34, 78, sl, c[1], r], ...extra(), ...(big ? [["tri", r === "right" ? 104 : 180, 66, 56, sl - 32, c[2], r === "right" ? "left" : "right"], inn(118, 160, 28, W), inn(194, 160, 28, W)] : [])]; },
      rocket() { const w = k(66, 88), x = 170 - w / 2; return [["rect", x, 72, w, 100, c[0]], [one("tri", "semi"), x, 20, w, 52, c[1]], ["tri", x - 42, 112, 42, 60, c[2], "left"], ["tri", x + w, 112, 42, 60, c[2], "right"], inn(150, 88, 40, W), ...(big ? [["trap", 170 - w / 2 + 6, 174, w - 12, 14, c[3]], ["tri", 152, 190, 36, 28, B, "down"], ["circle", 262, 24, 40, 40, c[4]]] : [])]; },
      cat() { const w = k(120, 144), x = 170 - w / 2, h = k(104, 120), y = 200 - h, e = one("circle", "oval"); return [["tri", x + 4, y - 34, 46, 56, c[0]], ["tri", x + w - 50, y - 34, 46, 56, c[0]], [e, x, y, w, h, c[0]], ["tri", 158, y + h * .54, 24, 18, C, "down"], ...(big ? [["circle", 170 - 40, y + h * .28, 24, 24, W], ["circle", 170 + 16, y + h * .28, 24, 24, W], ["semi", 146, y + h * .76, 48, 16, c[1], "down"]] : [["diamond", 158, y + 12, 24, 24, c[1]]])]; },
      butterfly() { const a = one("circle", "hex", "square"), z = k(66, 84), b = one("circle", "diamond"), q = k(46, 58); return [["oval", 158, 44, 24, 136, c[3]], [a, 152 - z, 34, z, z, c[0]], [a, 188, 34, z, z, c[0]], [b, 152 - q, 40 + z, q, q, c[1]], [b, 188, 40 + z, q, q, c[1]], ...(big ? [["diamond", 152 - z / 2 - 14, 34 + z / 2 - 14, 28, 28, W], ["diamond", 188 + z / 2 - 14, 34 + z / 2 - 14, 28, 28, W], ["circle", 152, 12, 36, 36, c[3]]] : [])]; },
      truck() { const w = k(130, 160), z = k(44, 52), ld = one("tri", "semi", "square"); return [["rect", 44, 80, w, 82, c[0]], ["square", 50 + w, 90, 72, 72, c[1]], ["circle", 66, 144, z, z, c[2]], ["circle", 62 + w, 144, z, z, c[2]], ...(big ? [["rect", 62 + w, 100, 44, 26, W], [ld, 74, 32, 62, 46, c[3]], inn(44 + w / 2 - 20, 96, 40, c[4])] : [["semi", 74, 40, 70, 38, c[3]]])]; }
    };
    const name = R.pick(Object.keys(KIND)); return [name, KIND[name]().map(q => q.map(v => typeof v === "number" ? Math.round(v) : v))];
  }
  BP.run({
    key: "psb", title: "Pickle Shape Builder", per: 3, grace: 2,
    how: [["👀", "The dashed outlines are waiting for shapes."], ["👆", "Drag a shape onto its match. It snaps into place."], ["🖼️", "Fill every outline to finish the picture."]],
    css: `.slot { cursor: pointer; } .slot.over { fill: #FFF1B8; stroke-width: 6; stroke-dasharray: none; }`,
    round(R) {
      const n = R.i + (R.level > 1 ? 1 : 0), bank = [EASY, MID, HARD][Math.min(2, n)], [name, parts] = R.rnd() < .25 ? (q => [q, bank[q]])(R.pick(Object.keys(bank))) : make(R, n > 0), label = { icecream: "ice cream" }[name] || name;
      R.id = name + parts.map(p => p.join()).join("|"); const st = `stroke="${N}" stroke-width="3.5" stroke-linejoin="round"`;
      const order = R.mix(parts.map((p, k) => k)), per = parts.length > 4 ? Math.ceil(parts.length / 2) : parts.length, rows = parts.length > 4 ? 2 : 1, cell = 330 / per, tall = 72; // big pieces, two rows when there are many
      const thumb = (k, j) => { const [t, , , w, h, c, d] = parts[k], m = Math.min((cell - 14) / w, 60 / h, 1.4), W = w * m, H = h * m, cx = 5 + cell * (j % per + .5), cy = 264 + Math.floor(j / per) * tall; return `<g class="pc" data-t="${t}" tabindex="0" role="button" aria-label="${NAME[t]} piece"><rect x="${cx - cell / 2 + 1}" y="${cy - tall / 2}" width="${cell - 2}" height="${tall}" fill="transparent"/><path d="${path(t, cx - W / 2, cy - H / 2, W, H, d)}" fill="${c}" ${st}/></g>`; };
      const svg = R.svg(340, 230 + rows * tall, `<rect x="0" y="224" width="340" height="${rows * tall + 6}" fill="#fff"/>` +
        parts.map(([t, x, y, w, h, , d], k) => `<path class="slot" data-k="${k}" tabindex="0" role="button" aria-label="empty ${NAME[t]} spot" d="${path(t, x, y, w, h, d)}" fill="#EEF6FA" stroke="${N}" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round"/>`).join("") +
        order.map(thumb).join(""));
      let left = parts.length;
      const fill = (slot, el) => {
        const k = +slot.dataset.k, p = parts[k];
        if (slot.dataset.done) return;
        if (el.dataset.t !== p[0]) {
          R.oops(`That's ${BP.an(NAME[el.dataset.t])}. It needs ${HINT[el.dataset.t]}.`); return;
        }
        slot.dataset.done = "1"; slot.setAttribute("fill", p[5]); slot.removeAttribute("stroke-dasharray"); slot.setAttribute("stroke-width", "3.5"); slot.style.pointerEvents = "none"; slot.removeAttribute("tabindex");
        el.remove(); left--; BP.tone(440 + (parts.length - left) * 45, 0.14, { type: "triangle" });
        if (left) R.msg(INFO[p[0]]); else R.win(`You built ${BP.an(label)} from ${parts.length} shapes.`);
      };
      const free = t => [...svg.querySelectorAll(".slot")].reverse().find(q => !q.dataset.done && parts[+q.dataset.k][0] === t);
      svg.querySelectorAll(".pc").forEach(el => {
        BP.piece(el, { spots: ".slot", can: () => !R.over, fits: (slot, e) => !slot.dataset.done && parts[+slot.dataset.k][0] === e.dataset.t, lift: e => BP.say(NAME[e.dataset.t]), drop: (slot, e) => fill(slot, e) });
        el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
      });
      svg.querySelectorAll(".slot").forEach(el => el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }));
      R.msg(`Build the ${label}! Match each shape.`);
      R.helper(() => { const el = svg.querySelector(".pc"); const q = free(el.dataset.t); fill(q, el); });
    }
  });
})();
