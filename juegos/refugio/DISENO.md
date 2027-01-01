# El refugio — diseño

Tercer juego. **[Juan, 2027-01-01]:** misma temática y mismos recursos que los otros, en el estilo de los juegos donde se mejora una base (vista diagonal, recoger, vender y pagar zonas en el suelo). La imagen que envió es solo referencia de estilo: no se copian marca, personajes ni dibujos. Nombre y reglas: **[Propuesta]**.

## Cómo se juega
- Un dedo: se arrastra para caminar (flechas o WASD en la PC). Recoger, dejar, cobrar, pagar y disparar ocurre solo, al acercarse.
- Ciclo: juntar huevos → dejarlos en el mostrador → los clientes pagan → recoger los billetes → pararse en un cuadro con precio para construir.
- La flecha y el texto de abajo a la izquierda dicen el siguiente paso.
- Cadena: huevos; calabaza → sopa; chatarra → tuercas doradas; huevo + calabaza → pizza; baba + chatarra → refresco cohete.
- 25 obras por base: gallinas, tres zonas nuevas, máquinas, ayudantes que trabajan solos, dos torretas y, al final, el autobús, que lleva a la base siguiente.
- Ocho mejoras en el panel, que se conservan al cambiar de base.
- Hordas cada 85 s desde que hay cajero, con jefe cada cuatro. Golpean el portón; si lo rompen, roban de la caja (20 % como máximo por horda). **No se pierde la partida.** Al terminar hay un premio, que es menos de la mitad si rompieron el portón y el doble si venía un jefe. En cada base pegan más fuerte.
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
`je:refugio:partida` (base en curso), `je:refugio:record` y `je:refugio:fluidez`. Del juego «Zombis» solo lee el personaje. La partida se guarda sola y sigue donde quedó; con la app cerrada, los ayudantes siguen vendiendo hasta 10 minutos al ritmo que llevaban (`ritmo` y `hora` en la partida), y al abrir ese dinero está en la caja. Hace falta cajero. Si una obra baja de precio, lo pagado de más se devuelve.

## Ritmo medido (jugador simulado, `node pruebas/refugio.mjs`)
v0.9.0, jugador «atento», rango de cuatro semillas:

| Base | Duración | Mayor espera entre obras | Hordas que rompen el portón |
|---|---|---|---|
| 1 | 30 a 32 min | 2:51 a 3:33 | 27 a 33 % |
| 2 | 25 a 26 min | 3:17 a 3:41 | 15 a 31 % |
| 3 | 23 a 25 min | 2:49 a 3:48 | 23 a 38 % |
| 4 | 26 a 28 min | 3:28 a 4:01 | 27 a 50 % |
| 5 | 24 a 25 min | 2:50 a 3:27 | 31 a 42 % |

Las hordas dan entre 7 y 10 % de lo ganado (en la v0.8.0, entre 22 y 28 %, se resistiera o no). El jugador «tranquilo» tarda uno o dos minutos más. Una persona tardará más que los simulados.

## Si hay que ajustar
- Muy lento o muy rápido: precios de `OBRAS` y `venta` de `PRODUCTOS`; entre bases, `subida`.
- Hordas muy duras o flojas: `HORDA`, `PORTON`, `TORRE` y `golpe` en `subida`.
