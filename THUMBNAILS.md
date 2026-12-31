# Miniaturas de Perro (listas para subir)

> **Regla principal de Perro (Cristhian, 31 de diciembre de 2026):** Perro es completamente aparte del estilo Roblox de Lechita y Panchito. Nada de personajes, cabezas o cosas de cubos. Perro tiene su propio look de película animada en 3D: personajes redondos y detallados, con ojos, manos y ropa de película, como en las referencias (`REFERENCIAS-VISUALES.md`). Las miniaturas se hacen con el mismo motor y las mismas gráficas que su video.

Cada capítulo sale con 3 miniaturas para el video de 20 minutos (1280x720) y 3 para Shorts (1080x1920), en JPG de menos de 2 MB, como pide YouTube.

## Cómo se hacen
1. En el capítulo, el bloque `thumbnail` trae: `image` (la idea en una frase), `text` (el texto principal) y `variants` (2 o 3 textos de máximo 4 palabras).
2. Un archivo de escena (`saga/season-XX/thumbs/sXXeYY/escena.json`) dice qué personaje, qué cara, qué pose, qué lugar, qué luz y qué objetos brillan.
3. En la computadora con el motor: `python3 scripts/thumbnail.py escena.json carpeta --bundle build/bundle`. El motor pinta la escena directo en 1280x720 y 1080x1920, sube color y contraste, oscurece detrás del texto y pone el texto grande con borde. Sale una imagen por cada texto.

## Reglas para que la toquen
- Una sola idea: un personaje con cara exagerada (sorpresa, miedo, risa) y LA cosa rara del capítulo, grande y brillante.
- Máximo 4 palabras, grandes, que se lean en un teléfono. Que no repitan el título: lo completan ("IT WROTE BACK" con el título "The book that writes rules").
- Colores vivos y contraste fuerte; el personaje en un tercio y el texto en el otro.
- Caras: `hollowShock` (sorpresa), `scream` (miedo), `worried`, `smug`, `happyArcs`. Poses: `armsUp`, `startle`, `pointUp`, `jump`.
- Probá las 3 versiones: YouTube deja probar varias miniaturas en el mismo video y se queda con la que más clics saca.
- Nunca caras de famosos, logos ni personajes de otros.
