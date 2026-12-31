"""Offline forced alignment with pocketsphinx (model ships in the pip package). usage: align_ps.py in.wav script.txt words.json"""
import sys, json, re, subprocess, imageio_ffmpeg
from pocketsphinx import Decoder
wav, sc, out = sys.argv[1:4]
raw = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v","error","-i",wav,"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
text = open(sc, encoding="utf-8").read().replace("’","'")
toks = [t for t in text.split() if re.search(r"\w", t)]
clean = [re.sub(r"[^a-z0-9']", "", t.lower()).strip("'") for t in toks]
SAY = {"100":"one hundred"}
d = Decoder(lm=None, loglevel="FATAL", beam=1e-80, wbeam=1e-60, pbeam=1e-80)
flat, owner = [], []
for i,c in enumerate(clean):
    for w in SAY.get(c,c).split(): flat.append(w); owner.append(i)
miss = sorted({w for w in flat if d.lookup_word(w) is None}); print("not in dictionary:", miss)
EXTRA = {"grandma's":"G R AE N D M AA Z","snorted":"S N AO R T IH D","bruno":"B R UW N OW","nobody's":"N OW B AA D IY Z","giggle":"G IH G AH L","giggling":"G IH G AH L IH NG","blackout":"B L AE K AW T"}
for w in miss: d.add_word(w, EXTRA[w], True)
d.set_align_text(" ".join(flat)); d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
segs = [s for s in d.seg() if not s.word.startswith(("<","["))]
assert len(segs)==len(flat),(len(segs),len(flat))
words=[]
for i,t in enumerate(toks):
    s=[x for x,o in zip(segs,owner) if o==i]
    words.append({"w":t,"t":round(s[0].start_frame/100,3),"end":round((s[-1].end_frame+1)/100,3)})
json.dump({"words":words,"speech_end":words[-1]["end"]}, open(out,"w"), indent=0)
print(len(words),"words; speech ends",words[-1]["end"],"audio",len(raw)/32000)
print(" ".join(f"{w['w']}@{w['t']:.2f}" for w in words))
