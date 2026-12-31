# Paso a paso con Codex (escribe y guarda el capítulo solo)

1. Abrí Codex y conectá tu GitHub si te lo pide.
2. Elegí el repositorio **perro-saga** (tuyo, privado).
3. Pegá el prompt de `02-PROMPT.md` (todo lo que está dentro del bloque gris).
4. Esperá. Codex lee la biblia y el último capítulo, escribe el nuevo y corre `python3 scripts/saga.py --add draft.json`.
5. Lo que tiene que contestarte: el título del capítulo, el título para YouTube con hashtags y el gancho final.
6. Revisá: en la página (cuando actives GitHub Pages) aparece el capítulo nuevo con su fecha. Si Codex dice "Nothing saved", pedile: "Fix the problems the validator listed and run it again".
7. Un capítulo por día. Si ya hay uno de hoy, el validador no deja guardar otro.
