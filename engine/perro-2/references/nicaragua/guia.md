# Guía de Nicaragua para Lechita 1.5

## Cómo habla
Voseo siempre: vos tenés, podés, querés, sos, mirá, corré, no corrás. Dos a seis palabras de aquí por guion, donde caigan solas:
idiay (sorpresa o "¿y entonces?"), fijate que, chavalo / chavala, tuani, dale pues, chunche (cosa), bacanal (fiesta), la pulpería, el barrio, puej.
Nada de groserías: es para todo público. Nada de "tú", "vosotros", "coche" ni "guay".

## De dónde salen las historias
| Personaje | La leyenda, en corto | Una vuelta chistosa e inofensiva |
|---|---|---|
| La Gigantona y el Enano Cabezón | muñeca gigante que baila con tambores y su compañero de cabeza enorme; tradición de León | baila sola porque nadie la invita a sentarse |
| El Cadejo | perro que acompaña de noche; el blanco cuida, el negro asusta | solo quiere que alguien lo invite a cenar |
| La Cegua | mujer que asusta a los que andan de noche | perdió la peineta y nadie la deja preguntar |
| La Carreta Nagua | carreta que se oye pasar de noche | va tarde a una mudanza |
| El Güegüense | el viejo pícaro del teatro popular | siempre "no oye" cuando le cobran |

Son tradiciones queridas: reírse con ellas, nunca de ellas. No usar política, personas reales, marcas ni burlas a un pueblo o acento. Si un dato puede ser falso, comprobarlo o dejarlo fuera.

## Lugares (escenas de `helpers.py`)
| Escena | Qué se ve |
|---|---|
| `granada`, `granada_tarde`, `granada_noche` | calle colonial de colores, adoquín, iglesia y volcán al fondo |
| `ometepe`, `ometepe_tarde` | orilla del lago con dos volcanes, palmeras y arena |
| `pulperia`, `pulperia_noche` | pulpería con rótulo. `setParams`: `nombre`, `lema`, `wall` |
| `patio`, `patio_noche` | patio de tierra con casa de zinc, cerco y volcán |

## Cosas (`nica(it("clave", x, y, z, s=1, yaw=0), ...)` en `vfx`)
- Comida: `gallopinto`, `nacatamal`, `nacatamalabierto`, `vigoron`, `quesillo`, `fresco`, `raspado`, `cafe`. Mesa servida: `MESA(x, z, "gallopinto", "cafe")`; la gente va detrás (z menor).
- Animales: `gallina`, `perro`, `chancho`.
- Otros: `marimba`, `tambor`, `mesa`, `fogon`, `hamaca`, `lancha`, `rancho`, `puesto`, `caponera`, `bus`.
- `GIGANTONA(x, z, to=, cue=, end=, faces=, dance=)`: mide 12 y su cara queda a la altura 10. `ENANO(x, z, ...)`: mide 6 y su cara queda a 3.5.
- Gente del barrio detrás: `GENTE(seed)` en `crowds` (paleta `nica`).

## Ropa y pelo (`cast.json`)
Pelo: `trenzas`, `sombrero`, `gorra`. Torso: `guayabera` {color, trim}, `huipil` {color, ribbons}, `camiseta` {color, ink, text}. Ver `ejemplo-cast.json`.

## Música
`python scripts/musica_nica.py musica.wav 60 fiesta` (o `misterio`): marimba y tambor hechos en código, melodía original. Luego `mix_audio.py ... --music musica.wav --bed-db 11`.

## Encuadre
- Con la Gigantona, mirar a la altura 9 o 10 para la cara; con una persona, 4.5. Para juntar a los dos, ponerla 8 a 10 más atrás.
- El Enano: mirar a la altura 2.7 a distancia 11, así el texto no le tapa la boca.
- Escribir los números con letras en el guion ("tres de la mañana"), para que la voz los lea bien.
