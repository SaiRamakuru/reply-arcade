"""Records every line in lines.json with the "Warm teacher" voice (Kokoro af_heart, Apache 2.0), checks each one by
transcript, and writes the sound files the app ships. Runs on a computer; nothing here ships in the app.
  python3 tools/voice/record.py say  <models> <work> <part> <parts>   make the clips
  python3 tools/voice/record.py hear <models> <work> <part> <parts>   write down what each clip says
  python3 tools/voice/record.py pack <work>                           write app/voice.js and games/*/voice.js"""
import base64, glob, hashlib, json, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = HERE + "/../.."
LINES = json.load(open(HERE + "/lines.json"))
for f in glob.glob(HERE + "/../games/*/lines.json"): LINES[os.path.basename(os.path.dirname(f))] = json.load(open(f))  # newer games keep their own lines
FIX = json.load(open(HERE + "/fixes.json")) if os.path.exists(HERE + "/fixes.json") else {}  # key -> [words to read (or /sounds/), speed, which piece to keep]
for f in glob.glob(HERE + "/../games/*/fixes.json"): FIX.update(json.load(open(f)))
if os.environ.get("ONLY"): LINES = {g: LINES[g] for g in os.environ["ONLY"].split(",")}  # ONLY=my-game,common works on just those
FR = {"2": "half", "3": "third", "4": "quarter", "6": "sixth", "8": "eighth"}
NUM = "zero one two three four five six seven eight nine ten".split()
def frac(m):
    a, b = m.groups(); w = FR.get(b, b)
    return f"{NUM[int(a)]} {w}" + ("" if a == "1" else "s" if w != "half" else "")
def spoken(s):
    s = re.sub(r"(\d+)/(\d+)", frac, s)
    s = s.replace("−", "take away").replace("×", "times").replace("÷", "divided by").replace(" + ", " plus ").replace(" = ", " is ").replace("°C", " degrees Celsius")
    s = re.sub(r"\b((?:Cl|[CHONS₂-₆])*[₂-₆](?:Cl|[CHONS₂-₆])*|HCl|HOCl|COS)", lambda m: " ".join({"₂": "two", "₃": "three", "₄": "four", "₅": "five", "₆": "six"}.get(c, c.upper()) for c in m.group(0)), s)
    return s.replace("Bus stop", "Bus-stop")
def have():  # clips the app already ships
    out = set()
    for f in [ROOT + "/app/voice.js"] + glob.glob(ROOT + "/games/*/voice.js"):
        m = re.search(r"BP\.clips\((\{.*\})\);", open(f, encoding="utf8").read()); out |= set(json.loads(m.group(1))) if m else set()
    return out
OLD = have() if os.environ.get("NEW") else set()  # NEW=1 works on just the lines that have no clip yet
def items(): return sorted({(k, v) for g in LINES.values() for k, v in g.items() if k not in OLD})
def cid(k, v): return hashlib.sha1((k + "|" + json.dumps(FIX.get(k) or spoken(v))).encode()).hexdigest()[:14]
NW = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(); TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def nw(n): return NW[n] if n < 20 else TENS[n // 10] + (" " + NW[n % 10] if n % 10 else "") if n < 100 else NW[n // 100] + " hundred" + (" " + nw(n % 100) if n % 100 else "")
SAME = {"too": "two", "to": "two", "for": "four", "won": "one", "ate": "eight", "eights": "eighths", "nought": "zero", "oh": "zero", "colour": "color", "and": "", "an": "a", "x": "times", "around": "round", "phew": "few", "stories": "storys"}
def bare(t):
    t = t.lower().replace("−", " take away ").replace("×", " times ").replace("÷", " divided by ").replace("=", " is ").replace("+", " plus ").replace("%", " percent").replace("°", " degrees ")
    t = re.sub(r"(\d+)/(\d+)", frac, re.sub(r"(\d+)(st|nd|rd|th)s?\b", r"\1", t)); t = re.sub(r"(\d+)s\b", r"\1 s", t); t = re.sub(r"\d+", lambda m: " " + nw(int(m.group(0)) % 1000) + " ", t)
    return "".join(SAME.get(w, w) for w in re.findall(r"[a-z]+", t.replace("'", "").replace("’", "").replace("-", " ")))
def same(want, got): return bare(spoken(want)) == bare(got)
def level(a, sr, cut=.03):
    e = np.sqrt(np.convolve(a * a, np.ones(480) / 480, "same")); on = np.where(e > max(.006, e.max() * .03))[0]; end = np.where(e > max(.002, e.max() * cut))[0][-1] if cut < .03 else on[-1]
    a = a[max(0, on[0] - int(.02 * sr)):end + int((.05 if cut == .03 else .09) * sr)].copy()
    e = np.sqrt(np.convolve(a * a, np.ones(480) / 480, "same")); g = .11 / np.sqrt(np.mean(e[e > e.max() * .2] ** 2)); a *= g
    a = np.where(abs(a) > .7, np.sign(a) * (.7 + .25 * np.tanh((abs(a) - .7) / .25)), a)
    n = int(.008 * sr); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n); return a.astype(np.float32)
def cut(a, sr=24000):  # splits a recording at its pauses
    e = np.sqrt(np.convolve(a * a, np.ones(480) / 480, "same")); q = e < max(.004, e.max() * .02); segs = []; run = 0; on = None
    for j in range(0, len(a), 24):
        run = run + 1 if q[j] else 0
        if q[j] and on is not None and run >= 110: segs.append((on, j - run * 24 + 480)); on = None
        if not q[j] and on is None: on = j
    if on is not None: segs.append((on, len(a)))
    return [a[max(0, s - 600):t + 600] for s, t in segs if t - s > 4000]
def part(l): return l[int(sys.argv[4])::int(sys.argv[5])]
if __name__ == "__main__" and sys.argv[1] in ("say", "hear"):
    models, work = sys.argv[2:4]; os.makedirs(work, exist_ok=True)
    import onnxruntime as ort, soundfile as sf
if __name__ == "__main__" and sys.argv[1] == "say":
    from kokoro_onnx import Kokoro
    o = ort.SessionOptions(); o.intra_op_num_threads = 1
    k = Kokoro.from_session(ort.InferenceSession(models + "/kokoro-v1.0.onnx", o), models + "/voices-v1.0.bin")
    for key, v in part(items()):
        f = f"{work}/{cid(key, v)}"
        if os.path.exists(f + ".mp3"): continue
        t, sp, ix = (list(FIX.get(key) or [spoken(v), .92]) + [None])[:3]; ph = t[0] == "/"
        a = k.create(t.strip("/") if ph else t, voice="af_heart", speed=sp, lang="en-us", is_phonemes=ph)[0]
        if ix is not None: a = cut(a)[ix]
        sf.write(f + ".wav", level(a, 24000, .008 if key in FIX else .03), 24000)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f + ".wav", "-ac", "1", "-ar", "24000", "-b:a", "32k", "-write_xing", "0", "-id3v2_version", "0", f + ".tmp.mp3"], check=True)
        os.rename(f + ".tmp.mp3", f + ".mp3")
if __name__ == "__main__" and sys.argv[1] == "hear":
    import sherpa_onnx as so, librosa
    size = sys.argv[6] if len(sys.argv) > 6 else "base"; again = size == "small"  # base listens to all, small gives a second opinion
    d = f"{models}/asr/sherpa-onnx-whisper-{size}.en/{size}.en-"
    r = so.OfflineRecognizer.from_whisper(encoder=d + "encoder.int8.onnx", decoder=d + "decoder.int8.onnx", tokens=d + "tokens.txt", num_threads=1)
    for key, v in part(items()):
        f = f"{work}/{cid(key, v)}"
        if not os.path.exists(f + ".mp3") or os.path.exists(f + (".txt2" if again else ".txt")) or (again and same(v, open(f + ".txt").read())): continue
        a, _ = librosa.load(f + ".mp3", sr=16000); a = np.concatenate([np.zeros(4800, np.float32), a, np.zeros(32000 if again else 8000, np.float32)])
        s = r.create_stream(); s.accept_waveform(16000, a); r.decode_stream(s); open(f + (".txt2" if again else ".txt"), "w").write(s.result.text.strip())
if __name__ == "__main__" and sys.argv[1] == "pack":
    work = sys.argv[2]; tot = 0
    pool = {}  # every clip already shipped: a line that moves to another file takes its clip along
    for f in glob.glob(ROOT + "/games/*/voice.js") + [ROOT + "/app/voice.js"]:
        m = re.search(r"BP\.clips\((\{.*\})\);", open(f, encoding="utf8").read()); pool.update(json.loads(m.group(1)) if m else {})
    for g, l in LINES.items():
        p = f"{ROOT}/app/voice.js" if g == "common" else f"{ROOT}/games/{g}/voice.js"
        m = re.search(r"BP\.clips\((\{.*\})\);", open(p, encoding="utf8").read()) if os.path.exists(p) else None; had = json.loads(m.group(1)) if m else {}
        clip = lambda k, v: f"{work}/{cid(k, v)}.mp3"  # a line not recorded in this work folder keeps the clip it already had
        d = {k: base64.b64encode(open(clip(k, v), "rb").read()).decode() if os.path.exists(clip(k, v)) else had.get(k) or pool[k] for k, v in l.items()}
        t = f"/* Recorded lines{'' if g == 'common' else ' for this game'}. Made by tools/voice/record.py. */\nBP.clips({json.dumps(d, ensure_ascii=False, separators=(',', ':'))});\n"
        open(p, "w", encoding="utf8").write(t); tot += len(t.encode()); print(g, len(d), round(len(t) / 1024), "KB")
    print("total", round(tot / 1048576, 1), "MB")
