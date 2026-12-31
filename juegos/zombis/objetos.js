// Lo que no es un personaje: balas, botín, adornos del mundo e iconos de armas y mejoras.
import { modelo, tono, estrella, corazon, TAU, HUESO as H } from './modelar.js';
import { gato, persona } from './figuras.js';
import { VECINOS } from './personaje.js';

const { sin, cos, abs, PI } = Math;
const METAL = '#aeb8bf', TINTA = '#2a2630', BLANCO = '#fff6e4', ORO = '#ffc93d', ROJO = '#e2473f';
const lados = (f) => { f(-1); f(1); };
const hacer = (f, detalle = 0.8, op = { sombra: 0 }) => () => { const m = modelo({ detalle }); f(m); return m.cerrar(op); };

/* ---------- Piezas que se usan como arma, bala e icono (radio 1 ≈ 10 medidas) ---------- */
function tuerca(m, col, centro) {
  m.acabado(0, 0.95); const hex = Array.from({ length: 6 }, (_, i) => [sin(i / 6 * TAU) * 10, cos(i / 6 * TAU) * 10]);
  m.placa(col, [0, 0, 0], hex, 6); m.toro(tono(col, 0.2), [0, 0, 2.6], 5.6, 1.3, { nu: 14 }); lados((s) => m.cil(centro, [0, 0, s * 2.7], 4.6, 4.6, 0.8, { r: [PI / 2, 0, 0], bisel: 0.1, nu: 12 }));
}
function pizza(m) {
  m.acabado(0, 0.35); m.cil('#d08a3c', [0, 0, 0], 10, 9.4, 2.6, { nu: 22 }); m.toro('#c0762c', [0, 0.9, 0], 9.2, 1.3, { r: [PI / 2, 0, 0], nu: 22 }); m.cil('#ffcf52', [0, 1.2, 0], 8.6, 8.6, 1.2, { nu: 20 });
  for (let i = 0; i < 6; i++) m.cil('#cf3d30', [sin(i * 1.05) * 5.2, 1.9, cos(i * 1.05) * 5.2], 1.8, 1.9, 0.9, { nu: 9 }); m.cil('#cf3d30', [0, 1.9, 0], 1.8, 1.9, 0.9, { nu: 9 });
  for (let i = 0; i < 5; i++) m.elip('#4c9a4a', [sin(i * 1.3 + 0.5) * 3.4, 2, cos(i * 1.3 + 0.5) * 3.4], [0.9, 0.5, 0.5]);
}
function cohete(m) { // apunta hacia +z
  m.acabado(0, 0.8); m.cil(ROJO, [0, 0, 0], 8.4, 7, 24, { r: [PI / 2, 0, 0], nu: 16 }); m.cil(METAL, [0, 0, 13], 7, 8.4, 3, { r: [PI / 2, 0, 0], nu: 16 }); m.toro(METAL, [0, 0, 11.6], 8, 0.9, { nu: 18 }); m.cil(BLANCO, [0, 0, -2], 8.3, 8, 6, { r: [PI / 2, 0, 0], nu: 16 });
  for (let i = 0; i < 3; i++) { const g = i / 3 * TAU; m.placa(ORO, [sin(g) * 10, cos(g) * 10, -10], [[-5, 5], [4, -1], [4, -6], [-5, -5]], 1.8, { r: [0, PI / 2, 0], e: [1, 1, 1] }); }
  m.hueso(H.cuerpo).acabado(1, 0); m.elip(['#ff7a1f', '#fff3a0'], [0, 0, -16], [5.4, 5.4, 9]);
}
function sarten(m, evo) { // mango hacia +x
  m.acabado(evo ? 0.45 : 0, 0.85); const c = evo ? '#ff5a24' : '#46434d'; m.torno(c, [0, 0, 0], [[0, 0.4], [8, 0.4], [9.4, 2.6], [10.4, 2.6], [9, -1.6], [0, -1.8]], { nu: 22 }); m.acabado(0, 0.3); m.caja('#8a5a35', [16, 1.4, 0], [13, 2.4, 3.4]); m.cil(METAL, [10.4, 1.4, 0], 1.4, 1.4, 3, { r: [0, 0, PI / 2] });
  if (evo) { m.acabado(1, 0); m.elip('#ffd35a', [0, 1, 0], [6.6, 1.2, 6.6]); } else { m.elip('#fffaf0', [0, 1, 0], [6.2, 1, 5.6]); m.elip('#ffb52e', [0.6, 1.8, 0], [2.7, 1.7, 2.7], { lustre: 0.9 }); }
}
function palomita(m) { m.acabado(0, 0.2); for (const [x, y, z] of [[-3.6, 0, 1], [3.6, 1, -1], [0, 4, 1], [0, -3.4, -1], [0.6, 0, 4], [-0.6, 1, -4]]) m.elip('#fff3c9', [x, y, z], [4.6, 4.4, 4.6], { nu: 8, nv: 5 }); m.elip('#f0a83a', [0, -1, 5], [3, 2.6, 4]); }
function calcetin(m) { m.acabado(0, 0.08); m.tubo('#e9dcc0', [[-4, 38, 0], [-4, 14, 0], [0, 4, 0], [14, 0, 0], [20, 1, 0]], [8, 8, 9, 8, 7], { nu: 12, n: 18, plano: 0.8 }); for (const y of [30, 24]) m.toro(ROJO, [-4, y, 0], 7.4, 1.8, { r: [PI / 2, 0, 0], e: [1, 0.86, 1] }); m.elip(tono('#e9dcc0', -0.25), [18, 2, 0], [7, 6, 6.4]); m.elip(tono('#e9dcc0', -0.25), [-3, 5, 0], [7, 6, 6.4]); m.toro(tono('#e9dcc0', 0.3), [-4, 39, 0], 6.6, 2.6, { r: [PI / 2, 0, 0], e: [1, 0.86, 1] }); }
const lata = (m, col, col2) => { m.acabado(0, 0.95); m.cil(METAL, [0, 0, 0], 9, 9, 25, { nu: 18 }); m.acabado(0, 0.6); m.cil(col, [0, 0, 0], 10, 10, 19, { nu: 18, bisel: 0.6 }); m.cil(col2, [0, 0, 0], 10.3, 10.3, 5, { nu: 18, bisel: 0.3 }); };
const iman = (m) => { m.acabado(0, 0.7); m.toro(ROJO, [0, 0, 0], 9, 4, { arco: 0.5, desde: PI / 2, plano: 1.1, nu: 18 }); lados((s) => { m.cil(ROJO, [s * 9, 4, 0], 4, 4, 9, { bisel: 0.3 }); m.cil('#e9eef0', [s * 9, 11, 0], 4.2, 4.2, 6); }); };
const moneda = (m, g) => { m.acabado(0, 1); m.cil(ORO, [0, 0, 0], 10, 10, 3, { r: [PI / 2, 0, 0], nu: 20 }); lados((s) => { m.toro('#ffe28a', [0, 0, s * 1.5], 8, 0.9, { nu: 18 }); g ? g(s) : m.placa('#fff0a8', [0, 0, s * 1.7], estrella(5.4), 0.8); }); };
const cristal = (col, k) => hacer((m) => { m.acabado(0.42, 1); m.torno([tono(col, 0.65), col], [0, 0, 0], [[0, 10 * k], [5.6 * k, 3 * k], [4.6 * k, -4 * k], [0, -9 * k]], { nu: 6 }); }, 1);

export const BALAS = {
  nieve: hacer((m) => tuerca(m, '#d5dde0', '#4b4650'), 0.7), nieve2: hacer((m) => tuerca(m, '#ffbf3d', '#7a4a16'), 0.7),
  palomita: hacer(palomita, 0.6), pizza: hacer(pizza, 0.8), refresco: hacer(cohete, 0.7), sarten: hacer((m) => sarten(m, false), 0.9), sarten2: hacer((m) => sarten(m, true), 0.9),
  acido: hacer((m) => { m.acabado(0.5, 1); m.elip('#c6ff3d', [0, 0, 0], [10, 10, 10], { nu: 10, nv: 7 }); m.elip('#eaffb0', [0, 5, 4], [4, 3, 3]); }, 1),
  basura: hacer((m) => { m.acabado(0.35, 0.7); m.elip('#ff6ad0', [0, 0, 0], [9, 9, 9]); for (let i = 0; i < 6; i++) m.elip('#ffb0ec', [sin(i * 2.4) * 7, cos(i * 1.7) * 7, cos(i * 2.4) * 7], [3.6, 3.6, 3.6], { nu: 7, nv: 5 }); }, 1),
  carta: hacer((m) => { m.acabado(0.15, 0.1); m.caja('#ffffff', [0, 0, 0], [22, 3, 15], { canto: 0.8 }); m.tubo(ROJO, [[-10, 1.8, -6.6], [0, 1.9, 1.6], [10, 1.8, -6.6]], 0.9, { n: 2 }); m.elip(ROJO, [0, 1.9, 1.6], [2.4, 1, 2.4]); }, 1)
};
export const COSAS = {
  xp0: cristal('#35c3f2', 0.62), xp1: cristal('#74e354', 0.78), xp2: cristal('#ff5fbd', 0.95),
  moneda: hacer((m) => moneda(m), 0.8), sopa: hacer((m) => { lata(m, ROJO, BLANCO); m.placa(ROJO, [0, 0, 10.6], corazon(5.4), 1.6); }, 0.8), iman: hacer(iman, 0.8),
  cofre: hacer((m) => {
    m.acabado(0, 0.35); m.caja('#6d7a45', [0, 9, 0], [44, 18, 28], { canto: 2 }); m.caja('#8a9857', [0, 22, 0], [47, 9, 31], { canto: 3 }); m.acabado(0, 0.9);
    lados((s) => { m.caja(METAL, [s * 14, 13, 0], [5, 28, 32], { canto: 1 }); m.toro(METAL, [s * 25, 13, 0], 4.6, 1.3, { r: [0, PI / 2, 0] }); }); m.caja(ORO, [0, 17, 15], [9, 9, 4]); m.acabado(0.25, 0.3); m.caja(ROJO, [0, 27, 0], [14, 1.6, 5]); m.caja(ROJO, [0, 27, 0], [5, 1.6, 14]);
  })
};

/* ---------- Adornos del mundo, en medidas del mundo ---------- */
const ADORNO = (f, d = 0.7) => hacer(f, d, { sombra: 16, minimo: 0.62 });
const llamas = (m, y, k = 1) => { m.acabado(1, 0); for (const [x, z, a, h, c] of [[0, 0, 8, 22, ['#fff0a0', '#ff7a1c']], [-5, 3, 5, 14, ['#ffd35a', '#ff5a1c']], [5, -2, 5, 16, ['#ffd35a', '#ff6a1c']], [1, 5, 4, 11, ['#fff6c8', '#ffb52e']]]) { m.hueso(H.llama, [x * k, y, z * k]); m.torno([c[1], c[0]], [x * k, y, z * k], [[0, h * k], [a * 0.35 * k, h * 0.62 * k], [a * k, h * 0.24 * k], [a * 0.8 * k, 0.05], [0, -1]], { nu: 9 }); } m.hueso(H.cuerpo).acabado(0, 0.2); };
const auto = (col, volcado) => ADORNO((m) => {
  m.en(volcado ? { p: [0, 40, 0], r: [0, 0, PI] } : {}, () => {
    m.acabado(0, 0.5); m.caja(col, [0, 15, 0], [98, 17, 42], { canto: 6 }); m.caja(col, [-3, 29, 0], [54, 17, 37], { canto: 7 }); m.acabado(0, 1); m.caja('#25303c', [-3, 29.5, 0], [50, 10, 38.4], { canto: 3 }); m.caja('#25303c', [-3, 29.5, 0], [56, 10, 31], { canto: 3 });
    m.acabado(0, 0.15); for (const [x, y, z, a, b] of [[-32, 18, 21, 9, 5], [22, 14, 21.4, 11, 4], [30, 23.4, 6, 9, 1], [-2, 37.4, 4, 13, 0.8]]) m.elip('#7a3a22', [x, y, z], [a, b, b > 2 ? 0.8 : 6]); m.caja('#6b665f', [46, 11, 0], [8, 6, 44]); m.caja('#6b665f', [-46, 11, 0], [8, 6, 44]);
    m.acabado(0.25, 1); lados((s) => { m.elip('#ffe9b0', [49, 17, s * 14], [2, 4, 5]); m.elip('#c22f2f', [-49, 17, s * 14], [1.6, 3, 5]); }); m.acabado(0, 0.3);
    for (const x of [-29, 29]) lados((s) => { if (x > 0 && s > 0) return; m.cil('#28242c', [x, 8.6, s * 20], 9, 9, 7, { r: [PI / 2, 0, 0], nu: 14 }); m.cil('#9aa3a8', [x, 8.6, s * 23.4], 4.4, 4.4, 1.4, { r: [PI / 2, 0, 0], nu: 10 }); });
  });
});
export const ADORNOS = {
  auto: auto('#c4552f'), camioneta: auto('#3f8f94'), volcado: auto('#d9a531', true),
  barril: ADORNO((m) => { m.acabado(0, 0.5); m.cil('#e0b22e', [0, 17, 0], 13, 13, 34, { nu: 18 }); for (const y of [4, 17, 30]) m.toro('#a87c1c', [0, y, 0], 13, 1.5, { r: [PI / 2, 0, 0], nu: 18 }); m.cil(TINTA, [0, 23, 0], 13.4, 13.4, 8, { nu: 18, bisel: 0.2 }); m.acabado(0.35, 0.9); m.elip('#a6e63a', [0, 34, 0], [11, 1.6, 11]); m.tubo('#a6e63a', [[9, 34, 7], [11, 26, 9], [11.4, 14, 9.6]], [4, 3, 2.4]); m.elip('#a6e63a', [14, 0.6, 13], [17, 1.4, 11]); for (const [x, z] of [[3, 2], [-4, 4]]) m.elip('#e4ffa0', [x, 35.4, z], [2.4, 1.6, 2.4]); }),
  fuego: ADORNO((m) => { m.acabado(0, 0.4); m.torno('#6a5a52', [0, 0, 0], [[10, 30], [12.6, 31], [12.6, 28], [12, 14], [12.6, 1], [0, 0]], { nu: 18 }); for (const y of [9, 20]) m.toro('#4b3f3a', [0, y, 0], 12.3, 1.3, { r: [PI / 2, 0, 0], nu: 16 }); m.acabado(0.8, 0); for (const g of [0.4, 1.7, 3.1, 4.4]) m.elip('#ff8a2b', [sin(g) * 11.8, 14.5, cos(g) * 11.8], [2.2, 2.2, 2.2], { nu: 7, nv: 5 }); m.elip('#ffb03a', [0, 27, 0], [10, 3, 10]); llamas(m, 27, 1.1); }),
  poste: ADORNO((m) => { m.acabado(0, 0.12); m.cil('#7a5a42', [0, 48, 0], 3, 4.4, 98, { nu: 9 }); m.caja('#6a4c38', [0, 86, 0], [48, 4.4, 4.4]); m.caja('#6a4c38', [2, 75, 0], [30, 4, 4]); for (const x of [-20, -9, 9, 20]) m.cil('#bfe3e0', [x, 90, 0], 1.6, 2.2, 5, { nu: 8, lustre: 0.9 }); m.tubo(TINTA, [[20, 90, 0], [31, 60, 6], [27, 28, 12]], 0.8, { nu: 4 }); m.acabado(1, 0); m.elip('#fff2a0', [27, 27, 12], [2, 2, 2]); m.acabado(0, 0.7); m.caja('#6f7a80', [0, 62, 6], [10, 14, 8]); }),
  arbol: ADORNO((m) => { m.acabado(0, 0.08); const c = '#5b463d'; m.tubo(c, [[0, 0, 0], [2, 22, 0], [-2, 44, 2], [3, 64, 0]], [8, 5.6, 4.4, 1], { nu: 9, n: 10 }); for (const p of [[[0, 30, 1], [16, 44, 5], [22, 62, 2]], [[-1, 38, 1], [-17, 50, -4], [-25, 48, -8]], [[-2, 46, 1], [-9, 62, 8], [-7, 74, 10]], [[14, 42, 4], [27, 44, 9], [33, 54, 10]]]) m.tubo(c, p, [3.8, 2.4, 0.5], { nu: 7, n: 6 }); for (const g of [0.3, 2.3, 4.2]) m.tubo(c, [[0, 5, 0], [sin(g) * 9, 2, cos(g) * 9], [sin(g) * 17, -1, cos(g) * 17]], [5, 3, 0.8], { nu: 7, n: 4 }); }),
  ruina: ADORNO((m) => {
    m.acabado(0, 0.08); const l = ['#b9694a', '#a85c42', '#c67a57'], alto = [7, 6, 5, 6, 4, 2, 1];
    for (let i = 0; i < 7; i++) for (let j = 0; j < alto[i]; j++) { if ((i === 2 || i === 3) && (j === 2 || j === 3)) continue; m.caja(l[(i * 3 + j * 5) % 3], [-42 + i * 13 + (j % 2) * 5, 4.4 + j * 8.6, 0], [12.4, 8, 12], { canto: 1.2 }); }
    m.caja('#8d8175', [-13, 34.6, 0], [30, 4, 15]); m.caja('#8a5a35', [-14, 25, 1], [28, 4, 3], { r: [0, 0, 0.4] }); m.caja('#8a5a35', [-14, 24, 3], [28, 4, 3], { r: [0, 0, -0.4] });
    for (const [x, z, r] of [[36, 14, 6], [48, 2, 7], [26, 18, 4], [-30, 16, 5], [52, 15, 4]]) m.caja(l[r % 3], [x, r * 0.5, z], [r * 1.9, r, r * 1.4], { r: [0, x, 0.1], canto: 1 }); m.tubo('#8b959b', [[14, 40, 0], [16, 56, 2], [22, 62, 1]], 1.1, { nu: 5 });
  }),
  llantas: ADORNO((m) => { m.acabado(0, 0.35); for (const [x, y, z, a] of [[0, 5, 0, 0], [1.6, 14, -1, 0.05], [-1, 23, 1, -0.04]]) { m.toro('#2e2a33', [x, y, z], 11, 5, { r: [PI / 2 + a, 0, 0], nu: 18, nv: 9 }); m.toro('#4b4652', [x, y, z], 14.4, 1.6, { r: [PI / 2 + a, 0, 0], nu: 18, nv: 5 }); } m.toro('#2e2a33', [23, 11, 8], 11, 5, { r: [0.25, 0.7, 0], nu: 16 }); }),
  tele: ADORNO((m) => { m.en({ r: [0, 0, 0.09] }, () => { m.acabado(0, 0.3); m.caja('#8a5a35', [0, 15, 0], [34, 26, 22], { canto: 4 }); m.acabado(0.3, 1); m.caja('#3f6f78', [-4, 16, 10], [21, 18, 4], { canto: 3 }); m.acabado(0, 0.6); for (const y of [20, 13]) m.cil(ORO, [11.6, y, 11.6], 2, 2, 2, { r: [PI / 2, 0, 0] }); lados((s) => m.tubo(METAL, [[0, 28, 0], [s * 11, 44, -2]], 0.8, { nu: 4 })); m.tubo(BLANCO, [[-10, 21, 12.6], [-5, 17, 12.6], [-7, 11, 12.6]], 0.45, { nu: 4, n: 2 }); }); }),
  rocas: ADORNO((m) => { m.acabado(0, 0.08); for (const [x, y, z, r, c] of [[0, 6, 0, 13, '#93806f'], [13, 3, 6, 8, '#a08c79'], [-11, 3, 7, 7, '#857363'], [5, 13, -3, 7, '#a7937f']]) m.elip(c, [x, y, z], [r, r * 0.72, r * 0.86], { cubo: 0.7, nu: 7, nv: 5, r: [0.2, x, 0.1] }); }),
  cono: ADORNO((m) => { m.acabado(0, 0.3); m.caja('#d2611c', [0, 1.4, 0], [22, 2.6, 22]); m.torno((u, v) => (v > 0.45 && v < 0.7 ? BLANCO : '#ff7a26'), [0, 0, 0], [[0, 31], [2, 31], [4.4, 21], [6, 14], [9, 3], [7, 2]], { nu: 14 }); }),
  semaforo: ADORNO((m) => { m.acabado(0, 0.5); m.cil('#5d6670', [0, 38, 0], 2.6, 3.6, 78, { nu: 9, r: [0, 0, 0.1] }); m.caja(TINTA, [-6, 74, 3], [14, 34, 11], { r: [0, 0, 0.16], canto: 3 }); m.acabado(0.5, 0.8); for (const [y, c] of [[84, '#7a2622'], [74, '#ffc93d'], [64, '#285a34']]) m.elip(c, [-6 - (y - 74) * 0.16, y, 8.6], [4.2, 4.2, 2.4]); }),
  carrito: ADORNO((m) => { m.acabado(0, 0.9); const c = '#a9b4bb'; for (const y of [15, 22, 29]) m.tubo(c, [[-17, y, 10], [17, y, 11], [17, y, -11], [-17, y, -10], [-17, y, 10]].map(([x, q, z]) => [x * (0.8 + y * 0.008), q, z * (0.8 + y * 0.008)]), 0.9, { nu: 5, n: 16 }); for (const x of [-15, -5, 5, 15]) lados((s) => m.tubo(c, [[x * 0.92, 14, s * 9], [x * 1.05, 30, s * 11.6]], 0.7, { nu: 4, n: 1 })); m.caja(c, [0, 14, 0], [31, 1.4, 19]); m.tubo(ROJO, [[-21, 34, 11], [-21, 34, -11]], 1.8); m.acabado(0, 0.2); m.caja('#d9a867', [4, 20, 0], [13, 11, 11], { r: [0, 0.4, 0] }); m.elip('#57b85a', [-8, 21, 2], [6, 6, 6]); for (const x of [-12, 12]) lados((s) => m.cil(TINTA, [x, 3.4, s * 8], 3.4, 3.4, 2.4, { r: [PI / 2, 0, 0], nu: 9 })); }),
  buzon: ADORNO((m) => { m.acabado(0, 0.55); m.en({ r: [0, 0, -0.12] }, () => { m.caja('#3a6fd0', [0, 20, 0], [23, 28, 20], { canto: 3 }); m.cil('#3a6fd0', [0, 33, 0], 10.4, 10.4, 23, { r: [0, 0, PI / 2], nu: 18 }); m.caja(TINTA, [0, 34, 9.8], [15, 2.6, 2]); m.caja(BLANCO, [2, 34.6, 11], [9, 1, 5], { r: [0.4, 0, 0.1] }); for (const x of [-8, 8]) for (const z of [-7, 7]) m.caja('#274c94', [x, 3, z], [3.4, 7, 3.4]); }); })
};
export const EN_PISTA = ['auto', 'camioneta', 'volcado', 'cono', 'llantas', 'rocas', 'carrito', 'cono'];
export const EN_CAMPO = ['barril', 'fuego', 'arbol', 'ruina', 'llantas', 'tele', 'rocas', 'poste', 'arbol', 'auto', 'semaforo', 'buzon', 'ruina', 'rocas', 'barril'];
/** Detalles chicos regados por el suelo. */
export const MENUDENCIAS = {
  mata: hacer((m) => { m.acabado(0, 0.05); for (let i = 0; i < 6; i++) { const g = i * 1.05, l = 5 + (i % 3) * 2; m.tubo(['#6f7a3a', '#a9a452'], [[sin(g), 0, cos(g)], [sin(g) * 3, l * 0.6, cos(g) * 3], [sin(g) * 6.4, l, cos(g) * 6.4]], [1.1, 0.9, 0.2], { nu: 4, n: 2 }); } }, 0.6, { sombra: 6, minimo: 0.5 }),
  piedra: hacer((m) => { m.elip('#97836f', [0, 1, 0], [4.4, 3, 3.6], { cubo: 0.7, nu: 6, nv: 4 }); m.elip('#857261', [5, 0.6, 2], [2.2, 1.7, 2], { cubo: 0.7, nu: 5, nv: 4 }); }, 1, { sombra: 4, minimo: 0.55 }),
  papel: hacer((m) => { m.caja('#e9dfc8', [0, 0.7, 0], [9, 0.8, 6.4], { canto: 0.3, r: [0.06, 0.4, 0.1] }); }, 0.6, { sombra: 0 }),
  hueso: hacer((m) => { m.tubo('#efe6cf', [[-4.6, 1.1, 0], [4.6, 1.1, 0]], 1.1, { nu: 5, n: 1 }); lados((s) => lados((q) => m.elip('#efe6cf', [s * 5, 1.2, q * 1.3], [1.6, 1.4, 1.5], { nu: 6, nv: 4 }))); }, 1, { sombra: 0 }),
  lata: hacer((m) => { m.acabado(0, 0.9); m.cil('#d9534a', [0, 2, 0], 2, 2, 5.6, { r: [0, 0.5, PI / 2], nu: 8 }); }, 1, { sombra: 0 })
};

/* ---------- Iconos: cada uno llena una caja de unos 100 de lado, centrada ---------- */
const ICONOS = {
  nieve(m) { m.acabado(0, 0.2); m.tubo('#9a6439', [[0, -44, 0], [0, -12, 0], [-14, 6, 0], [-24, 34, 0]], [7.4, 7, 6.4, 6], { n: 14 }); m.tubo('#9a6439', [[0, -14, 0], [14, 6, 0], [24, 34, 0]], [6.6, 6.4, 6]); m.tubo('#e2473f', [[-24, 30, 5], [0, 4, 20], [24, 30, 5]], 3.6, { n: 14 }); m.en({ p: [0, 10, 24], e: 1.8 }, () => tuerca(m, '#d5dde0', '#4b4650')); },
  palomitas(m) { m.acabado(0, 0.3); m.torno((u) => (Math.floor(u * 15.99) % 2 ? '#fff3e0' : ROJO), [0, -14, 0], [[0, 26], [30, 26], [21, -30], [0, -30]], { nu: 32 }); for (const [x, y, z] of [[-18, 20, 6], [16, 20, 10], [0, 24, 16], [-8, 34, 0], [12, 36, -2], [0, 46, 4], [-20, 32, -8], [22, 30, -8]]) m.en({ p: [x, y, z], e: 1.5, r: [x, y, z] }, () => palomita(m)); },
  sarten(m) { m.en({ p: [-12, -6, 0], r: [1.05, -0.5, 0], e: 3 }, () => sarten(m, false)); },
  calcetines(m) { m.en({ p: [-6, -26, 0], e: 1.75 }, () => calcetin(m)); m.acabado(0.35, 0.4); for (const [x, y] of [[-40, -10], [40, 6]]) m.tubo('#a6d943', [[x, y - 22, 6], [x + 7, y - 8, 6], [x - 6, y + 8, 6], [x + 3, y + 24, 6]], [2.4, 3.6, 3.4, 0.6], { n: 14 }); },
  refresco(m) { m.en({ r: [-0.5, 0.9, 0], e: 2.3, p: [0, 0, 0] }, () => cohete(m)); },
  pizza(m) { m.en({ r: [0.95, 0.3, 0], e: 4.4 }, () => pizza(m)); },
  fuerza(m) { m.acabado(0, 0.6); m.cil('#3f4c58', [0, -8, 0], 27, 27, 64, { nu: 22 }); m.cil(ROJO, [0, -8, 0], 27.6, 27.6, 34, { nu: 22, bisel: 0.4 }); m.cil('#232a33', [0, 31, 0], 29, 29, 14, { nu: 22 }); m.placa('#ffd23f', [0, -8, 28], [[4, 16], [-9, -2], [-1, -2], [-4, -16], [9, 2], [1, 2]], 3); },
  cadencia(m) { m.en({ e: 2.6, p: [-5, -5, 0], r: [0, 0, 0.12] }, () => lata(m, '#7b4fd0', '#5fe0d0')); m.acabado(0.6, 0.3); m.placa('#ffd23f', [18, 6, 30], [[6, 26], [-14, -3], [-2, -3], [-7, -26], [14, 4], [2, 4]], 6); },
  vida(m) { m.acabado(0, 0.95); m.placa(ROJO, [0, 2, 0], corazon(38), 24, { bisel: 0.72 }); m.elip('#ff9a94', [-17, 17, 13], [7, 5, 2], { r: [0, 0, 0.6] }); m.acabado(0.2, 0.4); m.caja(BLANCO, [0, 0, 14], [8, 26, 4]); m.caja(BLANCO, [0, 0, 14], [26, 8, 4]); },
  velocidad(m) { m.en({ r: [0, -0.35, 0], p: [2, -8, 0] }, () => { m.acabado(0, 0.35); m.tubo('#ffb52e', [[-26, 26, 0], [-24, 4, 0], [0, -2, 0], [28, -8, 0]], [14, 16, 15, 11], { nu: 14, n: 18, plano: 0.8 }); m.caja(BLANCO, [2, -19, 0], [78, 10, 32], { canto: 4.6 }); m.elip(ROJO, [30, -8, 0], [12, 9, 15]); m.elip('#3b2f38', [-26, 38, 0], [10, 3, 9]); for (const x of [-8, 1, 10]) m.tubo(BLANCO, [[x, 13 - x * 0.5, -8], [x + 3, 15 - x * 0.5, 0], [x, 13 - x * 0.5, 9]], 2); lados((s) => m.placa(ROJO, [-12, 0, s * 13.6], [[-8, 7], [10, 0], [6, -5], [-10, -3]], 2)); }); for (const y of [12, 0, -12]) m.tubo('#ffffff', [[-46, y - 6, 0], [-36 - abs(y) * 0.4, y - 6, 0]], 2.2); },
  iman(m) { m.en({ e: 2.9, p: [0, -6, 0], r: [0, 0, 0.4] }, () => iman(m)); },
  area(m) { m.en({ r: [0.1, 0.7, 0.2], p: [0, 2, 0] }, () => { m.acabado(0, 0.5); m.torno('#ff8a2b', [0, 0, 0], [[6, 34], [9, 34], [12, 10], [20, -16], [34, -30], [32, -32], [6, -10]], { nu: 26, r: [-PI / 2, 0, 0] }); m.toro(BLANCO, [0, 0, 31], 33, 3, { nu: 28 }); m.cil('#4b4650', [0, 0, -34], 10, 10, 12, { r: [PI / 2, 0, 0] }); m.caja('#4b4650', [0, -20, -14], [8, 26, 10]); m.elip('#5b3b34', [0, 0, 14], [14, 14, 6]); }); },
  suerte(m) { m.en({ e: 4, r: [0.1, 0.45, 0] }, () => moneda(m, (s) => { for (let i = 0; i < 4; i++) { const g = i / 4 * TAU + 0.785; m.elip('#4fae4a', [sin(g) * 3, cos(g) * 3, s * 1.8], [3, 3, 0.8]); } })); },
  curitas(m) { m.en({ r: [-0.2, 0.2, 0.7] }, () => { m.acabado(0, 0.2); m.caja('#e6b184', [0, 0, 0], [92, 32, 9], { canto: 4.4 }); lados((s) => m.elip('#e6b184', [s * 42, 0, 0], [14, 16, 4.5])); m.caja('#f7e0bf', [0, 0, 4], [32, 29, 5]); for (const x of [-34, 34]) for (const [a, b] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) m.elip('#a97549', [x + a, b, 4.6], [1.8, 1.8, 1]); }); },
  t_vida(m) { m.acabado(0, 0.4); m.cil('#e9eef0', [0, -30, 0], 44, 34, 7, { nu: 26 }); for (let i = 0; i < 4; i++) m.cil(i % 2 ? '#d9963f' : '#efb95c', [(i % 2) * 3, -21 + i * 10, 0], 31, 32, 9, { nu: 24, bisel: 3 }); m.acabado(0, 0.9); m.elip('#8a4a1f', [0, 15, 0], [27, 4, 26]); for (const [g, l] of [[0.4, 26], [-0.8, 18], [1.6, 20]]) m.tubo('#8a4a1f', [[sin(g) * 24, 15, cos(g) * 24], [sin(g) * 34, 10, cos(g) * 34], [sin(g) * 35, 10 - l, cos(g) * 35]], [6, 5, 4]); m.caja('#ffe58a', [0, 22, 0], [17, 9, 15], { r: [0, 0.5, 0] }); },
  t_fuerza(m) { m.en({ r: [0, 0.5, 0.35] }, () => { m.acabado(0, 0.85); m.cil(METAL, [0, 0, 0], 5, 5, 84, { r: [0, 0, PI / 2] }); m.acabado(0, 0.45); lados((s) => { m.cil('#3a3540', [s * 27, 0, 0], 30, 30, 12, { r: [0, 0, PI / 2], nu: 24, bisel: 3 }); m.cil(ROJO, [s * 39, 0, 0], 21, 21, 10, { r: [0, 0, PI / 2], nu: 22, bisel: 3 }); }); }); },
  t_velocidad(m) { m.en({ r: [0, 0.35, 0] }, () => { m.acabado(0, 0.8); m.cil('#4fa3d9', [0, -4, 0], 36, 36, 16, { r: [PI / 2, 0, 0], nu: 28, bisel: 4 }); m.cil(BLANCO, [0, -4, 8], 29, 29, 3, { r: [PI / 2, 0, 0], nu: 26 }); m.cil(METAL, [0, 38, 0], 7, 7, 12); m.cil(METAL, [24, 28, 0], 4.4, 4.4, 10, { r: [0, 0, -0.75] }); for (let i = 0; i < 12; i++) m.elip(TINTA, [sin(i / 12 * TAU) * 24, -4 + cos(i / 12 * TAU) * 24, 10], [1.8, 1.8, 1], { nu: 6, nv: 4 }); m.tubo(ROJO, [[0, -4, 11], [13, 12, 11]], [3, 1.6]); m.elip(TINTA, [0, -4, 11.4], [4, 4, 2]); }); },
  t_iman(m) { m.acabado(0, 0.15); m.caja('#b5894e', [0, -6, 0], [66, 54, 30], { canto: 11 }); m.elip('#c99b5c', [0, 14, 9], [35, 19, 13], { cubo: 0.75 }); m.acabado(0, 0.95); m.elip(ORO, [0, 2, 21], [6.4, 6.4, 4]); m.acabado(0, 0.2); lados((s) => m.tubo('#8a6434', [[s * 20, 24, -8], [s * 17, 44, -10], [0, 48, -10]], 3.4, { n: 10 })); },
  t_codicia(m) { m.acabado(0, 0.7); m.elip('#ff8fb1', [0, -4, 0], [36, 28, 26]); m.cil('#ff7aa2', [30, -4, 14], 9, 10, 10, { r: [PI / 2, 0.9, 0] }); lados((s) => m.elip(TINTA, [34 + s * 1.6, -4 + s * 0, 19 + s * -2.4], [1.6, 2.4, 1.6])); m.elip(TINTA, [20, 8, 20], [3, 3.4, 2], { lustre: 1 }); m.cil('#ff7aa2', [14, 25, 10], 0.6, 7, 14, { r: [0.2, 0, -0.3] }); for (const x of [-18, 16]) m.cil('#ff7aa2', [x, -30, 10], 7, 6, 14); m.caja(TINTA, [-6, 23.6, 0], [18, 2, 4]); m.en({ p: [-6, 36, 0], e: 1.3, r: [0, 0.3, 0] }, () => moneda(m)); m.tubo('#ff7aa2', [[-35, 2, 0], [-44, 8, 0], [-40, 14, 2], [-46, 18, 0]], 2.6, { n: 12 }); },
  t_revivir(m) { m.acabado(0.35, 0.7); m.placa(ROJO, [0, -4, 0], corazon(27), 18, { bisel: 0.72 }); m.acabado(0.2, 0.3); lados((s) => { for (const [g, l] of [[0.75, 32], [0.3, 30], [-0.15, 24]]) m.tubo(BLANCO, [[s * 16, -2, -4], [s * (18 + cos(g) * l * 0.6), sin(g) * l * 0.7, -6], [s * (18 + cos(g) * l), sin(g) * l * 1.1, -8]], [5, 7, 2], { plano: 0.4, ref: [0, 1, 0] }); }); m.acabado(0.8, 0.6); m.toro(ORO, [0, 34, 0], 15, 2.8, { r: [PI / 2 - 0.4, 0, 0], nu: 24 }); },
  sopa(m) { m.en({ e: 2.9, r: [0.15, 0.2, 0] }, () => { lata(m, ROJO, BLANCO); m.placa(ROJO, [0, 0, 10.8], corazon(5.4), 1.6); }); },
  monedas(m) { m.en({ e: 3.6, p: [-6, -4, -8], r: [0, 0.5, 0] }, () => moneda(m)); m.en({ e: 2.9, p: [16, -14, 18], r: [0, 0.2, 0.2] }, () => moneda(m)); }
};
/** Geometría de un icono. */
export function iconoGeometria(id) {
  if (id === 'gato') { const g = gato(); g.scale(1.75, 1.75, 1.75); g.translate(0, -50, -6); return g; }
  if (id === 'zombi') { const g = persona(VECINOS[0], { zombi: true, detalle: 0.8 }); g.scale(1.45, 1.45, 1.45); g.translate(0, -94, 0); return g; }
  const m = modelo({ detalle: 1 }); ICONOS[id](m);
  return m.cerrar({ sombra: 0 });
}
export const NOMBRES_ICONOS = ['nieve', 'palomitas', 'sarten', 'calcetines', 'refresco', 'pizza', 'gato', 'zombi', ...Object.keys(ICONOS).slice(6)];
