# Carriles — diseño

**[Juan, 2026-12-31]** Una plataforma con tres carriles: por uno vienen mejoras del arma, por otro compañeros y por el del medio enemigos. Se mejora a medida que el juego se hace más difícil. Personajes y nombres originales.

**[Juan, 2027-01-01]** En 3D y con los mismos recursos que «Zombis». El resto de los detalles es **[Propuesta]**.

## Imagen de referencia
Es de otro juego y no se sube al repo. Muestra:
- Vista vertical desde atrás y arriba: un puente de losas de piedra con muros a los lados, nieve y pinos al fondo.
- Abajo, el héroe de espaldas con un círculo verde a los pies, disparando hacia arriba.
- Dos puertas translúcidas, azul a la izquierda (lanzacohetes) y roja a la derecha (dos revólveres), separadas por postes.
- Al fondo, grupos de enemigos iguales con casco rojo que bajan hacia el jugador, y una bola de nieve gigante con el número **245**, que parece ser la vida que le queda.

La foto tiene dos puertas y un camino ancho; los tres carriles son la versión de Juan y mandan sobre la foto.

## Reglas
- **Control:** un dedo; arrastrar a los lados mueve al grupo. El disparo es automático y va recto por el carril donde se está. En la PC, flechas.
- **Carriles:** izquierda (azul), armas; centro, zombis; derecha (verde), amigos.
- **La decisión del juego:** ir a un costado da poder, pero deja el centro sin defensa. Todo el balance debe cuidar esa tensión.
- **Puertas:** traen un arma o amigos y un número. Se rompen a disparos y, al llegar a cero, el premio se recoge solo. Si pasan de largo, se pierden.
- **Amigos:** corren con el héroe, disparan y hacen de vida. Si un zombi cruza la línea, cae uno o más; sin amigos, el héroe pierde uno de sus tres corazones. Con el grupo lleno (12), la puerta trae una sopa que cura un corazón.
- **Personaje y amigos:** el héroe es el personaje creado en «Zombis», con su mascota. Los amigos son los personajes guardados en «Mis personajes» y, después, la Pandilla. Solo se leen.
- **Oleadas:** la primera sale a los 5 segundos, para que dé tiempo a abrir antes una puerta de armas; después, cada 12. Cada 3, una bola gigante que empuja el minijefe del mundo; cada 4, el jefe, que llama corredores.
- **Caídas:** desde la oleada 3 cae algo del cielo sobre el héroe. Un círculo rojo avisa antes (1 segundo al empezar, cada vez menos); quien no se aparta pierde un amigo (más adelante, varios).
- **Mundos:** cuando el jefe cae (o cruza la línea) el puente entra al mundo siguiente; tras el quinto vuelve el primero. Solo cambia el aspecto: la dificultad la ponen las oleadas.
- **Puertas de elección [Propuesta]:** al entrar a cada mundo aparecen dos puertas juntas, azul y roja, con un premio distinto cada una. No se rompen a tiros: se elige pasando por una. Los premios se acumulan durante la partida (un tiro más, disparo veloz, amigos fuertes, atraviesa más) o valen una vez (escudo, corazón). Están en `ELECCION`. Cambian la regla de «solo armas y amigos»: si no gustan, se quitan sin tocar lo demás.
- **Después de la pausa** hay una cuenta de 3, 2, 1.
- **Partidas** de 2 a 4 minutos, con reintento inmediato y récord guardado (`je:carriles:record`). Al final se ven zombis vencidos, mundos cruzados y arma, más los premios elegidos y, si la partida duró menos de un minuto con el arma inicial, un consejo; `cruzados` y `bajas` guardan su propia mejor marca.

| Arma, en orden | Tiros | Atraviesa |
|---|---|---|
| Tirachinas de chatarra | 1 | no |
| Escopeta de palomitas | 1 | no |
| Calcetines apestosos | 2 | no |
| Pizza bumerán | 2 | 1 |
| Cohetes de refresco | 2 | 2 |

Después de la última, cada puerta azul suma 12 % de daño.

## Archivos
- `balance.js`: todos los números, las armas y el orden de los mundos. `simulacion.js`: reglas, sin pantalla; un carril mide 1 y el puente 100.
- `dibujo.js`: escena, cámara, puertas, efectos y portada; un carril mide 100 y cada unidad de largo, 14. `piso.js`: puente y terreno. `modelos.js`: muro, postes y bolas gigantes. Lo demás sale de `js/arte/`.
- `juego.js`: paneles, sonido y guardado. `estilo.css`: su hoja de estilo.

## Balance
**[Juan, 2027-01-01]** «Carriles está muy fácil» (sobre la v0.6.0). Medido: un jugador normal no recibía golpes entre las oleadas 2 y 15. Desde la v0.7.1:
- armas y amigos llegan más espaciados y los amigos disparan menos fuerte;
- corredores en zigzag desde la oleada 3; el jefe llama más;
- cosas que caen del cielo sobre el héroe desde la oleada 3, con aviso. Presionan aunque el arma sea buena, porque hay que esquivarlas;
- jefe cada 4 oleadas en vez de 5.

`node pruebas/balance.mjs [partidas]` muestra la duración y, por oleada, qué tan cerca llega la horda y cuántos golpes se reciben. Los jugadores simulados tardan en reaccionar y apuntan con error.

**v0.9.0, curva en vez de pared.** Antes la vida de los zombis crecía tanto que normal y experto caían en la misma oleada. Ahora crece menos (18 % por oleada) y la presión viene de lo que cae del cielo: más seguido, de a dos desde la oleada 6 y con un aviso que se acorta (1 s al empezar, 0,55 s al final). Además la primera puerta de armas es más fácil.

El jugador simulado esquivaba mal cuando caían dos cosas a la vez; se corrigió, y por eso los números de versiones anteriores no son comparables. Medianas con 200 partidas y el mismo jugador corregido:

| Jugador | v0.8.0 | v0.9.0 |
|---|---|---|
| Principiante | 47 s | 100 s |
| Normal | 225 s | 195 s |
| Experto | 227 s | 261 s |

**v0.10.0, comienzo justo y finales distintos.** El principiante caía pronto porque los zombis llegaban antes que la primera puerta. Ahora la puerta llega primero. Además, las puertas de elección hacen que cada partida sea distinta; para que esa diferencia se note al final, la vida de los zombis crece 22 % por oleada y el aviso de lo que cae no baja de 0,68 s. Con 200 partidas, décima parte peor / mediana / décima mejor:

| Jugador | v0.9.0 | v0.10.0 | Cae antes de 60 s |
|---|---|---|---|
| Principiante | 41 / 100 / 126 s | 105 / 113 / 125 s | 1 % (antes 37 %) |
| Normal | 184 / 195 / 201 s | 185 / 210 / 244 s | 0 % |
| Experto | 248 / 261 / 297 s | 257 / 279 / 349 s | 0 % |

Quedarse en un solo carril dura menos de 45 s. Meta: 2 a 4 minutos para quien ya juega bien.

Si hay que ajustar: presión que se esquiva, `PELIGRO`; comienzo más duro o suave, vida de `COFRES.arma`; final, `OLEADAS.crecimiento`.

## Fluidez
Los zombis, jefes, adornos y muros de cada mundo se preparan de a poco durante el anterior, y se sueltan los que ya quedaron atrás. Una partida llena son unas 60 órdenes de dibujo. Baja de calidad sola, igual que «Zombis», y parte del nivel que ese juego ya eligió. **Falta medirlo en un teléfono real.**
