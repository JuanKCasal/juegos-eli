# Zombis: último recreo — diseño

**[Juan, 2026-12-31]** Eli prefiere un auto-shooter de tipo *bullet heaven*, en pantalla vertical: un personaje editable con estilo de recortes de papel se equipa con armas y destruye una horda de zombis mientras mejora sus armas y estadísticas. Todo lo demás de esta página es **[Propuesta]**.

**[Juan, 2026-12-31]** Tras verlo Eli: la idea, la dificultad y el ritmo se quedan; cambian la temática (postapocalíptica), el dibujo (lo más cerca posible del estilo de recortes de South Park) y la calidad gráfica.

**[Juan, 2026-12-31]** Con la v0.3.0 «está perfecto»; ahora se quiere en 3D, con aspecto moderno y más opciones de personalización.

**[Juan, 2027-01-01]** Mundos con ambiente y dificultad propios, que se abren al pasar el anterior; un minijefe y un jefe por mundo, con grandes recompensas; más mejoras permanentes, entre ellas subir el nivel inicial de las armas; y peinados y gorro nuevos, parecidos en espíritu a los de South Park, sin que tengan que ser esos. El resto de los detalles es **[Propuesta]**.

## Estilo
- **Muñecos 3D** de cabeza ancha, ojos grandes que se tocan y andar a saltitos, con colores vivos, sombras y luz de atardecer. Figuras, ropa, nombres y combinaciones de color son propios. Los trajes de los protagonistas de la serie no se incluyen, tampoco versiones reconocibles; en su lugar está la «Pandilla» (`PANDILLA` en `personaje.js`), con nueve conjuntos originales.
- **Mundos:** cinco ambientes, cada uno con su suelo, luz, cielo, clima, adornos y ropa de la horda (`mundos.js`). Sin sangre: los zombis salen volando y se deshacen.
- **Cámara:** perspectiva a 66° desde arriba. Muestra casi lo mismo que la vista 2D, para no cambiar la dificultad. Las figuras se inclinan hacia atrás para que se les vea la cara.
- **Profundidad:** lo que está delante del personaje se dibuja encima de él (hasta la v0.4.0 el personaje iba siempre arriba y parecía pisar a los zombis). Además ocupa lugar: los zombis chocan con él. Para no perderlo de vista, su aro de vida se ve tenue a través de la horda, y los jefes y adornos que lo tapan se vuelven traslúcidos.
- **Editor:** 20 categorías y más de 240 piezas, 24 colores (varias piezas llevan dos), vista que gira con el dedo, miniaturas en 3D y hasta seis personajes guardados.

## Reglas
- **Control:** un dedo en cualquier parte mueve al personaje (palanca). Las armas disparan solas. En la PC, flechas o WASD.
- **Partida:** minijefe a los 2:30 y jefe a los 5:00. Vencer al jefe supera el mundo y abre el siguiente; después se puede seguir sin fin.
- **Premios:** el minijefe da 30 monedas y 2 mejoras; el jefe, 120 monedas y 3 mejoras, más 150 monedas la primera vez. Cada mundo suma la mitad de esas monedas. Se cobran al vencerlo, aunque la partida termine ahí.
- **Subir de nivel:** la experiencia que sueltan los zombis da a elegir 1 de 3 mejoras, con 2 cambios de opciones por partida. Caben 4 armas y 4 estadísticas.
- **Evolución:** un arma en nivel 5 evoluciona si se tiene su estadística pareja. La carta muestra la pareja.
- **Combinaciones** **[Juan, 2027-01-01]** (los efectos, **[Propuesta]**): cada nivel de la estadística pareja potencia su arma desde el primero, también ya evolucionada (`par` en `ARMAS`). Además, toda estadística da un premio propio al llegar al nivel 5 (`premio` en `STATS`, números en `PREMIOS`).
- **Camino a la evolución** **[Juan, 2027-01-01]**: en el marcador, cada arma lleva cinco marcas de nivel y el icono de su pareja, apagado mientras falte; con todo listo, brilla. La pausa lo explica en palabras.
- **Entre partidas:** las monedas compran en el taller 13 mejoras del personaje y el nivel con que aparece cada arma (hasta 4), y desbloquean armas iniciales. Dentro de la partida pueden salir todas las armas, también con su nivel comprado.

- **Monedas:** por jefes, sueltas y por tiempo (4 por minuto, se gane o se pierda). Las tres suben con el mundo (`BOTIN.porMundo`).
- **Modo pesadilla** **[Propuesta]**: se abre en cada mundo al vencer a su jefe y se elige en la portada. Zombis más resistentes, rápidos y numerosos, y jefes más duros; las monedas valen la mitad más. Lleva su propia marca (☠) y récord. Está pensado para quien ya llenó el taller: los números de cada mundo, en `PESADILLA` (`balance.js`).
- **Después de la pausa** hay una cuenta de 3, 2, 1.
- **Logros** **[Propuesta]**: diecisiete (`logros.js`), uno por jefe, uno por jefe en pesadilla y siete de destreza. Pagan una vez, se ven desde la portada y no cuentan con trucos. Los jefes ya vencidos y el taller ya lleno se reconocen al abrir.

- **Barra de vida** **[Juan, 2027-01-01]**: sobre la cabeza del personaje, siempre encima de la horda. Verde, amarilla desde la mitad y roja desde un cuarto; el tramo blanco muestra lo que se acaba de perder.
- **Trucos** **[Juan, 2027-01-01]** (cuáles, **[Propuesta]**): botón en la portada y en la pausa. El modo trucos abre mundos y armas, da monedas infinitas y permite elegir nueve trucos; en la pausa hay además tres acciones inmediatas. Se juega sobre una copia del progreso, así que récord, monedas y taller de verdad no cambian. Encenderlo a mitad de partida guarda antes lo ganado; apagarlo, solo fuera de la partida.

| Arma | Pareja | Cada nivel de la pareja | Forma final |
|---|---|---|---|
| Tirachinas de chatarra | Soda triple azúcar | Las tuercas rebotan a otro zombi, con la mitad de daño | Lluvia de chatarra |
| Escopeta de palomitas | Proteína vencida | +1 palomita | Función de medianoche |
| Sartén giratoria | Zapatillas turbo | Gira más rápido, más lejos y crece | Cocina infernal |
| Calcetines apestosos | Curitas usadas | La nube pega más y cura | Arma biológica |
| Cohete de refresco | Megáfono | Explosión más grande y fuerte | Refresco nuclear |
| Pizza bumerán | Panza llena | Más grande y fuerte | Familiar con todo |
| Gato con láser | Moneda trucada | +1 salto del rayo | Gato del apocalipsis |

| Estadística | Premio del nivel 5 |
|---|---|
| Proteína vencida | Reventón: 1 de cada 4 zombis que caen revienta y golpea a los de al lado (no encadena) |
| Soda triple azúcar | Doble burbuja: 1 de cada 5 disparos sale doble (con la sartén, golpes) |
| Panza llena | Coraza de grasa: bloquea un golpe cada 15 s |
| Zapatillas turbo | Suelas ardientes: rastro de fuego al correr |
| Imán de nevera | Tirón: cada 15 s atrae todo lo que se ve |
| Megáfono | Grito: cada 7 s empuja a los que rodean |
| Moneda trucada | Golpe triple: los golpes dobles pasan a triples |
| Curitas usadas | Vendaje de emergencia: con menos de 30 % de vida recupera 35 %, cada 45 s |

**Enemigos:** vecinos, corredores, gordos, escupidores, estampidas de gallinas y cercos. Desde el segundo mundo, blindados (aguantan y casi no retroceden) y zombis bomba (al caer dejan una explosión con aviso).

| Mundo | Minijefe | Jefe | Propio del mundo |
|---|---|---|---|
| 1. Ciudad en ruinas | El Director: embiste | El Basurón Supremo: embiste y dispara en ronda | Dificultad original |
| 2. Pueblo congelado | El Cartero Eterno: lanza cartas | El Abominable: embiste y hace llover nieve | Blindados |
| 3. Desierto del olvido | La Sheriff Podrida: tiros rápidos y gallinas | El Cactus Rey: espinas en ronda, rocas y refuerzos | Zombis bomba |
| 4. Feria embrujada | El Payaso Sin Gracia: embiste y suelta globos | Don Peluche: embiste, dispara en ronda y llama corredores | Los dos anteriores |
| 5. Volcán del fin | El Chef Infernal: fuego y meteoros | El Dragón de Ultratumba: de todo | Meteoros cada 7 segundos |

Lo que cae del cielo avisa con un círculo rojo que se llena.

## Archivos
Los que dibujan figuras, objetos y mundos están en `js/arte/` y los comparten otros juegos: `modelar.js`, `materiales.js`, `figuras.js`, `objetos.js`, `jefes.js`, `mundos.js`, `escenario.js`, `sprites.js`, `iconos.js` y `personaje.js`. El resto está en esta carpeta.
- `modelar.js`: herramientas para construir figuras por código. `materiales.js`: luz, animación de brazos y piernas en la tarjeta gráfica, y copias. `figuras.js`: personas, jefes, gallina y mascotas. `objetos.js`: balas, botín, adornos e iconos.
- `jefes.js`: los cuatro jefes que no son personas. `mundos.js`: aspecto de cada mundo; sus números están en `MUNDOS` (`balance.js`), en el mismo orden.
- `dibujo.js`: escena, cámara, luces, efectos, portada y miniaturas. `escenario.js`: suelo y dónde va cada adorno. `sprites.js`: números, humo y brillos. `iconos.js`: retrata los objetos en una sola imagen para el HTML.
- El arma `nieve` conserva ese identificador para no romper las partidas guardadas.
- `simulacion.js`: reglas, sin pantalla. Devuelve estado y eventos. `opciones` con valor significa que espera una elección.
- `logros.js`: nombre, condición y premio de cada logro.
- `trucos.js`: lista de trucos y su fuerza; la simulación los lee en vivo y `ajustar` los aplica.
- `balance.js`: todos los números. `personaje.js`: opciones del editor (solo datos). `juego.js`: pantallas, sonido y guardado. `estilo.css`: su hoja de estilo.
- **Agregar una forma al editor:** sumarla a `PARTES` y modelarla en `figuras.js`. **Un arma:** sumarla a `ARMAS` y a `disparar` (simulación), con su bala en `BALAS` y su icono en `ICONOS` (`objetos.js`).
- **Un mundo:** sumarlo a `MUNDOS` (`balance.js`) y a `TEMAS` (`mundos.js`) con el mismo `id`, sus adornos en `ADORNOS` y, si brillan, en `LUCES` (`objetos.js`).
- **Guardado** (`je:zombis:`): `aspecto`, `apodo`, `armario` (personajes guardados), `progreso` (monedas, taller, armas, `niveles` de armas, `mundo` elegido y `mundos` con récord y victorias; `v: 2`. Quien ya había ganado en la v0.4.0 empieza con el segundo mundo abierto), `fluidez` (nivel de calidad), `record`, `trucos` (cuáles están encendidos) y `progresoTrucos` (la copia con que se juega en modo trucos; se rehace al encenderlo). `progreso.logros` guarda los conseguidos; si falta, empieza vacío. `progreso.pesadilla` dice si está elegido ese modo, y cada mundo guarda `pesadilla` (victorias) y `segundosPesadilla` (récord); si faltan, empiezan en cero. El aspecto lleva `v: 2`; `revisar` adapta los de la versión 2D.

## Balance
`node pruebas/zombis.mjs [partidas] [filtro]`. Meta: que cada mundo se sienta tan difícil como el primero para quien llega con el taller esperado, y que volver con más mejoras se note. **v0.11.0:** las combinaciones subían las victorias del mundo 1 de 38 % a 69 %. Para conservar la dificultad que le gusta a Eli, la vida de la horda crece más con los minutos (`vidaPorMinuto`), y subieron la del mundo 2 y las de pesadilla. Medido con 120 partidas, jugador «normal»: mundos 1 a 5, 37 / 46 / 36 / 48 / 48 % (antes 38 / 46 / 39 / 50 / 47); pesadilla, 59 / 54 / 56 / 42 / 70 % (antes 56 / 55 / 55 / 38 / 63). El «principiante» gana más que antes en el mundo 1: 49 % frente a 28 %. Arma inicial: cohete 68 % (antes 54), sartén 44 % (antes 48). Las tablas que siguen son anteriores.

Medido en v0.9.0 con el jugador «normal»:

| Mundo | Gana | Monedas por partida (media) |
|---|---|---|
| 1 (40 partidas) | 35 % | 133 |
| 2 (120) | 46 % | 248 |
| 3 (120) | 39 % | 328 |
| 4 (120) | 50 % | 550 |
| 5 (120) | 47 % | 679 |

En la v0.10.0 el modo normal no cambió. Con el taller completo el mundo 5 normal se gana 98 % de las veces; en **pesadilla** (40 partidas por mundo, jugador «normal» con todo comprado):

| Mundo | Gana | Monedas por partida (media) |
|---|---|---|
| 1 | 40 % | 335 |
| 2 | 50 % | 575 |
| 3 | 53 % | 882 |
| 4 | 53 % | 941 |
| 5 | 50 % (experto, 78 %) | 1297 |

Conviene mirar la media de monedas: la mediana salta según caiga de un lado u otro del premio del jefe. Arma inicial en el mundo 1: calcetines gana 34 %, pizza 60 % y las demás quedan entre esas dos. Sin mejoras, del mundo 3 en adelante no gana nunca. El taller esperado está en `LLEGADA` (`pruebas/zombis.mjs`); es una suposición y conviene contrastarla con las monedas que junte Eli de verdad.

## Fluidez
Cada figura se modela una vez y la tarjeta gráfica la repite, así que una horda completa son unas 50 órdenes de dibujo. Los modelos se preparan de a uno: rápido en la portada y, si se entra pronto, durante los primeros 9 segundos de partida. En calidad automática, si el teléfono no llega a unos 45 cuadros por segundo el juego baja la nitidez por pasos y luego quita las sombras; tras 20 segundos por encima de 55 recupera un paso (uno por partida). En el menú se puede fijar la calidad y mostrar los cuadros por segundo. **Falta medirlo en un teléfono real.** Si no alcanza, lo primero que conviene recortar son los triángulos de los zombis (`DET` en `dibujo.js`) y los adornos.
