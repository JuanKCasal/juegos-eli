# HANDOFF — juegos-eli

Última actualización: 2027-01-01

## Punto de partida exacto
**v0.9.0: ciclo 1 de mejoras de los tres juegos**, ejecutado el 2027-01-01. Juan pidió dos ciclos de auditoría, plan, mejoras y publicación, de forma autónoma. **Sigue el ciclo 2**, que empieza con una auditoría nueva.

### Qué cambió
- **App:** calidad gráfica elegible (Automática, Alta, Media, Baja), y la automática ahora también sube; contador opcional de cuadros por segundo; limitador de sonido.
- **Zombis:** los modelos pendientes se preparan también durante la partida; calcetines mejorados; las monedas suben con el mundo; el bono por minuto se paga también al ganar; 12 logros.
- **Carriles:** curva en vez de pared (detalle en su `DISENO.md`); final con más datos.
- **El refugio:** bases más cortas; portón en riesgo en todas; premio por resistir; ventas mientras la app está cerrada. Corregido un fallo de la v0.8.0: un mordisco podía empujar al héroe al otro lado de la cerca y dejarlo encerrado afuera.

### Lo que no se logró o queda dudoso
- **Nada de esto se probó en un teléfono real:** ni la fluidez, ni el limitador de sonido, ni el tacto.
- **Carriles:** la mediana del principiante (100 s) cumple la meta, pero cerca de la mitad sigue cayendo en las oleadas 4 y 5, hacia los 40 a 60 s.
- **El refugio:** con la semilla por defecto se cumplen todas las metas; con otras, el portón de las bases 3 a 5 a veces pasa del 35 % de roturas (hasta 50 % en la base 4).
- **El refugio:** la auditoría decía que las hordas no daban nada, pero ya daban cerca del 25 % de lo ganado. Siguiendo el plan se bajó a 7-10 %. Si Juan o Eli sienten que dan poco, subir `HORDA.premio`.
- **El refugio:** jugar atento o distraído sigue dando casi lo mismo (hallazgo R3); no estaba en el plan.
- **Zombis:** la mediana de monedas entre los mundos 4 y 5 no siempre sube, porque se gana cerca de la mitad de las veces; la media sí sube de un mundo al siguiente.

### Para la auditoría del ciclo 2
- Pedir a Juan que active «Mostrar cuadros por segundo» y diga qué número y qué calidad ve en cada juego con la pantalla llena. Con eso se decide si hay que recortar triángulos en la horda de «Zombis» (hasta unos 600.000 por cuadro, estimado).
- Opinión de Juan y Eli sobre la dificultad nueva de «Carriles» y el ritmo de «El refugio».
- Por valorar: música y puertas con elección en «Carriles» (cambia reglas de Juan: proponerlo antes).
- La copia de `C:\dev\juegos-eli` quedó en la v0.8.0; se actualiza al final del ciclo 2.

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
- **Auditoría del ciclo 2: Fable**, porque es abierta y cruza los tres juegos. **Opus desde que el plan esté escrito**, para programarlo y publicar.
- Si en vez de auditar se corrige lo que digan Juan y Eli: **Opus**, porque es mover números de `balance.js`.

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
