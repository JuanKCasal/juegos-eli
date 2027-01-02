# HANDOFF — juegos-eli

Última actualización: 2027-01-02

## Punto de partida exacto
**«Bastión» v0.2.0 (defensa de torres de Juan):** auditado, mejorado y publicado el 2027-01-02 con el visto bueno de Juan, junto a los juegos de Eli pero fuera de su menú: https://juankcasal.github.io/juegos-eli/juegos/bastion/ Camino fijo, distinto por nivel y múltiple en los difíciles: confirmado por él. Hallazgos, cambios y números en `juegos/bastion/DISENO.md`.

**Arte de «Bastión», primera mejora (v0.3.0, 2027-01-02):** publicada (PR 14); Juan aprobó el estilo. El suelo dejó de ser fichas sueltas: es un paisaje pintado por código (`juegos/bastion/terreno.js`), con la cuadrícula como trama fina. Detalle y medidas en «Estilo del arte» de `juegos/bastion/DISENO.md`.

**Lo que sigue:** 1) esperar la opinión de Juan sobre el estilo y, si lo aprueba, publicar (PR a `main`; la versión de `sw.js` ya está subida); 2) seguir el arte con el mismo estilo: torres, héroes y enemigos con más detalle, árboles y adornos, afinar ciénaga y cumbres; 3) pedirle los cuadros por segundo y cuánto tarda en abrir un nivel en su teléfono; 4) ajustar dificultad con lo que diga. **Modelo:** Opus, porque el estilo ya está definido y toca producir; Fable solo si Juan pide otro rumbo para el estilo.

**Instalar «Bastión» (v0.3.1, 2027-01-02):** Juan no veía el botón. Dos causas: 1) su página está dentro del alcance de la app de Eli (`/juegos-eli/`), así que en un teléfono que ya la tiene el enlace abre dentro de ella y Chrome no ofrece instalar; 2) las dos apps tenían la misma identidad, porque el `id` «./» de un manifiesto se resuelve contra el origen y no contra la carpeta. La segunda está corregida: todo manifiesto nuevo lleva su ruta completa en `id`. El `id` de la app de Eli no se toca, para no romper la ya instalada. La primera solo se resuelve del todo con una dirección que no esté dentro de `/juegos-eli/`.

### Los juegos de Eli
**v0.11.0, combinaciones de armas y mejoras en «Zombis»:** publicada el 2027-01-01 con el visto bueno de Juan (PR 12). **Lo que sigue: ajustar según lo que digan Juan y Eli al jugar.** Cada mejora potencia su arma pareja desde el nivel 1, da un premio propio al nivel 5, y el marcador y la pausa muestran lo que falta para evolucionar. La dificultad se volvió a ajustar; detalle y números en `juegos/zombis/DISENO.md`. Dudoso: el jugador simulado «principiante» gana más que antes el mundo 1 (49 % frente a 28 %).

### Lo anterior
**v0.10.0: ciclo 2 de mejoras de los tres juegos**, ejecutado el 2027-01-01. Con esto terminan los dos ciclos de auditoría, plan, mejoras y publicación que pidió Juan. **Lo que sigue depende de lo que digan Juan y Eli al jugar.**

### Qué cambió
- **App:** música propia en los tres juegos, con interruptor «Música» en el menú; la pantalla no se apaga mientras hay un juego abierto.
- **Carriles:** la primera puerta de armas llega antes que los zombis; puertas de elección al entrar a cada mundo; consejo al perder pronto; cuenta de 3 al volver de la pausa.
- **Zombis:** modo pesadilla en cada mundo ya vencido, con cinco logros nuevos; cuenta de 3 al volver de la pausa.
- **El refugio:** pedidos especiales, que premian jugar atento.

Los números medidos están en el `DISENO.md` de cada juego. El progreso guardado se conserva: los campos nuevos tienen valor por defecto.

### Lo que no se logró o queda dudoso
- **Ninguna persona ha oído la música.** Solo se midió que no tenga chasquidos, que el volumen sea bajo y que calle en pausa. Si cansa, se apaga con «Música» en el menú; para que venga apagada, cambiar su valor por defecto en `js/app.js`.
- **Nada se probó en un teléfono real:** fluidez, sonido, tacto y pantalla encendida.
- **El refugio:** los pedidos pagan cinco veces y no tres, como decía el plan, porque con tres no se notaba la ventaja. En una de cuatro semillas dan 24 % (base 4) y 27 % (base 5) de lo ganado, sobre la meta de 20 %. Una base 4 duró 19,9 min, apenas bajo los 20. El portón del jugador «tranquilo» llega a 38 % de roturas.
- **Carriles:** el principiante ya no cae pronto, pero ahora casi todas sus partidas terminan entre 105 y 125 s, porque alcanza a elegir un solo premio.
- **Zombis:** los porcentajes de pesadilla salen de 40 partidas por mundo; pueden moverse unos 15 puntos.

### Qué pedirle a Juan
1. En el teléfono de Eli, activar «Mostrar cuadros por segundo» y decir qué número y qué calidad ve en cada juego con la pantalla llena. Con eso se decide si hay que recortar triángulos en la horda de «Zombis».
2. Opinión sobre la música, las puertas de elección, el modo pesadilla y «El refugio».

### Copia de la PC
`C:\dev\juegos-eli` se actualiza al publicar cada versión. Si quedó atrás, para ponerla al día basta `git pull` en esa carpeta.

## Decisiones
### Tomadas por Juan (2026-12-31)
- Juego ligero para celular, en Chrome e instalable; código en GitHub.
- Primer juego: tres carriles (mejoras de arma, compañeros y, en el medio, enemigos), con dificultad creciente.
- Temática pedida por Eli: South Park + Calabozos y Dragones.
- El proyecto debe admitir más juegos.
- Personajes y nombres originales, inspirados en ese estilo; no los de las marcas.
- Eli prefiere un auto-shooter con personaje editable y horda de zombis; el prototipo de carriles se deja como está (reemplazado el 2027-01-01).
- Tras verlo Eli: conservar idea y dificultad; tema postapocalíptico, estilo más cercano a South Park y mejor calidad gráfica.
- Eli pidió los trajes de los protagonistas de la serie. No se hicieron (son diseños de la serie y la página es pública); hay una pandilla original.
- «Está perfecto» sobre la v0.3.0. Pide versión 3D de aspecto moderno y más personalización.
- La 3D reemplaza a la 2D.
- 2027-01-01: mundos que se abren en orden, minijefe y jefe en cada uno, más mejoras permanentes. Los peinados y el gorro inspirados en la serie son diseños propios.
- 2027-01-01: «Carriles» también en 3D y con los mismos recursos que «Zombis».
- 2027-01-01: tercer juego, de mejorar una base, con la misma temática y recursos.
- 2027-01-01: en «Zombis», la mejora pareja potencia su arma desde el nivel 1, cada mejora da un premio al nivel 5 y se ve cuánto falta para evolucionar.

### Abiertas
| # | Pregunta | Mientras tanto |
|---|---|---|
| 0 | ¿Se quedan las puertas de elección de «Carriles», el modo pesadilla, los pedidos especiales y la música? | Publicados como propuesta; cada uno se puede quitar por separado |
| 1 | ¿Nombre de la app y del juego de zombis? | «Juegos de Eli» y «Zombis: último recreo» |
| 2 | ¿Qué teléfono usará Eli? | Android de gama media con Chrome |

Las demás propuestas de Claude (una app con menú, reglas de los carriles) están marcadas en `CLAUDE.md` y se siguen salvo que Juan diga otra cosa.

## Plan
1. Prueba de Eli en su teléfono y ajuste de dificultad.
2. Fluidez, si el teléfono lo pide.
3. Ideas por confirmar con Eli: más ropa y peinados, más armas, más conjuntos.

## Cómo están hechas las apps de referencia
Revisado en GitHub el 2026-12-31:

| | Formularios Merex | Formularios SOLVERS |
|---|---|---|
| Dónde está | Repo propio `JuanKCasal/formularios-merex` | Dentro de `JuanKCasal/solvers-web`, en `public/formularios/` (no hay repo `formularios-solvers`) |
| Dirección | juankcasal.github.io/formularios-merex/ | solversindustriales.com/formularios/ |
| Publicación | GitHub Pages desde `main` | GitHub Actions, que compila el sitio Astro que la contiene |
| Tecnología | HTML + CSS + JS sin compilar, manifiesto y `sw.js` | Igual |
| Al actualizar | Avisa con «Actualizar» | Recarga sola |

**Se toma Merex como modelo:** repo propio, publicación más simple y no recarga sola, lo que cortaría una partida. De ahí se pueden copiar `sw.js`, el manifiesto, `index.html` y, de `js/app.js`, la instalación y el aviso de versión nueva.

## Próxima sesión
**Opus.** Lo pendiente es ajustar números y detalles según lo que digan Juan y Eli, y todo eso está en los `balance.js`. Pasar a Fable solo si el teléfono va lento y no se ve la causa, o si se quiere diseñar un juego nuevo o replantear reglas.

## Historial
- **2026-12-31:** contexto inicial (`CLAUDE.md` y `HANDOFF.md`).
- **2026-12-31, v0.1.0:** base instalable y prototipo jugable de «Carriles».
- **2026-12-31, v0.2.0:** juego «Zombis en la nieve».
- **2026-12-31, v0.3.0:** rediseño postapocalíptico de cartulina, «Zombis: último recreo».
- **2026-12-31, v0.4.0:** «Zombis» en 3D y editor ampliado.
- **2027-01-01, v0.5.0:** cinco mundos con minijefe y jefe, taller ampliado y corrección de profundidad.
- **2027-01-01, v0.6.0:** «Carriles» en 3D; recursos compartidos en `js/arte/`.
- **2027-01-01, v0.7.0:** barra de vida visible y menú de trucos en «Zombis».
- **2027-01-01, v0.7.1:** «Carriles» más difícil.
- **2027-01-01, v0.8.0:** tercer juego, «El refugio».
- **2027-01-01, v0.9.0:** ciclo 1 de mejoras de los tres juegos.
- **2027-01-01, v0.10.0:** ciclo 2 de mejoras de los tres juegos.
- **2027-01-01, v0.11.0:** combinaciones de armas y mejoras en «Zombis».
- **2027-01-02, v0.11.1 y «Bastión» v0.2.0:** se publica la defensa de torres de Juan, como app aparte.
