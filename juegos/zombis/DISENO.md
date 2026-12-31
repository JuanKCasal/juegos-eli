# Zombis: último recreo — diseño

**[Juan, 2026-12-31]** Eli prefiere un auto-shooter de tipo *bullet heaven*, en pantalla vertical: un personaje editable con estilo de recortes de papel se equipa con armas y destruye una horda de zombis mientras mejora sus armas y estadísticas. Todo lo demás de esta página es **[Propuesta]**.

**[Juan, 2026-12-31]** Tras verlo Eli: la idea, la dificultad y el ritmo se quedan; cambian la temática (postapocalíptica), el dibujo (lo más cerca posible del estilo de recortes de South Park) y la calidad gráfica.

## Estilo
- **Se toma la técnica, no los personajes:** cartulina recortada, cabeza ancha, ojos grandes que se tocan, pupila mínima, contorno fino y andar a saltitos. Figuras, ropa, nombres y combinaciones de color son propios. Los trajes de los protagonistas de la serie no se incluyen; en su lugar está la «Pandilla» (`PANDILLA` en `personaje.js`), con seis conjuntos originales.
- **Mundo:** atardecer sobre una ciudad en ruinas: tierra seca, asfalto roto, autos oxidados, barriles tóxicos y fogatas. Sin sangre.
- `papel()` da a cada recorte sombra, luz en el canto y contorno; `acabado()` agrega el grano de cartulina.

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
- `papel.js`: herramientas del estilo. `escenario.js`: suelo, adornos y portada. `iconos.js`: iconos de armas y mejoras.
- El arma `nieve` conserva ese identificador para no romper las partidas guardadas.
- `simulacion.js`: reglas, sin pantalla. Devuelve estado y eventos. `opciones` con valor significa que espera una elección.
- `balance.js`: todos los números. `personaje.js`: opciones del editor y figuras. `dibujo.js`: el mundo. `juego.js`: pantallas, sonido y guardado. `estilo.css`: su hoja de estilo.
- **Agregar una forma al editor:** sumarla a `PARTES` y dibujarla en `personaje.js`. **Un arma:** sumarla a `ARMAS` y a `disparar` (simulación), con su bala en `BALAS` (dibujo) y su dibujo en `iconos.js`.
- **Guardado** (`je:zombis:`): `aspecto`, `apodo`, `progreso` (monedas, taller, armas) y `record`.

## Balance
`node pruebas/zombis.mjs [partidas] [filtro]`. Meta: primeras partidas de unos 4 minutos y ganar cada vez más seguido con práctica y taller. Medido en v0.2.0 (medianas): principiante 3:56, normal 4:08 con 25 % de victorias, normal con el taller completo 67 %. Son 12 partidas por estilo, así que los porcentajes son aproximados.

## Fluidez
Las figuras, el suelo (32 baldosas que se repiten) y la portada se dibujan una vez y luego se copian. Si el teléfono no llega a unos 42 cuadros por segundo, el juego baja la nitidez solo. Falta medirlo en un teléfono real.
