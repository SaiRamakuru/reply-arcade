/* If-Then Factory (Dill, ages 10 to 12): set the rule cards so the machine sorts every pickle into the crate that asked for it. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, J = `stroke="${N}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
  const T = { s: ["striped", "plain"], b: ["big", "small"], h: ["with a hat", "with no hat"] }, CX = { L: 59, M: 170, R: 281 };
  // a pickle type is a number: 1 striped, 2 big, 4 has a hat
  const is = { s: t => !!(t & 1), b: t => !!(t & 2), h: t => !!(t & 4) };
  const art = (t, x, y, z) => { const h = (is.b(t) ? 56 : 33) * z; return BP.pkAt(x, y, h, { c: "#A9C79A", extra: (is.s(t) ? `<path d="M18 17h28M17 40h30M18.500 49h27" stroke="#F6DE8D" stroke-width="6.500"/>` : "") + (is.h(t) ? `<path d="M12 11h40" stroke="${N}" stroke-width="5" stroke-linecap="round"/><path d="M19 10V-4h26v14z" fill="#D9776C" stroke="${N}" stroke-width="3"/>` : "") }); };
  const word = t => `${is.b(t) ? "big" : "small"} ${is.s(t) ? "striped" : "plain"}`;
  BP.run({
    key: "cif", title: "If-Then Factory", per: 4, grace: 3,
    how: [["🏷️", "Each crate shows the pickles it wants. What do they share?"], ["🃏", "Tap a rule card to change it. The machine reads the rules from the top."], ["▶️", "Press Run and check each pickle lands where it should."]],
    css: `.msg { min-height: 2.6em !important; } .rw { display: grid; gap: 7px; margin-bottom: 9px; } .rw div { display: flex; gap: 5px; align-items: center; justify-content: center; } .rw b { font-size: 16px; min-width: 24px; text-align: center; } .rw button { border: 3px solid var(--navy); border-radius: 12px; background: #fff; min-height: 46px; padding: 2px 8px; font: inherit; font-size: 17px; font-weight: 800; box-shadow: 0 3px 0 rgba(62, 92, 118, .16); } .rw .cond { background: var(--sky-soft); min-width: 82px; } .rw .join { background: var(--butter); min-width: 52px; } .rw .not { min-width: 50px; border-style: dashed; color: #8AA0B2; background: transparent; box-shadow: none; } .rw .not[aria-pressed="true"] { border-style: solid; background: var(--coral); color: var(--navy); outline: none; } .rw .to { background: #D9E8D1; } .rw .hot, .els.hot { background: #FFF1BF; border-radius: 14px; } .els { align-self: center; font-size: 17px; padding: 10px 14px; margin-right: 14px; } .rw b { white-space: nowrap; } .rw.tight button { font-size: 15.5px; padding: 2px 5px; } .rw.tight .cond { min-width: 64px; } .rw.tight .not { min-width: 42px; } .rw.tight .join { min-width: 46px; } .rw.tight { font-size: 15px; }`,
    round(R) {
      // each round is a machine with some rule rows. A row is { a, na, j, b, nb, to }: if (not) a (and/or (not) b) then to.
      const hard = R.level > 1, kinds = R.i === 3 || (R.i === 2 && R.level === 3) ? 8 : 4, types = Array.from({ length: kinds }, (_, k) => k), A = kinds === 8 ? ["s", "b", "h"] : ["s", "b"], two = R.i === 2 || R.i === 3, rows = R.i === 1 || (R.i === 3 && hard) ? 2 : 1, not = R.i !== 1;
      const test = (r, t) => { const x = is[r.a](t) !== !!r.na; if (!r.j) return x; const y = is[r.b](t) !== !!r.nb; return r.j === "and" ? x && y : x || y; }, go = (rs, t) => { const k = rs.findIndex(r => test(r, t)); return k < 0 ? (rs.length > 1 ? "M" : "R") : rs[k].to; };
      const roll = first => { const a = R.pick(A), r = { a, na: not && R.rnd() < .5, to: first ? "L" : "R" }; if (two && first) { r.j = R.pick(["and", "or"]); r.b = R.pick(A.filter(z => z !== a)); r.nb = not && R.rnd() < .5; } return r; };
      const key = rs => types.map(t => go(rs, t)).join("");
      let goal, want, now;
      for (;;) { goal = Array.from({ length: rows }, (_, k) => roll(!k)); want = types.map(t => go(goal, t)); const c = z => want.filter(q => q === z).length; if (!c("L") || !c("R") || (rows > 1 && (!c("M") || goal[0].a === goal[1].a && !goal[0].j))) continue; if (kinds === 8 && not && !goal.some(r => r.na || r.nb)) continue; break; }
      for (;;) { now = Array.from({ length: rows }, (_, k) => { const r = roll(!k); r.na = r.nb = false; if (rows === 2 && R.i === 1) r.to = k ? "R" : "L"; return r; }); if (key(now) !== want.join("") && (rows < 2 || now[0].a !== now[1].a)) break; }
      if (R.i === 1) { const flip = R.rnd() < .5; if (flip) { goal[0].to = "R"; goal[1].to = "L"; want = types.map(t => go(goal, t)); now.forEach(r => { r.to = r.to === "L" ? "R" : "L"; }); } }
      let busy = false, landed = [], cur = null, hotRow = -1;
      const line = R.mix(types), crates = rows > 1 ? ["L", "M", "R"] : ["L", "R"], mini = kinds === 8 ? .67 : 1;
      const svg = R.svg(340, 232, `<g></g><g></g>`), [still, mover] = svg.children;
      function draw() {
        const wait = landed.length + (cur ? 1 : 0), q = line.slice(wait);
        still.innerHTML = `<rect width="340" height="232" fill="#E6E1EE"/><path d="M0 214h340v20H0z" fill="#CFC7DC"/><rect x="-6" y="52" width="150" height="13" rx="6.500" fill="#9FB3C2" ${J}/>${[8, 36, 64, 92, 120].map(x => `<circle cx="${x}" cy="58.500" r="3" fill="${N}"/>`).join("")}` + q.slice(0, 4).map((t, k) => art(t, 118 - k * 33, 51, .8)).join("") +
          crates.map(c => `<path d="M170 78Q${(170 + CX[c]) / 2} ${c === "M" ? 84 : 74} ${CX[c]} 104" stroke="${N}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M170 78Q${(170 + CX[c]) / 2} ${c === "M" ? 84 : 74} ${CX[c]} 104" stroke="#C9D5DD" stroke-width="12" fill="none" stroke-linecap="round"/>`).join("") +
          `<path d="M160 22V11h20v11" fill="#9FB3C2" ${J}/><circle cx="170" cy="9" r="5" fill="${busy ? "#D9776C" : "#A9C79A"}" ${J}/><path d="M148 20h44q8 0 8 8v48q0 8-8 8h-44q-8 0-8-8V28q0-8 8-8z" fill="#F6DE8D" ${J}/><rect x="148" y="28" width="44" height="48" rx="7" fill="${cur ? "#fff" : "#EAF4F8"}" ${J}/>${cur && cur.in ? art(cur.t, 170, 74, .78) : `<path d="M160 53l7 7 14-16" fill="none" ${J}/>`}` +
          crates.map(c => {
            const wt = types.filter(t => want[t] === c), got = landed.filter(z => z.c === c), W = 104, per = kinds === 8 ? 4 : 3, lines = Math.ceil(wt.length / per);
            return `<path d="M${CX[c] - W / 2} 108h${W}v94h${-W}z" fill="#FBF7EE" ${J}/>${wt.map((t, k) => { const m = Math.min(per, wt.length - Math.floor(k / per) * per); return art(t, CX[c] + (k % per - (m - 1) / 2) * (kinds === 8 ? 25 : 32), lines > 1 ? 147 + Math.floor(k / per) * 48 : kinds === 8 ? 178 : 184, mini); }).join("")}<rect x="${CX[c] - W / 2 - 3}" y="198" width="${W + 6}" height="22" rx="4" fill="#C9A98A" ${J}/>` + got.map((z, k) => { const x = CX[c] + (k - (got.length - 1) / 2) * 13.5; return `<circle cx="${x}" cy="209" r="6" fill="${z.ok ? "#A9C79A" : "#D9776C"}" stroke="${N}" stroke-width="2"/><path d="${z.ok ? `M${x - 2.6} 209l2 2 3.400-4` : `M${x - 2.2} 206.800l4.400 4.400m0-4.400l-4.400 4.400`}" fill="none" stroke="${z.ok ? N : "#fff"}" stroke-width="1.900" stroke-linecap="round"/>`; }).join("");
          }).join("");
      }
      const box = document.createElement("div"); box.className = "rw" + (goal[0].j ? " tight" : ""); R.ctl.appendChild(box); const foot = document.createElement("div"); foot.className = "acts"; foot.innerHTML = `<b class="els">Else ${rows > 1 ? "straight ↓" : "right →"}</b>`; R.ctl.appendChild(foot); const els = foot.firstChild;
      const face = { L: "left", R: "right", M: "straight" };
      function paint() {
        box.innerHTML = now.map((r, k) => `<div class="${k === hotRow ? "hot" : ""}"><b>${k ? "Else if" : "If"}</b>${not ? `<button type="button" class="not" data-k="${k}" data-f="na" aria-pressed="${!!r.na}">not</button>` : ""}<button type="button" class="cond" data-k="${k}" data-f="a">${{ s: "striped", b: "big", h: "hat" }[r.a]}</button>${r.j ? `<button type="button" class="join" data-k="${k}" data-f="j">${r.j}</button>${not ? `<button type="button" class="not" data-k="${k}" data-f="nb" aria-pressed="${!!r.nb}">not</button>` : ""}<button type="button" class="cond" data-k="${k}" data-f="b">${{ s: "striped", b: "big", h: "hat" }[r.b]}</button>` : ""}${R.i === 1 ? `<button type="button" class="to" data-k="${k}" data-f="to">${r.to === "L" ? "← left" : "right →"}</button>` : `<b>${r.to === "L" ? "←" : "→"}${r.j ? "" : r.to === "L" ? " left" : " right"}</b>`}</div>`).join(""); els.className = "els" + (hotRow === 9 ? " hot" : "");
        box.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
          if (busy || R.over) return; const r = now[+b.dataset.k], f = b.dataset.f; landed = []; hotRow = -1; BP.sfx.tap();
          if (f === "na" || f === "nb") r[f] = !r[f]; else if (f === "j") r.j = r.j === "and" ? "or" : "and"; else if (f === "to") { now.forEach(z => { z.to = z.to === "L" ? "R" : "L"; }); }
          else { let i = A.indexOf(r[f]); const was = r[f]; i = (i + 1) % A.length; if (r.j && f === "b" && A.length > 2 && A[i] === r.a) i = (i + 1) % A.length; r[f] = A[i]; if (r.j && r.a === r.b) r[f === "a" ? "b" : "a"] = was; }
          paint(); draw();
        }));
      }
      function run() {
        if (busy) return; busy = true; landed = []; let k = 0; R.msg("The belt is running.", true);
        const next = () => {
          if (k >= line.length) { hotRow = -1; busy = false; paint(); draw(); const w = landed.filter(z => !z.ok); if (!w.length) return R.win(["One if-then rule can sort the whole belt.", "The machine takes the first rule that fits, so order matters.", { and: "And needs both things to be true.", or: "Or needs just one of them to be true." }[now[0].j], "Not flips a card to its opposite."][R.i]); return R.oops(`The ${word(w[0].t)} one${kinds === 8 ? " " + T.h[is.h(w[0].t) ? 0 : 1] : ""} went ${w[0].c === "M" ? "straight on" : face[w[0].c]}. It should go ${want[w[0].t] === "M" ? "straight on" : face[want[w[0].t]]}.`); }
          const t = line[k], c = go(now, t), hit = now.findIndex(r => test(r, t)); cur = { t, x: 118, y: 51, in: false }; mover.innerHTML = art(t, 0, 0, .8); draw(); let u = 0; const fast = kinds === 8 ? 1.7 : 1.25;
          R.loop(dt => {
            u += dt * fast; if (u < .35) { cur.x = 118 + u / .35 * 30; } else if (u < .85) { if (!cur.in) { cur.in = true; mover.setAttribute("opacity", 0); draw(); } const h = hit < 0 ? 9 : hit; if (hotRow !== h) { hotRow = h; paint(); } } else { if (cur.in) { cur.in = false; mover.removeAttribute("opacity"); draw(); } const q = Math.min(1, (u - .85) / .45), o = 1 - q, mx = (170 + CX[c]) / 2; cur.x = o * o * 170 + 2 * o * q * mx + q * q * CX[c]; cur.y = o * o * 104 + 2 * o * q * 104 + q * q * 150; if (q >= 1) { const ok = want[t] === c; landed.push({ t, c, ok }); cur = null; mover.innerHTML = ""; BP.tone(ok ? 520 + k * 25 : 210, .1, { type: "triangle", vol: .08 }); k++; draw(); R.later(next, 60); return false; } }
            mover.setAttribute("transform", `translate(${cur.x.toFixed(1)} ${cur.y.toFixed(1)})`);
          });
        };
        next();
      }
      R.button("Run", run, "butter"); paint(); draw();
      R.msg(["Look in the crates. Then set the rule.", "Two rules now. The top one goes first.", kinds === 8 ? "Hats count now too. Check every crate." : "Now the rule can use and, or, not.", rows > 1 ? "Hats and two rules. Take your time." : "Hats count now too. Check every crate."][R.i]);
      const same = goal.map(r => ({ ...r }));
      R.helper(() => { if (busy) return; now = same.map(r => ({ ...r })); landed = []; paint(); draw(); R.msg("These rules work. Press Run."); });
      R.sol = same;
    }
  });
})();
