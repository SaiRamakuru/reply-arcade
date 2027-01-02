#!/usr/bin/env python3
"""Single-file private preview of pickle-housie/index.html for a claude.ai page. Rooms run on an in-browser stand-in server
(mock-server.js) instead of the database, with a button to fill a room with test players. Usage: preview.py REPO OUT"""
import sys, re, os
R, OUT = sys.argv[1].rstrip("/") + "/", sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(R + "pickle-housie/index.html", encoding="utf-8").read()
acts = open(R + "acts.css", encoding="utf-8").read(); ux = re.sub(r"@font-face\{[^}]*\}", "", open(R + "ux.css", encoding="utf-8").read())
s = s.replace('<link rel="stylesheet" href="../acts.css">', "<style>" + acts + "</style>")
s = s.replace('<link rel="stylesheet" href="../ux.css?v=ux5">', "<style>" + ux + "</style>")
drops = open(R + "drops.js", encoding="utf-8").read()
mock = open(os.path.join(HERE, "mock-server.js"), encoding="utf-8").read()
glue = r"""
window.HOUSIE_API = makeHousieMock({ store: window.localStorage });
/* In the preview, rooms live in this page only. A room link switches views by hash, since there's one page. */
(function () {
  var q = location.hash.match(/room=([A-Za-z0-9]{4})/);
  window.HOUSIE_PREVIEW = true;
})();
"""
s = s.replace('<script src="../drops.js?v=fin1"></script>', "<script>" + drops + "</script><script>" + mock + glue + "</script>")
s = re.sub(r'<script src="\.\./[^"]*"[^>]*></script>\n?', "", s)
s = re.sub(r"<script data-goatcounter[\s\S]*?</script>\n?", "", s)
s = s.replace("<title>Pickle Housie · Pickle Arcade</title>", "<title>Pickle Housie rooms (preview) · Pickle Arcade</title>\n"
  '<meta name="claude:search" content="A private preview of Pickle Housie rooms for Pickle Arcade: up to 50 players join one live Housie game by link or 4-letter code, each with their own ticket, calls in sync, first good claim wins each prize. The Pickle TV pickles play as house pickles. Dark purple arcade look with lime pixel headings and gold frames.">', 1)
s = s.replace('href="../shop/"', 'href="https://pickle-arcade.com/shop/"').replace('href="../"', 'href="https://pickle-arcade.com/"').replace('href="../pickle-tv/live/"', 'href="https://pickle-arcade.com/pickle-tv/live/"')
left = re.sub(r"https?://\S+", "", s).replace('(src="../drops.js")', "")
assert '"../' not in left and "'../" not in left, re.findall(r".{40}\.\./.{20}", left)[:3]
open(OUT, "w", encoding="utf-8").write(s); print("preview", len(s))
