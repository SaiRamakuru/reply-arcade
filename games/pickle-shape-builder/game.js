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
  BP.run({
    key: "psb", title: "Pickle Shape Builder", per: 3, grace: 2,
    how: [["👀", "The dashed outlines are waiting for shapes."], ["👆", "Drag a shape onto its match, or tap it and then tap the spot."], ["🖼️", "Fill every outline to finish the picture."]],
    css: `.slot { cursor: pointer; } .slot.next { fill: #FFF6D2; } .pc { cursor: grab; }`,
    round(R) {
      const bank = [EASY, MID, HARD][R.i], name = R.pick(Object.keys(bank)), parts = bank[name], label = { icecream: "ice cream" }[name] || name;
      const st = `stroke="${N}" stroke-width="3.5" stroke-linejoin="round"`;
      const order = R.mix(parts.map((p, k) => k)), per = parts.length > 6 ? Math.ceil(parts.length / 2) : parts.length, rows = parts.length > 6 ? 2 : 1, cell = 330 / per;
      const thumb = (k, j) => { const [t, , , w, h, c, d] = parts[k], m = Math.min((cell - 12) / w, 50 / h, 1), W = w * m, H = h * m, cx = 5 + cell * (j % per + .5), cy = 256 + Math.floor(j / per) * 58; return `<g class="pc" data-t="${t}" tabindex="0" role="button" aria-label="${NAME[t]} piece"><rect x="${cx - cell / 2 + 1}" y="${cy - 28}" width="${cell - 2}" height="56" fill="transparent"/><path d="${path(t, cx - W / 2, cy - H / 2, W, H, d)}" fill="${c}" ${st}/></g>`; };
      const svg = R.svg(340, 230 + rows * 58, `<rect x="0" y="224" width="340" height="${rows * 58 + 6}" fill="#fff"/>` +
        parts.map(([t, x, y, w, h, , d], k) => `<path class="slot" data-k="${k}" tabindex="0" role="button" aria-label="empty ${NAME[t]} spot" d="${path(t, x, y, w, h, d)}" fill="#EEF6FA" stroke="${N}" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round"/>`).join("") +
        order.map(thumb).join(""));
      let left = parts.length;
      const fill = (slot, el) => {
        const k = +slot.dataset.k, p = parts[k];
        if (slot.dataset.done || el.dataset.t !== p[0]) {
          if (slot.dataset.done) return;
          R.oops(`That's ${BP.an(NAME[el.dataset.t])}. It needs ${HINT[el.dataset.t]}.`); return;
        }
        slot.dataset.done = "1"; slot.setAttribute("fill", p[5]); slot.removeAttribute("stroke-dasharray"); slot.setAttribute("stroke-width", "3.5"); slot.style.pointerEvents = "none"; slot.removeAttribute("tabindex");
        el.remove(); left--; BP.tone(440 + (parts.length - left) * 45, 0.14, { type: "triangle" });
        if (left) R.msg(INFO[p[0]]); else R.win(`You built ${BP.an(label)} from ${parts.length} shapes.`);
      };
      const free = t => [...svg.querySelectorAll(".slot")].reverse().find(q => !q.dataset.done && parts[+q.dataset.k][0] === t);
      svg.querySelectorAll(".pc").forEach(el => {
        BP.piece(el, { spots: ".slot", can: () => !R.over, drop: (slot, e) => {
          // small shapes can sit on top of big ones: if the big one under the finger is wrong but its match is touching, use the match
          if (slot.dataset.done || parts[+slot.dataset.k][0] !== e.dataset.t) { const q = parts[+slot.dataset.k], m = free(e.dataset.t), z = m && parts[+m.dataset.k]; if (z && slot.dataset.done && z[1] < q[1] + q[3] && z[1] + z[3] > q[1] && z[2] < q[2] + q[4] && z[2] + z[4] > q[2]) slot = m; }
          fill(slot, e);
        } });
        el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
      });
      svg.querySelectorAll(".slot").forEach(el => el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }));
      R.msg(`Build the ${label}! Match each shape.`);
      R.helper(() => { const el = svg.querySelector(".pc"); const q = free(el.dataset.t); fill(q, el); });
    }
  });
})();
