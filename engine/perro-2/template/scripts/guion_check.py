"""Revisa un guion en español de Lechita 1.5: largo, ritmo, regla, cierre y habla nica.
uso: python scripts/guion_check.py <guion.txt> [--corto | --largo]
Los rangos son los de los guiones de muestra en inglés, ajustados a 175 palabras por minuto; son una guía, no una medida de videos en español."""
import re, sys, statistics as st
sys.stdout.reconfigure(encoding="utf-8")
a = [x for x in sys.argv[1:] if not x.startswith("--")]
if not a: sys.exit(__doc__)
t = open(a[0], encoding="utf-8").read().strip(); W = lambda s: re.findall(r"\w+", s.lower()); w = W(t)
fam = "corto" if "--corto" in sys.argv else "largo" if "--largo" in sys.argv else ("corto" if len(w) < 260 else "largo")
S = [s for s in re.split(r"(?<=[.!?…])\s+", t) if W(s)]; L = [len(W(s)) for s in S]; bad = 0
def row(n, v, ok, tip=""):
    global bad; bad += not ok; print(f"  {'bien   ' if ok else 'REVISAR'} {n:34s} {v}{'   <- ' + tip if tip and not ok else ''}")
lo, hi = (150, 172) if fam == "corto" else (330, 385)
print(f"guion {fam}: {len(w)} palabras, unos {len(w) / 175 * 60:.0f} s")
row("palabras", f"{len(w)} ({lo} a {hi})", lo <= len(w) <= hi)
row("frase típica", f"{st.median(L)} palabras (4 a 8)", 4 <= st.median(L) <= 8, "frases más cortas")
row("frase más larga", f"{max(L)} palabras (máximo 22)", max(L) <= 22, S[L.index(max(L))][:60])
pc = round(100 * sum(x <= 4 for x in L) / len(L)); row("frases de 4 palabras o menos", f"{pc} % (18 a 45)", 18 <= pc <= 45)
row("empieza con el mundo raro", S[0][:60], bool(re.match(r"(en (este|esta|mi|nuestro|nuestra)|aquí|cada noche|todas las noches)\b", S[0].lower())), "por ejemplo: En este barrio, ...")
row("hay una sola regla", "", bool(re.search(r"\b(regla|nunca|jamás|prohibido)\b", t.lower())), "poné la regla al inicio")
row("cierre con misterio nuevo", S[-1][:60], L[-1] <= 14, "última frase corta")
nic = sorted(set(re.findall(r"\b(idiay|chavalos?|chavalas?|fijate|tuani|dale pues|chunche|bacanal|pulper[íi]a|nacatamal(?:es)?|gallo ?pinto|vigor[óo]n|quesillos?|gigantona|cadejos?|cegua|vos|pinol(?:illo)?|puej|barrio)\b", t.lower())))
row("sabor nica", ", ".join(nic) or "nada", 2 <= len(nic), "2 a 6 palabras o cosas de aquí, sin forzar")
tu = re.findall(r"\b(tú|tienes|puedes|quieres|eres|contigo|vosotros|tenéis|coche|guay)\b", t.lower()); row("habla de vos", ", ".join(tu) or "sin tuteo", not tu, "usá vos: tenés, podés, querés, sos")
print("RESULTADO:", "listo" if not bad else f"{bad} cosas por revisar")
