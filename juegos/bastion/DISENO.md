# Bastión [nombre provisional]: defensa de torres medieval

Juego de Juan, dentro de la misma app que los de Eli, en la portada de iconos **[Juan, 2027-01-02]**. Hasta la v0.3.0 fue una app aparte.

Marcas: **[Juan]** lo pidió Juan (2027-01-01). **[Propuesta]** lo sugirió Claude y se puede cambiar.

## Reglas
- Mundos con niveles; al completar un nivel se vuelve al mapa para elegir el siguiente **[Juan]**. Hoy: 3 mundos de 5 niveles, que se abren en orden **[Propuesta]**. Si se sale a mitad de una batalla, queda guardada al final de la última oleada vencida y el mapa ofrece continuarla **[Propuesta]**.
- El camino es fijo, distinto en cada nivel, y los niveles más difíciles tienen varios **[Juan, 2027-01-02]**: dos en 1-4, 2-3, 2-5, 3-3 y 3-4; tres en 3-5. Entre oleadas, puntos de color avanzan por cada camino.
- Cada nivel tiene varias oleadas, a veces con jefe **[Juan]**: campeones a mitad de mundo y un jefe con poder propio al final (Rey Trasgo, Nigromante, Dragón anciano).
- Cuadrícula hexagonal; el jugador elige en qué casilla va cada torre **[Juan]**. Las torres van en las casillas libres; las colinas dan 20 % más de alcance **[Propuesta]**.
- Torres que suben de nivel y, pasado el 5, siguen caminos distintos **[Juan]**. Cinco torres, tres ramas cada una, tope en el nivel 8 con una maestría **[Propuesta]**:

| Torre | Ramas |
|---|---|
| Arqueros | fuego, hielo, veneno **[Juan]** |
| Catapulta | brea ardiente, metralla, roca sísmica |
| Magos | tormenta, foco arcano, maldición |
| Ballesta | perforante, cazagigantes, ráfaga |
| Santuario (refuerza a las vecinas) | guerra, vigía, diezmo |

- Mejoras permanentes con puntos que se ganan al pasar niveles **[Juan]**: un punto por estrella nueva, hasta tres por nivel; 18 talentos en tres ramas; los puntos se pueden recuperar **[Propuesta]**.
- Desafío heroico **[Propuesta]**: al vencer un nivel se abre una versión más dura, con 10 vidas, más vida enemiga y una regla propia (marcha forzada, cielo negro, acero enano, arcas saqueadas, dos coronas). Da 1 punto, o 2 en el jefe de mundo. Con las 45 estrellas suman 63, lo que cuestan todos los talentos.
- Cuando ya salieron todos los enemigos, se puede llamar la oleada siguiente por más oro. Lo construido o mejorado entre oleadas se deshace sin pérdida hasta llamar la siguiente **[Propuesta]**.
- Héroes que se controlan, con autoataque y habilidades con recarga **[Juan]**: Leonor (detiene enemigos, golpea a todos los que detiene y frena a los jefes), Vega (arquera, tras 1-3) y Aldric (mago, tras 1-5). Tres habilidades cada uno; suben un nivel por oleada **[Propuesta]**.
- Arte: 2D o 3D da igual, pero al final debe ser **muy detallado**; en el prototipo no hace falta **[Juan]**. El prototipo usa el taller 3D común.

## Controles
Casilla libre: construir. Torre: mejorar, rama, prioridad, vender. Camino: mover al héroe. También se arrastra al héroe o se toca su retrato y después el destino. Habilidad de zona: tocar el botón y luego el lugar; tocar dos veces el botón apunta sola. En pausa se puede construir. Teclado: 1, 2, 3, espacio, N, Escape.

«Modo de prueba» (al final del mapa): abre todo y da 45 puntos sin tocar el avance real.

## Archivos
`balance.js` (todos los números), `mapas.js` (niveles, tablero y oleadas), `hex.js`, `simulacion.js` (reglas, sin pantalla), `modelos.js` (enemigos y héroes; reúne las demás figuras), `torres.js`, `gente.js` (cuerpo, armas y ropa comunes), `paisaje.js` (árboles, rocas, castillo y cueva), `taller.js` (piezas y materiales), `tramas.js` (texturas pintadas), `terreno.js` (suelo pintado), `dibujo.js`, `juego.js` (pantallas), `iconos.js`, `estilo.css`. `index.html` y `sw.js` solo atienden la dirección de cuando era una app aparte. Guarda en `je:bastion:` (`progreso`, `batalla` y `fluidez`); los ajustes son los de la app.

## Auditoría del prototipo (2027-01-02) y versión 0.2.0
| Hallazgo medido en el prototipo | Qué se hizo |
|---|---|
| Las ramas, lo más propio del juego, casi no se veían: el jugador «normal» no pasaba del nivel 5 en los mundos 1 y 2 | Subir de nivel cuesta un tercio menos y el mundo 1 empieza con más oro: la primera rama llega en 1-4 o 1-5. El panel muestra desde el nivel 1 las tres ramas que vendrán |
| Leonor, la única heroína al empezar, rendía mucho menos: en 2-3 y 2-5 perdía siempre y las otras dos casi nunca | Golpe a varios, más vida y daño, frena a los jefes; Vega y Aldric, un poco menos |
| Mundo 1 sin tensión: tres estrellas casi siempre, para todos | Vida enemiga reajustada nivel por nivel |
| El santuario no compensaba | Más barato, más refuerzo y llega a dos casillas desde el nivel 4 |
| Batallas de hasta 20 minutos, que se perdían al cerrar | Guardado entre oleadas, oleadas que se adelantan en combate, jefes más rápidos |
| Sin motivo para volver a un nivel ganado, y 45 puntos para 63 de talentos | Desafío heroico |
| Faltaba información: qué viene, qué nivel tiene cada torre, cuánto aporta | Próxima oleada al tocarla, nivel al pie de cada torre (dorado si alcanza el oro), daño por torre, barra de jefe, resumen final |
| Errores: la pantalla parpadeaba al cambiar la calidad, los enemigos con fuego o veneno quedaban blancos, un texto se salía en pantallas de 360 px | Corregidos |

## Equilibrio
`node pruebas/bastion.mjs [campañas] [bueno|normal|novato] [semilla]` juega campañas completas; `bastion-ramas.mjs` compara torres y ramas; `bastion-calibrar.mjs [partidas] [heroico]` propone la vida enemiga de cada nivel. El jugador simulado (`bastion-jugador.mjs`) coloca torres mejor que una persona.

Con 8 campañas (2027-01-02): «bueno» y «normal» terminan siempre la campaña; «normal» gana al primer intento entre 75 y 100 % de las veces según el nivel y saca de 1,9 a 3 estrellas; de los «novatos» la terminan 3 de 8. Un nivel dura entre 3 y 13 minutos a velocidad ×1. En modo heroico, con 36 a 50 talentos, «bueno» gana alrededor del 50 al 100 %; 1-1 heroico es el más fácil. Ramas: la más floja por sí sola es hielo, que vale por frenar; el diezmo solo paga si se construye pronto.

Navegador: `node pruebas/navegador-bastion.cjs [carpeta-para-capturas]`. Dibujo con el tablero lleno: unos 280 mil triángulos y 50 a 60 órdenes, sombras incluidas.

## Estilo del arte [Juan lo aprobó, 2027-01-02]
**Maqueta pintada:** figuras en 3D sobre un paisaje pintado, en vez de fichas hexagonales sueltas. Primera mejora (v0.3.0, publicada), hecha en `terreno.js`:
- Al abrir un nivel se pinta por código una sola imagen del suelo: prado con manchas de tono, hierba, flores y piedras; camino de tierra con rodadas, guijarros y orilla en sombra; laguna con orilla de arena; plaza empedrada ante el castillo. Se tiende sobre un relieve suave: camino y laguna hundidos, afueras onduladas.
- La cuadrícula queda como una trama fina, solo en las casillas donde se puede construir. Las colinas son riscos de piedra con la cima de hierba. El agua se mueve (ondas, brillos y espuma); en las cumbres es hielo.
- Cada mundo tiene su paleta en `PINTURA`. El valle (nivel 1-1) es la muestra cuidada; ciénaga y cumbres usan el mismo sistema con colores propios, sin afinar.
- Costo medido en la PC: unos 155 mil triángulos (antes 280 mil) y 30 órdenes de dibujo; abrir un nivel tarda unos 0,4 s más (1,3 s con el procesador frenado 4 veces). La pintura usa 2 puntos por unidad (1572 × 3144) en teléfonos con 4 GB o más y 1,25 en los demás. **Falta medirlo en un teléfono real.**

**Arte detallado (v0.13.0 de la app):** mismo estilo, sin tocar reglas ni números.
- **Texturas pintadas por código** (`tramas.js`): piedra, teja, madera, malla, pelo, hojas y otras, en 13 capas de 128 puntos. Cada pieza elige la suya con `usa(m, 'piedra')`; multiplican el color de la figura.
- **Sombra en los rincones** calculada al construir cada figura (`cerrar({ rincon })`).
- Torres que cambian a la vista en los niveles 1, 3 y 5, y según la especialidad. Enemigos, jefes y héroes con ropa, armas y cara propias. Árboles de varias clases por mundo.
- **Ciénaga:** charcos, tablas sobre el camino, hojarasca, sauces, árboles secos, juncos y luciérnagas. **Cumbres:** dunas, losas, roca pelada, huellas, hielo e hitos.
- **Costo:** unas 375 a 460 mil caras con 13 torres (antes 335 a 416 mil). Cada figura tiene de 2 a 3 veces más detalle; se compensa sin dibujar los adornos fuera de pantalla y con sombras solo de las piezas grandes. Abrir un nivel tarda en la PC lo mismo que antes (0,75 s). **Falta medirlo en un teléfono real.**
- Lo que sigue en el arte: pantallas del mapa.

## Pendiente
- Fluidez en un teléfono real: «Mostrar cuadros por segundo» está en Ajustes. Opinión de Juan sobre dificultad y ritmo.
- Mapa de mundos: todavía es el dibujo plano del prototipo.
