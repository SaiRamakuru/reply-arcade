#!/usr/bin/env python3
"""Builds the whole Baby Pickle app from one list of games. Run: python3 tools/build.py
Each game is games/<slug>/game.js. This writes every page, the install file, the offline worker and the icons."""
import glob, hashlib, html, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import art
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SITE = ""  # the app's own address once chosen, like "https://example.com/". Fills in the share and search tags.
CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; manifest-src 'self'; worker-src 'self'; connect-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'"
FACE = art.face()  # the pickle beside the name
LANES = [
 ("sprout", "Sprout", "ages 4 to 6", [
  ("pickle-jar-count", "pjc", "Pickle Jar Count", "Counting", "Move the right number of pickles into the jar. Counting, adding and taking away for ages 4 to 6."),
  ("brine-bubbles", "bbl", "Brine Bubbles", "Number order", "Pop number bubbles in order: up, down and in twos. For ages 4 to 6."),
  ("pickle-paint-lab", "ppl", "Pickle Paint Lab", "Color mixing", "Mix drops of paint to match a color and paint the picture. For ages 4 to 6."),
  ("pickle-bus", "pbus", "Pickle Bus", "Adding up", "Pickles hop on and off a ten-seat bus. Adding, taking away and making ten for ages 4 to 6."),
  ("dill-dentist", "dden", "Dill Dentist", "Healthy teeth", "Brush the teeth, learn what each tooth does and pick tooth-friendly snacks. For ages 4 to 6."),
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
ALL = [g for l in LANES for g in l[3]]
E = html.escape

def head(title, desc, path, up, extra=""):
    share = f'<link rel="canonical" href="{SITE}{path}"><meta property="og:url" content="{SITE}{path}"><meta property="og:image" content="{SITE}icons/icon-512.png">\n' if SITE else ""
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="no-referrer">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Baby Pickle"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta name="twitter:card" content="summary">
{share}<meta name="theme-color" content="#FBF7EE">
<meta name="apple-mobile-web-app-title" content="Baby Pickle">
<link rel="manifest" href="{up}manifest.webmanifest">
<link rel="icon" type="image/svg+xml" href="{up}icons/icon.svg">
<link rel="apple-touch-icon" href="{up}icons/apple-touch-icon.png">
<link rel="stylesheet" href="{up}app/baby.css?v={V}">
{extra}</head>
'''
FOOT = '''<footer class="foot">
  <p>We collect nothing. Stars stay on this device.</p>
  <p><button class="grownup-btn" type="button" data-grownups>Grown-ups</button></p>
</footer>
'''
def js(up, *names): return "".join(f'<script src="{up}app/{n}.js?v={V}"></script>\n' for n in names)

def game(slug, name, desc):
    return head(f"{name} · Baby Pickle", desc + " No ads, no data.", f"games/{slug}/index.html", "../../") + f'''<body class="playing">
<header class="bar">
  <a class="brand" href="../../index.html" aria-label="Baby Pickle home">{FACE}Baby Pickle</a>
  <div class="bar-right">
    <button class="icon-btn" id="voice" type="button" aria-label="Sound and read-aloud are on" aria-pressed="true"></button>
    <a class="icon-btn" href="../../index.html" aria-label="All games"><svg viewBox="0 0 24 24" fill="none" stroke="#3E5C76" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg></a>
  </div>
</header>
<main class="wrap" id="app"></main>
<noscript><p class="wrap">This game needs JavaScript to run.</p></noscript>
{FOOT}{js("../../", "gate", "kit", "play")}<script src="game.js?v={V}"></script>
<script defer src="../../app/voice.js?v={V}"></script>
<script defer src="voice.js?v={V}"></script>
</body>
</html>
'''
def home():
    lanes = ""
    for (lid, name, age, games), size in zip(LANES, (34, 48, 62)):
        tiles = "\n".join(f'      <a class="tile" href="games/{s}/index.html" data-key="{k}"><span class="t-ico{"" if s in art.BG else " pad"}">{art.tile(s)}</span><span class="t-name">{E(t)}</span><span class="t-tag">{E(tag)}</span><span class="t-star"></span></a>' for s, k, t, tag, d in games)
        lanes += f'''  <section class="lane-box {lid}" id="{lid}" aria-labelledby="{lid}-h">
    <div class="lane-head"><div class="badge" aria-hidden="true"><svg viewBox="0 0 40 72">{art.pk(20, 68 - size / 2, size)}</svg></div><div><h2 id="{lid}-h">{name}</h2><div class="age">{age} · {len(games)} games</div></div></div>
    <div class="tiles">
{tiles}
    </div>
  </section>
'''
    n = len(ALL)
    return head("Baby Pickle: STEM games for kids 4 to 12", f"Baby Pickle: {n} gentle, ad-free STEM games for kids 4 to 12. Counting, coding, magnets, circuits and more. We collect nothing.", "", "", f'<link rel="stylesheet" href="app/home.css?v={V}">\n') + f'''<body>
<main class="wrap">
  <section class="hero">{FACE}<div><h1>Baby Pickle</h1><p>{n} tiny science and math games. No ads.</p><p id="all-stars" style="font-weight:800"></p></div></section>
  <nav class="ages" aria-label="Pick an age"><a class="a1" href="#sprout">4 to 6<small>Sprout</small></a><a class="a2" href="#gherkin">7 to 9<small>Gherkin</small></a><a class="a3" href="#dill">10 to 12<small>Dill</small></a></nav>
{lanes}</main>
{FOOT}{js("", "gate", "home")}</body>
</html>
'''
def privacy():
    return head("Privacy · Baby Pickle", "What Baby Pickle keeps about your child: nothing.", "privacy.html", "", f'<link rel="stylesheet" href="app/home.css?v={V}">\n') + f'''<body>
<header class="bar"><a class="brand" href="index.html" aria-label="Baby Pickle home">{FACE}Baby Pickle</a></header>
<main class="wrap plain">
  <h1>Privacy, for grown-ups</h1>
  <p><b>Baby Pickle does not collect anything about your child.</b> There are no accounts, names, ads, chat, purchases or tracking.</p>
  <h2>What stays on your device</h2>
  <p>Stars, finished sets and the sound setting are saved in this browser, on this device. They are never sent to us. Grown-ups, then Reset stars, clears the stars and settings.</p>
  <p>The app also saves a copy of its own games on the device, so they work with no internet.</p>
  <h2>Sound</h2>
  <p>The reading voice is recorded ahead of time and comes with the app. It is made by a computer. The app never uses the microphone or the camera.</p>
  <h2>The website itself</h2>
  <p>As with any website, the company that hosts these pages may keep ordinary server records, such as an internet address and the time of a visit. We do not use them to follow anyone.</p>
  <h2>Links out</h2>
  <p>The only link that leaves Baby Pickle goes to Pickle Arcade, our separate games site for grown-ups. It sits behind a grown-up check. That site has its own accounts and rules.</p>
  <p style="margin-top:24px"><a class="act quiet" href="index.html">Back to games</a></p>
</main>
<script src="app/gate.js?v={V}"></script>
</body>
</html>
'''
def lost():
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found · Baby Pickle</title><meta name="robots" content="noindex">
<style>body{{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#FBF7EE;color:#3E5C76;font:700 20px/1.4 ui-rounded,"SF Pro Rounded",system-ui,sans-serif;text-align:center}}svg{{width:120px;height:120px}}a{{display:inline-block;background:#A9C79A;color:#3E5C76;border-radius:18px;padding:14px 22px;text-decoration:none}}</style></head>
<body><main>{FACE}<p>This jar is empty.</p><p><a href="/">Back to the games</a></p></main></body></html>
'''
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
    code = sorted(glob.glob(f"{ROOT}/app/*") + glob.glob(f"{ROOT}/games/*/*.js") + glob.glob(f"{ROOT}/tools/*.py"))
    V = hashlib.sha256(b"".join(open(f, "rb").read() for f in code)).hexdigest()[:10]
    assert {g[0] for g in ALL} == set(art.ART) == {os.path.basename(os.path.dirname(f)) for f in glob.glob(f"{ROOT}/games/*/game.js")}
    for s, k, t, tag, d in ALL: put(f"games/{s}/index.html", game(s, t, d))
    put("index.html", home()); put("privacy.html", privacy()); put("404.html", lost())
    put("robots.txt", "User-agent: *\nAllow: /\n" + (f"Sitemap: {SITE}sitemap.xml\n" if SITE else ""))
    if SITE: put("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{SITE}{p}</loc></url>\n" for p in [""] + [f"games/{g[0]}/index.html" for g in ALL]) + "</urlset>\n")
    put("manifest.webmanifest", json.dumps({"name": "Baby Pickle", "short_name": "Baby Pickle", "description": f"{len(ALL)} gentle science and math games for kids 4 to 12. No ads, no accounts, nothing collected.", "id": "./index.html", "start_url": "./index.html", "scope": "./", "display": "standalone", "background_color": "#FBF7EE", "theme_color": "#FBF7EE", "lang": "en", "categories": ["kids", "education", "games"],
        "icons": [{"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, indent=1))
    files = ["index.html", "privacy.html", "manifest.webmanifest"] + sorted(os.path.relpath(f, ROOT) for p in ("app/*", "icons/*", "games/*/*") for f in glob.glob(f"{ROOT}/{p}"))
    talk = [f for f in files if f.endswith("/voice.js")]; files = [f for f in files if f not in talk]
    vv = hashlib.sha256(b"".join(open(f"{ROOT}/{f}", "rb").read() for f in talk)).hexdigest()[:10]
    put("sw.js", open(f"{ROOT}/tools/sw.src.js").read().replace("__VV__", vv).replace("__V__", V).replace("__FILES__", json.dumps(files)).replace("__TALK__", json.dumps(talk)))
    mb = lambda l: round(sum(os.path.getsize(f"{ROOT}/{f}") for f in l) / 1048576, 1)
    print(len(ALL), "games, version", V, "| saved for offline play:", len(files), "files", mb(files), "MB, then voice", len(talk), "files", mb(talk), "MB")
