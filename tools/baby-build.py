#!/usr/bin/env python3
"""Builds every Baby Pickle page from one list. Run from the repo root: python3 tools/baby-build.py
Each game is baby-pickle/<slug>/game.js; this writes its index.html and the kids' home page."""
import html, os, sys
V = "bp2"
IX = "index.html" if "--preview" in sys.argv else ""  # some preview hosts don't open folders
LANES = [
 ("sprout", "Sprout", "ages 4 to 6", "🌱", [
  ("pickle-jar-count", "pjc", "Pickle Jar Count", "🫙", "Counting", "Move the right number of pickles into the jar. Counting, adding and taking away for ages 4 to 6."),
  ("brine-bubbles", "bbl", "Brine Bubbles", "🫧", "Number order", "Pop number bubbles in order: up, down and in twos. For ages 4 to 6."),
  ("pickle-paint-lab", "ppl", "Pickle Paint Lab", "🎨", "Color mixing", "Mix drops of paint to match a color and paint the picture. For ages 4 to 6."),
  ("pickle-bus", "pbus", "Pickle Bus", "🚌", "Adding up", "Pickles hop on and off a ten-seat bus. Adding, taking away and making ten for ages 4 to 6."),
  ("dill-dentist", "dden", "Dill Dentist", "🦷", "Healthy teeth", "Brush the teeth, learn what each tooth does and pick tooth-friendly snacks. For ages 4 to 6."),
  ("pickle-shape-builder", "psb", "Pickle Shape Builder", "🔺", "Shapes", "Match shapes to their outlines and a picture appears. For ages 4 to 6."),
  ("dress-the-dill", "dtd", "Dress the Dill", "🌦️", "Weather", "Read the sky and the thermometer, then dress for the weather. For ages 4 to 6."),
  ("pickle-pattern-train", "ppt", "Pickle Pattern Train", "🚂", "Patterns", "Spot what repeats and load the empty wagon. For ages 4 to 6."),
  ("float-or-sink", "fos", "Float or Sink", "🛁", "Water science", "Guess if it floats or sinks, then drop it in the tub. For ages 4 to 6."),
 ]),
 ("gherkin", "Gherkin", "ages 7 to 9", "🔬", [
  ("pickle-pizza", "ppz", "Pickle Pizza", "🍕", "Fractions", "Cut the pizza into equal slices and top the right fraction. For ages 7 to 9."),
  ("gherkin-grand-ramp", "ggr", "Gherkin Grand Ramp", "🛷", "Forces", "Set the ramp, pick the ground and roll the cart onto the flag. Speed and friction for ages 7 to 9."),
  ("stack-a-pickle", "sap", "Stack-a-Pickle", "🧱", "Balance", "Answer science questions to win crates, then stack them so the tower balances. For ages 7 to 9."),
  ("bridge-the-brine", "btb", "Bridge the Brine", "🌉", "Engineering", "Lay planks across the gap and drive a van over. Building and adding for ages 7 to 9."),
  ("robot-pickle-path", "rpp", "Robot Pickle Path", "🤖", "Coding", "Line up arrow cards to steer a robot pickle to the jar. Coding without code for ages 7 to 9."),
  ("gherkin-hop", "ghp", "Gherkin Hop", "🐸", "Times tables", "Cross the pond on lily pads that are in the right times table. For ages 7 to 9."),
  ("gherkin-magnet-pier", "gmp", "Gherkin Magnet Pier", "🧲", "Magnets", "Lower the magnet and find out what sticks. For ages 7 to 9."),
  ("gherkin-garden", "ggd", "Gherkin Garden", "🌻", "Living things", "Read the leaves and work out what each plant needs. Fair tests for ages 7 to 9."),
  ("pickle-chimes", "pch", "Pickle Chimes", "🎵", "Sound", "Tap jars of brine to copy tunes and tune notes. The science of sound for ages 7 to 9."),
  ("pickle-patch", "ppa", "Pickle Patch", "🥒", "Multiplying", "Plant rows of pickles and see the times tables grow. For ages 7 to 9."),
 ]),
 ("dill", "Dill", "ages 10 to 12", "💡", [
  ("circuit-pickle", "cpk", "Circuit Pickle", "🔋", "Electricity", "Turn the wires into one closed loop and light the bulbs. For ages 10 to 12."),
  ("pickle-orbit", "pob", "Pickle Orbit", "🚀", "Gravity", "Launch a rocket and let planets bend its path to the jar moon. For ages 10 to 12."),
  ("brine-flow", "bfl", "Brine Flow", "⛏️", "Water and gravity", "Dig a path so the brine runs down into the jar. For ages 10 to 12."),
  ("laser-jar", "ljr", "Laser Jar", "🔦", "Light", "Turn mirrors to bounce a beam into the jar. For ages 10 to 12."),
  ("loop-de-dill", "ldd", "Loop-de-Dill", "🔁", "Coding loops", "Program a robot with a Repeat box to pick up every jar. For ages 10 to 12."),
  ("pickle-molecules", "pml", "Pickle Molecules", "⚛️", "Chemistry", "Join atoms by their hands and build water, carbon dioxide and more. For ages 10 to 12."),
  ("mystery-jar", "mjr", "Mystery Jar", "⚖️", "Algebra", "Keep the scale level and work out what the jar weighs. For ages 10 to 12."),
  ("crack-the-jar", "ctj", "Crack the Jar", "🔐", "Logic", "Use the clues to work out the hidden row. For ages 10 to 12."),
  ("pickle-ripple-tank", "ripple-tank", "Pickle Ripple Tank", "🌊", "Waves", "Find the wave size that lets the sleeping pickle rest. For ages 10 to 12."),
 ])]
ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect x='14' y='6' width='36' height='54' rx='18' fill='%23A9C79A' stroke='%233E5C76' stroke-width='3'/%3E%3Ccircle cx='25' cy='22' r='7' fill='%23A8CFE8' stroke='%233E5C76' stroke-width='3'/%3E%3Ccircle cx='39' cy='22' r='7' fill='%23A8CFE8' stroke='%233E5C76' stroke-width='3'/%3E%3C/svg%3E"
FACE = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="8" width="36" height="52" rx="18" fill="#A9C79A" stroke="#3E5C76" stroke-width="3"/><circle cx="25" cy="22" r="7" fill="#A8CFE8" stroke="#3E5C76" stroke-width="3"/><circle cx="39" cy="22" r="7" fill="#A8CFE8" stroke="#3E5C76" stroke-width="3"/><path d="M25 40q7 6 14 0" fill="none" stroke="#3E5C76" stroke-width="3" stroke-linecap="round"/><circle cx="21" cy="36" r="3" fill="#F2B8A0"/><circle cx="43" cy="36" r="3" fill="#F2B8A0"/></svg>'
CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; font-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'"

def head(title, desc, url, css):
    t, d = html.escape(title), html.escape(desc)
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="no-referrer">
<title>{t}</title>
<meta name="description" content="{d}">
<!-- pickle-og --><meta property="og:type" content="website"><meta property="og:site_name" content="Baby Pickle"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{url}"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="{t}"><meta name="twitter:description" content="{d}"><link rel="canonical" href="{url}"><!-- /pickle-og -->
<meta name="theme-color" content="#FBF7EE">
<link rel="icon" type="image/svg+xml" href="{ICON}">
<link rel="stylesheet" href="{css}baby.css?v={V}">
'''
FOOT = '''<footer class="foot">
  <p>We collect nothing. Stars stay on this device.</p>
  <p><button class="grownup-btn" type="button" data-grownups>Grown-ups</button></p>
</footer>
'''
def game(slug, name, desc):
    return head(f"{name} · Baby Pickle", desc + " No ads, no data.", f"https://pickle-arcade.com/baby-pickle/{slug}/", "../") + f'''</head>
<body class="playing">
<header class="bar">
  <a class="brand" href="../{IX}" aria-label="Baby Pickle home">{FACE}Baby Pickle</a>
  <div class="bar-right">
    <button class="icon-btn" id="voice" type="button" aria-label="Sound and read-aloud are on" aria-pressed="true"></button>
    <a class="icon-btn" href="../{IX}" aria-label="All games"><svg viewBox="0 0 24 24" fill="none" stroke="#3E5C76" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg></a>
  </div>
</header>
<main class="wrap" id="app"></main>
<noscript><p class="wrap">This game needs JavaScript to run.</p></noscript>
{FOOT}<script src="../gate.js?v={V}"></script>
<script src="../kit.js?v={V}"></script>
<script src="../play.js?v={V}"></script>
<script src="game.js?v={V}"></script>
</body>
</html>
'''
def home():
    n = sum(len(l[4]) for l in LANES)
    lanes = ""
    for lid, name, age, emo, games in LANES:
        tiles = "\n".join(f'      <a class="tile" href="{s}/{IX}" data-key="{k}"><span class="t-ico" aria-hidden="true">{e}</span><span class="t-name">{html.escape(t)}</span><span class="t-tag">{html.escape(tag)}</span><span class="t-star"></span></a>' for s, k, t, e, tag, d in games)
        lanes += f'''  <section class="lane-box {lid}" id="{lid}" aria-labelledby="{lid}-h">
    <div class="lane-head"><div class="badge" aria-hidden="true">{emo}</div><div><h2 id="{lid}-h">{name}</h2><div class="age">{age} · {len(games)} games</div></div></div>
    <div class="tiles">
{tiles}
    </div>
  </section>
'''
    desc = f"Baby Pickle: {n} gentle, ad-free STEM games for kids 4 to 12. Counting, coding, magnets, circuits and more. We collect nothing."
    return head("Baby Pickle: STEM games for kids 4 to 12", desc, "https://pickle-arcade.com/baby-pickle/", "") + f'''<style>
  .hero {{ display: flex; align-items: center; gap: 14px; padding: 2px 0 12px; }}
  .hero svg {{ width: 92px; height: 92px; flex: 0 0 auto; }}
  .hero h1 {{ margin: 0; font-size: 34px; line-height: 1.1; }}
  .hero p {{ margin: 4px 0 0; font-size: 18px; }}
  .ages {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px; }}
  .ages a {{ text-decoration: none; text-align: center; font-weight: 800; border-radius: 18px; padding: 12px 4px; min-height: 60px; box-shadow: var(--shadow); font-size: 18px; line-height: 1.2; }}
  .ages small {{ display: block; font-size: 15px; font-weight: 700; }}
  .lane-box {{ margin-bottom: 28px; scroll-margin-top: 10px; }}
  .lane-head {{ display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }}
  .badge {{ width: 52px; height: 52px; border-radius: 17px; display: flex; align-items: center; justify-content: center; font-size: 26px; }}
  .lane-head h2 {{ margin: 0; font-size: 26px; line-height: 1.1; }}
  .age {{ font-size: 16px; font-weight: 700; }}
  .tiles {{ display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }}
  .tile {{ position: relative; background: var(--white); border-radius: 22px; box-shadow: var(--shadow); padding: 12px; text-decoration: none; color: var(--navy); display: flex; flex-direction: column; gap: 3px; min-height: 146px; }}
  .tile:active {{ transform: translateY(2px); }}
  .t-ico {{ height: 62px; border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: 36px; margin-bottom: 5px; }}
  .t-name {{ font-weight: 800; font-size: 18px; line-height: 1.15; }}
  .t-tag {{ font-size: 15px; font-weight: 600; color: #55708A; }}
  .t-star {{ position: absolute; right: 16px; top: 16px; background: var(--white); border-radius: 999px; font-size: 14px; font-weight: 800; padding: 1px 8px; }}
  .t-star:empty {{ display: none; }}
  .sprout .t-ico, .sprout .badge, .ages .a1 {{ background: #C9DDBE; }}
  .gherkin .t-ico, .gherkin .badge, .ages .a2 {{ background: #C5DFF0; }}
  .dill .t-ico, .dill .badge, .ages .a3 {{ background: #F8E8B3; }}
  .next-door {{ display: flex; align-items: center; justify-content: space-between; gap: 14px; }}
  .next-door p {{ margin: 0; font-size: 17px; }}
  @media (min-width: 620px) {{ .tiles {{ grid-template-columns: repeat(3, 1fr); }} }}
</style>
</head>
<body>
<main class="wrap">
  <section class="hero">{FACE}<div><h1>Baby Pickle</h1><p>{n} tiny science and math games. No ads.</p><p id="all-stars" style="font-weight:800"></p></div></section>
  <nav class="ages" aria-label="Pick an age"><a class="a1" href="#sprout">4 to 6<small>Sprout</small></a><a class="a2" href="#gherkin">7 to 9<small>Gherkin</small></a><a class="a3" href="#dill">10 to 12<small>Dill</small></a></nav>
{lanes}  <section class="card next-door"><p><b>Grown-ups:</b> there are puzzles for you next door at Pickle Arcade.</p><button class="act quiet" type="button" data-grownups>Go</button></section>
</main>
{FOOT}<script src="gate.js?v={V}"></script>
<script src="home.js?v={V}"></script>
</body>
</html>
'''
if __name__ == "__main__":
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "baby-pickle")
    for lane in LANES:
        for s, k, t, e, tag, d in lane[4]:
            assert os.path.exists(f"{root}/{s}/game.js"), s
            open(f"{root}/{s}/index.html", "w").write(game(s, t, d))
    open(f"{root}/index.html", "w").write(home())
    print(sum(len(l[4]) for l in LANES), "games built")
