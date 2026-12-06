#!/usr/bin/env python3
"""Higher or Lower rounds. Reads tools/hol-data/*.tsv and writes the CATS block into higher-or-lower/index.html.
Run from the repo root after refreshing numbers:  python3 tools/hol-rounds.py
To refresh a category: open its .tsv, update the numbers from the source named in its header, change the
'# asof:' line, run this script, then node tools/tv-stats.js, and push. Box office films stay in FILMS in the page.
Every number needs a source: leave a row out rather than guess."""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "tools" / "hol-data"
ORDER = ["yt", "india", "leaders", "music", "tt"]
cats = {}
for key in ORDER:
    meta, items = {}, []
    for ln in (DATA / f"{key}.tsv").read_text(encoding="utf-8").splitlines():
        if not ln.strip(): continue
        if ln.startswith("#"):
            m = re.match(r"#\s*(cat|label|unit|fmt|source|asof):\s*(.*)", ln)
            if m and m.group(1) == "cat":
                for part in ln[1:].split("|"):
                    k, v = part.split(":", 1); meta[k.strip()] = v.strip()
            elif m: meta[m.group(1)] = m.group(2).strip()
            continue
        name, val, sub = ln.split("\t")
        items.append({"t": name.strip(), "g": int(val), "s": sub.strip()})
    assert meta.get("cat") == key and items, key
    assert len({i["t"] for i in items}) == len(items), f"duplicate name in {key}"
    cats[key] = {"label": meta["label"], "unit": meta["unit"], "fmt": meta["fmt"], "src": meta["source"], "asof": meta["asof"], "items": items}
page = ROOT / "higher-or-lower" / "index.html"
s = page.read_text(encoding="utf-8")
blob = json.dumps(cats, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
new, n = re.subn(r"const CATS = \{.*?\};\n", lambda m: "const CATS = " + blob + ";\n", s, count=1, flags=re.S)
if n != 1: sys.exit("no CATS block in higher-or-lower/index.html")
page.write_text(new, encoding="utf-8")
print(", ".join(f"{k} {len(v['items'])}" for k, v in cats.items()))
