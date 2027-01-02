# Bastión [nombre provisional]: defensa de torres medieval

Juego de Juan, aparte de los de Eli: **no está en `js/juegos.js` ni en el menú ni en `sw.js`**. Se abre por su propia página, `juegos/bastion/index.html`. Dónde vivirá al final (repositorio propio o este) está por decidir.

Marcas: **[Juan]** lo pidió Juan (2027-01-01). **[Propuesta]** lo sugirió Claude y se puede cambiar.

## Reglas
- Mundos con niveles; al completar un nivel se vuelve al mapa para elegir el siguiente **[Juan]**. Hoy: 3 mundos de 5 niveles, que se abren en orden **[Propuesta]**.
- Cada nivel tiene varias oleadas, a veces con jefe **[Juan]**: campeones a mitad de mundo y un jefe con poder propio al final (Rey Trasgo, Nigromante, Dragón anciano).
- Cuadrícula hexagonal; el jugador elige en qué casilla va cada torre **[Juan]**. El camino es fijo y las torres van en las casillas libres; las colinas dan 20 % más de alcance **[Propuesta]**.
- Torres que suben de nivel y, pasado el 5, siguen caminos distintos **[Juan]**. Cinco torres, tres ramas cada una, tope en el nivel 8 con una maestría **[Propuesta]**:

| Torre | Ramas |
|---|---|
| Arqueros | fuego, hielo, veneno **[Juan]** |
| Catapulta | brea ardiente, metralla, roca sísmica |
| Magos | tormenta, foco arcano, maldición |
| Ballesta | perforante, cazagigantes, ráfaga |
| Santuario (refuerza a las vecinas) | guerra, vigía, diezmo |

- Mejoras permanentes con puntos que se ganan al pasar niveles **[Juan]**: un punto por estrella nueva, hasta tres por nivel; 18 talentos en tres ramas; los puntos se pueden recuperar **[Propuesta]**.
- Héroes que se controlan, con autoataque y habilidades con recarga **[Juan]**: Leonor (detiene enemigos), Vega (arquera, tras 1-3) y Aldric (mago, tras 1-5). Tres habilidades cada uno; suben un nivel por oleada **[Propuesta]**.
- Arte: 2D o 3D da igual, pero al final debe ser **muy detallado**; en el prototipo no hace falta **[Juan]**. El prototipo usa el taller 3D común.

## Controles
Casilla libre: construir. Torre: mejorar, rama, prioridad, vender. Camino: mover al héroe. También se arrastra al héroe o se toca su retrato y después el destino. Habilidad de zona: tocar el botón y luego el lugar; tocar dos veces el botón apunta sola. En pausa se puede construir. Teclado: 1, 2, 3, espacio, N, Escape.

«Modo de prueba» (al final del mapa): abre todo y da 45 puntos sin tocar el avance real.

## Archivos
`balance.js` (todos los números), `mapas.js` (niveles, tablero y oleadas), `hex.js`, `simulacion.js` (reglas, sin pantalla), `modelos.js`, `dibujo.js`, `juego.js` (pantallas), `iconos.js`, `estilo.css`, `inicio.js` e `index.html` (página propia). Guarda en `je:bastion:`.

## Equilibrio
`node pruebas/bastion.mjs [campañas] [bueno|normal|novato]` juega campañas completas con jugadores simulados, que colocan torres mejor que una persona. Con 8 campañas (2027-01-02): el mundo 1 lo termina el 100 % de los «buenos» y el 75 % de los «normales»; la campaña entera, 7 de 8 «buenos» y 2 de 8 «normales». Un nivel dura entre 4 y 20 minutos a velocidad ×1. El más duro para su lugar es 3-3, de dos caminos. Los simulados no construyen santuarios: esa torre está sin medir.

Navegador: `node pruebas/navegador-bastion.cjs [carpeta-para-capturas]`.

## Pendiente
- Opinión de Juan sobre dificultad, ritmo y controles; fluidez en un teléfono real.
- Arte detallado, cuando las reglas estén firmes.
- Instalación como app y funcionamiento sin conexión: falta su manifiesto y su `sw.js`.
