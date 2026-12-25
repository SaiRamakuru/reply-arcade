/* Moon Phases (Dill, ages 10 to 12): move the moon around Earth on a view from above, and see its shape change from the ground. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, W = 340, H = 284, CX = 196, CY = 142, OR = 86, D = Math.PI / 180, SKY = "#36526B";
  const NAME = ["new moon", "waxing crescent", "first quarter", "waxing gibbous", "full moon", "waning gibbous", "last quarter", "waning crescent"];
  const KEEP = ["That's a new moon. Its lit side faces away from us.", "That's a waxing crescent. Waxing means growing.", "That's a first quarter. The right half is lit.", "That's a waxing gibbous. More than half, and growing.", "That's a full moon. We see its whole lit side.", "That's a waning gibbous. Waning means shrinking.", "That's a last quarter. The left half is lit.", "That's a waning crescent. A new moon comes next."];
  // the moon as seen from the northern half of Earth. a: how far round it is from the sun, counterclockwise, in degrees
  const phase = (x, y, r, a) => { a = (a % 360 + 360) % 360; const wax = a <= 180, k = Math.abs(Math.cos(a * D)) * r, big = a > 90 && a < 270, s = wax ? 1 : 0, back = big ? s : 1 - s; return `<circle cx="${x}" cy="${y}" r="${r}" fill="#4F6B83"/>${a < 1 || a > 359 ? "" : `<path d="M${x} ${y - r}A${r} ${r} 0 0 ${s} ${x} ${y + r}A${k.toFixed(2)} ${r} 0 0 ${back} ${x} ${y - r}z" fill="#FBF3DC"/>`}<g fill="#8FA3B3" opacity=".28"><circle cx="${x - r * .3}" cy="${y - r * .25}" r="${r * .2}"/><circle cx="${x + r * .28}" cy="${y + r * .32}" r="${r * .25}"/><circle cx="${x + r * .32}" cy="${y - r * .38}" r="${r * .13}"/></g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="2.500"/>`; };
  const two = t => t.replace(" ", t.length > 11 ? "|" : " ");
  const half = (x, y, r, day, night) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${night}"/><path d="M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}z" fill="${day}"/>`; // the sun is on the right
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 16a14 14 0 0 1 0-27 20 20 0 0 1 38-7 17 17 0 0 1 29 13 11 11 0 0 1 0 21z" fill="#DCE6EE" stroke="#fff" stroke-width="2.500"/></g>`;
  BP.run({
    key: "vmp", title: "Moon Phases", per: 5, grace: 2,
    how: [["🌙", "Drag the moon around Earth. We look down from above."], ["☀️", "The side facing the sun is always lit. How much of it can we see?"], ["🌎", "Shapes are as seen from the northern half of Earth. In the south they look flipped."]],
    css: `.mp .scene { touch-action: none; cursor: pointer; } .mp text { font-weight: 700; }`, cls: "mp",
    round(R) {
      if (R.i === 4) return eclipse();
      const n = R.level === 1 ? 8 : 24, one = 360 / n, tol = R.level === 1 ? 0 : 1, deck = f => { const r = BP.shuffle(f, BP.rng(R.i * 31 + 5)); return r[(R.n - 1) % r.length]; };
      const weeks = R.i === 3 ? (R.level === 1 ? 1 : deck([1, 2, 3])) : 0, from = weeks ? deck([0, 2, 4, 6, 1, 3, 5]) : 0, goal8 = weeks ? (from + weeks * 2) % 8 : [[2, 4, 6, 0], [1, 3, 5, 7], [6, 1, 2, 5]][R.i][(R.n - 1) % 4], goal = goal8 * n / 8;
      const dim = R.i === 2; let at = weeks ? from * n / 8 : goal8 === 0 ? n / 2 : R.i ? n / 8 * [0, 4, 0][R.i] || 0 : 0, moved = 0, look = !dim; if (at === goal) at = (goal + n / 2) % n;
      const card = (y, t, u, id) => `<g><rect x="6" y="${y}" width="86" height="126" rx="14" fill="${SKY}" stroke="#8FA8BC" stroke-width="2.500"/><text x="49" y="${y + 17}" text-anchor="middle" font-size="12.500" fill="#fff">${t}</text><g id="${id}"></g>${u}</g>`, sub = (y, t) => t.split("|").map((q, k, l) => `<text x="49" y="${y + (l.length > 1 ? 105 : 110) + k * 13}" text-anchor="middle" font-size="11.500" fill="#DCEBF5">${q}</text>`).join("");
      const svg = R.svg(W, H, `<rect width="${W}" height="${H}" fill="#2F4A62"/>${Array.from({ length: 22 }, () => `<circle cx="${R.int(100, 336)}" cy="${R.int(6, 278)}" r="${R.pick([1, 1.5, 2])}" fill="#DCEBF5" opacity=".7"/>`).join("")}` +
        `<circle cx="${W + 12}" cy="${CY}" r="44" fill="#F6DE8D" stroke="#fff" stroke-width="3"/>${[-84, -42, 0, 42, 84].map(d => `<path d="M${d ? 326 : 302} ${CY + d}h-16M${d ? 316 : 292} ${CY + d - 5}l-7 5 7 5" fill="none" stroke="#F6DE8D" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`).join("")}` +
        `<circle cx="${CX}" cy="${CY}" r="${OR}" fill="none" stroke="#8FA8BC" stroke-width="2.500" stroke-dasharray="3 7"/><path d="M${CX + 62} ${CY - 60}A${OR} ${OR} 0 0 0 ${CX + 40} ${CY - 77}" fill="none" stroke="none"/>` +
        `<path d="M${CX + 24} ${CY - 34}A42 42 0 0 0 ${CX - 24} ${CY - 34}" fill="none" stroke="#A8CFE8" stroke-width="2.600" stroke-linecap="round"/><path d="M${CX - 18} ${CY - 43}l-8 10 13 1" fill="none" stroke="#A8CFE8" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>` +
        `${half(CX, CY, 23, "#A8CFE8", "#5D7E98")}<path d="M${CX - 9} ${CY - 13}q10-6 16 1-2 9-9 8-10 0-7-9zM${CX - 13} ${CY + 6}q8-3 11 3-1 8-6 9-7-5-5-12zM${CX + 8} ${CY + 7}q7-3 8 2-2 7-7 7-4-4-1-9z" fill="#A9C79A" opacity=".85"/><circle cx="${CX}" cy="${CY}" r="23" fill="none" stroke="#fff" stroke-width="2.500"/><text x="${CX}" y="${CY + 39}" text-anchor="middle" font-size="12" fill="#fff">Earth</text><text x="322" y="${CY + 64}" text-anchor="middle" font-size="12" fill="#fff">sun</text>` +
        Array.from({ length: n }, (_, k) => `<circle class="sl" data-k="${k}" cx="${(CX + OR * Math.cos(k * one * D)).toFixed(1)}" cy="${(CY - OR * Math.sin(k * one * D)).toFixed(1)}" r="${n === 8 ? 4 : 2.4}" fill="#8FA8BC"/>`).join("") + `<g id="mn"></g>` + (weeks ? `<g id="gh"></g>` : "") +
        card(8, weeks ? "tonight" : dim ? "find this" : "match this", weeks ? sub(8, two(NAME[from])) : dim ? sub(8, two(NAME[goal8])) : "", "tg") + card(148, "you see", `<g id="nm"></g>`, "lv"), `role="img" aria-label="Earth from above, with the sun on the right and the moon going around"`);
      const q = s => svg.querySelector(s); q("#tg").innerHTML = phase(49, 65, 31, (weeks ? from : goal8) * 45); if (weeks) { const a = from * 45 * D; q("#gh").innerHTML = `<circle cx="${CX + OR * Math.cos(a)}" cy="${CY - OR * Math.sin(a)}" r="15" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>`; }
      function draw() {
        const a = at * one, x = CX + OR * Math.cos(a * D), y = CY - OR * Math.sin(a * D), t = -a * D + Math.PI, r = 19; // the gold arc hugs the half that faces Earth
        const arc = `M${(x + r * Math.cos(t - 1.4)).toFixed(1)} ${(y + r * Math.sin(t - 1.4)).toFixed(1)}A${r} ${r} 0 0 1 ${(x + r * Math.cos(t + 1.4)).toFixed(1)} ${(y + r * Math.sin(t + 1.4)).toFixed(1)}`;
        q("#mn").innerHTML = `<g tabindex="0" role="slider" aria-label="moon" aria-valuemin="0" aria-valuemax="${n - 1}" aria-valuenow="${at}" aria-valuetext="${Math.round(a)} degrees around">${half(x.toFixed(1), +y.toFixed(1), 14, "#FBF3DC", "#5F7A90")}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="none" stroke="#fff" stroke-width="2.500"/><path d="${arc}" fill="none" stroke="#F2B8A0" stroke-width="3.500" stroke-linecap="round"/></g>`;
        q("#lv").innerHTML = look ? phase(49, 205, 31, a) : phase(49, 205, 31, 0) + cloud(48, 199, .84) + cloud(51, 219, .8); q("#nm").innerHTML = "";
      }
      const put = k => { k = (k % n + n) % n; if (k === at || R.over) return; let d = k - at; if (d > n / 2) d -= n; if (d < -n / 2) d += n; moved += d; at = k; look = !dim && !weeks; draw(); };
      if (weeks) look = false;
      const go = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width - CX, y = CY - (e.clientY - r.top) * W / r.width; if (x < -100) return; put(Math.round(Math.atan2(y, x) / D / one)); }; let on = false, byHand = false;
      svg.addEventListener("pointerdown", e => { on = byHand = true; go(e); }); const mv = e => { if (on) go(e); }, up = () => { on = false; }; window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); R.clean(() => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); });
      svg.addEventListener("click", e => { if (byHand) { byHand = false; return; } const s = e.target.closest(".sl"); if (s) put(+s.dataset.k); });
      svg.addEventListener("keydown", e => { const d = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); put(at + d); q("#mn g").focus(); } });
      const off = () => { let d = at - goal; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d; };
      function check() {
        const d = off(); look = true; draw();
        if (Math.abs(d) <= tol) { at = goal; draw(); q("#nm").innerHTML = sub(148, two(NAME[goal8])); return R.win(weeks ? ["", "A week later, it's a quarter of the way around.", "Two weeks later, it's halfway around.", "Three weeks later, it's three quarters of the way around."][weeks] : KEEP[goal8]); }
        if (weeks) { const net = ((at - from * n / 8) % n + n) % n / n * 4; return R.oops(moved < 0 && net > 2 && weeks < 3 ? "The moon goes around the other way. Follow the blue arrow." : net < weeks ? "Not far enough. One week is about a quarter of the way around." : "Too far. One week is about a quarter of the way around."); }
        const a = at * one, lit = x => (1 - Math.cos(x * D)) / 2, L = lit(a), G = lit(goal8 * 45), side = x => (x % 180 < 1 ? 0 : x < 180 ? 1 : -1);
        if (side(a) && side(goal8 * 45) && side(a) !== side(goal8 * 45)) return R.oops(side(a) > 0 ? "Now the right side is lit. We need the left side." : "Now the left side is lit. We need the right side.");
        R.oops(L > G ? "Too much of it is lit. Move it closer to the sun." : "Not enough of it is lit. Move it farther from the sun.");
      }
      R.button("Check", check, "butter"); draw();
      R.msg(weeks ? `Where will the moon be ${["", "one week", "two weeks", "three weeks"][weeks]} from tonight?` : dim ? "Clouds hide the view. Where is the moon when it looks like this?" : R.i ? "Which side is lit? Move the moon to match." : "Drag the moon until it matches tonight's shape.");
      R.helper(() => { at = goal; look = true; draw(); R.msg("Here it is. Tap Check."); }); R.sol = { slot: goal };

      function eclipse() {
        const solar = R.n % 2 === 0, m0 = R.int(2, 4) + (R.level > 1 ? 1 : 0), EX = 194, Y = 126, amp = 62, far = 92; let m = m0 + 3 > 6 ? 1 : 7; m = [1, 2, 6, 7, 12].find(k => (k - m0) % 6 !== 0) || 1;
        const hit = k => (k - m0) % 6 === 0, dy = k => amp * Math.sin((k - m0) * Math.PI / 6) * (R.level === 3 ? -1 : 1), mx = solar ? EX - far : EX + far;
        const sv = R.svg(W, 252, `<rect width="${W}" height="252" fill="#2F4A62"/>${Array.from({ length: 24 }, () => `<circle cx="${R.int(60, 336)}" cy="${R.int(6, 246)}" r="${R.pick([1, 1.5, 2])}" fill="#DCEBF5" opacity=".7"/>`).join("")}<circle cx="-14" cy="${Y}" r="56" fill="#F6DE8D" stroke="#fff" stroke-width="3"/><path d="M52 ${Y}H336" stroke="#8FA8BC" stroke-width="2" stroke-dasharray="2 7"/><g id="sc"></g><text x="20" y="${Y + 5}" text-anchor="middle" font-size="13" fill="${N}">sun</text><text x="332" y="243" text-anchor="end" font-size="11" fill="#A9BFD0">The tilt is drawn extra big.</text>`, `role="img" aria-label="side view of the sun, Earth and the moon"`);
        const show = k => {
          const d = dy(k), y = Y - (solar ? -d : d), w = hit(k);
          sv.querySelector("#sc").innerHTML = (solar ? `<path d="M${mx} ${y - 11}L${mx + far + 26} ${y - 4}v8L${mx} ${y + 11}z" fill="#1F3547" opacity=".85"/>` : `<path d="M${EX} ${Y - 25}L336 ${Y - 13}v26L${EX} ${Y + 25}z" fill="#1F3547" opacity=".85"/><text x="306" y="${Y + 34}" text-anchor="middle" font-size="12" fill="#DCEBF5">shadow</text>`) +
            `<path d="M${EX - far - 12} ${(Y + d * (far + 12) / far).toFixed(1)}L${EX + far + 12} ${(Y - d * (far + 12) / far).toFixed(1)}" stroke="#F2B8A0" stroke-width="3" stroke-linecap="round"/>` +
            `<g transform="translate(${EX} ${Y}) scale(-1 1)">${half(0, 0, 25, "#A8CFE8", "#5D7E98")}</g><path d="M${EX - 14} ${Y - 14}q11-7 18 0-2 10-10 9-11 1-8-9zM${EX - 10} ${Y + 4}q10-3 14 4-2 9-8 10-8-5-6-14z" fill="#A9C79A" opacity=".85"/><circle cx="${EX}" cy="${Y}" r="25" fill="none" stroke="#fff" stroke-width="2.500"/>${solar && w ? `<circle cx="${EX - 20}" cy="${Y}" r="5" fill="#1F3547"/>` : ""}<text x="${EX}" y="${Y + 43}" text-anchor="middle" font-size="12" fill="#fff">Earth</text>` +
            `<g transform="translate(${mx} ${y.toFixed(1)}) scale(-1 1)">${!solar && w ? `<circle r="12" fill="#C98F70"/>` : half(0, 0, 12, "#FBF3DC", "#5F7A90")}</g><circle cx="${mx}" cy="${y.toFixed(1)}" r="12" fill="none" stroke="#fff" stroke-width="2.500"/><text x="${mx}" y="${(y > Y + 1 ? y + 26 : y - 19).toFixed(1)}" text-anchor="middle" font-size="12" fill="#fff">${solar ? "new moon" : "full moon"}</text>`;
        };
        const l = document.createElement("label"); l.className = "sld"; l.innerHTML = `<span>Month</span><input type="range" min="1" max="12" step="1" value="${m}" aria-label="month"><b>${m}</b>`; R.ctl.appendChild(l); const inp = l.querySelector("input"), set = k => { m = k; inp.value = k; l.querySelector("b").textContent = k; show(k); };
        inp.addEventListener("input", () => { if (!R.over) set(+inp.value); }); show(m);
        R.button("Eclipse!", () => { if (hit(m)) return R.win("The moon's path is tilted, so most months the shadow misses."); const up = (solar ? dy(m) : -dy(m)) < 0; R.oops(solar ? (up ? "The moon's shadow passes above Earth this month." : "The moon's shadow passes below Earth this month.") : up ? "The moon passes above Earth's shadow this month." : "The moon passes below Earth's shadow this month."); }, "butter");
        R.msg(solar ? "A side view. Find a month when the moon's shadow hits Earth." : "A side view. Find a month when the moon is in Earth's shadow.");
        const ans = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(hit); R.helper(() => { set(ans[0]); R.msg("They line up this month. Tap Eclipse."); }); R.sol = { month: ans[ans.length - 1] };
      }
    }
  });
})();
