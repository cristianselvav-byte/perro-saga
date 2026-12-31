# Guía de español para Perro 2 (guiones en español)

Perro 2 escribe todo en español. Esta guía dice cómo escribirlo bien, cómo marcar el acento de cada país y qué humor se permite. Todo en nuestras palabras.

## 1. Ortografía y tildes (revisión obligatoria)
- Tildes en preguntas y exclamaciones: qué, quién, cómo, cuándo, dónde, cuánto, cuál (¿Qué pasó? / No sé qué pasó).
- Signos de apertura siempre: ¿...? y ¡...!
- Palabras que más se olvidan: también, está, están, más (cantidad), sí (afirmación), él (persona), tú (persona), mí (después de preposición), aquí, allá, ahí, después, todavía, jamás, mamá, papá, corazón, canción, ratón, camión, avión, misión, película, música, número, último, rápido, fácil, difícil, árbol, lápiz, día, río, tío, mío, había, sería, podría, tenía, quería, envía, país, raíz, oído, baúl.
- Voseo nicaragüense y rioplatense lleva tilde en la sílaba final: vos sabés, tenés, querés, podés, venís, decís; mirá, vení, decime, contame, fijate.
- Validador: `python3 scripts/tildes.py archivo.txt` marca (es una ayuda: palabras como "esta", "mas" o "sabes" pueden ir sin tilde y no las marca) las palabras de esta lista escritas sin tilde y los signos ¿ ¡ que faltan. Corregí todo lo que marque antes de grabar.

## 2. Acentos y forma de hablar por país
Usá UN país por personaje y mantenelo en toda la serie. Para la voz (ElevenLabs o vos mismo), poné la marca de acento al inicio del personaje la primera vez, por ejemplo `[acento nicaragüense, relajado]`.

| País | Trato | Ritmo y sonido | Palabras y frases propias (ejemplos) |
|---|---|---|---|
| Nicaragua | vos (sabés, tenés) | relajado, se aspira la s final | chele, chunche, tuani, chocho, maje, ideay, hijo de la guayaba, pinolero, chavalo, chiva |
| Honduras | vos y usted | cantadito, suave | cipote, catracho, macanudo, cheque, pisto, alero |
| El Salvador | vos | rápido, cariñoso | cipote, chivo, chero, bayunco, pisto |
| Guatemala | vos | pausado, cortés | patojo, chilero, chapín, cuate, pisto |
| Costa Rica | usted (hasta con amigos) | suave, la rr arrastrada | mae, pura vida, tuanis, diay, chunche, brete |
| Panamá | tú | rápido, mezcla con inglés | ¡Qué xopá!, chuleta, pelao, chantin, buco |
| México | tú | melódico, final cantado | güey, chido, órale, ¿neta?, chamba, ahorita |
| Cuba | tú | muy rápido, se comen letras (pa'llá) | asere, ¿qué bolá?, acere, guagua, jamar, chévere |
| Puerto Rico | tú | la r suena como l en final de sílaba | boricua, wepa, chévere, janguear, bregar |
| Rep. Dominicana | tú | rapidísimo, se comen la s | ¿qué lo qué?, vaina, tíguere, chin, jevi |
| Venezuela | tú | expresivo | chamo, pana, chévere, arrecho, burda, ¡épale! |
| Colombia (Bogotá) | usted y sumercé | claro, educado | parce, bacano, chévere, ¡qué chimba! (solo jóvenes), juemadre |
| Colombia (costa) | tú | rápido, alegre | ajá, ¡eche!, mondá (evitar), bacanería |
| Ecuador | tú y usted | pausado, terminado en "pes" | ñaño, chuta, chévere, achachay |
| Perú | tú | claro, pausado | pata, chamba, causa, jato, bacán |
| Bolivia | tú | pausado | jailón, cumpa, chango |
| Chile | tú (y voseo verbal: ¿cómo estái?) | rapidísimo, finales cortos | weón (evitar con niños), cachai, bacán, al tiro, fome |
| Argentina | vos (che, mirá) | la ll suena "sh", entonación italiana | che, boludo (evitar con niños), copado, laburo, re, bárbaro |
| Uruguay | vos y tú | como Argentina, más suave | ta, bo, gurí, botija |
| Paraguay | vos | mezcla con guaraní | che ra'a, jopara, ¡nde! |
| España | tú y vosotros | la z y la c suenan "th" | tío, guay, mola, vale, flipar, chaval |

Regla de oro: la palabra local tiene que sonar natural en ese personaje. Si dudás, usá español neutro.

## 3. Humor permitido
- Doble sentido inocente (que un niño no entienda y un adulto se ría): sí, con moderación y sin nada sexual explícito.
- Humor negro suave (la muerte de un pez dorado, la mala suerte absurda): sí, marcalo en el guion como `[humor negro]` para revisarlo.
- Humor de costumbres y diferencias entre países (cómo cada país dice "bus", cómo cada abuela regaña): sí, riéndonos CON la gente.
- No: chistes racistas o de estereotipos étnicos, burlas por cómo se ve alguien, por su religión, su discapacidad o su pobreza. Aunque se llamen "de los buenos", no van, porque YouTube y TikTok los castigan y le duelen a gente real.
- La cultura se muestra con respeto y bien investigada: comidas, fiestas, leyendas y frases correctas de cada país.

## 4. Marcas de voz en español (ElevenLabs)
Las marcas pueden ir en inglés, que ElevenLabs entiende mejor: [whispers], [sighs], [laughs], [shouts], [pause]. Para el acento: [acento cubano, rápido], [acento argentino], [acento mexicano, alegre].
