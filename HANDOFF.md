# HANDOFF — juegos-eli

Última actualización: 2027-01-01

## Punto de partida exacto
- **v0.8.0: tercer juego, «El refugio»** (mejorar una base; `juegos/refugio/DISENO.md`). Publicada el 2027-01-01 porque Juan pidió publicarla al terminarla. Después pidió auditar los tres juegos y ejecutar un plan de mejoras: es lo siguiente, en una sesión nueva. Falta: fluidez en un teléfono real, opinión de Juan y Eli sobre el ritmo (la base 1 toma unos 47 minutos a un jugador simulado) y confirmar el nombre.
- **v0.7.0: barra de vida sobre el personaje y menú de trucos** en «Zombis», publicada desde `main` el 2027-01-01 con el visto bueno de Juan (PR 6). Los trucos usan una copia del progreso (`progresoTrucos`) y no tocan el récord. Detalle en `juegos/zombis/DISENO.md`.
- **«Carriles» en 3D** con los mismos recursos que «Zombis» (detalle en `juegos/carriles/DISENO.md`). Publicado en la v0.6.0, desde `main`, el 2027-01-01 con el visto bueno de Juan (PR 5).
- Los modelos, materiales y mundos pasaron de `juegos/zombis/` a `js/arte/`, para compartirlos entre juegos.
- **v0.7.1: «Carriles» más difícil**, pedido por Juan: corredores, cosas que caen y mejoras más espaciadas (números en `juegos/carriles/DISENO.md`). Publicada con el visto bueno de Juan. Falta su opinión y la de Eli tras jugarla; si el comienzo resulta muy duro, subir el ritmo de `COFRES`. Siguiente sesión con Opus: son ajustes claros.
- El guardado de «Zombis» no cambia: «Carriles» solo lee el personaje.
- «Zombis»: cinco mundos, jefes y taller ampliado, publicado en la v0.5.0.
- Probado en Chromium sin tarjeta gráfica y con partidas simuladas. **Falta un teléfono real**, sobre todo la fluidez.
- **Lo siguiente:** ajustar «Carriles» según lo que digan Juan y Eli y «El refugio» según lo que digan Juan y Eli.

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

### Abiertas
| # | Pregunta | Mientras tanto |
|---|---|---|
| 1 | ¿Nombre de la app y del juego de zombis? | «Juegos de Eli» y «Zombis: último recreo» |
| 2 | ¿Qué teléfono usará Eli? | Android de gama media con Chrome |

Las demás propuestas de Claude (una app con menú, reglas de los carriles) están marcadas en `CLAUDE.md` y se siguen salvo que Juan diga otra cosa.

## Plan
1. Prueba de Eli en su teléfono y ajuste de dificultad.
2. Fluidez, si el teléfono lo pide.
3. Ideas por confirmar con Eli: más ropa y peinados, más armas, más conjuntos, música, modo difícil para quien ya compró todo el taller.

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
- **Auditoría de los tres juegos (lo siguiente, pedido por Juan): Fable para auditar y trazar el plan**, porque es abierto y cruza los tres juegos. **Opus desde que el plan esté escrito**, para programarlo y publicar.
- **Ajustes de «Carriles» y «Zombis»: Opus.** Es corregir lo que digan Juan y Eli y mover números.
- **Ajustes de «El refugio»: Opus.** Ya está programado y probado; queda mover números de `balance.js` y corregir lo que se vea en el teléfono.
- Fluidez: pasar a Fable solo si va lento en el teléfono incluso con la calidad mínima y resiste varios intentos.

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
