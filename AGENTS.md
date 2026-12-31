# Rules for Codex (and any AI) in this repository

This repo holds **Perro**, a code video engine for blocky / cartoon animated stories, and **Perro 1's saga**: *The Rulebook of Oddport*, an English animated series with **one 20-minute episode per day**.

## Your daily job: write the next episode
1. Read `SERIES-BIBLE.md`, `saga/bible.json` and `saga/season-XX/OUTLINE.md`.
2. Read the LAST episode in `saga/season-XX/` (its `continuity.open_threads` and `cliffhanger`). The new episode must pick up at least one open thread.
3. Pick the genre: the main series is `generos/fantasia-misterio/`. If the outline says the town turns into another genre for a day, use only that genre's folder (see `generos/INDICE-GENEROS.md`). Never blend two genres.
4. Write `draft.json` (outside `saga/`) in the exact format of `saga/season-01/s01e01.json`:
   - `season`, `episode` (the next number), `date` (today, America/New_York, `TZ=America/New_York date +%F`), `title`, `yt_title` (viral, with hashtags), `logline`, `previously` (recap of the story so far, 200+ characters), `cast` and `locations` (ids from the bible), `scenes`, `cliffhanger`, `continuity` (`new_facts`, `open_threads`), plus the viral long-form fields from `VIRALIDAD.md`: `hook` (3-14 words, exactly the first spoken line), `midpoint` (`scene` before the halfway point + `question`), `thumbnail` (`image`, `text` of 4 words max, `variants`: 2-3 texts of 4 words max; see `THUMBNAILS.md`), `chapters` (5+ YouTube chapters `{scene, title}`, first at scene 1). `shorts` (3 cut-downs of 45-60 s) is optional.
   - 12 to 26 scenes; every scene has `n`, `place`, `time`, `shot` (a camera move from `story_helpers.py`), `music`, `sfx` (list) and `lines` (`who` + `text`).
   - **2500 to 3200 spoken words** (about 20 minutes). Every spoken line starts with a voice mark like `[whispers]`; at least 4 marks per scene and 5 per 100 words. Music and sounds never go inside spoken text.
   - Original characters only. New characters or places must be added to `saga/bible.json` first.
5. Run `python3 scripts/saga.py --add draft.json`. If it says "Nothing saved", fix what it lists and run it again until it says "Done".
6. Run `python3 scripts/saga.py --check` (must end with 0 problems). Delete `draft.json`.
7. Commit `saga: S<season>E<episode> <title>` and push to `main`.
8. Answer with the episode title, the YouTube title and the cliffhanger.

## Do not
- Do not change `index.html`, `scripts/` or past episodes unless the owner asks.
- Do not write two episodes on the same day.
- Do not use names, costumes, logos or plots from existing films, series, comics, games or anime.
- Do not add audio, video or large files (the engine renders those on the owner's computer).

## The engine (`engine/`)
`engine/perro-1/` (English) and `engine/perro-2/` (Spanish) are the full Perro skill folders. Read their `SKILL.md`. Rendering needs Node, Chromium and FFmpeg on a real computer; sound packs are not included in this repo.
