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
- **Pedidos especiales [Propuesta]:** desde que hay cocina, cada 75 a 100 s llega un cliente con corona que pide de 4 a 6 unidades de un producto y espera 45 s. Paga cinco veces el precio por cada unidad entregada, aunque no se complete. La guía lo menciona primero. Es lo que premia jugar atento.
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
v0.10.0, rango de cuatro semillas. «Atento» atiende los pedidos; «tranquilo» se distrae y no los busca:

| Base | Atento | Tranquilo | Ventaja | Portón roto (atento / tranquilo) | Pedidos, parte de lo ganado |
|---|---|---|---|---|---|
| 1 | 26 a 27 min | 29 a 33 min | 13 % | 23 a 31 % / 29 a 36 % | 14 a 20 % |
| 2 | 21 a 23 min | 25 a 26 min | 14 % | 17 a 25 % / 15 a 23 % | 11 a 20 % |
| 3 | 23 a 25 min | 26 a 28 min | 13 % | 23 a 33 % / 20 a 36 % | 13 a 18 % |
| 4 | 20 a 21 min | 23 a 26 min | 16 % | 9 a 27 % / 23 a 33 % | 12 a 24 % |
| 5 | 22 a 24 min | 24 a 27 min | 14 % | 27 a 33 % / 21 a 38 % | 15 a 27 % |

La mayor espera entre obras fue de 4:29. Las hordas dan entre 5 y 9 % de lo ganado. El plan decía pagar el triple por los pedidos, pero así la ventaja no llegaba al 10 %; por eso pagan cinco veces. Una persona tardará más que los simulados.

## Si hay que ajustar
- Muy lento o muy rápido: precios de `OBRAS` y `venta` de `PRODUCTOS`; entre bases, `subida`.
- Hordas muy duras o flojas: `HORDA`, `PORTON`, `TORRE` y `golpe` en `subida`.
- Pedidos muy generosos o muy apurados: `PEDIDO` (`paga`, `espera`, `cada`).
