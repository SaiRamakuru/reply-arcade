// Runs the offline worker against a pretend site that changes version, gets slow or drops off, and checks what a child would see.
//   node tools/test/worker.js [folder of an older version]     with a folder, also goes from that version to this one
const fs = require("fs"), path = require("path"), crypto = require("crypto"), ROOT = path.join(__dirname, "../.."), HOST = "https://baby.test/", FAST = 20, T0 = Date.now();
const now = () => T0 + (Date.now() - T0) * FAST, wait = ms => new Promise(r => setTimeout(r, ms / FAST)), V = fs.readFileSync(ROOT + "/version.txt", "utf8").trim();
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", n, x === undefined ? "" : "(" + x + ")"); };
/* a version of the site: this folder, with another version's name written in it */
const site = (dir, from, to, twist) => f => { const p = path.join(dir, f); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) return null; let b = fs.readFileSync(p); if (to && /\.(html|js|txt)$/.test(f) && !/voice\.js$/.test(f)) b = Buffer.from(b.toString().split(from).join(to)); return twist ? twist(f, b) : b; };
function world() {
  const W = { site: null, name: "", lag: 20, up: true, asked: [], store: new Map(), active: null, code: "", clients: [], went: 0 };
  W.net = async r => {
    const u = new URL(typeof r === "string" ? r : r.url), f = decodeURIComponent(u.pathname.slice(1)) || "index.html"; W.asked.push(f); const lag = typeof W.lag === "function" ? W.lag(f) : W.lag;
    if (!W.up) throw new TypeError("offline"); await wait(lag); if (!W.up) throw new TypeError("offline");
    const b = W.site(f); return b ? new Response(b, { headers: { "x-ver": W.name, "Content-Type": /html$/.test(f) ? "text/html" : "text/plain" } }) : new Response("none", { status: 404 });
  };
  const key = r => new URL(typeof r === "string" ? r : r.url, HOST).href;
  const box = n => { if (!W.store.has(n)) W.store.set(n, new Map()); const m = W.store.get(n); const c = { match: async r => m.has(key(r)) ? m.get(key(r)).clone() : undefined, put: async (r, x) => { m.set(key(r), x.clone()); }, add: async r => { const x = await W.net(r); if (!x.ok) throw new TypeError("bad"); m.set(key(r), x); }, addAll: async l => { await Promise.all(l.map(c.add)); }, keys: async () => [...m.keys()].map(url => ({ url })), delete: async r => m.delete(key(r)) }; return c; };
  const caches = { open: async n => box(n), keys: async () => [...W.store.keys()], delete: async n => W.store.delete(n), has: async n => W.store.has(n), match: async (r, o) => { for (const n of o && o.cacheName ? [o.cacheName] : W.store.keys()) if (W.store.has(n) && W.store.get(n).has(key(r))) return W.store.get(n).get(key(r)).clone(); } };
  class Req { constructor(u) { this.url = new URL(typeof u === "string" ? u : u.url, HOST).href; } }
  class D extends Date { static now() { return now(); } }
  W.start = src => { const h = {}, self = { addEventListener: (t, f) => h[t] = f, skipWaiting: async () => {}, clients: { claim: async () => {}, matchAll: async () => W.clients } }; new Function("self", "caches", "Request", "fetch", "location", "setTimeout", "Date", "crypto", src)(self, caches, Req, W.net, { origin: HOST.slice(0, -1), href: HOST + "sw.js" }, (f, ms) => setTimeout(f, ms / FAST), D, crypto.webcrypto); h.src = src; return h; };
  W.fire = (h, t, e) => { let p = null; const later = []; h[t]({ ...e, waitUntil: x => later.push(x), respondWith: x => p = x }); return { p, all: Promise.all(later) }; };
  W.ask = (url, mode) => { const e = W.active && W.fire(W.active, "fetch", { request: { url, method: "GET", mode } }); if (e && e.all) e.all.catch(() => {}); return e && e.p ? e.p : W.net(url); };
  /* the browser looks for a new worker after every page */
  W.update = async () => { let r; try { r = await W.net(HOST + "sw.js"); } catch (e) { return "offline"; } const src = await r.text(); if (W.active && W.active.src === src) return "same"; const h = W.start(src); try { await W.fire(h, "install", {}).all; } catch (e) { return "install failed: " + e.message; } W.active = h; await W.fire(h, "activate", {}).all; return "new"; };
  W.open = async (p = "index.html") => {
    const t = now(), r = await W.ask(HOST + p, "navigate"), html = await r.text(), v = (/\?v=([0-9a-f]{10})"/.exec(html) || [])[1], got = {}, us = [...html.matchAll(/(?:src|href)="([^"]+\?v=[0-9a-f]{10})"/g)].map(m => new URL(m[1], HOST + p).href).filter(u => !/voice\.js/.test(u));
    const ms = now() - t; for (const x of await Promise.all(us.map(u => W.ask(u)))) { if (!x.ok) got.missing = 1; else got[x.headers.get("x-ver")] = 1; } return { v, from: Object.keys(got).join("+"), files: us.length, ms: Math.round(ms) };
  };
  W.to = (s, name) => { W.site = s; W.name = name; }; return W;
}
(async () => {
  const B = site(ROOT), C = site(ROOT, V, "cccccccccc"), Dd = site(ROOT, V, "dddddddddd"), G = "games/pickle-bus/index.html"; let W = world(), r;
  W.to(B, "B"); r = await W.open(); ok("a first visit works with no worker yet", r.v === V && r.from === "B"); ok("the worker saves everything", await W.update() === "new" && W.store.get("baby-pickle-app-" + V).size > 60, W.store.get("baby-pickle-app-" + V).size);
  await W.fire(W.active, "message", { data: "save-voice" }).all; ok("the voice is saved", W.store.get("baby-pickle-talk").size > 25);
  { const X = world(); X.to(B, "B"); await X.open(); await X.update(); await X.fire(X.active, "message", { data: { voice: ["sprout"] } }).all; const l = [...X.store.get("baby-pickle-talk").keys()].join(" "); ok("only the voice of the ages that play here is saved ahead", /pickle-bus/.test(l) && /app\/voice/.test(l) && !/pickle-pizza|circuit-pickle/.test(l), X.store.get("baby-pickle-talk").size);
    const f = "games/pickle-pizza/voice.js", u = HOST + f + "?v=" + /pickle-pizza\/voice\.js": "(\w+)/.exec(X.active.src)[1]; await (await X.ask(u)).text(); await wait(200); X.up = false; const y = await X.ask(u); ok("another game's voice is kept once it was opened", y.ok); }
  W.to(C, "C"); r = await W.open(G); ok("a new version shows the first time it is opened", r.v === "cccccccccc" && r.from === "C" && r.files > 6, r.ms + " ms");
  await W.update(); W.asked = []; await W.fire(W.active, "message", { data: "save-voice" }).all; ok("recordings that did not change are not loaded again", W.asked.filter(f => /voice/.test(f)).length === 0);
  let x = await W.ask(HOST + "app/play.js?v=" + V); ok("a game still open from the last version keeps its own files", x.headers.get("x-ver") === "B");
  W.up = false; r = await W.open(G); ok("no internet: the saved version opens", r.v === "cccccccccc" && r.from === "C"); x = await W.ask(HOST + "app/voice.js?v=" + /app\/voice\.js\?v=(\w+)/.exec(B(G).toString())[1]); ok("no internet: the voice too", x.ok);
  W.up = true; W.to(Dd, "D"); W.lag = 2500; r = await W.open(G); ok("a slow connection: the saved version, whole, after a short wait", r.v === "cccccccccc" && r.from === "C" && r.ms < 4200, r.ms + " ms"); await W.update(); r = await W.open(G); ok("and the new one the next time, once it has loaded", r.v === "dddddddddd" && r.from === "D", r.ms + " ms");
  await W.update(); W.lag = 60000; r = await W.open("games/index.html"); const one = r.ms; r = await W.open(G); ok("a dead slow connection waits long only once", one < 4200 && r.ms < 1200 && r.from === "D", one + " then " + r.ms + " ms");
  /* the site changes while a page loads */
  W = world(); W.to(B, "B"); await W.open(); await W.update(); let n = 0; W.to(f => { if (/\.js$/.test(f) && ++n === 4) W.to(Dd, "D"); return C(f); }, "C"); r = await W.open(G); ok("the site changes halfway: never two versions in one page", (r.v === V && r.from === "B") || (r.v === "dddddddddd" && r.from === "D"), r.v + " " + r.from);
  await W.update(); r = await W.open(G); ok("then the newest", r.v === "dddddddddd" && r.from === "D");
  W.to(f => f === "index.html" ? B(f) : C(f), "C"); r = await W.open(); ok("an old page from the site's own copy is not mixed with new code", !/\+/.test(r.from), r.v + " " + r.from);
  W = world(); W.to(B, "B"); await W.open(); await W.update(); W.to(C, "C"); W.up = false; setTimeout(() => { W.up = true; }, 5); r = await W.open(G); ok("a connection that drops: the saved version, whole", r.v === V && r.from === "B");
  /* from the version that is live now */
  if (process.argv[2]) {
    const old = site(process.argv[2]), ov = /\?v=([0-9a-f]{10})"/.exec(old("index.html").toString())[1]; W = world(); W.to(old, "A"); await W.open(); await W.update(); await W.fire(W.active, "message", { data: "save-voice" }).all;
    W.to(B, "B"); r = await W.open(); const first = /baby-pickle-next/.test(old("sw.js").toString()); ok("today's phones: the first page is whole" + (first ? ", and already new" : ""), first ? r.v === V && r.from === "B" : r.v === ov && r.from === "A", r.from); let went = null; W.clients = [{ url: HOST + "index.html", navigate: async u => { went = await W.open(); }, postMessage() {} }, { url: HOST + G, navigate: async () => { went = "GAME RELOADED"; }, postMessage() {} }];
    const t = now(); await W.update(); ok("the menu ends up new, and an open game is left alone", first ? went !== "GAME RELOADED" : went && went.v === V && went.from === "B", Math.round(now() - t) + " ms later"); r = await W.open(G); ok("and the next page is new", r.v === V && r.from === "B");
    W.asked = []; await W.fire(W.active, "message", { data: "save-voice" }).all; const again = W.asked.filter(f => /voice/.test(f)).length; const T = f => JSON.parse(/TALK = (\{.*?\});/.exec(f("sw.js").toString())[1]), a = T(old), b = T(B), need = Object.keys(b).filter(k => a[k] !== b[k]).length; ok("the saved voice moves over, only new recordings load", again <= need + 2, again + " loaded, " + need + " new"); ok("nothing old is left but the last version", [...W.store.keys()].filter(k => /voice-|next-/.test(k)).length === 0, [...W.store.keys()].join(" "));
    W = world(); W.to(old, "A"); await W.open(); await W.update(); W.to(B, "B"); W.lag = 900; W.clients = [{ url: HOST + "index.html", navigate: async () => { went = "late"; }, postMessage() {} }]; went = null; await W.update(); ok("today's phones on a slow line still end up new", (r = await W.open()).v === V, r.from);
  }
  process.exit(bad ? 1 : 0);
})();
