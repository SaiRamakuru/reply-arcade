// Pickle Arcade MCP server: play today's Pickle drops inside Claude, ChatGPT or any MCP client.
// Supabase Edge Function (Deno). Streamable HTTP, stateless JSON responses, public and read-only.
// Puzzles come from the live site (pickle-arcade.com), so the MCP always serves the same drop as the web.
// Answers never leave the server until the player answers or gives up. No Pickle Points here (play on the site for those).
// Written in plain JS syntax so the same file runs in Node for tests.

const SITE = "https://pickle-arcade.com";
const VERSION = "1.0.0";
const TAGLINE = "Get into a pickle in two minutes.";
const FAN_NOTE = "Pickle Arcade is an unofficial fan game. Not affiliated with any studio, show or publisher.";

/* ---------- drop clock: a straight port of drops.js so the MCP and the site agree on every drop ---------- */
const LAUNCH = Date.UTC(2026, 10, 21), CUT = 16, DAY0 = LAUNCH, FMT = {};
function zoneWall(tz, t) {
  const f = FMT[tz] || (FMT[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
  const p = {}; f.formatToParts(new Date(t)).forEach((x) => { p[x.type] = x.value; });
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
}
function wallToUtc(tz, w, fb) { try { const t = w - (zoneWall(tz, w) - w); return w - (zoneWall(tz, t) - t); } catch (_e) { return w - fb * 36e5; } }
function dropAt(n) {
  const day = DAY0 + Math.floor((n - 1) / 2) * 864e5, first = n % 2 === 1;
  return n < CUT ? wallToUtc("America/Chicago", day + (first ? 0 : 12) * 36e5, -6)
    : wallToUtc("America/New_York", day + (first ? 11.5 : 20.5) * 36e5, -5);
}
let NOW = () => Date.now();
function dropNow() { const now = NOW(); let n = 2 * Math.floor((now - DAY0) / 864e5) + 4; while (n > 1 && dropAt(n) > now) n--; return Math.max(1, n); }
function slot(n) { return n < CUT ? (n % 2 ? "Midnight" : "Noon") : (n % 2 ? "11:30 AM" : "8:30 PM"); }
function dropDate(n) { return new Date(LAUNCH + Math.floor((n - 1) / 2) * 864e5).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" }); }
function dropName(n) { return slot(n) + (n < CUT ? "" : " ET") + " · " + dropDate(n); }
function gameDay(n) { return new Date(DAY0 + Math.floor((n - 1) / 2) * 864e5).toISOString().slice(0, 10); }
function hm(ms) { const s = Math.max(0, Math.ceil(ms / 6e4)); return Math.floor(s / 60) + "h " + String(s % 60).padStart(2, "0") + "m"; }
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(arr, r) { r = r || Math.random; const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pick(pool, key, n) { const cycle = Math.floor((n - 1) / pool.length); return shuffle(pool, rng(hash(key) + cycle * 7919))[(n - 1) % pool.length]; }
function rngFor(key, n) { return rng(hash(key + ":" + n)); }

/* ---------- puzzle data, read from the live site and kept warm for 30 minutes ---------- */
let fetchText = async (path) => { const r = await fetch(SITE + path, { headers: { "User-Agent": "pickle-arcade-mcp" } }); if (!r.ok) throw new Error("site " + r.status + " for " + path); return r.text(); };
const CACHE = {}, TTL = 30 * 60e3;
async function cached(key, load) {
  const c = CACHE[key];
  if (c && NOW() - c.at < TTL) return c.v;
  try { const v = await load(); CACHE[key] = { at: NOW(), v }; return v; }
  catch (e) { if (c) return c.v; throw e; }
}
function lineOf(html, name) {
  const start = html.indexOf("const " + name + " = ");
  if (start < 0) throw new Error("missing " + name);
  const end = html.indexOf("\n", start);
  let s = html.slice(start + ("const " + name + " = ").length, end < 0 ? undefined : end).trim();
  if (s.endsWith(";")) s = s.slice(0, -1);
  return s;
}

async function emojiData() {
  return cached("emoji", async () => {
    const html = await fetchText("/emoji-movie-night/");
    const cinemas = JSON.parse(lineOf(html, "CINEMAS")).filter((c) => c.ready);
    const raw = lineOf(html, "CINEMA_MOVIES").replace(/([{,]\s*)([a-z]+)\s*:\s*\[/g, '$1"$2":[');
    const movies = JSON.parse(raw);
    const out = {};
    for (const c of cinemas) {
      const list = movies[c.k]; if (!list || !list.length) continue;
      const prefix = {};
      list.forEach((m) => { const pre = m.t.split(/:| - /)[0]; if (pre !== m.t) { const k = squash(pre); prefix[k] = (prefix[k] || 0) + 1; } });
      out[c.k] = { cinema: c, movies: list, prefix, titles: new Set(list.map((m) => squash(m.t))) };
    }
    return out;
  });
}
async function fandomShows() {
  return cached("shows", async () => {
    const html = await fetchText("/fandom-trivia/");
    return { shows: JSON.parse(lineOf(html, "SHOWS")), v: JSON.parse(lineOf(html, "BANK_V")) };
  });
}
async function fandomBank(id, v) { return cached("bank:" + id + ":" + v, async () => JSON.parse(await fetchText("/fandom-trivia/q/" + encodeURIComponent(id) + ".json?v=" + v))); }
async function rofPool() {
  return cached("rof", async () => JSON.parse(lineOf(await fetchText("/real-or-fake/"), "PUZZLES")).flat());
}

/* ---------- Emoji Movie Night rules (same matching and scoring as the site) ---------- */
const ROMAN = { ii: "2", iii: "3", iv: "4", v: "5", vi: "6", vii: "7" };
function words(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean).map((w) => ROMAN[w] || w);
}
function squash(s) { const w = words(s); if (w.length > 1 && (w[0] === "the" || w[0] === "a" || w[0] === "an")) w.shift(); return w.join(""); }
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 99;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function answersFor(m, cin) {
  const out = new Set([squash(m.t)]);
  (m.a || []).forEach((a) => out.add(squash(a)));
  const pre = m.t.split(/:| - /)[0], k = squash(pre);
  if (pre !== m.t && k.length >= 6 && cin.prefix[k] === 1 && !cin.titles.has(k)) out.add(k);
  return [...out].filter(Boolean);
}
const digits = (s) => s.replace(/[^0-9]/g, "");
function isRight(guess, m, cin) {
  const g = squash(guess);
  if (!g) return false;
  return answersFor(m, cin).some((a) => a === g || (a.length >= 8 && digits(a) === digits(g) && lev(a, g) <= Math.floor(a.length / 8)));
}
function person(p) {
  if (p.startsWith("d:")) return ["Director", p.slice(2)];
  if (p.startsWith("v:")) return ["Voice", p.slice(2)];
  return ["Starring", p];
}
function mask(t) {
  let first = true;
  return [...t].map((ch) => {
    if (/[\p{L}\p{N}]/u.test(ch)) { const out = first ? ch.toUpperCase() : "_"; first = false; return out; }
    first = true; return ch === " " ? " " : ch;
  }).join("");
}
function hintList(m) {
  const out = [["Year", String(m.y)], ["Genre", m.g]];
  if (m.p) out.push(person(m.p));
  out.push(["Title", mask(m.t)]);
  return out;
}
const EMN_MAX = 5, EMN_WRONG = 5, LEVEL = { e: "Easy", m: "Medium", h: "Hard" };
function emojiLink(cin) { return SITE + "/emoji-movie-night/" + (cin.url || ""); }

/* ---------- helpers ---------- */
class Oops extends Error {}
function resolveDrop(arg) {
  const now = dropNow();
  if (arg === undefined || arg === null || arg === "" || arg === "latest" || arg === "today") return now;
  const n = Math.floor(Number(arg));
  if (!Number.isFinite(n) || n < 1) throw new Oops("Drop numbers start at 1. The latest drop is #" + now + ".");
  if (n > now) throw new Oops("Drop #" + n + " hasn't landed yet. Nice try, pickle. The latest drop is #" + now + ", and the next one lands in " + hm(dropAt(now + 1) - NOW()) + ".");
  return n;
}
function dropInfo(n) {
  const now = dropNow();
  return { drop: n, drop_name: dropName(n), game_day: gameDay(n), latest: n === now, practice: gameDay(n) !== gameDay(now) };
}
function letterIndex(ans, n) {
  const s = String(ans || "").trim().toUpperCase().replace(/^\(?([A-Z])\)?[.):]?$/, "$1");
  if (/^[A-Z]$/.test(s)) { const i = s.charCodeAt(0) - 65; return i < n ? i : -1; }
  return -2; // not a letter
}
function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
async function findShow(q) {
  const { shows, v } = await fandomShows();
  const now = dropNow();
  if (!q) return { show: pick(shows, "mcp-show-of-the-drop", now), v, auto: true };
  const k = norm(q);
  const show = shows.find((s) => s.id === q || norm(s.title) === k || s.id === k.replace(/ /g, "-"))
    || shows.find((s) => norm(s.title).includes(k) || s.id.includes(k.replace(/ /g, "-")));
  if (!show) throw new Oops("No show called \"" + q + "\" in Fandom Trivia. Call list_games to see all " + shows.length + " shows.");
  return { show, v };
}
async function fandomItem(show, v, n) {
  const all = await fandomBank(show.id, v);
  const qkey = (q) => { let h = 5381; for (let k = 0; k < q[0].length; k++) h = ((h * 33) ^ q[0].charCodeAt(k)) >>> 0; return h.toString(36); };
  let best = null, bh = Infinity;
  for (const q of all) { const h = rngFor("fandom|" + show.id + "|" + qkey(q), n)(); if (h < bh) { bh = h; best = q; } }
  return { text: best[0], answer: best[1], opts: shuffle(best.slice(1, 5), rngFor("fandom-opts-" + show.id, n)), lvl: best[5] };
}
async function findCinema(q) {
  const data = await emojiData();
  const k = norm(q || "hollywood").replace(/ cinema$/, "");
  const hit = data[k] || Object.values(data).find((c) => norm(c.cinema.name) === k);
  if (!hit) throw new Oops("No cinema called \"" + q + "\". Pick one of: " + Object.values(data).map((c) => c.cinema.name).join(", ") + ".");
  return hit;
}
function gameKey(g) {
  const k = norm(g).replace(/ /g, "-");
  if (/emoji|movie/.test(k)) return "emoji-movie-night";
  if (/fandom|trivia|show/.test(k)) return "fandom-trivia";
  if (/real|fake|news|headline/.test(k)) return "real-or-fake";
  throw new Oops("Unknown game \"" + g + "\". In chat you can play emoji-movie-night, fandom-trivia or real-or-fake.");
}
function shareLine(title, n, grid, pts, max) { return "🥒 Pickle Arcade · " + title + " · Drop #" + n + " " + grid + " " + pts + "/" + max; }

/* ---------- tools ---------- */
const TOOLS = [
  {
    name: "list_games",
    title: "List Pickle Arcade games",
    description: "Lists the Pickle Arcade games you can play in chat (Emoji Movie Night, Fandom Trivia, Real or Fake), their categories, the latest drop number and when the next drop lands. Start here.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_drop",
    title: "Get a drop",
    description: "Gets the puzzle for a drop. Leave drop empty for the latest one (same puzzle everyone on pickle-arcade.com gets). Earlier drop numbers work as practice. Never includes the answer: show the puzzle to the player, let them answer, then call check_answer.",
    inputSchema: {
      type: "object",
      properties: {
        game: { type: "string", enum: ["emoji-movie-night", "fandom-trivia", "real-or-fake"], description: "Which game." },
        category: { type: "string", description: "Emoji Movie Night: a cinema (hollywood, hindi, telugu, tamil, kannada; default hollywood). Fandom Trivia: a show title or id (default: the show of the drop). Ignored for Real or Fake." },
        drop: { type: "integer", minimum: 1, description: "Drop number. Leave empty for the latest drop." },
      },
      required: ["game"],
      additionalProperties: false,
    },
  },
  {
    name: "get_hint",
    title: "Get an Emoji Movie Night hint",
    description: "Emoji Movie Night only. Reveals hint number 1 to 4 (year, genre, a lead actor or director, then the title's first letters). Each hint used takes 1 point off the 5 the movie is worth. Pass the same hints_used count to check_answer.",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", description: "Cinema, as in get_drop. Default hollywood." },
        drop: { type: "integer", minimum: 1, description: "Drop number from get_drop." },
        hint: { type: "integer", minimum: 1, maximum: 4, description: "Which hint, 1 to 4." },
      },
      required: ["drop", "hint"],
      additionalProperties: false,
    },
  },
  {
    name: "check_answer",
    title: "Check an answer",
    description: "Checks the player's answer on the server and scores it with the site's rules. Emoji Movie Night: answer is a movie title (typos forgiven on long titles), wrong guesses don't reveal the movie, up to 5 tries, give_up reveals it. Fandom Trivia and Real or Fake: one shot, answer with the option letter (A, B, ...) or its text, and the result reveals the right answer. Returns a share line. Chat scores are for fun; Pickle Points and leaderboard spots are earned on pickle-arcade.com.",
    inputSchema: {
      type: "object",
      properties: {
        game: { type: "string", enum: ["emoji-movie-night", "fandom-trivia", "real-or-fake"] },
        category: { type: "string", description: "Same category used in get_drop." },
        drop: { type: "integer", minimum: 1, description: "Drop number from get_drop." },
        answer: { type: "string", description: "The player's answer." },
        hints_used: { type: "integer", minimum: 0, maximum: 4, description: "Emoji Movie Night: hints shown so far." },
        wrong_guesses: { type: "integer", minimum: 0, maximum: 5, description: "Emoji Movie Night: wrong guesses before this one." },
        give_up: { type: "boolean", description: "Emoji Movie Night: reveal the movie and score 0." },
      },
      required: ["game", "drop"],
      additionalProperties: false,
    },
  },
  {
    name: "leaderboard",
    title: "Today's leaderboard",
    description: "Shows a game day's leaderboard from pickle-arcade.com: Hot Pickle (best combined score) by default, or one game's board. Only real players who posted on the site appear.",
    inputSchema: {
      type: "object",
      properties: {
        game: { type: "string", description: "Optional board, e.g. real-or-fake, fandom-trivia, emoji-movie-night, emoji-movie-night-telugu. Leave empty for Hot Pickle." },
        day: { type: "string", description: "Game day as YYYY-MM-DD. Default today." },
      },
      additionalProperties: false,
    },
  },
];
for (const t of TOOLS) t.annotations = { title: t.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

async function listGames() {
  const n = dropNow(), data = await emojiData(), { shows } = await fandomShows();
  const show = pick(shows, "mcp-show-of-the-drop", n);
  return {
    text: [
      "🥒 Pickle Arcade. " + TAGLINE,
      "Latest drop: #" + n + " (" + dropName(n) + "). Next drop lands in " + hm(dropAt(n + 1) - NOW()) + ". Drops land at 11:30 AM and 8:30 PM US Eastern.",
      "",
      "Games you can play here:",
      "- emoji-movie-night: name the movie from its emoji. 5 points, each hint takes 1 off. Cinemas: " + Object.values(data).map((c) => c.cinema.k + " (" + c.movies.length + " films)").join(", ") + ".",
      "- fandom-trivia: one multiple-choice question per show per drop. " + shows.length + " shows; show of the drop: " + show.title + " (" + show.id + ").",
      "- real-or-fake: two headlines, one real, one made up. Pick the real one.",
      "",
      "Earlier drops work as practice. Pickle Points and leaderboard spots are earned on " + SITE + ".",
      FAN_NOTE,
    ].join("\n"),
    data: { latest_drop: n, drop_name: dropName(n), next_drop_in_minutes: Math.ceil((dropAt(n + 1) - NOW()) / 6e4), games: ["emoji-movie-night", "fandom-trivia", "real-or-fake"], cinemas: Object.keys(data), shows: shows.map((s) => ({ id: s.id, title: s.title })), show_of_the_drop: show.id, site: SITE },
  };
}

async function getDrop(a) {
  const game = gameKey(a.game), n = resolveDrop(a.drop), info = dropInfo(n);
  const head = (t) => "Drop #" + n + " · " + dropName(n) + (info.latest ? " (latest)" : " (earlier drop, practice)") + " · " + t;
  if (game === "emoji-movie-night") {
    const cin = await findCinema(a.category), m = pick(cin.movies, "emoji-movie-night-" + cin.cinema.k, n);
    return {
      text: head("Emoji Movie Night" + (cin.cinema.tag || "")) + "\n\nName the movie: " + m.c + "\nDifficulty: " + LEVEL[m.d] + "\n\nWorth 5 points. Each hint (get_hint 1 to 4) takes 1 off. Up to 5 guesses.",
      data: { ...info, game, category: cin.cinema.k, clue: m.c, difficulty: LEVEL[m.d], max_points: EMN_MAX, hints_available: hintList(m).length, play_on_site: emojiLink(cin.cinema) },
    };
  }
  if (game === "fandom-trivia") {
    const { show, v, auto } = await findShow(a.category), q = await fandomItem(show, v, n);
    const opts = q.opts.map((o, i) => String.fromCharCode(65 + i) + ") " + o);
    return {
      text: head("Fandom Trivia 📺 " + show.title) + (auto ? " (show of the drop; pick any show with category)" : "") + "\n\n" + q.text + "\n" + opts.join("\n") + "\n\nOne shot. Worth 1 point.",
      data: { ...info, game, category: show.id, show: show.title, question: q.text, options: q.opts, max_points: 1, play_on_site: SITE + "/fandom-trivia/#" + show.id },
    };
  }
  const pool = await rofPool(), pair = pick(pool, "real-or-fake", n), realTop = rngFor("real-or-fake-ab", n)() < 0.5;
  const hl = realTop ? [pair.real.headline, pair.fake.headline] : [pair.fake.headline, pair.real.headline];
  return {
    text: head("Real or Fake 🗞") + "\n\nWhich headline is real?\nA) " + hl[0] + "\nB) " + hl[1] + "\n\nOne shot. Worth 1 point.",
    data: { ...info, game, headlines: { A: hl[0], B: hl[1] }, max_points: 1, play_on_site: SITE + "/real-or-fake/" },
  };
}

async function getHint(a) {
  const n = resolveDrop(a.drop), cin = await findCinema(a.category), m = pick(cin.movies, "emoji-movie-night-" + cin.cinema.k, n);
  const hl = hintList(m), k = Math.max(1, Math.min(hl.length, Math.floor(Number(a.hint) || 1)));
  const shown = hl.slice(0, k).map(([key, v], i) => (i + 1) + ". " + key + ": " + v);
  return {
    text: "Drop #" + n + " · " + m.c + "\n" + shown.join("\n") + "\n\nWith " + k + " hint" + (k === 1 ? "" : "s") + " a right answer is worth " + Math.max(1, EMN_MAX - k) + ".",
    data: { drop: n, category: cin.cinema.k, hints: hl.slice(0, k).map(([key, value]) => ({ key, value })), hints_used: k, worth_now: Math.max(1, EMN_MAX - k), hints_available: hl.length },
  };
}

async function checkAnswer(a) {
  const game = gameKey(a.game), n = resolveDrop(a.drop);
  if (game === "emoji-movie-night") {
    const cin = await findCinema(a.category), m = pick(cin.movies, "emoji-movie-night-" + cin.cinema.k, n), hl = hintList(m);
    const hints = Math.max(0, Math.min(hl.length, Math.floor(Number(a.hints_used) || 0)));
    const wrong = Math.max(0, Math.floor(Number(a.wrong_guesses) || 0));
    const title = "Emoji Movie Night" + (cin.cinema.tag || "");
    const reveal = { title: m.t, year: m.y, genre: m.g, person: m.p ? person(m.p).join(": ") : null, clue: m.c };
    const revealText = m.c + " = " + m.t + " (" + m.y + ")" + (m.p ? ", " + person(m.p).join(": ") : "");
    if (!a.give_up && !a.answer) throw new Oops("Send the player's guess as answer, or give_up: true to reveal it.");
    const right = !a.give_up && a.answer && isRight(String(a.answer), m, cin);
    if (right) {
      const pts = Math.max(1, EMN_MAX - hints);
      const grid = hints ? "🟨" : "🟩";
      return { text: (hints ? "Got it with " + hints + " hint" + (hints === 1 ? "" : "s") + "! +" : "Nailed it, no hints! +") + pts + "\n" + revealText + "\n\n" + shareLine(title, n, grid, pts, EMN_MAX) + "\nPlay the next one or bank Pickle Points at " + emojiLink(cin.cinema),
        data: { correct: true, points: pts, max_points: EMN_MAX, reveal, share: shareLine(title, n, grid, pts, EMN_MAX) } };
    }
    const tries = wrong + (a.give_up ? 0 : 1);
    if (a.give_up || tries >= EMN_WRONG) {
      const why = a.give_up ? "Skipped." : "Out of guesses.";
      return { text: why + " It was " + revealText + "\n\n" + shareLine(title, n, "🟥", 0, EMN_MAX), data: { correct: false, points: 0, max_points: EMN_MAX, reveal, share: shareLine(title, n, "🟥", 0, EMN_MAX) } };
    }
    // Same as the site: a wrong guess opens the next hint for free, but it still costs the point.
    const nowHints = Math.min(hl.length, hints + 1), opened = nowHints > hints ? hl[nowHints - 1] : null;
    const left = EMN_WRONG - tries;
    return {
      text: "Not quite. " + (opened ? "Here's a hint: " + opened[0] + ": " + opened[1] + ". " : "No hints left. ") + left + " guess" + (left === 1 ? "" : "es") + " left, now worth " + Math.max(1, EMN_MAX - nowHints) + ".\n(For the next check_answer: hints_used " + nowHints + ", wrong_guesses " + tries + ".)",
      data: { correct: false, wrong_guesses: tries, guesses_left: left, hints_used: nowHints, new_hint: opened ? { key: opened[0], value: opened[1] } : null, worth_now: Math.max(1, EMN_MAX - nowHints) },
    };
  }
  if (!a.answer) throw new Oops("Send the player's pick as answer (A, B, ... or the option text).");
  if (game === "fandom-trivia") {
    const { show, v } = await findShow(a.category), q = await fandomItem(show, v, n);
    let i = letterIndex(a.answer, q.opts.length);
    if (i === -2) { const k = norm(a.answer); i = q.opts.findIndex((o) => norm(o) === k); if (i < 0) i = q.opts.findIndex((o) => norm(o).includes(k) && k.length >= 3); }
    if (i < 0) throw new Oops("Answer with a letter from A to " + String.fromCharCode(64 + q.opts.length) + ", or the option text.");
    const ok = q.opts[i] === q.answer, letter = String.fromCharCode(65 + q.opts.indexOf(q.answer));
    const title = "Fandom Trivia 📺 " + show.title;
    return {
      text: (ok ? "Correct! +1." : "Pickled! Not this time.") + " The answer is " + letter + ") " + q.answer + ".\n\n" + shareLine(title, n, ok ? "🟩" : "🟥", ok ? 1 : 0, 1) + "\nMore at " + SITE + "/fandom-trivia/#" + show.id,
      data: { correct: ok, points: ok ? 1 : 0, max_points: 1, answer: q.answer, answer_letter: letter, share: shareLine(title, n, ok ? "🟩" : "🟥", ok ? 1 : 0, 1) },
    };
  }
  const pool = await rofPool(), pair = pick(pool, "real-or-fake", n), realTop = rngFor("real-or-fake-ab", n)() < 0.5;
  const hl = realTop ? [pair.real.headline, pair.fake.headline] : [pair.fake.headline, pair.real.headline];
  let i = letterIndex(a.answer, 2);
  if (i === -2) { const k = norm(a.answer); i = hl.findIndex((h) => norm(h) === k || (k.length >= 8 && norm(h).includes(k))); }
  if (i < 0) throw new Oops("Answer with A or B.");
  const realIdx = realTop ? 0 : 1, ok = i === realIdx, R = pair.real;
  return {
    text: (ok ? "Sharp eye! +1." : "Got you. That one's made up.") + " Real: " + "AB"[realIdx] + ") " + R.headline + "\n" + R.gist + "\nSource: " + R.outlet + ", " + R.date + " · " + R.url + "\n\n" + shareLine("Real or Fake 🗞", n, ok ? "🟩" : "🟥", ok ? 1 : 0, 1),
    data: { correct: ok, points: ok ? 1 : 0, max_points: 1, real: { letter: "AB"[realIdx], headline: R.headline, gist: R.gist, outlet: R.outlet, date: R.date, url: R.url }, fake: pair.fake.headline, share: shareLine("Real or Fake 🗞", n, ok ? "🟩" : "🟥", ok ? 1 : 0, 1) },
  };
}

let restGet = async (path) => {
  const url = (globalThis.Deno ? Deno.env.get("SUPABASE_URL") : "") + "/rest/v1/" + path;
  const key = globalThis.Deno ? (Deno.env.get("SUPABASE_ANON_KEY") || "") : "";
  const r = await fetch(url, { headers: { apikey: key, Authorization: "Bearer " + key } });
  if (!r.ok) throw new Error("leaderboard " + r.status);
  return r.json();
};
async function leaderboard(a) {
  const day = a.day && /^\d{4}-\d{2}-\d{2}$/.test(a.day) ? a.day : gameDay(dropNow());
  if (!a.game) {
    const rows = await restGet("rpc/hot_pickle?d=" + day + "&lim=10");
    const lines = rows.map((r) => r.rank + ". " + r.nickname + " · " + r.points + " pts across " + r.games + " game" + (r.games === 1 ? "" : "s"));
    return { text: "🔥 Hot Pickle · " + day + "\n" + (lines.length ? lines.join("\n") : "Wide open today. Nobody has posted yet, so the crown is up for grabs.") + "\n\nPost your own score on " + SITE + " (scores played in chat stay in chat).", data: { day, board: "hot-pickle", rows } };
  }
  const g = String(a.game).toLowerCase().replace(/[^a-z0-9-]/g, "");
  const rows = await restGet("scores?select=nickname,score,detail&game=eq." + g + "&day=eq." + day + "&order=score.desc,created_at.asc&limit=10");
  const lines = rows.map((r, i) => (i + 1) + ". " + r.nickname + " · " + r.score);
  return { text: "🏆 " + g + " · " + day + "\n" + (lines.length ? lines.join("\n") : "No scores posted yet today. First pickle on the board wins bragging rights.") + "\n\nPost your own score on " + SITE + ".", data: { day, board: g, rows } };
}

const RUN = { list_games: listGames, get_drop: getDrop, get_hint: getHint, check_answer: checkAnswer, leaderboard };

/* ---------- MCP over streamable HTTP (stateless, JSON responses) ---------- */
const INSTRUCTIONS = "Pickle Arcade: tiny daily games. " + TAGLINE + " Call list_games, then get_drop. Show the puzzle and let the player answer before calling check_answer. Never reveal or guess the answer for them. Keep it playful: pickle puns welcome. " + FAN_NOTE;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS", "Access-Control-Allow-Headers": "*", "Access-Control-Expose-Headers": "Mcp-Session-Id" };
function json(body, status) { return new Response(body === null ? null : JSON.stringify(body), { status: status || 200, headers: { ...CORS, "Content-Type": "application/json" } }); }
const SUPPORTED = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

async function rpc(msg) {
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return { jsonrpc: "2.0", id: msg && msg.id !== undefined ? msg.id : null, error: { code: -32600, message: "Invalid request" } };
  const isNote = msg.id === undefined || msg.id === null;
  const ok = (result) => (isNote ? null : { jsonrpc: "2.0", id: msg.id, result });
  const err = (code, message) => (isNote ? null : { jsonrpc: "2.0", id: msg.id, error: { code, message } });
  const p = msg.params || {};
  switch (msg.method) {
    case "initialize":
      return ok({
        protocolVersion: SUPPORTED.includes(p.protocolVersion) ? p.protocolVersion : SUPPORTED[1],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "pickle-arcade", title: "Pickle Arcade", version: VERSION, websiteUrl: SITE },
        instructions: INSTRUCTIONS,
      });
    case "ping": return ok({});
    case "tools/list": return ok({ tools: TOOLS });
    case "resources/list": return ok({ resources: [] });
    case "prompts/list": return ok({ prompts: [] });
    case "tools/call": {
      const fn = RUN[p.name];
      if (!fn) return err(-32602, "Unknown tool: " + p.name);
      try {
        const out = await fn(p.arguments || {});
        return ok({ content: [{ type: "text", text: out.text }], structuredContent: out.data, isError: false });
      } catch (e) {
        const msgText = e instanceof Oops ? e.message : "The pickle jar is stuck: " + (e && e.message ? e.message : String(e)) + ". Try again in a moment.";
        return ok({ content: [{ type: "text", text: msgText }], isError: true });
      }
    }
    default:
      if (msg.method.startsWith("notifications/")) return null;
      return err(-32601, "Method not found: " + msg.method);
  }
}

export async function handle(req) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method === "GET") {
    if ((req.headers.get("accept") || "").includes("text/event-stream")) return new Response(null, { status: 405, headers: { ...CORS, Allow: "POST" } });
    return new Response("🥒 Pickle Arcade MCP server. " + TAGLINE + "\nAdd this URL as a custom connector in Claude or ChatGPT, then ask: \"Give me today's Pickle drop.\"\nPlay on the web: " + SITE + "\n" + FAN_NOTE + "\n", { headers: { ...CORS, "Content-Type": "text/plain; charset=utf-8" } });
  }
  if (req.method === "DELETE") return new Response(null, { status: 405, headers: { ...CORS, Allow: "POST" } });
  if (req.method !== "POST") return new Response(null, { status: 405, headers: { ...CORS, Allow: "POST" } });
  let body;
  try { body = await req.json(); } catch (_e) { return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400); }
  if (Array.isArray(body)) {
    if (!body.length) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } }, 400);
    const out = (await Promise.all(body.slice(0, 20).map(rpc))).filter(Boolean);
    return out.length ? json(out) : new Response(null, { status: 202, headers: CORS });
  }
  const out = await rpc(body);
  return out ? json(out) : new Response(null, { status: 202, headers: CORS });
}

// test hooks (unused in production)
export const _test = { setNow: (f) => { NOW = f; }, setFetchText: (f) => { fetchText = f; }, setRestGet: (f) => { restGet = f; }, dropNow, pick, rngFor };

if (globalThis.Deno && typeof Deno.serve === "function") Deno.serve(handle);
