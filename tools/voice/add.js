// Adds lines to a game's voice list: node tools/voice/add.js <file.json>   with { "<game or common>": ["Sentence.", ...] }
// They go into lines.json (what gets recorded) and more.json (so lines.js keeps them when it builds the list again).
const fs = require("fs"), path = require("path"), { open } = require("../test/play-all.js"), BP = open("pickle-bus").w.BP;
const at = f => path.join(__dirname, f), read = f => fs.existsSync(at(f)) ? JSON.parse(fs.readFileSync(at(f), "utf8")) : {}, L = read("lines.json"), M = read("more.json"), add = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
let n = 0; for (const [g, l] of Object.entries(add)) for (const t of l) for (const s of BP.sentences(t)) { const k = BP.key(s); if (!k || L.common[k] || (L[g] = L[g] || {})[k]) continue; L[g][k] = s; (M[g] = M[g] || []).push(s); n++; }
fs.writeFileSync(at("lines.json"), JSON.stringify(L, null, 0).replace(/("[^"]+":\{)/g, "\n$1")); fs.writeFileSync(at("more.json"), JSON.stringify(M, null, 1)); console.log("added", n); process.exit(0);
