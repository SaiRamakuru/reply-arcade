/* Loop-de-Dill (Dill, ages 10 to 12): not enough room for every step, so make the robot repeat them. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, G = 7, S = 340 / G, D = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const SETS = [
    [[["F"], 5, []], [["F"], 4, []], [["F", "F"], 3, []]],
    [[["F", "R", "F", "L"], 3, []], [["F", "L", "F", "R"], 3, []], [["F", "F", "R", "F", "L"], 2, []]],
    [[["F", "F", "R"], 4, []], [["F", "F", "F", "L"], 4, []], [["F", "F", "L", "F"], 4, []]],
    [[["F", "R", "F", "L"], 3, ["R", "F", "F"]], [["F", "F", "L"], 3, ["F", "F", "F"]], [["F", "F", "L", "F", "R"], 2, ["L", "F", "F"]]]
  ];
  const IC = { F: `<svg viewBox="0 0 24 24"><path d="M12 20V5M5 11l7-7 7 7" fill="none" stroke="${N}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`, L: `<svg viewBox="0 0 24 24"><path d="M18 20v-7q0-5-5-5H5M10 3L5 8l5 5" fill="none" stroke="${N}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`, R: `<svg viewBox="0 0 24 24"><path d="M6 20v-7q0-5 5-5h8M14 3l5 5-5 5" fill="none" stroke="${N}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>` }, NAME = { F: "forward", L: "turn left", R: "turn right" };
  const unroll = (b, k, t) => { const o = []; for (let i = 0; i < k; i++) b.forEach((c, j) => o.push([c, "b" + j])); t.forEach((c, j) => o.push([c, "t" + j])); return o; };
  BP.run({
    key: "ldd", title: "Loop-de-Dill", per: 4, grace: 3,
    how: [["🤖", "Forward moves one stone. The turns spin the robot on the spot."], ["🔁", "Steps in the Repeat box run again and again. Set how many times."], ["🫙", "Pick up every jar. Stay on the stones!"]],
    css: `.pg { display: flex; gap: 8px; margin-bottom: 10px; align-items: stretch; } .bx { flex: 1 1 0; background: #fff; border: 3px solid var(--sky); border-radius: 16px; padding: 6px; font-weight: 800; font-size: 14px; min-width: 0; } .bx.cur { border-color: var(--navy); background: #FFF9E5; } .bx .hd { display: flex; align-items: center; justify-content: space-between; min-height: 34px; gap: 6px; } .bx .st { display: flex; align-items: center; gap: 4px; } .bx .st button { width: 32px; height: 34px; border: 0; border-radius: 10px; background: var(--sky-soft); font: inherit; font-size: 20px; color: var(--navy); padding: 0; } .sl { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 4px; } .sl button, .sl i { width: 36px; height: 36px; border-radius: 10px; border: 2px dashed var(--sky); background: transparent; padding: 4px; } .sl button { border: 0; background: var(--sky); } .sl button.on { background: var(--butter); } .sl svg { width: 100%; height: 100%; display: block; }
      .pal { display: grid; grid-template-columns: repeat(3, 1fr) 1.4fr; gap: 8px; } .pal .act { padding: 8px; } .pal svg { width: 30px; height: 30px; }`,
    round(R) {
      let body, k0, tail, start, stones, jars, dir0;
      /* a program made up on the spot: a few steps with a turn in them, run 2 to 5 times, sometimes with a tail */
      const made = () => {
        const some = (n, end) => { for (;;) { const o = Array.from({ length: n }, () => R.pick(["F", "F", "L", "R"])); if (o.includes("F") && o.some(c => c !== "F") && !/[LR]{2}/.test(o.join("")) && (!end || o[n - 1] === "F")) return o; } };
        if (R.i === 0) return [Array(R.int(1, 1 + R.level)).fill("F"), R.int(2, 5), []];
        const n = R.int(3, 3 + Math.min(2, R.level)), b = some(n); if (b[0] !== "F" && b[n - 1] !== "F") b[0] = "F";
        return [b, R.int(2, n > 4 ? 3 : 4), R.i === 3 ? some(R.int(2, 3), true) : []];
      };
      for (let tries = 0; ; tries++) {
        [body, k0, tail] = tries % 40 < 36 && R.rnd() < .8 ? made() : R.pick(SETS[R.i]);
        const plan = unroll(body, k0, tail), hops = plan.filter(q => q[0] === "F").length; if (hops < 3 || plan.length > 26) continue; // drop the path somewhere it fits
        dir0 = R.int(0, 3); let r = R.int(0, G - 1), c = R.int(0, G - 1), d = dir0, ok = true; start = [r, c]; stones = new Set([r * G + c]); jars = new Set();
        const all = unroll(body, k0, tail); all.forEach(([x], j) => { if (x === "F") { r += D[d][0]; c += D[d][1]; if (r < 0 || c < 0 || r >= G || c >= G) ok = false; stones.add(r * G + c); const nx = all.slice(j + 1).find(z => 1); if (!nx || nx[0] !== "F") jars.add(r * G + c); } else d = (d + (x === "R" ? 1 : 3)) % 4; });
        if (ok && stones.size >= Math.max(4, hops * .7) && jars.size - (jars.has(start[0] * G + start[1]) ? 1 : 0) > 0) { jars.delete(start[0] * G + start[1]); break; }
      }
      const maxB = body.length + (R.i ? 1 : 0), maxT = tail.length; let B = [], T = [], reps = 2, box = "b", busy = false, got = new Set(), pos = start.slice(), dir = dir0, ang = dir0 * 90;
      const svg = R.svg(340, 340, ""); svg.style.maxHeight = "42vh";
      const xs = [...stones].map(q => q % G), ys = [...stones].map(q => Math.floor(q / G)), mid = a => (Math.min(...a) + Math.max(...a) + 1) / 2 * S, wide = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 2, z = Math.max(4.4, wide) * S; // zoom in on the stones
      svg.setAttribute("viewBox", `${mid(xs) - z / 2} ${mid(ys) - z / 2} ${z} ${z}`);
      function scene(splash) {
        let h = `<rect x="-400" y="-400" width="1200" height="1200" fill="#A8CFE8"/>`; stones.forEach(q => { const x = q % G * S, y = Math.floor(q / G) * S; h += `<rect x="${x + 3}" y="${y + 3}" width="${S - 6}" height="${S - 6}" rx="12" fill="#FBF7EE" stroke="${N}" stroke-width="3"/>`; if (jars.has(q) && !got.has(q)) h += `<g transform="translate(${x + S * .22} ${y + S * .16}) scale(${S / 64 * .58})"><rect x="16" y="2" width="32" height="11" rx="3" fill="#F2B8A0" stroke="${N}" stroke-width="4"/><path d="M14 13h36v40a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#C4DDB9" stroke="${N}" stroke-width="4"/></g>`; });
        const x = (pos[1] + .5) * S, y = (pos[0] + .5) * S; h += splash ? `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#fff" stroke-width="5"/><circle cx="${x}" cy="${y}" r="8" fill="#fff"/>` : `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="M0-22l9 10h-18z" fill="#D9776C" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><rect x="-14" y="-12" width="28" height="29" rx="12" fill="#A9C79A" stroke="${N}" stroke-width="3"/><rect x="-9" y="-6" width="18" height="9" rx="4.5" fill="#fff" stroke="${N}" stroke-width="2.4"/><circle cx="-4" cy="-1.5" r="1.8" fill="${N}"/><circle cx="4" cy="-1.5" r="1.8" fill="${N}"/></g>`;
        svg.innerHTML = h;
      }
      const slots = (a, m, b) => a.map((c, j) => `<button type="button" data-b="${b}" data-j="${j}" aria-label="${NAME[c]}, tap to remove">${IC[c]}</button>`).join("") + "<i></i>".repeat(Math.max(0, m - a.length));
      R.ctl.innerHTML = `<div class="pg"><div class="bx" data-x="b"><div class="hd"><span>Repeat</span><span class="st"><button type="button" id="mi" aria-label="Fewer times">−</button><span id="rp"></span><button type="button" id="pl" aria-label="More times">+</button></span></div><div class="sl" id="sb"></div></div>${maxT ? `<div class="bx" data-x="t"><div class="hd">Then</div><div class="sl" id="st"></div></div>` : ""}</div><div class="pal">${["L", "F", "R"].map(c => `<button type="button" class="act sky" data-c="${c}" aria-label="${NAME[c]}">${IC[c]}</button>`).join("")}<button type="button" class="act butter" id="go">Go!</button></div>`;
      const q = s => R.ctl.querySelector(s);
      function paint(hot) {
        q("#rp").textContent = reps + "×"; q("#sb").innerHTML = slots(B, maxB, "b"); if (maxT) q("#st").innerHTML = slots(T, maxT, "t"); R.ctl.querySelectorAll(".bx").forEach(x => x.classList.toggle("cur", maxT > 0 && x.dataset.x === box));
        if (hot) { const e = R.ctl.querySelector(`[data-b="${hot[0]}"][data-j="${hot.slice(1)}"]`); if (e) e.classList.add("on"); }
        R.ctl.querySelectorAll("[data-j]").forEach(b => b.addEventListener("click", e => { e.stopPropagation(); if (busy || R.over) return; (b.dataset.b === "b" ? B : T).splice(+b.dataset.j, 1); box = b.dataset.b; BP.sfx.tap(); paint(); }));
      }
      R.ctl.querySelectorAll(".bx").forEach(b => b.addEventListener("click", () => { box = b.dataset.x; paint(); }));
      q("#mi").addEventListener("click", () => { if (!busy && reps > 1) { reps--; paint(); } }); q("#pl").addEventListener("click", () => { if (!busy && reps < 9) { reps++; paint(); } });
      const add = c => { if (busy || R.over) return; const a = box === "b" ? B : T, m = box === "b" ? maxB : maxT; if (a.length >= m) { R.msg(box === "b" ? "The box is full. Repeat it more times instead!" : "That box is full.", true); BP.sfx.no(); return; } a.push(c); BP.sfx.tap(); if (box === "b" && maxT && B.length === maxB) box = "t"; paint(); };
      R.ctl.querySelectorAll("[data-c]").forEach(b => b.addEventListener("click", () => add(b.dataset.c)));
      function home() { pos = start.slice(); dir = dir0; ang = dir0 * 90; got = new Set(); scene(); paint(); busy = false; }
      function go() {
        if (busy || R.over) return; const run = unroll(B, reps, T); if (!run.length) return R.msg("Add some steps first.");
        busy = true; pos = start.slice(); dir = dir0; ang = dir0 * 90; got = new Set(); let k = 0; const ms = Math.max(110, 300 - run.length * 6);
        const step = () => {
          if (k >= run.length) { const left = jars.size - got.size; R.oops(left === jars.size ? "No jars yet. Watch which way the robot faces." : `${left} ${left === 1 ? "jar" : "jars"} left. More repeats, or a different step?`); R.later(home, 1000); return; }
          const [c, at] = run[k++]; paint(at);
          if (c === "F") { pos = [pos[0] + D[dir][0], pos[1] + D[dir][1]]; const id = pos[0] * G + pos[1]; if (pos[0] < 0 || pos[1] < 0 || pos[0] >= G || pos[1] >= G || !stones.has(id)) { scene(true); R.oops("Splash! The robot left the stones."); R.later(home, 1100); return; } if (jars.has(id) && !got.has(id)) { got.add(id); BP.sfx.pop(); } }
          else { dir = (dir + (c === "R" ? 1 : 3)) % 4; ang += c === "R" ? 90 : -90; }
          scene(); if (got.size === jars.size) { const n = B.length + T.length; R.win(`${n} ${n === 1 ? "step" : "steps"} did the work of ${run.length}. That's what a loop is for.`); return; }
          R.later(step, ms);
        };
        scene(); R.later(step, 200);
      }
      q("#go").addEventListener("click", go);
      scene(); paint(); R.msg(["Only room for a step or two. Repeat it!", "Find the bit that repeats.", "What repeats? Watch what happens at each corner.", "Loop first, then the last few steps on their own."][R.i]);
      R.helper(() => { B = body.slice(); T = tail.slice(); reps = k0; paint(); R.msg("This program works. Press Go!"); });
      R.sol = { body, k0, tail };
    }
  });
})();
