# makes app/worldmap.data (inside worldmap.js) from Natural Earth (public domain): the US view of the world, and India's own view for phones set to India
# Run in a folder that holds: c_usa.shp and c_ind.shp (ne_10m_admin_0_countries_usa and _ind), made into t_usa.json and t_ind.json by
#   mapshaper c_usa.shp -each "id=ADM0_A3" -filter-fields id -simplify weighted 1.4% keep-shapes -filter-islands min-area=900km2 -clean -o t_usa.json format=topojson quantization=20000
# t.csv (the same file as a table) and pp.json (ne_10m_populated_places_simple). All from github.com/nvkelso/natural-earth-vector
import json, csv, os
from shapely.geometry import shape, Polygon, MultiPolygon, box, mapping
from shapely.ops import unary_union
def topo(f):
    t = json.load(open(f)); o = list(t["objects"].values())[0]["geometries"]; return t, {g["properties"]["id"]: ([g["arcs"]] if g["type"] == "Polygon" else g["arcs"]) for g in o if g.get("arcs")}
T, G = topo("t_usa.json"); TI, GI = topo("t_ind.json")
def arc(t, i):
    a = t["arcs"][i if i >= 0 else ~i]; x = y = 0; out = []
    for dx, dy in a: x += dx; y += dy; out.append((x, y))
    return out if i >= 0 else out[::-1]
def ll(t, p): s, o = t["transform"]["scale"], t["transform"]["translate"]; return (p[0] * s[0] + o[0], p[1] * s[1] + o[1])
def rings(t, geo): # list of polygons, each list of rings in quantized units
    out = []
    for poly in geo:
        P = []
        for r in poly:
            pts = []
            for i in r: a = arc(t, i); pts += a[1:] if pts else a
            P.append(pts)
        out.append(P)
    return out
def geom(t, geo): return unary_union([Polygon([ll(t, p) for p in P[0]], [[ll(t, p) for p in h] for h in P[1:] if len(h) > 3]).buffer(0) for P in rings(t, geo) if len(P[0]) > 3])
meta = {x["ADM0_A3"]: x for x in csv.DictReader(open("t.csv"))}
un = ["SDS" if u == "SSD" else u for u in open(os.path.dirname(os.path.abspath(__file__)) + "/un.txt").read().split()]
NAME = {"USA": "United States", "GBR": "United Kingdom", "COD": "DR Congo", "COG": "Congo", "CIV": "Ivory Coast", "PRK": "North Korea", "KOR": "South Korea", "BIH": "Bosnia and Herzegovina", "CAF": "Central African Republic", "DOM": "Dominican Republic", "SWZ": "Eswatini", "GNQ": "Equatorial Guinea", "SDS": "South Sudan", "ATG": "Antigua and Barbuda", "SLB": "Solomon Islands", "MHL": "Marshall Islands", "VCT": "Saint Vincent and the Grenadines", "CPV": "Cape Verde"}
CONT = {"North America": "na", "South America": "sa", "Europe": "eu", "Asia": "as", "Africa": "af", "Oceania": "oc", "Antarctica": "an"}
FIX = {"SYC": "af", "MUS": "af", "MDV": "as", "ATF": "an", "HMD": "an", "SGS": "an", "IOT": "as", "SHN": "af", "CLP": "na", "PGA": "as", "SCR": "as"}
caps = {}
for f in json.load(open("pp.json"))["features"]:
    q = f["properties"]
    if q.get("adm0cap") == 1: caps[(q["adm0_a3"], q["nameascii"])] = [round(v, 1) for v in f["geometry"]["coordinates"]]
# capitals the games ask about: only ones that are settled and have one seat
CAP = """ARG Buenos Aires;AUS Canberra;AUT Vienna;BEL Brussels;BGD Dhaka;BRA Brasilia=Brasília;BGR Sofia;KHM Phnom Penh;CAN Ottawa;CHL Santiago;CHN Beijing;COL Bogota=Bogotá;CRI San Jose=San José;HRV Zagreb;CUB Havana;CZE Prague;DNK Kobenhavn=Copenhagen;ECU Quito;EGY Cairo;ETH Addis Ababa;FIN Helsinki;FRA Paris;DEU Berlin;GHA Accra;GRC Athens;HUN Budapest;ISL Reykjavik=Reykjavík;IND New Delhi;IRN Tehran;IRQ Baghdad;IRL Dublin;ITA Rome;JAM Kingston;JPN Tokyo;JOR Amman;KAZ Astana;KEN Nairobi;KOR Seoul;KWT Kuwait City;LAO Vientiane;MDG Antananarivo;MYS Kuala Lumpur;MEX Mexico City;MNG Ulaanbaatar;MAR Rabat;MOZ Maputo;NAM Windhoek;NPL Kathmandu;NLD Amsterdam;NZL Wellington;NGA Abuja;NOR Oslo;OMN Muscat;PAK Islamabad;PAN Panama City;PER Lima;PHL Manila;POL Warsaw;PRT Lisbon;QAT Doha;ROU Bucharest;RUS Moscow;SAU Riyadh;SEN Dakar;SRB Belgrade;ESP Madrid;SWE Stockholm;CHE Bern;THA Bangkok;TUN Tunis;TUR Ankara;UGA Kampala;UKR Kiev=Kyiv;ARE Abu Dhabi;GBR London;USA Washington, D.C.;URY Montevideo;VEN Caracas;VNM Hanoi;ZMB Lusaka;ZWE Harare""".split(";")
C = {}
for c in CAP:
    i, n = c[:3], c[4:]; ne, say = (n.split("=") + [n])[:2] if "=" in n else (n, n); C[i] = [say, *caps[(i, ne)]]
info = {}
for i in un:
    m = meta[i]; k = FIX.get(i) or CONT[m["CONTINENT"]]
    info[i] = [NAME.get(i, m["NAME"] if "." not in m["NAME"] else m["NAME_LONG"]), k, round(float(m["LABEL_X"]), 1), round(float(m["LABEL_Y"]), 1)] + (C.get(i) or [])
other = {i: FIX.get(i) or CONT.get(meta[i]["CONTINENT"], "oc") for i in G if i not in info}
# India's view: only the countries whose shape differs from the US view there
diff = {}
for i in ("IND", "PAK", "CHN"):
    diff[i] = [[[v for p in r for v in p] for r in P] for P in rings(TI, GI[i])]
def delta(l):
    out = []; x = y = 0
    for k in range(0, len(l), 2): out += [l[k] - x, l[k + 1] - y]; x, y = l[k], l[k + 1]
    return out
ind = {i: [[delta(r) for r in P] for P in g] for i, g in diff.items()}
# the seven continents as single shapes, much simpler
parts = {k: [] for k in CONT.values()}
for i, g in G.items():
    if i in ("ATF", "HMD", "SGS", "IOT", "SHN", "CLP"): continue
    s = geom(T, g); k = info[i][1] if i in info else other[i]
    for p in (s.geoms if hasattr(s, "geoms") else [s]):
        x, y = p.representative_point().coords[0]
        if i == "RUS": parts["eu"].append(p.intersection(box(-180, 40, 60, 85)).buffer(0) if x > 0 else Polygon()); parts["as"].append(p.intersection(box(60, 40, 180, 85)) if x > 0 else p); continue
        kk = "sa" if (i == "FRA" and x < -45 and y < 10) else "af" if (i == "FRA" and x > 40) else k
        if i == "FRA" and x < -45 and y >= 10: continue
        parts[kk].append(p)
W = {}
for k, l in parts.items():
    s = unary_union([p.buffer(.12) for p in l if not p.is_empty]).buffer(-.12).simplify(.55 if k != "an" else .9); ps = sorted(s.geoms if hasattr(s, "geoms") else [s], key=lambda p: -p.area)
    W[k] = [[round(v, 1) for p in P.exterior.coords[:-1] for v in p] for P in ps if P.area > 3.5 or P is ps[0]]
R = lambda o: json.dumps(o, separators=(",", ":"), ensure_ascii=False)
data = {"s": T["transform"]["scale"], "o": T["transform"]["translate"], "a": [[v for p in a for v in p] for a in T["arcs"]], "g": G, "c": info, "x": other, "in": {"s": TI["transform"]["scale"], "o": TI["transform"]["translate"], "g": ind}, "w": W}
import os
HERE = os.path.dirname(os.path.abspath(__file__)); open(HERE + "/../../app/worldmap.js", "w").write(open(HERE + "/lib.js").read().replace("__DATA__", R(data)))
