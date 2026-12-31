#!/usr/bin/env python3
"""Reparte los cuadros de un capítulo entre máquinas, cortando en los cambios de escena.
Uso: python3 scripts/repartir.py final.json --maquinas windows:3 nube:1"""
import json, sys
f = json.load(open(sys.argv[1])); shots = f["shots"]["shots"]
args = sys.argv[sys.argv.index("--maquinas") + 1:] if "--maquinas" in sys.argv else ["local:1"]
machines = [(a.split(":")[0], float(a.split(":")[1]) if ":" in a else 1.0) for a in args]
cuts, t = [], 0
for s in shots: cuts.append((t, t + s["frames"] - 1, s.get("id", ""))); t += s["frames"]
total, wsum = t, sum(w for _, w in machines)
plan, i = {}, 0
for name, w in machines:
    want, got, parts = total * w / wsum, 0, []
    while i < len(cuts) and (got < want or name == machines[-1][0]):
        a, b, _ = cuts[i]; parts.append((a, b)); got += b - a + 1; i += 1
    plan[name] = parts
for name, parts in plan.items():
    n = sum(b - a + 1 for a, b in parts)
    print(f"# {name}: {n} cuadros ({n / total:.0%})")
    for a, b in parts:
        print(f"npx remotion render build/bundle Final partes/{a:06d}-{b:06d}.mp4 --props={sys.argv[1]} --frames={a}-{b} --gl=angle --muted --crf=16")
