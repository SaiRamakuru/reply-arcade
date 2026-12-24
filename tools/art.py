"""Our own little drawings: one per game tile, plus the app icon. All on a 120 x 72 board."""
import math
N = "#3E5C76"; SAGE = "#A9C79A"; DEEP = "#7FA372"; SKY = "#A8CFE8"; BUT = "#F6DE8D"; COR = "#F2B8A0"; RED = "#D9776C"; LIL = "#CCBFDD"; TAN = "#C9A98A"; W = "#fff"; GR = "#A7B1B8"
def st(w=3): return f'stroke="{N}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
def pk(x, y, h, rot=0, c=SAGE, mouth="smile"):  # a pickle with its middle at x,y
    s = h / 58
    m = {"smile": '<path d="M27 32q5 5 10 0" fill="none"/>', "wow": f'<circle cx="32" cy="34" r="3" fill="{N}"/>', "sleep": '<path d="M29 34h6" fill="none"/>'}[mouth]
    e = f'<path d="M23 24q3 3 6 0M35 24q3 3 6 0" fill="none" stroke="{N}" stroke-width="2.6"/>' if mouth == "sleep" else f'<circle cx="26" cy="24" r="2.8" fill="{N}"/><circle cx="38" cy="24" r="2.8" fill="{N}"/>'
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s:.3f}) translate(-32 -33)"><rect x="17" y="6" width="30" height="54" rx="15" fill="{c}" stroke="{N}" stroke-width="{min(6, 2.6/s):.1f}"/><circle cx="25" cy="46" r="2" fill="{DEEP}"/><circle cx="38" cy="50" r="2" fill="{DEEP}"/>{e}<g stroke="{N}" stroke-width="2.6" stroke-linecap="round">{m}</g><circle cx="21.500" cy="30" r="2.6" fill="{COR}"/><circle cx="42.500" cy="30" r="2.6" fill="{COR}"/></g>'
def jar(x, y, w, h, fill="#EEF6FA"):
    return f'<path d="M{x} {y+8}h{w}v{h-16}q0 8-8 8h-{w-16}q-8 0-8-8z" fill="{fill}" {st()}/><rect x="{x-3}" y="{y}" width="{w+6}" height="9" rx="4" fill="{COR}" {st()}/>'
def txt(x, y, t, s=18, c=N): return f'<text x="{x}" y="{y}" text-anchor="middle" font-size="{s}" font-weight="800" fill="{c}">{t}</text>'
def circ(x, y, r, f, w=3): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {st(w)}/>'
def rect(x, y, w, h, r, f, sw=3): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {st(sw)}/>'
def path(d, f="none", w=3): return f'<path d="{d}" fill="{f}" {st(w)}/>'
ART = {
 "pickle-jar-count": jar(42, 6, 50, 60) + pk(56, 48, 26) + pk(78, 48, 26) + pk(67, 28, 24) + pk(24, 46, 30, -14),
 "brine-bubbles": circ(30, 44, 15, W) + txt(30, 50, 1) + circ(60, 24, 15, W) + txt(60, 30, 2) + circ(92, 42, 15, W) + txt(92, 48, 3) + circ(60, 58, 5, SKY, 2.5) + circ(82, 14, 4, SKY, 2.5),
 "pickle-paint-lab": circ(42, 28, 17, RED) + circ(78, 28, 17, BUT) + f'<path d="M60 11a17 17 0 0 0-1 34 17 17 0 0 0 1-34z" fill="none"/>' + path("M34 48h52q-2 18-26 18T34 48z", "#E9A25F"),
 "pickle-bus": rect(16, 12, 88, 42, 9, BUT) + "".join(rect(23 + k*20, 19, 15, 17, 4, W, 2.5) for k in range(4)) + pk(30.5, 28, 15) + pk(70.5, 28, 15) + circ(36, 55, 9, GR) + circ(84, 55, 9, GR),
 "dill-dentist": path("M24 14q36-12 72 0 8 44-36 50-44-6-36-50z", RED) + "".join(rect(34 + k*13.5, 20, 11, 14, 3, W, 2.5) for k in range(4)) + "".join(rect(40.5 + k*13.5, 40, 11, 13, 3, W, 2.5) for k in range(3)) + path("M38 26q4-3 5 2t-4 1z", TAN, 0),
 "pickle-shape-builder": path("M22 62V34l22-18 22 18v28z", "none", 2.5).replace('/>', ' stroke-dasharray="4 5"/>') + rect(72, 40, 24, 24, 3, SKY) + path("M70 30l14-20 14 20z", COR) + circ(44, 46, 9, BUT),
 "dress-the-dill": pk(60, 39, 58) + path("M44 20q2-17 16-17t16 17z", RED) + rect(41, 17, 38, 7, 3.5, W) + circ(60, 3.5, 3.5, W, 2.5) + "".join(path(f"M{x} {y-6}v12M{x-5} {y-3}l10 6M{x+5} {y-3}l-10 6", "none", 2.5).replace(N, "#fff") for x, y in ((18, 22), (102, 20), (24, 52), (98, 50))),
 "pickle-pattern-train": path("M4 60h112", "none", 3) + rect(8, 32, 24, 20, 4, SAGE) + rect(8, 18, 13, 16, 3, COR) + circ(15, 54, 5, BUT, 2.5) + circ(27, 54, 5, BUT, 2.5) + "".join(path(f"M{x} 28v18q0 6 6 6h10q6 0 6-6V28", W) + circ(x + 6, 55, 3, N, 1) + circ(x + 16, 55, 3, N, 1) for x in (38, 65, 92)) + circ(49, 40, 6, COR, 2.5) + rect(70, 34, 12, 12, 2, SKY, 2.5) + circ(103, 40, 6, COR, 2.5),
 "float-or-sink": path("M18 30h84v20q0 16-16 16H34q-16 0-16-16z", SKY) + path("M12 26h96", "none", 5) + path("M40 26q-2-14 10-14 0-8 8-8 9 0 9 9l5 1-5 4q-1 8-9 8z", BUT) + circ(59, 11, 1.6, N, 1) + circ(82, 56, 6, GR, 2.5),
 "pickle-pizza": circ(60, 36, 30, "#D99A5B") + circ(60, 36, 25, "#F6E3A5", 2) + path("M60 11v50M38.500 48.500l43-25M38.500 23.500l43 25", "none", 2.5) + "".join(circ(x, y, 4.2, SAGE, 2) for x, y in ((67, 20), (53, 20), (44, 36), (76, 36))),
 "gherkin-grand-ramp": path("M8 62V22l56 40z", COR) + path("M4 62h112", "none", 3.5) + path("M98 60V24", "none", 3) + path("M98 24l-18 7 18 7z", BUT) + f'<g transform="translate(30 32) rotate(35)">' + pk(0, -14, 22) + path("M-13-9H13l-3 9h-20z", SKY) + circ(-7, 2, 4, W, 2.5) + circ(7, 2, 4, W, 2.5) + "</g>",
 "stack-a-pickle": path("M10 66h100", "none", 4) + rect(38, 50, 46, 14, 3, SKY) + rect(44, 35, 42, 14, 3, COR) + rect(36, 20, 40, 14, 3, BUT) + pk(57, 10, 18),
 "bridge-the-brine": path("M0 72V44h26v28z", TAN) + path("M94 72V44h26v28z", TAN) + path("M28 62q8-6 16 0t16 0 16 0 16 0v10H28z", SAGE, 2) + rect(56, 44, 8, 26, 1, TAN) + rect(20, 36, 41, 8, 2, "#E2C08F") + rect(61, 36, 39, 8, 2, "#E2C08F") + rect(40, 15, 28, 17, 5, SKY) + path("M68 20h9l6 7v5H68z", SKY) + circ(48, 33, 4.5, W, 2.5) + circ(74, 33, 4.5, W, 2.5),
 "robot-pickle-path": rect(12, 16, 46, 46, 5, W) + path("M27.500 16v46M43 16v46M12 31.500h46M12 47h46", "none", 1.5) + pk(35, 39, 24) + path("M70 38h26M86 26l12 12-12 12", "none", 7),
 "gherkin-hop": f'<ellipse cx="28" cy="54" rx="21" ry="11" fill="#8DB87A" {st()}/>' + txt(28, 60, 6, 16) + f'<ellipse cx="92" cy="46" rx="21" ry="11" fill="#8DB87A" {st()}/>' + txt(92, 52, 12, 16) + path("M36 34q22-30 44-8", "none", 2.5).replace('/>', ' stroke-dasharray="2 7"/>') + pk(58, 20, 28, 18),
 "gherkin-magnet-pier": path("M34 10v22a26 26 0 0 0 52 0V10H70v22a10 10 0 0 1-20 0V10z", RED) + path("M34 10h16v10H34zM70 10h16v10H70z", W) + path("M42 62h36", "none", 5) + path("M20 20l-8-4M20 32h-9M100 20l8-4M100 32h9", "none", 3),
 "gherkin-garden": path("M42 46h36l-5 22H47z", COR) + path("M60 46V24", "none", 3.5) + path("M60 38q-16 2-18-12 16-2 18 12zM60 34q14 0 17-13-15-1-17 13z", SAGE) + circ(60, 15, 8, BUT) + circ(100, 18, 9, BUT) + path("M100 3v3M100 30v3M85 18h3M112 18h3", "none", 2.5),
 "pickle-chimes": "".join(jar(x, 24, 20, 42) + f'<rect x="{x+2}" y="{66-h}" width="16" height="{h-3}" rx="4" fill="{c}"/>' for x, h, c in ((18, 14, BUT), (50, 22, SKY), (82, 29, LIL))) + path("M40 14V4l12-2v10", "none", 2.5) + circ(37, 14, 3.5, N, 1) + circ(49, 12, 3.5, N, 1) + path("M78 14V5", "none", 2.5) + circ(75, 14, 3.5, N, 1),
 "pickle-patch": rect(22, 6, 76, 60, 8, TAN) + "".join(rect(28 + c*17, 11 + r*17.5, 14, 14.5, 3, "#E4EFDC", 0) + pk(35 + c*17, 18.2 + r*17.5, 13) for r in range(3) for c in range(4)),
 "circuit-pickle": path("M32 20h56v36H32z", "none", 4) + rect(20, 26, 24, 26, 4, BUT) + txt(32, 38, "+", 15) + txt(32, 50, "−", 15) + circ(88, 36, 14, "#FFF3C4") + path("M82 38l3-6 3 7 3-7 3 6", "none", 2.5) + path("M88 14v-6M107 24l5-4M107 48l5 4", "none", 3),
 "pickle-orbit": f'<rect x="-90" y="-20" width="300" height="112" fill="#3E5C76"/>' + circ(58, 42, 16, COR) + path("M47 38q11 7 22 0", "none", 2.5) + f'<path d="M16 58Q30 4 74 12q20 5 26 18" fill="none" stroke="{BUT}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>' + circ(102, 38, 9, BUT, 2) + f'<g transform="translate(20 50) rotate(25)"><path d="M0-15q9 8 7 22h-14q-2-14 7-22z" fill="{SAGE}" stroke="#fff" stroke-width="2.5"/><path d="M-6 9h12l-3 7h-6z" fill="{RED}"/><circle cy="-2" r="3" fill="#fff"/></g>' + "".join(f'<circle cx="{x}" cy="{y}" r="1.6" fill="#fff"/>' for x, y in ((90, 10), (108, 60), (36, 14), (84, 62), (10, 24))),
 "brine-flow": f'<rect x="-90" y="-20" width="300" height="112" fill="#D9B98C"/>' + f'<path d="M14 0h40v14H40v14h26v14h20v18H70V56H52V42H26V14H14z" fill="#7DB37A"/>' + rect(68, 52, 34, 26, 4, "#EEF6FA") + f'<rect x="71" y="60" width="28" height="12" fill="#7DB37A"/>' + "".join(rect(x, y, 13, 13, 2, GR, 2.5) for x, y in ((80, 10), (94, 10), (12, 44), (94, 28))),
 "laser-jar": f'<rect x="-90" y="-20" width="300" height="112" fill="#4F7392"/>' + f'<path d="M-90 54H38V20h44" fill="none" stroke="#F6E3A5" stroke-width="5" stroke-linejoin="bevel"/>' + "".join(f'<path d="{d}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>' for d in ("M29 63l18-18", "M29 29l18-18")) + jar(80, 6, 24, 34) + pk(92, 28, 18),
 "loop-de-dill": path("M42 20H78a16 16 0 0 1 0 32H42a16 16 0 0 1 0-32", "none", 7) + path("M58 8L42 20l16 12", "none", 7) + pk(66, 36, 24),
 "pickle-molecules": path("M60 40L30 56M60 40l30 16", "none", 5) + circ(60, 32, 19, COR) + txt(60, 39, "O", 20) + circ(28, 54, 13, W) + txt(28, 60, "H", 16) + circ(92, 54, 13, W) + txt(92, 60, "H", 16),
 "mystery-jar": path("M60 14v46M44 64h32M28 16h64", "none", 4) + path("M28 16L14 42h28zM92 16L78 42h28z", "none", 2) + path("M10 42h36q-4 10-18 10T10 42z", COR) + path("M74 42h36q-4 10-18 10T74 42z", COR) + rect(19, 22, 18, 19, 4, SAGE) + txt(28, 37, "?", 15) + rect(79, 29, 12, 12, 3, SKY, 2.5) + rect(93, 29, 12, 12, 3, SKY, 2.5) + rect(86, 16, 12, 12, 3, SKY, 2.5),
 "crack-the-jar": "".join(rect(14 + k*32, 22, 28, 28, 6, W) for k in range(3)) + pk(28, 36, 22) + path("M60 26l3 6.500 7 .8-5 5 1.200 7-6.200-3.500-6.200 3.500 1.200-7-5-5 7-.8z", BUT, 2.5) + txt(92, 44, "?", 22) + circ(28, 60, 4, DEEP, 2) + circ(60, 60, 4, BUT, 2) + circ(92, 60, 4, W, 2),
 "pickle-ripple-tank": f'<rect x="-90" y="-20" width="300" height="112" fill="#CFE4F2"/>' + "".join(f'<circle cx="{x}" cy="18" r="{r}" fill="none" stroke="#7FB2D4" stroke-width="3.5"/>' for x in (40, 80) for r in (13, 25, 37, 49)) + circ(40, 18, 5, BUT) + circ(80, 18, 5, BUT) + pk(60, 50, 32, 14, mouth="sleep"),
}
BG = {"pickle-orbit": 1, "brine-flow": 1, "laser-jar": 1, "pickle-ripple-tank": 1}  # these paint right to the edge of the tile
def tile(slug):
    return f'<svg viewBox="0 0 120 72" aria-hidden="true">{ART[slug]}</svg>'
BABY = f'''<path d="M32 8q-2-8 5-10 8-1 9 5-6 6-14 5z" fill="{DEEP}" stroke="{N}" stroke-width="2.6" stroke-linejoin="round"/><path d="M31 8c11-.7 18.500 6 20.300 17 1.500 9.500 1.200 17-.6 23.500C48.500 57.500 42 62 32 62s-17-5-19-14c-1.700-8-1.500-17 .2-25C15 13.500 21.500 8.600 31 8z" fill="{SAGE}" stroke="{N}" stroke-width="3" stroke-linejoin="round"/><path d="M18 24c-1.800 7-1.600 14 0 20" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="29" r="4" fill="{N}"/><circle cx="40" cy="29" r="4" fill="{N}"/><circle cx="25.500" cy="27.500" r="1.300" fill="#fff"/><circle cx="41.500" cy="27.500" r="1.300" fill="#fff"/><path d="M26 38q6 6.500 12 0" fill="none" stroke="{N}" stroke-width="3" stroke-linecap="round"/><circle cx="18.500" cy="36.500" r="3.200" fill="{COR}"/><circle cx="45.500" cy="36.500" r="3.200" fill="{COR}"/><circle cx="26" cy="52" r="1.700" fill="{DEEP}"/><circle cx="37" cy="54" r="1.700" fill="{DEEP}"/><circle cx="21" cy="17" r="1.700" fill="{DEEP}"/>'''
def face(): return f'<svg viewBox="4 -6 56 72" aria-hidden="true">{BABY}</svg>'
def star(cls): return f'<svg class="spark {cls}" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.400 6.600L19 10l-6.600 2.400L10 19l-2.400-6.600L1 10l6.600-2.400z" fill="{BUT}"/></svg>'
GOLD, CREAM, EAR, RED = "#E8C48A", "#F7E6C6", "#D2A264", "#C4544A"  # the puppy's coat, and the leash
_i = lambda w: f'stroke="{N}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
_CU = f'fill="none" stroke="{EAR}" stroke-width="3" stroke-linecap="round"'
def curls(cx, cy, rx, ry, n, bump, rot=0, a0=0):  # a fluffy outline: n soft bumps round an oval
    p=[]; 
    for k in range(n+1):
        a=a0+2*math.pi*k/n; x=rx*math.cos(a); y=ry*math.sin(a); r=math.radians(rot); p.append((cx+x*math.cos(r)-y*math.sin(r), cy+x*math.sin(r)+y*math.cos(r)))
    d=f"M{p[0][0]:.1f} {p[0][1]:.1f}"
    for a,b in zip(p,p[1:]):
        L=math.hypot(b[0]-a[0],b[1]-a[1]); d+=f"A{L*bump:.1f} {L*bump:.1f} 0 0 1 {b[0]:.1f} {b[1]:.1f}"
    return d+"z"
def puppy(P=None):  # feet on y=0, the middle at x=0, looking out, body to the left
    P = P or {}
    r = lambda k, ox, oy: f' transform="rotate({P[k]:.2f} {ox} {oy})"' if k in P else ""
    leg = lambda x, y, h, k, far: f'<g transform="translate({x} {y})"><g class="pup-{k}"{r(k, 0, 0)}><path d="M0 0v{h}" fill="none" stroke="{N}" stroke-width="21" stroke-linecap="round"/><path d="M0 0v{h}" fill="none" stroke="{EAR if far else GOLD}" stroke-width="11" stroke-linecap="round"/></g></g>'
    ear = lambda x, k, a: f'<g class="pup-{k}"{r(k, x, -82)}><path d="{curls(x + (-9 if a > 0 else 9), -66, 11, 20, 9, .62, a)}" fill="{EAR}" {_i(5)}/></g>'
    return (f'<g class="pup-tail"{r("tail", -47, -42)}><path d="{curls(-54, -58, 9, 17, 9, .6, -28)}" fill="{GOLD}" {_i(5)}/></g>'
      + leg(-26, -28, 17, "back", 1) + leg(12, -28, 17, "front", 1)
      + f'<path d="{curls(-14, -38, 38, 21, 13, .6)}" fill="{GOLD}" {_i(5)}/><path d="M-34 -48q5-5 10 0t9 3M-32 -31q5 4 10 0" {_CU}/>'
      + leg(-38, -26, 15, "back", 0) + leg(2, -26, 15, "front", 0)
      + f'<path d="M2 -42Q22 -26 44 -42" fill="none" stroke="{N}" stroke-width="14" stroke-linecap="round"/><path d="M2 -42Q22 -26 44 -42" fill="none" stroke="{RED}" stroke-width="6.500" stroke-linecap="round"/>'
      + f'<g class="pup-head"{r("head", 22, -44)}><path d="{curls(22, -70, 32, 27, 12, .6, 0, .2)}" fill="{GOLD}" {_i(5)}/>' + ear(-4, "earl", 14) + ear(48, "earr", -14)
      + f'<path d="M10 -90q4-6 9-2 4-6 9 0 6-3 7 3" {_CU}/><ellipse cx="22" cy="-58" rx="16" ry="12" fill="{CREAM}"/>'
      f'<circle cx="11" cy="-72" r="4.800" fill="{N}"/><circle cx="33" cy="-72" r="4.800" fill="{N}"/><circle cx="12.600" cy="-73.700" r="1.700" fill="#fff"/><circle cx="34.600" cy="-73.700" r="1.700" fill="#fff"/>'
      f'<path d="M15.500 -65q6.500-3.300 13 0 0 6-6.500 7.500-6.500-1.500-6.500-7.500z" fill="{N}"/><path d="M22 -58v3M22 -55q-5 5-9 1M22 -55q5 5 9 1" fill="none" {_i(2.8)}/><path d="M18.500 -52q3.500 2 7 0 .5 7-3.500 7t-3.500-7z" fill="#E08E7C" {_i(2)}/></g>')
GX, GY, HX, HY, CX, CY = -2, 222, 98, 152, 36, 181  # the puppy's spot, the hand, the ring on the collar
def hero(P=None):  # Baby Pickle walking a small goldendoodle. P is one moment of the hop, for a picture; on the site look.css moves it
    P = P or {}
    lift, sq = P.get("lift", 0), P.get("sq", 1)
    pup = f' transform="translate(0 {-lift:.2f}) scale({2 - sq:.4f} {sq:.4f})"'
    dy = -(lift + (GY - CY) * (sq - 1)); a = math.atan(dy / (CX - HX))
    lea = f' transform="skewY({math.degrees(a):.3f})"'
    sh = 1 - lift / 60
    limb = lambda d, w=22, v=13, c=SAGE: f'<path d="{d}" fill="none" stroke="{N}" stroke-width="{w}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{c}" stroke-width="{v}" stroke-linecap="round"/>'
    LEA = f"M{HX} {HY}C{HX - 6} {HY + 34} {CX + 22} {CY + 16} {CX} {CY}"
    return f'''<svg class="mascot" viewBox="-78 -6 344 244" role="img" aria-label="Baby Pickle, walking a small goldendoodle puppy on a red leash">
<ellipse cx="168" cy="224" rx="62" ry="8" fill="{N}" opacity=".16"/><g transform="translate({GX - 6} 224)"><g class="pup-shade" transform="scale({sh:.3f} 1)"><ellipse rx="52" ry="7" fill="{N}" opacity=".16"/></g></g>
{limb("M148 188v22")}{limb("M188 188v22")}<path d="M133 222q-3-15 13-15t16 15zM174 222q0-15 16-15t13 15z" fill="{BUT}" {_i(5)}/>
{limb("M212 148q30-2 34-36")}
<g transform="translate(168 107) scale(3.05) translate(-32 -33)">{BABY.replace('stroke-width="3" stroke-linejoin', 'stroke-width="2.1" stroke-linejoin')}</g>
<g transform="translate({GX} {GY})"><g class="pup-hop"{pup}>{puppy(P)}</g></g>
<g transform="translate({HX} {HY})"><g class="pup-leash"{lea}><g transform="translate({-HX} {-HY})"><path d="{LEA}" fill="none" stroke="{N}" stroke-width="10.500" stroke-linecap="round"/><path d="{LEA}" fill="none" stroke="{RED}" stroke-width="5" stroke-linecap="round"/></g></g></g>
{limb(f"M124 138q-6 14-{124 - HX - 2} {HY - 138}")}</svg>''' + "".join(star(c) for c in "abcd")
def bez(x1,y1,x2,y2):
    def f(t):
        lo,hi=0,1
        for _ in range(30):
            m=(lo+hi)/2; x=3*m*(1-m)**2*x1+3*m*m*(1-m)*x2+m**3
            if x<t: lo=m
            else: hi=m
        return 3*m*(1-m)**2*y1+3*m*m*(1-m)*y2+m**3
    return f
EASE={"io":(.45,0,.55,1),"up":(.2,.6,.4,1),"down":(.6,0,.8,.4)}
LEN=3.2
# two happy hops, then a rest. Each step: seconds, the ease into it, then the pose: lift, squash, ears out, legs, head
UP=dict(lift=30,sq=1.04,ear=24,leg=28,head=-3); DOWN=dict(lift=0,sq=.9,ear=-3,leg=0,head=2); REST=dict(lift=0,sq=1,ear=0,leg=0,head=0)
HOP=[(0,"io",REST),(.16,"io",DOWN),(.40,"up",UP),(.62,"down",DOWN),(.86,"up",{**UP,"lift":24,"ear":20,"leg":24}),(1.06,"down",{**DOWN,"sq":.92}),(1.30,"io",REST),(LEN,"io",REST)]
WAG=.32
def pose(t):
    t%=LEN
    for (a,_,p),(b,e,q) in zip(HOP,HOP[1:]):
        if t<=b:
            k=bez(*EASE[e])((t-a)/(b-a)); v={n:p[n]+(q[n]-p[n])*k for n in p}; break
    w=t/WAG; k=abs((w%2)-1); k=bez(*EASE["io"])(k); tail=-9+18*k
    return dict(lift=v["lift"],sq=v["sq"],earl=v["ear"],earr=-v["ear"],front=-v["leg"],back=v["leg"],head=v["head"],tail=tail)
def css():  # the same hop for look.css
    y = lambda v: -(v["lift"] + (GY - CY) * (v["sq"] - 1))
    def keys(name, f):
        out = []
        for k, (t, _, v) in enumerate(HOP):
            e = EASE[HOP[k + 1][1]] if k + 1 < len(HOP) else None
            out.append(f"{t / LEN * 100:.2f}% {{ transform: {f(v)};" + (f" animation-timing-function: cubic-bezier({', '.join(map(str, e))});" if e else "") + " }")
        return f"@keyframes {name} {{ " + " ".join(out) + " }"
    parts = [("pup-hop", "0 0", lambda v: f"translateY({-v['lift']}px) scale({2 - v['sq']:.3g}, {v['sq']})"), ("pup-leash", "0 0", lambda v: f"skewY({math.degrees(math.atan(y(v) / (CX - HX))):.2f}deg)"),
      ("pup-shade", "0 0", lambda v: f"scaleX({1 - v['lift'] / 60:.3g})"), ("pup-earl", "-4px -82px", lambda v: f"rotate({v['ear']}deg)"), ("pup-earr", "48px -82px", lambda v: f"rotate({-v['ear']}deg)"),
      ("pup-head", "22px -44px", lambda v: f"rotate({v['head']}deg)")]
    o = [f".{n} {{ transform-origin: {at}; animation: {n} {LEN}s infinite; }}\n" + keys(n, f) for n, at, f in parts]
    for n, sg in (("back", 1), ("front", -1)): o.append(keys("pup-" + n, lambda v: f"rotate({sg * v['leg']}deg)"))
    o.append("".join(f".pup-{n} {{ animation: pup-{n} {LEN}s infinite; }} " for n in ("back", "front")).strip())
    o.append(f".pup-tail {{ transform-origin: -47px -42px; animation: pup-tail {WAG}s ease-in-out infinite alternate; }}\n@keyframes pup-tail {{ from {{ transform: rotate(9deg); }} to {{ transform: rotate(-9deg); }} }}")
    return "\n".join(o)
def age(k):  # a small drawing for each age: a sprout, a gherkin, a head of dill
    return '<svg class="age" viewBox="0 0 32 32" aria-hidden="true">' + {
      "sprout": f'<path d="M16 29c-1-8 0-12 .5-17" fill="none" stroke="{DEEP}" stroke-width="3" stroke-linecap="round"/><path d="M16 14C6 15 3 8 3 3c8-1 13 3 13 11zM17 12c0-7 5-10 12-9 0 6-4 10-12 9z" fill="{SAGE}"/>',
      "gherkin": f'<path d="M6 21C3 14 11 5 19 5c8-1 12 6 8 12-5 8-18 12-21 4z" fill="{SAGE}"/><path d="M11 18c2-4 5-6 9-7" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.600" stroke-linecap="round"/><circle cx="21" cy="17" r="1.500" fill="{DEEP}"/><circle cx="15" cy="21" r="1.500" fill="{DEEP}"/><path d="M25 6c2-3 4-3 5-4" stroke="{DEEP}" stroke-width="2.600" stroke-linecap="round"/>',
      "dill": f'<path d="M16 30V17M16 18L6 9M16 18l10-9M16 18V7M16 18l-5-10M16 18l5-10" fill="none" stroke="{DEEP}" stroke-width="2.400" stroke-linecap="round"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="2.900" fill="#DDBE78"/>' for x, y in ((6, 9), (11, 6), (16, 5), (21, 6), (26, 9)))}[k] + "</svg>"
def dock(k):  # the three pictures in the bottom bar
    return '<svg viewBox="0 0 32 28" aria-hidden="true">' + {
      "home": f'<path d="M7 10c0-2 1-3 3-3h12c2 0 3 1 3 3 1 5 1 9 0 14 0 2-1 3-3 3H10c-2 0-3-1-3-3-1-5-1-9 0-14z" fill="{SKY}"/><path d="M7 3.500C7 2 8 1.500 9 1.500c5-.5 9-.5 14 0 1 0 2 .5 2 2V7c-6 1-12 1-18 0z" fill="{COR}"/><path d="M13 27c-.5-4-.5-7 0-9 .5-3 5.500-3 6 0 .5 2 .5 5 0 9z" fill="{N}"/>',
      "games": f'<path d="M4.500 3.500c0-1.200.8-2 2-2 2.300-.3 4.700-.3 7 0 1.200 0 2 .8 2 2 .3 2 .3 5 0 7 0 1.200-.8 2-2 2-2.300.3-4.700.3-7 0-1.200 0-2-.8-2-2-.3-2-.3-5 0-7z" fill="{SKY}"/><circle cx="23" cy="7" r="5.800" fill="{COR}"/><path d="M9.200 15.800c.6-1 1.800-1 2.400 0 1.800 2.700 3.200 5.400 4.300 8.200.5 1.300-.2 2.300-1.500 2.400-2.700.3-5.300.3-8 0-1.300-.1-2-1.100-1.500-2.400 1.100-2.800 2.500-5.500 4.300-8.200z" fill="{BUT}"/><path d="M18 17.500c0-1.200.8-2 2-2 2-.3 4.300-.3 6.300 0 1.200 0 2 .8 2 2 .3 2 .3 4.700 0 6.700 0 1.200-.8 2-2 2-2 .3-4.300.3-6.300 0-1.200 0-2-.8-2-2-.3-2-.3-4.700 0-6.700z" fill="{SAGE}"/>',
      "stars": f'<path d="M16 1.500c1.500 2.600 2.600 5 3.400 7.200 2.700.1 5.300.4 8.100 1-1.700 2.300-3.600 4.300-5.600 6 .7 2.700 1.200 5.400 1.300 8.300-2.600-.9-5-2.100-7.200-3.600-2.200 1.500-4.600 2.700-7.200 3.600.1-2.900.6-5.600 1.300-8.300-2-1.700-3.900-3.700-5.600-6 2.800-.6 5.400-.9 8.100-1 .8-2.200 1.900-4.600 3.400-7.200z" fill="#F0CF72" stroke="#D3AE4C" stroke-width="1.600" stroke-linejoin="round"/>'}[k] + "</svg>"
def icon(pad=0):  # the app icon: Baby Pickle with a leaf curl. pad makes room for a phone's own icon shape
    s = 1 - pad
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="{SKY}"/><circle cx="256" cy="620" r="250" fill="#DCEBF5"/><g transform="translate(256 268) rotate(-7) scale({6.7*s:.2f}) translate(-32 -33)">{BABY}</g></svg>'''
