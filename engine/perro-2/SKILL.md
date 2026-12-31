---
name: perro-2
description: 'Perro 2: cortos narrados en español con muñecos de bloques, look de cine, sonidos gratis y memes, frases y sonidos virales en español, además de las historias de Nicaragua. Usar si dice "perro 2" o pide un video en español con el estilo nuevo; no para inglés (eso es Perro 1) ni para Lechita 1.5.'
---

> **Regla principal de Perro (Cristhian, 31 de diciembre de 2026):** Perro es completamente aparte del estilo Roblox de Lechita y Panchito. Nada de personajes, cabezas o cosas de cubos. Perro tiene su propio look de película animada en 3D: personajes redondos y detallados, con ojos, manos y ropa de película, como en las referencias (`REFERENCIAS-VISUALES.md`). Las miniaturas se hacen con el mismo motor y las mismas gráficas que su video.


# Perro 2: read this first
The Spanish twin of Perro 1: Lechita 1.5 (Spanish, Nicaragua niche) with the cinematic look as the default (old look: `"style": "clasico"`), a bigger free sound library, and `references/memes-es.md` (Spanish memes, viral phrases, sound and free music ideas). Stories can be about Nicaragua or about a Spanish meme or viral trend.

**Viral mode:** Todo guion usa el modo viral de `references/guiones-virales.md` (7 pasos, gancho de menos de 12 palabras, giro después del 60 %, pregunta para comentarios, título con hashtags).
**Español correcto:** antes de entregar un guion, seguí `references/guia-espanol.md` (acento por país, humor permitido) y corré `python3 scripts/tildes.py guion.txt`.

1. **Asked for a new one: write the script at once.** Pick the idea yourself. Give the title and the script alone in a code block, ready to paste into a voice app.
2. **Everything in Spanish** (title, script, voice, captions), with Nicaraguan voseo. Read `references/nicaragua/guia.md` first: speech, legends, places, food, clothes. Speak to the user in simple Nicaraguan Spanish.
3. **Funny and mysterious, about Nicaragua or a Spanish meme or trend (`references/memes-es.md`):** an odd law of the neighbourhood, one rule, a kid whose silly flaw solves it, a harmless and ridiculous explanation, and a last line that opens a new mystery. Examples: `references/nicaragua/ejemplo-*.txt`. Never repeat their premises. For all ages, affectionate, no politics, no real people.
4. **Length:** YouTube Shorts under 60 seconds, 150 to 172 words. TikTok about 2 minutes, 330 to 385 words. Check with `scripts/guion_check.py`.
5. **Voice:** the user makes it and sends the file. Never deliver a video with a synthetic stand-in unless they ask for a test. Then carry on alone: cast, scenes, storyboard check, sound, render. Render ONE version only.
6. **Keep the faces.** The user likes the expressions as they are. Polish bodies, never redesign them.
7. **It must feel alive:** in every shot something moves besides the camera (gesture, walk, tree, flags, crowd).
8. Never publish a video, buy credits or upload to a public place without the user saying so.
9. Original stories and characters only. Do not use the Roblox name or logo inside a video.

## Where the engine is
The engine is the folder `template/`, and the guides are in `references/`, next to this file.
**If those folders are missing** (only this file was saved), get the complete `perro-2` folder before promising a video:
1. In the user's project files: `/mnt/project-files/perro-2/.agents/skills/perro-2/`.
2. In the user's GitHub repository, at `.agents/skills/perro-2/`. If you do not know which repository, ask once.
3. If neither can be reached, say so. You can still write the script with the rules above. Do not pass off a Lechita 1 video as 1.5.

## Set up a studio (once)
Work in one folder that persists. If the user already has a `perro-2` studio (a folder with `lab/lessons.md` and `projects/`), use it and never copy over it. Otherwise copy `template/` there and run:
```
npm install && npm rebuild esbuild
python3 -m venv .venv && .venv/bin/python -m pip install -r requirements.txt
```
On Windows use `.venv/Scripts/python`, and run the `.sh` files from Git Bash. Read `lab/lessons.md` at the start of each session.

## From script to video
Replace X with the project name. Run everything from the studio folder.
1. **Script:** save it as `projects/X/script.txt` and run the checker of rule 4.
2. **Voice:** save the user's file as `projects/X/audio/narration.wav`, then
```
.venv/bin/python scripts/align.py projects/X/audio/narration.wav projects/X/script.txt projects/X/words.json es
.venv/bin/python scripts/voice_check.py projects/X/audio/narration.wav projects/X/words.json
```
If `align.py` cannot download its model, use `scripts/align_es.py` with the three file arguments (it also hears English). If the voice is slow, run `scripts/tighten_pauses.py`, then align again.
3. **Scenes:** copy `scripts/story_helpers.py` to `projects/X/helpers.py`, and start from `references/nicaragua/ejemplo-make_story.py` and `ejemplo-cast.json`. One shot every 1.1 to 1.5 seconds. Read `references/mejoras.md`, `catalogue.md` and `story-format.md`.
```
.venv/bin/python projects/X/make_story.py
npx tsx scripts/build-video.ts projects/X
npx tsx scripts/storyboard.ts projects/X
npx remotion render src/index.ts Final out/X_board --props=projects/X/storyboard.json --sequence --image-format=jpeg --gl=angle --concurrency=1 --timeout=180000
.venv/bin/python scripts/board_sheet.py projects/X out/X_board out/X_storyboard.jpg
```
Look at the sheet. Fix hidden faces, captions over mouths, empty frames and objects in the way. For more than 30 shots render it in batches (`references/troubleshooting.md`).
4. **Sound:** read `sfx/usage.md`, then make the music and mix:
```
.venv/bin/python scripts/musica_nica.py projects/X/audio/music.wav 60 misterio
.venv/bin/python scripts/mix_audio.py projects/X/audio/narration.wav projects/X/words.json public/audio/X.wav --sounds projects/X/sounds.json --sfx-dir sfx --music projects/X/audio/music.wav --bed-db 11
```
5. **Render:** `bash render.sh X final.json out/X.mp4`. It works in pieces and continues where it stopped; after changing the story delete `out/parts_X`. Tell the user how long it will take, from a short range you timed.
6. **Check:** look at frames of the finished MP4 (start, middle, end, every transition) before sending it. You cannot hear the mix: say so and ask the user to listen. Write what you learned in `lab/lessons.md`.

## Guides
| File | Read it for |
|---|---|
| `references/nicaragua/guia.md` | speech, legends, places, food, clothes, music |
| `references/mejoras.md` | what is new: floors, `calle`, gestures, scenery, camera, transitions, coloured words |
| `references/catalogue.md` | characters, expressions, sets, looks, effects, sounds, camera recipes |
| `references/story-format.md` | every field of `story.json` |
| `references/title-script-style.md`, `script-rules.md` | the measured shape of the user's sample scripts |
| `references/qa-and-learning.md` | scoring and lessons |
| `references/troubleshooting.md`, `extending.md` | something fails; the engine needs something new |

Where an older guide disagrees with this file or with `mejoras.md`, these two win.
