/* Debug the Dill (Gherkin, ages 7 to 9): the watering drone's plan has one bug. Run it, see where it goes off, and fix that one card. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, J = `stroke="${N}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`, S = 67, D = { U: [0, -1], L: [-1, 0], D: [0, 1], R: [1, 0] }, NAME = { U: "up", L: "left", D: "down", R: "right", W: "water" }, DEG = { U: 0, R: 90, D: 180, L: 270 };
  const icon = c => (c === "W" ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3q8 9 8 13a8 6 0 0 1-16 0q0-4 8-13z" fill="#A8CFE8" stroke="${N}" stroke-width="2.6" stroke-linejoin="round"/></svg>` : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5 11l7-7 7 7" fill="none" stroke="${N}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${DEG[c]} 12 12)"/></svg>`);
  BP.run({
    key: "cdd", title: "Debug the Dill", per: 4, grace: 3,
    how: [["▶️", "Press Run. The drone should water every dill plant, then land on the pad."], ["🔎", "Watch for the first card that goes wrong. Step runs one card at a time."], ["🛠️", "Change just that one card, then run it again."]],
    css: `.db-p { display: flex; flex-wrap: wrap; justify-content: center; gap: 5px; margin-bottom: 9px; } .db-c { position: relative; width: 45px; height: 46px; border: 3px solid var(--navy); border-radius: 11px; background: #fff; padding: 6px; } .db-c svg { width: 100%; height: 100%; } .db-c.on { background: var(--butter); } .db-c.bad { background: var(--coral); } .db-c.new { background: #D9E8D1; } .db-c.sel { box-shadow: 0 0 0 4px var(--sky); }
      i.db-c { width: 30px; padding: 2px; border-width: 2px; border-color: #9FB3C2; } .db-a { width: 40px; height: 46px; border: 3px dashed var(--sage-deep); border-radius: 12px; background: transparent; font: inherit; font-size: 24px; font-weight: 800; padding: 0; color: var(--navy); line-height: 1; } .db-a.sel { background: var(--sage); border-style: solid; } .db-pair { display: flex; gap: 3px; align-items: center; }
      .msg { min-height: 2.6em !important; } .db-k { display: flex; gap: 5px; justify-content: center; } .db-k button { flex: 0 1 54px; min-width: 0; font: inherit; font-size: 26px; font-weight: 800; line-height: 1; height: 50px; border: 0; border-radius: 14px; background: var(--sky); box-shadow: 0 4px 0 rgba(62, 92, 118, .16); padding: 9px; } .db-k svg { width: 100%; height: 100%; } .db-k .x { background: #fff; border: 2px solid var(--sky); box-shadow: none; padding: 0; } .db-k .x[aria-pressed="true"] { background: var(--sage); }`,
    round(R) {
      const C = 5, G = 3, ask = R.i === 3 || R.level === 3, kind = R.i < 3 ? ["swap", "add", "out"][R.i] : R.pick(["swap", "add", "out"]), plants = Math.min(3, 1 + (R.i > 0 ? 1 : 0) + (R.level > 1 ? 1 : 0)), max = Math.min(kind === "add" && !ask ? 9 : 11, 5 + R.i * 2 + R.level);
      let start, pad, dill, trees, good, plan;
      const out = (x, y) => x < 0 || y < 0 || x >= C || y >= G, id = (x, y) => y * C + x;
      function fly(p) { // where the plan ends: null when it works, or the card where it shows
        let [x, y] = start; const wet = new Set(); for (let k = 0; k < p.length; k++) { if (p[k] === "W") { if (!dill.includes(id(x, y)) || wet.has(id(x, y))) return { k, dry: 1 }; wet.add(id(x, y)); } else { x += D[p[k]][0]; y += D[p[k]][1]; if (out(x, y) || trees.includes(id(x, y))) return { k, bump: 1 }; } }
        return wet.size < dill.length ? { k: p.length, thirsty: 1 } : id(x, y) !== pad ? { k: p.length, lost: 1 } : null;
      }
      for (;;) { // a random walk through the garden, then one bug
        let x = R.int(0, C - 1), y = R.int(0, G - 1), run = 0, last = null; start = [x, y]; const seen = [id(x, y)]; good = []; dill = []; const moves = max - plants;
        for (let k = 0; k < moves; k++) { const opts = Object.keys(D).filter(d => { const a = x + D[d][0], b = y + D[d][1]; return !out(a, b) && !seen.includes(id(a, b)) && !(d === last && run > 1); }); if (!opts.length) break; const d = R.pick(opts); run = d === last ? run + 1 : 1; last = d; x += D[d][0]; y += D[d][1]; seen.push(id(x, y)); good.push(d); }
        if (good.length < moves) continue; pad = id(x, y); const spots = R.mix(seen.slice(1, -1).map((q, k) => k)).slice(0, plants).sort((a, b) => b - a); if (spots.length < plants) continue;
        spots.forEach(k => { dill.push(seen[k + 1]); good.splice(k + 1, 0, "W"); }); trees = R.mix(Array.from({ length: C * G }, (_, k) => k).filter(k => !seen.includes(k))).slice(0, 2 + (R.i > 1 ? 1 : 0));
        plan = good.slice(); const k = R.int(1, good.length - (kind === "add" ? 2 : 1)); if (kind === "swap") plan[k] = R.pick(Object.keys(NAME).filter(c => c !== good[k])); if (kind === "add") plan.splice(k, 1); if (kind === "out") plan.splice(k, 0, R.pick(Object.keys(D)));
        if (fly(plan)) break;
      }
      let mode = ask ? "swap" : kind, fix = null, sel = null, busy = false, solo = false, pos = start.slice(), wet = new Set(), at = -1, bad = -1, step = 0, face = "smile";
      const now = () => { const p = plan.slice(); if (fix) { if (fix.m === "swap") p[fix.k] = fix.c; if (fix.m === "add") p.splice(fix.k, 0, fix.c); if (fix.m === "out") p.splice(fix.k, 1); } return p; };
      const cell = k => [2 + (k % C) * S + S / 2, 2 + Math.floor(k / C) * S + S / 2], svg = R.svg(339, 206, "");
      const frond = (x, y, w) => (w ? `<path d="M${x} ${y + 18}V${y - 12}" stroke="#7FA372" stroke-width="4.5" stroke-linecap="round"/>${[[-12, 2, -14], [-13, -6, -9], [12, 4, -12], [13, -4, -8], [-7, -16, -16], [7, -17, -16], [0, -20, -20]].map(q => `<path d="M${x} ${y + q[1] + 6}l${q[0]} ${-9}" stroke="#7FA372" stroke-width="3.6" stroke-linecap="round"/>`).join("")}` : `<path d="M${x} ${y + 18}q-2-16 8-22 8 0 8 10" fill="none" stroke="#BFA878" stroke-width="4.5" stroke-linecap="round"/><path d="M${x + 1} ${y + 6}q-9-2-12 8M${x + 10} ${y - 4}q-2 6-1 12" fill="none" stroke="#BFA878" stroke-width="3.4" stroke-linecap="round"/>`);
      const still = Array.from({ length: C * G }, (_, k) => { const [x, y] = cell(k); return `<rect x="${x - S / 2 + 1.5}" y="${y - S / 2 + 1.5}" width="${S - 3}" height="${S - 3}" rx="8" fill="${(k + Math.floor(k / C)) % 2 ? "#D3E2C6" : "#DEEAD3"}"/>`; }).join("");
      function draw(dx, dy, drip) {
        const [x, y] = [2 + (pos[0] + (dx || 0)) * S + S / 2, 2 + (pos[1] + (dy || 0)) * S + S / 2], [px, py] = cell(pad);
        svg.innerHTML = `<rect width="339" height="206" fill="#C6D8B6"/>${still}<circle cx="${px}" cy="${py}" r="21" fill="#F6DE8D" ${J}/><circle cx="${px}" cy="${py}" r="11" fill="none" ${J}/>` + dill.map(k => { const [a, b] = cell(k); return `<ellipse cx="${a}" cy="${b + 18}" rx="19" ry="6" fill="${wet.has(k) ? "#8A6E57" : "#C9A98A"}" ${J}/>${frond(a, b, wet.has(k))}`; }).join("") +
          trees.map(k => { const [a, b] = cell(k); return `<path d="M${a} ${b + 22}V${b + 8}" stroke="${N}" stroke-width="7"/><path d="M${a} ${b - 23}a13 13 0 0 1 13 11 12 12 0 0 1-3 23h-20a12 12 0 0 1-3-23 13 13 0 0 1 13-11z" fill="#7FA372" ${J}/>`; }).join("") +
          `<ellipse cx="${x}" cy="${y + 24}" rx="15" ry="4.500" fill="${N}" opacity=".22"/>${drip ? [0, 1, 2].map(q => `<path d="M${x - 7 + q * 7} ${y + 2 + ((q * 7 + drip * 40) % 16)}v6" stroke="#6FA3CF" stroke-width="4" stroke-linecap="round"/>`).join("") : ""}<path d="M${x} ${y - 25}v-6M${x - 20} ${y - 30}h40" stroke="${N}" stroke-width="4" stroke-linecap="round"/>${BP.pkAt(x, y + 14, 42, { face })}`;
      }
      R.ctl.innerHTML = `<div class="db-p"></div><div class="db-b"></div>`;
      const strip = R.ctl.querySelector(".db-p"), box = R.ctl.querySelector(".db-b");
      function paint() {
        const p = now(), cls = k => `${k === at ? " on" : ""}${k === bad ? " bad" : ""}${fix && fix.m !== "out" && fix.k === k ? " new" : ""}`;
        const plus = k => `<button type="button" class="db-a${sel === k ? " sel" : ""}" data-add="${k}" aria-label="Add before card ${k + 1}">+</button>`;
        strip.innerHTML = mode === "add" && !ask && !busy && !fix ? p.map((c, k) => `<span class="db-pair">${plus(k)}<i class="db-c${cls(k)}">${icon(c)}</i></span>`).join("") + plus(p.length) : p.map((c, k) => `<button type="button" class="db-c${cls(k)}${sel === k ? " sel" : ""}" data-c="${k}" aria-label="Card ${k + 1}, ${NAME[c]}">${icon(c)}</button>`).join("");
        strip.querySelectorAll("[data-add]").forEach(b => b.addEventListener("click", () => { if (busy || R.over) return; tidy(); sel = +b.dataset.add; BP.sfx.tap(); paint(); }));
        strip.querySelectorAll("[data-c]").forEach(b => b.addEventListener("click", () => tapCard(+b.dataset.c)));
        box.innerHTML = sel !== null ? `<div class="db-k">${["L", "U", "D", "R", "W"].map(c => `<button type="button" data-p="${c}" aria-label="${NAME[c]}">${icon(c)}</button>`).join("")}${ask ? `<button type="button" class="x" data-x="add" aria-pressed="${mode === "add"}" aria-label="Add before">+</button><button type="button" class="x" data-x="out" aria-label="Take out">×</button>` : ""}</div>` : `<div class="acts">${fix ? `<button type="button" class="act quiet" id="un">Undo fix</button>` : `<button type="button" class="act quiet" id="st">Step</button>`}<button type="button" class="act butter" id="go">Run</button></div>`;
        box.querySelectorAll("[data-p]").forEach(b => b.addEventListener("click", () => { if (R.over) return; fix = { m: mode, k: sel, c: b.dataset.p }; sel = null; bad = -1; BP.sfx.pop(); paint(); R.msg("One card changed. Now run it.", false); }));
        box.querySelectorAll("[data-x]").forEach(b => b.addEventListener("click", () => { if (R.over) return; BP.sfx.tap(); if (b.dataset.x === "add") { mode = mode === "add" ? "swap" : "add"; paint(); R.msg(mode === "add" ? "Which card goes in before it?" : "Which card should it be?"); } else { fix = { m: "out", k: sel }; sel = null; bad = -1; paint(); R.msg("One card is out. Now run it."); } }));
        const q = s => box.querySelector(s); if (q("#go")) q("#go").addEventListener("click", () => run(false)); if (q("#st")) q("#st").addEventListener("click", () => run(true)); if (q("#un")) q("#un").addEventListener("click", () => { if (busy || R.over) return; fix = null; tidy(); BP.sfx.tap(); paint(); });
      }
      const tidy = () => { pos = start.slice(); wet = new Set(); at = -1; step = 0; solo = false; face = "smile"; draw(); };
      function tapCard(k) {
        if (busy || R.over) return; if (fix) return R.msg("One fix at a time. Undo it to try another."); if (mode === "add" && !ask) return; if (ask) mode = "swap"; tidy();
        if (mode === "out") { fix = { m: "out", k }; bad = -1; BP.sfx.pop(); paint(); return R.msg("One card is out. Now run it."); }
        sel = sel === k ? null : k; BP.sfx.tap(); paint(); if (sel !== null) R.msg(ask ? "Swap it, add one before it, or take it out." : "Which card should it be?");
      }
      function run(one) {
        if (busy || R.over) return; const p = now(); sel = null; if (!one || !solo || step >= p.length) { tidy(); bad = -1; } solo = one; busy = true; if (one && !step) R.msg("One card at a time."); else if (!one) R.msg("Watch the drone.", true);
        const miss = (why, k) => { bad = k; at = -1; face = "wow"; paint(); draw(); R.oops(why); R.later(() => { busy = false; solo = false; tidy(); paint(); }, 1500); };
        const next = () => {
          if (step >= p.length) { const e = fly(p); if (!e) { at = -1; busy = false; paint(); return R.win(fix ? ["You found the bug and fixed one card.", "One missing card can send the whole plan off.", "One extra card shifts every step after it.", "Run, watch, fix. That's called debugging."][R.i === 3 ? 3 : ["swap", "add", "out"].indexOf(fix.m)] : "It works."); } return miss(e.thirsty ? "A dill plant is still dry. Which card should have watered it?" : "Every plant is wet, but the drone missed the pad.", p.length - 1); }
          at = step; paint(); const c = p[step], v = D[c], x = pos[0] + (v ? v[0] : 0), y = pos[1] + (v ? v[1] : 0), here = id(...pos), bump = v && (out(x, y) || trees.includes(id(x, y))), dry = !v && (!dill.includes(here) || wet.has(here)); let t = 0; BP.tone(v ? 330 + step * 22 : 620, .09, { type: "triangle", vol: .08 });
          R.loop(dt => {
            t += dt / (v ? .34 : .5); const q = Math.min(1, t), e = q * q * (3 - 2 * q), f = bump ? Math.sin(q * Math.PI) * .34 : e; draw(v ? v[0] * f : 0, v ? v[1] * f : 0, v ? 0 : q); if (q < 1) return;
            if (bump) { miss(out(x, y) ? "It flew out of the garden. Look at this card, and the ones before it." : "It bumped a tree. Look at this card, and the ones before it.", step); return false; } if (dry) { miss("It watered bare grass. Look at this card, and the ones before it.", step); return false; }
            if (v) pos = [x, y]; else { wet.add(here); BP.sfx.pop(); draw(); } step++; if (one && step < p.length) { busy = false; paint(); } else R.later(next, 60); return false;
          });
        };
        next();
      }
      const cure = () => { const all = []; plan.forEach((c, k) => { all.push({ m: "out", k }); Object.keys(NAME).forEach(z => { if (z !== c) all.push({ m: "swap", k, c: z }); all.push({ m: "add", k, c: z }); }); }); Object.keys(NAME).forEach(z => all.push({ m: "add", k: plan.length, c: z })); const keep = fix, ok = all.filter(f => { fix = f; return !fly(now()); }); fix = keep; return ok.find(f => f.m === kind); };
      R.sol = cure(); draw(); paint(); strip.style.minHeight = strip.offsetHeight + "px";
      R.msg(["One card is wrong. Press Run.", "One card is missing. Press Run.", "One card is extra. Press Run.", ""][ask ? 3 : R.i] || "One bug is hiding in here. Press Run.");
      R.helper(() => { if (busy) return; fix = R.sol; sel = null; bad = -1; tidy(); paint(); R.msg("That was the bug. Now run it."); });
    }
  });
})();
