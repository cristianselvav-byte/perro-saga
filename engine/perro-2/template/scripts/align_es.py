"""Offline word timestamps for Spanish (or English, German, French), when align.py cannot reach its model.
usage: python scripts/align_es.py <narration.wav> <script.txt> <words.json>
Needs `pip install sherpa-onnx`. The first run downloads the speech model (430 MB) from sherpa-onnx's GitHub releases."""
import sys, os, json, re, subprocess, difflib, unicodedata, urllib.request, tarfile
import numpy as np, imageio_ffmpeg, sherpa_onnx
NAME = "sherpa-onnx-nemo-fast-conformer-ctc-en-de-es-fr-14288"
root = os.environ.get("LECHITA_MODELS", os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "models")); d = os.path.join(root, NAME)
if not os.path.exists(os.path.join(d, "model.onnx")):
    os.makedirs(root, exist_ok=True); f = d + ".tar.bz2"; print("downloading the speech model once ...")
    urllib.request.urlretrieve(f"https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/{NAME}.tar.bz2", f)
    with tarfile.open(f) as t: t.extractall(root, filter="data")
    os.remove(f)
wav, script_path, out = sys.argv[1:4]
raw = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
rec = sherpa_onnx.OfflineRecognizer.from_nemo_ctc(model=os.path.join(d, "model.onnx"), tokens=os.path.join(d, "tokens.txt"), num_threads=4)
st = rec.create_stream(); st.accept_waveform(16000, audio); rec.decode_stream(st); r = st.result
plain = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
# letters of what was heard, each with a time; letters of the script are matched to them, so misheard names still land
heard = [(c, t) for tok, t in zip(r.tokens, r.timestamps) for c in plain(tok)]
script = [w for w in open(script_path, encoding="utf-8").read().split() if plain(w)]
letters = [(c, i) for i, w in enumerate(script) for c in plain(w)]
t_of, owner = [None] * len(script), 0; hits = [0] * len(script)
m = difflib.SequenceMatcher(None, [c for c, _ in letters], [c for c, _ in heard], autojunk=False)
pos0 = {}; k = 0
for i, w in enumerate(script): pos0[i] = k; k += len(plain(w))
for a, b, n in m.get_matching_blocks():
    for j in range(n):
        i = letters[a + j][1]; hits[i] += 1; back = a + j - pos0[i]
        if t_of[i] is None: t_of[i] = heard[b + j][1] - 0.05 * back
bad = [i for i in range(len(script)) if t_of[i] is None or hits[i] < 0.34 * len(plain(script[i]))]
for i in bad: t_of[i] = None
win = 320; n = len(audio) // win; rms = np.sqrt((audio[:n * win].reshape(n, win) ** 2).mean(axis=1) + 1e-12); loud = 20 * np.log10(rms) > -40
end = float((np.nonzero(loud)[0][-1] + 1) * win / 16000)
known = [i for i in range(len(script)) if t_of[i] is not None]
for i in bad:   # spread words that were not heard between their neighbours, by length
    p = max([q for q in known if q < i], default=None); q = min([q for q in known if q > i], default=None)
    t0 = t_of[p] if p is not None else 0.0; t1 = t_of[q] if q is not None else end; run = range(p if p is not None else 0, q if q is not None else len(script))
    tot = sum(len(plain(script[x])) + 1 for x in run); done = sum(len(plain(script[x])) + 1 for x in run if x < i); t_of[i] = t0 + (t1 - t0) * done / tot
for i in range(1, len(script)): t_of[i] = max(t_of[i], t_of[i - 1] + 0.05)
def stop(i):     # a word ends where the next begins, or earlier if there is a pause
    a = t_of[i]; b = t_of[i + 1] if i + 1 < len(script) else end; f0, f1 = int((a + 0.08) * 50), int(b * 50); quiet = next((f for f in range(f0, f1 - 4) if not loud[f:f + 5].any()), None)
    return quiet / 50 if quiet else b
json.dump({"speech_end": round(end, 3), "words": [{"w": w, "t": round(max(0, t_of[i]), 3), "end": round(max(stop(i), t_of[i] + 0.05), 3)} for i, w in enumerate(script)]}, open(out, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"{len(script)} words, {len(bad)} estimated{': ' + ', '.join(script[i] for i in bad) if bad else ''}; speech ends at {end:.2f} s\nheard: {r.text}")
