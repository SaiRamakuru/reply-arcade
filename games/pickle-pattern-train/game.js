/* Pickle Pattern Train (Sprout, ages 4 to 6): spot what repeats and load the empty wagon. Then the train rolls off and the next one pulls in. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, s = `stroke="${N}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`, w = i => `<svg viewBox="0 0 64 64">${i}</svg>`;
  const T = {
    pickle: `<svg viewBox="12 2 40 62">${BP.pkG({})}</svg>`,
    ball: w(`<circle cx="32" cy="32" r="25" fill="#F2B8A0" ${s}/><path d="M9 32q23-14 46 0" fill="none" ${s}/>`),
    star: w(`<path d="M32 5l8 17 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z" fill="#F6DE8D" ${s}/>`),
    block: w(`<rect x="9" y="9" width="46" height="46" rx="6" fill="#A8CFE8" ${s}/>`),
    heart: w(`<path d="M32 56C6 38 6 12 22 12q8 0 10 10 2-10 10-10c16 0 16 26-10 44z" fill="#E3A79A" ${s}/>`),
    moon: w(`<path d="M42 6a27 27 0 1 0 14 38A22 22 0 0 1 42 6z" fill="#C9BFDF" ${s}/>`),
    leaf: w(`<path d="M10 54C4 24 22 8 56 8c2 34-14 52-44 46z" fill="#8DB87A" ${s}/><path d="M6 60Q24 32 42 22" fill="none" ${s}/>`),
    fish: w(`<path d="M44 32l15-14v28z" fill="#6FA3CF" ${s}/><ellipse cx="27" cy="32" rx="22" ry="16" fill="#6FA3CF" ${s}/><circle cx="17" cy="28" r="3.5" fill="${N}"/>`),
    flower: w([0, 72, 144, 216, 288].map(a => `<circle cx="32" cy="15" r="11" transform="rotate(${a} 32 32)" fill="#CCBFDD" ${s}/>`).join("") + `<circle cx="32" cy="32" r="9" fill="#F6DE8D" ${s}/>`),
    boat: w(`<path d="M31 6v34" ${s}/><path d="M35 9l18 26H35z" fill="#FFF7E8" ${s}/><path d="M6 42h52l-9 15H15z" fill="#D9776C" ${s}/>`),
    mushroom: w(`<path d="M24 34h16l3 22H21z" fill="#FFF7E8" ${s}/><path d="M5 36Q6 8 32 8t27 28q-27 8-54 0z" fill="#D9776C" ${s}/><circle cx="23" cy="22" r="5" fill="#FFF7E8"/><circle cx="42" cy="26" r="4" fill="#FFF7E8"/>`),
    sun: w(`<path d="M32 3v8M32 53v8M3 32h8M53 32h8M12 12l5 5M47 47l5 5M52 12l-5 5M17 47l-5 5" ${s}/><circle cx="32" cy="32" r="15" fill="#F6DE8D" ${s}/>`)
  };
  const KEYS = Object.keys(T), AGAIN = "then it starts again.";
  /* the bits that repeat, from easy to hard, and what to say about them */
  const UNITS = [
    ["ab", "Two things take turns."], ["abb", "One, then two, then again."], ["aab", "Two, then one, then again."],
    ["abc", "Three things take turns."], ["aabb", "Two and two, then again."],
    ["abac", "Four wagons, " + AGAIN], ["abcb", "Four wagons, " + AGAIN], ["abbc", "Four wagons, " + AGAIN], ["aabc", "Four wagons, " + AGAIN]
  ];
  const GROUP = [[0, 1, 2], [1, 2, 3, 4], [3, 4, 5, 6, 7, 8]];
  const ENGINE = `<svg viewBox="0 0 78 84"><g class="puffs" fill="#fff" stroke="${N}" stroke-width="2.500"><circle cx="20" cy="8" r="5"/><circle cx="20" cy="8" r="5"/><circle cx="20" cy="8" r="5"/></g><path d="M14 18h13l-3 18h-7z" fill="#A8CFE8" ${s}/><rect x="8" y="34" width="48" height="30" rx="9" fill="#A9C79A" ${s}/><rect x="46" y="12" width="28" height="52" rx="5" fill="#F2B8A0" ${s}/><rect x="52" y="20" width="16" height="15" rx="3" fill="#fff" ${s}/><circle cx="17" cy="47" r="4.500" fill="#F6DE8D" ${s}/><g id="pal" class="peek">${BP.pupAt(53, 57, 34, "ride")}</g><path d="M42 8h36" ${s}/><path d="M8 62l-7 9h12z" fill="#CCBFDD" ${s}/></svg><i class="wl big" style="left:15%"></i><i class="wl big" style="left:60%"></i>`;
  BP.run({
    key: "ppt", title: "Pickle Pattern Train", pup: "ride", per: 5, grace: 1,
    how: [["🚂", "Say the wagons out loud from left to right."], ["🔁", "Find the part that repeats."], ["👆", "Tap what goes in the empty wagon. Then off it rolls, and the next train comes."]],
    css: `.ptw { position: relative; overflow: hidden; padding: 44px 6px 42px; background: linear-gradient(#DCEBF5 0 62%, #C4DDB9 62%); }
      .ptw::after { content: ""; position: absolute; left: 0; right: 0; bottom: 18px; height: 6px; background: var(--navy); opacity: .5; }
      .ptw .hl { position: absolute; left: 0; right: 0; bottom: 36%; height: 44px; opacity: .7; }
      .pt { position: relative; display: flex; gap: 3px; align-items: flex-end; z-index: 1; } .pt.go { will-change: transform; }
      .pt-eng { flex: 0 0 66px; position: relative; } .pt-eng svg { display: block; width: 100%; overflow: visible; }
      .wag { flex: 1 1 0; min-width: 0; height: 74px; border: 4px solid var(--navy); border-radius: 9px 9px 12px 12px; background: #fff; display: flex; align-items: center; justify-content: center; position: relative; font-size: 24px; font-weight: 800; }
      .wag svg { width: 94%; height: 58px; } .wag.gap { background: #FFF6D2; border-style: dashed; border-top: 4px dashed var(--navy); border-radius: 12px; } .wag.now { background: var(--butter); }
      .wag.in svg, .wag.in span { animation: ptin .4s ease-out; } @keyframes ptin { 0% { transform: translateY(-26px) scale(1.25); } 70% { transform: scale(1.12, .9); } }
      .wl { position: absolute; bottom: -18px; width: 18px; height: 18px; border-radius: 50%; border: 3px solid var(--navy); background: linear-gradient(var(--navy), var(--navy)) center / 2px 100% no-repeat, linear-gradient(var(--navy), var(--navy)) center / 100% 2px no-repeat, #F6DE8D; } .wag .wl { left: 2px; } .wag .wl + .wl { left: auto; right: 2px; } .wl.big { width: 24px; height: 24px; bottom: -16px; }
      .puffs circle { opacity: 0; transform-box: fill-box; transform-origin: 50% 50%; } .go .puffs circle { animation: ptpuff 1s ease-out infinite; } .go .puffs circle:nth-child(2) { animation-delay: .33s; } .go .puffs circle:nth-child(3) { animation-delay: .66s; } @keyframes ptpuff { 0% { opacity: .95; transform: translate(0, 0) scale(.6); } 100% { opacity: 0; transform: translate(26px, -20px) scale(1.9); } }`,
    round(R) {
      let u, cars, gaps, text, fact, opts; const nums = R.i === 4, lv = R.level;
      if (nums) {
        const up = R.pick(lv === 1 ? [1, 2, 2, 3] : lv === 2 ? [2, 3, 4, 5, 10] : [3, 4, 5, 6, 10]), down = lv > 1 && R.rnd() < .4, n = 5;
        const st = up === 10 ? 10 * R.int(1, 3) : up === 5 ? 5 * R.int(1, 5) : R.int(1, lv === 1 ? 6 : 12); cars = Array.from({ length: n }, (_, k) => st + up * k); if (down) cars.reverse();
        gaps = [R.int(lv === 1 ? 3 : 1, 4)]; text = down ? "The numbers shrink. Which one is missing?" : "The numbers grow. Which one is missing?"; fact = `It goes ${down ? "down" : "up"} by ${up} each time.`;
        const v = cars[gaps[0]]; opts = R.mix([v, v + 1, v - 1]);
      } else {
        const abc = R.mix(KEYS).slice(0, 4), pool = GROUP[Math.min(2, lv - 1 + (R.i === 3 ? 1 : 0))]; u = UNITS[R.pick(pool)]; fact = u[1];
        const p = u[0], n = p.length === 4 && lv > 1 ? 7 : p.length === 2 ? 5 : 6; cars = Array.from({ length: n }, (_, k) => abc["abc".indexOf(p[k % p.length])]);
        const ok = cars.map((_, k) => k).filter(k => k > 0 && (k - p.length >= 0 || (k + p.length < n && k > 1))); // the same place in another go-round has to be on show
        gaps = R.i < 2 && lv === 1 ? [n - 1] : [R.pick(ok)];
        if (R.i === 3) { const more = ok.filter(k => Math.abs(k - gaps[0]) > 1 && Math.abs(k - gaps[0]) !== p.length); if (more.length) gaps = [gaps[0], R.pick(more)].sort((a, b) => a - b); }
        text = gaps.length > 1 ? "Two wagons are empty. Fill the yellow one." : gaps[0] === n - 1 ? R.pick(["What comes next on the train?", "Listen for the beat. What comes next?"]) : "One wagon in the middle is empty!";
        opts = R.mix(abc.slice(0, 3));
      }
      R.id = cars.join(" ") + "|" + gaps;
      const html = v => nums ? `<span>${v}</span>` : T[v];
      R.stage.innerHTML = `<div class="ptw"><svg class="hl" viewBox="0 0 340 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 44V28Q50-6 110 20t110-8 120 14v18z" fill="#A9C79A"/></svg><div class="pt"><div class="pt-eng" aria-hidden="true">${ENGINE}</div>${cars.map((v, k) => `<div class="wag${gaps.includes(k) ? " gap" : ""}" data-w="${k}">${gaps.includes(k) ? "?" : html(v)}<i class="wl"></i><i class="wl"></i></div>`).join("")}</div></div>`;
      const pt = R.stage.querySelector(".pt"), wag = k => R.stage.querySelector(`.wag[data-w="${k}"]`), wheels = [...R.stage.querySelectorAll(".wl")];
      /* the whole train moves, wheels and all: from is where it starts, to is where it ends, in train lengths */
      const roll = (from, to, ms, ease) => { let t = 0, toot = 0; pt.classList.add("go"); const W = (R.stage.clientWidth || 340) + 40; R.loop(dt => { t += dt * 1000; const p = Math.min(1, t / ms), x = (from + (to - from) * ease(p)) * W; pt.style.transform = p < 1 || to ? `translateX(${x.toFixed(1)}px)` : ""; wheels.forEach(o => { o.style.transform = `rotate(${(x / 10 * 57.3).toFixed(0)}deg)`; }); if ((toot += dt) > .22 && p < .9) { toot = 0; BP.tone(150, .06, { type: "triangle", vol: .05 }); BP.tone(110, .06, { type: "triangle", vol: .04, at: .08 }); } if (p === 1) { if (!to) pt.classList.remove("go"); return false; } }); };
      R.leave = () => { R.trip.pup = R.pup; pal.classList.toggle("up", R.pup); BP.tone(520, .22, { vol: .05 }); BP.tone(660, .3, { vol: .05, at: .05 }); roll(0, -1, 1400, p => p * p); R.trip.come = true; return 1400; };
      const pal = R.stage.querySelector("#pal"); if (R.trip.pup) { pal.classList.add("up"); R.trip.pup = false; R.later(() => pal.classList.remove("up"), 1700); }
      if (R.trip.come && !R.calm) { pt.style.transform = "translateX(110%)"; roll(1, 0, 1300, p => 1 - (1 - p) * (1 - p)); }
      let g = 0; wag(gaps[0]).classList.add("now");
      const spoken = () => cars.map((v, k) => gaps.includes(k) && k >= gaps[g] ? "what?" : v).join(", ");
      R.msg(text);
      R.choices(opts.map(v => ({ v, label: String(v), html: nums ? String(v) : T[v] })), v => {
        const k = gaps[g];
        if (v !== cars[k]) { R.oops(nums ? `Not ${v}. Look at the jump between two wagons.` : `Not the ${v}. Say it: ${spoken()}`); return; }
        const o = wag(k); o.classList.remove("gap", "now"); o.classList.add("in"); o.innerHTML = html(v) + `<i class="wl"></i><i class="wl"></i>`; o.querySelectorAll(".wl").forEach(x => wheels.push(x)); BP.sfx.pop(); g++;
        if (g === gaps.length) R.win((nums ? cars.join(", ") + ". " : "") + fact); else { wag(gaps[g]).classList.add("now"); R.msg("Yes! Now the other empty wagon."); }
      });
      R.helper(() => R.msg(`It's the ${cars[gaps[g]]}. ${nums ? fact : ""}`));
      R.sol = () => gaps.map(k => String(cars[k]));
    }
  });
})();
