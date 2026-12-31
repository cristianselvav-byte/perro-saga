# Paso a paso con Grok (en el chat, sin abrir archivos)

Grok no puede guardar en tu GitHub, así que vos le das el contexto y después pegás el resultado.

1. Abrí `saga/bible.json` y el último capítulo (`saga/season-01/s01eXX.json`, el número más alto). Copiá los dos.
2. En Grok, pegá el prompt de `02-PROMPT.md` y debajo escribí: "Here is the bible and the last episode:" y pegá lo que copiaste.
3. Grok te contesta con un JSON. Copialo entero.
4. Para guardarlo: abrí Codex con perro-saga y decile: "Save this episode with scripts/saga.py --add and push" y pegá el JSON. O si tenés la carpeta en tu computadora, guardalo como `draft.json` y corré `python3 scripts/saga.py --add draft.json`.
5. Si el validador se queja (muy corto, faltan marcas de emoción, falta música), pegale a Grok los problemas y pedile que lo arregle.
