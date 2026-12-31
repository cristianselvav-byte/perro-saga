# Invasión arcade (criaturas de videojuego atacan la ciudad)

Carpeta: `generos/invasion-arcade/` · Usá SOLO estas reglas cuando el capítulo del día es de este género. No mezcles géneros.

## Lo que el público ama de este género
Criaturas de colores con forma de juego viejo atacando un lugar real; el chiste de que los "malos para todo" son los únicos que saben ganar; la nostalgia de los juegos de antes; destrucción espectacular sin sangre.

## Forma de la trama
Un mensaje o una señal despierta a las criaturas → primera aparición chica y graciosa → el gobierno o los adultos fallan → llaman al don nadie que solo sabe jugar → el equipo de inadaptados aprende las "reglas" de cada criatura → revelación a la mitad (las criaturas vienen por un malentendido, o alguien las manda) → batalla final en la plaza más grande, ganada con un truco de juego.

## Ganchos (primer minuto)
- Una criatura de cubitos que se come un poste de luz entero y hace un sonido de juego.
- La ciudad recibe un mensaje en pantalla: "NIVEL 1".
- El héroe es el único que se ríe, porque ya sabe cómo se gana.

## Ritmo (serie vs cine clásico)
Cine de acción y comedia: tomas abiertas enormes, cortes rápidos de 1-2 segundos en el ataque, una pausa con chiste antes de cada nivel nuevo.

## Cámara y cortes (Perro: `story_helpers.py`)
`reveal_rise` sobre la ciudad con la criatura gigante; `worm` desde el piso mirando arriba; `crash_zoom` en la cara del héroe cuando entiende la regla; `drone_fly` (cuando exista) entre rayos y edificios; `orbit360` en el disparo final.

## Efectos y física (Perro)
`pixel_shatter` en todo lo que se rompe, `arcade_shot` para los rayos, `color_burst` en cada criatura vencida, `hud_pop` con puntos y "NIVEL 2", `glitch` cuando aparece una criatura nueva, `neon_rim` de noche. Ver `REFERENCIAS-VISUALES.md`.

## Música y sonido
Sintetizador retro de 8 bits mezclado con orquesta y tambores grandes; sonidos de moneda, de "game over", de salto y de disparo láser (hechos en código: `sfx_synth.py`); multitud gritando y alarmas.

## Marcas de voz para ElevenLabs
[panicking, fast] para la gente, [confident, deadpan] para el héroe gamer, [excited, fast] en la batalla, [whispers] al explicar el truco, [laughs] al ganar, [shouts] "¡NIVEL DOS!".

## Ideas de capítulos
- Las criaturas de cubitos solo pueden moverse en línea recta, y el pueblo se llena de calles con curvas para atraparlas.
- Un abuelo que fue campeón de maquinitas en 1982 vuelve a ser el héroe.
- La criatura final es gigante, pero se distrae con cualquier cosa que brille.

Todo original: describimos el género con nuestras palabras. Nunca copiamos personajes, nombres, logos ni tramas de películas, series o videojuegos famosos.
