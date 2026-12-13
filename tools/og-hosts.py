# Share cards (1200x630) with each game's pickle host. Run: python3 -I og.py <out dir>
import sys
from PIL import Image, ImageDraw, ImageFont
F = "/mnt/project-files/brag-output/work/fonts/"
OUT = sys.argv[1]
W, H = 1200, 630
G = [  # slug, title lines, tagline, host
 ("real-or-fake", ["REAL OR", "FAKE"], "Spot the real weird headline.", "dilly"),
 ("higher-or-lower", ["HIGHER OR", "LOWER"], "Which number is bigger?", "dilly"),
 ("who-said-it", ["WHO", "SAID IT?"], "Famous movie lines. Who said them?", "dilly"),
 ("reel-pickle", ["REEL", "PICKLE"], "Guess the mystery movie from clues.", "ravi"),
 ("emoji-movie-night", ["EMOJI", "MOVIE NIGHT"], "Guess the movie from its emoji.", "ravi"),
 ("pickle-jars", ["PICKLE", "JARS"], "Sort 16 films into 4 jars.", "dylan"),
 ("fandom-trivia", ["FANDOM", "TRIVIA"], "Ten questions on a show you love.", "dylan"),
 ("dunesday", ["DUNESDAY", "BRINE-OFF"], "Dune and Avengers release week trivia.", "gerry"),
 ("pickle-wrapped", ["PICKLE", "WRAPPED"], "2026 in 34 bite-size drops.", "gerry"),
 ("pickle-dilemma", ["PICKLE", "DILEMMA"], "Pick one. See how everyone voted.", "gerry"),
 ("cricket-cards", ["CRICKET", "CARDS"], "Guess the mystery cricketer.", "vince"),
 ("football-cards", ["FOOTBALL", "CARDS"], "Guess the mystery footballer.", "vince"),
 ("basketball-cards", ["BASKETBALL", "CARDS"], "Guess the mystery player.", "vince"),
 ("gridiron-cards", ["GRIDIRON", "CARDS"], "Guess the mystery pro football player.", "vince"),
 ("baseball-cards", ["BASEBALL", "CARDS"], "Guess the mystery baseball player.", "vince"),
 ("tennis-cards", ["TENNIS", "CARDS"], "Guess the mystery tennis player.", "vince"),
 ("grand-prix-cards", ["GRAND PRIX", "CARDS"], "Guess the mystery driver.", "vince"),
 ("dill-drive", ["DILL", "DRIVE"], "An endless pickle road trip.", "vince"),
 ("pickle-airport", ["PICKLE", "AIRPORT"], "Real flights over JFK, as pickles.", "pip"),
 ("pickle-tv", ["PICKLE", "TV"], "Eight pickles talk movies, live.", "hallie"),
]
NAME = {"dilly": "Dilly", "ravi": "Ravi", "dylan": "Dylan", "gerry": "Gerry", "vince": "Vince", "pip": "Pip", "hallie": "Hallie"}
px = lambda s: ImageFont.truetype(F + "PressStart2P.ttf", s)
body = ImageFont.truetype(F + "Atkinson.ttf", 36)
small = ImageFont.truetype(F + "Atkinson.ttf", 26)
url = px(24)
cut = {}
def host(k):
    if k not in cut:
        im = Image.open(f"/home/claude/pk/cut/{k}.png").convert("RGBA")
        im = im.crop(im.split()[3].point(lambda v: 255 if v > 16 else 0).getbbox())
        h = 470; w = round(im.width * h / im.height)
        if w > 400: w = 400; h = round(im.height * w / im.width)
        cut[k] = im.resize((w, h), Image.LANCZOS)
    return cut[k]
for slug, lines, tag, hk in G:
    im = Image.new("RGB", (W, H), "#1B0B2E"); d = ImageDraw.Draw(im)
    for x in range(-H, W, 56): d.polygon([(x, 0), (x + 28, 0), (x + 28 + H, H), (x + H, H)], fill="#22103F")
    d.rectangle([40, 40, W - 40, H - 40], outline="#FFC83D", width=10)
    d.text((100, 92), "PICKLE ARCADE", font=px(20), fill="#A3E635")
    size = 58
    while size > 30 and max(d.textlength(l, font=px(size)) for l in lines) > 600: size -= 2
    f = px(size); y = 150
    for i, l in enumerate(lines):
        c = "#A3E635" if i == 0 else "#FFC83D"
        d.text((106, y + 6), l, font=f, fill="#0B0414"); d.text((100, y), l, font=f, fill=c); y += size + 26
    bf = body; bs = 36
    while d.textlength(tag, font=bf) > 620: bs -= 2; bf = ImageFont.truetype(F + "Atkinson.ttf", bs)
    d.text((100, y + 26), tag, font=bf, fill="#F6F1FF")
    d.text((100, y + 76), "Free to play in your browser", font=small, fill="#C9BCE6")
    d.rectangle([94, 500, 94 + 452, 548], fill="#A3E635")
    d.text((108, 512), "pickle-arcade.com", font=url, fill="#1B0B2E")
    p = host(hk)
    cx = 965; x0 = cx - p.width // 2; y0 = H - 50 - p.height
    im.paste(p, (x0, y0), p)
    # name tag
    t = "Hosted by " + NAME[hk]; tw = d.textlength(t, font=small)
    d.rounded_rectangle([cx - tw / 2 - 14, 62, cx + tw / 2 + 14, 104], radius=10, fill="#2C1650", outline="#FFC83D", width=3)
    d.text((cx - tw / 2, 68), t, font=small, fill="#F6F1FF")
    im.save(f"{OUT}/{slug}.png", optimize=True)
    print(slug, end=" ")
