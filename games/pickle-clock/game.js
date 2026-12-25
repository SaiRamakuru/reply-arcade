/* Pickle Clock (Gherkin, ages 7 to 9): turn the real hands. The hour hand creeps along as the minute hand goes round. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, CX = 116, CY = 128, W = `stroke="${N}" stroke-linejoin="round" stroke-linecap="round"`;
  const DAY = { 1: ["Time to paint the van.", "van"], 2: ["Time to play ball.", "ball"], 3: ["Time to feed the fish.", "fish"], 4: ["Time for a boat ride.", "boat"], 5: ["Time to bake a cake.", "cake"], 6: ["Dinner time.", "can"], 7: ["Time to wake up.", "sun"], 8: ["Breakfast time.", "egg"], 9: ["Time to water the garden.", "tree"], 10: ["Snack time.", "apple"], 11: ["Time to fly a kite.", "kite"], 12: ["Lunch time.", "bun"] };
  const pt = (r, deg) => [CX + r * Math.sin(deg * Math.PI / 180), CY - r * Math.cos(deg * Math.PI / 180)], P = (r, d) => pt(r, d).map(v => v.toFixed(1)).join(" ");
  BP.run({
    key: "mpc", title: "Pickle Clock", per: 5, grace: 2,
    how: [["🕐", "Drag the hands. The long one is for minutes."], ["👀", "Watch the short hand creep as the long one goes around."], ["✅", "When it matches, tap Done."]],
    css: `#clk { cursor: grab; touch-action: none; } .pcn { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; } .pcn .act { padding: 6px 4px; font-size: 17px; white-space: nowrap; }`,
    round(R) {
      const kind = ["hour", "half", "quarter", "five", "until"][R.i], L = R.level; let h = R.int(1, 12), m = 0, word, tell;
      if (kind === "half") m = 30; if (kind === "quarter") m = R.pick([15, 45]); if (kind === "five") m = R.pick(L > 1 ? [35, 40, 50, 55, 25] : [10, 20, 25, 35, 40, 50]); if (kind === "until") m = R.pick([10, 15, 20, 25, 30, 40]);
      const gap = kind === "until" ? R.pick(L > 1 ? [35, 40, 45, 50, 55] : m < 25 ? [20, 25, 30] : [15, 20, 25]) : 0, n60 = x => (x % 12) || 12, goal = ((h % 12) * 60 + m + gap) % 720, start = (h % 12) * 60 + m, two = v => String(v).padStart(2, "0"), dig = t => `${n60(Math.floor(t / 60))}:${two(t % 60)}`;
      let t = kind === "until" ? start : (goal + 720 - R.pick([95, 130, 170, 205]) - goal % 5) % 720, turned = 0; if (kind === "hour") t = ((goal + 720 - 150) % 720); t -= t % 5;
      const act = DAY[n60(Math.floor(goal / 60) + (goal % 60 > 30 ? 1 : 0))];
      if (kind === "hour") { word = `${h} o'clock`; tell = `Set the clock to ${h} o'clock.`; } if (kind === "half") { word = `half past ${h}`; tell = `Set the clock to half past ${h}.`; }
      if (kind === "quarter") { word = m === 15 ? `quarter past ${h}` : `quarter to ${n60(h + 1)}`; tell = `Set the clock to ${word}.`; } if (kind === "five") { word = dig(goal); tell = `Set the clock to ${word}.`; }
      const face = Array.from({ length: 60 }, (_, k) => `<path d="M${P(92, k * 6)}L${P(k % 5 ? 88 : 83, k * 6)}" stroke="${N}" stroke-width="${k % 5 ? 1.6 : 3.4}" stroke-linecap="round"/>`).join("") + Array.from({ length: 12 }, (_, k) => { const [x, y] = pt(68, (k + 1) * 30); return L > 2 && (k + 1) % 3 ? "" : `<text x="${x.toFixed(1)}" y="${(y + 7.5).toFixed(1)}" text-anchor="middle" font-size="21" font-weight="800" fill="${N}">${k + 1}</text>`; }).join("");
      const svg = R.svg(340, 288, `<rect width="340" height="288" fill="#F6E3D6"/>${[0, 1, 2, 3].map(r => Array.from({ length: 7 }, (_, k) => `<circle cx="${(r % 2 ? 26 : 0) + k * 56}" cy="${20 + r * 64}" r="4" fill="#EED0BE"/>`).join("")).join("")}<path d="M0 246h340v42H0z" fill="#C9A98A"/><path d="M0 246h340" stroke="${N}" stroke-width="4"/>
        <path d="M66 230l-12 20M166 230l12 20" stroke-width="9" ${W}/><circle cx="50" cy="42" r="17" fill="#F6DE8D" stroke-width="4" ${W}/><circle cx="182" cy="42" r="17" fill="#F6DE8D" stroke-width="4" ${W}/><circle cx="${CX}" cy="${CY}" r="110" fill="#A9C79A" stroke-width="4" ${W}/><circle cx="${CX}" cy="${CY}" r="97" fill="#FFFDF8" stroke-width="3.5" ${W}/><g id="arc"></g>${face}<g id="hands"></g><circle id="clk" cx="${CX}" cy="${CY}" r="110" fill="transparent"/>
        <rect x="240" y="16" width="90" height="110" rx="10" fill="#FFFDF8" stroke-width="3.5" ${W}/><path d="M268 16l17-10 17 10" fill="none" stroke-width="3" ${W}/>${BP.picAt(act[1], 285, kind === "half" || kind === "quarter" ? 52 : 58, 58)}${(kind === "five" || kind === "until" ? [dig(goal)] : kind === "hour" ? [word] : word.split(/ (?=past|to)/)).map((w, k, l) => `<text x="285" y="${(l.length > 1 ? 100 : 112) + k * 17}" text-anchor="middle" font-size="${kind === "five" || kind === "until" ? 22 : 16}" font-weight="800" fill="${N}">${w}</text>`).join("")}${BP.pkAt(278, 266, 104)}`);
      const hands = svg.querySelector("#hands"), arc = svg.querySelector("#arc");
      const paint = () => {
        hands.innerHTML = (kind === "until" ? `<path d="M${CX} ${CY}L${P(76, start % 60 * 6)}" stroke="#C6D2DC" stroke-width="7" stroke-linecap="round"/>` : "") + `<path d="M${CX} ${CY}L${P(46, t / 2)}" stroke="${N}" stroke-width="14" stroke-linecap="round"/><path d="M${CX} ${CY}L${P(46, t / 2)}" stroke="#F2B8A0" stroke-width="7.500" stroke-linecap="round"/><path d="M${CX} ${CY}L${P(80, t % 60 * 6)}" stroke="${N}" stroke-width="10" stroke-linecap="round"/><path d="M${CX} ${CY}L${P(80, t % 60 * 6)}" stroke="#A8CFE8" stroke-width="4.500" stroke-linecap="round"/><circle cx="${CX}" cy="${CY}" r="7.500" fill="#F6DE8D" stroke-width="3" ${W}/>`;
        if (kind === "until" && turned > 0) { const a = start % 60 * 6, w = Math.min(359, turned * 6); arc.innerHTML = `<path d="M${CX} ${CY}L${P(95, a)}A95 95 0 ${w > 180 ? 1 : 0} 1 ${P(95, a + w)}z" fill="#F6DE8D" opacity=".75"/>` + Array.from({ length: Math.floor(turned / 5) }, (_, k) => `<circle cx="${pt(95, a + (k + 1) * 30)[0].toFixed(1)}" cy="${pt(95, a + (k + 1) * 30)[1].toFixed(1)}" r="4.500" fill="${N}"/>`).join(""); } else arc.innerHTML = "";
      };
      const by = d => { if (R.over || !d) return; if (kind === "until") { if (turned + d < 0 || turned + d > 55) return; turned += d; } t = (t + d + 720) % 720; BP.tone(t % 60 ? 520 : 700, .05, { type: "triangle", vol: .05 }); paint(); };
      let grab = null; const at = e => { const b = svg.getBoundingClientRect(), k = 340 / b.width, x = (e.clientX - b.left) * k - CX, y = (e.clientY - b.top) * k - CY; return [Math.hypot(x, y), (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360]; }, off = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
      const clk = svg.querySelector("#clk"), move = e => { if (!grab) return; const a = at(e)[1]; if (grab === "m") { let d = Math.round(a / 30) * 5 - t % 60; if (d > 30) d -= 60; if (d < -30) d += 60; by(d); } else { let d = Math.round(a * 2 / 5) * 5 - t; if (d > 360) d -= 720; if (d < -360) d += 720; by(d); } };
      clk.addEventListener("pointerdown", e => { const [r, a] = at(e); grab = kind !== "until" && r < 60 && off(a, t / 2) < off(a, t % 60 * 6) ? "h" : "m"; try { clk.setPointerCapture(e.pointerId); } catch (x) {} move(e); });
      clk.addEventListener("pointermove", move); ["pointerup", "pointercancel"].forEach(v => clk.addEventListener(v, () => { grab = null; }));
      paint(); R.go = by; R.sol = () => (goal - t + 720) % 720;
      if (kind === "until") {
        const q = `It's ${dig(start)}. How many minutes until ${dig(goal)}?`; R.msg(q, true); BP.say(`It's ${n60(Math.floor(start / 60))}, ${start % 60}. How many minutes until ${n60(Math.floor(goal / 60))}, ${goal % 60 || "o'clock"}?`);
        R.choices(R.mix([gap, gap + 5, gap - 5]).map(v => ({ v, html: `${v}` })), v => v === gap ? R.win(`${gap} minutes. Each number on the clock is 5 more.`) : R.oops("Turn the long hand to that time. Then count the dots by fives."));
        R.helper(() => { by(R.sol()); R.msg(`Count the dots by fives. It's ${gap}.`); }); R.want = gap; return;
      }
      R.msg(`${act[0]} ${tell}`, true); BP.say(`${act[0]} ${kind === "five" ? `Set the clock to ${h}, ${m}.` : tell}`);
      R.ctl.innerHTML = `<div class="pcn acts"></div>`; const box = R.ctl.firstChild; box.style.display = "grid";
      [["−5 min", -5], ["+5 min", 5], ["+1 hour", 60]].forEach(([l, d]) => R.button(l, () => by(d), "quiet"));
      R.button("Done", () => {
        if (t === goal) return R.win({ hour: "At o'clock, the long hand points straight up.", half: "At half past, the short hand is halfway to the next number.", quarter: "A quarter of an hour is 15 minutes.", five: `The long hand on ${m / 5} means ${m} minutes.` }[kind]);
        if (t % 60 !== goal % 60) return R.oops({ hour: "For o'clock, the long hand points straight up at 12.", half: "For half past, the long hand points straight down at 6.", quarter: m === 15 ? "For quarter past, the long hand points at 3." : "For quarter to, the long hand points at 9.", five: "Count by fives around the clock for the long hand." }[kind]);
        R.oops(kind === "quarter" && m === 45 ? "The long hand is right. Quarter to means almost that hour." : "The long hand is right. Now look at the short hand. It shows the hour.");
      }, "butter");
      R.helper(() => { by(R.sol()); R.msg("Like this. Now tap Done."); });
    }
  });
})();
