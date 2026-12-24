/* Brine Flow (Dill, ages 10 to 12): dig a path so the brine runs downhill into the jar. Falling water does the work. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, G = 12, F = 4, W = G * F; // 12 x 12 blocks, each 4 x 4 tiny cells
  const AIR = 0, DIRT = 1, ROCK = 2, WET = 3;
  BP.run({
    key: "bfl", title: "Brine Flow", per: 3, grace: 1,
    how: [["⛏️", "Drag through the soil to dig. Rocks won't budge."], ["💧", "Brine runs down and sideways, never up."], ["🫙", "Fill the jar to the line. Out of digs? Start over any time."]],
    css: `.bf canvas { touch-action: none; cursor: crosshair; } .meter { display: flex; justify-content: space-between; font-weight: 800; margin-bottom: 8px; }`,
    cls: "bf",
    round(R) {
      const two = R.i === 2, NEED = 36;
      let base, jars, digs0, path;
      // rocky shelves, always with a way down that never climbs
      const gen = () => { for (let tries = 0; ; tries++) {
        base = Array.from({ length: G }, () => Array(G).fill(DIRT));
        const px = R.int(1, G - 6); base.pool = [px, px + 4];
        const spots = two ? [R.int(0, 3), R.int(7, 10)] : [R.pick(px > 3 ? [0, 1, 2] : [8, 9, 10])];
        jars = spots.map(x => ({ x, got: 0 }));
        const shelves = [1, 2, 2][R.i];
        for (let s = 0; s < shelves; s++) { const y = 4 + s * 2 + (s ? 0 : R.int(0, 1)), len = R.int(4, 7), x = Math.max(0, Math.min(G - len, (s % 2 ? jars[0].x : px) + R.int(-2, 1))); for (let k = 0; k < len; k++) base[y][x + k] = ROCK; }
        for (let k = 0; k < 3 + R.i * 2; k++) base[R.int(3, 8)][R.int(0, G - 1)] = ROCK;
        const paths = jars.map(j => route(base, px, j.x)); if (paths.some(p => !p)) continue;
        path = [...new Set(paths.flat())]; const straight = paths[0].length;
        if (tries > 250 || straight >= [8, 10, 6][R.i]) { digs0 = path.length + [8, 5, 6][R.i]; return; }
      } };
      gen(); R.id = base.map(r => r.join("")).join("/") + base.pool + jars.map(j => j.x);
      function route(b, px, jx) { // fewest digs going down, left or right, from under the pool to above the jar
        const q = [], seen = {}; for (let x = px; x <= px + 4; x++) if (b[2][x] !== ROCK) { q.push([2, x]); seen[2 * G + x] = -1; }
        while (q.length) { const [y, x] = q.shift(); if (y === 9 && (x === jx || x === jx + 1)) { const o = []; let k = y * G + x; while (k !== -1) { o.push(k); k = seen[k]; } return o; } for (const [dy, dx] of [[1, 0], [0, 1], [0, -1]]) { const a = y + dy, c = x + dx, k = a * G + c; if (a > 9 || c < 0 || c >= G || b[a][c] === ROCK || seen[k] !== undefined) continue; seen[k] = y * G + x; q.push([a, c]); } }
        return null;
      }
      let cell, digs, quiet, dug, told;
      const cv = document.createElement("canvas"); cv.width = cv.height = 480; cv.setAttribute("aria-label", "Soil with a pool of brine at the top and a jar at the bottom"); R.stage.appendChild(cv);
      const c2 = cv.getContext("2d"), P = 10;
      R.ctl.innerHTML = `<div class="meter"><span id="dg"></span><span id="jr"></span></div><div class="acts"></div>`;
      function reset() {
        cell = new Uint8Array(W * W); digs = digs0; quiet = 0; dug = 0; told = false; jars.forEach(j => { j.got = 0; });
        const put = (y, x, v) => { for (let a = 0; a < F; a++) for (let b = 0; b < F; b++) cell[(y * F + a) * W + x * F + b] = v; };
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) put(y, x, y > 9 ? ROCK : base[y][x]);
        for (let x = base.pool[0]; x <= base.pool[1]; x++) { put(0, x, WET); put(1, x, WET); }
        jars.forEach(j => { for (let y = 10; y < 12; y++) { put(y, j.x, AIR); put(y, j.x + 1, AIR); } });
        hud();
      }
      const hud = () => { const a = document.getElementById("dg"); if (a) a.textContent = `Digs left: ${digs}`; const b = document.getElementById("jr"); if (b) b.textContent = jars.map((j, k) => `${two ? "Jar " + (k + 1) : "Jar"}: ${Math.min(100, Math.round(j.got / NEED * 100))}%`).join("  "); };
      const open = (y, x) => y < 10 && y >= 0 && x >= 0 && x < G && cell[(y * F + 1) * W + x * F + 1] !== DIRT && base[y][x] !== ROCK;
      function dig(y, x) { if (R.over || y < 0 || x < 0 || y > 9 || x >= G || base[y][x] !== DIRT || cell[(y * F + 1) * W + x * F + 1] !== DIRT) return; if (!digs) { R.msg("Out of digs! Let it flow, or start over.", true); return; } digs--; dug++; quiet = 0; for (let a = 0; a < F; a++) for (let b = 0; b < F; b++) cell[(y * F + a) * W + x * F + b] = AIR; BP.tone(150 + (dug % 5) * 14, 0.05, { type: "triangle", vol: .08 }); hud(); }
      let odd = false;
      function step() { // one tick of falling brine
        let moved = 0; odd = !odd;
        for (let y = W - 2; y >= 0; y--) for (let q = 0; q < W; q++) {
          const x = odd ? q : W - 1 - q, i = y * W + x; if (cell[i] !== WET) continue;
          if (cell[i + W] === AIR) { cell[i + W] = WET; cell[i] = AIR; moved++; continue; }
          const s = (x + y + (odd ? 1 : 0)) % 2 ? 1 : -1; let done = false;
          for (const d of [s, -s]) { const nx = x + d; if (nx >= 0 && nx < W && cell[i + d] === AIR && cell[i + W + d] === AIR) { cell[i + W + d] = WET; cell[i] = AIR; moved++; done = true; break; } }
          if (done) continue;
          for (const d of [s, -s]) { let k = 0; for (let m = 1; m <= 8; m++) { const nx = x + d * m; if (nx < 0 || nx >= W || cell[i + d * m] !== AIR) break; k = m; if (cell[i + W + d * m] === AIR) break; } if (k && (cell[i + W + d * k] === AIR || (y > 0 && cell[i - W] === WET))) { cell[i + d * k] = WET; cell[i] = AIR; moved++; break; } }
        }
        jars.forEach(j => { let n = 0; for (let y = 10 * F; y < W; y++) for (let x = j.x * F; x < (j.x + 2) * F; x++) if (cell[y * W + x] === WET) n++; j.got = n; });
        return moved;
      }
      function draw() {
        c2.fillStyle = "#E9F3F8"; c2.fillRect(0, 0, 480, 480);
        for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
          const v = y > 9 ? (jars.some(j => x === j.x || x === j.x + 1) ? AIR : ROCK) : base[y][x] === ROCK ? ROCK : cell[(y * F + 1) * W + x * F + 1] === DIRT ? DIRT : AIR, X = x * 40, Y = y * 40;
          if (v === DIRT) { c2.fillStyle = (x + y) % 2 ? "#D9B98C" : "#D4B284"; c2.fillRect(X, Y, 40, 40); c2.fillStyle = "#C29F6F"; c2.fillRect(X + 9 + (x * 7 % 13), Y + 11 + (y * 5 % 14), 5, 5); }
          else if (v === ROCK) { c2.fillStyle = y > 9 ? "#9C8468" : "#A7B1B8"; c2.fillRect(X, Y, 40, 40); if (y <= 9) { c2.strokeStyle = N; c2.lineWidth = 3; c2.strokeRect(X + 2, Y + 2, 36, 36); } }
          else if (y > 1) { c2.fillStyle = "#F6EBD5"; c2.fillRect(X, Y, 40, 40); }
        }
        c2.fillStyle = "#7DB37A"; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (cell[y * W + x] === WET) c2.fillRect(x * P, y * P, P, P);
        c2.lineWidth = 6; c2.strokeStyle = N;
        jars.forEach(j => { const X = j.x * 40; c2.beginPath(); c2.moveTo(X, 398); c2.lineTo(X, 477); c2.lineTo(X + 80, 477); c2.lineTo(X + 80, 398); c2.stroke(); c2.setLineDash([8, 6]); c2.lineWidth = 4; c2.beginPath(); const ly = 480 - NEED / 8 * P; c2.moveTo(X, ly); c2.lineTo(X + 80, ly); c2.stroke(); c2.setLineDash([]); c2.lineWidth = 6; });
      }
      const at = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientY - r.top) / r.height * G), Math.floor((e.clientX - r.left) / r.width * G)]; };
      let down = false, last = null;
      cv.addEventListener("pointerdown", e => { down = true; last = at(e); dig(...last); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
      cv.addEventListener("pointermove", e => { if (!down) return; const p = at(e), n = Math.max(Math.abs(p[0] - last[0]), Math.abs(p[1] - last[1])); let c = last;
        for (let k = 1; k <= n; k++) { // a slanted drag also digs the corner, so the brine can get through
          const q = [Math.round(last[0] + (p[0] - last[0]) * k / n), Math.round(last[1] + (p[1] - last[1]) * k / n)];
          if (q[0] !== c[0] && q[1] !== c[1]) { const up = q[0] < c[0] ? q : c, lo = up === q ? c : q; if (!open(up[0], lo[1]) && !open(lo[0], up[1])) dig(...(base[up[0]] && base[up[0]][lo[1]] === DIRT ? [up[0], lo[1]] : [lo[0], up[1]])); }
          dig(...q); c = q;
        }
        last = p; });
      ["pointerup", "pointercancel"].forEach(v => cv.addEventListener(v, () => { down = false; }));
      const tick = dt => {
        const m = step() + step(); quiet = m ? 0 : quiet + dt; hud();
        if (jars.every(j => j.got >= NEED)) { draw(); R.win(["Gravity pulls water to the lowest place it can reach.", "Water takes the open path down, and never climbs back up.", "One stream can split in two when both ways lead down."][R.i]); return false; }
        if (dug && !told && !digs && quiet > 1.2) { told = true; R.oops("The brine stopped. Start over and try a new path."); }
      };
      // only keep a level if its known path really does fill every jar
      const works = () => { reset(); path.forEach(k => { const y = Math.floor(k / G), x = k % G; for (let a = 0; a < F; a++) for (let b = 0; b < F; b++) cell[(y * F + a) * W + x * F + b] = AIR; }); for (let k = 0; k < 1500; k++) { step(); if (jars.every(j => j.got >= NEED)) return true; } return false; };
      for (let k = 0; k < 20 && !works(); k++) gen();
      reset(); draw(); R.loop(dt => { if (tick(dt) === false) return false; draw(); });
      R.button("Start over", () => { reset(); BP.sfx.tap(); R.msg("Fresh soil. Where will it flow?", true); }, "quiet");
      R.msg(["Dig a path from the brine to the jar.", "More rock this time. Find a way around.", "Two jars! Split the stream to fill both."][R.i]);
      R.helper(() => { reset(); path.forEach(k => dig(Math.floor(k / G), k % G)); R.msg("Watch this path."); });
      R.sol = { path, dig, tick, G };
    }
  });
})();
