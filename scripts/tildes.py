#!/usr/bin/env python3
"""Marca tildes que faltan y signos ¿ ¡ en guiones en español.
Uso: python3 scripts/tildes.py guion.txt  (o un .json de capítulo)"""
import re, sys, json
FIX = {w.replace("á","a").replace("é","e").replace("í","i").replace("ó","o").replace("ú","u"): w for w in
 "también están después todavía jamás corazón canción ratón camión avión misión película música rápido fácil difícil árbol lápiz aquí allá ahí había sería podría tenía quería país raíz oído baúl  tenés querés podés venís decís  vení".split()}
Q = {"que":"qué","quien":"quién","como":"cómo","cuando":"cuándo","donde":"dónde","cuanto":"cuánto","cual":"cuál"}
def text_of(path):
    s = open(path, encoding="utf-8").read()
    if path.endswith(".json"):
        e = json.loads(s); return "\n".join(l["text"] for sc in e.get("scenes", []) for l in sc["lines"])
    return s
def check(s):
    out = []
    for n, line in enumerate(s.splitlines(), 1):
        clean = re.sub(r"\[[^\]]*\]", "", line)
        for w in re.findall(r"[A-Za-zÁÉÍÓÚáéíóúñÑ]+", clean):
            if w.lower() in FIX: out.append(f"línea {n}: '{w}' → '{FIX[w.lower()]}'")
        for sent in re.findall(r"[^.!?¡¿]*\?", clean):
            first = re.findall(r"[A-Za-zÁÉÍÓÚáéíóúñ]+", sent)
            if first and first[0].lower() in Q: out.append(f"línea {n}: pregunta con '{first[0]}' → '{Q[first[0].lower()]}'")
        if "?" in clean and "¿" not in clean: out.append(f"línea {n}: falta '¿'")
        if "!" in clean and "¡" not in clean: out.append(f"línea {n}: falta '¡'")
    return out
if __name__ == "__main__":
    probs = check(text_of(sys.argv[1]))
    print("\n".join(probs) if probs else "Sin problemas de tildes.")
    sys.exit(1 if probs else 0)
