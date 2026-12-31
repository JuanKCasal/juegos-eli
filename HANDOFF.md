# HANDOFF — juegos-eli

Última actualización: 2026-12-31

## Punto de partida exacto
- **v0.3.0: «Zombis: último recreo»**, el juego de zombis rediseñado: tema postapocalíptico, dibujo de cartulina, iconos propios y conjuntos «Pandilla» en el editor. Reglas y balance iguales a la v0.2.0.
- Está en una solicitud de cambios hacia `main`; se publica al unirla, con el visto bueno de Juan.
- Base del juego: Editor de personaje, 7 armas con evolución, 8 estadísticas, 3 jefes, taller permanente, récord y sonido. Diseño en `juegos/zombis/DISENO.md`.
- «Carriles» se queda como estaba, por decisión de Juan.
- Probado en Chromium con tamaño de celular y con partidas simuladas. **Falta un teléfono real**: fluidez con muchos zombis, sonido e instalación.
- **Lo siguiente:** publicar la v0.3.0, comprobar la fluidez en el teléfono y que Eli juegue 3 o 4 partidas y anotar hasta qué minuto llega, qué arma le gusta, qué le aburre y qué le falta al editor. Con eso se ajusta `juegos/zombis/balance.js`.

## Decisiones
### Tomadas por Juan (2026-12-31)
- Juego ligero para celular, en Chrome e instalable; código en GitHub.
- Primer juego: tres carriles (mejoras de arma, compañeros y, en el medio, enemigos), con dificultad creciente.
- Temática pedida por Eli: South Park + Calabozos y Dragones.
- El proyecto debe admitir más juegos.
- Personajes y nombres originales, inspirados en ese estilo; no los de las marcas.
- Eli prefiere un auto-shooter con personaje editable y horda de zombis; el prototipo de carriles se deja como está.
- Tras verlo Eli: conservar idea y dificultad; tema postapocalíptico, estilo más cercano a South Park y mejor calidad gráfica.
- Eli pidió los trajes de los protagonistas de la serie. No se hicieron (son diseños de la serie y la página es pública); hay una pandilla original.

### Abiertas
| # | Pregunta | Mientras tanto |
|---|---|---|
| 1 | ¿Nombre de la app y del juego de zombis? | «Juegos de Eli» y «Zombis: último recreo» |
| 2 | ¿Qué teléfono usará Eli? | Android de gama media con Chrome |

Las demás propuestas de Claude (Canvas 2D, una app con menú, reglas de los carriles) están marcadas en `CLAUDE.md` y se siguen salvo que Juan diga otra cosa.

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
- **Modelo: Opus.** Toca ajustar números y sumar contenido a un juego ya armado, según lo que diga Eli.
- Pasar a Fable solo si va lento en el teléfono y resiste varios intentos (habría que replantear el dibujo con WebGL).

## Historial
- **2026-12-31:** contexto inicial (`CLAUDE.md` y `HANDOFF.md`).
- **2026-12-31, v0.1.0:** base instalable y prototipo jugable de «Carriles».
- **2026-12-31, v0.2.0:** juego «Zombis en la nieve».
- **2026-12-31, v0.3.0:** rediseño postapocalíptico de cartulina, «Zombis: último recreo».
