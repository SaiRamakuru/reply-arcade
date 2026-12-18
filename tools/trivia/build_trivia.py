#!/usr/bin/env python3
"""Pickle Arcade search pages. Rebuilds everything from the repo's own data, so it can rerun after new packs or drops.
Usage: python3 build_trivia.py REPO [ANSWERS_JSON]
  - /trivia/ hub, 82 show pages /trivia/<id>/, 7 topic hubs
  - /reel-pickle/answers/, /cricket-cards/answers/, /emoji-movie-night/answers/ (past drops only; needs ANSWERS_JSON from extract_answers.js)
  - /about/, /llms.txt, sitemap entries
Show pages keep a fixed set of 10 sample questions (lowest md5 per level), so rebuilding doesn't churn them.
"Last updated" per show comes from tools/trivia/updated.json (changes only when that show's question bank changes)."""
import datetime, glob, hashlib, html, json, os, re, sys

REPO = sys.argv[1]
ANS = json.load(open(sys.argv[2], encoding="utf-8")) if len(sys.argv) > 2 else None
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from show_about import ABOUT, INDIAN

SITE = "https://pickle-arcade.com"
TODAY = datetime.date.today().isoformat()
E = lambda s: html.escape(str(s), quote=True)


def rd(p):
    return open(os.path.join(REPO, p), encoding="utf-8").read()


def wr(p, s):
    f = os.path.join(REPO, p)
    os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, "w", encoding="utf-8").write(s)


# ---------- data ----------
FT = rd("fandom-trivia/index.html")
SHOWS = json.loads(re.search(r"const SHOWS = (\[.*?\]);\n", FT).group(1))
BYID = {s["id"]: s for s in SHOWS}
BANK = {s["id"]: json.load(open(os.path.join(REPO, "fandom-trivia/q", s["id"] + ".json"), encoding="utf-8")) for s in SHOWS}
missing = [s["id"] for s in SHOWS if s["id"] not in ABOUT]
if missing:
    print("WARNING no ABOUT line for:", missing)

upd_path = os.path.join(REPO, "tools/trivia/updated.json")
UPD = json.load(open(upd_path, encoding="utf-8")) if os.path.exists(upd_path) else {}
for sid, qs in BANK.items():
    h = hashlib.md5(json.dumps(qs, ensure_ascii=False).encode()).hexdigest()[:12]
    if UPD.get(sid, {}).get("h") != h:
        UPD[sid] = {"h": h, "d": TODAY}
os.makedirs(os.path.dirname(upd_path), exist_ok=True)
json.dump(UPD, open(upd_path, "w", encoding="utf-8"), indent=0, sort_keys=True)


def md5(s):
    return hashlib.md5(s.encode()).hexdigest()


def samples(sid):
    qs = BANK[sid]
    want = {"e": 4, "m": 4, "h": 2}
    by = {k: sorted([q for q in qs if q[5] == k], key=lambda q: md5(sid + "|" + q[0])) for k in "emh"}
    out = []
    for k, n in want.items():
        out += by[k][:n]
    if len(out) < 10:
        rest = sorted([q for q in qs if q not in out], key=lambda q: md5(sid + "|" + q[0]))
        out += rest[:10 - len(out)]
    out = sorted(out, key=lambda q: "emh".index(q[5]) * 10 + int(md5("o" + q[0])[:2], 16) / 256)
    res = []
    for q in out:
        opts = sorted(q[1:5], key=lambda o: md5(sid + q[0] + o))
        res.append({"q": q[0], "a": q[1], "opts": opts, "lvl": q[5]})
    return res


# ---------- shell (borrowed from the live pages so the look matches) ----------
HOME = rd("index.html")
PD = rd("pickle-dilemma/index.html")
FAV = re.search(r"<!-- pickle-head -->.*?\n.*?\n", PD).group(0)            # favicon + manifest lines (absolute already)
i0 = HOME.index("<!-- Fonts are self-hosted")
FONTS = HOME[i0:HOME.index("</style>", i0) + len("</style>")]
FONTS = FONTS.replace('href="fonts/', 'href="/fonts/').replace("url(fonts/", "url(/fonts/")
j0 = PD.index("<style>", PD.index("fonts.googleapis.com/css2"))
THEME = PD[j0:PD.index("</style>", j0)]                                   # open <style> with :root and shared layout
NAV = re.search(r'  <nav class="ra-nav".*?</nav>', PD, re.S).group(0).replace('href="../', 'href="/')
GOAT = '<script data-goatcounter="https://picklearcade.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>'

CSS = """
/* Trivia and answers pages */
.tv{display:flex;flex-direction:column;gap:16px;font-family:var(--f-read);font-size:16px;line-height:1.55}
.tv a{color:var(--lime)}
.tv h2{margin:10px 0 2px;font-family:var(--f-display);font-size:21px;color:var(--gold);line-height:1.25}
.tv h3{margin:6px 0 0;font-family:var(--f-display);font-size:17px;color:var(--ink)}
.tv p{margin:0}
.crumbs{font-size:13px;color:var(--muted)}.crumbs a{color:var(--muted)}
.lead{color:var(--ink)}
.native{font-size:17px;color:var(--gold)}
.play{display:block;text-align:center;font-family:var(--f-display);font-weight:700;font-size:19px;padding:14px 16px;border-radius:10px;border:3px solid var(--hard);
  background:var(--lime);color:var(--hi-ink)!important;text-decoration:none;box-shadow:inset 0 -5px 0 var(--lime-deep),0 4px 0 var(--hard)}
.qs{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px;counter-reset:q}
.qs>li{background:var(--paper);border:3px solid var(--gold);border-radius:10px;padding:12px 14px;counter-increment:q}
.qs .qt{font-weight:700;margin:0 0 8px}.qs .qt::before{content:counter(q) ". ";color:var(--gold)}
.qs ol{margin:0 0 8px;padding-left:22px;list-style:upper-alpha;color:var(--muted)}
.qs details summary{cursor:pointer;color:var(--lime);font-weight:700}
.qs details p{margin-top:6px}
.lvl{font-family:var(--f-mono);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin-left:6px}
.cards{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.cards a{display:block;height:100%;background:var(--paper);border:2px solid var(--line);border-radius:10px;padding:10px 12px;text-decoration:none;color:var(--ink)!important}
.cards a:hover{border-color:var(--lime)}.cards b{display:block;color:var(--lime);font-family:var(--f-display)}.cards span{font-size:13px;color:var(--muted)}
.az{columns:2 150px;column-gap:18px;margin:0;padding-left:18px}.az li{margin:0 0 4px;break-inside:avoid}
.tbl{width:100%;border-collapse:collapse;font-size:14.5px}
.tbl th,.tbl td{text-align:left;padding:7px 6px;border-bottom:1px solid var(--line);vertical-align:top}
.tbl th{font-family:var(--f-mono);font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
.tbl td small{display:block;color:var(--muted);font-size:12.5px}
.tblw{overflow-x:auto}
.emo{font-size:26px;line-height:1.3}
.upd{font-size:13px;color:var(--muted)}
.foot{color:var(--muted);font-size:13.5px}.foot p{margin:6px 0}
"""


def page(path, title, desc, h1a, h1b, body, ld=(), og_img="/og.png", extra_head=""):
    url = SITE + path
    img = SITE + og_img
    lds = "".join('<script type="application/ld+json">%s</script>' % json.dumps(x, ensure_ascii=False) for x in ld)
    head = "\n".join([
        "<!doctype html>", '<html lang="en">', "<head>", '<meta charset="utf-8">', FAV.rstrip("\n"),
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
        "<style>[hidden]{display:none!important}img{max-width:100%}</style>",
        "<title>%s</title>" % E(title), '<meta name="description" content="%s">' % E(desc),
        ('<!-- pickle-og --><meta property="og:type" content="website"><meta property="og:site_name" content="Pickle Arcade">'
         '<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s">'
         '<meta property="og:image" content="%s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
         '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="%s"><meta name="twitter:description" content="%s">'
         '<meta name="twitter:image" content="%s"><link rel="canonical" href="%s"><!-- /pickle-og -->') % (E(title), E(desc), url, img, E(title), E(desc), img, url),
        lds, '<meta name="theme-color" content="#1B0B2E">', extra_head, FONTS, THEME, CSS, "</style>",
        '<link rel="stylesheet" href="/ux.css?v=ux5">', "</head>"])
    foot = ('<footer class="foot"><p><a href="/trivia/">All trivia</a> · <a href="/about/">About Pickle Arcade</a> · <a href="/">All games</a></p>'
            "<p>Unofficial fan pages and games. Not affiliated with, endorsed by or connected to any studio, network, streamer, league or board. "
            "Show, film and player names belong to their owners. Spot a mistake? <a href=\"/suggest/\">Tell us</a>.</p></footer>")
    bodyh = "\n".join(["<body>", '<div class="wrap">', NAV,
                       '  <header class="mast"><h1 class="logo">%s <span class="mark">%s</span></h1></header>' % (E(h1a), E(h1b)),
                       '  <main class="tv">', body, "  </main>", foot, "</div>",
                       '<script src="/nav.js" defer></script>', GOAT, "</body>", "</html>", ""])
    return head + "\n" + bodyh


def crumbs(items):
    """items: [(name, path or None)]"""
    h = '<nav class="crumbs" aria-label="Breadcrumb">' + " › ".join(
        ('<a href="%s">%s</a>' % (p, E(n))) if p else E(n) for n, p in items) + "</nav>"
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": k + 1, "name": n, "item": SITE + (p or "")} for k, (n, p) in enumerate(items) if p or k == len(items) - 1]}
    for k, it in enumerate(ld["itemListElement"]):
        it["position"] = k + 1
    return h, ld


def title_fit(*opts):
    for t in opts:
        if len(t) <= 65:
            return t
    return opts[-1]


LVLN = {"e": "Easy", "m": "Medium", "h": "Hard"}
GENRE_ORDER = ["Drama", "Comedy", "Animation", "Anime", "Documentary", "Reality"]
NEWPATHS = []


def years_txt(s):
    y = s["years"].replace("–", " to ")
    return ("from " + y[:-4] + " onward") if y.endswith(" to ") else ("in " + y if " to " not in y else "from " + y)


def related(sid):
    s = BYID[sid]
    same = [x for x in SHOWS if x["id"] != sid and (x["genre"] == s["genre"] or (sid in INDIAN and x["id"] in INDIAN))]
    same.sort(key=lambda x: (0 if (sid in INDIAN) == (x["id"] in INDIAN) else 1, int(md5(sid + x["id"])[:6], 16)))
    return same[:4]


# ---------- show pages ----------
for s in SHOWS:
    sid, name = s["id"], s["title"]
    path = "/trivia/%s/" % sid
    sm = samples(sid)
    where, what = ABOUT.get(sid, ("a TV series", "it has a big fan following"))
    n = len(BANK[sid])
    intro = ("%s is %s that ran %s. In it, %s." % (name, where, years_txt(s), what)) if not s["years"].endswith("–") else \
            ("%s is %s that began in %s. In it, %s." % (name, where, s["years"][:4], what))
    intro2 = ("This %s trivia quiz has %d questions in the full game, from easy warm-ups to hard deep cuts. "
              "Here are 10 to try, with the answers tucked under each one. Play the full %s quiz to get a fresh question every drop and earn Pickle Points." % (name, n, name))
    title = title_fit("%s Trivia Quiz: 10 Questions and Answers · Pickle Arcade" % name, "%s Trivia Quiz: 10 Questions · Pickle Arcade" % name,
                      "%s Trivia Quiz · Pickle Arcade" % name, "%s Trivia Quiz" % name)
    desc = ("%s trivia: try 10 %s quiz questions with answers, from easy to hard, then play the full quiz free in your browser. A fresh question every drop." % (name, name))
    if len(desc) > 170:
        desc = "%s trivia: 10 %s quiz questions with answers, then play the full quiz free in your browser." % (name, name)
    cr_h, cr_ld = crumbs([("Pickle Arcade", "/"), ("Trivia", "/trivia/"), ("TV shows", "/trivia/tv-shows/"), (name + " trivia", path)])
    qli = []
    for k, q in enumerate(sm):
        qli.append('<li><p class="qt">%s<span class="lvl">%s</span></p><ol>%s</ol><details><summary>Show answer</summary><p>%s</p></details></li>'
                   % (E(q["q"]), LVLN[q["lvl"]], "".join("<li>%s</li>" % E(o) for o in q["opts"]), E(q["a"])))
    rel = related(sid)
    body = "\n".join([
        cr_h,
        '<p class="lead">%s</p>' % E(intro), "<p>%s</p>" % E(intro2),
        '<a class="play" href="/fandom-trivia/#%s">Play the full %s quiz ▸</a>' % (sid, E(name)),
        "<h2>10 %s trivia questions</h2>" % E(name),
        '<ol class="qs">%s</ol>' % "".join(qli),
        '<a class="play" href="/fandom-trivia/#%s">Play the full %s quiz ▸</a>' % (sid, E(name)),
        "<h2>More TV trivia</h2>",
        '<ul class="cards">%s<li><a href="/trivia/tv-shows/"><b>All TV shows</b><span>%d quizzes</span></a></li></ul>' % (
            "".join('<li><a href="/trivia/%s/"><b>%s</b><span>%s trivia</span></a></li>' % (r["id"], E(r["title"]), E(r["genre"])) for r in rel), len(SHOWS)),
        '<p class="upd">Last updated <time datetime="%s">%s</time>. Questions are checked against public sources.</p>' % (
            UPD[sid]["d"], datetime.date.fromisoformat(UPD[sid]["d"]).strftime("%b %-d, %Y")),
    ])
    quiz = {"@context": "https://schema.org", "@type": "Quiz", "name": "%s Trivia Quiz" % name, "about": {"@type": "TVSeries", "name": name},
            "educationalLevel": "Fan trivia", "url": SITE + path, "inLanguage": "en",
            "hasPart": [{"@type": "Question", "eduQuestionType": "Multiple choice", "text": q["q"],
                         "acceptedAnswer": {"@type": "Answer", "text": q["a"]},
                         "suggestedAnswer": [{"@type": "Answer", "text": o} for o in q["opts"] if o != q["a"]]} for q in sm]}
    og = "/og/fandom-trivia.png" if os.path.exists(os.path.join(REPO, "og/fandom-trivia.png")) else "/og.png"
    wr(path.strip("/") + "/index.html", page(path, title, desc, name.upper() if len(name) <= 16 else "TV", "TRIVIA", body, [cr_ld, quiz], og))
    NEWPATHS.append((path, UPD[sid]["d"]))


# ---------- answers data helpers ----------
def past(game, key, k):
    """last k past drops for one cinema/category, newest first"""
    if not ANS:
        return []
    return list(reversed(ANS["games"][game][key]["items"]))[:k]


def dname(n):
    return ANS["drops"][str(n)]["name"] if ANS else "#%d" % n


def show_cards(ids):
    return '<ul class="cards">%s</ul>' % "".join('<li><a href="/trivia/%s/"><b>%s</b><span>%s trivia</span></a></li>' % (
        i, E(BYID[i]["title"]), E(BYID[i]["genre"])) for i in ids)


def game_cards(items):
    return '<ul class="cards">%s</ul>' % "".join('<li><a href="%s"><b>%s</b><span>%s</span></a></li>' % (p, E(n), E(d)) for p, n, d in items)


def reel_table(code, k=8):
    rows = past("reel-pickle", code, k)
    if not rows:
        return ""
    return ('<div class="tblw"><table class="tbl"><thead><tr><th>Drop</th><th>Movie</th><th>Director · Hero</th></tr></thead><tbody>%s</tbody></table></div>' %
            "".join("<tr><td>%s</td><td>%s <small>%s</small></td><td>%s<small>%s</small></td></tr>" % (
                E(dname(r["n"])), E(r["t"]), r["y"], E(r["dir"]), E(r["hero"])) for r in rows))


def emoji_list(k_, k=6):
    rows = past("emoji-movie-night", k_, k)
    return ('<ol class="qs">%s</ol>' % "".join('<li><p class="qt"><span class="emo">%s</span></p><details><summary>Show answer</summary><p>%s (%s)</p></details></li>' % (
        E(r["c"]), E(r["t"]), r["y"]) for r in rows)) if rows else ""


def hub(path, title, desc, h1a, h1b, crumb_name, sections, native=None, native_lang=None):
    cr_h, cr_ld = crumbs([("Pickle Arcade", "/"), ("Trivia", "/trivia/"), (crumb_name, path)] if path != "/trivia/" else [("Pickle Arcade", "/"), ("Trivia", "/trivia/")])
    parts = [cr_h]
    if native:
        parts.append('<p class="native" lang="%s">%s</p>' % (native_lang, E(native)))
    parts += sections
    items = [{"@type": "ListItem", "position": k + 1, "url": SITE + "/trivia/%s/" % s["id"], "name": s["title"] + " trivia"} for k, s in enumerate(SHOWS)] if path == "/trivia/" else None
    ld = [cr_ld, {"@context": "https://schema.org", "@type": "CollectionPage", "name": title.split(" · ")[0], "url": SITE + path, "description": desc,
                  "isPartOf": {"@type": "WebSite", "name": "Pickle Arcade", "url": SITE + "/"}}]
    if items:
        ld.append({"@context": "https://schema.org", "@type": "ItemList", "name": "TV show trivia quizzes", "itemListElement": items})
    wr(path.strip("/") + "/index.html", page(path, title, desc, h1a, h1b, "\n".join(parts), ld))
    NEWPATHS.append((path, TODAY))


HUBS = [("/trivia/tv-shows/", "TV show trivia", "%d quizzes" % len(SHOWS)), ("/trivia/telugu-movies/", "Telugu movie quiz", "Tollywood"),
        ("/trivia/hindi-movies/", "Bollywood quiz", "Hindi movies"), ("/trivia/tamil-movies/", "South Indian movie quiz", "Tamil, Kannada, Malayalam"),
        ("/trivia/hollywood/", "Hollywood movie trivia", "Films and quotes"), ("/trivia/cricket/", "Cricket quiz", "Guess the cricketer"),
        ("/trivia/emoji-movie-quiz/", "Emoji movie quiz", "Guess from emoji")]
ANSW = [("/reel-pickle/answers/", "Reel Pickle answers", "Past mystery movies"), ("/cricket-cards/answers/", "Cricket Cards answers", "Past mystery players"),
        ("/emoji-movie-night/answers/", "Emoji Movie Night answers", "Past emoji puzzles")]
G = {"reel": ("/reel-pickle/", "Reel Pickle", "Guess the movie from clue tiles"), "emoji": ("/emoji-movie-night/", "Emoji Movie Night", "Guess the movie from emoji"),
     "who": ("/who-said-it/", "Who Said It?", "Famous movie lines"), "cricket": ("/cricket-cards/", "Cricket Cards", "Guess the cricketer"),
     "super": ("/super-over/", "Super Over", "Six balls, one target"), "book": ("/book-cricket/", "Pickle Book Cricket", "The back-bench classic"),
     "fandom": ("/fandom-trivia/", "Fandom Trivia", "TV show quiz"), "hol": ("/higher-or-lower/", "Higher or Lower", "Box office and more"),
     "rof": ("/real-or-fake/", "Real or Fake", "Spot the real headline")}
gc = lambda *ks: game_cards([G[k] for k in ks])

# /trivia/
az = sorted(SHOWS, key=lambda s: re.sub(r"^the ", "", s["title"].lower()))
hub("/trivia/", "Pop Culture Trivia Quizzes: TV, Movies, Cricket · Pickle Arcade",
    "Free pop culture trivia: %d TV show quizzes, Telugu, Bollywood, Tamil and Hollywood movie quizzes, an emoji movie quiz and a daily cricket quiz." % len(SHOWS),
    "POP", "TRIVIA", "Trivia", [
        '<p class="lead">Pickle Arcade is a free daily trivia arcade for TV, movies and cricket. Pick a show for its quiz, or jump into a movie or cricket game. New questions drop twice a day.</p>',
        "<h2>Pick a topic</h2>", game_cards(HUBS),
        "<h2>Trivia games</h2>", gc("fandom", "reel", "emoji", "who", "cricket", "hol"),
        "<h2>TV show trivia A to Z</h2>",
        '<ul class="az">%s</ul>' % "".join('<li><a href="/trivia/%s/">%s trivia</a></li>' % (s["id"], E(s["title"])) for s in az),
        "<h2>Answers to past drops</h2>", game_cards(ANSW)])

# /trivia/tv-shows/
secs = ['<p class="lead">TV show trivia for %d shows, from Friends and The Office to Panchayat and Taarak Mehta Ka Ooltah Chashmah. Each show has its own quiz page with 10 questions and answers to try, and the full quiz in Fandom Trivia.</p>' % len(SHOWS),
        '<a class="play" href="/fandom-trivia/">Play Fandom Trivia ▸</a>', "<h2>Indian TV shows</h2>", show_cards(INDIAN)]
for g in GENRE_ORDER:
    ids = [s["id"] for s in sorted(SHOWS, key=lambda s: s["title"]) if s["genre"] == g and s["id"] not in INDIAN]
    if ids:
        secs += ["<h2>%s</h2>" % ("Anime" if g == "Anime" else g + (" shows" if g in ("Drama", "Comedy", "Reality") else "")), show_cards(ids)]
hub("/trivia/tv-shows/", "TV Show Trivia Quizzes: %d Shows · Pickle Arcade" % len(SHOWS),
    "TV show trivia quizzes with answers: Friends, The Office, Breaking Bad, Game of Thrones, Panchayat, Taarak Mehta and %d more. Free to play." % (len(SHOWS) - 6),
    "TV SHOW", "TRIVIA", "TV shows", secs)


def movie_hub(path, title, desc, h1a, h1b, crumb, lead, reel_codes, emoji_keys, shows, native, lang, games):
    secs = ['<p class="lead">%s</p>' % E(lead), gc(*games)]
    for code in reel_codes:
        nm = ANS["games"]["reel-pickle"][code]["name"] if ANS else code
        key = ANS["games"]["reel-pickle"][code]["key"] if ANS else ""
        secs += ["<h2>Recent %s mystery movies from Reel Pickle</h2>" % E(nm),
                 "<p>These were the answers to recent drops. Today's movie is still a mystery: <a href=\"/reel-pickle/#%s\">play Reel Pickle in %s</a>.</p>" % (key, E(nm)),
                 reel_table(code)]
    for k in emoji_keys:
        nm = ANS["games"]["emoji-movie-night"][k]["name"] if ANS else k
        secs += ["<h2>%s emoji movie quiz</h2>" % E(nm), "<p>Can you name these %s films from their emoji? Answers are under each one.</p>" % E(nm),
                 emoji_list(k), '<p><a href="/emoji-movie-night/#%s">Play today\'s %s emoji movie ▸</a></p>' % (k, E(nm))]
    if shows:
        secs += ["<h2>Related TV trivia</h2>", show_cards(shows)]
    secs += ["<h2>Past answers</h2>", game_cards(ANSW)]
    hub(path, title, desc, h1a, h1b, crumb, secs, native, lang)


movie_hub("/trivia/telugu-movies/", "Telugu Movie Quiz: Guess the Tollywood Movie · Pickle Arcade",
          "Telugu movie quiz: guess the Tollywood movie from clues and emoji, see past answers, and play free daily Telugu film games on Pickle Arcade.",
          "TELUGU", "MOVIE QUIZ", "Telugu movies",
          "A Telugu movie quiz for Tollywood fans. Guess the film from clue tiles like the year, director, hero and music director in Reel Pickle, or from a string of emoji in Emoji Movie Night. New movies drop twice a day.",
          ["te"], ["telugu"], ["amrutham"], "తెలుగు సినిమా క్విజ్", "te", ("reel", "emoji"))
movie_hub("/trivia/hindi-movies/", "Bollywood Quiz: Guess the Hindi Movie · Pickle Arcade",
          "Bollywood quiz: guess the Hindi movie from clue tiles and emoji, see past answers, and play free daily Bollywood games and Hindi TV trivia.",
          "BOLLYWOOD", "QUIZ", "Hindi movies",
          "A Bollywood quiz for Hindi film fans. Guess the movie from its year, director, hero and music in Reel Pickle, or from emoji in Emoji Movie Night, then try a Hindi TV quiz. New movies drop twice a day.",
          ["hi"], ["hindi"], ["taarak-mehta", "sarabhai-vs-sarabhai", "panchayat", "scam-1992", "the-family-man"], "बॉलीवुड क्विज़", "hi", ("reel", "emoji"))
movie_hub("/trivia/tamil-movies/", "Tamil, Kannada, Malayalam Movie Quiz · Pickle Arcade",
          "South Indian movie quiz: guess Tamil, Kannada and Malayalam movies from clue tiles and emoji, with past answers. Free daily on Pickle Arcade.",
          "SOUTH", "MOVIE QUIZ", "Tamil, Kannada and Malayalam movies",
          "A movie quiz for Tamil, Kannada and Malayalam cinema. Guess the film from clue tiles in Reel Pickle, or from emoji in Emoji Movie Night. New movies drop twice a day.",
          ["ta", "kn", "ml"], ["tamil", "kannada"], [], "தமிழ் சினிமா வினாடி வினா", "ta", ("reel", "emoji"))
movie_hub("/trivia/hollywood/", "Hollywood Movie Trivia and Quotes Quiz · Pickle Arcade",
          "Hollywood movie trivia: guess the film from clue tiles and emoji, name who said famous movie quotes, and see past answers. Free daily games.",
          "MOVIE", "TRIVIA", "Hollywood",
          "Movie trivia for Hollywood fans. Guess the film from clue tiles in Reel Pickle or from emoji in Emoji Movie Night, match famous lines in Who Said It?, and test box office hunches in Higher or Lower.",
          ["en"], ["hollywood"], [], None, None, ("reel", "emoji", "who", "hol"))

# cricket hub
csecs = ['<p class="lead">A daily cricket quiz: guess the mystery cricketer from stat tiles in Cricket Cards, men\'s and women\'s internationals, then chase a target in Super Over or flip pages in Pickle Book Cricket.</p>',
         gc("cricket", "super", "book")]
for code in (["m", "w"] if ANS else []):
    c = ANS["games"]["cricket-cards"][code]
    rows = past("cricket-cards", code, 8)
    csecs += ["<h2>Recent mystery cricketers: %s</h2>" % ("men's internationals" if code == "m" else "women's internationals"),
              '<div class="tblw"><table class="tbl"><thead><tr><th>Drop</th><th>Player</th><th>Country · Role</th></tr></thead><tbody>%s</tbody></table></div>' %
              "".join("<tr><td>%s</td><td>%s<small>%s to %s</small></td><td>%s<small>%s</small></td></tr>" % (E(dname(r["n"])), E(r["t"]), r["y0"], r["y1"], E(r["cty"]), E(r["role"])) for r in rows)]
csecs += ['<p>Today\'s cricketer is still a mystery: <a href="/cricket-cards/">play Cricket Cards ▸</a></p>', "<h2>Past answers</h2>", game_cards(ANSW)]
hub("/trivia/cricket/", "Cricket Quiz: Guess the Cricketer Daily · Pickle Arcade",
    "Cricket quiz: guess the mystery cricketer from stats, men's and women's internationals, see past answers, and play free cricket games on Pickle Arcade.",
    "CRICKET", "QUIZ", "Cricket", csecs)

# emoji hub
esecs = ['<p class="lead">An emoji movie quiz across Hollywood, Hindi, Telugu, Tamil and Kannada films. Each puzzle is a movie told in emoji. Answers are hidden under each one, and a new movie drops twice a day in Emoji Movie Night.</p>',
         '<a class="play" href="/emoji-movie-night/">Play Emoji Movie Night ▸</a>']
for k in (["hollywood", "hindi", "telugu", "tamil", "kannada"] if ANS else []):
    nm = ANS["games"]["emoji-movie-night"][k]["name"]
    esecs += ["<h2>%s</h2>" % E(nm + (" movies" if k != "hollywood" else "")), emoji_list(k, 4)]
esecs += ["<h2>Past answers</h2>", game_cards(ANSW)]
hub("/trivia/emoji-movie-quiz/", "Emoji Movie Quiz: Guess the Movie from Emoji · Pickle Arcade",
    "Emoji movie quiz: guess Hollywood, Bollywood, Telugu, Tamil and Kannada movies from emoji, with answers. A new emoji movie puzzle drops twice a day.",
    "EMOJI", "MOVIE QUIZ", "Emoji movie quiz", esecs)


# ---------- answers pages ----------
def answers_page(game, path, title, desc, h1a, h1b, gname, gpath, cats, cell, colhead):
    if not ANS:
        return
    cur = ANS["current_drop"]
    groups = {}
    for n in range(cur - 1, 0, -1):
        groups.setdefault(ANS["drops"][str(n)]["date"], []).append(n)
    keys = list(ANS["games"][game].keys())
    byn = {k: {r["n"]: r for r in ANS["games"][game][k]["items"]} for k in keys}
    rows = []
    for d, ns in groups.items():
        rows.append("<h2>%s</h2>" % E(d))
        for n in ns:
            rows.append('<h3>%s</h3><div class="tblw"><table class="tbl"><thead><tr><th>%s</th><th>%s</th></tr></thead><tbody>%s</tbody></table></div>' % (
                E(ANS["drops"][str(n)]["name"].split(" · ")[0] + " drop #%d" % n), cats, colhead,
                "".join("<tr><td>%s</td><td>%s</td></tr>" % (E(ANS["games"][game][k]["name"]), cell(byn[k][n])) for k in keys)))
    cr_h, cr_ld = crumbs([("Pickle Arcade", "/"), (gname, gpath), ("Answers", path)])
    body = "\n".join([cr_h,
                      '<p class="lead">Answers to every past %s drop, newest first. The latest drop is left out, so <a href="%s">today\'s puzzle</a> is still yours to solve. A new drop lands at 11:30 AM and 8:30 PM US Eastern.</p>' % (E(gname), gpath),
                      '<a class="play" href="%s">Play today\'s %s ▸</a>' % (gpath, E(gname))] + rows +
                     ['<p class="upd">Updated <time datetime="%s">%s</time>.</p>' % (ANS["built_at"][:10], E(ANS["built_at"][:10]))])
    ld = [cr_ld, {"@context": "https://schema.org", "@type": "WebPage", "name": title.split(" · ")[0], "url": SITE + path, "description": desc,
                  "dateModified": ANS["built_at"][:10]}]
    wr(path.strip("/") + "/index.html", page(path, title, desc, h1a, h1b, body, ld, "/og/%s.png" % gpath.strip("/") if os.path.exists(os.path.join(REPO, "og/%s.png" % gpath.strip("/"))) else "/og.png"))
    NEWPATHS.append((path, ANS["built_at"][:10]))


answers_page("reel-pickle", "/reel-pickle/answers/", "Reel Pickle Answers: Every Past Movie · Pickle Arcade",
             "Reel Pickle answers for every past drop: the Telugu, Hindi, Tamil, Kannada, Malayalam and Hollywood mystery movies, newest first. Today's stays secret.",
             "REEL PICKLE", "ANSWERS", "Reel Pickle", "/reel-pickle/", "Cinema",
             lambda r: "%s <small>%s · %s · %s</small>" % (E(r["t"]), r["y"], E(r["dir"]), E(r["hero"])), "Movie")
answers_page("cricket-cards", "/cricket-cards/answers/", "Cricket Cards Answers: Every Past Cricketer · Pickle Arcade",
             "Cricket Cards answers for every past drop: the men's and women's mystery cricketers, newest first. Today's player stays secret.",
             "CRICKET CARDS", "ANSWERS", "Cricket Cards", "/cricket-cards/", "Category",
             lambda r: "%s <small>%s · %s</small>" % (E(r["t"]), E(r["cty"]), E(r["role"])), "Player")
answers_page("emoji-movie-night", "/emoji-movie-night/answers/", "Emoji Movie Night Answers: Every Past Movie · Pickle Arcade",
             "Emoji Movie Night answers for every past drop: the emoji and the movie for Hollywood, Hindi, Telugu, Tamil and Kannada. Today's stays secret.",
             "EMOJI MOVIES", "ANSWERS", "Emoji Movie Night", "/emoji-movie-night/", "Cinema",
             lambda r: '<span class="emo">%s</span><br>%s <small>%s</small>' % (E(r["c"]), E(r["t"]), r["y"]), "Emoji and movie")

# ---------- about ----------
ab_cr, ab_ld = crumbs([("Pickle Arcade", "/"), ("About", "/about/")])
org = {"@context": "https://schema.org", "@type": "Organization", "@id": SITE + "/#org", "name": "Pickle Arcade", "url": SITE + "/",
       "logo": SITE + "/favicon-192.png", "description": "Free daily browser games and pop culture trivia.",
       "location": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": "Austin", "addressRegion": "TX", "addressCountry": "US"}},
       "sameAs": ["https://x.com/picklearcadeHQ", "https://www.reddit.com/r/picklearcade/"]}
about_body = "\n".join([ab_cr,
    '<p class="lead">Pickle Arcade is a free arcade of quick daily games and pop culture trivia that you play in your browser. No app, no sign-up. Get into a pickle in two minutes.</p>',
    "<h2>What you can play</h2>",
    "<p>Movie games like Reel Pickle and Emoji Movie Night cover Telugu, Hindi, Tamil, Kannada, Malayalam and Hollywood films. Fandom Trivia has quizzes for %d TV shows. Cricket Cards, Super Over and Book Cricket are for cricket fans, and there are quick puzzle and arcade games too.</p>" % len(SHOWS),
    "<h2>How drops work</h2>",
    "<p>New puzzles drop twice a day, at 11:30 AM and 8:30 PM US Eastern. Everyone gets the same puzzle in a drop, so you can compare with friends. Earlier drops stay open for practice, and past answers are listed on each game's answers page.</p>",
    "<h2>Pickle Points</h2>",
    "<p>Finish a game during the current drop to earn 2 Pickle Points, once per drop and up to 20 a day across the arcade. Invite a friend for 50 more. Spend points on stickers and more in the <a href=\"/shop/\">Pickle Shop</a>.</p>",
    "<h2>Who makes it</h2>",
    "<p>Made by the Pickle Arcade team in Austin, Texas. Got an idea for a game, or spotted a mistake in a question? <a href=\"/suggest/\">Tell us here</a>.</p>",
    "<h2>Fan games</h2>",
    "<p>Pickle Arcade's movie, TV and cricket games are unofficial fan games. They are not affiliated with, endorsed by or connected to any studio, network, streamer, league or cricket board, and we don't use official posters or logos. Names belong to their owners.</p>",
    '<p><a href="https://x.com/picklearcadeHQ" rel="noopener">@picklearcadeHQ on X</a> · <a href="https://www.reddit.com/r/picklearcade/" rel="noopener">r/picklearcade on Reddit</a></p>'])
wr("about/index.html", page("/about/", "About Pickle Arcade: Free Daily Games and Trivia", "Pickle Arcade is a free arcade of daily browser games and pop culture trivia, made in Austin, Texas. How drops, Pickle Points and our fan games work.",
                            "ABOUT", "PICKLE ARCADE", about_body, [ab_ld, org]))
NEWPATHS.append(("/about/", TODAY))

# ---------- llms.txt ----------
llms = ["# Pickle Arcade", "", "> Free daily browser games and pop culture trivia: TV show quizzes, Telugu, Hindi, Tamil, Kannada, Malayalam and Hollywood movie games, and cricket quizzes. New puzzles drop twice a day at 11:30 AM and 8:30 PM US Eastern. No app or sign-up.", "",
        "## Trivia", "- [All trivia](%s/trivia/): hub for every quiz" % SITE] + \
       ["- [%s](%s%s): %s" % (n, SITE, p, d) for p, n, d in HUBS] + ["", "## Games"] + \
       ["- [%s](%s%s): %s" % (n, SITE, p, d) for p, n, d in [G[k] for k in ("reel", "emoji", "fandom", "who", "cricket", "hol", "rof", "super", "book")]] + \
       ["", "## Answers to past drops"] + ["- [%s](%s%s): %s" % (n, SITE, p, d) for p, n, d in ANSW] + \
       ["", "## About", "- [About Pickle Arcade](%s/about/)" % SITE, ""]
wr("llms.txt", "\n".join(llms))

# ---------- sitemap ----------
sm = rd("sitemap.xml")
for p, d in NEWPATHS:
    loc = SITE + p
    if "<loc>%s</loc>" % loc in sm:
        sm = re.sub(r"(<loc>%s</loc><lastmod>)[^<]*(</lastmod>)" % re.escape(loc), r"\g<1>%s\g<2>" % d, sm)
    else:
        sm = sm.replace("</urlset>", "  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n</urlset>" % (loc, d))
wr("sitemap.xml", sm)

# keep the build tools next to the pages they build, so the daily workflow can rerun them
os.makedirs(os.path.join(REPO, "tools/trivia"), exist_ok=True)
for f in ("build_trivia.py", "show_about.py", "extract_answers.js"):
    src = os.path.join(HERE, f)
    if os.path.abspath(src) != os.path.abspath(os.path.join(REPO, "tools/trivia", f)):
        open(os.path.join(REPO, "tools/trivia", f), "w", encoding="utf-8").write(open(src, encoding="utf-8").read())
print("built", len(NEWPATHS), "pages; shows", len(SHOWS), "; current drop", ANS["current_drop"] if ANS else None)
