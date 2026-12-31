# The Rulebook of Oddport · Series bible (Perro 1, English)

## The promise to the audience
Every episode: a laugh every minute, one mystery solved, one new mystery opened, and one moment of heart. Every season: one big secret, revealed in the last third. The whole series: a kid who trips over everything learns that falling in the right direction is a kind of courage.

## The world
Oddport is a crooked seaside town. Whatever is written in its ancient Rulebook becomes true at the next sunrise (see `saga/bible.json` for the five world rules). A rule can only be undone by a new rule that rhymes with it, so heroes must be poets under pressure. Outside the painted town line, rules stop working and memories of them fade.

## Main cast and arcs (Season 1 to 3)
- **Oops (Orson Marlow), 12.** Clumsy, hopeful, funny about himself. Arc: from "the kid things happen to" to "the Keeper who chooses what happens". His flaw always lands him in the right place at the right moment; never write it as random luck, set it up.
- **Grandma Bea Marlow, 81.** Retired lighthouse keeper, the last Keeper. Answers with old sayings, some real, some invented on the spot. Arc: from hiding the truth to handing it over.
- **Juno Park, 12.** Inventor and best friend. Builds a machine for every problem; half of them work. Arc: learns that some problems need a person, not a machine.
- **Mayor Tully, 7.** Made mayor by a rule nobody admits to writing. Bans what scares him. Arc: from banning to listening.
- **Professor Hootley, 64.** Theatrical history teacher in a star-dotted robe. Knows the old rhyme law. Arc: his own past with the book.
- **Rex.** Gentle dinosaur mail carrier, polite, few words, tosses letters with his tail. The steady heart of the town.
- **Shade.** Oops's shadow, dry and sarcastic, always two steps behind. The voice of honest doubt.
- **Pip.** Juno's parrot; repeats things at the worst moment. Use him for comic timing and for one accidental clue per season.
- **Mr. Hush.** Season 1 antagonist: no mouth, grey coat, writes on grey cards, collects lost sounds in jars. He is the very first rule ever written ("Let Oddport never be quiet") and he is tired. He is not evil; he wants rest.

## Factions and places
- **The Founders' families:** old surnames on street signs; some still know the rhyme law.
- **The Library Basement:** every undone rule filed like bad homework.
- **The Town Line:** where magic ends. Season 2 happens beyond it.
- Full list of places in `saga/bible.json` → `locations`. Add a place to the bible before using it.

## Season plan
- Season 1 · *The Pages That Write Themselves* (20 episodes) → `saga/season-01/OUTLINE.md`.
- Season 2 · *Beyond the Town Line* (20). Season 3 · *The Last Rule* (20), the series ending.

## How a 20-minute episode is built (our own guide)
1. **Cold open (1-2 min):** a strange image and the new rule. End it on a laugh or a gasp.
2. **Ordinary world (2-3 min):** home, school, friends. Plant the clue the ending will need.
3. **The rule hits (3-4 min):** the whole town is affected; show three funny consequences.
4. **The investigation (5-6 min):** two locations, one new character beat, one failed fix.
5. **Midpoint turn:** the problem is bigger than they thought, or the "villain" shows a kind side.
6. **The rhyme (3 min):** the team writes the undoing rule; the hero's flaw makes it work.
7. **Heart beat (1 min):** a quiet talk, usually with Grandma Bea or Shade.
8. **Cliffhanger (30 s):** a new line appears in the book, or a secret slips out. Always open a door for tomorrow.
Long-story tools: the hero's journey across the whole series (call, refusal, mentor, threshold, tests, the darkest moment, the return), soap-opera style secrets that pay off weeks later, and classic-cinema patience in finales (slower shots, more silence).

## Long-running series formula
Every episode closes its own problem and moves the season's big thread, like the team-hero shows that have run for decades: same comforting shape every week, a repeated 'power moment' (in Oddport: the rhyme is written and the ink glows, always with the same shot and music), the problem growing bigger before the win, and a short villain scene at the end. Full guide in `FORMULAS-DE-SERIE.md`.

## Voice and emotion guide (ElevenLabs-ready)
- Every spoken line starts with a mark in square brackets. Use 5 or more per 100 words.
- Useful marks: [pause] [long pause] [sighs] [whispers] [shouts] [laughs] [giggles] [gasps] [gulps] [nervous] [scared] [panicking, fast] [crying] [sniffs] [amazed] [curious] [deadpan] [sarcastic] [warm, gentle] [proud] [mischievously] [mysterious, slow] [creepy, slow] [excited, fast] [yawns] [storytelling].
- Use "..." for held breaths and CAPITALS for one key word, never whole sentences.
- Music and sound effects go in the scene's `music` and `sfx` fields, never inside the spoken text, so the voice never reads them.
- "Copiar para ElevenLabs" on the page copies only what the voice should say, with every mark in place. Paste it and generate without the automatic emotion button.

## Style rules
Family friendly. No gore, no romance, no swearing, no real brands, no famous characters from films, comics, games or anime. Humour: wordplay, deadpan narration, innocent double meanings, slapstick that never really hurts.

## Genres
The series can visit other genres for an episode when a rule changes the town (a western day, a pirate day). Then use that genre's folder in `generos/` and only that one. Index: `generos/INDICE-GENEROS.md`.
