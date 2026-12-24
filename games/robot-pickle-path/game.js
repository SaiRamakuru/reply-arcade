/* Robot Pickle Path (Gherkin, ages 7 to 9).
   Line up arrow cards, press Go, and the robot pickle follows them to the jar. Every puzzle is checked for a route.
   First built Nov 28; moved onto the play kit on Dec 24 (same puzzles and storage keys). */
(function () {
  "use strict";
  const BP = window.BP;
  var TIERS = [
    { n: 4, rocks: 2, min: 3, max: 5, name: "Easy" },
    { n: 5, rocks: 5, min: 5, max: 7, name: "Medium" },
    { n: 6, rocks: 9, min: 7, max: 10, name: "Brain stretch" },
    { n: 6, rocks: 13, min: 8, max: 12, name: "Maze" }
  ];
  var DIRS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  var ORDER = ["up", "left", "right", "down"];
  var STEP_MS = 430;

  /* ---------- art ---------- */
  var ROBOT = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4v8" stroke="#3E5C76" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="4" fill="#F2B8A0" stroke="#3E5C76" stroke-width="2.5"/><rect x="16" y="12" width="32" height="44" rx="16" fill="#A9C79A" stroke="#3E5C76" stroke-width="3"/><rect x="19" y="20" width="26" height="11" rx="5.5" fill="#DCEBF5" stroke="#3E5C76" stroke-width="2.5"/><circle cx="27" cy="25.5" r="2.6" fill="#3E5C76"/><circle cx="37" cy="25.5" r="2.6" fill="#3E5C76"/><path d="M27 38q5 4 10 0" fill="none" stroke="#3E5C76" stroke-width="2.5" stroke-linecap="round"/><circle cx="12" cy="52" r="5" fill="#F6DE8D" stroke="#3E5C76" stroke-width="2.5"/><circle cx="52" cy="52" r="5" fill="#F6DE8D" stroke="#3E5C76" stroke-width="2.5"/><path d="M17 52h-5M47 52h5" stroke="#3E5C76" stroke-width="2.5"/></svg>';
  var JAR = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="6" width="28" height="9" rx="3" fill="#F2B8A0" stroke="#3E5C76" stroke-width="3"/><path d="M16 15h32v36a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#DCEBF5" stroke="#3E5C76" stroke-width="3"/><rect x="25" y="26" width="14" height="26" rx="7" fill="#A9C79A" stroke="#3E5C76" stroke-width="2.5"/></svg>';
  var ROCK = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 48c-4-10 2-22 12-26 4-10 18-12 26-4 10 2 14 14 10 24-2 8-10 12-20 12H22c-6 0-10-2-12-6z" fill="#C3CDD5" stroke="#3E5C76" stroke-width="3"/><path d="M26 30q6-4 12 0" fill="none" stroke="#8FA1B0" stroke-width="2.5" stroke-linecap="round"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="#3E5C76" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:rotate(DEGdeg)"><path d="M12 20V4"/><path d="M5 11l7-7 7 7"/></svg>';
  var DEG = { up: 0, right: 90, down: 180, left: 270 };
  function arrow(d) { return ARROW.replace("DEG", DEG[d]); }

  /* ---------- puzzles ---------- */
  function bfs(n, rocks, s, g) {
    function k(r, c) { return r * n + c; }
    var prev = {}, seen = {}, q = [s];
    seen[k(s[0], s[1])] = true;
    while (q.length) {
      var cur = q.shift();
      if (cur[0] === g[0] && cur[1] === g[1]) break;
      for (var i = 0; i < 4; i++) {
        var d = ORDER[i], v = DIRS[d], r = cur[0] + v[0], c = cur[1] + v[1];
        if (r < 0 || c < 0 || r >= n || c >= n || rocks[k(r, c)] || seen[k(r, c)]) continue;
        seen[k(r, c)] = true; prev[k(r, c)] = { p: cur, d: d }; q.push([r, c]);
      }
    }
    if (!seen[k(g[0], g[1])]) return null;
    var path = [], at = g;
    while (!(at[0] === s[0] && at[1] === s[1])) { var pr = prev[k(at[0], at[1])]; path.unshift(pr.d); at = pr.p; }
    return path;
  }
  function makeLevel(drop, t) {
    var r = BP.rng(drop * 7919 + t * 104729 + 4242), T = TIERS[t], n = T.n, cells = n * n;
    for (var tries = 0; tries < 800; tries++) {
      var s = Math.floor(r() * cells), g = Math.floor(r() * cells);
      var sr = Math.floor(s / n), sc = s % n, gr = Math.floor(g / n), gc = g % n;
      if (sr === gr || sc === gc) continue;
      var rocks = {}, placed = 0, guard = 0;
      while (placed < T.rocks && guard++ < 300) {
        var x = Math.floor(r() * cells);
        if (x === s || x === g || rocks[x]) continue;
        rocks[x] = true; placed++;
      }
      var path = bfs(n, rocks, [sr, sc], [gr, gc]);
      if (path && path.length >= T.min && path.length <= T.max) return { n: n, rocks: rocks, start: [sr, sc], goal: [gr, gc], path: path, max: Math.min(path.length + 4, 14), name: T.name };
    }
    var p = bfs(n, {}, [n - 1, 0], [0, n - 1]);
    return { n: n, rocks: {}, start: [n - 1, 0], goal: [0, n - 1], path: p, max: Math.min(p.length + 4, 14), name: T.name };
  }


  BP.run({
    key: "rpp", title: "Robot Pickle Path", per: 3, grace: 9,
    how: [["⬆️", "Tap arrows to line up the robot's steps."], ["▶️", "Press Go and watch it follow them."], ["🪨", "Steer round the rocks to the jar."]],
    css: `  .board { position: relative; width: 100%; max-width: min(360px, 44vh); margin: 0 auto; aspect-ratio: 1 / 1; display: grid; grid-template-columns: repeat(var(--n), 1fr); grid-template-rows: repeat(var(--n), 1fr); border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow); background: var(--white); border: 4px solid var(--navy); }
  .cell { display: flex; align-items: center; justify-content: center; background: var(--white); border: 1px solid var(--sky-soft); }
  .cell.alt { background: #F4F9FC; }
  .cell svg { width: 78%; height: 78%; }
  .cell.trail { background: #FBF1C9; }
  .bot { position: absolute; left: 0; top: 0; width: calc(100% / var(--n)); height: calc(100% / var(--n)); transition: transform 0.38s ease-in-out; z-index: 2; pointer-events: none; }
  .bot-in { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
  .bot-in svg { width: 84%; height: 84%; transition: transform 0.2s; }
  .bot.left .bot-in svg { transform: scaleX(-1); }
  .bot.bonk .bot-in { animation: bonk 0.5s ease-in-out; }
  @keyframes bonk { 0%, 100% { transform: translate(0, 0); } 40% { transform: translate(var(--bx), var(--by)); } }
  .bot.happy .bot-in { animation: hop 0.6s ease-in-out 2; }
  @keyframes hop { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14%); } }

  .program { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; min-height: 52px; padding: 8px; border-radius: 18px; background: var(--sky-soft); margin: 0 auto 12px; max-width: 420px; }
  .slot { width: 40px; height: 40px; border-radius: 10px; border: 2px dashed var(--sky); background: transparent; padding: 0; display: flex; align-items: center; justify-content: center; }
  .slot.full { border: 0; background: var(--white); box-shadow: 0 3px 0 rgba(62, 92, 118, 0.16); }
  .slot.on { background: var(--butter); }
  .slot svg { width: 26px; height: 26px; }
  .pad { display: grid; grid-template-columns: repeat(3, 70px); grid-template-rows: repeat(2, 64px); gap: 8px; justify-content: center; margin: 0 auto 10px; }
  .arrow { border: 0; border-radius: 20px; background: var(--sky); box-shadow: var(--shadow); display: flex; align-items: center; justify-content: center; }
  .arrow svg { width: 40px; height: 40px; }
  .arrow:active { transform: translateY(3px); box-shadow: 0 3px 0 rgba(62, 92, 118, 0.16); }
  .arrow[disabled] { opacity: 0.5; }
  .arrow.up { grid-column: 2; grid-row: 1; }
  .arrow.left { grid-column: 1; grid-row: 2; }
  .arrow.down { grid-column: 2; grid-row: 2; }
  .arrow.right { grid-column: 3; grid-row: 2; }
  @media (max-width: 420px) {
    .pad { grid-template-columns: repeat(3, 66px); grid-template-rows: repeat(2, 60px); }
    .slot { width: 34px; height: 34px; }
    .slot svg { width: 22px; height: 22px; }
  }
  @media (max-width: 500px) and (max-height: 860px) {
    .pad { grid-template-columns: repeat(4, 62px); grid-template-rows: 54px; }
    .arrow.left { grid-area: 1 / 1; } .arrow.up { grid-area: 1 / 2; } .arrow.down { grid-area: 1 / 3; } .arrow.right { grid-area: 1 / 4; }
  }
 .stage.rp { background: transparent; overflow: visible; padding: 2px; }`, cls: "rp",
    round(R) {
      const lvl = makeLevel(R.int(1, 1e6), [[0, 1, 2], [1, 2, 2], [1, 2, 3]][R.level - 1][R.i]), n = lvl.n; let prog = [], running = false, pos = lvl.start.slice(), tries = 0, cells = "";
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const k = r * n + c; cells += `<div class="cell${(r + c) % 2 ? " alt" : ""}" data-c="${k}">${lvl.rocks[k] ? ROCK : r === lvl.goal[0] && c === lvl.goal[1] ? JAR : ""}</div>`; }
      R.stage.innerHTML = `<div class="board" style="--n:${n}" aria-hidden="true">${cells}<div class="bot"><div class="bot-in">${ROBOT}</div></div></div>`;
      R.ctl.innerHTML = `<div class="program" aria-label="Your arrows"></div><div class="pad">${["up", "left", "down", "right"].map(d => `<button class="arrow ${d}" type="button" data-dir="${d}" aria-label="${d}">${arrow(d)}</button>`).join("")}</div><div class="acts"></div>`;
      const bot = R.stage.querySelector(".bot"), box = R.ctl.querySelector(".program");
      const place = (p, instant) => { if (instant) bot.style.transition = "none"; bot.style.transform = `translate(${p[1] * 100}%, ${p[0] * 100}%)`; if (instant) { void bot.offsetWidth; bot.style.transition = ""; } };
      const paint = on => { box.innerHTML = Array.from({ length: lvl.max }, (_, i) => i < prog.length ? `<button class="slot full${i === on ? " on" : ""}" type="button" data-slot="${i}" aria-label="${prog[i]}, tap to remove">${arrow(prog[i])}</button>` : '<span class="slot" aria-hidden="true"></span>').join(""); box.querySelectorAll("[data-slot]").forEach(s => s.addEventListener("click", () => { if (running || R.over) return; prog.splice(+s.dataset.slot, 1); paint(-1); })); };
      R.ctl.querySelectorAll("[data-dir]").forEach(b => b.addEventListener("click", () => { if (running || R.over) return; if (prog.length >= lvl.max) return R.msg("No more room. Press Go!"); prog.push(b.dataset.dir); BP.sfx.tap(); paint(-1); }));
      R.button("Back one", () => { if (running) return; prog.pop(); paint(-1); }, "quiet");
      R.button("Go", run, "butter");
      function miss(text) { tries++; R.oops(text); R.later(() => { bot.classList.remove("bonk"); pos = lvl.start.slice(); place(pos, false); running = false; paint(-1); }, 1100); }
      function run() {
        if (running) return; if (!prog.length) return R.msg("Tap the arrows first, then press Go.");
        running = true; R.stage.querySelectorAll(".trail").forEach(c => c.classList.remove("trail")); pos = lvl.start.slice(); place(pos, true); bot.classList.remove("left", "bonk", "happy"); R.msg("Go, robot, go!", true); let i = 0;
        const step = () => {
          if (i >= prog.length) return miss("The robot stopped before the jar. Add more arrows!");
          paint(i); const d = prog[i], v = DIRS[d], nr = pos[0] + v[0], nc = pos[1] + v[1], edge = nr < 0 || nc < 0 || nr >= n || nc >= n;
          if (d === "left") bot.classList.add("left"); else if (d === "right") bot.classList.remove("left");
          if (edge || lvl.rocks[nr * n + nc]) { bot.style.setProperty("--bx", v[1] * 30 + "%"); bot.style.setProperty("--by", v[0] * 30 + "%"); bot.classList.add("bonk"); return miss(edge ? "Bonk! That's the edge. Try again!" : "Bonk! A rock is in the way. Try again!"); }
          R.stage.querySelector(`[data-c="${pos[0] * n + pos[1]}"]`).classList.add("trail"); pos = [nr, nc]; place(pos, false); BP.tone(300 + i * 25, 0.08, { type: "triangle", vol: .07 }); i++;
          if (nr === lvl.goal[0] && nc === lvl.goal[1]) R.later(() => R.win(tries ? "The robot made it to the jar. Fixing a plan is what coders do." : "First try! Your plan worked."), STEP_MS + 80); else R.later(step, STEP_MS);
        };
        R.later(step, 120);
      }
      place(pos, true); paint(-1); R.msg("Get the robot to the jar!");
      R.helper(() => { prog = lvl.path.slice(); paint(-1); R.msg("Here's one way: " + prog.join(", ") + ". Press Go!"); });
      R.sol = lvl.path;
    }
  });
})();
