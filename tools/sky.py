"""The home page sky: clear, cloudy, rain or snow, by day and by night, and trees that follow the season.
Every scene is the same drawing (scene.py) in other colors, so nothing moves out of place. app/sky.js picks the scene. Slow and quiet on purpose:
no lightning, nothing blinks, and it all stands still when the device asks for less motion."""
import json, os
from scene import P
SITE = "https://api.weather.gov"  # the US National Weather Service. The only address the home page may ask, and only for a city a grown-up picked
KEEP = ("sky", "ground", "sun", "cloud", "glass", "glass2")  # the ground runs into the page below, so it never changes
LAND = [k for k in P if k not in KEEP]
NIGHT, RAIN, FROST = "#2C4159", "#8399A6", "#F4F8F9"
AIR = {("clear", "day"): P["sky"], ("cloud", "day"): "#D2DBDE", ("rain", "day"): "#C2CFD5", ("snow", "day"): "#D3DDE4",
       ("clear", "night"): "#46607A", ("cloud", "night"): "#4D6173", ("rain", "night"): "#465A6A", ("snow", "night"): "#566B80"}
PUFF = {("clear", "day"): P["cloud"], ("cloud", "day"): "#E9EDED", ("rain", "day"): "#D8E0E3", ("snow", "day"): "#E9EFF2",
        ("clear", "night"): "#5B748C", ("cloud", "night"): "#61758A", ("rain", "night"): "#586D7E", ("snow", "night"): "#6B8096"}
TREES = {"spring": ("#D9B4BA", "#A9C08F"), "summer": (P["leaf"], P["near"]), "autumn": ("#CFA867", "#C08D6C"), "winter": ("#A3B3A2", "#B4C3B7")}  # the near ones, the far ones

def mix(a, b, k):
    f = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(x + (y - x) * k):02X}" for x, y in zip(f(a), f(b)))
def paint(col, kind, time, land=False):
    if kind == "snow": col = mix(col, FROST, .72 if land else .22)
    if kind == "rain": col = mix(col, RAIN, .24)
    if kind == "cloud": col = mix(col, RAIN, .08)
    return mix(col, NIGHT, .56) if time == "night" else col
def css():
    h = lambda **k: "html" + "".join(f'[data-{a}="{v}"]' for a, v in k.items())
    out = ["/* Written by tools/sky.py: the home page sky. */"]
    out += [f'.patch [fill="{P[k]}"] {{ fill: var(--c-{k}, {P[k]}); }} .patch [stroke="{P[k]}"] {{ stroke: var(--c-{k}, {P[k]}); }}' for k in LAND + ["glass", "glass2"]]
    out += ['.patch .lf { fill: var(--t1, %s); } .patch .lf[fill="%s"] { fill: var(--t2, %s); }' % (P["leaf"], P["near"], P["near"])]
    for (kind, time), air in AIR.items():
        s = h(sky=kind, time=time); v = {"air": air, "puff": PUFF[kind, time]}
        for k in LAND: v[f"c-{k}"] = paint(P[k], kind, time, k in ("far", "mid", "near", "leaf"))
        for k in ("glass", "glass2"): v[f"c-{k}"] = paint(P[k], kind, time)
        out.append(s + " { " + " ".join(f"--{k}: {x};" for k, x in v.items()) + " }")
        for season, (a, b) in TREES.items(): out.append(f'{s}[data-season="{season}"] {{ --t1: {paint(a, kind, time)}; --t2: {paint(b, kind, time)}; }}')
    return "\n".join(out) + "\n" + REST
PATH = "M4 34c-6-13 5-24 17-21C25-2 47-5 54 9c9-7 24-2 24 10 13-2 20 9 13 17-22 5-64 5-87-2z"
def sky():  # what hangs in the sky, behind the hills and the words
    return ('<div class="skies" aria-hidden="true"><i class="dots"></i><svg class="orb" viewBox="0 0 100 100"><circle class="sun" cx="50" cy="50" r="40"/><path class="moon" d="M62 12C36 15 20 36 24 60c4 22 26 34 48 28-34-5-46-46-10-76z"/></svg>'
            + "".join(f'<svg class="puff p{i}" viewBox="0 -2 100 44"><path d="{PATH}"/></svg>' for i in range(1, 7)) + "</div>")
def cities():
    out = []
    for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "cities.txt")):
        if l.startswith("#") or not l.strip(): continue
        st, cs = l.strip().split(": ", 1)
        out.append([st, [[c.rsplit(" ", 3)[0], c.rsplit(" ", 3)[1], float(c.rsplit(" ", 3)[2]), float(c.rsplit(" ", 3)[3])] for c in cs.split(", ")]])
    assert len({c[1] for s in out for c in s[1]}) == sum(len(s[1]) for s in out), "a station is in tools/cities.txt twice"
    return "/* Written by tools/build.py from tools/cities.txt: the cities a grown-up can pick, by state. City, its airport, and where that is. */\nwindow.BPCities = " + json.dumps(out, separators=(",", ":")) + ";\n"

def tile(w, h, body): return f"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}'%3E{body.replace('<', '%3C').replace('>', '%3E').replace('#', '%23')}%3C/svg%3E\")"
def drops(w, h, pts, col, l): return tile(w, h, f"<path d='{''.join(f'M{x} {y}q-1 {l / 2} -2 {l}' for x, y in pts)}' stroke='{col}' stroke-width='3' stroke-linecap='round' fill='none'/>")
def flakes(w, h, pts, col): return tile(w, h, "".join(f"<circle cx='{x}' cy='{y}' r='{r}' fill='{col}'/>" for x, y, r in pts))
R1, R2 = drops(180, 220, ((22, 18), (78, 74), (138, 34), (48, 142), (112, 170), (164, 118)), "#EEF4F6", 15), drops(150, 190, ((16, 40), (66, 12), (112, 96), (38, 124), (140, 150)), "#EEF4F6", 10)
S1, S2 = flakes(200, 240, ((24, 20, 4.2), (92, 66, 3.4), (160, 30, 4.6), (52, 132, 3.6), (128, 164, 4.4), (180, 204, 3.2), (14, 216, 3.4)), "#FBFDFD"), flakes(170, 200, ((30, 48, 2.4), (84, 14, 2.8), (140, 92, 2.4), (56, 128, 2.8), (112, 176, 2.2)), "#FBFDFD")
STARS = flakes(420, 230, ((34, 40, 2), (96, 18, 1.6), (150, 74, 2.1), (214, 30, 1.8), (262, 96, 1.2), (318, 48, 2.2), (384, 82, 1.8), (62, 118, 1.3), (188, 140, 1.4), (344, 150, 1.3), (406, 22, 1.2)), "#F0E8C9")
REST = """
.hero, .ra-nav { transition: background-color .8s, box-shadow .8s; }
.skies, .wx { position: absolute; z-index: -2; left: 50%; top: 0; bottom: 0; width: 100vw; margin-left: -50vw; overflow: hidden; pointer-events: none; }
.skies .orb { position: absolute; right: 7%; top: 34px; width: 104px; height: 104px; }
.skies .sun { fill: #F1DFA8; stroke: #F6EBC8; stroke-width: 12; }
.skies .moon { fill: #F3E9C6; }
.skies .moon, html[data-time="night"] .skies .sun, .skies .dots { display: none; }
html[data-time="night"] .skies .moon { display: block; }
html[data-time="night"] .patch .win.win { fill: #F0D690; } /* somebody is home */
.hero::after { content: ""; position: absolute; z-index: -1; left: 50%; bottom: 0; width: 100vw; height: 5px; margin-left: -50vw; background: var(--bg); } /* no thin line under a dark sky */
html[data-sky="cloud"] .skies .orb, html[data-sky="rain"] .skies .orb, html[data-sky="snow"] .skies .orb { display: none; }
html[data-time="night"][data-sky="clear"] .skies .dots { display: block; position: absolute; inset: 0; background: STARS 50% 0; opacity: .8; }
.skies .puff { position: absolute; width: 104px; height: auto; fill: var(--puff, #EAF2F4); animation: puff 64s ease-in-out infinite alternate; transition: fill .8s; }
.skies .p1 { left: 56%; top: 14px; } .skies .p2 { left: 7%; top: 62px; width: 118px; animation-duration: 80s; } .skies .p3 { right: 17%; top: 84px; width: 132px; animation-duration: 72s; }
.skies .p4 { left: 27%; top: 6px; width: 170px; animation-duration: 90s; } .skies .p5 { right: -20px; top: 26px; width: 190px; animation-duration: 84s; } .skies .p6 { left: 42%; top: 104px; width: 124px; animation-duration: 76s; }
.skies .p4, .skies .p5, .skies .p6 { display: none; }
html[data-sky="cloud"] .skies .puff, html[data-sky="rain"] .skies .puff, html[data-sky="snow"] .skies .puff { display: block; }
@keyframes puff { from { transform: translateX(-14px); } to { transform: translateX(22px); } }
.wx { z-index: -1; display: none; bottom: 22px; -webkit-mask-image: linear-gradient(#000 78%, transparent); mask-image: linear-gradient(#000 78%, transparent); }
html[data-sky="rain"] .wx, html[data-sky="snow"] .wx { display: block; }
.wx i { position: absolute; left: -40px; right: -40px; top: -240px; bottom: 0; }
html[data-sky="rain"] .wx i { opacity: .85; background: R1; animation: wx1 4.4s linear infinite; }
html[data-sky="rain"] .wx i + i { opacity: .55; background: R2; animation: wx2 5.6s linear infinite; }
html[data-sky="snow"] .wx i { background: S1; animation: wx3 17s linear infinite; }
html[data-sky="snow"] .wx i + i { opacity: .8; background: S2; animation: wx4 21s linear infinite; }
html[data-time="night"] .wx i { opacity: .5; } html[data-time="night"] .wx i + i { opacity: .32; }
html[data-time="night"][data-sky="snow"] .wx i { opacity: .8; } html[data-time="night"][data-sky="snow"] .wx i + i { opacity: .55; }
@keyframes wx1 { to { transform: translateY(220px); } } @keyframes wx2 { to { transform: translateY(190px); } }
@keyframes wx3 { 25% { transform: translate(9px, 60px); } 50% { transform: translate(0, 120px); } 75% { transform: translate(-9px, 180px); } to { transform: translateY(240px); } }
@keyframes wx4 { 25% { transform: translate(-7px, 50px); } 50% { transform: translate(0, 100px); } 75% { transform: translate(7px, 150px); } to { transform: translateY(200px); } }
html[data-season="winter"] .patch .fl, html[data-sky="snow"] .patch .fl { display: none; }
/* the words, at night and in the rain */
html[data-sky="rain"][data-time="day"] .hero h1 { color: #47703C; }
html[data-time="night"] .hero h1 { color: #CFE0B4; text-shadow: 0 .07em 0 #35506A, .07em .07em 0 #35506A, .1em .12em 0 rgba(28, 44, 62, .3); }
html[data-time="night"] .tag { color: #F6E7BE; }
html[data-time="night"] .ra-home { color: #DCEBC8; }
@media (max-width: 759px) {
  .skies .orb { right: 20px; top: 2px; width: 62px; height: 62px; }
  .skies .p1 { left: 52%; top: 4px; width: 62px; } .skies .p2 { left: -8px; top: 76px; width: 70px; } .skies .p3 { right: 14px; top: 52px; width: 76px; }
  .skies .p4 { left: 10%; top: 3px; width: 96px; } .skies .p5 { right: -30px; top: 5px; width: 112px; } .skies .p6 { left: 44%; top: 66px; width: 70px; }
  html[data-sky="clear"] .skies .p1 { left: 50%; } html[data-sky="clear"] .skies .p3 { right: 46px; top: 46px; width: 60px; }
}
@media (prefers-reduced-motion: reduce) { .skies .puff, .wx i, .wx i + i { animation: none !important; } .hero, .ra-nav { transition: none; } }
"""
for k, v in (("STARS", STARS), ("R1", R1), ("R2", R2), ("S1", S1), ("S2", S2)): REST = REST.replace(f"background: {k}", f"background: {v}")
