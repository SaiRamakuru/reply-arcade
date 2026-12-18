// Reads past-drop answers from the games' OWN code (no reimplementation): loads each game page in jsdom
// and calls its functions. Usage: node extract_answers.js REPO_ROOT OUT.json
// Needs jsdom (npm i jsdom). Only drops 1 .. current-1 are written; the current drop is used for a self-check only.
const { JSDOM, VirtualConsole, ResourceLoader } = require("jsdom");
const fs = require("fs"), path = require("path");
const [,, ROOT, OUT] = process.argv;
class Disk extends ResourceLoader {
  fetch(url) {
    const u = new URL(url);
    if (u.hostname === "pickle-arcade.com") {
      let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith("/")) f += "index.html";
      if (fs.existsSync(f) && fs.statSync(f).isFile()) { const p = Promise.resolve(fs.readFileSync(f)); p.abort = () => {}; return p; }
    }
    const p = Promise.reject(new Error("blocked")); p.abort = () => {}; p.catch(() => {}); return p;
  }
}
async function open(slug) {
  const vc = new VirtualConsole();
  const dom = await JSDOM.fromFile(path.join(ROOT, slug, "index.html"), {
    runScripts: "dangerously", resources: new Disk(), pretendToBeVisual: true, url: "https://pickle-arcade.com/" + slug + "/", virtualConsole: vc,
    beforeParse(w) {
      w.fetch = () => Promise.resolve({ ok: false, status: 503, json: async () => ({}), text: async () => "" });
      w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {};
    }
  });
  await new Promise(r => dom.window.addEventListener("load", r));
  await new Promise(r => setTimeout(r, 300));
  return dom.window;
}
const join = a => (a || []).filter(Boolean).join(", ");
(async () => {
  const out = { built_at: new Date().toISOString(), games: {} };
  // Reel Pickle
  let w = await open("reel-pickle");
  let cur = w.eval("dropNow()");
  out.current_drop = cur;
  out.drops = {};
  for (let n = 1; n <= cur; n++) out.drops[n] = { name: w.eval(`dropName(${n})`), date: w.eval(`dropDate(${n})`), at: w.eval(`dropAt(${n})`) };
  const cin = JSON.parse(w.eval("JSON.stringify(CINEMAS)"));
  const rp = {};
  for (const c of cin) {
    const items = [];
    for (let n = 1; n < cur; n++) {
      const f = JSON.parse(w.eval(`JSON.stringify(dailyAnswer(${JSON.stringify(c.code)}, ${n}))`));
      items.push({ n, t: f.t, y: f.y, dir: join(f.dir), hero: f.hero || "", heroine: f.heroine || "", mus: join(f.mus), gen: join(f.gen) });
    }
    // self-check: the game's live DROP variable equals dropNow, and answers are deterministic
    const a1 = w.eval(`dailyAnswer(${JSON.stringify(c.code)}, ${cur}).t`), a2 = w.eval(`dailyAnswer(${JSON.stringify(c.code)}, ${cur}).t`);
    if (a1 !== a2 || w.eval("DROP") !== cur) throw new Error("reel self-check failed " + c.code);
    rp[c.code] = { key: c.key, name: c.name, items };
  }
  out.games["reel-pickle"] = rp;
  w.close();
  // Cricket Cards
  w = await open("cricket-cards");
  if (w.eval("dropNow()") !== cur) throw new Error("cricket drop mismatch");
  const cats = JSON.parse(w.eval("JSON.stringify(CATS)"));
  const cc = {};
  for (const c of cats) {
    const items = [];
    for (let n = 1; n < cur; n++) {
      const p = JSON.parse(w.eval(`JSON.stringify(dailyAnswer(${JSON.stringify(c.code)}, ${n}))`));
      items.push({ n, t: p.t, cty: join(p.cty), role: p.role || "", y0: p.y0, y1: p.y1, m: p.m, r: p.r, w: p.w });
    }
    cc[c.code] = { key: c.key, name: c.name, items };
  }
  out.games["cricket-cards"] = cc;
  w.close();
  // Emoji Movie Night
  w = await open("emoji-movie-night");
  if (w.eval("PKDrops.dropNow()") !== cur) throw new Error("emoji drop mismatch");
  const ec = JSON.parse(w.eval("JSON.stringify(CINEMAS.filter(c => c.ready).map(c => ({k: c.k, name: c.name})))"));
  const em = {};
  for (const c of ec) {
    const items = [];
    for (let n = 1; n < cur; n++) {
      const m = JSON.parse(w.eval(`JSON.stringify(PKDrops.pick(CINEMA_MOVIES[${JSON.stringify(c.k)}], "emoji-movie-night-" + ${JSON.stringify(c.k)}, ${n}))`));
      items.push({ n, t: m.t, y: m.y, c: m.c, g: m.g || "" });
    }
    em[c.k] = { name: c.name, items };
  }
  out.games["emoji-movie-night"] = em;
  w.close();
  fs.writeFileSync(OUT, JSON.stringify(out));
  console.log("current drop", cur, "->", OUT);
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
