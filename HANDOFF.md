# HANDOFF — juegos-eli

Última actualización: 2026-12-31

## Punto de partida exacto
- **v0.4.0: versión 3D de «Zombis: último recreo»**, en la rama `claude/project-thread-i2yq1y`, con solicitud de cambios abierta hacia `main`. **Sin publicar: espera el visto bueno de Juan.** En `main` sigue la v0.3.0 (2D).
- La 3D reemplaza a la 2D en la misma carpeta, así se conservan récord, monedas y personaje. La 2D queda en el historial (commit a34dd65).
- Reglas y dificultad sin cambios. Editor nuevo: 20 categorías, 9 personajes listos y 6 lugares para guardar propios.
- Probado en Chromium sin tarjeta gráfica: partida completa, uso sin conexión, editor y paso del personaje de la v0.3.0. **Falta un teléfono real**, sobre todo la fluidez con muchos zombis.
- **Lo siguiente:** 1) Juan y Eli prueban la copia en el teléfono; 2) corregir lo que digan; 3) con el visto bueno, unir a `main` y actualizar `C:\dev\juegos-eli`.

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
- «Está perfecto» sobre la v0.3.0. Pide versión 3D de aspecto moderno y más personalización.

### Abiertas
| # | Pregunta | Mientras tanto |
|---|---|---|
| 0 | ¿Se publica la 3D en lugar de la 2D? | La 2D sigue publicada |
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
- **Modelo: Opus.** Lo pendiente es claro: corregir lo que digan Juan y Eli, publicar y ajustar números.
- Pasar a Fable solo si el juego va lento en el teléfono incluso con la calidad mínima y resiste varios intentos.

## Historial
- **2026-12-31:** contexto inicial (`CLAUDE.md` y `HANDOFF.md`).
- **2026-12-31, v0.1.0:** base instalable y prototipo jugable de «Carriles».
- **2026-12-31, v0.2.0:** juego «Zombis en la nieve».
- **2026-12-31, v0.3.0:** rediseño postapocalíptico de cartulina, «Zombis: último recreo».
- **2026-12-31, v0.4.0 (sin publicar):** «Zombis» en 3D y editor ampliado.
