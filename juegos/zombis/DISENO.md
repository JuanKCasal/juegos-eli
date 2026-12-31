# Zombis: último recreo — diseño

**[Juan, 2026-12-31]** Eli prefiere un auto-shooter de tipo *bullet heaven*, en pantalla vertical: un personaje editable con estilo de recortes de papel se equipa con armas y destruye una horda de zombis mientras mejora sus armas y estadísticas. Todo lo demás de esta página es **[Propuesta]**.

**[Juan, 2026-12-31]** Tras verlo Eli: la idea, la dificultad y el ritmo se quedan; cambian la temática (postapocalíptica), el dibujo (lo más cerca posible del estilo de recortes de South Park) y la calidad gráfica.

**[Juan, 2026-12-31]** Con la v0.3.0 «está perfecto»; ahora se quiere en 3D, con aspecto moderno y más opciones de personalización.

## Estilo
- **Muñecos 3D** de cabeza ancha, ojos grandes que se tocan y andar a saltitos, con colores vivos, sombras y luz de atardecer. Figuras, ropa, nombres y combinaciones de color son propios. Los trajes de los protagonistas de la serie no se incluyen, tampoco versiones reconocibles; en su lugar está la «Pandilla» (`PANDILLA` en `personaje.js`), con nueve conjuntos originales.
- **Mundo:** ciudad en ruinas: tierra seca, calles rotas, autos oxidados, barriles tóxicos y fogatas. Sin sangre: los zombis salen volando y se deshacen.
- **Cámara:** perspectiva a 66° desde arriba. Muestra casi lo mismo que la vista 2D, para no cambiar la dificultad. Las figuras se inclinan hacia atrás para que se les vea la cara, y nada tapa al personaje.
- **Editor:** 20 categorías y más de 240 piezas, 24 colores (varias piezas llevan dos), vista que gira con el dedo, miniaturas en 3D y hasta seis personajes guardados.

## Reglas
- **Control:** un dedo en cualquier parte mueve al personaje (palanca). Las armas disparan solas. En la PC, flechas o WASD.
- **Partida:** jefes a los 2:30, 5:00 y 7:30. Vencer al tercero es ganar; después se puede seguir sin fin.
- **Subir de nivel:** la experiencia que sueltan los zombis da a elegir 1 de 3 mejoras, con 2 cambios de opciones por partida. Caben 4 armas y 4 estadísticas.
- **Evolución:** un arma en nivel 5 evoluciona si se tiene su estadística pareja. La carta muestra la pareja.
- **Entre partidas:** las monedas compran mejoras permanentes en el taller y desbloquean armas iniciales. Dentro de la partida pueden salir todas las armas.

| Arma | Evoluciona con | Forma final |
|---|---|---|
| Tirachinas de chatarra | Soda triple azúcar | Lluvia de chatarra |
| Escopeta de palomitas | Proteína vencida | Función de medianoche |
| Sartén giratoria | Zapatillas turbo | Cocina infernal |
| Calcetines apestosos | Curitas usadas | Arma biológica |
| Cohete de refresco | Megáfono | Refresco nuclear |
| Pizza bumerán | Panza llena | Familiar con todo |
| Gato con láser | Moneda trucada | Gato del apocalipsis |

**Enemigos:** vecinos, corredores, gordos, escupidores, estampidas de gallinas y cercos. **Jefes:** El Director (embiste), El Cartero Eterno (lanza cartas) y El Basurón Supremo (las dos cosas).

## Archivos
- `modelar.js`: herramientas para construir figuras por código. `materiales.js`: luz, animación de brazos y piernas en la tarjeta gráfica, y copias. `figuras.js`: personas, jefes, gallina y mascotas. `objetos.js`: balas, botín, adornos e iconos.
- `dibujo.js`: escena, cámara, luces, efectos, portada y miniaturas. `escenario.js`: suelo y dónde va cada adorno. `sprites.js`: números, humo y brillos. `iconos.js`: retrata los objetos en una sola imagen para el HTML.
- El arma `nieve` conserva ese identificador para no romper las partidas guardadas.
- `simulacion.js`: reglas, sin pantalla. Devuelve estado y eventos. `opciones` con valor significa que espera una elección.
- `balance.js`: todos los números. `personaje.js`: opciones del editor (solo datos). `juego.js`: pantallas, sonido y guardado. `estilo.css`: su hoja de estilo.
- **Agregar una forma al editor:** sumarla a `PARTES` y modelarla en `figuras.js`. **Un arma:** sumarla a `ARMAS` y a `disparar` (simulación), con su bala en `BALAS` y su icono en `ICONOS` (`objetos.js`).
- **Guardado** (`je:zombis:`): `aspecto`, `apodo`, `armario` (personajes guardados), `progreso` (monedas, taller, armas), `fluidez` (nivel de calidad) y `record`. El aspecto lleva `v: 2`; `revisar` adapta los de la versión 2D.

## Balance
`node pruebas/zombis.mjs [partidas] [filtro]`. Meta: primeras partidas de unos 4 minutos y ganar cada vez más seguido con práctica y taller. Medido en v0.4.0, igual que en las anteriores (medianas): principiante 3:56, normal 4:08 con 25 % de victorias, normal con el taller completo 67 %. Son 12 partidas por estilo, así que los porcentajes son aproximados.

## Fluidez
Cada figura se modela una vez y la tarjeta gráfica la repite, así que una horda completa son unas 50 órdenes de dibujo. Los modelos se preparan con la portada abierta, para que no haya tirones al jugar. Si el teléfono no llega a unos 45 cuadros por segundo, el juego baja la nitidez por pasos y luego quita las sombras; recuerda el nivel elegido. **Falta medirlo en un teléfono real.** Si no alcanza, lo primero que conviene recortar son los triángulos de los zombis (`DET` en `dibujo.js`) y los adornos.
