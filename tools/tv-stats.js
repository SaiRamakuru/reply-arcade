#!/usr/bin/env node
/* Pickle TV stats. Counts what is really packed in the games and writes tv-stats.json at the site root.
   Run from the repo root after adding questions, players, films or a game:  node tools/tv-stats.js
   Pickle TV (pickle-tv.js) reads tv-stats.json. Games live is also counted from the home page grid at load time. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

// Value of `const NAME = <literal>` in a page's script, parsed by matching brackets.
function lit(src, name) {
  const m = new RegExp("(?:const|var|let)\\s+" + name + "\\s*=\\s*").exec(src);
  if (!m) throw new Error("no " + name);
  let i = m.index + m[0].length, s = i, d = 0, q = null, esc = false;
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if ("[{(".includes(c)) d++;
    else if ("]})".includes(c) && --d === 0) { i++; break; }
  }
  return Function("return (" + src.slice(s, i) + ")")();
}
// Embedded <script type="application/json" id="d-xx"> data blocks of a page.
function blocks(src) {
  const out = {};
  for (const m of src.matchAll(/<script type="application\/json" id="d-([a-z]+)">([\s\S]*?)<\/script>/g)) if (m[1] !== "icons") out[m[1]] = JSON.parse(m[2]);
  return out;
}

const trivia = {};
// Fandom Trivia: one JSON file of questions per show
const showFiles = fs.readdirSync(path.join(ROOT, "fandom-trivia/q")).filter(f => f.endsWith(".json"));
trivia["fandom-trivia"] = showFiles.reduce((n, f) => n + JSON.parse(read("fandom-trivia/q/" + f)).length, 0);
// Who Said It: one quote per question
trivia["who-said-it"] = lit(read("who-said-it/index.html"), "QUOTES").length;
// Real or Fake: one headline pair per question
trivia["real-or-fake"] = lit(read("real-or-fake/index.html"), "PUZZLES").flat().length;
// Higher or Lower: every pair of films with different grosses, same rule as the game
const films = lit(read("higher-or-lower/index.html"), "FILMS");
let pairs = 0; films.forEach((a, i) => films.forEach((b, j) => { if (i < j && a.g !== b.g) pairs++; }));
// plus the other categories' pairs (at least 4% apart, same rule as the game)
const hol = lit(read("higher-or-lower/index.html"), "CATS");
Object.values(hol).forEach(c => c.items.forEach((a, i) => c.items.forEach((b, j) => { if (i < j && Math.max(a.g, b.g) >= 1.04 * Math.min(a.g, b.g)) pairs++; })));
trivia["higher-or-lower"] = pairs;
// Emoji Movie Night: one emoji clue per movie, open cinemas only
const emn = read("emoji-movie-night/index.html"), emnOpen = lit(emn, "CINEMAS").filter(c => c.ready).map(c => c.k), emnMovies = lit(emn, "CINEMA_MOVIES");
trivia["emoji-movie-night"] = emnOpen.reduce((n, k) => n + (emnMovies[k] || []).length, 0);

// Pickle TV Quiz Hour: Dill and Gherk's question bank
trivia["pickle-tv"] = JSON.parse(read("pickle-tv/quiz-hour.json")).q.length;

// Card games: every film or player in the deck
const cards = {};
const rp = blocks(read("reel-pickle/index.html"));
cards["reel-pickle"] = Object.values(rp).reduce((n, d) => n + d.f.length, 0);
for (const g of ["cricket-cards", "football-cards", "basketball-cards", "gridiron-cards", "baseball-cards", "tennis-cards", "grand-prix-cards"])
  cards[g] = Object.values(blocks(read(g + "/index.html"))).reduce((n, d) => n + d.p.length, 0);

// Games live: tiles on the home page grid that aren't coming soon
const grid = read("games/index.html");   // the All games page lists every game once (and the coming-soon ones)
const games = (grid.match(/<li data-tags="[^"]*"/g) || []).filter(t => !/\bsoon\b/.test(t)).length;

const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const cinemas = new Set([...emnOpen, ...Object.keys(rp).map(c => ({ en: "hollywood", hi: "hindi", te: "telugu", ta: "tamil", kn: "kannada", ml: "malayalam" })[c] || c)]);
const out = {
  updated: new Date().toISOString().slice(0, 10),
  games,
  questions: sum(trivia), trivia,
  cards: sum(cards), deck: cards,
  shows: showFiles.length,
  cinemas: cinemas.size,
  players: sum(cards) - cards["reel-pickle"]
};
fs.writeFileSync(path.join(ROOT, "tv-stats.json"), JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify(out, null, 1));
