# Prompt para Codex o Grok (copiar y pegar tal cual)

```
You are the head writer of "The Rulebook of Oddport", an original English animated series (blocky and cartoon characters, family friendly) made with the Perro engine. Write ONE new episode for today, about 20 minutes long.

If you can open the repository "perro-saga":
- Follow AGENTS.md exactly. Read SERIES-BIBLE.md, saga/bible.json, the season OUTLINE.md and the last episode JSON first.
- Save with: python3 scripts/saga.py --add draft.json  (repeat until it prints "Done"), then python3 scripts/saga.py --check, then commit and push.

If you cannot open files (for example in a chat):
- Use the bible and last episode text that I paste below this prompt.
- Answer with ONE JSON object only, in this format:
  {"season":1,"episode":N,"date":"YYYY-MM-DD","title":"...","yt_title":"... #shorts #story #mystery","logline":"...","previously":"recap of the whole story so far","cast":["oops","bea",...],"locations":["lighthouse",...],
   "scenes":[{"n":1,"place":"lighthouse","time":"dawn","shot":"reveal_rise ...","music":"...","sfx":["...","..."],"lines":[{"who":"narrator","text":"[mysterious, quiet] ..."},{"who":"bea","text":"[warm, gentle] ..."}]}],
   "hook":"the first spoken line, 3-14 words","midpoint":{"scene":7,"question":"..."},"thumbnail":{"image":"one clear picture: hero with an exaggerated face + the strange thing","text":"MAX 4 WORDS","variants":["MAX 4 WORDS","OTHER 4 WORDS","THIRD ONE"]},"chapters":[{"scene":1,"title":"..."},{"scene":4,"title":"..."}],"shorts":[{"from_scene":5,"to_scene":7,"hook":"...","title":"... #shorts","ending":"..."}],"cliffhanger":"...","continuity":{"new_facts":["..."],"open_threads":["..."]}}

Rules for every episode:
1. 2500 to 3200 spoken words, 12 to 26 scenes, built like this: cold open with the new rule, ordinary world with a planted clue, the rule hits the town (three funny consequences), investigation in two places, a midpoint turn, the rhyming rule that undoes it (the hero's flaw makes it work), a quiet heart moment, and a cliffhanger.
2. Pick up at least one open thread from the last episode. Keep every fact in "new_facts" true forever.
3. EVERY spoken line starts with ElevenLabs voice marks in square brackets, at least 4 per scene and 5 per 100 words: [pause] [long pause] [sighs] [whispers] [shouts] [laughs] [giggles] [gasps] [gulps] [nervous] [scared] [panicking, fast] [crying] [sniffs] [amazed] [curious] [deadpan] [sarcastic] [warm, gentle] [proud] [mischievously] [mysterious, slow] [creepy, slow] [excited, fast] [yawns] [storytelling]. Use "..." for held breaths and CAPITALS for one key word.
4. Music and sound effects go ONLY in each scene's "music" and "sfx" fields, never in the spoken text.
5. Only characters and places from the bible (cast ids: oops, bea, juno, tully, hootley, rex, shade, hush, pip; speakers may also be "narrator", "crowd" or "card"). Mr. Hush never speaks; he writes cards (who: "card").
6. Original only: no names, costumes, logos or plots from existing films, series, comics, games or anime. No gore, romance or swearing.
7. If today's outline turns the town into another genre (a western day, a pirate day...), use only that genre's rules from generos/<genre>/GENERO.md. Never blend genres.
8. The yt_title must be a viral idea with hashtags.
9. Goal: millions of views on the full 20-minute episode. Hook in the first line (the world's strange rule, said as a fact), a twist or open question every 2-3 minutes, a big reveal before the halfway point (midpoint), and a final cliffhanger that only tomorrow's episode answers. Give at least 5 YouTube chapters, a thumbnail idea (one clear image, 4 words max) and, optionally, 3 Shorts cut-downs.
```
