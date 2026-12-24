"""Tries other readings of the lines whose transcript came out wrong, and keeps the first one two listeners agree on.
  python3 tools/voice/retry.py <models> <work> <part> <parts>   writes <work>/retry<part>.json"""
import json, os, re, sys
A = sys.argv; models, work, p, n = A[1], A[2], int(A[3]), int(A[4]); sys.argv = ["x", "none"]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, onnxruntime as ort, librosa, sherpa_onnx as so
import record as r
from kokoro_onnx import Kokoro
bad = []
for k, v in r.items():
    f = f"{work}/{r.cid(k, v)}"; got = [open(f + e).read() for e in (".txt", ".txt2") if os.path.exists(f + e)]
    if not any(r.same(v, g) for g in got): bad.append((k, v))
o = ort.SessionOptions(); o.intra_op_num_threads = 1
K = Kokoro.from_session(ort.InferenceSession(models + "/kokoro-v1.0.onnx", o), models + "/voices-v1.0.bin")
def ear(z):
    d = f"{models}/asr/sherpa-onnx-whisper-{z}.en/{z}.en-"
    return so.OfflineRecognizer.from_whisper(encoder=d + "encoder.int8.onnx", decoder=d + "decoder.int8.onnx", tokens=d + "tokens.txt", num_threads=1)
ears = [ear("base"), ear("small")]
def hear(e, a):
    a = librosa.resample(a, orig_sr=24000, target_sr=16000); s = e.create_stream()
    s.accept_waveform(16000, np.concatenate([np.zeros(4800, np.float32), a, np.zeros(24000, np.float32)])); e.decode_stream(s); return s.result.text.strip()
out = {}
for k, v in bad[p::n]:
    t = r.spoken(v); t = re.sub(r"\d+", lambda m: r.nw(int(m.group(0))), t); b = t.rstrip(".!?:, "); best = (-1, None, [])
    need = 2 if re.search(r"\bsix", t) else 1  # a mumbled "six" is the one word a kids' app can't get wrong
    for q, sp in ((t, .8), (b + "!", .92), (b + ".", 1.0), (b + ",", .8), (b + "!", .75), (t, .7)):
        a = r.level(K.create(q, voice="af_heart", speed=sp, lang="en-us")[0], 24000, .008); h = [hear(e, a) for e in ears]; c = sum(r.same(v, x) for x in h)
        if c > best[0]: best = (c, [q, sp], h)
        if c >= need: break
    out[k] = best; print(best[0], k, best[1], best[2], flush=True)
    json.dump(out, open(f"{work}/retry{p}.json", "w"), ensure_ascii=False)
