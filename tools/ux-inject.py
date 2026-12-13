#!/usr/bin/env python3
"""Add the shared UX layer (ux.css + ux.js) to every page, and bump drops.js so phones fetch the new one.
Run from the repo root: python3 tools/ux-inject.py   (safe to run again: it updates the version in place)."""
import pathlib, re
V = "ux5"
root = pathlib.Path(".")
pages = [root / "index.html"] + sorted(root.glob("*/index.html"))
for p in pages:
    s = p.read_text()
    rel = "" if p.parent == root else "../"
    css = f'<link rel="stylesheet" href="{rel}ux.css?v={V}">'
    js = f'<script src="{rel}ux.js?v={V}" defer></script>'
    s2 = re.sub(r'<link rel="stylesheet" href="(\.\./)?ux\.css\?v=[^"]*">', css, s)
    s2 = re.sub(r'<script src="(\.\./)?ux\.js\?v=[^"]*" defer></script>', js, s2)
    if css not in s2:
        s2 = s2.replace("</head>", css + "\n</head>", 1) if "</head>" in s2 else re.sub(r"(<body[ >])", css + r"\n\1", s2, count=1)
    if js not in s2: s2 = s2.replace("</body>", js + "\n</body>", 1)
    s2 = re.sub(r'(src="(?:\.\./)?drops\.js)(\?v=[^"]*)?"', rf'\1?v={V}"', s2)
    if s2 != s: p.write_text(s2); print("updated", p)
