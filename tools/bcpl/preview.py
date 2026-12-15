#!/usr/bin/env python3
"""A single-file private preview of bcpl/index.html for a claude.ai page: shared CSS and Pickle Points inlined (points run on
in-browser stand-in data off pickle-arcade.com), and 6 stand-in points so the Premier entry can be tried. Usage: preview.py REPO OUT"""
import sys, re
R, OUT = sys.argv[1].rstrip("/") + "/", sys.argv[2]
s = open(R + "bcpl/index.html", encoding="utf-8").read()
acts = open(R + "acts.css", encoding="utf-8").read(); ux = re.sub(r"@font-face\{[^}]*\}", "", open(R + "ux.css", encoding="utf-8").read())
s = s.replace('<link rel="stylesheet" href="../acts.css">', "<style>" + acts + "</style>")
s = s.replace('<link rel="stylesheet" href="../ux.css?v=ux5">', "<style>" + ux + "</style>")
pts = open(R + "points.js", encoding="utf-8").read().replace('var me = document.currentScript, BASE = me ? new URL(".", me.src).href : SITE;', "var me = null, BASE = SITE;")
assert "var me = null, BASE = SITE;" in pts
seed = ("<script>try{if(!localStorage.getItem('pk-pts:mock-plays'))localStorage.setItem('pk-pts:mock-plays',JSON.stringify({'2026-12-01':['a|1','b|2','c|3']}));}catch(e){}</script>")
s = s.replace('<script src="../points.js" defer></script>', seed + "<script>" + pts.replace("</script>", "<\\/script>") + "</script>")
s = re.sub(r'<script src="\.\./[^"]*"[^>]*></script>\n?', "", s)
s = re.sub(r"<script data-goatcounter[\s\S]*?</script>\n?", "", s)
s = s.replace("<title>Book Cricket Premier League · Pickle Arcade</title>", "<title>Book Cricket Premier League · Pickle Arcade</title>\n"
  '<meta name="claude:search" content="A private preview of Book Cricket Premier League, a book cricket game for Pickle Arcade. You captain one of 10 funny city teams, flip a school notebook to chase targets, climb a points table and play the playoffs for a trophy, or play a friend. Dark purple arcade look with lime pixel headings and gold frames.">', 1)
s = s.replace('<p>Your season saves in this browser, so you can stop between matches and carry on later.</p>',
  '<p><b>Private preview.</b> Not on pickle-arcade.com yet. Pickle Points here are pretend (you start with 6), the arcade menu and Brag switch on when it ships, and online rooms work only on the real site. Pass and play works here.</p>')
s = s.replace('href="../"', 'href="https://pickle-arcade.com/"').replace('href="../shop/"', 'href="https://pickle-arcade.com/shop/"')
left = re.sub(r"https?://\S+", "", s)
assert '"../' not in left and "'../" not in left, re.findall(r".{40}\.\./.{20}", left)[:3]
open(OUT, "w", encoding="utf-8").write(s); print("preview", len(s))
