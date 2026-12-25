// Writes tools/games/<slug>/lines.json: every line the game says.
//   node tools/voice/list.js <slug>[,<slug>] [seconds]
// It plays the game right and wrong, writes down what it hears, and adds tools/games/<slug>/say.js:
//   module.exports = ({ seq, cross }) => ["A line.", "Trace the little a.|Trace the little A."]   // after the | : how to read it aloud
// so numbers and words that nobody happened to roll still have a voice.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process"), os = require("os");
const T = path.join(__dirname, ".."), { open } = require("../test/play-all.js");
const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k), cross = (a, b, f) => a.flatMap(x => b.map(y => f(x, y)));
for (const slug of process.argv[2].split(",")) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "heard-")), BP = open(slug).w.BP, common = JSON.parse(fs.readFileSync(path.join(__dirname, "lines.json"), "utf8")).common, out = {};
  const have = JSON.parse(JSON.stringify(common)); // numbers alone never stand in for a whole sentence
  const f = path.join(T, "games", slug, "say.js"), extra = fs.existsSync(f) ? require(f)({ seq, cross, BP }) : [];
  const put = (s, read) => BP.sentences(s).forEach(q => { const k = BP.key(q); if (k && !have[k]) out[k] = read && out[k] ? out[k] : read || out[k] || q; });
  extra.forEach(l => { const [s, read] = l.split("|"); put(s, read); });
  try { execFileSync("node", [path.join(T, "test/listen.js"), slug, process.argv[3] || "15", "1", dir], { stdio: "pipe" }); } catch (e) {}
  const heard = JSON.parse(fs.readFileSync(`${dir}/${slug}-1.json`, "utf8"))[slug];
  B = BP; B.clips(Object.assign({}, common, out)); const missed = new Set();
  heard.forEach(t => B.sentences(t).forEach(s => { if (B.pieces(s).some(p => p.miss)) { missed.add(s); put(s); } }));
  fs.writeFileSync(path.join(T, "games", slug, "lines.json"), JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 1) + "\n");
  console.log(slug, Object.keys(out).length, "lines, about", Math.round(Object.values(out).join(" ").length * 0.07 * 4), "KB.", missed.size ? "Only heard, not in say.js: " + [...missed].slice(0, 8).join(" | ") : "");
}
