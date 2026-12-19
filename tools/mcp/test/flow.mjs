// Local test: node test/flow.mjs [path-to-reply-arcade-checkout]
// Reads puzzles from the checkout instead of the live site, and checks the drop clock against the site's own drops.js.
import fs from "node:fs"; import vm from "node:vm"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = process.argv[2] || path.resolve(here, "../../..");
const tmp = path.join(os.tmpdir(), "pickle-mcp-" + process.pid + ".mjs");
fs.copyFileSync(path.join(here, "..", "index.ts"), tmp);
const { handle, _test } = await import(tmp);
_test.setFetchText(async (p) => { const c = p.split("?")[0]; return fs.readFileSync(REPO + c + (c.endsWith("/") ? "index.html" : ""), "utf8"); });
_test.setRestGet(async () => []);
const sb = { window: {}, document: { createElement: () => ({}), head: { appendChild() {} } }, Intl, Date, Math, console };
vm.createContext(sb); vm.runInContext(fs.readFileSync(REPO + "/drops.js", "utf8"), sb);
const PK = sb.window.PKDrops; let bad = 0;
const pool = Array.from({ length: 142 }, (_, i) => i);
for (let n = 1; n < 2000; n++) { if (PK.pick(pool, "k", n) !== _test.pick(pool, "k", n)) bad++; if (PK.rngFor("r", n)() !== _test.rngFor("r", n)()) bad++; }
if (PK.dropNow() !== _test.dropNow()) bad++;
let id = 0;
const call = async (name, args) => (await (await handle(new Request("http://x/", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method: "tools/call", params: { name, arguments: args } }) }))).json()).result;
for (const [name, args] of [["list_games", {}], ["get_drop", { game: "emoji-movie-night", category: "telugu" }], ["get_drop", { game: "fandom-trivia" }], ["get_drop", { game: "real-or-fake" }],
  ["check_answer", { game: "real-or-fake", drop: _test.dropNow(), answer: "A" }], ["get_hint", { drop: 10, hint: 3 }], ["leaderboard", {}]]) {
  const r = await call(name, args); if (r.isError) { bad++; console.log("ERR", name, r.content[0].text); }
}
const fut = await call("get_drop", { game: "real-or-fake", drop: _test.dropNow() + 1 }); if (!fut.isError) bad++;
fs.unlinkSync(tmp);
console.log(bad ? "FAIL: " + bad : "OK: drop clock matches the site and every tool answers");
process.exit(bad ? 1 : 0);
