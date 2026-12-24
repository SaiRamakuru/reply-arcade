// Checks the read-aloud player with a pretend speaker: one line at a time, mute, first tap, and lines said in parts.
const { JSDOM } = require("jsdom"), fs = require("fs"), path = require("path"), R = path.join(__dirname, "../../"), read = f => fs.readFileSync(R + f, "utf8");
const tick = ms => new Promise(r => setTimeout(r, ms || 5)); let bad = 0; const ok = (n, c) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", n); };
function page(slug, state, early) {
  const w = new JSDOM(read(`games/${slug}/index.html`).replace(/<script[^>]*><\/script>/g, ""), { runScripts: "outside-only", url: `https://baby.test/games/${slug}/index.html#s3r1` }).window, on = new Set(), log = [];
  let ctx; w.AudioContext = class { constructor() { ctx = this; this.state = state; this.currentTime = 0; this.destination = {}; } resume() { if (this.allowed) this.state = "running"; return this.allowed ? Promise.resolve() : new Promise(() => {}); }
    decodeAudioData(b, y) { setTimeout(() => y({ duration: b.byteLength / 4000, bytes: b.byteLength }), 1); }
    createBufferSource() { const s = { connect() {}, start(t) { s.at = t; on.add(s); log.push(s); }, stop() { on.delete(s); } }; return s; }
    createGain() { return { connect() {}, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }; } createOscillator() { return { connect() {}, start() {}, stop() {}, frequency: {} }; } };
  w.matchMedia = () => ({ matches: false }); w.scrollTo = () => {}; const run = f => w.eval(read(f));
  ["app/family.js", "app/path.js", "app/journey.js", "app/gate.js", "app/kit.js", "app/play.js", `games/${slug}/game.js`].forEach(run); const voices = () => ["app/voice.js", `games/${slug}/voice.js`].forEach(run); if (!early) voices();
  return { w, B: w.BP, on, log, voices, get ctx() { return ctx; } };
}
(async () => {
  let p = page("pickle-bus", "running"); await tick(20);
  ok("the first question plays by itself when sound is allowed", p.on.size > 0);
  for (let i = 0; i < 12; i++) p.B.say(`It's ${i % 10}. Tap ${i % 10}!`); await tick(30);
  ok("12 quick taps leave only the last line playing", p.on.size === 2 && p.log.length <= 4);
  const a = [...p.on]; ok("its two sentences follow each other", a[1].at >= a[0].at + a[0].buffer.duration);
  p.w.document.getElementById("voice").click(); ok("the speaker button stops the voice at once", p.on.size === 0);
  p.B.say("It's 4."); await tick(20); ok("and it stays quiet while off", p.on.size === 0);
  p.w.document.getElementById("voice").click(); await tick(20); ok("turning it on says so", p.on.size === 1);
  p.w.dispatchEvent(new p.w.Event("pagehide")); ok("leaving the page stops it", p.on.size === 0);
  p = page("pickle-bus", "suspended"); await tick(20); ok("before the first tap nothing plays", p.on.size === 0);
  p.ctx.allowed = true; p.w.document.dispatchEvent(new p.w.Event("pointerup", { bubbles: true })); await tick(120); ok("the first tap brings the waiting question", p.on.size > 0);
  p = page("pickle-bus", "running", true); await tick(20); const q = p.on.size; p.voices(); await tick(20); ok("a question asked before the recordings load plays when they land", q === 0 && p.on.size > 0);
  p = page("crack-the-jar", "running"); ok("a number line plays in two parts", p.B.pieces("That clue ruled out 57 codes.").map(x => x.k).join("|") === "that clue ruled out|57 codes");
  ok("no game talks through the phone's own voice", !fs.readdirSync(R + "games").filter(g => !/html$/.test(g)).some(g => /speechSynthesis/.test(read(`games/${g}/game.js`))) && !/speechSynthesis/.test(read("app/kit.js") + read("app/play.js")));
  process.exit(bad ? 1 : 0);
})();
