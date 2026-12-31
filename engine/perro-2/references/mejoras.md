# What this version adds to Lechita 1

Everything here is data for `story.json` / `make_story.py`. Units are studs (an avatar is 5.2 tall).

## Look (see also "Look cine" at the end: it is the default from 1.6)
| Thing | How to use it |
|---|---|
| Set `calle` | A street of plastered houses with tiled eaves, doors, windows, wires and kerbs. The helper scenes `street`, `dusk`, `night` use it. `setParams`: `piso`, `walls` [colours], `doors`, `roof` [light, dark], `lit` 0 to 1 (lit windows; 0 by day), `bars` true, `end` `"cerros"`, `"iglesia"` or null. Free lane: x -8 to 8, camera on +Z |
| Floors (`piso`) | `adoquin`, `piedra`, `tierra`, `arena`, `loseta`, `madera`, `pasto`. The kitchen takes `pisoTipo` |
| No visible repeat | Every floor has large, soft colour changes, so the pattern no longer shows |
| Shadows | Soft edges, and a contact shadow under everyone, crowds included. For wide shots set `shadow.extent` 40 to 60 |
| Rim light | `lookOverrides.lights.rim` = `{color, intensity}` separates the figure from the background. `"lookOverrides": {"rim": null}` turns it off (use it for close-ups of objects) |
| Bodies | Rounded edges, cloth folds, seams, neckline, hands, shoe soles. Proportions and all 18 faces are the ones from Lechita 1: do not change them |

## Life
People breathe, shift their weight, move their hands while talking and swing their shoulders when they walk. It is automatic. `"life": false` on an actor switches it off (statue, frozen, asleep).

New gestures: `jump`, `nod`, `shakeNo`, `lookAround`, `think`, `laughShake`, `talkHands`, `dance`, `startle`, `sit`, `eat`.

## Moving scenery (helpers; put them in a shot's `vfx`)
| Helper | What it is |
|---|---|
| `tree(x, z, size, kind)` | swaying tree: `copa`, `palma`, `platano`, `pino` |
| `flags(z)` | party bunting across the street |
| `LEAVES()`, `BIRDS()` | drifting leaves, a flock far away |
| `DUST(x, z, who)` | puffs at the feet of actor number `who` |

`MOVING[scene]` holds what each scene adds by itself. Use two or more moving things in any shot longer than 1.5 s.

## Camera
| Helper | Use it for |
|---|---|
| `orbit(x, z, a0=-30, a1=20)` | walking round someone who is thinking or deciding |
| `crane(x, z)` | rising over the place: openings and endings |
| `vertigo(x, z)` | the moment of dread: the background stretches, the face stays |
| `punch(camera, 0.14)` | opens closer and settles: punch lines |
| `low(x, z)` | seen from below: something huge |
| `over(who, at)` | over the shoulder, before a close-up |

A light hand-held drift is on in every shot. `"hand": 0` in the camera switches it off. A key may have its own `fov`.

## Edits
- `trans="flash"`, `"negro"` (dip to black), `"cortina"` (wipe) or `"iris"` on a shot plays over the cut into it. At most one every 8 to 10 shots; the hard cut stays the default.
- `"highlight": {"word": "#ffd23e"}` at the top of `story.json` colours a caption word. Three to six words per video. Captions pop in and long words shrink to fit.
- `"lang": "es"` at the top for Spanish captions.

## Limits
- A frame takes longer than in Lechita 1 because of the shadows and the extra blur samples. Measure one short range before promising a time.
- Every frame is still a pure function of its number. After changing the engine, check it as `extending.md` says.

## Look "cine" (1.6, Dec 30 2026, the default now)
Every video uses the cinematic look unless `story.json` / `final.json` says `"style": "clasico"` (top level of the shots file).
- Soft light from an environment made from each look's own sky, so all surfaces get gentle fill and a plastic sheen.
- Rounder bodies (same proportions and faces), softer shadows, a stronger coloured rim light.
- Filmic tone curve, more glow on bright things, light vignette, warm highlights and teal shadows.
- Shallow depth of field: focus goes by itself to the nearest face in front of the camera.
- Glowing motes float in every shot: dust by day, fireflies at night. Nothing to add in the story.
- Camera motion blur starts earlier, so moves look smooth.
Code: `src/engine/looks/cine.ts`, wired in `programs/reel.ts`. Render time is about the same as 1.5. The 1.5 files are kept in `lechita-videos/motor-cine/plantilla-anterior/`.

## Look "perro" (Perro 1 and 2, Dec 30 2026, the default here, experimental)
Cine plus: light shafts from the sun through bright gaps, fuller cloudy skies outdoors, slightly softer shadows, a bit more depth of field and glow, and a fine lens finish (film grain seeded by the frame number, a slight colour fringe at the edges, light sharpening so houses, posts and leaves read crisp). Night looks get no shafts.
Switch with `"style"` at the top of the shots file: `"perro"` (default), `"cine"` (Lechita 1.5 look), `"clasico"` (old look).
Code: `perroLook` and `sunOnScreen` in `src/engine/looks/cine.ts`; `RaysShader` and `LensShader` in `src/engine/post/pipeline.ts`; uniforms set per frame in `Engine.ts`. Checked only on still frames so far (`/mnt/project-files/perro-1/pruebas/`); a moving test is still to do.

## Sound library to add (waiting)
`sfx/wanted_perro.json` lists 53 free CC0 sounds (breaking, cartoon weapons, fire, lava, lightning, water, animals, cute, block-style look-alikes, meme effects). Fetch with `scripts/sfx_fetch.py sfx/wanted_perro.json sfx` once api.openverse.org and cdn.freesound.org are allowed, then add them to `sfx/usage.md`.

## His feedback on the look test (Dec 30 2026, call) — to do next
Compared old / cine / perro stills (`/mnt/project-files/perro-1/pruebas/comparacion-antes-cine-perro.jpg`).
- Perro wins on the characters: sharper, rounder, more 3D. Keep that, and the depth of field that focuses the main character (the "stepping" shot).
- Colours: most scenes must be vivid and bright, like the OLD look's opening "world" street scene. Dark, moody colour only for dark stories.
- Houses, places and posts must be easy to tell apart. Perro's "world" scene has good shadows and depth, but its colour does not fit and it still looks a bit muddy.
- The environment must look as well drawn as the people.
- Fix the trees: under the cine light they look "eaten" / the wrong shape.
- He likes long scenes like the opening one.
