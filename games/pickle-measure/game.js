/* Pickle Measure (Sprout, ages 4 to 6): line up cubes end to end to see how long a pickle is. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, U = 40, NUM = n => `${n} ${n === 1 ? "cube" : "cubes"}`;
  const cube = k => `<rect x="0" y="0" width="${U}" height="${U}" rx="6" fill="${k % 2 ? "#F2B8A0" : "#F6DE8D"}" stroke="${N}" stroke-width="3"/><path d="M7 9h${U - 14}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  // a long pickle lying down from x to x + w
  const long = (x, y, w, c, h) => { h = h || 38; const t = y + h / 2, e = x + w - 34; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${c}" stroke="${N}" stroke-width="3.5"/>${Array.from({ length: Math.max(1, Math.floor((w - 60) / 24)) }, (_, k) => `<circle cx="${x + 20 + k * 24}" cy="${t + (k % 2 ? 7 : -6)}" r="2.6" fill="#6E9163"/>`).join("")}<circle cx="${e}" cy="${t - 4}" r="3" fill="${N}"/><circle cx="${e + 15}" cy="${t - 4}" r="3" fill="${N}"/><path d="M${e + 3} ${t + 5}q4.500 5 9 0" fill="none" stroke="${N}" stroke-width="2.6" stroke-linecap="round"/>`; };
  BP.run({
    key: "mms", title: "Pickle Measure", per: 4, grace: 2,
    how: [["🧊", "Tap the box to lay a cube under the pickle."], ["👉", "Cubes must touch, with no gaps. Tap a cube to push it snug."], ["🔢", "Stop when the cubes reach the end, then tap Done."]],
    css: `.cb, .bx, .wh { cursor: pointer; }`,
    round(R) {
      const L = R.level, rows = [], big = L > 1 ? 1 : 0; let svg, cur = 0, busy = false, phase = "lay";
      if (R.i === 0) rows.push({ len: R.int(3, 4) + big, x: 40 }); if (R.i === 1) rows.push({ len: R.int(4, 5) + big, x: 40 });
      if (R.i === 2) { const a = R.int(3, 4) + big, two = [{ len: a, x: 40 + U * 1.4 }, { len: a + 1, x: 40 }]; rows.push(...(R.rnd() < .5 ? two : two.reverse())); }
      const COLS = ["#A9C79A", "#C3D3A2"], top = k => (rows.length > 1 ? [22, 118][k] : 104), end = r => r.x + r.len * U;
      rows.forEach(r => { r.c = []; });
      if (R.i === 1) { const r = rows[0], m = r.len - (r.len > 4 ? 2 : 1), gap = (r.len - m) * U / (m - 1); r.c = Array.from({ length: m }, (_, k) => ({ x: r.x + k * (U + gap) })); if (L > 1 && m > 2) r.c[1].x = r.x + U * .6; }
      const wall = `<rect width="340" height="300" fill="#DCEBF5"/><path d="M0 40h340M0 86h340M0 132h340M0 178h340" stroke="#CBDFEC" stroke-width="3"/>`, shelf = `<rect x="196" y="58" width="126" height="9" rx="3" fill="#C9A98A" stroke="${N}" stroke-width="3"/><path d="M212 67v10M306 67v10" stroke="${N}" stroke-width="4" stroke-linecap="round"/><path d="M224 40q-14-6-13-22 14 2 13 22zM224 40q2-18 18-20 0 16-18 20z" fill="#A9C79A" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M211 38h26l-4 20h-18z" fill="#D9776C" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><rect x="258" y="24" width="38" height="34" rx="5" fill="#CCBFDD" stroke="${N}" stroke-width="3"/><path d="M264 24v-9h26v9" fill="#fff" stroke="${N}" stroke-width="3"/>`, bench = `<path d="M0 218h340v82H0z" fill="#E0C49C"/><path d="M0 218h340" stroke="${N}" stroke-width="4"/><path d="M20 240h90M250 282h70M30 284h60" stroke="#CDAE82" stroke-width="3" stroke-linecap="round"/>`;
      const snug = r => r.c.every((c, k) => Math.abs(c.x - (r.x + k * U)) < 1);
      function draw() {
        svg.querySelector("#rows").innerHTML = rows.map((r, j) => { const y = top(j); return `<g class="row" data-j="${j}"><rect x="0" y="${y - 6}" width="340" height="94" fill="transparent"/><path d="M${r.x - 7} ${y + 84}h${Math.min(300 - r.x + 34, 334 - r.x)}" stroke="${N}" stroke-width="5" stroke-linecap="round"/><g class="wh" ${phase === "pick" ? `tabindex="0" role="button" aria-label="Pickle ${j + 1}"` : ""} data-j="${j}">${long(r.x, y, r.len * U, COLS[j])}</g><path d="M${r.x} ${y + 20}v62M${end(r)} ${y + 20}v62" stroke="${N}" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>${r.c.map((c, k) => `<g class="cb" data-j="${j}" data-k="${k}" tabindex="0" role="button" aria-label="cube ${k + 1}"><g class="in" transform="translate(${c.x} ${y + 42})">${cube(k)}${c.on ? `<text x="${U / 2}" y="31" text-anchor="middle" font-size="24" font-weight="800" fill="${N}">${k + 1}</text>` : ""}</g></g>`).join("")}</g>`; }).join("");
        svg.querySelectorAll(".cb").forEach(el => { key(el); const act = () => { if (phase === "lay" && !busy) touch(rows[+el.dataset.j], +el.dataset.k); }; BP.piece(el, { spots: ".row", can: () => phase === "lay" && !R.over && !busy, tap: () => { act(); return true; }, drop: act }); });
        svg.querySelectorAll(".wh").forEach(el => { key(el); el.addEventListener("click", () => { if (phase === "pick" && !R.over) pick(+el.dataset.j); }); });
      }
      const key = el => el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
      const all = () => !busy && phase === "lay" && rows.every(r => r.c.length === r.len && snug(r)); // measured from end to end: that is the answer
      function touch(r, k) { // push a cube snug, or lift the last one off
        const to = r.x + k * U, c = r.c[k];
        if (Math.abs(c.x - to) > 1) { if (r.c.slice(0, k).some((q, i) => Math.abs(q.x - (r.x + i * U)) > 1)) return R.msg("Start with the cube nearest the line."); c.x = to; BP.sfx.pop(); draw(); R.settle(all, done); if (snug(r) && r.c.length < r.len) R.msg("Snug! Now add cubes to reach the end."); return; }
        if (k === r.c.length - 1) { r.c.pop(); BP.sfx.tap(); draw(); } else BP.sfx.tap();
      }
      function add() {
        if (R.over || busy || phase !== "lay") return; const r = rows[cur];
        if (!snug(r)) return R.msg("First push the cubes together."); if (r.c.length > r.len || (rows.length > 1 && r.c.length >= r.len)) return R.msg("That's plenty of cubes. Tap Done.");
        r.c.push({ x: r.x + r.c.length * U }); BP.tone(330 + r.c.length * 40, .12, { type: "triangle" }); draw();
        if (rows.length > 1 && r.c.length === r.len && !cur) { cur = 1; R.msg("Now measure the other one."); }
        R.settle(all, done);
      }
      function done() {
        if (busy || phase !== "lay") return; const r = rows.find(q => q.c.length !== q.len || !snug(q)) || rows[0];
        if (!snug(r)) return R.oops("The cubes must touch. Push them together.");
        if (r.c.length < r.len) return R.oops("The cubes stop too soon. Add one more."); if (r.c.length > r.len) return R.oops("That goes past the end. Take one cube off.");
        busy = true; let t = 0; const all = rows.flatMap(q => q.c.map((c, k) => [c, k + 1]));
        all.forEach(([c, k], j) => R.later(() => { c.on = 1; draw(); BP.tone(330 + k * 40, .12, { type: "triangle" }); BP.say(String(k)); }, t = 300 + j * 480));
        R.later(() => { busy = false; if (rows.length === 1) return R.win(`This pickle is ${NUM(r.len)} long.`); phase = "pick"; R.ctl.innerHTML = ""; draw(); R.msg("Which pickle is longer? Tap it."); const w = rows[0].len > rows[1].len ? 0 : 1; R.want = w; R.button("Say it again", () => BP.say("Which pickle is longer? Tap it."), "quiet"); R.helper(() => pick(w)); }, t + 700);
      }
      function pick(j) { const o = rows[1 - j].len; if (rows[j].len > o) R.win(`${NUM(rows[j].len)} is longer than ${NUM(o)}.`); else R.oops("Count its cubes. The other one has more."); }
      if (R.i === 3) return grow();
      svg = R.svg(340, 300, wall + (rows.length < 2 ? shelf : "") + bench + `<g id="rows"></g><g class="bx" tabindex="0" role="button" aria-label="Box of cubes"><rect x="90" y="224" width="160" height="74" fill="transparent"/>${[0, 1, 2].map(k => `<g transform="translate(${112 + k * 40} ${224 + (k % 2) * 4})">${cube(k)}</g>`).join("")}<path d="M98 250h144l-8 44H106z" fill="#A8CFE8" stroke="${N}" stroke-width="4" stroke-linejoin="round"/><path d="M170 262v20M160 272h20" stroke="${N}" stroke-width="5" stroke-linecap="round"/></g>`);
      const bx = svg.querySelector(".bx"); bx.addEventListener("click", add); key(bx); draw();
      R.msg(["Lay cubes from end to end. How long is the pickle?", "Oh no, gaps! Tap the cubes to push them together.", "Measure both pickles with cubes."][R.i]);
      R.button("Done", done, "butter");
      R.helper(() => { rows.forEach(r => { r.c = Array.from({ length: r.len }, (_, k) => ({ x: r.x + k * U })); }); draw(); R.msg("Like this. Now tap Done."); });
      R.sol = rows; R.busy = () => busy;
      function grow() { // the other way round: make a pickle that long
        const at = L > 1 ? 1 : 0, want = R.int(3, 5) + (L > 1 && R.rnd() < .5 ? 1 : 0), goal = Math.min(want, 7 - at), M = 7, X = 30; let n = goal === 2 ? 3 : 2;
        const paint = () => { svg.querySelector("#g").innerHTML = long(X + at * U, 92, n * U, COLS[0], 46) + `<path d="M${X + (at + n) * U} 84v98" stroke="${N}" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/><g transform="translate(${X + (at + n) * U} 115)"><circle r="17" fill="#fff" stroke="${N}" stroke-width="3.5"/><path d="M-9 0h18M4-6l6 6-6 6M-4-6l-6 6 6 6" fill="none" stroke="${N}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`; };
        svg = R.svg(340, 300, wall + shelf + bench + `<path d="M22 184h296" stroke="${N}" stroke-width="5" stroke-linecap="round"/>${Array.from({ length: M }, (_, k) => `<g class="cb" data-k="${k}" tabindex="0" role="button" aria-label="cube ${k + 1}"><rect x="${X + k * U}" y="80" width="${U}" height="106" fill="transparent"/><g transform="translate(${X + k * U} 142)">${cube(k)}</g></g>`).join("")}<g id="g" pointer-events="none"></g><rect x="${156 - goal * 13}" y="234" width="${28 + goal * 26}" height="50" rx="10" fill="#FFFDF8" stroke="${N}" stroke-width="3"/><g transform="translate(${170 - goal * 13} 246)">${Array.from({ length: goal }, (_, k) => `<g transform="translate(${k * 26} 0) scale(.65)">${cube(k)}</g>`).join("")}</g>`);
        const set = k => { k = Math.max(1, Math.min(M - at, k)); if (R.over || k === n) return; n = k; BP.tone(300 + n * 40, .1, { type: "triangle" }); paint(); R.settle(() => n === goal, () => R.win(at ? "Count from where the pickle starts." : `This pickle is ${NUM(goal)} long.`)); };
        svg.querySelectorAll(".cb").forEach(el => { key(el); el.addEventListener("click", () => set(+el.dataset.k + 1 - at)); });
        let on = false; const mv = e => { if (!on) return; const b = svg.getBoundingClientRect(); set(Math.round(((e.clientX - b.left) * 340 / b.width - X) / U) - at); };
        svg.style.touchAction = "none"; svg.addEventListener("pointerdown", e => { on = true; }); svg.addEventListener("pointermove", mv); const off = () => { on = false; }; window.addEventListener("pointerup", off); R.clean(() => window.removeEventListener("pointerup", off));
        paint(); R.msg(`Pull the pickle until it is ${NUM(goal)} long.`); R.sol = goal + at; R.grow = 1;
        R.button("Done", () => n === goal ? R.win(at ? "Count from where the pickle starts." : `This pickle is ${NUM(goal)} long.`) : R.oops(`That's ${n}. ${n < goal ? "Make it longer." : "Make it shorter."}`), "butter");
        R.helper(() => { set(goal); R.msg("Like this. Now tap Done."); });
      }
    }
  });
})();
