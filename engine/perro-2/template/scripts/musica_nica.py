"""An original marimba tune with a street drum, made in code (no copyright to worry about).
usage: python scripts/musica_nica.py <out.wav> [seconds=40] [mood: fiesta | misterio] [seed]   -> give the file to mix_audio.py --music"""
import sys, wave, numpy as np
out = sys.argv[1]; secs = float(sys.argv[2]) if len(sys.argv) > 2 else 40; mood = sys.argv[3] if len(sys.argv) > 3 else "fiesta"; r = np.random.default_rng(int(sys.argv[4]) if len(sys.argv) > 4 else 7)
SR = 48000; e = 60 / (118 if mood == "fiesta" else 84) / 3; n = int(secs * SR); y = np.zeros(n + SR * 2)     # e = one eighth note of 6/8
def add(t, s, g):
    i = int(t * SR)
    if i < n: y[i:i + len(s)] += s[: len(y) - i] * g
def bar(m, d=0.9):      # a marimba bar: fundamental, the double octave, a knock
    f = 440 * 2 ** ((m - 69) / 12); t = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t * (3 + f / 160)) + 0.32 * np.sin(2 * np.pi * 3.95 * f * t) * np.exp(-t * 16) + 0.1 * np.sin(2 * np.pi * 9.8 * f * t) * np.exp(-t * 45)
def drum(f0=88, d=0.4): t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(f0 + 60 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.11) + r.standard_normal(len(t)) * np.exp(-t / 0.012) * 0.22
def rim(): t = np.arange(int(0.07 * SR)) / SR; return (np.sin(2 * np.pi * 820 * t) + r.standard_normal(len(t)) * 0.7) * np.exp(-t / 0.012)
major = mood == "fiesta"; chords = [(60, 64, 67), (60, 64, 67), (65, 69, 72), (67, 71, 74)] if major else [(57, 60, 64), (57, 60, 64), (62, 65, 69), (64, 68, 71)]
scale = [0, 2, 4, 5, 7, 9, 11] if major else [0, 2, 3, 5, 7, 8, 11]; root = 72 if major else 69; motif = [int(x) for x in r.integers(0, 5, 6)]; k = 0; t0 = 0.0
while t0 < secs:
    c = chords[k % 4]
    for i in range(6): add(t0 + i * e, bar(c[[0, 1, 2, 1, 2, 1][i]] - 12), 0.34)
    for i in range(6):
        if r.random() < (0.85 if major else 0.55):
            s = motif[i] + (k % 4 == 3) * 1 - (k % 8 > 3) * 1; m = root + scale[s % 7] + 12 * (s // 7)
            if i in (0, 3): m = min([p + o for p in c for o in (0, 12, 24)], key=lambda q: abs(q - m))   # strong beats sit on the chord
            add(t0 + i * e, bar(m), 0.42); add(t0 + i * e, bar(m - 3 if not major else m - 5), 0.12)
    for i, g in ((0, 1.0), (3, 0.7), (5, 0.45)): add(t0 + i * e, drum(), 0.55 * g)
    for i in (1, 2, 4): add(t0 + i * e, rim(), 0.10)
    t0 += 6 * e; k += 1
y = y[:n]; y = np.tanh(y / np.abs(y).max() * 1.4); w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y / np.abs(y).max() * 0.85 * 32767).astype(np.int16).tobytes()); w.close(); print(out, f"{secs:.0f} s, {mood}")
