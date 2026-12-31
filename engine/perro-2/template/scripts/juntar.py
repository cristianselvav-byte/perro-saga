#!/usr/bin/env python3
"""Junta las partes de video (en orden por nombre) sin volver a codificar.
Uso: python3 scripts/juntar.py partes salida.mp4"""
import os, subprocess, sys, tempfile
d, out = sys.argv[1], sys.argv[2]
parts = sorted(p for p in os.listdir(d) if p.endswith(".mp4"))
with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as f:
    for p in parts: f.write(f"file '{os.path.abspath(os.path.join(d, p))}'\n")
subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f.name, "-c", "copy", out], check=True)
print(f"{len(parts)} partes → {out}")
