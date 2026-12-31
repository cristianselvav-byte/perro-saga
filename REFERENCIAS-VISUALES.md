# Referencias visuales de Perro: "mundo de videojuego brillante"

Cristhian puso como referencia de lo que espera ver dos películas sobre videojuegos (un personaje de fondo que descubre que vive dentro de un juego, y un mundo virtual al que se entra con gafas). Las usamos SOLO como inspiración de estilo: look, ritmo, cortes y ganchos. Nunca copiamos sus personajes, logos, escenas, diálogos ni nombres.

## El look que buscamos
- Colores muy vivos y saturados, de día casi siempre, con cielo limpio y sol fuerte (el look "perro" ya va hacia ahí).
- Superficies con brillo: plástico y metal pulido, reflejos en los charcos y las ventanas, bordes de luz (rim light) en los personajes.
- Mundo lleno de vida: gente de fondo haciendo cosas, autos, carteles, luces, humo, pájaros; nada de calles vacías.
- Efectos "de juego" encima de la imagen: números o íconos que saltan, destellos al tocar algo, barras de energía, chispas y explosiones de color. Diseño propio, sin interfaces de juegos reales.
- Un toque de mundo digital: partículas que se arman y desarman, bordes que brillan cuando algo "se carga", el mundo que se deforma un segundo cuando una regla cambia (en Oddport, cuando el libro escribe).

## Cámara y cortes
- Cámara que vuela: subidas para revelar la ciudad (`reveal_rise`), pasadas rápidas entre edificios, vuelta completa al héroe en el momento grande (`orbit360`).
- Acción con cortes rápidos (1 a 2 segundos) y momentos lentos en cámara lenta justo en el golpe o la sorpresa.
- Contraste de escala: el personaje chiquito frente a algo gigante (`worm`, `high`).
- El chiste visual en el fondo mientras pasa la acción adelante: premia al que vuelve a ver.

## Ganchos y forma de contar
- Empezar con el personaje en su vida "normal y repetida", y romperla en el primer minuto con algo imposible.
- El héroe es un don nadie que se da cuenta de que puede cambiar las reglas: la gente se identifica.
- Cada "nivel" sube la apuesta: problema chico, problema del pueblo, problema del mundo.
- Humor en medio del peligro: el personaje dice lo que el público está pensando.
- Mezcla de mundo real y mundo de reglas: lo que pasa en uno cambia el otro.

## Qué significa para el motor (tareas en PERRO-1000-IDEAS)
- Más brillo y reflejos en materiales, rim light más fuerte en el héroe.
- Paquete de efectos "pop": íconos y números que saltan, destellos, barras, confeti de luz.
- Efecto "el mundo se reescribe": ondas y partículas cuando cambia una regla.
- Multitudes de fondo con acciones simples en bucle.
- Cámara voladora con trayectorias suaves entre puntos.

## Tercera referencia: la invasión de criaturas tipo arcade
Una película donde criaturas de videojuegos viejos atacan una ciudad real (otra vez: solo el estilo, sin sus criaturas ni sus escenas).
- Destrucción en cuadritos: cuando algo es golpeado, no se rompe en pedazos normales, se deshace en cubos de color que caen y rebotan, y a veces se vuelven a armar.
- Paleta arcade: colores puros y brillantes (amarillo, magenta, cian, verde lima) que brillan de noche sobre una ciudad más gris.
- Escala enorme: tomas muy abiertas de la ciudad con la criatura gigante, y después cortes rápidos a la gente corriendo y al héroe.
- Disparos de arcade: rayos de luz con sonido de juego, explosiones de partículas de colores, puntos que saltan cuando se gana.
- Música retro de sintetizador mezclada con orquesta en los momentos grandes.

## Cuarta referencia: la magia que dobla el mundo (películas de un hechicero de cómic)
Solo la técnica de los efectos, para NUESTROS magos (en Oddport, cuando el libro reescribe el pueblo). Nada de sus personajes, símbolos, capas ni trajes.
- El mundo se dobla: calles y edificios que se pliegan como papel, se repiten como caleidoscopio y giran sobre sí mismos.
- Portales de chispas: un anillo de chispas naranjas que gira y deja ver otro lugar adentro.
- Círculos y escudos de luz: figuras geométricas brillantes que se arman en el aire alrededor de las manos.
- El cuerpo de luz: el espíritu del personaje sale del cuerpo como una silueta transparente y brillante.
- Tiempo al revés: cosas rotas que se vuelven a armar solas, con los pedazos volando hacia atrás.
- Mundo espejo: todo con un brillo de cristal y reflejos que no siguen al personaje.

## Quinta referencia: peleas pesadas y trajes mecánicos (películas de héroes con armadura)
Solo la técnica: destrucción, peleas con peso y armaduras que se arman. Nada de sus personajes, trajes ni logos.
- La armadura se arma sola: piezas que vuelan desde todos lados y se encajan sobre el personaje con clics, chispas y luces que se prenden.
- Traje gigante: una armadura más grande para el pelea contra algo enorme, que cae del cielo en pedazos y se arma alrededor del primer traje.
- Golpes con peso: cámara lenta justo antes del golpe, temblor de pantalla, onda de polvo en el piso y el sonido grave un instante después.
- Destrucción de edificios: paredes que se rompen en bloques, vidrios que vuelan, el edificio que se dobla y cae con polvo.
- Vuelos: estela de luz de los propulsores y la cámara persiguiendo al personaje entre edificios.
- Detalle de la armadura (lo que más le gustó): placas que se deslizan una sobre otra en capas, bisagras y pistones que se ven moverse, líneas finas entre paneles, un núcleo de luz en el pecho que se prende primero y "despierta" al traje, visores que se cierran con un clic, y piezas que giran antes de encajar. En Perro: armaduras propias hechas de piezas con nombre (casco, pecho, hombros, brazos, piernas) que el motor anima por orden, con chispas y un sonido metálico por pieza.

## Patrones de historia que tomamos de las cinco (con nuestras palabras)
- El don nadie: alguien que nadie toma en serio descubre que es el único que entiende las reglas del juego.
- Equipo de inadaptados: cada uno con una habilidad rara que al final es clave.
- La amenaza sube por niveles: primero algo chico y gracioso, después el barrio, después la ciudad entera.
- Revelación a la mitad: el que parecía el malo tiene una razón, o el mundo no es lo que creíamos.
- Gran batalla final con todos los personajes juntos y una idea ingeniosa, no solo fuerza.
- Chistes en medio del peligro y cameos de nuestros propios personajes de otras historias.

## Paquete de efectos que viene al motor (en orden)
1. `pixel_shatter`: un objeto se rompe en cubos de color con física (caen, rebotan) y puede volver a armarse.
2. `glitch`: la imagen se corta en franjas, se separan los colores y aparecen líneas como de pantalla vieja.
3. `hud_pop`: números, corazones, barras de vida y monedas que saltan sobre la escena.
4. `world_build`: una cuadrícula de luz que se convierte en el mundo alrededor del personaje.
5. `arcade_shot`: rayos de luz de colores con estela y chispas al pegar.
6. `color_burst`: explosión de partículas de colores.
7. `neon_rim`: borde de luz neón en los personajes y más brillo (bloom).
8. `drone_fly`: cámara que vuela entre los efectos y los edificios.
9. `world_fold`: el mundo se dobla y se repite como caleidoscopio.
10. `spark_portal`: anillo de chispas que gira y muestra otro lugar.
11. `spell_circle`: círculos y escudos de luz geométricos.
12. `rewind`: pedazos que vuelven a armarse hacia atrás.
13. `astral_glow`: silueta de luz que sale del cuerpo.
14. `mirror_shimmer`: brillo de cristal y reflejos raros.
15. `armor_assemble`: piezas que vuelan y se encajan sobre el personaje.
16. `heavy_impact`: cámara lenta, temblor, onda de polvo y sonido grave.
17. `building_collapse`: paredes en bloques, vidrios y polvo, el edificio que cae.
18. `thruster_trail`: estela de propulsores para los vuelos.
