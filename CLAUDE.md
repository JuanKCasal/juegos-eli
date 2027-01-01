# CLAUDE.md — juegos-eli

Instrucciones para Claude al trabajar en este repositorio. **Al empezar una sesión, lee también `HANDOFF.md`** (estado actual y punto de partida).

Marcas: **[Juan]** = lo pidió Juan. **[Propuesta]** = lo sugirió Claude y Juan puede cambiarlo. Lo que no lleva marca es una regla técnica o un hecho comprobado.

## Qué es
Colección de juegos ligeros para celular, hechos para Eli. Empieza con un juego y se irán sumando más **[Juan]**.

- Corre en Chrome del celular y se instala como app, igual que Formularios Merex y Formularios SOLVERS **[Juan]**.
- Código en GitHub **[Juan]**. Repo: https://github.com/JuanKCasal/juegos-eli (público). Dirección: https://juankcasal.github.io/juegos-eli/
- Carpeta local: `C:\dev\juegos-eli`.
- Idioma: todo en **español** (textos del juego, comentarios del código, respuestas a Juan).

## Privacidad y contenido
- El repositorio y la página serán públicos. No escribir en ellos el nombre completo, la edad, fotos ni la voz de Eli. En los archivos se la llama «Eli».
- Sin publicidad, compras, registro, analítica ni llamadas a otros servidores. Todo queda en el teléfono.
- No subir imágenes, música ni logos de terceros. Los recursos son propios o con licencia libre anotada en `CREDITOS.md`.

## Arquitectura [Propuesta]
Misma base que `formularios-merex`, que ya funciona en los teléfonos:

- Sitio **estático**, sin compilación: HTML + CSS + JavaScript con módulos ES, publicado con GitHub Pages desde `main` /.
- **Una sola app instalable con menú de juegos.** Se instala una vez; los juegos nuevos llegan con la actualización. Cada juego vive en su carpeta y se carga al abrirlo.
- «Carriles» dibuja en **Canvas 2D**. «Zombis» dibuja en **3D con WebGL** desde la v0.4.0 **[Juan, 2026-12-31]**, con three.js en `js/lib/three.min.js` (única dependencia, licencia en `CREDITOS.md`). Las figuras se modelan por código: no hay archivos de modelos ni texturas.
- Rutas con `#`: `#/` (menú), `#/j/<juego>`, `#/ajustes`.

Estructura:
```
index.html, manifest.webmanifest, sw.js, .nojekyll, .gitattributes, .gitignore
css/app.css
icons/                      192, 512, maskable-512, apple-touch, favicon
js/app.js                   menú, ajustes, instalación, aviso de actualización
js/config.js                APP_VERSION
js/juegos.js                registro de juegos (id, nombre, icono, carga)
js/lib/three.min.js         gráficos 3D; solo lo carga «zombis»
js/nucleo/                  lo que comparten los juegos:
  bucle.js                  paso fijo de simulación + dibujo, pausa
  entrada.js                toque, arrastre y teclado (para probar en la PC)
  pantalla.js               tamaño y densidad de píxeles (`plano: false` para juegos en 3D)
  audio.js, guardado.js, azar.js
juegos/zombis/              juego principal; ver su DISENO.md (reglas, estilo y archivos)
juegos/carriles/            juego.js (paneles, sonido), simulacion.js (reglas, sin pantalla),
                            dibujo.js (figuras), balance.js (todos los números)
pruebas/balance.mjs         partidas simuladas con distintos estilos de juego
pruebas/zombis.mjs          partidas simuladas de «zombis»
pruebas/navegador.cjs       prueba en Chromium: la app y «carriles»
pruebas/navegador-zombis.cjs  prueba en Chromium de «zombis»
pruebas/navegador-trucos.cjs  prueba en Chromium de los trucos de «zombis»
pruebas/servidor.cjs        servidor local que usan todas
```

**Contrato de un juego:** cada `juego.js` exporta `crear(contexto)` y devuelve `{ iniciar, pausar, reanudar, destruir }`. `contexto` trae `lienzo`, `capa` (HTML encima), `entrada`, `audio`, `vibrar`, `guardado` y `salir`. El getter `jugando` indica si hay partida corriendo: con él, el gesto «atrás» pausa en vez de salir. Un juego no importa nada de otro. Algo pasa a `js/nucleo/` cuando lo usa un segundo juego o es claramente general.

**Agregar un juego:** crear `juegos/<id>/`, registrarlo en `js/juegos.js`, sumar sus archivos a `ASSETS` de `sw.js`, subir la versión y describir su diseño (como la sección siguiente; si este archivo crece mucho, mover cada diseño a `juegos/<id>/DISENO.md`).

## Juego 2: zombis (el que se desarrolla ahora)
Auto-shooter vertical con personaje editable. Diseño, armas y balance en `juegos/zombis/DISENO.md`. Tema postapocalíptico **[Juan, 2026-12-31]**; gráficos 3D de aspecto moderno y mucha personalización **[Juan, 2026-12-31]**. Mundos que se abren al vencer al jefe del anterior **[Juan, 2027-01-01]**. Personajes originales, igual que en carriles: se usa la técnica, sin copiar personajes ni trajes de la serie.

## Juego 1: carriles [nombre por definir]
**Se queda como está [Juan, 2026-12-31]:** Eli prefirió el de zombis. No cambiarlo salvo que Juan lo pida.

### Lo que pidió Juan
Una plataforma con **tres carriles**: por uno vienen **mejoras del arma**, por otro **compañeros** y por **el del medio, enemigos**. Se mejora a medida que el juego se hace más difícil. Temática pedida por Eli: **South Park + Calabozos y Dragones**.

### Imagen de referencia
Es de otro juego y no se sube al repo. Muestra:
- Vista vertical desde atrás y arriba: un puente de losas de piedra con muros a los lados, nieve y pinos al fondo.
- Abajo, el héroe de espaldas con un círculo verde a los pies, disparando hacia arriba.
- Dos puertas translúcidas, azul a la izquierda (lanzacohetes) y roja a la derecha (dos revólveres), separadas por postes.
- Al fondo, grupos de enemigos iguales con casco rojo que bajan hacia el jugador, y una bola de nieve gigante con el número **245**, que parece ser la vida que le queda.

La foto tiene dos puertas y un camino ancho; los tres carriles son la versión de Juan y mandan sobre la foto.

### Reglas [Propuesta]
- **Control:** un dedo; arrastrar a los lados mueve al grupo. El disparo es automático y va recto por el carril donde se está.
- **Carriles:** izquierda, mejoras de arma; centro, enemigos; derecha, compañeros.
- **La decisión del juego:** ir a un costado da poder, pero deja el centro sin defensa. Todo el balance debe cuidar esa tensión.
- **Mejoras y compañeros:** llegan en cofres con un número. Se rompen a disparos y, al llegar a cero, se recogen solos. Si pasan de largo, se pierden.
- **Compañeros:** caminan con el héroe, disparan también y hacen de vida. Si un enemigo cruza la línea, cae uno o más según el enemigo; sin compañeros, el héroe pierde uno de sus tres corazones. Con el grupo lleno, el cofre cura un corazón.
- **Enemigos:** oleadas cada vez más numerosas y resistentes, un obstáculo grande con número (como la bola 245) y un jefe cada cierto número de oleadas.
- **Partidas cortas**, de 2 a 4 minutos, con botón de reintentar inmediato y mejor puntaje guardado.
- Todos los números (vida, daño, ritmo, tamaño de oleadas) van en `balance.js`, nunca sueltos en la lógica.

### Tema (el prototipo aún usa figuras simples)
Personajes y nombres **originales** con el espíritu de ambas referencias **[Juan, 2026-12-31]**, porque el juego queda publicado y las dos son marcas de terceros. Los detalles que siguen son **[Propuesta]**:
- De South Park, el aire: recortes de papel, cabezas grandes, pueblo nevado, movimiento a saltitos, humor absurdo. Sin usar sus personajes, nombres, voces ni logo.
- De Calabozos y Dragones, la fantasía clásica: clases (guerrera, maga, arquera, clérigo, pícaro), dado de 20 caras, cofres, esqueletos, duendes, slimes y dragones. Sin usar su nombre, logo ni criaturas propias (por ejemplo, el contemplador o el azotamentes).
- Armas de fantasía en vez de las de fuego: ballesta, varita, hacha giratoria, bastón de rayos.
- Humor irreverente y absurdo, sin sangre ni groserías fuertes; los enemigos se deshacen en confeti. El reto es de verdad: no hacerlo infantil ni demasiado fácil.

## Reglas al cambiar código
- **Versión:** en cada cambio publicable, subir `VERSION` en `sw.js` **y** `APP_VERSION` en `js/config.js`. Si no, los teléfonos siguen con la versión guardada.
- **Archivos nuevos:** agregarlos a `ASSETS` de `sw.js`. Si uno de la lista no existe, falla toda la instalación.
- **Origen compartido:** `juankcasal.github.io` también aloja Formularios Merex, y el navegador comparte el almacenamiento entre las dos apps. Por eso:
  - caché con prefijo `juegos-eli-`, y al activar borrar solo las que empiecen así;
  - claves de localStorage con prefijo `je:` (`je:ajustes`, `je:<juego>:...`);
  - **nunca** `localStorage.clear()` ni borrar cachés o bases ajenas: se perderían informes de Merex en ese teléfono.
- **Service worker:** partir del de `formularios-merex` (instala con `cache: 'reload'` y no intercepta `sw.js`).
- **Actualizaciones:** nunca recargar en medio de una partida. Avisar en el menú o al terminar.
- **Partidas guardadas:** si cambia la forma de los datos, subir su número de versión y adaptarlos al leer. No borrar récords.
- **Rendimiento:** meta de 60 cuadros por segundo en un Android de gama media. Simulación de paso fijo, reutilizar objetos (balas, enemigos, partículas) y limitar la densidad de píxeles a 2.
- **Celular:** vertical, `touch-action: none` en el lienzo, respetar zonas seguras, pausar al salir de la app. El sonido arranca con el primer toque y se puede silenciar.
- **Peso:** mantener toda la app por debajo de unos 5 MB. Preferir dibujo por código o SVG antes que imágenes grandes.

## Probar
- Local: `py -m http.server 8000` en la carpeta y abrir http://localhost:8000 (los módulos no funcionan con `file://`).
- Balance: `node pruebas/balance.mjs`. Meta: partidas de 2 a 4 minutos para quien ya juega bien. Los jugadores simulados apuntan mejor que una persona.
- Zombis: `node pruebas/zombis.mjs [partidas] [filtro]` y `node pruebas/navegador-zombis.cjs [carpeta-para-capturas]`; trucos: `node pruebas/navegador-trucos.cjs`. Se pueden correr a la vez.
- Navegador: `node pruebas/navegador.cjs [carpeta-para-capturas]` (requiere Playwright). Cubre uso sin conexión, pausa, récord, actualización y que no se toquen datos de otras apps.
- La prueba que vale es en el teléfono: instalar, jugar en modo avión y comprobar que un cambio de versión llega.

## Publicar (PowerShell, en C:\dev\juegos-eli)
1. Subir las dos versiones.
2. `git add .` → `git commit -m "..."` → `git push`. GitHub Pages publica en 1 o 2 minutos.

## Forma de trabajo con Juan
- Responder en español.
- Cuando la sesión se alargue, al terminar el paso en curso: actualizar `HANDOFF.md` con el punto de partida exacto, recomendar abrir una sesión nueva y preguntar si prefiere seguir. No empezar un bloque grande nuevo sin preguntar.
- Al cerrar, actualizar `HANDOFF.md` y recomendar el modelo para la siguiente sesión, con el motivo. Opus por defecto; Fable solo si lo pendiente es ambiguo, difícil o caro de revertir.
