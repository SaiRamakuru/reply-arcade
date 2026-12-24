/* Dill Dentist (Sprout, ages 4 to 6): scrub the teeth, learn what each tooth does, pick tooth-friendly snacks. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const KIND = {
    cut: { n: "front tooth", d: "M12 8h40q4 26-4 44-4 8-8-2l-8-14-8 14q-4 10-8 2Q8 34 12 8z", why: "Front teeth are flat and sharp, so they cut." },
    tear: { n: "pointy tooth", d: "M16 8h32q4 18-16 50Q12 26 16 8z", why: "Pointy teeth grip and tear." },
    grind: { n: "back tooth", d: "M6 18q6-14 14-6 6 6 12 0 6 6 12 0 8-8 14 6 2 24-6 38-6 6-8-6-4-8-12-8t-12 8q-2 12-8 6Q4 42 6 18z", why: "Back teeth are wide and bumpy, so they mash." }
  };
  const tooth = k => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="${KIND[k].d}" fill="#fff" stroke="${N}" stroke-width="4" stroke-linejoin="round"/></svg>`;
  const JOBS = [["🍎", "bite into an apple", "cut"], ["🥕", "snap a carrot stick", "cut"], ["🥪", "bite a sandwich", "cut"], ["🍖", "tear meat off a bone", "tear"], ["🍞", "rip a chewy crust", "tear"], ["🥜", "mash crunchy nuts", "grind"], ["🌽", "chew up corn", "grind"], ["🥣", "grind up cereal", "grind"]];
  const GOOD = [["🥕", "carrot"], ["🧀", "cheese"], ["🍎", "apple"], ["🥒", "cucumber"], ["🥛", "milk"], ["🥦", "broccoli"], ["🥚", "egg"], ["💧", "water"]], BAD = [["🍭", "lollipop"], ["🍬", "candy"], ["🥤", "soda"], ["🍩", "donut"], ["🍫", "chocolate"], ["🍪", "cookie"]];
  BP.run({
    key: "dden", title: "Dill Dentist", per: 4, grace: 1,
    how: [["🪥", "Rub the brush over the brown spots."], ["🦷", "Each tooth has a job. Pick the right one."], ["🥕", "Choose snacks that are kind to teeth."]],
    css: `.dd { cursor: grab; touch-action: none; } .dd [data-k] { touch-action: none; } .fm { fill: #fff; stroke: #CFE1EE; stroke-width: 1.5; opacity: .92; } .snk { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 14px; } .snk button { border: 4px solid #fff; background: #fff; border-radius: 18px; font: inherit; font-weight: 800; font-size: 16px; color: var(--navy); min-height: 104px; } .snk button span { display: block; font-size: 46px; line-height: 1.2; } .snk button[aria-pressed="true"] { border-color: var(--navy); background: #E4EFDC; } .job { text-align: center; font-size: 110px; line-height: 1.5; min-height: 200px; } .job small { display: block; font-size: 20px; font-weight: 800; padding-bottom: 14px; }`,
    round(R) {
      if (R.i === 0) return scrub(R);
      if (R.i === 2) return snacks(R);
      const jobs = BP.shuffle(JOBS, R.setRnd), first = jobs[0], j = R.i === 1 ? first : jobs.find(x => x[2] !== first[2]);
      R.stage.innerHTML = `<div class="job">${j[0]}<small>I want to ${j[1]}.</small></div>`;
      R.msg("Which tooth is best for this?");
      R.choices(["cut", "tear", "grind"].map(k => ({ v: k, label: KIND[k].n, html: tooth(k) })), v => v === j[2] ? R.win(KIND[v].why) : R.oops(`${KIND[v].why} We need a different one.`));
      R.helper(() => R.msg(`Use the ${KIND[j[2]].n}.`));
      R.sol = KIND[j[2]].n;
    }
  });
  function scrub(R) {
    const teeth = [], dirty = new Set(R.mix([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6));
    for (let k = 0; k < 10; k++) { const top = k < 5, x = 64 + (k % 5) * 43; teeth.push({ x, y: top ? 92 : 160, d: dirty.has(k) ? 1 : 0, r: R.rnd() }); }
    const svg = R.svg(340, 270, `<rect width="340" height="270" fill="#A9C79A"/><circle cx="70" cy="30" r="17" fill="#fff" stroke="${N}" stroke-width="4"/><circle cx="270" cy="30" r="17" fill="#fff" stroke="${N}" stroke-width="4"/><circle cx="74" cy="34" r="6" fill="${N}"/><circle cx="266" cy="34" r="6" fill="${N}"/><path d="M34 82q136-46 272 0 26 74-10 134-126 60-252 0-36-60-10-134z" fill="#C98A86" stroke="${N}" stroke-width="5"/><ellipse cx="170" cy="226" rx="74" ry="24" fill="#E3A79A"/>` +
      teeth.map((t, k) => `<g data-k="${k}" tabindex="0" role="button" aria-label="Tooth${t.d ? ", dirty" : ""}"><rect x="${t.x}" y="${t.y}" width="40" height="54" rx="12" fill="#fff" stroke="${N}" stroke-width="3.5"/><g class="gunk" opacity="${t.d}"><path d="M${t.x + 7} ${t.y + 12 + t.r * 8}q8-10 16 0t10 8q2 12-10 12t-14-6q-6-6-2-14z" fill="#B79A6A"/><circle cx="${t.x + 12 + t.r * 14}" cy="${t.y + 44}" r="4.5" fill="#B79A6A"/></g></g>`).join("") +
      `<g id="foam" pointer-events="none"></g><g id="brush" pointer-events="none"><rect x="-8" y="-11" width="46" height="22" rx="5" fill="#fff" stroke="${N}" stroke-width="3.5"/><path d="M2-11v22M12-11v22M22-11v22" stroke="#A8CFE8" stroke-width="4"/><rect x="36" y="-7" width="86" height="14" rx="7" fill="#F2B8A0" stroke="${N}" stroke-width="3.5"/></g>`, `class="scene dd"`);
    svg.style.touchAction = "none"; // the finger is the brush: it never scrolls the page
    const brush = svg.querySelector("#brush"), foam = svg.querySelector("#foam"); let puff = 0; let px = 0, py = 0, down = false, left = dirty.size;
    const at = (x, y) => brush.setAttribute("transform", `translate(${x - 15} ${y})`); at(180, 246);
    const clean = (k, by) => {
      const t = teeth[k]; if (t.d <= 0 || R.over) return;
      t.d = Math.max(0, t.d - by); svg.querySelector(`[data-k="${k}"] .gunk`).setAttribute("opacity", t.d.toFixed(2));
      if (t.d <= 0) { left--; BP.tone(620 + (6 - left) * 40, 0.12); svg.querySelector(`[data-k="${k}"]`).setAttribute("aria-label", "Clean tooth"); if (!left) R.win("All clean! Brush for two minutes, twice a day."); else if (left === 2) R.msg("Nearly there! Two more teeth."); }
    };
    const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 340 / r.width, (e.clientY - r.top) * 270 / r.height]; };
    const rub = (x, y) => { const m = Math.hypot(x - px, y - py); px = x; py = y; at(x, y); let on = false;
      teeth.forEach((t, k) => { if (x > t.x - 12 && x < t.x + 52 && y > t.y - 14 && y < t.y + 68) { on = true; clean(k, m / 90); } }); // the brush is wide: teeth beside it get clean too
      if (on && (puff += m) > 16) { puff = 0; const c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("cx", (x - 14 + Math.random() * 28).toFixed(1)); c.setAttribute("cy", (y - 12 + Math.random() * 24).toFixed(1)); c.setAttribute("r", (4 + Math.random() * 6).toFixed(1)); c.setAttribute("class", "fm"); foam.appendChild(c); if (foam.children.length > 26) foam.firstChild.remove(); BP.tone(230 + Math.random() * 50, 0.04, { type: "triangle", vol: .03 }); } };
    svg.addEventListener("pointerdown", e => { down = true; [px, py] = pt(e); at(px, py); try { svg.setPointerCapture(e.pointerId); } catch (x) {} });
    svg.addEventListener("pointermove", e => { if (!down) return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(q => rub(...pt(q))); }); // every bit of a fast rub counts
    ["pointerup", "pointercancel"].forEach(v => svg.addEventListener(v, () => { down = false; }));
    svg.querySelectorAll("[data-k]").forEach(g => { const f = () => clean(+g.dataset.k, 0.34); g.addEventListener("click", f); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
    svg.addEventListener("click", e => { const [x, y] = pt(e), k = teeth.findIndex(t => x > t.x && x < t.x + 40 && y > t.y && y < t.y + 54); if (k >= 0 && !e.target.closest("[data-k]")) clean(k, 0.34); });
    R.msg("Rub the brush over the dirty teeth!");
  }
  function snacks(R) {
    const g = R.mix(GOOD).slice(0, 3), list = R.mix([...g.map(x => [...x, 1]), ...R.mix(BAD).slice(0, 3).map(x => [...x, 0])]);
    R.stage.innerHTML = `<div class="snk">${list.map((f, k) => `<button type="button" data-k="${k}" aria-pressed="false"><span aria-hidden="true">${f[0]}</span>${f[1]}</button>`).join("")}</div>`;
    const bs = [...R.stage.querySelectorAll("button")];
    bs.forEach(b => b.addEventListener("click", () => { if (R.over) return; b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); BP.sfx.tap(); BP.say(list[+b.dataset.k][1]); R.settle(() => chosen().length === 3, eat, 1500); }));
    R.msg("Pick 3 snacks that are kind to teeth.");
    const chosen = () => bs.filter(b => b.getAttribute("aria-pressed") === "true").map(b => list[+b.dataset.k]);
    const eat = () => {
      const sel = chosen(), bad = sel.find(f => !f[2]);
      if (bad) return R.oops(`${bad[1][0].toUpperCase() + bad[1].slice(1)} is sugary. Sugar feeds the germs that make holes.`);
      if (sel.length < 3) return R.oops(`That's ${sel.length}. Find ${3 - sel.length} more.`);
      R.win("Sugary treats are for sometimes. These are for any time.");
    };
    R.button("Eat up", eat, "butter");
    R.helper(() => { bs.forEach(b => b.setAttribute("aria-pressed", list[+b.dataset.k][2] ? "true" : "false")); R.msg("These three. Now tap Eat up!"); });
    R.sol = () => bs.filter(b => list[+b.dataset.k][2]);
  }
})();
