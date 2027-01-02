// Figuras de «Bastión», modeladas por código con el taller común. Una casilla mide unas 69 unidades de ancho.
// z es el frente. Cada función devuelve una geometría.
import { modelo, HUESO as H, tono, TAU } from '../../js/arte/modelar.js';
const { sin, cos, PI, abs } = Math, lados = (f) => { f(-1); f(1); };
const ORO = '#e8b545', HIERRO = '#8f9aa8', ACERO = '#c4ced9', MADERA = '#8a5a34', MADERA2 = '#6a4226', PIEDRA = '#a9a79f', PIEDRA2 = '#85847f', AZUL = '#2f5fb3', CUERO = '#70462a', HUESOS = '#e9e1c8';

/* ---------- Gente ----------
   Cuerpo común con opciones; todos caminan con los mismos huesos. */
function gente({ piel = '#e9b58c', ropa = AZUL, pierna = '#4b3b34', bota = '#3a2b24', ancho = 1, alto = 1, cabeza = 1, metal = 0.15, encima, arma, izquierda, casco, cara, detalle = 0.6, ojos = '#1d1620', brillan = 0, flaco = 0 }) {
  const m = modelo({ detalle }), a = ancho, y = 13 * alto, t = 30 * alto, f = 1 - flaco * 0.45;
  lados((s) => {
    m.hueso(s < 0 ? H.piernaI : H.piernaD, [s * 4.4 * a, y, 0]).acabado(0, metal);
    m.tubo(pierna, [[s * 4.4 * a, y, 0], [s * 4.8 * a, 4, 0]], [4 * a * f, 3.4 * a * f], { nu: 7 }); m.elip(bota, [s * 4.8 * a, 2.4, 1.6], [3.8 * a * f, 2.8, 5.4 * a * f]);
  });
  m.hueso(H.cuerpo).acabado(0, metal);
  m.torno(ropa, [0, 0, 0], [[0, t + 1], [5 * a * f, t], [8.4 * a * f, t - 4], [8.6 * a * f, y + 7], [7.4 * a * f, y + 3], [9 * a * f, y - 3], [0, y - 3]], { suave: 9, fondo: 0.78 });
  m.acabado(0, 0.3); m.torno(CUERO, [0, y + 4.4, 0], [[0, 1.4], [8.5 * a * f, 1.4], [8.5 * a * f, -1.4], [0, -1.4]], { fondo: 0.8 }); m.caja(ORO, [0, y + 4.4, 6.9 * a * f], [3.4, 3, 1.4]);
  encima?.(m, t, a);
  lados((s) => {
    const x = s * 9.4 * a * f, h = t - 4; m.hueso(s < 0 ? H.brazoI : H.brazoD, [x, h, 0]).acabado(0, metal);
    m.tubo(ropa, [[x, h, 0], [x + s * 2.6, h - 6, 1.5]], [3.9 * a * f, 3.2 * a * f], { nu: 7 }); m.tubo(piel, [[x + s * 2.6, h - 6, 1.5], [x + s * 1.6, h - 10.5, 6]], [2.7 * a * f, 2.5 * a * f], { nu: 6 }); m.elip(piel, [x + s * 1.4, h - 11, 7], [2.9 * a * f, 2.9 * a * f, 2.9 * a * f], { nu: 8, nv: 6 });
    m.en({ p: [x + s * 1.4, h - 11, 7] }, () => (s > 0 ? arma : izquierda)?.(m, a));
  });
  m.hueso(H.cabeza, [0, t, 0]).acabado(0, 0.2);
  m.en({ p: [0, t + 7.5 * cabeza, 1], e: cabeza }, () => {
    if (piel) { m.elip(piel, [0, 0, 0], [8.2, 8.6, 7.8]); m.acabado(brillan, 0.6); lados((s) => m.elip(ojos, [s * 3.1, 0.6, 7], [1.25, 1.7, 1], { nu: 7, nv: 5 })); m.acabado(0, 0.2); }
    cara?.(m); casco?.(m);
  });
  return m;
}
const espada = (col = ACERO, l = 24) => (m, a) => { m.acabado(0, 0.9); m.placa(col, [0, 3 + l / 2, 0], [[0, l / 2 + 3], [2.2, l / 2 - 2], [2, -l / 2], [-2, -l / 2], [-2.2, l / 2 - 2]], 1.3); m.caja(ORO, [0, 2.6, 0], [9, 1.8, 2.2]); m.acabado(0, 0.2); m.cil(CUERO, [0, -1.4, 0], 1.1, 1.1, 6); m.elip(ORO, [0, -4.8, 0], [1.7, 1.7, 1.7], { nu: 7, nv: 5 }); };
const hacha = (col = HIERRO, l = 24) => (m) => { m.cil(MADERA2, [0, l / 2 - 5, 0], 1.2, 1.3, l, { nu: 7 }); m.acabado(0, 0.7); m.placa(col, [3.6, l - 9, 0], [[-4, 4], [4, 8], [6, 0], [4, -8], [-4, -4]], 1.8); m.acabado(0, 0.2); };
const garrote = (k = 1) => (m) => { m.tubo([MADERA2, MADERA], [[0, -5, 0], [0, 8 * k, 0], [0, 22 * k, 1]], [1.6 * k, 2.2 * k, 5.2 * k]); m.acabado(0, 0.8); for (let i = 0; i < 6; i++) { const b = i * 2.4; m.cil(HIERRO, [sin(b) * 4.6 * k, (13 + i * 1.5) * k, cos(b) * 4.6 * k], 0, 1.4 * k, 4 * k, { nu: 5, r: [cos(b) * 1.5, 0, -sin(b) * 1.5] }); } m.acabado(0, 0.2); };
const baston = (luz, palo = MADERA2, l = 30) => (m) => { m.tubo(palo, [[0, -9, 0], [0.6, l * 0.4, 0], [0, l - 6, 0]], [1.2, 1.3, 1.6], { nu: 6 }); lados((s) => m.tubo(palo, [[0, l - 7, 0], [s * 4, l - 3, 0], [s * 2.4, l + 2, 0]], [1.3, 1.1, 0.5], { nu: 5 })); m.acabado(0.9, 0); m.elip(luz, [0, l - 1, 0], [3, 3, 3], { nu: 9, nv: 7 }); m.acabado(0, 0.2); };
const arco = (col = MADERA) => (m) => { m.tubo(col, [[0, 15, -5], [0, 10, 0.5], [0, 0, 2.5], [0, -10, 0.5], [0, -15, -5]], [0.6, 1.3, 1.7, 1.3, 0.6], { nu: 6 }); m.tubo('#efe8d6', [[0, 14.6, -5], [0, -14.6, -5]], 0.35, { nu: 4 }); };
const escudo = (col, borde = ORO, k = 1) => (m) => { const b = [[0, 11 * k], [8 * k, 9 * k], [8 * k, -1 * k], [4.6 * k, -8 * k], [0, -12 * k], [-4.6 * k, -8 * k], [-8 * k, -1 * k], [-8 * k, 9 * k]]; m.acabado(0, 0.6); m.placa(borde, [-1, 1, 3], b, 2.2); m.placa(col, [-1, 1, 4], b.map(([x, y]) => [x * 0.84, y * 0.84]), 2.2); m.placa(borde, [-1, 2 * k, 5.2], [[0, 5 * k], [1.3 * k, 1.3 * k], [5 * k, 0], [1.3 * k, -1.3 * k], [0, -6 * k], [-1.3 * k, -1.3 * k], [-5 * k, 0], [-1.3 * k, 1.3 * k]], 1); m.acabado(0, 0.2); };
const hombreras = (col) => (m, t, a) => { m.acabado(0, 0.75); lados((s) => m.elip(col, [s * 9.6 * a, t - 2.4, 0], [5.4 * a, 4.4, 5.6 * a], { hasta: 0.62 })); m.elip(col, [0, t - 7, 2.6], [7.4 * a, 6.4, 5.4 * a]); };
const capa = (col, largo = 25) => (m, t, a) => { m.hueso(H.tela, [0, t - 1, -5]).acabado(0, 0.1); m.rejilla(8, 6, (u, v) => { const x = (u - 0.5) * (13 + v * 9) * a; return [x, t - 1 - v * largo, -6.5 - v * 5 + cos(u * PI * 4) * v * 1.2]; }, col, { abierta: true, frente: [0, 0, -1] }); m.rejilla(8, 6, (u, v) => { const x = (u - 0.5) * (13 + v * 9) * a; return [x, t - 1 - v * largo, -5.9 - v * 5 + cos(u * PI * 4) * v * 1.2]; }, tono(col, -0.35), { abierta: true, frente: [0, 0, 1] }); m.hueso(H.cuerpo); };
const yelmo = (col, { pluma, rendija = '#16131c', luz = 0, cuernos } = {}) => (m) => {
  m.acabado(0, 0.85); m.torno(col, [0, 0, 0], [[0, 10.6], [5, 10], [9, 5.6], [9.7, 0], [9.4, -7], [7.6, -9.4], [0, -9.4]], { suave: 9 }); m.acabado(luz, 0.1); m.caja(rendija, [0, 0.8, 8.9], [11, 2.4, 2.4]); m.acabado(0, 0.85); m.caja(tono(col, 0.25), [0, -2, 9.4], [1.8, 15, 1.6]);
  if (pluma) { m.acabado(0, 0.1); m.tubo(pluma, [[0, 9, 3], [0, 16, 0], [0, 15, -8], [0, 5, -13]], [1.6, 3.6, 4, 1], { plano: 2 }); }
  if (cuernos) lados((s) => m.tubo(cuernos, [[s * 8, 4, 0], [s * 14, 6, 1], [s * 16, 14, 2]], [2.8, 2.2, 0.4]));
};
const capucha = (col) => (m) => { m.acabado(0, 0.1); m.casco(col, [8.4, 9, 8.2], { extra: 2, borde: (p) => (cos(p) > 0.35 ? 0.95 : 2.35), nu: 20 }); m.cil(col, [0, 7, -5.6], 0.4, 5, 9, { r: [-0.9, 0, 0], nu: 8 }); };
const orejas = (col, l = 9) => lados2((m, s) => m.cil(col, [s * (8 + l * 0.35), 1.6, 0], 0.2, 3, l, { r: [0, 0, -s * 1.25], e: [1, 1, 0.5], nu: 7 }));
function lados2(f) { return (m) => lados((s) => f(m, s)); }
const colmillos = (m, k = 1) => lados((s) => m.cil('#fff3d6', [s * 3 * k, -3.6 * k, 7.2 * k], 0.1, 1.2 * k, 4 * k, { nu: 5, r: [0.2, 0, 0] }));
const corona = (m, r = 7, y = 8, col = ORO, gema = '#e2304a') => { m.acabado(0, 0.95); m.torno(col, [0, y, 0], [[r - 1.4, 2], [r, 2], [r, -2], [r - 1.4, -2]], {}); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; m.cil(col, [sin(a) * (r - 0.6), y + 4, cos(a) * (r - 0.6)], 0.2, 1.9, 5, { nu: 5 }); } m.acabado(0.5, 0.9); m.elip(gema, [0, y, r], [1.7, 1.7, 1], { nu: 7, nv: 5 }); m.acabado(0, 0.2); };

/* ---------- Enemigos ---------- */
const VERDE = '#7fae3c', VERDE2 = '#5d8a45';
function lobo() {
  const m = modelo({ detalle: 0.55 }), c = '#6f7480', o = '#4c505b';
  lados((s) => { for (const z of [10, -10]) { m.hueso(s * z > 0 ? H.piernaI : H.piernaD, [s * 5, 15, z]); m.tubo(o, [[s * 5, 16, z], [s * 5.4, 8, z - 2], [s * 5, 2, z + 1]], [4, 2.6, 2.2], { nu: 6 }); } });
  m.hueso(H.cuerpo); m.tubo([o, c], [[0, 18, -15], [0, 19, 0], [0, 22, 12]], [6.5, 7.5, 8.6], { nu: 9 }); for (let i = 0; i < 5; i++) m.cil(o, [0, 27 - i * 0.6, 10 - i * 5.5], 0, 3, 7, { r: [-0.7, 0, 0], nu: 5 });
  m.hueso(H.cola, [0, 20, -15]); m.tubo(o, [[0, 20, -14], [0, 22, -24], [0, 17, -32]], [3, 4.4, 0.8]);
  m.hueso(H.cabeza, [0, 24, 14]); m.elip(c, [0, 27, 19], [7.4, 7, 8]); m.tubo(c, [[0, 26, 22], [0, 24, 32]], [5, 2.8]); m.elip('#1a161e', [0, 25.4, 34.4], [1.8, 1.5, 1.5], { nu: 6, nv: 5 }); lados((s) => m.cil(o, [s * 4.6, 35, 16], 0, 2.8, 8, { nu: 5 }));
  m.acabado(1, 0); lados((s) => m.elip('#ffd23f', [s * 3.8, 29, 25.4], [1.5, 1.3, 1.3], { nu: 6, nv: 5 })); return m.cerrar({ sombra: 14 });
}
function alas(m, col, hueso, [x, y, z], l, k = 1) {
  lados((s) => { m.hueso(s < 0 ? H.alaI : H.alaD, [s * x, y, z]).acabado(0, 0.2); m.tubo(hueso, [[s * x, y, z], [s * (x + l * 0.45), y + 10 * k, z - 2], [s * (x + l), y + 2, z - 4]], [1.8 * k, 1.4 * k, 0.4 * k], { nu: 5 });
    for (const d of [1, -1]) m.rejilla(8, 3, (u, v) => { const q = x + u * l, top = y + sin(u * PI * 0.9) * 10 * k; return [s * q, top - v * (11 + 3 * abs(sin(u * PI * 3))) * k * (1 - u * 0.55), z - 2 - u * 3 + d * 0.3 - v * 4]; }, col, { abierta: true, frente: [0, 0, d] }); });
  m.hueso(H.cuerpo);
}
function murcielago() {
  const m = modelo({ detalle: 0.5 }); m.hueso(H.cuerpo); m.elip('#57406b', [0, 14, 0], [7, 8, 6.4]); m.elip('#6c5284', [0, 22, 2], [6.4, 6, 6]); lados((s) => m.cil('#57406b', [s * 4.4, 30, 1], 0, 2.8, 8, { nu: 5, r: [0, 0, -s * 0.25] })); m.acabado(1, 0); lados((s) => m.elip('#ff5a4a', [s * 2.6, 23, 7.4], [1.4, 1.5, 1], { nu: 6, nv: 5 })); m.acabado(0, 0.2); alas(m, '#8a5a92', '#3e2c4f', [4, 16, 0], 25); return m.cerrar({ sombra: 0 });
}
function gargola() {
  const m = gente({ piel: '#8d93a0', ropa: '#767c8a', pierna: '#767c8a', bota: '#5b606c', metal: 0.4, ojos: '#ffb02e', brillan: 1, ancho: 1.05, cara: (q) => { orejas('#767c8a', 10)(q); lados((s) => q.tubo('#4b4f5a', [[s * 4, 6, 2], [s * 6, 12, 2], [s * 4, 17, 0]], [2, 1.6, 0.3])); colmillos(q); } });
  alas(m, '#6b7080', '#565b67', [5, 27, -5], 30, 1.15); return m.cerrar({ sombra: 0 });
}
function espectro() {
  const m = modelo({ detalle: 0.6 }); m.hueso(H.flota).acabado(0.35, 0.1);
  m.torno(['#bff3ea', '#2f7f86'], [0, 0, 0], [[0, 44], [6, 43], [9, 36], [8.6, 28], [11, 18], [10, 9], [5, 3], [0, 4]], { suave: 12 }); m.casco('#4fb3b0', [8.6, 9, 8.6], { p: [0, 36, 1], extra: 2, borde: (p) => (cos(p) > 0.3 ? 0.95 : 2.2) }); m.acabado(0, 0); m.elip('#0c2230', [0, 35, 5.4], [6, 6.6, 4]); m.acabado(1, 0); lados((s) => m.elip('#d8fff2', [s * 2.6, 36, 9], [1.5, 2, 0.9], { nu: 7, nv: 5 }));
  lados((s) => { m.acabado(0.35, 0.1); m.tubo('#7fd6cf', [[s * 8, 28, 2], [s * 14, 24, 8], [s * 13, 20, 15]], [3.4, 2.8, 1], { nu: 6 }); }); m.acabado(0, 0.9); m.toro(HIERRO, [0, 22, 9], 6, 1, { nu: 12 }); return m.cerrar({ sombra: 0 });
}
const craneo = (m) => { m.elip(HUESOS, [0, 1, 0], [8, 8, 7.6]); m.caja(HUESOS, [0, -6, 2.6], [8, 5, 7]); m.acabado(0, 0); lados((s) => m.elip('#1a1420', [s * 3.2, 0.4, 6.4], [2.3, 2.6, 1.8], { nu: 8, nv: 5 })); m.caja('#1a1420', [0, -6, 6], [5.4, 1, 1]); };
function dragon() {
  const m = modelo({ detalle: 0.8 }), c = '#a8323c', o = '#6f1d2c', v = '#e9b26a';
  lados((s) => { for (const [z, a] of [[14, 1], [-20, -1]]) { m.hueso(s * a > 0 ? H.piernaI : H.piernaD, [s * 15, 28, z]); m.tubo(c, [[s * 14, 30, z], [s * 20, 18, z - 3], [s * 18, 4, z + 3]], [9, 6.4, 5]); m.elip(o, [s * 18, 3, z + 6], [6, 3.6, 8]); for (const q of [-3, 0, 3]) m.cil('#f3ead2', [s * 18 + q, 2, z + 14], 0, 1.3, 5, { r: [PI / 2, 0, 0], nu: 5 }); } });
  m.hueso(H.cuerpo).acabado(0, 0.5); m.tubo([o, c], [[0, 30, -30], [0, 34, -10], [0, 36, 12], [0, 44, 26]], [12, 18, 17, 10], { nu: 12 }); m.tubo(v, [[0, 22, -22], [0, 20, 0], [0, 26, 20], [0, 38, 32]], [8, 13, 12, 7], { nu: 10 }); for (let i = 0; i < 7; i++) m.cil(ORO, [0, 52 - abs(i - 2) * 1.6, 20 - i * 8], 0, 4, 11 - i * 0.6, { r: [-0.5, 0, 0], nu: 5 });
  m.hueso(H.cola, [0, 30, -30]); m.tubo([c, o], [[0, 30, -28], [0, 22, -50], [8, 14, -68], [22, 14, -78]], [11, 7.4, 4, 1.4], { nu: 8 }); m.placa(ORO, [25, 14, -80], [[0, 7], [6, 0], [0, -7], [-5, 0]], 3, { r: [PI / 2, 0, 0.6] });
  m.hueso(H.cabeza, [0, 44, 26]); m.tubo(c, [[0, 42, 24], [0, 58, 32], [0, 66, 40]], [10, 8, 9]); m.elip(c, [0, 67, 44], [11, 9.6, 12]); m.tubo(c, [[0, 65, 50], [0, 62, 66]], [8.4, 5.6], { plano: 0.8 }); m.tubo(o, [[0, 58, 48], [0, 55, 62]], [6, 4], { plano: 0.6 }); lados((s) => { m.tubo(HUESOS, [[s * 6, 74, 38], [s * 10, 84, 30], [s * 8, 92, 20]], [3.4, 2.6, 0.5]); m.elip(o, [s * 3, 66, 69], [1.6, 1.4, 1.4], { nu: 6, nv: 5 }); for (const z of [54, 59, 64]) m.cil('#fff', [s * 4.6, 58.6, z], 1.1, 0, 4, { nu: 5 }); });
  m.acabado(1, 0); lados((s) => m.elip('#ffd23f', [s * 8, 70, 50], [2, 2.6, 2.6], { nu: 8, nv: 6 })); alas(m, '#c9544a', o, [12, 48, 0], 62, 2.6); return m.cerrar({ sombra: 30 });
}
export const ENEMIGO = {
  trasgo: () => gente({ piel: VERDE, ropa: '#8a5a3a', pierna: VERDE2, bota: '#4b3526', alto: 0.72, ancho: 0.82, cabeza: 1.06, arma: espada('#a9a290', 13), cara: (m) => { orejas(VERDE, 12)(m); m.cil(VERDE2, [0, -1, 9], 0.4, 2, 6, { r: [PI / 2, 0, 0], nu: 6 }); m.tubo('#c0392b', [[-7, 5, 4], [0, 6, 8], [7, 5, 4]], 1.3, { nu: 5 }); }, ojos: '#ffe25a', brillan: 0.8 }).cerrar({ sombra: 10 }),
  lobo,
  orco: () => gente({ piel: VERDE2, ropa: '#7a3a34', pierna: '#4a3a30', alto: 1.02, ancho: 1.38, arma: hacha(HIERRO, 27), encima: (m, t, a) => { m.acabado(0, 0.6); m.elip(HIERRO, [9.6 * a, t - 2, 0], [7, 5.4, 7], { hasta: 0.6 }); for (const q of [-3, 2]) m.cil(HUESOS, [9.6 * a + 3, t + 3, q], 0, 1.5, 6, { nu: 5, r: [0, 0, -0.5] }); m.tubo(CUERO, [[-9, t - 2, 5], [0, t - 9, 9], [9, t - 16, 6]], 1.7); }, cara: (m) => { orejas(VERDE2, 7)(m); colmillos(m, 1.1); m.caja(tono(VERDE2, -0.25), [0, 3.4, 6.6], [11, 2, 3]); }, casco: (m) => m.tubo('#22191c', [[0, 8, 4], [0, 13, -2], [0, 6, -9]], [1.4, 3, 1.4], { plano: 2 }) }).cerrar({ sombra: 14 }),
  murcielago,
  chaman: () => gente({ piel: VERDE, ropa: '#7a4a9a', pierna: VERDE2, alto: 0.94, arma: baston('#9dff6a'), encima: capa('#4d2f63', 22), cara: (m) => { orejas(VERDE, 10)(m); m.acabado(0, 0.2); m.elip(HUESOS, [0, 5, 2.6], [7.4, 6, 6.4]); lados((s) => m.tubo(HUESOS, [[s * 6, 8, 0], [s * 11, 14, -2], [s * 9, 21, -2]], [2, 1.5, 0.4])); }, ojos: '#9dff6a', brillan: 1 }).cerrar({ sombra: 12 }),
  esqueleto: () => gente({ piel: HUESOS, ropa: '#cfc6ab', pierna: HUESOS, bota: '#b8ae92', flaco: 1, arma: espada('#9a8f80', 19), izquierda: escudo('#5b4338', '#7a6a55', 0.7), cara: craneo, casco: (m) => { m.acabado(0, 0.6); m.casco('#77706a', [8.2, 9, 7.8], { extra: 1.4, borde: () => 0.95 }); }, encima: (m, t) => { for (const y of [5, 9, 13]) m.toro('#8f866c', [0, t - y, 0], 5.2, 0.9, { r: [PI / 2, 0, 0], nu: 12, nv: 5 }); } }).cerrar({ sombra: 12 }),
  espectro,
  caballero: () => gente({ piel: '#4a4f5c', ropa: '#4a5162', pierna: '#3c4250', bota: '#2b2f3a', metal: 0.8, ancho: 1.22, alto: 1.06, arma: espada('#aab2c0', 25), izquierda: escudo('#6a2130', '#8f9aa8', 0.95), encima: (m, t, a) => { capa('#6a2130', 26)(m, t, a); hombreras('#5f6880')(m, t, a); }, casco: yelmo('#5f6880', { rendija: '#ff5a4a', luz: 1 }) }).cerrar({ sombra: 14 }),
  gargola,
  troll: () => gente({ piel: '#7f9fb0', ropa: '#6b8798', pierna: '#5b7382', bota: '#4b606d', alto: 1.5, ancho: 2.05, cabeza: 1.25, arma: garrote(1.35), encima: (m, t, a) => { m.elip('#9ab4c0', [0, t - 20, 6], [13, 14, 11]); m.elip('#dfe9ee', [0, t + 1, -6], [18, 7, 11]); }, cara: (m) => { m.elip('#7f9fb0', [0, -1, 8.6], [2.6, 3.6, 3]); colmillos(m, 1.2); orejas('#7f9fb0', 6)(m); m.elip('#dfe9ee', [0, 7, -3], [7, 4, 7]); } }).cerrar({ sombra: 18 }),
  ogro: () => gente({ piel: '#c98a5a', ropa: '#7a4a34', pierna: '#5b3a2b', alto: 1.6, ancho: 2.15, cabeza: 1.3, arma: garrote(1.6), encima: (m, t, a) => { m.elip('#d79a68', [0, t - 22, 7], [15, 15, 12]); m.acabado(0, 0.7); m.elip(HIERRO, [-9 * a, t, 0], [12, 8, 12], { hasta: 0.6 }); for (const q of [-5, 0, 5]) m.cil(HUESOS, [-9 * a - 4, t + 8, q], 0, 2, 9, { nu: 5 }); m.tubo(HIERRO, [[-14, t - 4, 11], [0, t - 14, 18], [16, t - 26, 12]], 2); }, cara: (m) => { colmillos(m, 1.4); m.elip('#b0744a', [0, -0.5, 8.4], [2.6, 2.4, 2.4]); m.caja('#3a241b', [0, 3.6, 7], [12, 1.8, 2.6]); }, casco: (m) => lados((s) => m.tubo(HUESOS, [[s * 6, 6, 0], [s * 11, 9, 1], [s * 11, 16, 2]], [2.6, 2, 0.4])) }).cerrar({ sombra: 20 }),
  negro: () => gente({ piel: '#22232e', ropa: '#2a2c3a', pierna: '#20222d', bota: '#15161e', metal: 0.95, alto: 1.45, ancho: 1.7, cabeza: 1.2, arma: (m) => m.en({ e: 1.5 }, espada('#7b6aa8', 28)), izquierda: escudo('#3d2a5e', '#9a86d0', 1.5), encima: (m, t, a) => { capa('#3d2a5e', 38)(m, t, a); hombreras('#3a3d50')(m, t, a); }, casco: yelmo('#3a3d50', { rendija: '#b48cff', luz: 1, cuernos: '#8f86a8' }) }).cerrar({ sombra: 18 }),
  rey: () => gente({ piel: '#8fbf3c', ropa: '#a8323c', pierna: VERDE2, alto: 1.5, ancho: 2.1, cabeza: 1.6, arma: (m) => m.en({ e: 1.7 }, hacha(ORO, 26)), encima: (m, t, a) => { capa('#a8323c', 38)(m, t, a); m.elip('#8fbf3c', [0, t - 20, 7], [15, 14, 11]); m.acabado(0, 0.05); m.toro('#f3ead8', [0, t - 1, 0], 15, 5, { r: [PI / 2, 0, 0], plano: 0.8 }); m.acabado(0, 0.9); m.toro(ORO, [0, t - 10, 9], 8, 1.3, {}); m.elip(ORO, [0, t - 18, 18], [4, 4, 1.6]); }, cara: (m) => { orejas('#8fbf3c', 14)(m); m.cil('#6f9a30', [0, -1, 10], 0.8, 2.8, 7, { r: [PI / 2, 0, 0], nu: 7 }); colmillos(m, 1); }, casco: (m) => corona(m), ojos: '#ffe25a', brillan: 1 }).cerrar({ sombra: 20 }),
  liche: () => gente({ piel: HUESOS, ropa: '#2e5a52', pierna: '#244640', alto: 1.65, ancho: 1.5, cabeza: 1.35, flaco: 0.3, arma: (m) => m.en({ e: 1.6 }, baston('#7dffb0', '#3a2f3a', 32)), encima: (m, t, a) => { capa('#1f3d3a', 44)(m, t, a); m.acabado(0, 0.2); m.torno('#2e5a52', [0, 0, 0], [[0, 22], [11, 21], [17, 2], [0, 2]], { suave: 6 }); m.acabado(0, 0.8); lados((s) => { m.elip('#8a7a4a', [s * 13, t - 1, 0], [8, 5, 8], { hasta: 0.6 }); m.cil(HUESOS, [s * 17, t + 7, 0], 0, 2.4, 13, { nu: 5, r: [0, 0, -s * 0.5] }); }); }, cara: (m) => { craneo(m); m.acabado(1, 0); lados((s) => m.elip('#7dffb0', [s * 3.2, 0.4, 7.4], [1.2, 1.4, 1], { nu: 6, nv: 5 })); m.acabado(0, 0.2); }, casco: (m) => { corona(m, 7.4, 8, '#8a7a4a', '#7dffb0'); } }).cerrar({ sombra: 20 }),
  dragon
};

/* ---------- Héroes ---------- */
export const HEROE = {
  leonor: () => gente({ detalle: 0.95, piel: '#e8b08a', ropa: AZUL, pierna: HIERRO, bota: '#6b7480', metal: 0.5, ancho: 1.08, alto: 1.1, arma: espada(ACERO, 26), izquierda: escudo(AZUL, ORO, 1.05), encima: (m, t, a) => { capa('#b3283c', 29)(m, t, a); hombreras(ACERO)(m, t, a); m.acabado(0, 0.9); m.toro(ORO, [0, t - 6.4, 7.6], 2.6, 0.9, {}); }, cara: (m) => { const p = '#8c3f22'; m.acabado(0, 0.3); m.casco(p, [8.2, 8.6, 7.8], { extra: 1.8, borde: (q) => (cos(q) > 0.3 ? 0.85 : 2.1) }); m.tubo(p, [[0, 4, -8], [0, -4, -12], [2, -16, -11]], [4.2, 4, 1.2]); }, casco: (m) => { m.acabado(0, 0.95); m.aro(ORO, [8.2, 8.6, 7.8], { extra: 2.2, borde: () => 1.12, r: 1, alto: 1.6 }); m.acabado(0.5, 0.9); m.elip('#7fd0ff', [0, 4.6, 9.6], [1.5, 1.9, 1], { nu: 7, nv: 5 }); } }).cerrar({ sombra: 12 }),
  vega: () => gente({ detalle: 0.95, piel: '#b97c55', ropa: '#3f7a4a', pierna: '#5b4636', bota: CUERO, ancho: 0.95, alto: 1.08, izquierda: arco('#a4713c'), encima: (m, t, a) => { capa('#2c5a3a', 25)(m, t, a); m.acabado(0, 0.2); m.tubo(CUERO, [[-8, t - 1, 4], [0, t - 9, 7.6], [8, t - 15, 5]], 1.3); m.en({ p: [5, t - 6, -9], r: [0, 0, -0.35] }, () => { m.cil(CUERO, [0, 0, 0], 3.6, 3, 17); for (const x of [-1.6, 0, 1.6]) { m.cil('#d8c9a0', [x, 11, x * 0.5], 0.5, 0.5, 8, { nu: 5 }); m.elip('#e2503a', [x, 14, x * 0.5], [1.1, 2.4, 1.1], { nu: 5, nv: 4 }); } }); }, casco: capucha('#3f7a4a'), cara: (m) => m.tubo('#2b1c18', [[5, 4, 6], [8, -3, 6], [7.6, -12, 5]], [2, 2.2, 0.8]) }).cerrar({ sombra: 12 }),
  aldric: () => gente({ detalle: 0.95, piel: '#f0c6a4', ropa: '#6a3fa0', pierna: '#4a2c74', bota: '#3a2450', ancho: 1, alto: 1.1, arma: baston('#ffb04a', '#5b3a22', 34), encima: (m, t, a) => { capa('#3e2470', 29)(m, t, a); m.acabado(0, 0.2); m.torno('#6a3fa0', [0, 0, 0], [[0, 17], [8, 16.6], [12.4, 2], [0, 2]], { suave: 5 }); m.acabado(0, 0.8); m.torno(ORO, [0, 2.6, 0], [[11, 1], [12.9, 1], [12.9, -1], [11, -1]], {}); }, cara: (m) => { m.acabado(0, 0.1); m.tubo('#eceaf0', [[0, -4, 6.4], [0, -12, 8], [1, -21, 6]], [6, 5.4, 0.8], { plano: 0.6 }); lados((s) => m.tubo('#eceaf0', [[0, -2, 8.6], [s * 4, -3, 8.6], [s * 7, -6.4, 7]], [1.6, 1.5, 0.4], { nu: 5 })); }, casco: (m) => { m.acabado(0, 0.15); m.torno('#5a3390', [0, 5, 0], [[0, 1.4], [14, 0.4], [14.4, -0.8], [0, -1]], { nu: 18 }); m.tubo('#5a3390', [[0, 5, 0], [0, 14, -1], [3, 23, -4], [8, 27, -5]], [8.6, 6, 3, 0.6], { nu: 11 }); m.acabado(0, 0.9); m.torno(ORO, [0, 7, 0], [[8, 1.2], [9, 1.2], [9, -1.2], [8, -1.2]], {}); } }).cerrar({ sombra: 12 })
};

/* ---------- Torres ----------
   Base fija y cabeza que gira hacia el blanco. etapa: 1 (niveles 1 y 2), 2 (3 y 4), 3 (5), 4 (6 y 7), 5 (8). */
export const etapa = (n) => (n <= 2 ? 1 : n <= 4 ? 2 : n === 5 ? 3 : n <= 7 ? 4 : 5);
const RAMA = { fuego: '#ff6a2a', hielo: '#8fe0ff', veneno: '#9be34a', brea: '#ff6a2a', metralla: '#e8b545', sismica: '#c79a63', rayo: '#7fc4ff', arcano: '#d07cff', maldicion: '#ff5aa8', lanza: '#dfe7ef', gigantes: '#e0483a', rafaga: '#ffcf4a', guerra: '#e0483a', vigia: '#7fd8ff', tesoro: '#ffd25a' };
const hexa = (m, col, y, r1, r2, h, op = {}) => m.torno(col, [0, y, 0], [[0, h], [r1 - 1, h], [r1, h - 1], [r2, 0], [0, 0]], { nu: 12, r: [0, PI / 6, 0], ...op });
function almenas(m, col, y, r, n = 8, k = 1) { for (let i = 0; i < n; i++) { const a = i / n * TAU; m.caja(col, [sin(a) * r, y, cos(a) * r], [6 * k, 7 * k, 4 * k], { r: [0, a, 0], canto: 1 }); } }
function piedras(m, y0, y1, r, n = 9, col = PIEDRA2) { for (let i = 0; i < n; i++) { const a = i * 2.4, y = y0 + (y1 - y0) * ((i * 0.37) % 1); m.caja(i % 2 ? col : tono(col, 0.25), [sin(a) * r, y, cos(a) * r], [7, 4, 2.4], { r: [0, a, 0], canto: 1 }); } }
function pendon(m, x, y, z, col, l = 15) { m.hueso(H.cuerpo).acabado(0, 0.3); m.cil(MADERA2, [x, y, z], 0.8, 0.8, 22, { nu: 6 }); m.elip(ORO, [x, y + 12, z], [1.7, 1.7, 1.7], { nu: 6, nv: 5 }); m.hueso(H.tela, [x, y + 10, z]).acabado(0, 0.1); for (const d of [1, -1]) m.rejilla(6, 2, (u, v) => [x + u * l, y + 10 - v * 9 + (v - 0.5) * (u > 0.5 ? (u - 0.5) * -8 : 0), z + sin(u * 6) * 1.4 + d * 0.3], col, { abierta: true, frente: [0, 0, d] }); m.hueso(H.cuerpo); }
function llama(m, x, y, z, k = 1, c = ['#fff0a0', '#ff7a2a']) { m.hueso(H.llama, [x, y, z]).acabado(1, 0); m.torno(c, [x, y, z], [[0, 11 * k], [2.4 * k, 6 * k], [3.6 * k, 2 * k], [0, -1]], { suave: 6, nu: 7 }); m.hueso(H.cuerpo).acabado(0, 0.2); }
const cristal = (m, col, p, k = 1, r) => { m.acabado(0.55, 0.9); m.torno([tono(col, 0.5), col], p, [[0, 9 * k], [3.4 * k, 4 * k], [3.4 * k, -4 * k], [0, -8 * k]], { nu: 6, r }); m.acabado(0, 0.2); };
/** Adorno de la rama, repetido alrededor de la torre. */
function sello(m, rama, y, r, e) {
  const c = RAMA[rama], n = e === 5 ? 6 : 3;
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n * TAU, x = sin(a) * r, z = cos(a) * r;
    if (rama === 'fuego' || rama === 'brea') { m.acabado(0, 0.6); m.cil('#3a3038', [x, y, z], 3.6, 2, 4, { nu: 7 }); llama(m, x, y + 2, z, 0.85); }
    else if (rama === 'hielo' || rama === 'arcano' || rama === 'rayo' || rama === 'vigia') cristal(m, c, [x, y + 4, z], 0.8);
    else if (rama === 'veneno' || rama === 'maldicion') { m.acabado(0, 0.8); m.cil('#4a4f3a', [x, y, z], 3.8, 3, 5, { nu: 8 }); m.acabado(0.8, 0.2); m.elip(c, [x, y + 2.6, z], [3.2, 2, 3.2], { nu: 8, nv: 5 }); m.acabado(0, 0.2); }
    else if (rama === 'metralla' || rama === 'sismica') { m.acabado(0, 0.3); m.elip(c, [x, y + 2, z], [4, 4, 4], { nu: 7, nv: 5 }); }
    else if (rama === 'tesoro') { m.acabado(0.1, 0.95); for (let k = 0; k < 3; k++) m.cil(c, [x, y + k * 1.8, z], 3.6, 3.6, 1.7, { nu: 9 }); }
    else { m.acabado(0, 0.85); m.cil(c, [x, y + 5, z], 0, 2.2, 13, { nu: 6 }); }
  }
  m.acabado(0, 0.2);
}
function base(tipo, e, rama) {
  const m = modelo({ detalle: 0.75 }), col = rama ? RAMA[rama] : null, piedra = e >= 3 ? '#b9b7b2' : PIEDRA; m.hueso(H.cuerpo).acabado(0, 0.15);
  hexa(m, PIEDRA2, 0, 27, 30, 5); let alto = 0;
  if (tipo === 'arqueros') {
    alto = 36 + e * 4;
    if (e === 1) { for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU; m.tubo(MADERA, [[sin(a) * 19, 4, cos(a) * 19], [sin(a) * 15, alto, cos(a) * 15]], 2.6, { nu: 6 }); m.tubo(MADERA2, [[sin(a) * 18, 12, cos(a) * 18], [sin(a + TAU / 6) * 16, alto - 8, cos(a + TAU / 6) * 16]], 1.5, { nu: 5 }); } hexa(m, MADERA2, 4, 13, 15, alto - 6); }
    else { hexa(m, piedra, 4, 15 + e * 0.5, 19, alto - 5); piedras(m, 8, alto - 6, 17, 10); if (e >= 3) { m.acabado(0, 0.3); m.placa(AZUL, [0, alto * 0.5, 19], [[0, 11], [5.5, 11], [5.5, -7], [0, -11], [-5.5, -7], [-5.5, 11]], 1.4); } }
    hexa(m, e === 1 ? MADERA : piedra, alto - 2, 21, 17, 5); if (e === 1) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; m.cil(MADERA2, [sin(a) * 20, alto + 6, cos(a) * 20], 0, 1.9, 9, { nu: 5 }); } } else almenas(m, piedra, alto + 6, 20, 8);
    if (rama) { sello(m, rama, alto + 9, 20, e); pendon(m, -16, alto + 14, -12, col); } else if (e > 1) pendon(m, -16, alto + 12, -12, AZUL);
  } else if (tipo === 'catapulta') {
    alto = 8 + e * 2; hexa(m, e > 1 ? piedra : MADERA2, 4, 25, 27, alto - 3); if (e > 1) piedras(m, 7, alto, 26, 12); if (e >= 3) almenas(m, piedra, alto + 4, 25, 10, 0.8);
    m.acabado(0, 0.15); for (const [x, y, z] of [[-17, 4, 14], [-11, 4, 19], [-14, 10, 17]]) m.elip(PIEDRA2, [x, alto + y - 2, z], [4.4, 4.2, 4.4], { nu: 7, nv: 5 }); if (rama) { sello(m, rama, alto + 3, 24, e); pendon(m, 18, alto + 12, -14, col); }
  } else if (tipo === 'magos') {
    alto = 38 + e * 5; hexa(m, e > 1 ? '#8d8aa8' : '#9a97a8', 4, 11, 19, alto - 4); piedras(m, 8, alto - 12, 15.4, 8, '#6f6c8a'); hexa(m, '#5f5a80', alto - 4, 17, 11, 6); m.acabado(0.9, 0); for (const a of [0, 2.1, 4.2]) m.caja('#ffe7a0', [sin(a) * 14.6, alto * 0.52, cos(a) * 14.6], [4, 8, 2], { r: [0, a, 0] }); m.acabado(0, 0.3);
    const n = e >= 3 ? 6 : 3; for (let i = 0; i < n; i++) { const a = i / n * TAU; m.tubo(e >= 3 ? ORO : '#5f5a80', [[sin(a) * 15, alto, cos(a) * 15], [sin(a) * 18, alto + 11, cos(a) * 18], [sin(a) * 9, alto + 22 + e, cos(a) * 9]], [2.6, 2, 0.5], { nu: 6 }); } if (rama) sello(m, rama, alto - 1, 17, e);
  } else if (tipo === 'ballesta') {
    alto = 24 + e * 4; hexa(m, e > 1 ? piedra : MADERA, 4, 19, 24, alto - 4); if (e > 1) piedras(m, 8, alto - 4, 21.6, 12); else for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU; m.tubo(MADERA2, [[sin(a) * 24, 4, cos(a) * 24], [sin(a) * 19, alto, cos(a) * 19]], 2.4, { nu: 5 }); } hexa(m, e > 1 ? PIEDRA2 : MADERA2, alto - 2, 23, 20, 5); if (e >= 3) almenas(m, piedra, alto + 5, 22, 6, 0.9); if (rama) { sello(m, rama, alto + 2, 21, e); pendon(m, -17, alto + 14, -13, col); } else if (e > 1) pendon(m, -17, alto + 12, -13, AZUL);
  } else {
    alto = 20 + e * 3; hexa(m, '#cfc8b8', 4, 21, 24, 6); for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU; m.cil('#e6e0d2', [sin(a) * 17, 10 + alto / 2, cos(a) * 17], 2.6, 3, alto, { nu: 8 }); } hexa(m, '#cfc8b8', 9 + alto, 21, 20, 4); const te = rama ? tono(col, -0.25) : AZUL; m.acabado(0, 0.25); m.torno([tono(te, 0.15), te], [0, 13 + alto, 0], [[0, 22 + e * 3], [5, 16 + e * 2], [22, 0], [0, 0]], { nu: 12, r: [0, PI / 6, 0] });
    m.acabado(0, 0.95); m.elip(ORO, [0, 37 + alto + e * 3, 0], [3, 3, 3]); m.caja(ORO, [0, 44 + alto + e * 3, 0], [2, 12, 2]); m.caja(ORO, [0, 45 + alto + e * 3, 0], [8, 2, 2]); m.acabado(0, 0.3); hexa(m, '#b5ad9a', 10, 7, 9, 7); m.acabado(1, 0); m.elip(col || '#fff0b0', [0, 23, 0], [5, 6, 5]); m.acabado(0, 0.2); if (rama) { sello(m, rama, 12, 25, e); pendon(m, 0, 62 + alto, 0, col, 18); }
  }
  return m.cerrar({ sombra: 16, minimo: 0.75 });
}
/** Altura a la que va la cabeza de cada torre. */
export const altoCabeza = (tipo, e) => ({ arqueros: 39 + e * 4, catapulta: 9 + e * 2, magos: 52 + e * 5, ballesta: 27 + e * 4, santuario: 0 })[tipo];
function cabeza(tipo, e, rama) {
  const m = modelo({ detalle: 0.7 }), c = rama ? RAMA[rama] : null;
  if (tipo === 'arqueros') return gente({ detalle: 0.6, piel: '#e3ad84', ropa: c ? tono(c, -0.3) : e >= 3 ? AZUL : '#5f7a3c', alto: 0.95, ancho: 1, izquierda: arco(e >= 3 ? ORO : MADERA), casco: e >= 2 ? (q) => { q.acabado(0, 0.8); q.casco(ACERO, [8.2, 8.6, 7.8], { extra: 1.6, borde: (p) => (cos(p) > 0.4 ? 1 : 1.7) }); if (c) q.tubo(c, [[0, 8, 0], [0, 15, -3], [0, 12, -9]], [1, 2.6, 0.6], { plano: 2 }); } : capucha('#5f7a3c'), encima: e >= 4 ? capa(c, 22) : undefined }).cerrar({ sombra: 0 });
  if (tipo === 'catapulta') {
    const w = e >= 3 ? '#6b4a30' : MADERA; m.hueso(H.cuerpo).acabado(0, 0.2); lados((s) => { m.caja(w, [s * 11, 4, 0], [4.4, 5, 42]); m.tubo(w, [[s * 11, 5, -10], [s * 11, 24, 0], [s * 11, 5, 12]], 2.4, { nu: 6, n: 2 }); for (const z of [-14, 14]) { m.cil(MADERA2, [s * 15, 5, z], 6.4, 6.4, 3.4, { r: [0, 0, PI / 2], nu: 12 }); m.acabado(0, 0.8); m.cil(HIERRO, [s * 17, 5, z], 2, 2, 2, { r: [0, 0, PI / 2], nu: 7 }); m.acabado(0, 0.2); } });
    m.cil(MADERA2, [0, 23, 0], 2.4, 2.4, 26, { r: [0, 0, PI / 2] }); if (e >= 2) { m.acabado(0, 0.8); lados((s) => m.cil(e >= 3 ? ORO : HIERRO, [s * 11, 24, 0], 4, 4, 5, { r: [0, 0, PI / 2] })); m.acabado(0, 0.2); } return m.cerrar({ sombra: 0 });
  }
  if (tipo === 'magos') { m.hueso(H.flota); const q = c || (e >= 3 ? '#b58cff' : '#7fa8ff'); cristal(m, q, [0, 8, 0], 1.25 + e * 0.1); if (e >= 2) { m.acabado(0, 0.9); m.toro(ORO, [0, 8, 0], 11 + e * 0.6, 1, { r: [1.2, 0, 0.3], nu: 20, nv: 5 }); } if (e >= 4) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; cristal(m, q, [sin(a) * 16, 6, cos(a) * 16], 0.45); } return m.cerrar({ sombra: 0 }); }
  if (tipo === 'ballesta') {
    const n = rama === 'rafaga' ? 3 : 1, w = e >= 3 ? '#5b3a28' : MADERA; m.hueso(H.cuerpo).acabado(0, 0.2); m.cil(HIERRO, [0, 4, 0], 5, 7, 8, { nu: 9 }); m.caja(w, [0, 12, 2], [7 + n, 6, 44]);
    m.acabado(0, 0.5); const ac = e >= 4 ? c : e >= 2 ? HIERRO : MADERA2, k = e >= 3 ? 27 : 23; m.tubo(ac, [[-k, 13, 2], [-k * 0.6, 13, 13], [0, 13, 20], [k * 0.6, 13, 13], [k, 13, 2]], [1.2, 2.4, 3.2, 2.4, 1.2]); m.tubo('#efe8d6', [[-k, 13, 2], [0, 14, -12], [k, 13, 2]], 0.6, { nu: 4, n: 2 });
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 4; m.acabado(0, 0.3); m.cil('#d8c9a0', [x, 16.4, 6], 1, 1, 36, { r: [PI / 2, 0, 0], nu: 6 }); m.acabado(0, 0.9); m.cil(c || ACERO, [x, 16.4, 27], 0, 2.6, 8, { r: [PI / 2, 0, 0], nu: 6 }); } return m.cerrar({ sombra: 0 });
  }
  return null;
}
/** Brazo de la catapulta: aparte, para poder girarlo al disparar. Su eje está en el origen. */
export function brazo(e, rama) { const m = modelo({ detalle: 0.7 }); m.hueso(H.cuerpo).acabado(0, 0.2); m.tubo(MADERA2, [[0, -9, 0], [0, 0, 0], [0, 24, 0]], [2.6, 3, 2.2], { nu: 7 }); m.caja(HIERRO, [0, -11, 0], [11, 9, 9]); m.torno(MADERA, [0, 25, 1], [[0, 3], [6, 4], [7, 1], [3, -3], [0, -3]], { r: [PI / 2, 0, 0], nu: 10 }); m.acabado(rama === 'brea' ? 0.8 : 0, 0.2); m.elip(rama === 'brea' ? '#ff7a2a' : PIEDRA2, [0, 25, 5], [5, 5, 5], { nu: 8, nv: 6 }); return m.cerrar({ sombra: 0 }); }
export const TORRE = { base, cabeza };

/* ---------- Proyectiles ---------- */
export const BALA = {
  flecha: (c = '#e9e1c8', luz = 0) => { const m = modelo({ detalle: 0.5 }); m.acabado(luz, 0.2); m.cil('#c9a772', [0, 0, 0], 0.9, 0.9, 20, { r: [PI / 2, 0, 0], nu: 5 }); m.cil(c, [0, 0, 11], 0, 2.4, 7, { r: [PI / 2, 0, 0], nu: 5 }); for (const r of [0, PI / 2]) m.caja('#e8e4dc', [0, 0, -9], [5, 0.6, 5], { r: [0, 0, r], canto: 0.2 }); return m.cerrar({ sombra: 0 }); },
  virote: () => { const m = modelo({ detalle: 0.5 }); m.acabado(0, 0.4); m.cil('#8a5a34', [0, 0, 0], 1.5, 1.5, 32, { r: [PI / 2, 0, 0], nu: 6 }); m.acabado(0, 0.95); m.cil(ACERO, [0, 0, 19], 0, 3.8, 11, { r: [PI / 2, 0, 0], nu: 6 }); return m.cerrar({ sombra: 0 }); },
  roca: () => { const m = modelo({ detalle: 0.6 }); m.acabado(0, 0.1); m.elip(PIEDRA2, [0, 0, 0], [8, 7, 7.4], { cubo: 0.7 }); return m.cerrar({ sombra: 0 }); },
  trozo: () => { const m = modelo({ detalle: 0.5 }); m.elip(PIEDRA2, [0, 0, 0], [3.6, 3.2, 3.4], { cubo: 0.7 }); return m.cerrar({ sombra: 0 }); }
};

/* ---------- Paisaje ---------- */
export const PAISAJE = {
  roble: () => { const m = modelo({ detalle: 0.5 }); m.tubo(MADERA2, [[0, -2, 0], [1, 12, 0], [0, 22, 0]], [4.4, 3, 2.4], { nu: 6 }); for (const [x, y, z, r, c] of [[0, 30, 0, 14, '#5f9a3a'], [9, 25, 5, 9.6, '#548c34'], [-9, 26, 3, 10, '#6aa843'], [1, 26, -8, 10, '#4b7f30'], [-1, 39, 1, 9, '#79b64c']]) m.elip(c, [x, y, z], [r, r * 0.86, r], { nu: 9, nv: 7 }); return m.cerrar({ sombra: 24, minimo: 0.6 }); },
  arbusto: () => { const m = modelo({ detalle: 0.5 }); for (const [x, z, r, c] of [[0, 0, 7, '#5f9a3a'], [7, 2, 5, '#6aa843'], [-5, 4, 5.4, '#548c34']]) m.elip(c, [x, r * 0.6, z], [r, r * 0.85, r], { nu: 8, nv: 6 }); return m.cerrar({ sombra: 8 }); },
  muerto: () => { const m = modelo({ detalle: 0.55 }), c = '#5a4c50'; m.tubo(c, [[0, -2, 0], [2, 16, 0], [-1, 32, 2], [2, 44, 0]], [5, 3.6, 2.4, 0.6], { nu: 6 }); m.tubo(c, [[1, 20, 0], [12, 30, 3], [15, 40, 1]], [2.4, 1.6, 0.4], { nu: 5 }); m.tubo(c, [[0, 26, 1], [-10, 33, -2], [-13, 43, 2]], [2, 1.4, 0.4], { nu: 5 }); m.tubo(c, [[0, 14, 0], [-8, 20, 5]], [1.8, 0.5], { nu: 5 }); m.elip('#6f8a4a', [1, 15, 3], [4, 2.4, 3]); return m.cerrar({ sombra: 20 }); },
  hongo: () => { const m = modelo({ detalle: 0.5 }); for (const [x, z, k] of [[0, 0, 1], [8, 4, 0.6], [-6, 6, 0.7]]) { m.cil('#d9d2c0', [x, 5 * k, z], 1.8 * k, 2.4 * k, 11 * k, { nu: 7 }); m.acabado(0.35, 0.3); m.torno('#9a5ac0', [x, 9 * k, z], [[0, 6 * k], [5 * k, 4 * k], [7.4 * k, 0], [0, 0.6 * k]], { suave: 5, nu: 9 }); m.acabado(0, 0.2); } return m.cerrar({ sombra: 6 }); },
  lapida: () => { const m = modelo({ detalle: 0.5 }); m.caja('#8b9094', [0, 9, 0], [13, 20, 4.4], { canto: 2, r: [0.06, 0, 0.1] }); m.caja('#6d7377', [0, 12, 2.4], [7, 1.6, 1], { r: [0, 0, 0.1] }); m.caja('#6d7377', [0, 11, 2.4], [1.6, 9, 1], { r: [0, 0, 0.1] }); m.elip('#5a6a44', [-5, 1, 2], [5, 3, 4]); return m.cerrar({ sombra: 10 }); },
  pino: () => { const m = modelo({ detalle: 0.5 }); m.cil('#5b4030', [0, 5, 0], 2.6, 3.4, 12, { nu: 6 }); for (const [y, r, h] of [[10, 14, 18], [20, 11, 16], [30, 7.6, 15]]) { m.cil('#3d6b5c', [0, y + h / 2, 0], 0.4, r, h, { nu: 9, bisel: 1 }); m.acabado(0, 0.3); m.cil('#f2f7fb', [0, y + h * 0.64, 0], 0.3, r * 0.6, h * 0.75, { nu: 9, bisel: 1 }); m.acabado(0, 0.2); } return m.cerrar({ sombra: 20 }); },
  roca: () => { const m = modelo({ detalle: 0.5 }); for (const [x, z, r, c] of [[0, 0, 13, PIEDRA], [11, 5, 8, PIEDRA2], [-9, 7, 7, '#979690']]) m.elip(c, [x, r * 0.5, z], [r, r * 0.95, r * 0.9], { cubo: 0.62, nu: 8, nv: 6, r: [0.2, r, 0.1] }); return m.cerrar({ sombra: 14 }); },
  nevada: () => { const m = modelo({ detalle: 0.5 }); for (const [x, z, r, c] of [[0, 0, 13, '#8893a3'], [11, 5, 8, '#76808f'], [-9, 7, 7, '#8893a3']]) { m.elip(c, [x, r * 0.5, z], [r, r * 0.95, r * 0.9], { cubo: 0.62, nu: 8, nv: 6, r: [0.2, r, 0.1] }); m.elip('#f4f9fd', [x, r * 1.02, z], [r * 0.82, r * 0.5, r * 0.76], { nu: 8, nv: 5 }); } return m.cerrar({ sombra: 14 }); },
  monte: () => { const m = modelo({ detalle: 0.6 }); m.torno(['#a5a49c', '#6f7568'], [0, -6, 0], [[0, 74], [7, 66], [18, 42], [27, 20], [38, 0], [0, 0]], { nu: 7, e: [1, 1, 0.9] }); m.torno('#93928a', [20, -6, 10], [[0, 42], [6, 34], [14, 16], [20, 0], [0, 0]], { nu: 6 }); return m.cerrar({ sombra: 30 }); },
  montenevado: () => { const m = modelo({ detalle: 0.6 }); m.torno('#77829a', [0, -6, 0], [[0, 80], [7, 70], [18, 44], [27, 20], [38, 0], [0, 0]], { nu: 7 }); m.torno('#f4f9fd', [0, -3, 0], [[0, 80], [7.4, 70], [17, 46], [14, 42], [0, 42]], { nu: 7 }); m.torno('#8893a8', [20, -6, 10], [[0, 42], [6, 34], [14, 16], [20, 0], [0, 0]], { nu: 6 }); m.torno('#f4f9fd', [20, -4, 10], [[0, 42], [6.4, 34], [10, 25], [0, 24]], { nu: 6 }); return m.cerrar({ sombra: 30 }); },
  mata: () => { const m = modelo({ detalle: 0.5 }); for (let i = 0; i < 5; i++) { const a = i * 1.3; m.tubo('#7fb04a', [[sin(a) * 1.5, -1, cos(a) * 1.5], [sin(a) * 4, 7 + i % 2 * 3, cos(a) * 4]], [1, 0.2], { nu: 4 }); } return m.cerrar({ sombra: 0 }); },
  flor: () => { const m = modelo({ detalle: 0.5 }); for (const [x, z, c] of [[0, 0, '#ffe08a'], [6, 3, '#f7f3ff'], [-3, 6, '#ff9ab0']]) { m.cil('#6aa843', [x, 2.4, z], 0.4, 0.5, 6, { nu: 4 }); m.elip(c, [x, 5.6, z], [2, 1.2, 2], { nu: 7, nv: 4 }); } return m.cerrar({ sombra: 0 }); },
  nenufar: () => { const m = modelo({ detalle: 0.5 }); for (const [x, z, r] of [[0, 0, 7], [11, 6, 5], [-7, 9, 4]]) m.cil('#4f8a5a', [x, 0.6, z], r, r, 1.2, { nu: 10, bisel: 0.3 }); m.elip('#f5b6d8', [2, 2, 0], [2.6, 2, 2.6], { nu: 7, nv: 5 }); return m.cerrar({ sombra: 0 }); },
  losa: () => { const m = modelo({ detalle: 0.5 }); for (const [x, z, w, d, r] of [[-8, -5, 13, 9, 0.3], [7, 6, 11, 9, -0.4], [9, -9, 8, 7, 0.8], [-9, 10, 8, 7, 1.2]]) m.caja('#ffffff', [x, 0, z], [w, 2.4, d], { r: [0, r, 0], canto: 1 }); return m.cerrar({ sombra: 0 }); },
  castillo: () => {
    const m = modelo({ detalle: 0.9 }), p = '#c2bfb6'; m.hueso(H.cuerpo).acabado(0, 0.15); hexa(m, PIEDRA2, -2, 36, 39, 7);
    m.caja(p, [0, 24, -2], [46, 42, 34], { canto: 2 }); for (let i = -2; i <= 2; i++) for (const z of [15, -19]) m.caja(p, [i * 10, 48, z], [6, 8, 4], { canto: 1 }); piedras(m, 8, 40, 0, 0);
    lados((s) => { for (const z of [15, -18]) { m.cil(p, [s * 25, 31, z], 9.4, 10.6, 62, { nu: 12 }); m.cil(PIEDRA2, [s * 25, 60, z], 11.4, 10, 5, { nu: 12 }); m.acabado(0, 0.3); m.cil(AZUL, [s * 25, 75, z], 0.4, 13, 26, { nu: 12 }); m.acabado(0, 0.95); m.elip(ORO, [s * 25, 89, z], [1.8, 2.6, 1.8], { nu: 6, nv: 5 }); m.acabado(0.9, 0); m.caja('#ffdf8a', [s * 25, 42, z + 10], [3, 7, 2]); m.acabado(0, 0.15); } });
    m.cil(p, [0, 58, -6], 13, 14, 40, { nu: 14 }); almenas(m, p, 80, 13, 8, 0.9); m.acabado(0, 0.3); m.cil(AZUL, [0, 92, -6], 0.4, 12, 26, { nu: 12 }); pendon(m, 0, 112, -6, '#b3283c', 22);
    m.acabado(0, 0.2); m.placa('#4b3020', [0, 12, 15.6], [[0, 15], [7, 12], [9.6, 5], [9.6, -12], [-9.6, -12], [-9.6, 5], [-7, 12]], 3); m.acabado(0, 0.8); for (const x of [-5, 0, 5]) m.caja(HIERRO, [x, 11, 17.4], [1.4, 22, 1.4]); for (const y of [5, 13, 20]) m.caja(HIERRO, [0, y, 17.6], [18, 1.4, 1.4]); m.acabado(0, 0.2); lados((s) => m.placa('#b3283c', [s * 15, 31, 15.8], [[0, 10], [4.6, 10], [4.6, -7], [0, -11], [-4.6, -7], [-4.6, 10]], 1.4)); lados((s) => { m.cil('#3a3038', [s * 13, 20, 19], 2.4, 1.4, 4, { nu: 7 }); llama(m, s * 13, 22, 19, 0.8); });
    return m.cerrar({ sombra: 30, minimo: 0.7 });
  },
  cueva: () => { const m = modelo({ detalle: 0.7 }); m.hueso(H.cuerpo); for (let i = 0; i < 9; i++) { const a = i / 8 * PI; m.elip(i % 2 ? '#5a5560' : '#6d6874', [cos(a) * 27, 6 + sin(a) * 34, -2 + (i % 3) * 3], [12, 11, 12], { cubo: 0.65, nu: 8, nv: 6, r: [i, i, 0] }); } m.acabado(0, 0); m.elip('#150e1c', [0, 12, -8], [24, 30, 10]); m.acabado(0.9, 0); m.elip('#7a3fd0', [0, 12, -3], [14, 19, 3]); m.elip('#c79bff', [0, 12, -0.6], [7, 11, 2]); m.acabado(0, 0.2); lados((s) => { m.tubo(MADERA2, [[s * 31, -2, 12], [s * 31, 30, 12]], [2, 1.6], { nu: 6 }); m.elip(HUESOS, [s * 31, 34, 12], [5, 5, 5]); }); return m.cerrar({ sombra: 16 }); },
  estandarte: () => { const m = modelo({ detalle: 0.8 }); m.hueso(H.cuerpo); m.cil(MADERA2, [0, 32, 0], 1.4, 1.8, 66, { nu: 7 }); m.acabado(0, 0.95); m.elip(ORO, [0, 67, 0], [3, 4, 3]); m.caja(ORO, [0, 60, 0], [28, 2, 2]); m.hueso(H.tela, [0, 60, 0]).acabado(0, 0.1); for (const d of [1, -1]) { m.rejilla(8, 6, (u, v) => [(u - 0.5) * 25, 60 - v * (32 + 6 * abs(u - 0.5) * 2), d * 0.4], AZUL, { abierta: true, frente: [0, 0, d] }); m.placa(ORO, [0, 44, d * 1.2], [[0, 10], [2.4, 2.4], [8, 0], [2.4, -2.4], [0, -12], [-2.4, -2.4], [-8, 0], [-2.4, 2.4]], 1); } return m.cerrar({ sombra: 6 }); },
  zarza: () => { const m = modelo({ detalle: 0.5 }); for (let i = 0; i < 4; i++) { const a = i * 1.7, q = 9; m.tubo('#4c7a34', [[sin(a) * q, -1, cos(a) * q], [sin(a + 1) * q * 0.7, 9 + i * 2, cos(a + 1) * q * 0.7], [sin(a + 2.2) * q, 1, cos(a + 2.2) * q]], [1.8, 1.5, 0.8], { nu: 5 }); m.cil('#c9d88a', [sin(a + 1) * 6, 13 + i * 2, cos(a + 1) * 6], 0, 1.2, 5, { nu: 4 }); } return m.cerrar({ sombra: 6 }); }
};
/** Borde de una casilla, acostado: para marcar la elegida. */
export function marcaHex(r = 37, g = 3.4) { const m = modelo({ detalle: 1 }); m.acabado(1, 0); for (const d of [1, -1]) m.rejilla(6, 1, (u, v) => { const a = u * TAU, q = r - v * g; return [sin(a) * q, d * 0.3, cos(a) * q]; }, '#ffffff', { frente: [0, d, 0] }); return m.cerrar({ sombra: 0 }); }
