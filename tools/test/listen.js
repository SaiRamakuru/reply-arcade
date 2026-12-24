// Plays one game right, then badly at random, and checks that every line it says has a recording, at all three levels. MISS=file.json in front saves the lines that have none.
//   node tools/test/listen.js <game> <seconds> <seed> [folder]     with a folder, also saves what was heard, for tools/voice/heard.json
const { open, D } = require("./play-all.js"), fs = require("fs"), path = require("path");
const slugs = process.argv[2].split(","), T = +process.argv[3] * 1000, out = {}, gone = {}, L = JSON.parse(fs.readFileSync(path.join(__dirname, "../voice/lines.json"), "utf8")); let bad = 0;
const NEW = path.join(__dirname, "../games"); if (fs.existsSync(NEW)) for (const g of fs.readdirSync(NEW)) if (fs.existsSync(path.join(NEW, g, "lines.json"))) L[g] = JSON.parse(fs.readFileSync(path.join(NEW, g, "lines.json"), "utf8"));
let sd = (+process.argv[4] || 1) * 7919;
const rnd = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), sd | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
for (const slug of slugs) {
  const seen = new Set(), t0 = Date.now(); let n = 0, last = 0, s = 0;
  const add = t => { n++; if (!seen.has(t)) { seen.add(t); last = Date.now() - t0; } };
  while (Date.now() - t0 < T) {
    s++;
    const set = s <= 60 ? s : 1000 + Math.floor(rnd() * 90000);
    for (let r = 1; r <= 6; r++) {
      const lv = 1 + Math.floor(rnd() * 3); let g = open(slug, `#s${set}r${r}l${lv}`, add);
      if (r > g.R.per) { g.w.close(); break; }
      try { D[slug](g); } catch (e) {}
      g.w.close();
      if (rnd() < 0.5) continue;
      g = open(slug, `#s${set}r${r}l${lv}`, add);
      for (let k = 0; k < 24 && !g.R.over; k++) {
        const els = g.$$("#stage button, #ctl button, #help button, #stage [tabindex], #ctl [tabindex], #stage [data-k], #stage input, #ctl input").filter(e => !e.disabled);
        if (els.length) {
          const e = els[Math.floor(rnd() * els.length)];
          try { if (e.tagName === "INPUT") g.slide(e, +e.min + Math.round(rnd() * (+e.max - +e.min))); else g.click(e); } catch (x) {}
        }
        g.advance(rnd() < 0.3 ? 4000 : 300);
      }
      g.w.close();
    }
  }
  out[slug] = [...seen];
  const B = open(slug).w.BP; B.clips(Object.assign({}, L.common, L[slug]));
  const miss = [...seen].flatMap(t => B.pieces(t)).filter(p => p.miss).map(p => p.miss); bad += miss.length;
  miss.forEach(m => { (gone[slug] = gone[slug] || new Set()).add(m); }); if (miss.length) console.log("  NO VOICE", slug, [...new Set(miss)].slice(0, 12));
  console.log(slug, "sets", s, "distinct", seen.size, "last new line at", Math.round(last / 1000) + "s of", Math.round((Date.now() - t0) / 1000) + "s");
}
if (process.argv[5]) fs.writeFileSync(`${process.argv[5]}/${slugs[0]}-${process.argv[4]}.json`, JSON.stringify(out, null, 1));
if (process.env.MISS) fs.writeFileSync(process.env.MISS, JSON.stringify(Object.fromEntries(Object.entries(gone).map(([k, v]) => [k, [...v]])), null, 1)); // for tools/voice/add.js
process.exit(bad ? 1 : 0);
