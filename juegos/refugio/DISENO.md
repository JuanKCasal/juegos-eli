# El refugio — diseño

Tercer juego. **[Juan, 2027-01-01]:** misma temática y mismos recursos que los otros, en el estilo de los juegos donde se mejora una base (vista diagonal, recoger, vender y pagar zonas en el suelo). La imagen que envió es solo referencia de estilo: no se copian marca, personajes ni dibujos. Nombre y reglas: **[Propuesta]**.

## Cómo se juega
- Un dedo: se arrastra para caminar (flechas o WASD en la PC). Recoger, dejar, cobrar, pagar y disparar ocurre solo, al acercarse.
- Ciclo: juntar huevos → dejarlos en el mostrador → los clientes pagan → recoger los billetes → pararse en un cuadro con precio para construir.
- La flecha y el texto de abajo a la izquierda dicen el siguiente paso.
- Cadena: huevos; calabaza → sopa; chatarra → tuercas doradas; huevo + calabaza → pizza; baba + chatarra → refresco cohete.
- 25 obras por base: gallinas, tres zonas nuevas, máquinas, ayudantes que trabajan solos, dos torretas y, al final, el autobús, que lleva a la base siguiente.
- Ocho mejoras en el panel, que se conservan al cambiar de base.
- Hordas cada 85 s desde que hay cajero, con jefe cada cuatro. Golpean el portón; si lo rompen, roban de la caja (20 % como máximo por horda). **No se pierde la partida.**
- Cinco bases, una por mundo de `js/arte/mundos.js`. Las pares (2 y 4) van en espejo.

## Archivos
| Archivo | Contenido |
|---|---|
| `balance.js` | Todos los números y el plano de la base |
| `simulacion.js` | Reglas, sin pantalla: la usan el juego y las pruebas |
| `dibujo.js` | Escena 3D, cámara y efectos |
| `modelos.js` | Máquinas, muebles, productos y autobús |
| `piso.js` | Terreno y letreros del suelo |
| `juego.js`, `estilo.css` | Partida, botones, paneles y guardado |

## Guardado
`je:refugio:partida` (base en curso), `je:refugio:record` y `je:refugio:fluidez`. Del juego «Zombis» solo lee el personaje. La partida se guarda sola y sigue donde quedó; con la app cerrada no se produce nada.

## Ritmo medido (jugador simulado, `node pruebas/refugio.mjs`)
| Base | Jugador atento |
|---|---|
| 1 | 47 min |
| 2 | 28 min |
| 3 | 32 min |
| 4 | 29 min |
| 5 | 28 min |

El jugador «tranquilo» tarda casi lo mismo (49 min en la base 1). Una persona tardará más. La mayor espera entre dos obras es de 7 a 8 minutos, al final de las bases 1 a 4.

## Si hay que ajustar
- Muy lento o muy rápido: precios de `OBRAS` y `venta` de `PRODUCTOS`; entre bases, `subida`.
- Hordas muy duras o flojas: `HORDA`, `PORTON`, `TORRE`.
