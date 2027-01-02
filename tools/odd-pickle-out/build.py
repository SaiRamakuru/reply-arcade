#!/usr/bin/env python3
"""Builds odd-pickle-out/index.html from tools/odd-pickle-out (bank.js, game.js, game.css) on the Pickle Dilemma page shell.
Usage: build.py REPO"""
import sys, re, os, json
R = sys.argv[1].rstrip("/") + "/"; H = os.path.dirname(os.path.abspath(__file__)) + "/"
s = open(R + "pickle-dilemma/index.html", encoding="utf-8").read()
DESC = ("Name the answer nobody else does. Five desi movie and cricket prompts a drop, 25 seconds each: the rarer your answer, "
        "the more oddness you score. Hunt the hidden Golden Gherkin. New drops twice a day on Pickle Arcade.")
head, rest = s.split('<main id="stage" aria-live="polite"></main>', 1)
head = head.replace("<title>Pickle Dilemma · Pickle Arcade</title>", "<title>Odd Pickle Out · Pickle Arcade</title>")
head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + DESC + '">', head)
ld = {"@context": "https://schema.org", "@type": "VideoGame", "name": "Odd Pickle Out", "url": "https://pickle-arcade.com/odd-pickle-out/", "description": DESC,
      "image": "https://pickle-arcade.com/og/odd-pickle-out.png", "genre": ["Trivia", "Party"], "gamePlatform": "Web browser", "applicationCategory": "Game", "operatingSystem": "Any",
      "inLanguage": "en", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "publisher": {"@type": "Organization", "name": "Pickle Arcade", "url": "https://pickle-arcade.com/"}}
head = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", head, flags=re.S)
head = re.sub(r"<!-- pickle-og -->.*?<!-- /pickle-og -->", lambda m: m.group(0).replace("Pickle Dilemma", "Odd Pickle Out").replace("pickle-dilemma", "odd-pickle-out")
              .replace("One question. Two buttons.", "Name the answer nobody else does."), head, flags=re.S)
head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + DESC, head)
head = re.sub(r'(<meta name="twitter:description" content=")[^"]*', lambda m: m.group(1) + DESC, head)
head = re.sub(r"<style>\n/\* Pickle Dilemma \*/.*?</style>", lambda m: "<style>\n" + open(H + "game.css", encoding="utf-8").read() + "</style>", head, flags=re.S)
head = head.replace('<h1 class="logo">PICKLE <span class="mark">DILEMMA</span></h1>', '<h1 class="logo">ODD PICKLE <span class="mark">OUT</span></h1>')
head = head.replace('<span class="chip" title="Dilemmas you\'ve voted on">⚖️ <b id="votes">0</b> votes</span>', '<span class="chip" title="Golden Gherkins you\'ve found">🌟 <b id="golds">0</b> golden</span>')
head = re.sub(r'<p class="howto">.*?</p>', '<p class="howto">Five prompts. Name a real answer the crowd won\'t. The rarer it is, the more oddness you score.</p>', head)
assert "Dilemma" not in head and "dilemma" not in head, re.findall(r".{60}[Dd]ilemma.{30}", head)[:4]
about = ('<details class="pa-about" id="how-to-play"><style>.pa-about{max-width:640px;margin:28px auto 8px;padding:0 16px;color:var(--muted,#b8a9cc);font-size:13.5px;line-height:1.55}'
  ".pa-about summary{cursor:pointer;list-style:none;text-align:center;opacity:.85}.pa-about summary::-webkit-details-marker{display:none}.pa-about h2{font-size:14px;margin:16px 0 6px;color:inherit}"
  ".pa-about h3{font-size:13.5px;margin:12px 0 2px;color:inherit}.pa-about p{margin:0 0 6px}</style><summary>How to play &amp; FAQ</summary>"
  "<h2>How to play Odd Pickle Out</h2><p>Each drop has five prompts about desi movies and cricket, like \"Name a Prabhas movie\". You get 25 seconds for each. "
  "Type any right answer. The crowd's most common answer scores 10 oddness, and the rarer yours is next to it, the closer you get to 100.</p>"
  "<h2>FAQ</h2><h3>What's the Golden Gherkin?</h3><p>Each prompt hides one deep-cut answer. Name it and it goes on your Golden Gherkin shelf.</p>"
  "<h3>What does Early split mean?</h3><p>Until 30 players answer a prompt, the shares blend in our own starting guess of how popular each answer is. It fades out as real answers come in. "
  "We never add fake players.</p><h3>Why was my answer not accepted?</h3><p>It isn't on our list for that prompt, or it's spelt too differently. Tap a suggestion to be safe.</p>"
  "<h3>Is it free?</h3><p>Yes. Every game on Pickle Arcade is free to play in your browser, with no app and no sign-up.</p>"
  "<h3>Do I earn anything?</h3><p>Finish a current drop to earn 2 Pickle Points, up to 20 a day. Spend them in the Pickle Shop.</p></details>")
foot = ('  <footer class="foot">\n    <p>New drops land at 11:30 AM and 8:30 PM US Eastern. Today\'s drops earn Pickle Points. Earlier drops wait below for practice.</p>\n'
  "    <p>Your answers are anonymous. We only ever show how many people gave each one.</p>\n"
  "    <p>Unofficial fan game, just for fun. Films, teams, players and events named here belong to their owners, and none of them is connected to Pickle Arcade.</p>\n  </footer>\n</div>\n")
js = open(H + "bank.js", encoding="utf-8").read() + "\n" + open(H + "bank2.js", encoding="utf-8").read() + "\n" + open(H + "game.js", encoding="utf-8").read()
tail = ('<script src="../drops.js?v=ux5"></script>\n<script>\n' + js + "</script>\n\n"
  '<script src="../points.js" defer></script>\n<script src="../tv-button.js" defer></script>\n<script src="../nav.js" defer></script>\n<script src="../push.js" defer></script>\n'
  '<script data-goatcounter="https://picklearcade.goatcounter.com/count"\n        async src="//gc.zgo.at/count.js"></script>\n'
  '<script src="../leaderboard.js?v=house4" data-game="odd-pickle-out" defer></script>\n<script src="../brag.js" data-game="odd-pickle-out" defer></script>\n'
  '<script src="../ux.js?v=ux5" defer></script>\n</body>\n</html>\n')
out = head + '<main id="stage" aria-live="polite"></main>\n  ' + about + "\n" + foot + "\n" + tail
os.makedirs(R + "odd-pickle-out", exist_ok=True)
open(R + "odd-pickle-out/index.html", "w", encoding="utf-8").write(out); print("built", len(out))
