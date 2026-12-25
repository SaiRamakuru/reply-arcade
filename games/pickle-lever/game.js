/* Pickle Lever (Gherkin, ages 7 to 9): slide the pivot, or the pickle, so a small weight lifts or balances a big one. Weight times distance on each side decides. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, J = `stroke="${N}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"`, U = 27, X = k => 35 + k * U, GY = 188, H = 42;
  /* every fair puzzle there is: [jar, pickle, where the jar stands, where the pickle stands]. Lift: how many places for the pivot work. Even: the one place that balances, never the middle it starts from */
  const EVERY = [0, 1, 2].flatMap(j => [8, 9, 10].flatMap(p => Array.from({ length: 13 }, (_, a) => a + 4).flatMap(a => Array.from({ length: 9 }, (_, b) => b + 1).filter(b => b < a).map(b => [a, b, j, p])))), GAP = q => Array.from({ length: q[3] - q[2] - 1 }, (_, k) => q[2] + 1 + k);
  const LIFT = l => EVERY.filter(q => { const n = GAP(q).filter(k => q[1] * (q[3] - k) > q[0] * (k - q[2])).length; return q[0] < 13 && q[1] < 5 && q[2] < 2 && (l > 1 ? n === 1 : n > 0 && n < 4) && q[1] * (q[3] - 5) < q[0] * (5 - q[2]); });
  const EVEN = l => EVERY.filter(q => (l > 1 ? q[0] > 8 : q[0] < 11 && q[2] < 2) && GAP(q).some(k => k !== 5 && q[1] * (q[3] - k) === q[0] * (k - q[2])));
  const SKY = [["#DCEBF5", "#CFE0C4", "#A9C79A", 1], ["#F3E6D3", "#E3D2AE", "#E5CF9E", 0], ["#E4EEF4", "#F7FAFA", "#EDF3F4", 0], ["#E2DDEC", "#C5D8BE", "#8FB07F", 1]]; // garden, beach, snow, evening
  const jar = (w, x) => { const s = 34 + w * 1.5, h = 36 + w * 1.6; return `<g transform="translate(${x} 0)"><path d="M${-s / 2} ${-h}h${s}v${h - 9}q0 9-9 9h${18 - s}q-9 0-9-9z" fill="#EAF4F8" ${J}/><path d="M${-s / 2 + 2} ${-h * .72}h${s - 4}v${h * .72 - 10}q0 8-8 8h${20 - s}q-8 0-8-8z" fill="#A9C79A"/><rect x="${-s / 2 - 3}" y="${-h - 9}" width="${s + 6}" height="11" rx="3" fill="#F2B8A0" ${J}/>${tag(0, -h * .42, w)}</g>`; };
  const tag = (x, y, w) => `<g transform="translate(${x} ${y})"><rect x="-13" y="-11" width="26" height="22" rx="6" fill="#fff" stroke="${N}" stroke-width="2.600"/><text y="6" text-anchor="middle" font-size="16" font-weight="800" fill="${N}">${w}</text></g>`;
  const pickle = (w, x, face) => { const h = 38 + w * 3; return BP.pkAt(x, 0, h, { face }) + tag(x, -h - 13, w); };
  BP.run({
    key: "cpl", title: "Pickle Lever", per: 4, grace: 3,
    how: [["⚖️", "The numbers are weights. The plank tips to the stronger side."], ["↔️", "Slide the pivot, or the pickle. Then press Let go."], ["✖️", "Each side is weight times how far it sits from the pivot."]],
    css: `.msg { min-height: 2.6em !important; } .pl svg { cursor: grab; touch-action: none; }`, cls: "pl",
    round(R) {
      let piv = 5, goal, vals = [], mine = "piv", jarAt = 0, W, load = [], lo = 1, hi = 9, want; const sky = SKY[(R.n * 4 + R.i + (R.n >> 1)) % 4];
      if (R.i === 0) { const jar0 = R.deal("jar", [4, 5, 6, 7, 8, 9, 10, 11, 12]), [a, b, j, p] = R.pick(LIFT(R.level).filter(q => q[0] === jar0)); W = a; jarAt = j; load = [{ w: b, at: p }]; goal = "lift"; lo = j + 1; hi = p - 1; want = k => b * (p - k) > a * (k - j); }
      if (R.i === 1) { const [a, b, j, p] = R.deal("even" + (R.level > 1 ? 2 : ""), EVEN(R.level), String); W = a; jarAt = j; load = [{ w: b, at: p }]; goal = "even"; lo = j + 1; hi = p - 1; }
      if (R.i > 1) for (;;) { // the pivot stays, a pickle moves
        mine = "me"; goal = "even"; piv = R.int(3, R.level > 1 ? 5 : 4); const d = R.int(1, piv), far = 10 - piv; jarAt = piv - d; W = R.int(4, 9 + R.level * 2); const w = R.int(2, 6), x = R.int(2, far), o = R.i === 3 ? { w: R.int(1, 5), at: R.int(1, far) } : null; if (o && o.at === x) continue;
        if (W * d !== w * x + (o ? o.w * o.at : 0) || W <= w) continue; load = [{ w, at: 10 }]; if (o) load.push({ w: o.w, at: piv + o.at, fixed: 1 }); lo = piv + 1; hi = 10; const from = [10, lo].find(k => k !== piv + x && (!o || Math.abs(k - piv - o.at) > 1)); if (from === undefined) continue; load[0].at = from; break;
      }
      R.id = [W, jarAt, piv].concat(load.map(q => q.w + (q.fixed ? "@" + q.at : ""))).join("-") + (mine === "piv" ? "p" + load[0].at : "");
      const start = mine === "piv" ? piv : load[0].at, get = () => (mine === "piv" ? piv : load[0].at), taken = k => mine !== "piv" && load.slice(1).some(q => q.at === k);
      const left = () => W * (piv - jarAt), right = () => load.reduce((a, q) => a + q.w * (q.at - piv), 0); want = want || (k => { const was = get(); put(k); const ok = left() === right(); put(was); return ok; });
      function put(k) { if (mine === "piv") piv = k; else load[0].at = k; }
      let busy = false, ang = 0, free = false, seen = R.i > 0 && R.level < 3;
      const svg = R.svg(340, 236, "");
      function draw(face) {
        const px = X(piv), board = (x, t, on, w) => `<rect x="${x - w / 2}" y="203" width="${w}" height="29" rx="8" fill="${on ? "#F6DE8D" : "#FBF7EE"}" ${J}/><text x="${x}" y="224" text-anchor="middle" font-size="16" font-weight="800" fill="${N}">${t}</text>`;
        const L = left(), Q = right(), rt = load.length > 1 ? load.map(q => `${q.w}×${q.at - piv}`).join(" + ") + ` = ${Q}` : `${load[0].w} × ${load[0].at - piv} = ${Q}`;
        svg.innerHTML = `<rect width="340" height="236" fill="${sky[0]}"/><path d="M0 120q80-34 170-14t170-10v92H0z" fill="${sky[1]}"/>${!sky[3] ? "" : Array.from({ length: 9 }, (_, k) => `<path d="M${k * 42 - 6} ${GY}v-40l8-9 8 9v40z" fill="#FBF7EE" stroke="#C5D3DD" stroke-width="3"/>`).join("")}<path d="M0 ${GY}h340v60H0z" fill="${sky[2]}" ${J}/><circle cx="168" cy="32" r="16" fill="#F6DE8D" ${J}/>` +
          `<path d="M${px} ${GY - H}l24 ${H}h-48z" fill="#D9776C" ${J}/>${mine === "piv" && !free ? `<path d="M${px - 32} ${GY - 9}l-9-7v14zM${px + 32} ${GY - 9}l9-7v14z" fill="${N}"/>` : ""}` + (free ? "" : `<path d="M${X(-.45)} ${GY}v${-H + 2}M${X(10.45)} ${GY}v${-H + 2}" stroke="${N}" stroke-width="11" stroke-linecap="butt"/><path d="M${X(-.45)} ${GY - 2}v${-H + 4}M${X(10.45)} ${GY - 2}v${-H + 4}" stroke="#C9A98A" stroke-width="5"/>`) +
          `<g transform="translate(${px} ${GY - H}) rotate(${(ang * 57.3).toFixed(2)})"><rect x="${X(-.6) - px}" y="-9" width="${U * 11.2}" height="11" rx="4" fill="#E0C49B" ${J}/>${Array.from({ length: 11 }, (_, k) => (k === piv ? "" : `<text x="${X(k) - px}" y="17" text-anchor="middle" font-size="12.500" font-weight="800" fill="${N}">${Math.abs(k - piv)}</text>`)).join("")}<g transform="translate(0 -11)">${jar(W, X(jarAt) - px)}${load.map(q => pickle(q.w, X(q.at) - px, face)).join("")}${mine !== "piv" && !free ? `<path d="M${X(load[0].at) - px - 21} -16l-8-6v12zM${X(load[0].at) - px + 21} -16l8-6v12z" fill="${N}"/>` : ""}</g></g>` +
          (seen || free ? board(78, `${W} × ${piv - jarAt} = ${L}`, L > Q, 128) + board(load.length > 1 ? 244 : 258, rt, Q > L, load.length > 1 ? 172 : 132) : `<text x="170" y="223" text-anchor="middle" font-size="16" font-weight="800" fill="${N}">Which side is stronger?</text>`);
      }
      const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span>${mine === "piv" ? "Pivot" : "Pickle"}</span><input type="range" min="${lo}" max="${hi}" step="1" value="${start}">`; R.ctl.appendChild(l); const inp = l.querySelector("input");
      function set(k) { if (busy || R.over) return; k = Math.max(lo, Math.min(hi, k)); if (taken(k)) k = k + (k > get() && k < hi ? 1 : -1); if (k < lo || taken(k)) return; if (k !== get()) BP.sfx.tap(); put(k); inp.value = k; free = false; ang = 0; draw(); }
      inp.addEventListener("input", () => { if (busy) { inp.value = get(); return; } set(+inp.value); });
      let on = false; const at = e => { const r = svg.getBoundingClientRect(); return Math.round(((e.clientX - r.left) * 340 / r.width - 35) / U); };
      svg.addEventListener("pointerdown", e => { on = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} set(at(e)); }); svg.addEventListener("pointermove", e => { if (on) set(at(e)); }); ["pointerup", "pointercancel"].forEach(n => svg.addEventListener(n, () => { on = false; }));
      function go() {
        if (busy || R.over) return; busy = true; free = true; ang = 0; let v = 0, t = 0, hit = 0; const L = left(), Q = right(), T = Q - L, I = W * (piv - jarAt) ** 2 + load.reduce((a, q) => a + q.w * (q.at - piv) ** 2, 0) + 20, arm = k => Math.min(.62, Math.asin(Math.min(1, (H - 4) / (k * U)))), max = T > 0 ? arm(10.6 - piv) : arm(piv + .6);
        R.msg("Let go!", true);
        R.loop(dt => {
          t += dt; if (T) { v += Math.sign(T) * Math.min(5, Math.max(1.2, Math.abs(T) / I * 14)) * dt; ang += v * dt; if (Math.abs(ang) >= max) { ang = Math.sign(T) * max; if (!hit++) BP.tone(170, .18, { type: "triangle", vol: .1 }); v = hit < 3 ? -v * .22 : 0; } } else ang = Math.sin(t * 5) * .05 * Math.max(0, 1 - t / 1.8);
          draw(T > 0 ? "smile" : T < 0 ? "wow" : "smile"); if (t < (T ? 1.9 : 2)) return;
          busy = false;
          if (goal === "even" ? !T : T > 0) { R.win([`The heavy jar sits close to the pivot, so a small pickle can lift it.`, "Weight times distance is the same on both sides, so it balances.", "A light pickle far out can hold up a heavy jar.", "Add up both pickles, and the two sides match."][R.i]); return false; }
          R.oops(mine === "piv" ? (T < 0 ? "The jar side is stronger. Move the pivot nearer to the jar." : "The pickle side is stronger. Move the pivot nearer to the pickle.") : T < 0 ? "The jar side is stronger. Move the pickle farther out." : "The pickle side is stronger. Move the pickle closer in."); if (!T) R.msg("It balances. Now make the jar go up."); return false;
        });
      }
      R.button("Let go", go, "butter"); draw();
      R.msg([`The jar weighs ${W}. The pickle weighs only ${load[0].w}. Lift the jar!`, "Now make it balance. Where should the pivot go?", "The pivot is stuck. Move the pickle to make it balance.", "Two pickles now. Move the one with arrows to make it balance."][R.i]);
      let best = null; for (let k = lo; k <= hi; k++) if (!taken(k) && want(k) && best === null) best = k;
      R.helper(() => { if (busy) return; set(best); seen = true; draw(); R.msg("Try it here. Press Let go."); });
      R.sol = best;
    }
  });
})();
