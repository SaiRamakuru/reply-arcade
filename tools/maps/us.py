"""Writes app/usmap.js: the 50 US states from Natural Earth (public domain), already laid flat with Alaska and Hawaii tucked in the corner.
us.json comes from ne_50m_admin_1_states_provinces:
  mapshaper s50.json -filter 'iso_a2=="US" && postal!="DC"' -each 'id=postal,n=name' -filter-fields id,n -clean -simplify weighted 9% keep-shapes -filter-islands min-area=1500km2 -proj albersusa -o us.json format=topojson quantization=3000"""
import json, os
from shapely.geometry import Polygon
H = os.path.dirname(os.path.abspath(__file__)); t = json.load(open("us.json")); s, o = t["transform"]["scale"], t["transform"]["translate"]
def arc(i):
    x = y = 0; out = []
    for dx, dy in t["arcs"][i if i >= 0 else ~i]: x += dx; y += dy; out.append((x * s[0] + o[0], y * s[1] + o[1]))
    return out if i >= 0 else out[::-1]
R = {"NE": "ME NH VT MA RI CT NY NJ PA MD DE", "SE": "WV VA KY TN NC SC GA FL AL MS AR LA", "MW": "OH MI IN IL WI MN IA MO ND SD NE KS", "SW": "TX OK NM AZ", "W": "CO WY MT ID UT NV CA OR WA AK HI"}
CAP = dict(p.split("=") for p in "AL=Montgomery;AK=Juneau;AZ=Phoenix;AR=Little Rock;CA=Sacramento;CO=Denver;CT=Hartford;DE=Dover;FL=Tallahassee;GA=Atlanta;HI=Honolulu;ID=Boise;IL=Springfield;IN=Indianapolis;IA=Des Moines;KS=Topeka;KY=Frankfort;LA=Baton Rouge;ME=Augusta;MD=Annapolis;MA=Boston;MI=Lansing;MN=Saint Paul;MS=Jackson;MO=Jefferson City;MT=Helena;NE=Lincoln;NV=Carson City;NH=Concord;NJ=Trenton;NM=Santa Fe;NY=Albany;NC=Raleigh;ND=Bismarck;OH=Columbus;OK=Oklahoma City;OR=Salem;PA=Harrisburg;RI=Providence;SC=Columbia;SD=Pierre;TN=Nashville;TX=Austin;UT=Salt Lake City;VT=Montpelier;VA=Richmond;WA=Olympia;WV=Charleston;WI=Madison;WY=Cheyenne".split(";"))
reg = {k: r for r, l in R.items() for k in l.split()}; G = {}
for g in list(t["objects"].values())[0]["geometries"]:
    P = []
    for poly in ([g["arcs"]] if g["type"] == "Polygon" else g["arcs"]):
        pts = []
        for i in poly[0]: a = arc(i); pts += a[1:] if pts else a
        P.append(pts)
    G[g["properties"]["id"]] = (g["properties"]["n"], P)
assert len(G) == 50 == len(reg) == len(CAP), (len(G), len(reg), len(CAP))
xs = [p[0] for n, P in G.values() for r in P for p in r]; ys = [p[1] for n, P in G.values() for r in P for p in r]; k = 1000 / (max(xs) - min(xs)); fx = lambda p: (round((p[0] - min(xs)) * k), round((max(ys) - p[1]) * k))
out = {}
for i, (n, P) in sorted(G.items()):
    big = max((Polygon(r) for r in P), key=lambda q: q.area); c = big.representative_point() if not big.contains(big.centroid) else big.centroid
    out[i] = [n, reg[i], CAP[i], *fx((c.x, c.y)), "".join("M" + "L".join(f"{x} {y}" for x, y in map(fx, r[:-1])) + "z" for r in P)]
h = round((max(ys) - min(ys)) * k)
js = '''/* Baby Pickle US map: the 50 states from Natural Earth (public domain). Made by tools/maps/us.py.
   BP.us.list: [{ id, name, region, cap, at: [x, y], d }] in a box BP.us.w wide and BP.us.h tall */
(function () {
  "use strict";
  const S = %s;
  window.BP.us = { w: 1000, h: %d, REGION: { NE: "Northeast", SE: "Southeast", MW: "Midwest", SW: "Southwest", W: "West" }, list: Object.keys(S).map(id => ({ id, name: S[id][0], region: S[id][1], cap: S[id][2], at: [S[id][3], S[id][4]], d: S[id][5] })) };
})();
''' % (json.dumps(out, separators=(",", ":")), h)
open(H + "/../../app/usmap.js", "w").write(js); print(len(js), h)
