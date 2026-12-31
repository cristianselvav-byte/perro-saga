# Repartir el render de Perro entre computadoras

Meta (de Cristhian): lo que hoy tarda 4 días tiene que salir en 1. Una parte de eso es el motor más rápido (se mide aparte). La otra es repartir el trabajo entre todas las máquinas que hay.

## Qué máquina hace qué
| Máquina | Para qué sirve | Por qué |
|---|---|---|
| PC Windows (unos 16 GB) | Render de video, la parte pesada | Con tarjeta de video, el motor (WebGL) pinta mucho más rápido que en la nube, que no tiene tarjeta. Cuánto más rápido se mide en la primera prueba. |
| MacBook Air 2015 (4 GB) | Trabajos livianos: miniaturas, fotos de prueba, juntar las partes del video, audio | Con 4 GB se ahoga con video largo; para cuadros sueltos sí sirve. |
| La nube (Claude) | Preparar el capítulo, revisar guiones, partes de video cuando las otras están ocupadas | Siempre está, pero es la más lenta para video. |

## Cómo se reparte
1. El capítulo se divide por escenas (o por tramos de cuadros). `python3 scripts/repartir.py projects/<capitulo>/final.json --maquinas windows:3 nube:1` dice qué tramos le tocan a cada una según cuánto rinde (el número es el peso).
2. Cada máquina renderiza sus tramos: `npx remotion render ... --frames=A-B` (el comando exacto lo imprime `repartir.py`). Si una se corta, solo se repite ese tramo.
3. Las partes se juntan sin volver a codificar: `python3 scripts/juntar.py carpeta_de_partes salida.mp4` (usa ffmpeg con concat).
4. La voz y la música se pegan al final, una sola vez.

## Instalar en la PC Windows (lo hace Cristhian o Claude Code en esa PC, nunca sin que él diga)
1. Node.js 20 LTS (nodejs.org), Git (git-scm.com), FFmpeg (gyan.dev, versión "essentials", agregado al PATH) y Google Chrome.
2. Bajar el motor: `git clone https://github.com/cristianselvav-byte/perro-saga` y entrar a `engine/perro-1/template`.
3. `npm ci` (una vez).
4. Prueba de velocidad: `npx remotion still src/index.ts Final prueba.png --props=projects/<capitulo>/final.json --frame=100` y anotar cuánto tardó.
5. Para que Claude la use directo: Claude Code con Remote Control en esa PC (como ya te explicaron en el chat).

## Atajos que ya están en la lista del motor
- Render en varias partes al mismo tiempo en la misma máquina (una por núcleo).
- Guardar escenarios y personajes una vez y reusarlos.
- Menos detalle en lo que está lejos, todo el detalle en lo que está en foco.
- Cuadros repetidos (planos quietos) se hacen una vez y se copian.
- Pintar más chico y agrandar al final cuando no se note.

## Lo que necesita a Cristhian
- Encender la PC Windows y dejarla conectada (o instalar Claude Code con Remote Control).
- Si algún día hace falta un servidor con tarjeta de video en la nube, cuesta plata: se le pregunta antes, siempre.
