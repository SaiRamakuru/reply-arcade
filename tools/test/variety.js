// How many different puzzles does a game have? Plays it for a long time and counts them.
//   node tools/test/variety.js <game,..> <rounds> [level 1, 2 or 3, else it climbs by itself]
const { open, D } = require("./play-all.js"), slugs = process.argv[2] === "all" ? Object.keys(D) : process.argv[2].split(","), N = +process.argv[3] || 300, LV = +process.argv[4] || 0;
for (const slug of slugs) {
  const g = open(slug), w = g.w, key = (/key:\s*"([^"]+)"/.exec(require("fs").readFileSync(require("path").join(__dirname, "../../games", slug, "game.js"), "utf8")) || [])[1], at = new Map(); let n = 0, back = 0, soon = 1e9, first = 0, stuck = 0, t0 = Date.now(), lines = new Set();
  if (LV) { w.BP.set(key + ".lv", String((LV - 1) * 5)); }
  const byRound = {};
  while (n < N && Date.now() - t0 < 50000) {
    const R = g.R, id = (w.BP.get(key + ".seen") || "").split(" ").pop(); n++;
    if (at.has(id)) { back++; soon = Math.min(soon, n - at.get(id)); if (!first) first = n; } at.set(id, n);
    (byRound[R.i + 1] = byRound[R.i + 1] || new Set()).add(id);
    try { D[slug](g); } catch (e) { stuck++; console.log("  ", slug, "round", R.i + 1, "level", R.level, e.message, "|", g.msg()); }
    if (!R.over) { console.log("   not won:", slug, "round", R.i + 1, "level", R.level, g.msg()); break; }
    if (LV) w.BP.set(key + ".lv", String((LV - 1) * 5));
    if (g.R === R) g.click(g.$("#next")); let ms = 0; while (g.R === R && ms < 20000) { g.advance(100); ms += 100; }
  }
  if (g.errs.length) console.log("   ERR", g.errs[0].slice(0, 300));
  console.log(`${slug}: ${at.size} different in ${n} rounds${back ? `, first one back at round ${first}, never sooner than ${soon} rounds later` : ", none came back"} | per round ${Object.values(byRound).map(s => s.size).join("/")}`); w.close();
}
process.exit(0);
