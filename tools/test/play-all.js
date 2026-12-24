// Plays every Baby Pickle game through its real buttons in a fake browser with a fake clock.
//   node tools/test/play-all.js <game or all> <sets>        AUTO=1 in front: never presses Next
const { JSDOM, VirtualConsole } = require("jsdom"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "../.."), only = process.argv[2] && process.argv[2] !== "all" ? process.argv[2].split(",") : null, SETS = +(process.argv[3] || 40);
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const uses = slug => { const f = path.join(ROOT, "tools/games", slug, "game.json"); return fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")).uses || []).map(n => "app/" + n + ".js") : []; };
function open(slug, hash = "", hook = null) {
  const errs = [], vc = new VirtualConsole(); vc.on("jsdomError", e => { if (!/Not implemented/.test(e.message)) errs.push(e.message + (e.detail ? " " + (e.detail.stack || e.detail) : "")); });
  const dom = new JSDOM(read("games/" + slug + "/index.html").replace(/<script[^>]*><\/script>/g, ""), { runScripts: "outside-only", url: "https://baby.test/games/" + slug + "/index.html" + hash, virtualConsole: vc });
  const w = dom.window; let now = 0, seq = 1; const q = new Map();
  w.setTimeout = (f, ms) => { q.set(seq, { t: now + (ms || 0), f }); return seq++; }; w.clearTimeout = i => q.delete(i);
  w.requestAnimationFrame = f => { q.set(seq, { t: now + 16.7, f: () => f(now) }); return seq++; }; w.cancelAnimationFrame = i => q.delete(i);
  const advance = ms => { const end = now + ms; for (;;) { let b = null; for (const [i, e] of q) if (e.t <= end && (!b || e.t < b[1].t)) b = [i, e]; if (!b) break; q.delete(b[0]); now = b[1].t; b[1].f(); } now = end; };
  w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (t, k) => k === "createImageData" ? (a, b) => ({ data: new Uint8ClampedArray(a * b * 4) }) : k in t ? t[k] : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
  w.matchMedia = () => ({ matches: false }); w.scrollTo = () => {}; w.__hide = false; Object.defineProperty(w.document, "hidden", { get: () => w.__hide }); w.document.elementsFromPoint = () => [];
  w.addEventListener("error", e => errs.push(e.message));
  for (const f of ["app/family.js", "app/path.js", "app/journey.js", "app/gate.js", "app/kit.js", "app/play.js", ...uses(slug), "games/" + slug + "/game.js"]) { w.eval(read(f)); if (f === "app/kit.js") { w.BP.clips({}); w.BP.clips({}); if (hook) w.BP.say = hook; } }
  const d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const click = el => { if (!el) throw new Error("nothing to click"); if (el.disabled) throw new Error("disabled: " + el.outerHTML.slice(0, 80)); el.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true })); };
  const btn = t => $$("#ctl button, #help button").find(b => (b.textContent.trim() === t || b.getAttribute("aria-label") === t) && !b.disabled), press = t => { const b = btn(t); if (!b) throw new Error("no button " + t + " in " + $("#ctl").textContent); click(b); };
  const slide = (el, v) => { el.value = v; el.dispatchEvent(new w.Event("input", { bubbles: true })); };
  return { w, d, $, $$, click, btn, press, slide, advance, errs, get R() { return w.BPR; }, msg: () => $("#msg").textContent };
}
const opt = (g, t) => { const b = g.$$(".opt").find(x => x.textContent.trim() === String(t) || x.getAttribute("aria-label") === String(t)); g.click(b); };
const D = {
  "pickle-jar-count": g => { const id = g.R.id, inn = g.$(".jc-in"), sh = g.$(".jc-shelf"), m = /^two\d+,0,(\d),(\d)/.exec(id), goal = +/^[a-z]+(\d+)/.exec(id)[1]; let k = 0; if (m) [".gr", ".yl"].forEach((c, j) => { while (inn.querySelectorAll(c).length < +m[j + 1]) g.click(sh.querySelector(c)); }); while (inn.children.length !== goal && k++ < 30) g.click(inn.children.length < goal ? sh.lastChild : inn.lastChild); g.press("Lid on"); },
  "brine-bubbles": g => { for (const v of g.R.sol()) { g.advance(90); g.click(g.$$(".bub").find(b => b.textContent === String(v))); } },
  "pickle-paint-lab": g => { const n = { r: "red", y: "yellow", b: "blue", w: "white" }; for (const c of g.R.sol()) opt(g, n[c]); },
  "pickle-pattern-train": g => { for (const v of g.R.sol()) opt(g, v); },
  "pickle-shape-builder": g => { let k = 0; while (!g.R.over && k++ < 20) { const p = g.$(".pc"); const nm = p.getAttribute("aria-label").replace(" piece", ""); g.click(p); g.click(g.$$(".slot").find(s => s.getAttribute("tabindex") === "0" && s.getAttribute("aria-label") === "empty " + nm + " spot")); } },
  "pickle-bus": g => { let k = 0; while (g.R.sol === null && k++ < 60) { const r = g.$(g.R.ch > 0 ? "#stop .rider" : "#on .rider"); if (r) g.click(r); g.advance(300); } opt(g, g.R.sol); },
  "dill-dentist": g => { if (g.R.i % 2 === 0) { let k = 0; while (!g.R.over && k++ < 400) { const t = g.R.sol()[0]; if (t) g.click(t); g.advance(t ? 120 : 400); } } else if (g.R.i === 3) { g.R.sol().forEach(g.click); g.press("Eat up"); } else opt(g, g.R.sol); },
  "dress-the-dill": g => { for (let k = 0; k < 4; k++) { g.click(g.R.sol()); g.advance(1200); } },
  "pickle-pizza": g => { const { need, order } = g.R.sol; const b = g.$(`[data-c="${need}"]`); if (!b.disabled) g.click(b); let k = 0; order.forEach(([t, a, d], j) => { const n = { p: "pickles", t: "tomato", c: "corn" }[t]; if (order.length > 1) g.press(n); for (let q = 0; q < a * need / d; q++) g.click(g.$(`.slice[data-k="${k++}"]`)); }); g.press("Serve"); },
  "gherkin-grand-ramp": g => { if (typeof g.R.sol === "string") { opt(g, g.R.sol.slice(6)); g.advance(9000); return; } const [k, h] = g.R.sol, b = g.$(`[data-g="${k}"]`); if (b) g.click(b); g.slide(g.$("input"), h); g.press("Roll!"); g.advance(6000); },
  "bridge-the-brine": g => { g.R.sol.forEach(k => g.click(g.$(`.pl [data-k="${k}"]`))); g.press("Drive!"); g.advance(8000); },
  "gherkin-magnet-pier": g => { let k = 0; while (!g.R.over && k++ < 30) { g.click(g.R.sol()); g.advance(1400); } },
  "gherkin-garden": g => { g.R.sol.forEach(([k, v]) => g.click(g.$(`[data-k="${k}"][data-v="${v}"]`))); for (let k = 0; k < 3; k++) g.press("Next day"); },
  "pickle-patch": g => { const go = () => { const [r, c] = g.R.sol(); g.click(g.$(`.patch [data-k="${(r - 1) * 9 + c - 1}"]`)); g.press("Plant it"); }; go(); if (g.R.i === 0) opt(g, g.R.sol); if (g.R.i === 3) go(); },
  "pickle-chimes": g => { const s = g.R.sol; if (g.R.i === 0 || g.R.i === 3) { g.click(s.pb); g.advance(5000); s.tune.forEach(t => g.click(s.bs[t])); g.advance(600); } if (g.R.i === 1) { s.goal.forEach((v, k) => s.swap(k, s.ord.indexOf(v))); g.press("Check"); } if (g.R.i === 2 && s.bs) { g.click(s.bs[s.odd]); g.press("It's this one"); } else if (g.R.i === 2) { g.slide(g.$("input"), s); g.press("They match"); } },
  "stack-a-pickle": g => { let k = 0; while (!g.R.over && k++ < 4000) { const s = g.R.state(); if (s.state === "ask") opt(g, g.R.sol); else if (s.state === "hang") { const top = s.blocks[s.blocks.length - 1] || { x: 170 }; if (Math.abs(s.cur.x - 170) < 6) g.press("Drop it"); } g.advance(17); } },
  "gherkin-hop": g => { let k = 0; while (!g.R.over && k++ < 12) { const p = g.R.sol(); if (p) g.click(p); g.advance(500); } },
  "circuit-pickle": g => { if (g.R.i === 1) g.press("Switch is open"); if (g.R.i === 2) opt(g, g.R.n % 2 ? "pickle" : "copper coin"); const n = g.R.sol.tiles.length; for (let k = 0; k < n && !g.R.over; k++) { for (let t = g.R.sol.need(k); t > 0 && !g.R.over; t--) g.click(g.$(`.tl[data-k="${k}"]`)); } },
  "brine-flow": g => { const s = g.R.sol; s.path.forEach(k => s.dig(Math.floor(k / s.G), k % s.G)); let k = 0; while (!g.R.over && k++ < 90) g.advance(500); },
  "laser-jar": g => { let k = 0; while (!g.R.over && k++ < 14) g.click(g.$(`.mr[data-k="${g.R.sol()}"]`)); },
  "pickle-orbit": g => { const s = g.R.sol, [a, p] = s.wins[Math.floor(s.wins.length / 2)]; g.slide(g.$("#oa"), a); g.slide(g.$("#op"), p); g.press("Launch!"); g.advance(16000); },
  "pickle-molecules": g => { const b = g.R.sol(); Object.entries(b).forEach(([z, n]) => { const [x, y] = z.split("-"); for (let k = 0; k < n; k++) { const sel = g.$('.at[aria-pressed="true"]'); if (sel) g.click(sel); g.click(g.$(`.at[data-k="${x}"]`)); g.click(g.$(`.at[data-k="${y}"]`)); } }); },
  "mystery-jar": g => { let k = 0; while (!g.R.over && k++ < 60) { const s = g.R.sol; if (s.ask) { opt(g, s.ask); break; } const L = s.L, Q = s.R; const t = L.u && Q.u ? "u" : L.j && Q.j ? "j" : null; if (t) { g.click(g.$(`.thg[data-s="0"][data-t="${t}"]`)); g.click(g.$(`.thg[data-s="1"][data-t="${t}"]`)); } else { g.press("Share equally"); g.advance(900); } } },
  "loop-de-dill": g => { const { body, k0, tail } = g.R.sol; const n = { F: "forward", L: "turn left", R: "turn right" }; body.forEach(c => g.press(n[c])); if (tail.length) { g.click(g.$('.bx[data-x="t"]')); tail.forEach(c => g.press(n[c])); } while (parseInt(g.$("#rp").textContent) < k0) g.click(g.$("#pl")); while (parseInt(g.$("#rp").textContent) > k0) g.click(g.$("#mi")); g.press("Go!"); g.advance(16000); },
  "crack-the-jar": g => { let k = 0; while (!g.R.over && k++ < 12) { g.R.sol().forEach(v => g.click(g.$(`[data-t="${v}"]`))); g.press("Check"); } },
  "pickle-ripple-tank": g => { g.slide(g.R.sol.inp, g.R.sol.L()); g.advance(2500); },
  "float-or-sink": g => { g.click(g.$(`[data-pick="${g.R.sol}"]`)); g.advance(3000); },
  "robot-pickle-path": g => { g.R.sol.forEach(d => g.click(g.$(`[data-dir="${d}"]`))); g.press("Go"); g.advance(9000); }
};
const NEW = path.join(ROOT, "tools/games"); if (fs.existsSync(NEW)) for (const g of fs.readdirSync(NEW)) if (fs.existsSync(path.join(NEW, g, "play.js"))) D[g] = require(path.join(NEW, g, "play.js"))({ opt }); // newer games bring their own player
module.exports = { open, D };
if (require.main === module) {
  let bad = 0;
  for (const slug of Object.keys(D)) {
    if (only && !only.includes(slug)) continue;
    const t0 = Date.now(); let rounds = 0, stars = 0, fails = [], tries = {}, waits = [];
    try {
      const g = open(slug);
      for (let s = 0; s < SETS; s++) {
        const per = g.R.per;
        for (let i = 0; i < per; i++) {
          const R = g.R, was = R; if (R.i !== i) throw new Error(`round ${R.i} should be ${i}`);
          try { D[slug](g); } catch (e) { fails.push(`set ${R.n} round ${i + 1}: ${e.message} | msg: ${g.msg()}`); if (!R.over) { g.R.helper; break; } }
          if (!R.over) { fails.push(`set ${R.n} round ${i + 1} not won | msg: ${g.msg()}`); break; }
          rounds++; if (g.R === was ? g.$$("#dots .star").length === i + 1 : true) stars++; tries[slug] = 1;
          if (g.R !== was) { waits.push(-1); continue; } // it was quick enough to move on during the last move
          const nx = g.$("#next"); if (!nx) throw new Error("no Next"); if (!g.$("#res .line").textContent) throw new Error("no line"); if (process.env.AUTO !== "1") g.click(nx); // AUTO=1: nobody ever presses Next, the next puzzle has to come by itself
          if (process.env.AUTO === "1" && rounds < 3) { g.w.__hide = true; g.advance(20000); if (g.R !== was) throw new Error("moved on while the page was out of sight"); g.w.__hide = false; }
          let ms = 0; while (g.R === was && ms < 20000) { g.advance(100); ms += 100; } if (g.R === was) throw new Error("the next puzzle never came"); waits.push(ms);
        }
        if (fails.length > 3) break; if (fails.length) { // reopen past a failed set
          break; }
      }
      if (g.errs.length) fails.push("ERR " + [...new Set(g.errs)].slice(0, 3).join(" || ").slice(0, 700));
    } catch (e) { fails.push("CRASH " + e.stack.split("\n").slice(0, 4).join(" ")); }
    if (fails.length) bad++;
    console.log(`${fails.length ? "FAIL" : "ok  "} ${slug} rounds ${rounds} stars ${stars} ${Date.now() - t0}ms, next came after ${waits.length ? Math.min(...waits) / 1000 + " to " + Math.max(...waits) / 1000 : "-"} s`); fails.slice(0, 3).forEach(f => console.log("     " + f));
  }
  process.exit(bad ? 1 : 0);
}
