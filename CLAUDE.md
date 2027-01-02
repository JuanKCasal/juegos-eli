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
- Los juegos dibujan en **3D con WebGL** («Zombis» desde la v0.4.0 **[Juan, 2026-12-31]**, «Carriles» desde la versión 3D **[Juan, 2027-01-01]**), con three.js en `js/lib/three.min.js` (única dependencia, licencia en `CREDITOS.md`). Las figuras se modelan por código: no hay archivos de modelos ni texturas (las de «Bastión» se pintan por código al abrirlo).
- **Lo que se ve es compartido:** personajes, zombis, jefes, objetos, adornos y aspecto de los mundos viven en `js/arte/` y los usan todos los juegos. Un cambio ahí se ve en todos: probar todos.
- **Ajustes** (`je:app:`): `sonido`, `musica`, `vibracion`, `calidad` (`auto`, `alta`, `media`, `baja`) y `fps` (contador). Un juego en 3D usa `crearFluidez` y llama a su `.partida()` al empezar cada partida.
- Rutas con `#`: `#/` (menú), `#/j/<juego>`, `#/ajustes`.

Estructura:
```
index.html, manifest.webmanifest, sw.js, .nojekyll, .gitattributes, .gitignore
css/app.css
icons/                      192, 512, maskable-512, apple-touch, favicon; juegos/: los de la portada
js/app.js                   menú, ajustes, instalación, aviso de actualización
js/config.js                APP_VERSION
js/juegos.js                registro de juegos (id, nombre, récord, carga)
js/lib/three.min.js         gráficos 3D; se carga al abrir un juego
js/arte/                    lo que se ve, común a los juegos en 3D:
  modelar.js, materiales.js herramientas para construir figuras y repetirlas
  personaje.js, figuras.js  opciones del editor (datos) y personas, gallina, mascotas
  jefes.js, objetos.js      jefes; balas, botín, adornos e iconos
  mundos.js, escenario.js   aspecto de los cinco mundos; suelo, paisaje y cielo
  sprites.js, iconos.js     números, humo y brillos; iconos para el HTML
js/nucleo/                  lo que comparten los juegos:
  bucle.js                  paso fijo de simulación + dibujo, pausa
  entrada.js                toque, arrastre y teclado (para probar en la PC)
  pantalla.js               tamaño y densidad de píxeles (`plano: false` para juegos en 3D)
  audio.js, guardado.js, azar.js
  musica.js                 música por código: un tema por juego, escrito como notas
  cuenta.js                 3, 2, 1 al volver de la pausa (juegos de reflejos)
  fluidez.js                calidad 3D (automática o fija) y contador de cuadros por segundo
juegos/zombis/              juego principal; ver su DISENO.md (reglas, estilo y archivos)
juegos/carriles/            ver su DISENO.md (reglas, mundos y archivos)
juegos/refugio/             ver su DISENO.md (reglas, ritmo y archivos)
pruebas/balance.mjs         partidas simuladas con distintos estilos de juego
pruebas/zombis.mjs          partidas simuladas de «zombis»
pruebas/navegador.cjs       prueba en Chromium: la app y «carriles»
pruebas/navegador-zombis.cjs  prueba en Chromium de «zombis»
pruebas/navegador-trucos.cjs  prueba en Chromium de los trucos de «zombis»
pruebas/combinaciones.mjs   parejas de armas y premios de nivel 5 de «zombis», sin pantalla
pruebas/navegador-combinaciones.cjs  lo mismo en Chromium: cartas, marcador y pausa
pruebas/refugio.mjs         bases completas simuladas de «El refugio»
pruebas/navegador-refugio.cjs  prueba en Chromium de «El refugio»
pruebas/iconos.cjs          dibuja los iconos de la portada con las figuras de los juegos
pruebas/servidor.cjs        servidor local que usan todas
```

**Contrato de un juego:** cada `juego.js` exporta `crear(contexto)` y devuelve `{ iniciar, pausar, reanudar, destruir }`. `atras()` es opcional: cierra lo que esté abierto y devuelve si había algo que cerrar. `contexto` trae `lienzo`, `capa` (HTML encima), `entrada`, `audio`, `musica`, `vibrar`, `guardado`, `ajustes` (con `opciones` y `cambiar`) y `salir`. El getter `jugando` indica si hay partida corriendo: con él, el gesto «atrás» pausa en vez de salir. Un juego no importa nada de otro; lo común está en `js/arte/` y `js/nucleo/`. Puede **leer** lo guardado por otro (Carriles usa el personaje creado en Zombis), nunca escribirlo. Algo pasa a `js/nucleo/` cuando lo usa un segundo juego o es claramente general.

**Agregar un juego:** crear `juegos/<id>/`, registrarlo en `js/juegos.js`, dibujar su icono (escena en `pruebas/iconos.cjs`), sumar sus archivos a `ASSETS` de `sw.js`, subir la versión y describir su diseño (como la sección siguiente; si este archivo crece mucho, mover cada diseño a `juegos/<id>/DISENO.md`).

## Juego 2: zombis (el que se desarrolla ahora)
Auto-shooter vertical con personaje editable. Diseño, armas y balance en `juegos/zombis/DISENO.md`. Tema postapocalíptico **[Juan, 2026-12-31]**; gráficos 3D de aspecto moderno y mucha personalización **[Juan, 2026-12-31]**. Mundos que se abren al vencer al jefe del anterior **[Juan, 2027-01-01]**. Personajes originales, igual que en carriles: se usa la técnica, sin copiar personajes ni trajes de la serie.

## Juego 1: carriles [nombre por definir]
Puente de tres carriles: armas, zombis y amigos. Diseño en `juegos/carriles/DISENO.md`. **[Juan, 2027-01-01]** En 3D y con los mismos recursos que «Zombis»; reemplaza el pedido anterior de dejar el prototipo como estaba.

## Juego 3: El refugio [nombre provisional]
Mejorar una base: recoger, vender, construir y defender, en vista diagonal **[Juan, 2027-01-01]**. Diseño en `juegos/refugio/DISENO.md`.

## Juego 4: Bastión [nombre provisional]
Defensa de torres medieval, para Juan **[Juan, 2027-01-01]**. Va dentro de la misma app, en la portada de iconos **[Juan, 2027-01-02]**; antes fue una app aparte. Diseño en `juegos/bastion/DISENO.md`. Pruebas: `node pruebas/bastion.mjs` y `node pruebas/navegador-bastion.cjs`.
- Su hoja de estilo repite nombres de las demás: mientras está abierto apaga las otras y al salir las repone.
- `juegos/bastion/index.html` y `sw.js` solo llevan a la app a quien use la dirección vieja. No quitarlos.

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
- Zombis: `node pruebas/zombis.mjs [partidas] [filtro]` y `node pruebas/navegador-zombis.cjs [carpeta-para-capturas]`; trucos: `node pruebas/navegador-trucos.cjs`; combinaciones: `node pruebas/combinaciones.mjs` y `node pruebas/navegador-combinaciones.cjs`. Se pueden correr a la vez.
- El refugio: `node pruebas/refugio.mjs [bases] [atento|tranquilo] [semilla]` (probar varias semillas: una sola engaña) y `node pruebas/navegador-refugio.cjs [carpeta-para-capturas]`.
- Navegador: `node pruebas/navegador.cjs [carpeta-para-capturas]` (requiere Playwright). Cubre uso sin conexión, pausa, récord, actualización y que no se toquen datos de otras apps.
- La prueba que vale es en el teléfono: instalar, jugar en modo avión y comprobar que un cambio de versión llega.

## Publicar (PowerShell, en C:\dev\juegos-eli)
1. Subir las dos versiones.
2. `git add .` → `git commit -m "..."` → `git push`. GitHub Pages publica en 1 o 2 minutos.

## Forma de trabajo con Juan
- Responder en español.
- Cuando la sesión se alargue, al terminar el paso en curso: actualizar `HANDOFF.md` con el punto de partida exacto, recomendar abrir una sesión nueva y preguntar si prefiere seguir. No empezar un bloque grande nuevo sin preguntar.
- Al cerrar, actualizar `HANDOFF.md` y recomendar el modelo para la siguiente sesión, con el motivo. Opus por defecto; Fable solo si lo pendiente es ambiguo, difícil o caro de revertir.
