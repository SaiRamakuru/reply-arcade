#!/usr/bin/env python3
"""Builds bcpl/index.html in the repo from src/ (style.css, body.html, game.js) and the Pickle Book Cricket page's shared head.
Usage: build.py REPO SRC"""
import sys, re, json, html
REPO, SRC = sys.argv[1], sys.argv[2]
bc = open(REPO + "/book-cricket/index.html", encoding="utf-8").read().split("\n")
head = "\n".join(bc[:150])                       # up to and including the acts.css link
TITLE = "Book Cricket Premier League · Pickle Arcade"
DESC = ("Book cricket, league style: captain one of 10 funny city teams, flip the notebook to chase targets, top the table "
        "and win the playoffs for the trophy. Play a friend with a room link. Free on Pickle Arcade.")
URL = "https://pickle-arcade.com/bcpl/"
IMG = "https://pickle-arcade.com/og/bcpl.png"
head = re.sub(r"<title>.*?</title>", "<title>" + TITLE + "</title>", head)
og = ('<!-- pickle-og --><meta property="og:type" content="website"><meta property="og:site_name" content="Pickle Arcade">'
      '<meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{u}">'
      '<meta property="og:image" content="{i}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
      '<meta property="og:image:alt" content="Book Cricket Premier League on Pickle Arcade: 10 teams, one notebook, one trophy.">'
      '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{t}"><meta name="twitter:description" content="{d}">'
      '<meta name="twitter:image" content="{i}"><link rel="canonical" href="{u}"><!-- /pickle-og -->').format(t=html.escape(TITLE), d=html.escape(DESC), u=URL, i=IMG)
head = re.sub(r"<!-- pickle-og -->.*?<!-- /pickle-og -->", lambda m: og, head, flags=re.S)
ld = {"@context": "https://schema.org", "@type": "VideoGame", "name": "Book Cricket Premier League", "url": URL, "description": DESC, "image": IMG,
      "genre": ["Sports", "Retro"], "gamePlatform": "Web browser", "applicationCategory": "Game", "operatingSystem": "Any", "inLanguage": "en",
      "isAccessibleForFree": True, "numberOfPlayers": {"@type": "QuantitativeValue", "minValue": 1, "maxValue": 2},
      "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
      "publisher": {"@type": "Organization", "name": "Pickle Arcade", "url": "https://pickle-arcade.com/"}}
head = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", head, flags=re.S)
assert TITLE in head and "og/bcpl.png" in head and '"Book Cricket Premier League"' in head
nav = "\n".join(bc[198:204])                     # <div class="wrap">, the shared nav, back row
assert nav.startswith('<div class="wrap">') and "backrow" in nav
FAQ = [("Does it cost Pickle Points?", "A Premier season costs 2 Pickle Points, taken on your first flip. You can play a Friendly season for free any time, with no prize. Up to 2 Premier seasons a day."),
       ("What do I win?", "Make the top 4 and you get your 2 points back. Lift the trophy and you get 5 more, so a title leaves you 5 points up. Spend them in the Pickle Shop."),
       ("Is it all luck?", "Yes, just like on the back bench. Every page, yours and the computer's, comes from the same random notebook. Nothing is fixed."),
       ("Who are the other teams?", "Nine computer teams. Their matches are flipped by the same notebook and shown on the points table. They aren't real people."),
       ("Can I play a friend?", "Yes. Tap Play a friend, then Invite a friend, and send the link. You both flip on your own phones and the server flips every page, so nobody can cheat. If someone doesn't flip within 30 seconds, the computer flips for them. You can also pass one phone back and forth. Friend matches are free and don't use points."),
       ("Do I need to sign up?", "No. Your season saves in this browser. Your Pickle Points work without a sign-up too, and a free email login keeps them on any phone."),
       ("Is this a real league?", "No. It's an unofficial fan game. The teams are made-up jokes about Indian cities and their food, not real teams.")]
howto = ('<details class="pa-about" id="how-to-play"><style>.pa-about{max-width:640px;margin:28px auto 8px;padding:0 16px;color:var(--muted,#b8a9cc);font-size:13.5px;line-height:1.55}'
         '.pa-about summary{cursor:pointer;list-style:none;text-align:center;opacity:.85}.pa-about summary::-webkit-details-marker{display:none}.pa-about h2{font-size:14px;margin:16px 0 6px;color:inherit}'
         '.pa-about h3{font-size:13.5px;margin:12px 0 2px;color:inherit}.pa-about p{margin:0 0 6px}</style><summary>How to play &amp; FAQ</summary>'
         '<h2>How to play Book Cricket Premier League</h2>'
         '<p>You captain one of 10 teams. In each match the other team bats first, then you chase. Tap Flip to open the notebook at a random page and look at the last digit of the left page: 2, 4 and 6 are runs, 0 is out, and 8 is a no-ball worth 1 run, with a free hit next (a 0 on a free hit is just a dot ball). Each side gets 2 overs and 3 wickets. A tie goes to a super over.</p>'
         '<p>Play 5 league matches. The top 4 on the points table go to the playoffs: Qualifier 1, the Eliminator, Qualifier 2 and the Final. Win the Final to lift the trophy.</p>'
         '<h2>FAQ</h2>' + "".join("<h3>%s</h3><p>%s</p>" % (html.escape(q), html.escape(a)) for q, a in FAQ) + "</details>")
foot = ('  <footer class="foot">\n    <p>Your season saves in this browser, so you can stop between matches and carry on later.</p>\n'
        '    <p>Just for fun. An unofficial fan game inspired by the book cricket we played in class. The teams are made-up jokes about cities and their food. Not connected to any cricket league, board, team or notebook company.</p>\n  </footer>')
tail = '''<script src="../points.js" defer></script>
<script src="../tv-button.js" defer></script>
<script src="../nav.js" defer></script>
<script src="../push.js" defer></script>
<script data-goatcounter="https://picklearcade.goatcounter.com/count"
        async src="//gc.zgo.at/count.js"></script>
<script src="../brag.js" data-game="bcpl" defer></script>
<script src="../ux.js?v=ux5" defer></script>
</body>
</html>
'''
out = (head + "\n<style>\n" + open(SRC + "/style.css", encoding="utf-8").read() + "</style>\n" + '<link rel="stylesheet" href="../ux.css?v=ux5">\n</head>\n<body>\n'
       + nav + "\n" + open(SRC + "/body.html", encoding="utf-8").read() + howto + "\n" + foot + "\n</div>\n<script>\n"
       + open(SRC + "/game.js", encoding="utf-8").read() + "</script>\n" + tail)
open(REPO + "/bcpl/index.html", "w", encoding="utf-8").write(out)
print("built", len(out))
