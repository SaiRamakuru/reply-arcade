"""The pickle patch: Baby Pickle's own place. Flat cut-paper shapes, no outlines, so the characters stand out in front of it."""
P = {"sky": "#D3E3EA", "far": "#BFD4CC", "mid": "#AFC9AC", "near": "#9DBB90", "leaf": "#7F9F73", "ground": "#EDF1E4",
     "sun": "#F1DFA8", "cloud": "#EAF2F4", "brick": "#D9A38C", "brick2": "#C48C76", "glass": "#C5DBE4", "glass2": "#AECBD8", "sand": "#E3CC9C", "wood": "#B99A7C", "plum": "#A996B5", "ink": "#4B6678", "cream": "#FBF8EE"}
def p(d, c, o=""): return f'<path d="{d}" fill="{P.get(c, c)}"{o}/>'
def c(x, y, r, f, o=""): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{P.get(f, f)}"{o}/>'
def at(x, y, s, body, rot=0): return f'<g transform="translate({x} {y}) scale({s}){f" rotate({rot})" if rot else ""}">{body}</g>'
def line(d, col, w, o=""): return f'<path d="{d}" fill="none" stroke="{P.get(col, col)}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{o}/>'
def cloud(): return p("M4 34c-6-13 5-24 17-21C25-2 47-5 54 9c9-7 24-2 24 10 13-2 20 9 13 17-22 5-64 5-87-2z", "cloud")
def house(lid, wall, wall2):  # a jar somebody lives in. Feet at 0,0
    return (p("M-31-66c1-7 6-9 9-10h45c4 1 8 4 9 10 3 20 3 44-1 61-1 4-4 6-8 6h-45c-5 0-8-2-9-6-4-18-4-42 0-61z", wall)
        + p("M8-76h15c4 1 8 4 9 10 3 20 3 44-1 61-1 4-4 6-8 6H9c6-20 7-55-1-77z", wall2)
        + p("M-29-90c0-3 2-5 5-5 16-2 32-2 49 0 3 0 5 2 5 5l-1 12c-18 3-38 3-57 0z", lid)
        + p("M-10 1c-1-12-1-20 0-27 1-9 16-9 18 0 1 8 1 16 0 27z", "wood") + c(4, -12, 1.8, "sand")
        + p("M-23-58c4-1 9-1 13 0 1 4 1 9 0 13-4 1-9 1-13 0-1-4-1-9 0-13z", "cream") + p("M10-58c4-1 9-1 13 0 1 4 1 9 0 13-4 1-9 1-13 0-1-4-1-9 0-13z", "cream")
        + line("M-16.500-58v13M-23-51.500h13M16.500-58v13M10-51.500h13", "ink", 1.4, ' opacity=".45"'))
def flower(f="sand", mid="wood", h=46):
    return line(f"M0 0c-2-14 2-28 0-{h}", "leaf", 3.4) + p(f"M0-{h*.34:.0f}c-11 1-15-6-16-11 9-2 15 3 16 11zM0-{h*.52:.0f}c10 0 14-6 15-11-9-1-14 3-15 11z", "leaf") + "".join(f'<ellipse cx="0" cy="-10" rx="4.600" ry="8" fill="{P[f]}" transform="translate(0 -{h}) rotate({a})"/>' for a in range(0, 360, 45)) + c(0, -h, 6, mid)
def tree(col="mid", dark="leaf"): return line("M0 0c1-12-1-22 0-34M0-16c5-4 8-7 10-12", "wood", 5) + p("M-27-38c-7-13 3-25 13-25 3-13 24-15 29-2 12-1 20 12 13 23-3 11-16 13-25 9-10 6-25 4-30-5z", dark)
def mill():  # a little windmill
    sail = "".join(f'<g transform="translate(0 -84) rotate({a})">' + p("M-2-6l4-1 7-34c-5-3-9-3-13-1z", "cream") + line("M0 0v-42", "wood", 2.4) + "</g>" for a in (24, 114, 204, 294))
    return p("M-17 0c3-28 5-54 7-78 6-5 14-5 20 0 2 24 4 50 8 78z", "brick") + p("M4-81l6 3c2 24 4 50 8 78H7C9-28 8-56 4-81z", "brick2") + p("M-13-76c2-13 8-19 14-19s11 7 13 19c-9 2-18 2-27 0z", "plum") + p("M-6 0c-1-14 0-20 1-21 2-3 9-3 10 0 1 2 2 9 1 21z", "wood") + c(0, -52, 4.600, "cream") + sail + c(0, -84, 4, "wood")
def scope():  # a telescope on three legs
    return line("M0-30L-15 0M0-30L14 0M0-30v31", "wood", 3.6) + f'<g transform="translate(0 -34) rotate(-28)">' + p("M-24-6c14-2 26-3 40-3v18c-14 0-26-1-40-3z", "plum") + p("M16-12c5-1 10-1 14 0v24c-4 1-9 1-14 0z", "sand") + p("M-31-4h8v8h-8z", "ink") + "</g>"
def fence(n): return "".join(p(f"M{i*24}-30l6-6 6 6 1 31h-13z", "cream") for i in range(n)) + p(f"M-6-22h{n*24}v5H-6zM-6-9h{n*24}v5H-6z", "cream")
def kite(): return line("M0 0c-14 22 12 38-4 62-8 14 4 26-4 40", "cream", 2) + p("M0-34L22-6 2 24-20-4z", "brick") + p("M0-34L22-6 1-5z", "sand") + p("M1-5l1 29-22-28z", "plum")
def rows():  # a planted patch, running down the hill
    return "".join(line(f"M{-60+i*30} 0c{(i-2)*5} 16 {(i-2)*11} 30 {(i-2)*18} 48", "leaf", 5, ' opacity=".5"') for i in range(5)) + "".join(at(-60 + i*30 + (i-2)*(4 + r*8), 8 + r*18, .5 + r*.12, p("M0 2c-12 0-14-9-13-13 8-1 13 4 13 13zM0 2c11 0 14-8 14-13-9-1-14 4-14 13z", "leaf")) for i in range(5) for r in range(2))
def scene(hero=True):
    s = f'<rect width="1440" height="430" fill="{P["sky"]}"/>' + c(1246, 226, 62, "sun") + at(120, 26, 1.25, cloud()) + at(640, 44, .95, cloud()) + at(1300, 60, 1.05, cloud())
    s += p("M0 330c90-44 190-52 290-26 96-40 210-50 320-16 110-42 250-46 350-6 130-46 300-52 480 6v110H0z", "far")
    s += at(205, 292, .5, tree(dark="near")) + at(232, 294, .4, tree(dark="near")) + at(1010, 280, .5, tree(dark="near")) + at(1120, 268, .42, tree(dark="near"))
    s += p("M0 372c120-40 240-34 372-8 130-30 262-34 398 2 120-32 236-32 356-4 110-24 212-24 314 2v60H0z", "mid")
    s += at(92, 356, .86, house("brick", "glass", "glass2")) + at(158, 356, .66, house("sand", "glass", "glass2")) + at(238, 362, .74, tree())
    s += at(392, 372, .72, house("plum", "glass", "glass2")) + at(446, 374, .62, fence(4)) + at(626, 368, .56, scope()) + at(552, 366, .5, mill()) + at(872, 362, .62, tree()) + at(1004, 366, .7, house("sand", "glass", "glass2")) + at(1352, 358, .92, house("brick", "glass", "glass2")) + at(1286, 362, .7, house("plum", "glass", "glass2")) + at(1410, 366, .8, tree())
    s += p("M0 408c150-26 300-22 460-4 160-20 330-18 500 2 170-18 330-16 480 2v36H0z", "near")
    s += at(560, 396, 1, rows()) + at(30, 414, .8, flower()) + at(56, 420, .62, flower("brick", "wood", 40)) + at(330, 410, .66, flower("sand", "wood", 42)) + at(352, 412, .54, flower("plum", "sand", 38)) + at(716, 412, .66, flower()) + at(738, 416, .5, flower("brick", "wood", 40)) + at(1186, 412, .82, flower()) + at(1212, 416, .62, flower("plum", "sand", 42))
    s += p("M0 446c40-7 88-10 130-5 70 9 120 4 190-1 86-6 150 7 236 5 82-2 146-13 230-7 90 7 150 9 236 3 84-6 160-8 240 0 64 6 120 6 178 1v18H0z", "ground")
    return s
def hills():  # the foot of every page: the same patch, further down the road
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 190">' + p("M0 78c120-40 240-34 372-8 130-30 262-34 398 2 120-32 236-32 356-4 110-24 212-24 314 10v112H0z", "far")
        + at(110, 84, .62, tree(dark="near")) + at(1236, 74, .5, tree(dark="near")) + at(860, 78, .72, house("sand", "glass", "glass2")) + at(914, 82, .56, house("plum", "glass", "glass2")) + at(330, 74, .56, mill())
        + p("M0 122c150-26 300-22 460-4 160-20 330-18 500 2 170-18 330-16 480 2v70H0z", "mid") + at(600, 122, .8, fence(5)) + at(196, 116, .7, flower()) + at(220, 120, .54, flower("plum", "sand", 40)) + at(1060, 118, .7, flower("brick", "wood", 42)) + at(1082, 120, .52, flower())
        + p("M0 156c130-14 280-16 420-4 170-14 340-12 500 0 180-14 350-12 520 4v36H0z", "near") + "</svg>")
