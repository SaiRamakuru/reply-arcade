/* Score one bench run and add it to dill-bench/runs.json (the dashboard's data).
   node add-run.js <seed> <rawDir> <YYYY-MM-DD>
   rawDir holds <model>.p1.txt / <model>.p2.txt (answers) or <model>.p1.err (no answer).
   MODELS below maps file names to model ids. Add a model here to start tracking it. */
"use strict";
const fs = require("fs"), path = require("path");
const { score, makeChecks } = require("./bench.js");
const MODELS = {
  "claude": { id: "claude-opus-5-5", label: "Claude Opus 5.5", kind: "claude" },
  "super-vl": { id: "nvidia/nemotron-3.5-super-vl:free", label: "Nemotron 3.5 Super", kind: "free" },
  "lightning": { id: "nvidia/nemotron-3.5-lightning:free", label: "Nemotron 3.5 Lightning", kind: "free" },
  "gemma31": { id: "google/gemma-4-31b-it:free", label: "Gemma 4 31B", kind: "free" },
  "gemma26": { id: "google/gemma-4-26b-a4b-it:free", label: "Gemma 4 26B", kind: "free" },
  "lfm": { id: "liquid/lfm-3-1.7b:free", label: "LFM 3 1.7B", kind: "free" },
};
const [seed, dir, date] = process.argv.slice(2);
const out = path.join(__dirname, "../../dill-bench/runs.json");
const db = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : { runs: [] };
const run = { date, seed: +seed, checks: makeChecks(+seed).map(c => ({ id: c.id, kind: c.kind, text: c.text, expect: c.expect })), models: [] };
for (const [key, m] of Object.entries(MODELS)) {
  const p = [1, 2].map(n => path.join(dir, `${key}.p${n}.txt`)).filter(f => fs.existsSync(f));
  const errs = [1, 2].map(n => path.join(dir, `${key}.p${n}.err`)).filter(f => fs.existsSync(f));
  if (!p.length && !errs.length) continue;
  if (!p.length) { run.models.push({ ...m, status: "no-show", note: "Rate-limited: the free model was busy every try", total: null, max: 80 }); continue; }
  const sc = score(+seed, p.map(f => fs.readFileSync(f, "utf8")));
  const answered = sc.rows.filter(r => r.json).length;
  run.models.push({ ...m, status: answered === 8 ? "ok" : answered ? "partial" : "blank", note: answered < 8 ? `Answered ${answered} of 8 checks (ran out of room thinking)` : "", total: sc.total, max: sc.max,
    rows: sc.rows.map(r => ({ id: r.id, total: r.total, outcome: r.outcome, damage: r.damage, hp: r.hp, voice: r.voice, question: r.question, json: r.json, got: r.got || null, narration: r.narration || "" })) });
}
db.runs = db.runs.filter(r => r.date !== date).concat([run]).sort((a, b) => a.date < b.date ? -1 : 1);
fs.writeFileSync(out, JSON.stringify(db));
console.log(run.models.map(m => `${m.label}: ${m.total}/${m.max} ${m.status}`).join("\n"));
