/* Dill Dentist (Sprout, ages 4 to 6): patients come in one after another for a whole visit. Spray out the food, swish and spit, pick a toothpaste,
   use a blob the size of a pea, scrub, spit, and check with the mirror. In between: which tooth does which job, and which snacks are kind.
   Where the facts come from (read Dec 24, 2026): a pea-sized amount for ages 3 to 6, and spit it out, don't swallow it: cdc.gov "About Fluoride";
   two minutes, twice a day, small circles, spit and don't rinse after brushing: nhs.uk "Children's teeth"; clean between the teeth every day, before
   or after brushing, a water flosser is one way, and a grown-up does it at first: mouthhealthy.org (American Dental Association) "Flossing". */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, ln = (w, x) => `stroke="${N}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x || ""}`;
  const KIND = {
    cut: { n: "front tooth", d: "M12 8h40q4 26-4 44-4 8-8-2l-8-14-8 14q-4 10-8 2Q8 34 12 8z", why: "Front teeth are flat and sharp, so they cut." },
    tear: { n: "pointy tooth", d: "M16 8h32q4 18-16 50Q12 26 16 8z", why: "Pointy teeth grip and tear." },
    grind: { n: "back tooth", d: "M6 18q6-14 14-6 6 6 12 0 6 6 12 0 8-8 14 6 2 24-6 38-6 6-8-6-4-8-12-8t-12 8q-2 12-8 6Q4 42 6 18z", why: "Back teeth are wide and bumpy, so they mash." }
  };
  const tooth = k => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="${KIND[k].d}" fill="#fff" ${ln(4)}/></svg>`;
  const JOBS = [["🍎", "bite into an apple", "cut"], ["🥕", "snap a carrot stick", "cut"], ["🥪", "bite a sandwich", "cut"], ["🍐", "bite into a pear", "cut"], ["🍕", "bite off some pizza", "cut"], ["🥒", "crunch through a cucumber", "cut"], ["🍓", "bite a strawberry in two", "cut"],
    ["🍖", "tear meat off a bone", "tear"], ["🍞", "rip a chewy crust", "tear"], ["🥯", "pull a bite off a bagel", "tear"], ["🍗", "tear a bite of chicken", "tear"], ["🥖", "tear some crusty bread", "tear"],
    ["🥜", "mash crunchy nuts", "grind"], ["🌽", "munch on some corn", "grind"], ["🥣", "grind up cereal", "grind"], ["🍚", "munch on some rice", "grind"], ["🥦", "mash some broccoli", "grind"], ["🍿", "crunch up popcorn", "grind"]];
  const GOOD = [["🥕", "carrot"], ["🧀", "cheese"], ["🍎", "apple"], ["🥒", "cucumber"], ["🥛", "milk"], ["🥦", "broccoli"], ["🥚", "egg"], ["💧", "water"], ["🍐", "pear"], ["🫑", "pepper"]], BAD = [["🍭", "lollipop"], ["🍬", "candy"], ["🥤", "soda"], ["🍩", "donut"], ["🍫", "chocolate"], ["🍪", "cookie"], ["🧁", "cupcake"]];
  /* the waiting room: a color, something on top, something on the skin */
  const leafy = (x, y, r, c) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 4q-13-12 0-32 13 20 0 32z" fill="${c}" ${ln(4)}/>`;
  const WHO = [
    { n: "Gil the gherkin", c: "#A9C79A", top: leafy(170, 24, 24, "#7FA372"), skin: `<g fill="#7FA372"><circle cx="48" cy="150" r="5"/><circle cx="296" cy="128" r="5"/><circle cx="286" cy="236" r="6"/><circle cx="60" cy="246" r="5"/></g>` },
    { n: "Tilly the tomato", c: "#E39B8A", top: leafy(170, 28, 0, "#7FA372") + leafy(170, 28, 58, "#7FA372") + leafy(170, 28, -58, "#7FA372"), skin: `<path d="M44 120q4-34 32-52" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>` },
    { n: "Pip the pea", c: "#C4DDB9", top: `<path d="M170 28q-2-22 16-20 12 4 4 14" fill="none" ${ln(5)}/>`, skin: `<path d="M44 128q2-36 28-56" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>` },
    { n: "Cora the carrot", c: "#EDBB85", top: leafy(170, 28, 0, "#8DB87A") + leafy(162, 28, -30, "#8DB87A") + leafy(178, 28, 30, "#8DB87A"), skin: `<path d="M28 140h20M292 118h22M30 232h16M296 214h18" ${ln(4, 'opacity=".45"')}/>` },
    { n: "Spud the potato", c: "#DCC6A0", top: "", skin: `<g fill="#B99A6B"><circle cx="52" cy="128" r="4"/><circle cx="66" cy="112" r="3"/><circle cx="290" cy="134" r="4"/><circle cx="278" cy="116" r="3"/><circle cx="298" cy="230" r="5"/></g>` },
    { n: "Bea the beet", c: "#D3A3B6", top: leafy(166, 28, -24, "#7FA372") + leafy(176, 28, 24, "#7FA372"), skin: `<path d="M38 210q8 34 34 52M302 210q-8 34-34 52" fill="none" ${ln(3.5, 'opacity=".35"')}/>` },
    { n: "Cob the corn", c: "#F3DC93", top: `<path d="M160 28q-10-18 0-22M170 28q0-16 4-24M180 28q12-12 8-22" fill="none" ${ln(4)}/>`, skin: `<g fill="none" ${ln(3, 'opacity=".3"')}><path d="M36 110q10 10 20 0M30 134q10 10 20 0M288 110q10 10 20 0M290 134q10 10 20 0M30 230q10 10 20 0M290 230q10 10 20 0"/></g>` },
    { n: "Olive the onion", c: "#D5CAE4", top: `<path d="M164 30l4-24M176 30l-2-24" ${ln(5)}/>`, skin: `<path d="M60 70Q24 150 44 270M280 70q36 80 16 200" fill="none" ${ln(3.5, 'opacity=".3"')}/>` }
  ];
  const PASTE = [["mint", "#BFE0CC", "#7FB79A"], ["strawberry", "#F5C6C0", "#D9776C"], ["banana", "#FAEBB0", "#E0B94E"], ["blueberry", "#CFDDF3", "#6FA3CF"], ["melon", "#F9D3B0", "#E8A35E"]];
  const tube = ([, c, d]) => `<svg viewBox="0 0 70 64" aria-hidden="true"><path d="M8 14h38l10 8v20l-10 8H8z" fill="${c}" ${ln(3.6)}/><path d="M8 12v40" ${ln(5)}/><rect x="55" y="25" width="10" height="14" rx="3" fill="${d}" ${ln(3.4)}/><circle cx="27" cy="32" r="9" fill="${d}" ${ln(2.6)}/></svg>`;
  const BRUSH = `<rect x="6" y="26" width="58" height="10" rx="5" fill="#F2B8A0" ${ln(3.4)}/><path d="M36 26V16h24v10z" fill="#fff" ${ln(3.4)}/><path d="M44 16v10M52 16v10" stroke="#A8CFE8" stroke-width="3"/>`;
  const AMOUNT = {
    pea: c => `<svg viewBox="0 0 70 44" aria-hidden="true">${BRUSH}<circle cx="48" cy="12" r="5.500" fill="${c}" ${ln(3)}/></svg>`,
    stripe: c => `<svg viewBox="0 0 70 44" aria-hidden="true">${BRUSH}<path d="M36 15q-2-9 5-8 3-5 8-1 5-4 8 1 6 0 4 8z" fill="${c}" ${ln(3)}/></svg>`,
    heap: c => `<svg viewBox="0 -14 70 58" aria-hidden="true">${BRUSH}<path d="M26 15q-6-9 3-11 0-10 10-9 2-9 12-6 9 2 7 10 9 4 5 12 0 4-4 4z" fill="${c}" ${ln(3)}/><path d="M34 4q10 5 22-2" fill="none" ${ln(2.4)}/></svg>`
  };
  const CUP = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 12h36l-5 44H19z" fill="#EEF6FA" ${ln(4)}/><path d="M17 26h30l-3 27H20z" fill="#A8CFE8"/><path d="M17 26q8-5 15 0t15 0" fill="none" ${ln(3)}/></svg>`;
  const SINK = `<svg viewBox="0 0 70 64" aria-hidden="true"><path d="M6 32h58q-2 24-22 24H28Q8 56 6 32z" fill="#fff" ${ln(4)}/><path d="M48 32V16q0-8-8-8t-8 8" fill="none" ${ln(5)}/><path d="M14 38h42" stroke="#A8CFE8" stroke-width="5" stroke-linecap="round"/></svg>`;
  /* five little pictures under the mouth show how far the visit is */
  const STEPS = [["spray", "💦"], ["rinse", "🥤"], ["brush", "🪥"], ["spit", "🚰"], ["check", "✨"]];
  BP.run({
    key: "dden", title: "Dill Dentist", per: 4, grace: 2,
    how: [["💦", "Hold and move to spray the food out from between the teeth."], ["🪥", "Pick a toothpaste, then rub, rub, rub."], ["✨", "Spit, then move the mirror over the teeth to check them. The next patient is waiting!"]],
    css: `.dd { cursor: grab; touch-action: none; } .dd [data-k], .dd [data-b] { touch-action: none; } .fm { stroke: #CFE1EE; stroke-width: 1.5; opacity: .92; } .snk { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 14px; } .snk button { border: 4px solid #fff; background: #fff; border-radius: 18px; font: inherit; font-weight: 800; font-size: 16px; color: var(--navy); min-height: 104px; } .snk button span { display: block; font-size: 46px; line-height: 1.2; } .snk button[aria-pressed="true"] { border-color: var(--navy); background: #E4EFDC; } .job { text-align: center; font-size: 110px; line-height: 1.5; min-height: 200px; } .job small { display: block; font-size: 20px; font-weight: 800; padding-bottom: 14px; }
      .dcards { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 10px; } .dcards button { min-height: 104px; border: 4px solid #fff; border-radius: 22px 18px 24px 17px / 18px 23px 17px 22px; background: #fff; box-shadow: var(--shadow); padding: 6px; font: inherit; font-size: 16px; font-weight: 800; color: var(--navy); } .dcards button svg { display: block; height: 62px; width: 100%; margin: 0 auto; pointer-events: none; } .dcards.one { grid-auto-columns: 64%; justify-content: center; } .dcards.one button { background: var(--butter); border-color: var(--butter); } .dcards button.hint { border-color: var(--navy); background: #FFF6D2; }
      .dslot { min-height: 108px; } .vst { display: flex; justify-content: center; gap: 10px; margin-bottom: 10px; } .vst span { width: 44px; height: 44px; border-radius: 50%; background: #fff; border: 3px solid #DCEBF5; font-size: 21px; display: flex; align-items: center; justify-content: center; opacity: .55; } .vst .now { border-color: var(--navy); background: var(--butter); opacity: 1; } .vst .ok { background: #E4EFDC; border-color: var(--sage-deep); opacity: 1; }
      .puffy { transform-box: fill-box; transform-origin: 50% 50%; animation: ddpuff .5s ease-in-out infinite alternate; } .puffy.b { animation-delay: -.5s; } @keyframes ddpuff { from { transform: scale(.8); } to { transform: scale(1.18); } } .bitgo { transition: transform .5s ease-out, opacity .5s; } .twk { transform-box: fill-box; transform-origin: 50% 50%; animation: ddtw .5s ease-out; } @keyframes ddtw { 0% { transform: scale(0) rotate(-40deg); } 70% { transform: scale(1.25); } }`,
    round(R) {
      if (R.i % 2 === 0) return visit(R);
      if (R.i === 3) return snacks(R);
      const j = R.deal("job", JOBS, x => x[1]); R.id = j[1];
      R.stage.innerHTML = `<div class="job">${j[0]}<small>I want to ${j[1]}.</small></div>`;
      R.msg(`I want to ${j[1]}. Which tooth is best for this?`);
      R.choices(["cut", "tear", "grind"].map(k => ({ v: k, label: KIND[k].n, html: tooth(k) })), v => v === j[2] ? R.win(KIND[v].why) : R.oops(`${KIND[v].why} We need a different one.`));
      R.helper(() => R.msg(`Use the ${KIND[j[2]].n}.`));
      R.sol = KIND[j[2]].n;
    }
  });
  function visit(R) {
    const who = R.deal("who", WHO, w => w.n), seen = BP.get("dden.met") || 0, lv = R.level, many = 3 + lv, dirt = 4 + lv, NSV = "http://www.w3.org/2000/svg";
    const T = Array.from({ length: 10 }, (_, k) => ({ x: 59 + (k % 5) * 45, y: k < 5 ? 106 : 172, d: 0, r: R.rnd(), ok: false }));
    R.mix(T.map((_, k) => k)).slice(0, dirt).forEach(k => { T[k].d = 1; });
    const bits = R.mix([0, 1, 2, 3, 5, 6, 7, 8]).slice(0, many).map((g, k) => ({ g, x: T[g].x + 42, y: T[g].y + (g < 5 ? 38 : 14) + R.int(-6, 6), c: ["#7FA372", "#D9776C", "#E8A35E", "#8A6F5E"][(k + g) % 4], left: 1, rot: R.int(-40, 40) }));
    R.id = who.n + bits.map(b => b.g).sort() + "|" + T.map(t => t.d).join("");
    let at = -1, tool = null, paste = PASTE[0], gone = dirt;
    const svg = R.svg(340, 288, `<rect width="340" height="288" fill="#DCEBF5"/><g id="pat">${who.top}<path d="M18 300V128Q20 26 170 26t152 102v172z" fill="${who.c}" ${ln(5)}/>${who.skin}<g id="eyes"></g><g id="mouth"></g></g><g id="foam" pointer-events="none"></g><g id="fx" pointer-events="none"></g><g id="tool" pointer-events="none"></g>`, `class="scene dd"`), q = s => svg.querySelector(s);
    svg.style.touchAction = "none"; // the finger is the tool: it never scrolls the page
    const eyes = m => { q("#eyes").innerHTML = [108, 232].map(x => m === "shut" ? `<path d="M${x - 15} 70q15 12 30 0" fill="none" ${ln(5)}/>` : m === "glad" ? `<path d="M${x - 15} 74q15-18 30 0" fill="none" ${ln(5)}/>` : `<circle cx="${x}" cy="68" r="15" fill="#fff" ${ln(4)}/><circle cx="${x + (170 - x) * .05}" cy="${71}" r="6" fill="${N}"/>`).join(""); };
    const open = () => {
      q("#mouth").innerHTML = `<path d="M38 98q132-34 264 0 26 74-12 132-120 50-240 0-38-58-12-132z" fill="#C98A86" ${ln(5)}/><ellipse cx="170" cy="236" rx="74" ry="20" fill="#E3A79A"/>` +
        T.map((t, k) => `<g data-k="${k}" tabindex="0" role="button" aria-label="Tooth${t.d ? ", dirty" : ""}"><rect x="${t.x}" y="${t.y}" width="39" height="54" rx="12" fill="#fff" ${ln(3.4)}/><g class="gunk" opacity="${t.d}"><path d="M${t.x + 7} ${t.y + 12 + t.r * 8}q8-10 16 0t10 8q2 12-10 12t-14-6q-6-6-2-14z" fill="#B79A6A"/><circle cx="${t.x + 11 + t.r * 14}" cy="${t.y + 44}" r="4.500" fill="#B79A6A"/></g></g>`).join("") +
        bits.map((b, k) => b.left > 0 ? `<g class="bitgo" data-b="${k}" tabindex="0" role="button" aria-label="Food between the teeth"><circle cx="${b.x}" cy="${b.y}" r="20" fill="transparent"/><path transform="translate(${b.x} ${b.y}) rotate(${b.rot})" d="M-11-2q4-9 12-6 10 0 10 8-3 9-12 7-9 1-10-9z" fill="${b.c}" ${ln(2.6)}/></g>` : "").join("");
      q("#mouth").querySelectorAll("[data-k], [data-b]").forEach(g => { const f = () => poke(g); g.addEventListener("click", f); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
    };
    const shut = puff => { q("#mouth").innerHTML = (puff ? `<circle class="puffy" cx="86" cy="168" r="34" fill="#F2B8A0" opacity=".75"/><circle class="puffy b" cx="254" cy="168" r="34" fill="#F2B8A0" opacity=".75"/>` : "") + `<path d="M124 170q46 ${puff ? 8 : 40} 92 0" fill="none" ${ln(7)}/>`; };
    const bar = () => STEPS.map((s, k) => `<span class="${k < at ? "ok" : k === at ? "now" : ""}" aria-label="${s[0]}">${s[1]}</span>`).join("");
    const ctl = h => { R.ctl.innerHTML = `<div class="vst">${bar()}</div><div class="dslot">${h || ""}</div>`; };
    const cards = (l, cb, one) => { ctl(`<div class="dcards${one ? " one" : ""}">${l.map((c, k) => `<button type="button" data-c="${k}" aria-label="${c.n}">${c.h}</button>`).join("")}</div>`); R.ctl.querySelectorAll("[data-c]").forEach(b => { const f = () => { if (!R.over) cb(l[+b.dataset.c], b); }; BP.piece(b, { spots: ".scene", can: () => !R.over, tap: () => { f(); return true; }, drop: f }); }); };
    /* what the finger holds: a water jet, a brush or a mirror */
    const TOOL = {
      jet: `<rect x="6" y="-9" width="22" height="18" rx="6" fill="#fff" ${ln(3.4)}/><path d="M28-15h26q10 0 10 10v34q0 10-10 10H42q-10 0-10-10V15H28z" fill="#A8CFE8" ${ln(3.4)}/><circle cx="47" cy="10" r="5" fill="#F6DE8D" ${ln(2.6)}/><path d="M6-3H-2v6h8z" fill="#CCBFDD" ${ln(2.6)}/>`,
      brush: () => `<rect x="-8" y="-11" width="46" height="22" rx="5" fill="#fff" ${ln(3.4)}/><path d="M2-11v22M12-11v22M22-11v22" stroke="#A8CFE8" stroke-width="4"/><path d="M4-11q11-10 22 0z" fill="${paste[1]}" ${ln(2.6)}/><rect x="36" y="-7" width="86" height="14" rx="7" fill="#F2B8A0" ${ln(3.4)}/>`,
      mirror: `<path d="M16 16l50 46" ${ln(11)}/><path d="M16 16l50 46" stroke="#DCEBF5" stroke-width="5" stroke-linecap="round"/><circle r="24" fill="#EEF6FA" fill-opacity=".55" ${ln(5)}/><path d="M-12-8q5-8 13-9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`
    };
    let px = 0, py = 0, down = false, puff = 0, wet = 0;
    const hold = (t, x, y) => { tool = t; q("#tool").innerHTML = t ? typeof TOOL[t] === "function" ? TOOL[t]() : TOOL[t] : ""; if (t) place(x, y); }, place = (x, y) => q("#tool").setAttribute("transform", `translate(${(x + (tool === "jet" ? 12 : tool === "brush" ? -15 : 0)).toFixed(1)} ${y.toFixed(1)})`);
    const dot = (box, x, y, r, fill, cls, keep) => { const c = document.createElementNS(NSV, "circle"); c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1)); c.setAttribute("r", r.toFixed(1)); c.setAttribute("fill", fill); if (cls) c.setAttribute("class", cls); const b = q(box); b.appendChild(c); while (b.children.length > keep) b.firstChild.remove(); };
    const soak = (b, k, by) => { // water on a bit of food: it wiggles, then out it flies
      if (b.left <= 0) return; b.left -= by; const el = q(`[data-b="${k}"]`); if (!el) return;
      if (b.left > 0) { el.style.transform = `translate(${Math.sin(b.left * 40) * 3}px, 0)`; return; }
      el.style.transform = `translate(${(b.x - 170) * .3}px, ${b.y < 160 ? 110 : 90}px)`; el.style.opacity = 0; el.style.pointerEvents = "none"; BP.tone(560 + bits.filter(z => z.left <= 0).length * 50, .12, { type: "triangle" });
      const n = bits.filter(z => z.left > 0).length; if (!n) R.later(() => next(), 700); else if (n === 1) R.msg("One more bit!");
    };
    const scrub = (k, by) => {
      const t = T[k]; if (t.d <= 0 || R.over) return;
      t.d = Math.max(0, t.d - by); q(`[data-k="${k}"] .gunk`).setAttribute("opacity", t.d.toFixed(2));
      if (t.d <= 0) { gone--; BP.tone(620 + (dirt - gone) * 30, .12); q(`[data-k="${k}"]`).setAttribute("aria-label", "Clean tooth"); if (!gone) R.later(() => next(), 500); else if (gone === 2) R.msg("Nearly there! Two more teeth."); }
    };
    const look = k => { const t = T[k]; if (t.ok) return; t.ok = true; BP.tone(500 + T.filter(z => z.ok).length * 45, .1, { vol: .08 }); q("#fx").insertAdjacentHTML("beforeend", `<path class="twk" d="M${t.x + 20} ${t.y + 12}l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#F6DE8D" ${ln(2.2)}/>`); if (T.every(z => z.ok)) R.later(() => next(), 500); };
    const poke = g => { if (R.over) return; if (tool === "jet" && g.dataset.b) { const b = bits[+g.dataset.b]; for (let i = 0; i < 5; i++) dot("#fx", b.x + (Math.random() - .5) * 30, b.y + (Math.random() - .5) * 30, 4, "#A8CFE8", "", 24); soak(b, +g.dataset.b, .51); } if (tool === "brush" && g.dataset.k) scrub(+g.dataset.k, .34); if (tool === "mirror" && g.dataset.k) look(+g.dataset.k); };
    const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 340 / r.width, (e.clientY - r.top) * 288 / r.height]; };
    const move = (x, y) => {
      const m = Math.hypot(x - px, y - py); px = x; py = y; place(x, y);
      if (tool === "brush") { let on = false; T.forEach((t, k) => { if (x > t.x - 12 && x < t.x + 51 && y > t.y - 14 && y < t.y + 68) { on = true; scrub(k, m / 90); } }); // the brush is wide: teeth beside it get clean too
        if (on && (puff += m) > 16) { puff = 0; dot("#foam", x - 14 + Math.random() * 28, y - 12 + Math.random() * 24, 4 + Math.random() * 6, Math.random() < .6 ? "#fff" : paste[1], "fm", 30); BP.tone(230 + Math.random() * 50, .04, { type: "triangle", vol: .03 }); } }
      if (tool === "mirror") T.forEach((t, k) => { if (x > t.x - 16 && x < t.x + 55 && y > t.y - 16 && y < t.y + 70) look(k); });
    };
    svg.addEventListener("pointerdown", e => { if (!tool) return; down = true; [px, py] = pt(e); place(px, py); if (tool !== "brush") move(px, py); try { svg.setPointerCapture(e.pointerId); } catch (x) {} });
    svg.addEventListener("pointermove", e => { if (!down) return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(z => move(...pt(z))); }); // every bit of a fast rub counts
    ["pointerup", "pointercancel"].forEach(v => svg.addEventListener(v, () => { down = false; if (tool === "jet") q("#fx").innerHTML = ""; }));
    /* the jet runs for as long as the finger stays down */
    R.loop(dt => { if (R.over) return false; if (!down || tool !== "jet") return; wet += dt; if (wet > .05) { wet = 0; for (let i = 0; i < 2; i++) dot("#fx", px - 6 - Math.random() * 26, py + (Math.random() - .5) * 22, 2.5 + Math.random() * 3, Math.random() < .5 ? "#A8CFE8" : "#fff", "", 22); BP.tone(900 + Math.random() * 500, .05, { vol: .012, type: "triangle" }); } bits.forEach((b, k) => { if (Math.hypot(b.x - px + 10, b.y - py) < 32) soak(b, k, dt / .45); }); });
    const splash = (c, n) => { for (let i = 0; i < n; i++) dot("#fx", 150 + Math.random() * 40, 206 + Math.random() * 70, 3 + Math.random() * 5, Math.random() < .5 ? c : "#fff", "", 40); };
    function next() {
      if (R.over) return; at++; const s = STEPS[at] && STEPS[at][0]; hold(null); q("#fx").innerHTML = "";
      if (s === "spray") { open(); eyes(); ctl(); hold("jet", 250, 216); R.msg(`Here comes ${who.n}! Spray the food out from between the teeth.`); }
      else if (s === "rinse") { R.msg("Now swish with water, and spit."); cards([{ n: "A cup of water", h: CUP }], () => { ctl(); eyes("shut"); shut(true); BP.say("Swish, swish, swish!"); R.sol = () => []; R.later(() => { eyes("glad"); shut(); q("#mouth").innerHTML = `<circle cx="170" cy="184" r="17" fill="#C98A86" ${ln(5)}/>`; splash("#A8CFE8", 18); BP.tone(300, .2, { type: "triangle" }); }, 1700); R.later(() => { eyes(); next(); }, 2700); }, true); }
      else if (s === "brush") {
        open(); eyes(); const l = R.mix(PASTE).slice(0, 3);
        R.msg("Pick a toothpaste!"); cards(l.map(p => ({ n: p[0] + " toothpaste", h: tube(p) + p[0], p })), c => { paste = c.p; BP.say(c.p[0]); R.later(amount, 700); R.ctl.querySelectorAll("button").forEach(b => { b.disabled = true; }); });
      }
      else if (s === "spit") { R.msg("Spit it out! Toothpaste is not for swallowing."); cards([{ n: "Spit in the sink", h: SINK }], () => { ctl(); shut(); q("#mouth").innerHTML = `<circle cx="170" cy="184" r="17" fill="#C98A86" ${ln(5)}/>`; q("#foam").innerHTML = ""; eyes("shut"); splash(paste[1], 26); BP.tone(260, .25, { type: "triangle" }); R.sol = () => []; R.later(() => next(), 1200); }, true); }
      else if (s === "check") { open(); eyes(); ctl(); hold("mirror", 170, 250); R.msg("Clean check! Move the mirror over all the teeth."); }
      else {
        ctl(); eyes("glad"); BP.set("dden.met", String(+seen + 1));
        R.win(["Brush for two minutes, twice a day.", "Spit, but don't rinse. The toothpaste keeps working on your teeth.", "Clean between your teeth every day. A grown-up can help.", "Little circles are kind to your teeth and gums.", "A blob the size of a pea is all you need."][+seen % 5]);
      }
      R.sol = todo;
    }
    function amount() {
      if (R.over) return; const l = R.mix(["pea", "heap", ...(lv > 1 ? ["stripe"] : [])]); R.msg("How much? Find the blob as small as a pea.");
      cards(l.map(k => ({ n: { pea: "a blob the size of a pea", stripe: "a long stripe", heap: "a huge heap" }[k], h: AMOUNT[k](paste[1]), k })), (c, b) => {
        if (c.k !== "pea") return R.oops("Whoa, that's a lot! Just a blob as small as a pea.");
        b.classList.add("hint"); BP.sfx.pop(); R.sol = () => []; R.later(() => { ctl(); hold("brush", 200, 256); R.msg("Rub the brush over the dirty teeth, in little circles!"); R.sol = todo; }, 600);
      });
      R.sol = todo;
    }
    /* what is left to touch right now, for Show me and for the tests */
    const todo = () => { const c = [...R.ctl.querySelectorAll(".dcards button:not([disabled])")]; if (c.length) return [c.find(b => /pea$/.test(b.getAttribute("aria-label"))) || c[0]]; const of = s => [...svg.querySelectorAll(s)]; return tool === "jet" ? of("[data-b]").filter(g => bits[+g.dataset.b].left > 0) : tool === "brush" ? of("[data-k]").filter(g => T[+g.dataset.k].d > 0) : tool === "mirror" ? of("[data-k]").filter(g => !T[+g.dataset.k].ok) : []; };
    R.helper(() => { const b = todo()[0]; if (b && b.classList && b.closest(".dcards")) b.classList.add("hint"); R.msg("Try the yellow one."); });
    /* patients walk in from the right and out to the left */
    const walk = (a, b, ms) => { let t = 0; R.loop(dt => { t += dt * 1000; const p = Math.min(1, t / ms), z = p * p * (3 - 2 * p); q("#pat").setAttribute("transform", p === 1 && !b ? "" : `translate(${(a + (b - a) * z).toFixed(1)} ${(-Math.abs(Math.sin(p * 9.4)) * 10).toFixed(1)})`); if (p === 1) return false; }); };
    R.leave = () => { q("#fx").innerHTML = ""; q("#foam").innerHTML = ""; walk(0, -360, 800); return 800; };
    next(); if (!R.calm) walk(360, 0, 800);
  }
  function snacks(R) {
    const g = R.mix(GOOD).slice(0, 3), list = R.mix([...g.map(x => [...x, 1]), ...R.mix(BAD).slice(0, 3).map(x => [...x, 0])]);
    R.id = list.map(f => f[1]).sort().join();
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
