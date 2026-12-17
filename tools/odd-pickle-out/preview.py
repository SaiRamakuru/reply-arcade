#!/usr/bin/env python3
"""Single-file private preview of odd-pickle-out/index.html for a claude.ai page. Answer counts and Pickle Points run in this
browser only (the page's own stand-ins when it isn't on pickle-arcade.com): six pretend early players per prompt give the
blend something to show. Never shipped. Usage: preview.py REPO OUT"""
import sys, re
R, OUT = sys.argv[1].rstrip("/") + "/", sys.argv[2]
s = open(R + "odd-pickle-out/index.html", encoding="utf-8").read()
rd = lambda p: open(R + p, encoding="utf-8").read()
s = s.replace('<link rel="stylesheet" href="../acts.css">', "<style>" + rd("acts.css") + "</style>")
s = s.replace('<link rel="stylesheet" href="../ux.css?v=ux5">', "<style>" + re.sub(r"@font-face\{[^}]*\}", "", rd("ux.css")) + "</style>")
s = s.replace('<script src="../drops.js?v=ux5"></script>', "<script>" + rd("drops.js") + "</script>")
ux = rd("ux.js").replace('var slug = parts[parts.length - 1] || "home";', 'var slug = "odd-pickle-out";')
pts = rd("points.js").replace('var me = document.currentScript, BASE = me ? new URL(".", me.src).href : SITE;', "var me = null, BASE = SITE;")
assert "var me = null, BASE = SITE;" in pts
J = lambda t: t.replace("</script>", "<\\/script>")
keep = ("<script>" + J(pts) + "</script>\n<script data-game=\"odd-pickle-out\">" + J(rd("brag.js")) + "</script>\n<script>" + J(ux) + "</script>\n")
s = s.replace("<p>Your answers are anonymous. We only ever show how many people gave each one.</p>",
  "<p><b>Private preview.</b> Not on pickle-arcade.com yet. Answer counts here are pretend: six stand-in players per prompt, in this browser only. On the real site every player's answers are shared and nothing is pretend. Pickle Points here are pretend too.</p>")
s = re.sub(r'<script src="\.\./[^"]*"[^>]*></script>\n?', "", s)
s = re.sub(r"<script data-goatcounter[\s\S]*?</script>\n?", "", s)
s = s.replace("</body>", keep + "</body>")
s = s.replace("<title>Odd Pickle Out · Pickle Arcade</title>", "<title>Odd Pickle Out (preview) · Pickle Arcade</title>\n"
  '<meta name="claude:search" content="A private preview of Odd Pickle Out for Pickle Arcade: a daily rare-answer game. Five desi movie and cricket prompts, 25 seconds each; the fewer players who give your answer, the more oddness you score, with a hidden Golden Gherkin per prompt. Dark purple arcade look with lime pixel headings and gold frames.">', 1)
s = s.replace('href="../shop/"', 'href="https://pickle-arcade.com/shop/"').replace('href="../"', 'href="https://pickle-arcade.com/"')
left = re.sub(r"https?://\S+", "", s)
bad = [m for m in re.findall(r".{30}\.\./.{20}", left) if "src=\"../drops.js\"" not in m]
open(OUT, "w", encoding="utf-8").write(s); print("preview", len(s), "relative refs left:", bad[:5])
