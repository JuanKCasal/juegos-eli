# HANDOFF — juegos-eli

Última actualización: 2026-12-31

## Punto de partida exacto
- **v0.1.0: fases 0 y 1 programadas.** Menú instalable con el juego «Carriles» jugable con figuras simples: 5 armas, hasta 12 compañeros, 5 enemigos (duende, esqueleto, slime, bola con número y dragón), oleadas sin fin, récord, pausa y sonido.
- Probado solo en Chromium con tamaño de celular. **Falta probarlo en un teléfono real**: instalar, jugar en modo avión, fluidez y sonido.
- **Lo siguiente:** que Eli juegue y anotar qué le divierte, qué le aburre y hasta qué oleada llega. Con eso se ajusta `juegos/carriles/balance.js`, se sube a 0.1.1 y se pasa a la fase 2.

## Decisiones
### Tomadas por Juan (2026-12-31)
- Juego ligero para celular, en Chrome e instalable; código en GitHub.
- Primer juego: tres carriles (mejoras de arma, compañeros y, en el medio, enemigos), con dificultad creciente.
- Temática pedida por Eli: South Park + Calabozos y Dragones.
- El proyecto debe admitir más juegos.
- Personajes y nombres originales, inspirados en ese estilo; no los de las marcas.

### Abiertas
| # | Pregunta | Mientras tanto |
|---|---|---|
| 1 | ¿Nombre de la app y del primer juego? | «Juegos de Eli» y «carriles» |
| 2 | ¿Qué teléfono usará Eli? | Android de gama media con Chrome |

Las demás propuestas de Claude (Canvas 2D, una app con menú, reglas de los carriles) están marcadas en `CLAUDE.md` y se siguen salvo que Juan diga otra cosa.

## Plan
- **Fase 0, base (programada):** crear el repo y activar Pages; menú con un juego; manifiesto, iconos y service worker. *Lista cuando* se instala en el teléfono y abre en modo avión.
- **Fase 1, prototipo con figuras simples (programada):** mover, disparar, tres carriles, enemigos, mejoras, compañeros, perder y reintentar. *Lista cuando* Eli lo juega y quiere repetir. Aquí se ajusta la diversión, antes de dibujar.
- **Fase 2, tema:** héroe, compañeros, enemigos, escenario y sonidos.
- **Fase 3, progresión:** oleadas, obstáculo con número, jefes, récord y más armas.
- **Fase 4, pulido:** efectos, vibración, ajustes y rendimiento en el teléfono real.
- **Después:** segundo juego, que servirá para comprobar que `js/nucleo/` es realmente común.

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
- **Modelo: Opus.** Toca ajustar números según lo que diga Eli y dibujar un tema ya decidido.
- Pasar a Fable solo si el juego no divierte y hay que replantear la mecánica.

## Historial
- **2026-12-31:** contexto inicial (`CLAUDE.md` y `HANDOFF.md`).
- **2026-12-31, v0.1.0:** base instalable y prototipo jugable de «Carriles».
