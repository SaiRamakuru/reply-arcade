#!/usr/bin/env python3
"""Builds the whole Baby Pickle app from one list of games. Run: python3 tools/build.py
Each game is games/<slug>/game.js. This writes every page, the install file, the offline worker and the icons."""
import glob, hashlib, html, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import art, scene, sky
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SITE = "https://baby.pickle-arcade.com/"  # the app's own address. Fills in the share and search tags.
CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://picklearcade.goatcounter.com; font-src 'self'; manifest-src 'self'; worker-src 'self'; connect-src {net}; frame-src 'none'; form-action 'none'; base-uri 'none'"
FACE = art.face()  # the pickle beside the name
LANES = [
 ("sprout", "Sprout", "ages 4 to 6", [
  ("pickle-jar-count", "pjc", "Pickle Jar Count", "Counting", "Move the right number of pickles into the jar. Counting, adding and taking away for ages 4 to 6."),
  ("brine-bubbles", "bbl", "Brine Bubbles", "Number order", "Pop number bubbles in order: up, down and in twos. For ages 4 to 6."),
  ("pickle-paint-lab", "ppl", "Pickle Paint Lab", "Color mixing", "Mix drops of paint to match a color and paint the picture. For ages 4 to 6."),
  ("pickle-bus", "pbus", "Pickle Bus", "Adding up", "Pickles hop on and off a ten-seat bus. Adding, taking away and making ten for ages 4 to 6."),
  ("dill-dentist", "dden", "Dill Dentist", "Healthy teeth", "Spray, rinse and brush the teeth, learn what each tooth does and pick tooth-friendly snacks. For ages 4 to 6."),
  ("pickle-shape-builder", "psb", "Pickle Shape Builder", "Shapes", "Match shapes to their outlines and a picture appears. For ages 4 to 6."),
  ("dress-the-dill", "dtd", "Dress the Dill", "Weather", "Read the sky and the thermometer, then dress for the weather. For ages 4 to 6."),
  ("pickle-pattern-train", "ppt", "Pickle Pattern Train", "Patterns", "Spot what repeats and load the empty wagon. For ages 4 to 6."),
  ("float-or-sink", "fos", "Float or Sink", "Water science", "Guess if it floats or sinks, then drop it in the tub. For ages 4 to 6."),
 ]),
 ("gherkin", "Gherkin", "ages 7 to 9", [
  ("pickle-pizza", "ppz", "Pickle Pizza", "Fractions", "Cut the pizza into equal slices and top the right fraction. For ages 7 to 9."),
  ("gherkin-grand-ramp", "ggr", "Gherkin Grand Ramp", "Forces", "Set the ramp, pick the ground and roll the cart onto the flag. Speed and friction for ages 7 to 9."),
  ("stack-a-pickle", "sap", "Stack-a-Pickle", "Balance", "Answer science questions to win crates, then stack them so the tower balances. For ages 7 to 9."),
  ("bridge-the-brine", "btb", "Bridge the Brine", "Engineering", "Lay planks across the gap and drive a van over. Building and adding for ages 7 to 9."),
  ("robot-pickle-path", "rpp", "Robot Pickle Path", "Coding", "Line up arrow cards to steer a robot pickle to the jar. Coding without code for ages 7 to 9."),
  ("gherkin-hop", "ghp", "Gherkin Hop", "Times tables", "Cross the pond on lily pads that are in the right times table. For ages 7 to 9."),
  ("gherkin-magnet-pier", "gmp", "Gherkin Magnet Pier", "Magnets", "Lower the magnet and find out what sticks. For ages 7 to 9."),
  ("gherkin-garden", "ggd", "Gherkin Garden", "Living things", "Read the leaves and work out what each plant needs. Fair tests for ages 7 to 9."),
  ("pickle-chimes", "pch", "Pickle Chimes", "Sound", "Tap jars of brine to copy tunes and tune notes. The science of sound for ages 7 to 9."),
  ("pickle-patch", "ppa", "Pickle Patch", "Multiplying", "Plant rows of pickles and see the times tables grow. For ages 7 to 9."),
 ]),
 ("dill", "Dill", "ages 10 to 12", [
  ("circuit-pickle", "cpk", "Circuit Pickle", "Electricity", "Turn the wires into one closed loop and light the bulbs. For ages 10 to 12."),
  ("pickle-orbit", "pob", "Pickle Orbit", "Gravity", "Launch a rocket and let planets bend its path to the jar moon. For ages 10 to 12."),
  ("brine-flow", "bfl", "Brine Flow", "Water and gravity", "Dig a path so the brine runs down into the jar. For ages 10 to 12."),
  ("laser-jar", "ljr", "Laser Jar", "Light", "Turn mirrors to bounce a beam into the jar. For ages 10 to 12."),
  ("loop-de-dill", "ldd", "Loop-de-Dill", "Coding loops", "Program a robot with a Repeat box to pick up every jar. For ages 10 to 12."),
  ("pickle-molecules", "pml", "Pickle Molecules", "Chemistry", "Join atoms by their hands and build water, carbon dioxide and more. For ages 10 to 12."),
  ("mystery-jar", "mjr", "Mystery Jar", "Algebra", "Keep the scale level and work out what the jar weighs. For ages 10 to 12."),
  ("crack-the-jar", "ctj", "Crack the Jar", "Logic", "Use the clues to work out the hidden row. For ages 10 to 12."),
  ("pickle-ripple-tank", "ripple-tank", "Pickle Ripple Tank", "Waves", "Find the wave size that lets the sleeping pickle rest. For ages 10 to 12."),
 ])]
# newer games describe themselves in tools/games/<folder name>/game.json, so nobody has to edit this file to add one
NEW = {}
for f in sorted(glob.glob(f"{ROOT}/tools/games/*/game.json")):
    slug = os.path.basename(os.path.dirname(f)); m = NEW[slug] = json.load(open(f))
    next(l for l in LANES if l[0] == m["age"])[3].append((slug, m["key"], m["title"], m["skill"], m["about"]))
    art.ART[slug] = open(os.path.dirname(f) + "/art.svg").read().strip()
ALL = [g for l in LANES for g in l[3]]
assert len({g[1] for g in ALL}) == len(ALL), "two games share a key"
AGE = {g[0]: l[0] for l in LANES for g in l[3]}
AGES = {l[0]: l[2].replace("ages ", "") for l in LANES}
E = html.escape
# slug: (one short line for its card, the word on its button, what kind of game it is for "Help me pick")
CARD = {
 "pickle-jar-count": ("Put the right number of pickles in the jar.", "Count", "numbers"),
 "brine-bubbles": ("Pop the number bubbles in order.", "Pop", "numbers"),
 "pickle-paint-lab": ("Mix drops of paint to match a color.", "Mix", "science"),
 "pickle-bus": ("Pickles hop on and off a ten-seat bus.", "Drive", "numbers"),
 "dill-dentist": ("Spray, brush and check the teeth, patient by patient.", "Brush", "science"),
 "pickle-shape-builder": ("Match shapes and a picture appears.", "Build", "building"),
 "dress-the-dill": ("Read the sky, then dress for the weather.", "Dress", "science"),
 "pickle-pattern-train": ("Spot what repeats and load the wagon.", "Spot", "puzzles"),
 "float-or-sink": ("Will it float or sink? Drop it in the tub.", "Splash", "science"),
 "pickle-pizza": ("Cut equal slices and top the right fraction.", "Slice", "numbers"),
 "gherkin-grand-ramp": ("Set the ramp and roll the cart to the flag.", "Roll", "building"),
 "stack-a-pickle": ("Win crates, then stack them so they balance.", "Stack", "building"),
 "bridge-the-brine": ("Lay planks and drive a van across.", "Build", "building"),
 "robot-pickle-path": ("Line up arrows to steer the robot home.", "Steer", "puzzles"),
 "gherkin-hop": ("Hop the lily pads in the right times table.", "Hop", "numbers"),
 "gherkin-magnet-pier": ("Lower the magnet. What sticks?", "Fish", "science"),
 "gherkin-garden": ("Work out what each plant needs.", "Grow", "science"),
 "pickle-chimes": ("Tap jars of brine to copy a tune.", "Ring", "science"),
 "pickle-patch": ("Plant rows and see times tables grow.", "Plant", "numbers"),
 "circuit-pickle": ("Close the loop and light the bulbs.", "Connect", "science"),
 "pickle-orbit": ("Let planets bend your rocket to the moon.", "Launch", "science"),
 "brine-flow": ("Dig a path so the brine reaches the jar.", "Dig", "building"),
 "laser-jar": ("Turn mirrors to bounce light into the jar.", "Shine", "science"),
 "loop-de-dill": ("Program a robot with a Repeat box.", "Code", "puzzles"),
 "pickle-molecules": ("Join atoms and build real molecules.", "Join", "science"),
 "mystery-jar": ("Keep the scale level. What does the jar weigh?", "Weigh", "numbers"),
 "crack-the-jar": ("Use the clues to find the hidden row.", "Crack", "puzzles"),
 "pickle-ripple-tank": ("Find the waves that let a pickle sleep.", "Ripple", "science"),
}
CARD.update({s: (m["line"], m["verb"], m["kind"]) for s, m in NEW.items()})
LIKE = [("any", "Anything"), ("numbers", "Numbers"), ("science", "Science"), ("building", "Building"), ("puzzles", "Puzzles and coding"), ("letters", "Letters"), ("maps", "Maps"), ("trivia", "Trivia")]
LIKE = [x for x in LIKE if x[0] == "any" or any(CARD[g[0]][2] == x[0] for g in ALL)]
START = [("pickle-jar-count", "Count pickles into a jar"), ("pickle-pizza", "Cut pizza into fractions"), ("circuit-pickle", "Light the bulbs")]
TOP = ["pickle-jar-count", "robot-pickle-path", "circuit-pickle", "pickle-paint-lab", "pickle-pizza", "pickle-orbit"]  # our own picks: the app doesn't track what children play
BY = {g[0]: g for g in ALL}
# the order of the journey comes from tools/path.txt; games not built yet are skipped
PATH, QUIZ, lid = {}, {}, None
for line in open(f"{ROOT}/tools/path.txt"):
    line = line.split("#")[0].strip()
    if line.startswith("["): lid = line[1:-1]; PATH[lid] = []
    elif line.startswith("quiz "): QUIZ[lid] = line[5:]  # not a game on the path: it comes after every fifth one
    elif line and line in BY: PATH[lid].append(line)
for lid, _, _, games in LANES:
    all_ = PATH[lid] + [q for q in [QUIZ.get(lid)] if q]; assert sorted(all_) == sorted(g[0] for g in games), f"tools/path.txt and the {lid} games differ: {set(all_) ^ {g[0] for g in games}}"

def head(title, desc, path, up, extra="", net="'none'"):
    share = f'<link rel="canonical" href="{SITE}{path}"><meta property="og:url" content="{SITE}{path}"><meta property="og:image" content="{SITE}icons/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n' if SITE else ""
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP.replace("{net}", net)}">
<meta name="referrer" content="no-referrer">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Baby Pickle"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta name="twitter:card" content="summary_large_image">
{share}<meta name="theme-color" content="#D3E3EA">
<meta name="apple-mobile-web-app-title" content="Baby Pickle">
<link rel="manifest" href="{up}manifest.webmanifest">
<link rel="icon" type="image/svg+xml" href="{up}icons/icon.svg">
<link rel="apple-touch-icon" href="{up}icons/apple-touch-icon.png">
<link rel="preload" href="{up}app/fonts/press-start-2p-400-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="{up}app/fonts/atkinson-hyperlegible-700-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{up}app/baby.css?v={V}"><link rel="stylesheet" href="{up}app/look.css?v={V}">
{extra}</head>
'''
def js(up, *names): return "".join(f'<script src="{up}app/{n}.js?v={V}"></script>\n' for n in names)
def nav(up, game=False, here=False):
    right = '<button id="voice" type="button" aria-label="Sound and read-aloud are on" aria-pressed="true"></button><button id="me" type="button" aria-label="Who&#8217;s playing?"></button>' if game else '<button id="me" type="button" aria-label="Who&#8217;s playing?"></button><button type="button" data-grownups>Grown-ups</button>'
    return f'''<nav class="ra-nav" aria-label="Baby Pickle">
    <a class="ra-home" href="{up}index.html"{' aria-current="page"' if here else ''}>{FACE}Baby Pickle</a>
    <div class="ra-links">{right}</div>
  </nav>'''
def dock(up, on=""):
    cur = lambda k: ' aria-current="page"' if k == on else ""
    return f'''<nav class="pa-dock" aria-label="Main menu"><a href="{up}index.html"{cur("home")}>{art.dock("home")}Home</a><a href="{up}games/index.html"{cur("games")}>{art.dock("games")}All games</a><a href="{up}stars/index.html"{cur("stars")}>{art.dock("stars")}My stars</a></nav>
'''
def foot(up): return f'''  <footer><div class="pa-social"><span class="pa-social-label">Grown-ups</span><button type="button" data-grownups>Children and settings</button><a href="{up}privacy.html">Privacy</a></div><b>Baby Pickle</b> Small science and math games. Always free, no ads. Progress is saved on this device only.</footer>
'''

def game(slug, name, desc):
    w = name.split(" "); first, last = " ".join(w[:-1]), w[-1]
    title = f'{E(first)} <span class="mark">{E(last)}</span>' if first else E(last)
    return head(f"{name} · Baby Pickle", desc + " No ads. Progress stays on your device.", f"games/{slug}/index.html", "../../") + f'''<body class="playing" data-slug="{slug}" data-age="{AGE[slug]}">
<div class="wrap">
  {nav("../../", game=True)}
  <div class="backrow"><a class="back" href="../../index.html">← Back to games</a></div>
  <header class="mast">
    <h1 class="logo" style="--n:{len(name)}">{title}</h1>
    <div class="chips"><span class="chip"><span id="setno">set</span></span><span class="chip dots" id="dots" role="img"></span><button class="ux-how-pill" id="how-pill" type="button" aria-expanded="false" aria-controls="how"><span>How<i style="font-style:normal"> to play</i></span></button></div>
  </header>
  <section class="ux-how" id="how" aria-label="How to play" hidden><div class="ux-how-h"><b>How to play</b><button type="button" class="ux-x" id="how-x" aria-label="Hide how to play">✕</button></div><ol id="how-list"></ol></section>
  <main id="app"></main>
  <noscript><p>This game needs JavaScript to run.</p></noscript>
</div>
{dock("../../")}{js("../../", "family", "path", "journey", "gate", "setup", "kit", "play", *NEW.get(slug, {}).get("uses", []))}<script src="game.js?v={V}"></script>
<script defer src="../../app/voice.js?v={mark("app/voice.js")}"></script>
<script defer src="voice.js?v={mark(f"games/{slug}/voice.js")}"></script>
<script defer src="../../app/count.js?v={V}"></script>
</body>
</html>
'''
def frame(s, up="", badge=False):
    _, k, t, tag, d = BY[s]; blurb, verb, like = CARD[s]
    b = f'<span class="badge">{AGES[AGE[s]]}</span>' if badge else ""
    return f'<li class="{AGE[s]}"><a class="frame" href="{up}games/{s}/index.html" data-key="{k}" data-slug="{s}"><h3>{E(t)}</h3><span class="screen">{art.tile(s)}{b}<span class="t-star"></span></span><p>{E(blurb)}</p><span class="cta">{verb} ▸</span></a></li>'
def row(s, up, note):
    _, k, t, tag, d = BY[s]; blurb, verb, like = CARD[s]
    return f'<li><a class="ph-card" href="{up}games/{s}/index.html" data-key="{k}" data-slug="{s}" data-age="{AGE[s]}" data-like="{like}"><span class="ph-thumb" aria-hidden="true">{art.tile(s)}</span><span class="ph-txt"><b>{E(t)}</b><span>{E(blurb)}</span><i class="ph-time">{note(s)}</i></span><span class="ph-arrow" aria-hidden="true">▸</span></a></li>'
SHELF = 10  # games shown per age on Home. The rest are one tap away on All games, so 30 an age still fits
SUB = {"sprout": "First numbers, colors, shapes and splashes.", "gherkin": "Fractions, times tables, robots and bridges.", "dill": "Circuits, rockets, light, code and clues."}

def home():
    n = len(ALL)
    steps = "\n".join(f'    <li><a class="ph-step" href="games/{s}/index.html"><span class="ph-n" aria-hidden="true">{i}</span><span class="ph-st"><b>{E(BY[s][2])}</b><span>{line} · {AGES[AGE[s]]}</span></span><span class="ph-go">Play ▸</span></a></li>' for i, (s, line) in enumerate(START, 1))
    shelves = "".join(f'''<section class="cat shelf {lid}" id="{lid}" aria-labelledby="{lid}-h">
  <div class="sec"><h2 id="{lid}-h">{art.age(lid)}{name}: {AGES[lid]}</h2><a class="count" href="games/index.html#{lid}">All games</a></div>
  <p class="cat-sub">{SUB[lid]}</p>
  <ul class="grid row">{"".join(frame(g[0]) for g in games[:SHELF])}</ul>
</section>
''' for lid, name, age, games in LANES)
    return head("Baby Pickle: STEM games for kids 4 to 12", f"Baby Pickle: {n} gentle STEM games, always free with no ads, for kids 4 to 12. Counting, coding, magnets, circuits and more. Progress stays on your device.", "", "", f'<link rel="stylesheet" href="app/sky.css?v={V}"><script src="app/sky.js?v={V}"></script>\n', sky.SITE) + f'''<body class="at-home">
<main>
  {nav("", here=True)}
  <section class="hero">
    {sky.sky()}
    <svg class="patch" viewBox="0 0 2600 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{scene.scene()}</svg>
    <div class="wx" aria-hidden="true"><i></i><i></i></div>
    <div class="copy"><h1><span>Baby</span> <span>Pickle</span></h1><p class="tag">Little science and math games.</p><p class="free">Always free. No ads.</p></div>
    <div class="art">{art.hero()}</div>
  </section>
  <button class="pa-bell" type="button" data-setup>{FACE}<span><b id="setup-t">Grown-ups: set up play time</b><span>Who&#8217;s playing, how old, how long today. We pick the games.</span></span></button>
  <section class="ph-start" id="ph-start" aria-labelledby="start-h">
  <h2 class="ph-h" id="start-h">New here? Start here</h2>
  <p class="ph-sub">Three short games, easiest first.</p>
  <ol class="ph-steps">
{steps}
  </ol>
</section>
<section class="ph-back" id="ph-back" aria-labelledby="back-h" hidden>
  <div class="ph-back-top"><h2 class="ph-h" id="back-h">Welcome back</h2><span class="ph-streak" id="ph-streak" hidden></span></div>
  <a class="ph-cont" id="ph-cont" href="index.html"><span class="ph-cont-k" id="ph-cont-k">Pick up where you left off</span><span class="ph-cont-t" id="ph-cont-t">Your last game</span><span class="ph-cont-d" id="ph-cont-d"></span><span class="ph-cont-go" id="ph-cont-go">Continue ▸</span></a>
  <p class="ph-try" id="ph-try" hidden>Or try something new: <a class="ph-link" id="ph-try-a" href="index.html"></a></p>
</section>
<p class="ph-drops" id="ph-drops">A fresh set in every game, each day at 11:30 AM ET. Earlier sets stay open.</p>
<section class="cat shelf" id="top" aria-labelledby="top-h">
  <div class="sec"><h2 id="top-h">Top games</h2><a class="count" href="games/index.html">All games</a></div>
  <p class="cat-sub">Our favorites, two for each age.</p>
  <ul class="grid row">{"".join(frame(s, badge=True) for s in TOP)}</ul>
</section>
<div id="games-all">
{shelves}</div>
<p class="ph-hot" id="all-stars" hidden><a class="ph-link" id="all-stars-n" href="stars/index.html"></a></p>
<a class="ph-allbtn" href="games/index.html"><span><b>See all {n} games</b><span>Pick an age or browse the full list</span></span><span class="ph-allgo" aria-hidden="true">▸</span></a>
<p class="ph-cta2 ph-pick"><a class="ph-link" href="games/index.html#pick">Not sure? Help me pick</a></p>
{foot("")}</main>
{dock("", "home")}{js("", "family", "path", "journey", "gate", "setup", "pages", "count")}</body>
</html>
'''
def games_page():
    chips = lambda l, on: "".join(f'<button class="ph-chip" type="button" data-v="{v}" aria-pressed="{str(v == on).lower()}">{t}</button>' for v, t in l)
    doors = "\n".join(f'    <a class="gd-door {lid}" href="#{lid}"><span class="gd-art" aria-hidden="true">{art.tile(pic)}</span><span class="gd-t">{name}: {AGES[lid]}</span><span class="gd-c">{len(games)} games · {SUB[lid].rstrip(".")}</span></a>' for (lid, name, age, games), pic in zip(LANES, ("pickle-jar-count", "bridge-the-brine", "pickle-orbit")))
    lists = "\n".join(f'  <h2 class="ph-g" id="{lid}">{art.age(lid)}{name}: {age}</h2>\n  <ul class="ph-cards {lid}">\n    ' + "\n    ".join(row(g[0], "../", lambda s: E(BY[s][3])) for g in games) + "\n  </ul>" for lid, name, age, games in LANES)
    return head("All games · Baby Pickle", f"All {len(ALL)} Baby Pickle science and math games for kids 4 to 12.", "games/index.html", "../") + f'''<body>
<main>
  {nav("../")}
  <header class="gd-head"><h1>All games</h1><p class="gd-sub">{len(ALL)} free games. Pick an age, or scroll the full list.</p></header>
  <section class="ph-panel" id="pick" aria-labelledby="pick-h"><h2 class="ph-h2" id="pick-h">Not sure? Help me pick</h2>
    <div class="ph-chips ph-pa" role="group" aria-label="Which age"><span class="ph-chips-k">Which age?</span><div class="ph-chips-row">{chips([(l[0], AGES[l[0]]) for l in LANES], "sprout")}</div></div>
    <div class="ph-chips ph-pi" role="group" aria-label="What are you into"><span class="ph-chips-k">What are you into?</span><div class="ph-chips-row">{chips(LIKE, "any")}</div></div>
    <div class="ph-res" aria-live="polite"><p class="ph-res-k">Try this one:</p><div id="ph-res-card"></div><button class="ph-again ph-link" type="button" id="ph-again">Show me another</button></div></section>
  <nav class="gd-doors" aria-label="Pick an age">
{doors}
    <button class="gd-door" type="button" id="gd-rand"><span class="gd-art gd-dice" aria-hidden="true">?</span><span class="gd-t">Surprise me</span><span class="gd-c">Any game, straight in</span></button>
  </nav>
  <section class="ph-all" aria-label="Every game">
{lists}
  </section>
{foot("../")}</main>
{dock("../", "games")}{js("../", "family", "path", "journey", "gate", "setup", "pages", "count")}</body>
</html>
'''
def stars_page():
    lists = "\n".join(f'  <h2 class="ph-g">{art.age(lid)}{name}: {age}</h2>\n  <ul class="ph-cards {lid}">\n    ' + "\n    ".join(row(g[0], "../", lambda s: "Ready to play") for g in games) + "\n  </ul>" for lid, name, age, games in LANES)
    return head("My stars · Baby Pickle", "The stars earned in Baby Pickle on this device.", "stars/index.html", "../") + f'''<body>
<main>
  {nav("../")}
  <header class="gd-head"><h1>My stars</h1><p class="gd-sub">Finish a round in a few tries to earn a star. Stars never run out and never go away.</p></header>
  <section class="pp-panel" aria-labelledby="st-h"><h2 class="pp-h" id="st-h">My stars</h2>
    <p class="pp-big"><b id="st-n">0</b> <span id="st-w">stars</span></p>
    <div class="pp-two"><div><span>Games tried</span><b id="st-g">0</b></div><div><span>Sets finished</span><b id="st-s">0</b></div></div>
    <p class="pp-note">These stars live on this device.</p></section>
{lists}
{foot("../")}</main>
{dock("../", "stars")}{js("../", "family", "path", "journey", "gate", "setup", "pages", "count")}</body>
</html>
'''
def privacy():
    return head("Privacy · Baby Pickle", "What Baby Pickle saves for your child, where, and how to delete it.", "privacy.html", "") + f'''<body>
<main class="plain">
  {nav("")}
  <header class="gd-head"><h1>Privacy</h1><p class="gd-sub">For grown-ups. What is saved, where it is, and how to delete it.</p></header>
  <h2>The short version</h2>
  <p>Baby Pickle saves your child's progress <b>on this device only</b>. None of it is sent to us or to anyone else. If a grown-up picks a city for the sky on the home page, that page asks a public weather service about that city, and sends nothing about your child. There are no accounts, ads, chat or purchases. We count how many times each page is opened, and never who opened it. Every game is free, and it stays that way.</p>
  <h2>What is saved for each child</h2>
  <p>The nickname and pickle a grown-up picks, the age a grown-up taps, boy or girl if a grown-up says so, the stars earned, the sets finished, the games done on their path, the last game opened, and which days they played in the last 40. The age picks the games. Boy or girl changes nothing about them, and you can skip it. A nickname is best, not a full name. We never ask for a birthday, a photo or where a child is.</p>
  <h2>What is saved for the device</h2>
  <p>Whether sound is on, who is playing now, today's play time, the city a grown-up picked for the home page sky and its last weather, and a copy of the games so they work with no internet.</p>
  <h2>See it or delete it</h2>
  <p>Tap <button class="ph-link" style="border:0;background:none;padding:0" type="button" data-grownups>Grown-ups</button>. After a quick check you can see each child, change or delete one, or delete everything. Clearing this site's data in your browser deletes it too. We hold no copy, so we can't bring it back.</p>
  <h2>If you change phones</h2>
  <p>Progress does not move to a new phone. On an iPhone or iPad, add Baby Pickle to the Home Screen first: Safari can clear saved progress after a week without a visit.</p>
  <h2>Sound</h2>
  <p>The reading voice is recorded ahead of time and comes with the app. It is made by a computer. The app never uses the microphone or the camera.</p>
  <h2>Weather on the home page</h2>
  <p>The sky on the home page can show the weather in a city. It is off until a grown-up picks a city in the Grown-ups part. Until then the sky only follows this device's clock, and nothing is sent.</p>
  <p>With a city picked, the home page asks the <b>US National Weather Service</b>, part of the US government, what the weather is at that city's airport. It asks at most once an hour. All we send is the airport's short code, like KAUS for Austin. We never ask this device where it is, and we never send a nickname, an age, play time, stars or anything your child does.</p>
  <p>Like any website, the weather service can see the internet address and browser type of the device that asks, and that the question came from Baby Pickle. To turn it off, open Grown-ups and pick "No city". That deletes the city from this device.</p>
  <h2>Counting visits</h2>
  <p>When a page opens, it tells <b>GoatCounter</b>, a small visitor counter, which page it was, like "Pickle Bus". That is all we send. It never includes a nickname, an age, play time, stars or anything your child does in a game.</p>
  <p>Like any website, GoatCounter can see the internet address and browser type of the device that opens the page. It uses them to tell a repeat visit from a new one for up to 8 hours, and to add up totals by country, language and kind of browser. It says it does not store the internet address. It sets no cookies and saves nothing on your device.</p>
  <p>We use the totals for one thing: to see which pages get opened, so we know what works. They are never used to contact or follow anyone, to build a profile, or for ads. If you block the counter or play with no internet, every game works the same.</p>
  <h2>The website itself</h2>
  <p>As with any website, the company that hosts these pages may keep ordinary server records, such as an internet address and the time of a visit. We do not use them to follow anyone.</p>
  <h2>Links out</h2>
  <p>The only link that leaves Baby Pickle goes to Pickle Arcade, our separate games site for grown-ups. It sits behind the grown-up check. That site has its own accounts and rules.</p>
{foot("")}</main>
{dock("")}{js("", "family", "path", "journey", "gate", "setup", "count")}</body>
</html>
'''
def lost():
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found · Baby Pickle</title><meta name="robots" content="noindex">
<style>body{{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#D3E3EA;color:#3E5C76;font:700 20px/1.4 ui-rounded,"SF Pro Rounded",system-ui,sans-serif;text-align:center}}svg{{width:120px;height:120px}}a{{display:inline-block;background:#A9C79A;color:#3E5C76;border-radius:18px;padding:14px 22px;text-decoration:none}}</style></head>
<body><main>{FACE}<p>This jar is empty.</p><p><a href="/">Back to the games</a></p></main></body></html>
'''
def puppy_css():  # the puppy's hop is written once, in tools/art.py
    a, b = "/* The puppy: made by css() in tools/art.py */\n", "/* end of the puppy */"; f = f"{ROOT}/app/look.css"; t = open(f).read(); i, j = t.index(a) + len(a), t.index(b)
    n = t[:i] + art.css() + "\n" + t[j:]
    if n != t: open(f, "w").write(n)
def mark(f): return hashlib.sha256(open(f"{ROOT}/{f}", "rb").read()).hexdigest()[:10]  # a fingerprint: a recording is only fetched again when it changed
def put(path, text, mode="w"):
    os.makedirs(os.path.dirname(f"{ROOT}/{path}") or ".", exist_ok=True)
    open(f"{ROOT}/{path}", mode).write(text)

def icons():
    import cairosvg  # only needed when the icon drawing changes: python3 tools/build.py --icons
    put("icons/icon.svg", art.icon())
    for name, size, pad in (("icon-192", 192, 0), ("icon-512", 512, 0), ("maskable-512", 512, .16), ("apple-touch-icon", 180, .04)):
        cairosvg.svg2png(art.icon(pad).encode(), write_to=f"{ROOT}/icons/{name}.png", output_width=size, output_height=size)

if __name__ == "__main__":
    if "--icons" in sys.argv: icons()
    put("app/hills.svg", scene.hills()); put("app/sky.css", sky.css()); put("app/cities.js", sky.cities())
    put("app/path.js", "/* Written by tools/build.py: the order of the journey for each age. */\nwindow.BPPath = " + json.dumps({k: [[s, BY[s][2]] for s in v] for k, v in PATH.items()}, ensure_ascii=False) + ";\n/* a quick quiz for this age, after every fifth game */\nwindow.BPQuiz = " + json.dumps({k: [s, BY[s][2]] for k, s in QUIZ.items()}, ensure_ascii=False) + ";\n/* the puppy, feet on 0,0, about 100 tall: tools/art.py */\nwindow.BPPup = " + json.dumps(art.puppy()) + ";\n")
    code = sorted([f for f in glob.glob(f"{ROOT}/app/*") if os.path.isfile(f)] + glob.glob(f"{ROOT}/games/*/*.js") + glob.glob(f"{ROOT}/tools/*.py") + [f"{ROOT}/tools/sw.src.js"])
    puppy_css()
    V = hashlib.sha256(b"".join(open(f, "rb").read() for f in code)).hexdigest()[:10]
    assert {g[0] for g in ALL} == set(art.ART) == {os.path.basename(os.path.dirname(f)) for f in glob.glob(f"{ROOT}/games/*/game.js")}
    for s, k, t, tag, d in ALL: put(f"games/{s}/index.html", game(s, t, d))
    put("index.html", home()); put("games/index.html", games_page()); put("stars/index.html", stars_page()); put("privacy.html", privacy()); put("404.html", lost())
    put("robots.txt", "User-agent: *\nAllow: /\n" + (f"Sitemap: {SITE}sitemap.xml\n" if SITE else ""))
    if SITE: put("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{SITE}{p}</loc></url>\n" for p in ["", "games/index.html"] + [f"games/{g[0]}/index.html" for g in ALL]) + "</urlset>\n")
    put("manifest.webmanifest", json.dumps({"name": "Baby Pickle", "short_name": "Baby Pickle", "description": f"{len(ALL)} gentle science and math games for kids 4 to 12. No ads, no accounts. Progress stays on the device.", "id": "./index.html", "start_url": "./index.html", "scope": "./", "display": "standalone", "background_color": "#D3E3EA", "theme_color": "#D3E3EA", "lang": "en", "categories": ["kids", "education", "games"],
        "icons": [{"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, indent=1))
    files = ["index.html", "privacy.html", "games/index.html", "stars/index.html", "manifest.webmanifest"] + sorted(os.path.relpath(f, ROOT) for p in ("app/*", "app/fonts/*", "icons/*", "games/*/*") for f in glob.glob(f"{ROOT}/{p}") if os.path.isfile(f) and not f.endswith("og.png"))
    talk = [f for f in files if f.endswith("/voice.js")]; files = [f for f in files if f not in talk]
    put("sw.js", open(f"{ROOT}/tools/sw.src.js").read().replace("__V__", V).replace("__FILES__", json.dumps(files)).replace("__TALK__", json.dumps({f: mark(f) for f in talk})).replace("__AGE__", json.dumps({s: AGE[s] for s in sorted(AGE)})))
    put("version.txt", V)  # what the site says it is right now. The offline worker checks it before it shows a newer page
    mb = lambda l: round(sum(os.path.getsize(f"{ROOT}/{f}") for f in l) / 1048576, 1)
    print(len(ALL), "games, version", V, "| saved for offline play:", len(files), "files", mb(files), "MB, then voice", len(talk), "files", mb(talk), "MB")
