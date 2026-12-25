/* Loud or Soft Pickle (Sprout, ages 4 to 6): lift the stick and let it drop on the drum. A bigger shake hops the rice higher and the sound goes farther.
   The sound reaches friends standing at different distances: some want to hear it, some are asleep. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, st = `stroke="${N}" stroke-linejoin="round" stroke-linecap="round"`, DX = 98, DY = 176, G = 226;
  const PAINT = [["#D9776C", "#F6DE8D"], ["#A8CFE8", "#fff"], ["#CCBFDD", "#D9776C"], ["#A9C79A", "#F6DE8D"], ["#F2B8A0", "#7F9DB3"]];
  const drum = (x, y, w, h, c) => `<path d="M${x - w} ${y}v${h}q${w} 20 ${w * 2} 0v${-h}" fill="${c[0]}" ${st} stroke-width="4"/><path d="M${x - w} ${y + 8}l${w / 2} ${h + 2} ${w / 2} ${-h + 4} ${w / 2} ${h - 4} ${w / 2} ${-h - 2}" fill="none" stroke="${c[1]}" stroke-width="4" stroke-linejoin="round"/>`;
  const skin = (x, y, w, b) => `<path d="M${x - w} ${y}q${w} ${-w * .42 - b} ${w * 2} 0q${-w} ${w * .42 - b * .6} ${-w * 2} 0z" fill="#FBF7EE" ${st} stroke-width="4"/>`; // b bends the skin up or down
  const waves = (n, all) => Array.from({ length: all }, (_, k) => `<path d="M${31 + k * 11} ${22 - k * 6}q${7 + k * 3} ${10 + k * 6} 0 ${20 + k * 12}" fill="none" ${st} stroke-width="${k < n ? 5 : 3}" ${k < n ? "" : 'opacity=".16"'}/>`).join("");
  const wave = (n, all) => `<svg viewBox="0 0 ${38 + all * 12} 64" aria-hidden="true"><path d="M5 26v12h8l12 9V17l-12 9z" fill="#A8CFE8" ${st} stroke-width="4"/>${waves(n, all)}</svg>`;
  const boom = (k, K) => { BP.tone(140, .32, { type: "triangle", vol: .02 + .11 * k / K }); BP.tone(92, .4, { vol: .01 + .05 * k / K }); }; // gentle even at the loudest
  /* friends: where their eyes are and the color round them, so they can close them */
  const EYE = { bear: [22, 28, 42, "#C9A98A"], cat: [22, 32, 42, "#F2B8A0"], dog: [24, 28, 40, "#F1E3CF"], rabbit: [25, 38, 39, "#F4EDE0"], mouse: [25, 32, 39, "#D5D3DB"], pig: [21, 28, 43, "#F4C4B2"], lion: [26, 28, 38, "#F3D08E"], fox: [23, 31, 41, "#E9A074"], panda: [22, 31, 42, "#5B7488"] }, ALL = Object.keys(EYE);
  const shut = (n, x, y, s) => { const [a, h, b, c] = EYE[n], k = s / 64; return BP.picAt(n, x, y, s) + `<g transform="translate(${x - s / 2} ${y - s / 2}) scale(${k})">${[a, b].map(e => `<circle cx="${e}" cy="${h}" r="4.600" fill="${c}"/><path d="M${e - 4} ${h}q4 4 8 0" fill="none" stroke="${n === "panda" ? "#fff" : N}" stroke-width="3" stroke-linecap="round"/>`).join("")}</g>`; };
  const bed = (n, x, s, up) => `<g>${up ? BP.picAt(n, x, G - 32 - s * .36 - 8, s) : shut(n, x, G - 28 - s * .3, s)}<path d="M${x - s * .56} ${G - 34}h${s * 1.12}q-2 28-16 28h${-s * 1.12 + 32}q-14 0-16-28z" fill="#CCBFDD" ${st} stroke-width="4"/><path d="M${x - s * .42} ${G}q${s * .42} 9 ${s * .84} 0" fill="none" ${st} stroke-width="4"/>${up ? "" : `<path d="M${x + 16} ${G - 34 - s * .74}h9l-9 10h9M${x + 27} ${G - 46 - s * .74}h7l-7 8h7" fill="none" ${st} stroke-width="3"/>`}</g>`;
  const ear = (n, x, s, up) => BP.picAt(n, x, G - s / 2 + 2 - (up ? 9 : 0), s) + (up ? `<path d="M${x + 14} ${G - s - 4}v-20l12-4v18" fill="none" ${st} stroke-width="3.5"/><circle cx="${x + 10}" cy="${G - s - 3}" r="5" fill="${N}"/><circle cx="${x + 22}" cy="${G - s - 9}" r="5" fill="${N}"/>` : `<path d="M${x - 7} ${G - s - 14}q0-9 8-9t8 8q0 5-8 8v4" fill="none" ${st} stroke-width="3.600"/><circle cx="${x + 1}" cy="${G - s + 3}" r="2.400" fill="${N}"/>`);
  /* places */
  const PLACE = [
    `<rect width="340" height="260" fill="#CFDDEB"/><circle cx="292" cy="38" r="19" fill="#FBF3D6"/><circle cx="284" cy="33" r="16" fill="#CFDDEB"/><path d="M70 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM172 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM226 62l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FBF3D6"/><path d="M0 176q80-40 170-14t170-22v120H0z" fill="#A5C0AE"/><path d="M0 ${G - 14}q170-16 340 0v60H0z" fill="#8FB094"/>`,
    `<rect width="340" height="260" fill="#DCEBF5"/><circle cx="296" cy="36" r="18" fill="#F6DE8D"/><path d="M40 52a11 11 0 0 1 2-21 15 15 0 0 1 28-3 12 12 0 0 1 6 24z" fill="#fff"/><path d="M0 176q80-40 170-14t170-22v120H0z" fill="#C5DDB9"/><path d="M0 ${G - 14}q170-16 340 0v60H0z" fill="#A9C79A"/>`,
    `<rect width="340" height="260" fill="#E9E3F1"/><path d="M34 0v204M102 0v204M170 0v204M238 0v204M306 0v204" stroke="#DDD4E9" stroke-width="9"/><rect x="206" y="22" width="84" height="62" rx="6" fill="#A8CFE8" ${st} stroke-width="4"/><path d="M248 22v62M206 53h84" ${st} stroke-width="3"/><path d="M0 204h340v60H0z" fill="#E5D2B3"/><path d="M0 204h340" ${st} stroke-width="3"/>`,
    `<rect width="340" height="260" fill="#E6F1F8"/><path d="M0 120h340v90H0z" fill="#A8CFE8"/><path d="M30 146h34M150 160h40M260 140h34" stroke="#DCEBF5" stroke-width="4" stroke-linecap="round"/><path d="M0 196q90-16 180-6t160-8v80H0z" fill="#F3E3C2"/>`,
    `<rect width="340" height="260" fill="#D3E3EE"/>${[[40, 40], [110, 70], [180, 30], [250, 62], [306, 34], [150, 100]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="#fff"/>`).join("")}<path d="M0 176q80-40 170-14t170-22v120H0z" fill="#EAF3F8"/><path d="M0 ${G - 14}q170-16 340 0v60H0z" fill="#fff"/>`];
  BP.run({
    key: "slsp", title: "Loud or Soft Pickle", per: 5, grace: 3,
    how: [["🥁", "Lift the drumstick and let go, or tap a sound."], ["🍚", "Watch the rice hop. High hops mean a loud sound."], ["😴", "Tap softly when a friend is asleep."]],
    css: `.ls-st { cursor: grab; touch-action: none; } .opts.ls { grid-template-columns: repeat(var(--n), 1fr); } .ls .opt { min-height: 66px; padding: 4px; } .ls .opt svg { height: 50px; } .ls .opt { transition: transform .2s; } .ls .opt.on { transform: scale(1.1); background: #F6DE8D; } .ls-d { cursor: pointer; } .ls-d .b { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .2s; } .ls-d.on .b, .ls-d:active .b { transform: scale(1.12); }`,
    round(R) {
      const K = 2 + R.level; if (R.i === 4) return match();
      const reach = k => 40 + k * 188 / K, high = k => 12 + k * 92 / K, X = j => Math.min(312, DX + reach(j) - 188 / K / 2), n0 = R.n, FS = ALL.map((_, j) => ALL[(n0 * 4 + R.i * 3 + j) % 9]), size = K < 5 ? 50 : 44, tint = PAINT[(n0 + R.i) % 5], back = PLACE[(n0 * 2 + R.i) % 5];
      const pickOn = b => { R.ctl.querySelectorAll(".on").forEach(x => x.classList.remove("on")); if (b) { b.classList.add("on"); BP.sfx.pop(); } };
      /* round 1: stars to reach, one after another. Rounds 2 to 4: friends j steps away. A sound of size n reaches everyone up to step n */
      const star = R.i === 0, goals = star ? Array.from({ length: R.level > 1 || R.rnd() < .5 ? 3 : 2 }, () => R.int(1, K)) : []; if (star) for (let j = 1; j < goals.length; j++) if (goals[j] === goals[j - 1]) goals[j] = goals[j] % K + 1;
      const a4 = R.int(1, K - 1), folk = R.i === 1 ? [{ n: FS[0], at: R.int(2, K), nap: 1 }] : R.i === 2 ? [{ n: FS[0], at: R.int(2, K) }] : R.i === 3 ? [{ n: FS[0], at: a4 }, { n: FS[1], at: R.int(a4 + 1, R.level > 1 ? a4 + 1 : K), nap: 1 }] : [];
      if (R.level > 1 && R.i === 2 && folk[0].at > 2) folk.push({ n: FS[1], at: folk[0].at - 2 }); if (R.level > 1 && R.i === 1 && folk[0].at < K - 1) folk.push({ n: FS[1], at: folk[0].at + 2, nap: 1 });
      let now = 0; const least = () => (star ? goals[now] : Math.max(1, ...folk.filter(f => !f.nap).map(f => f.at)));
      const svg = R.svg(340, 260, back + `<g id="st"></g><g id="ring" fill="none" stroke="${n0 % 5 === 4 ? "#A8CFE8" : "#FBF7EE"}"></g><g id="who"></g>${drum(DX, DY, 46, 48, tint)}<g id="skin"></g><g id="rice"></g><g class="ls-st" id="stick"><rect x="0" y="40" width="${DX + 62}" height="196" fill="transparent"/>${BP.pkAt(24, G + 4, 70)}<g id="sm"></g></g>`), q = s => svg.querySelector(s);
      const sky = up => { if (star) q("#st").innerHTML = goals.map((g, j) => { const x = DX + 80 + j * 64, y = DY - 12 - high(g), on = j === now, got = j < now; return `<path d="M${x} ${G}V${y + 14}" ${st} stroke-width="5"/>${on ? `<path d="M${x} ${y}H${DX - 46}" ${st} stroke-width="3" stroke-dasharray="1 8"/>` : ""}${got ? `<circle cx="${x}" cy="${y}" r="24" fill="#A9C79A" ${st} stroke-width="3.500"/>` : ""}<g opacity="${on || got ? 1 : .55}">${BP.picAt("star", x, y, on ? 50 : 36)}</g>`; }).join(""); }; sky();
      let k = 0, busy = false; const seeds = Array.from({ length: 9 }, (_, j) => ({ x: DX - 31 + j * 7.8, f: 1 - ((j * 5) % 9) * .055, turn: ((j * 5) % 7 - 3) * 14, dy: (j % 2) * 7 }));
      const rice = t => { q("#rice").innerHTML = seeds.map(s => `<ellipse transform="translate(${s.x} ${(t(s) + DY - 13 + s.dy).toFixed(1)}) rotate(${s.turn})" rx="5" ry="2.800" fill="#fff" ${st} stroke-width="1.800"/>`).join(""); };
      const stick = h => { q("#sm").innerHTML = `<g transform="rotate(${(-h * .42).toFixed(1)} 30 ${DY - 4})"><path d="M30 ${DY - 4}L${DX - 4} ${DY - 14}" ${st} stroke-width="11"/><path d="M30 ${DY - 4}L${DX - 4} ${DY - 14}" stroke="#C9A98A" stroke-width="5" stroke-linecap="round"/><circle cx="${DX - 4}" cy="${DY - 14}" r="9" fill="#F2B8A0" ${st} stroke-width="3.5"/><circle cx="32" cy="${DY - 4}" r="7" fill="#A9C79A" ${st} stroke-width="3.5"/></g>`; };
      const who = far => { q("#who").innerHTML = folk.map(f => (f.nap ? bed : ear)(f.n, X(f.at), size, far >= f.at)).join(""); };
      const rest = () => 12 + 6; q("#skin").innerHTML = skin(DX, DY, 46, 0); rice(() => 0); stick(rest()); who(0);
      const hit = n => {
        if (busy || R.over) return; busy = true; k = 0; let t = 0, said = false; const H = high(n), v = Math.sqrt(2 * 420 * H), lift = 20 + n * 60 / K;
        R.loop(dt => {
          t += dt; if (t < .22) { stick(lift * (1 - (t / .22) ** 2)); return; } if (!said) { said = true; boom(n, K); } const u = t - .22;
          stick(Math.min(rest(), u * 60)); q("#skin").innerHTML = skin(DX, DY, 46, 11 * n / K * Math.sin(u * 34) * Math.exp(-u * 2.6));
          rice(s => { const T = 2 * v * Math.sqrt(s.f) / 420; return u < T ? -(v * Math.sqrt(s.f) * u - 210 * u * u) : 0; });
          const r = Math.min(reach(n), u * 210), full = r >= reach(n);
          q("#ring").innerHTML = [0, 1, 2].map(j => { const z = r - j * 15; return z > 30 ? `<path d="M${(DX + z * .5).toFixed(1)} ${(DY - 10 - z * .72).toFixed(1)}A${z.toFixed(1)} ${z.toFixed(1)} 0 0 1 ${(DX + z).toFixed(1)} ${DY + 20}" stroke-width="${(1.5 + 6 * n / K * (1 - z / (reach(n) * 1.5))).toFixed(1)}" opacity="${(full ? Math.max(.5, 1 - (u - reach(n) / 210)) : 1).toFixed(2)}"/>` : ""; }).join("");
          who(Math.floor((r - 40) * K / 188 + .5));
          if (u < Math.max(reach(n) / 210 + .35, 2 * v / 420)) return;
          who(n); judge(n); return false;
        });
      };
      const judge = n => {
        const woke = folk.some(f => f.nap && f.at <= n), missed = folk.some(f => !f.nap && f.at > n), ok = star ? n === goals[now] : !woke && !missed; pickOn();
        if (ok && star && now < goals.length - 1) { now++; sky(); BP.sfx.good(); R.msg("Good. Now the next star."); busy = false; q("#ring").innerHTML = ""; return; }
        if (ok) { if (star) { now++; sky(); } return R.win(star ? (n === K ? "A loud sound is a big shake." : n === 1 ? "A soft sound is a little shake." : "Not too soft, and not too loud.") : R.i === 1 ? "A soft sound does not go far." : R.i === 2 ? "A loud sound goes far." : "One friend heard it, and one friend slept."); }
        R.oops(woke ? "That was too loud. It woke a friend up." : star ? (n > goals[now] ? "The rice hopped past the star. Tap softer." : "The rice did not reach the star. Tap harder.") : "Too soft. The sound did not get there.");
        R.later(() => { busy = false; q("#ring").innerHTML = ""; who(0); }, 1700);
      };
      let at = null; const el = q("#stick"), y = e => { const b = svg.getBoundingClientRect(); return (e.clientY - b.top) * 340 / (b.width || 340); };
      el.addEventListener("pointerdown", e => { if (busy || R.over) return; at = y(e); try { el.setPointerCapture(e.pointerId); } catch (z) {} });
      el.addEventListener("pointermove", e => { if (at === null) return; const n = Math.max(0, Math.min(K, Math.ceil((at - y(e) - 6) / (72 / K)))); if (n !== k) { k = n; if (k) BP.tone(240 + k * 50, .05, { vol: .05 }); stick(k ? 20 + k * 60 / K : rest()); } });
      ["pointerup", "pointercancel"].forEach(n => el.addEventListener(n, () => { if (at === null) return; at = null; if (k) hit(k); }));
      const names = K === 3 ? ["soft", "middle", "loud"] : ["very soft", "soft", "middle", "loud", "very loud"].slice(0, K);
      R.choices(names.map((v, j) => ({ v: j + 1, html: wave(j + 1, K), label: `Tap ${j + 1}, ${v}` })), (v, b) => { if (busy) return; pickOn(b); hit(v); }, "ls"); R.ctl.firstChild.style.setProperty("--n", K);
      R.msg(star ? "Tap the drum. Hop the rice to the star." : `Tap the drum. ${folk.map(f => `Let the ${f.n} ${f.nap ? "sleep" : "hear"}.`).join(" ")}`);
      R.helper(() => { R.msg("Listen to this tap."); R.later(() => { busy = false; hit(least()); }, 1200); if (star) { const more = () => { if (R.over) return; if (!busy) hit(least()); R.later(more, 1500); }; R.later(more, 4200); } }); R.sol = least;

      /* round 5: which drum made that sound? The shake shows it. */
      function match() {
        const n = R.level > 1 ? 4 : 3, all = R.mix(Array.from({ length: n }, (_, j) => j + 1)), ask = [1 + R.n % n]; ask.push(1 + (ask[0] + R.int(0, n - 2)) % n); const tint = PAINT[(R.n * 2) % 5], wall = [["#F3E7D3", "#C9A98A"], ["#E4EEF2", "#D9BC94"], ["#E9E3F1", "#C9A98A"], ["#E3EDDC", "#D9BC94"]][R.n % 4], w = 340 / n, dw = n === 4 ? 28 : 38; let on = 0, t = 0, free = true;
        const svg = R.svg(340, 236, `<rect width="340" height="236" fill="${wall[0]}"/><path d="M0 176h340v60H0z" fill="${wall[1]}"/><path d="M0 176h340" ${st} stroke-width="4"/><path d="M20 206h70M130 216h90M250 202h60" stroke="#B9966A" stroke-width="4" stroke-linecap="round"/><g id="q"></g>${all.map((a, j) => `<g class="ls-d" data-a="${a}" tabindex="0" role="button" aria-label="Drum ${j + 1}"><rect x="${j * w + 2}" y="96" width="${w - 4}" height="120" fill="transparent"/><g class="b"></g></g>`).join("")}`);
        const ds = [...svg.querySelectorAll(".ls-d")], card = () => { svg.querySelector("#q").innerHTML = `<rect x="104" y="12" width="132" height="70" rx="20" fill="#FFFDF8" ${st} stroke-width="4"/><g transform="translate(${n === 4 ? 126 : 132} 15)"><path d="M5 26v12h8l12 9V17l-12 9z" fill="#A8CFE8" ${st} stroke-width="4"/>${waves(ask[on], n)}</g>`; };
        const play = () => { boom(ask[on], n); R.later(() => boom(ask[on], n), 420); };
        const paint = () => ds.forEach((d, j) => { const a = all[j], x = (j + .5) * w; if (d.dataset.ok) return; const b = Math.sin(t * 15 + j) * (2 + 13 * (a - 1) / (n - 1)); d.querySelector(".b").innerHTML = drum(x, 158, dw, 40, tint) + skin(x, 158, dw, b) + [-14, 0, 14].map((q, z) => `<ellipse cx="${x + q * dw / 38}" cy="${(148 - Math.abs(Math.sin(t * 7.5 + j / 2 + z * .5)) * (2 + 34 * (a - 1) / (n - 1))).toFixed(1)}" rx="5" ry="3" fill="#fff" ${st} stroke-width="1.800"/>`).join(""); });
        R.loop(dt => { t += dt; paint(); }); paint(); card();
        const go = d => {
          if (R.over || !free) return; const a = +d.dataset.a; ds.forEach(z => z.classList.toggle("on", z === d)); BP.sfx.tap();
          if (a !== ask[on]) return R.oops(a > ask[on] ? "That drum shakes more. The sound is softer." : "That drum shakes less. The sound is louder.");
          free = false; play(); d.querySelector("rect").setAttribute("fill", "#A9C79A"); d.querySelector("rect").setAttribute("rx", "16");
          if (++on === 2) { on = 1; return R.later(() => R.win("Big shakes make loud sounds."), 700); }
          R.later(() => { d.querySelector("rect").setAttribute("fill", "transparent"); card(); free = true; R.msg("Yes. Now which drum makes this sound?"); R.later(play, 2400); }, 1100);
        };
        ds.forEach(d => { d.addEventListener("click", () => go(d)); d.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(d); } }); });
        R.button("Hear it again", play, "quiet"); R.msg("Listen. Which drum makes this sound?"); R.later(play, 2400);
        R.helper(() => { const auto = () => { if (R.over) return; if (free) { const d = ds.find(z => +z.dataset.a === ask[on]); R.msg("This drum has the same size shake."); R.later(() => go(d), 1600); } R.later(auto, 5000); }; auto(); }); R.sol = () => ask[on];
      }
    }
  });
})();
