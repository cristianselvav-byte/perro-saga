# Viralidad para capítulos largos de 20 minutos (meta: 10 millones de vistas)

Lo que publicás es el capítulo completo de unos 20 minutos en YouTube. Todo en Perro (guion, look, cámaras, sonido) sirve a una sola cosa: que la gente empiece a verlo, no lo suelte y vuelva mañana. Los Shorts son un extra opcional para traer gente al capítulo largo.

## 1. Los primeros 30 segundos (el arranque decide todo)
- La primera frase es el gancho (campo `hook`, de 3 a 14 palabras): la regla rara del mundo dicha como un hecho. Nada de "hola, bienvenidos".
- En los primeros 30 segundos se ve el problema del día y una imagen que nadie ha visto antes.
- El narrador promete algo: "y esa noche, todo el pueblo se quedó callado". La gente se queda para ver cómo pasó.

## 2. Mantener a la gente (cada 2 o 3 minutos)
- Un giro, una pregunta abierta o una sorpresa cada 2 o 3 minutos. Si en un tramo no pasa nada nuevo, se corta.
- Abrí preguntas antes de cerrar otras: la gente se queda por la pregunta que todavía no tiene respuesta.
- Cambio de lugar, de cámara o de música en cada escena. La cámara de cine (orbit360, worm, reveal_rise, crash_zoom) va en los momentos grandes, no siempre.
- Un chiste o una cara graciosa por minuto, más o menos, para que nunca se ponga pesado.

## 3. El gancho de la mitad
- Antes de la mitad del capítulo (campo `midpoint`), una revelación que cambia lo que creíamos: "nadie en el cuarto escribió esa regla". Es el momento donde más gente se va si no pasa nada.

## 4. El final
- El problema del día se resuelve, con un momento de corazón.
- Al final, una puerta nueva (campo `cliffhanger`): una pregunta que solo se contesta en el capítulo de mañana. Sin eso, no vuelven.

## 5. Título, miniatura y capítulos de YouTube
- Título (`yt_title`): una idea viral, una curiosidad clara, con hashtags. Corto, que se entienda en un segundo.
- Miniatura (`thumbnail`): una sola imagen clara (un personaje con cara de sorpresa y la cosa rara) y máximo 4 palabras grandes.
- Capítulos (`chapters`): la página calcula los tiempos. Tocá "Copiar capítulos para YouTube" y pegalo en la descripción. Los capítulos ayudan a que YouTube lo recomiende.
- La descripción sigue tu regla: gancho, el mundo y su regla, el giro, final abierto, una pregunta de "solo respuestas equivocadas", invitación a seguir y hashtags fuertes.

## 6. Serie que engancha
- Mismo pueblo, mismos personajes, una historia grande por temporada: la gente sigue la serie como una novela.
- Cada capítulo se entiende solo, pero premia al que vio los anteriores.
- Publicá a la misma hora todos los días.

## 7. Shorts (opcional)
- De cada capítulo salen 3 cortes de 45 a 60 segundos (campo `shorts`): gancho en el primer segundo, corte justo antes de la respuesta, y "capítulo completo en el canal".

## 8. Lo que el revisor exige
`python3 scripts/saga.py --check` rechaza el capítulo si falta el gancho, si el gancho no es la primera frase, si no hay gancho a la mitad, si faltan los capítulos de YouTube, la miniatura o el final con pregunta nueva.
