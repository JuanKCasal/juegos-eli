// Lo que solo existe en «Carriles»: el muro del puente, las puertas y las bolas gigantes. El resto sale de `js/arte/`.
import { modelo, tono, TAU } from '../../js/arte/modelar.js';

const { sin, cos, PI } = Math;
const hex = (c) => '#' + c.map((v) => { const q = Math.min(1, v * 1.35); return Math.round(255 * (q <= 0.0031308 ? q * 12.92 : 1.055 * q ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0'); }).join('');

/** Tramo de muro de 100 de largo con su pilar; sus colores salen del suelo de cada mundo. */
export function muro(tema) {
  const m = modelo({ detalle: 0.8 }), c = hex(tema.suelo.vereda), c2 = hex(tema.suelo.borde);
  m.acabado(0, 0.1); m.caja(c, [0, -24, 0], [13, 76, 100], { canto: 1 }); m.caja(c2, [0, 16, 0], [18, 6, 100], { canto: 1.6 });
  for (const z of [-25, 25]) m.caja(tono(c, -0.12), [0, 4, z], [15, 9, 30], { canto: 1.4 });
  m.caja(c, [0, 2, 50], [23, 44, 23], { canto: 2 }); m.caja(c2, [0, 26, 50], [28, 6, 28], { canto: 2 }); m.caja(c2, [0, 32, 50], [18, 7, 18], { canto: 2 });
  return m.cerrar({ sombra: 0 });
}
/** Poste de las puertas, con una luz del color del carril en la punta. */
export const poste = (luz) => () => {
  const m = modelo({ detalle: 0.8 }); m.acabado(0, 0.35);
  m.torno(['#fff6e0', '#c9b692'], [0, 0, 0], [[0, 84], [7, 84], [7, 78], [4, 74], [3.4, 46], [5, 42], [3.4, 38], [4, 12], [7.6, 8], [8, 0], [0, 0]], { nu: 12 });
  m.acabado(0.9, 0.3); m.elip(luz, [0, 89, 0], [6, 6, 6]); return m.cerrar({ sombra: 0 });
};
/** Bola gigante de cada mundo; radio 42, centrada. */
const BOLAS = [
  (m, p) => { // ciudad: todo lo que botó el barrio
    m.acabado(0, 0.15); m.elip('#7d7466', [0, 0, 0], [37, 37, 37], { nu: 18, nv: 12 });
    const c = ['#c4552f', '#3f8f94', '#d9a531', '#8d9aa2', '#6b8a4a', '#e9dfc8'];
    for (let i = 0; i < 34; i++) { const q = p(i, 34, 36); m.caja(c[i % 6], q, [13 + i % 5 * 2, 11, 15], { r: [i, i * 1.7, i * 0.6], canto: 1.5 }); }
    m.acabado(0, 0.35); for (const i of [3, 11, 18, 26]) m.toro('#2e2a33', p(i, 34, 38), 9, 4, { r: [i, i * 2, 0], nu: 14 });
  },
  (m, p) => { m.acabado(0.06, 0.2); m.elip('#f4f9ff', [0, 0, 0], [40, 40, 40], { nu: 28, nv: 18 }); for (let i = 0; i < 22; i++) m.elip(i % 3 ? '#ffffff' : '#cfe3f8', p(i, 22, 31), [11, 11, 11], { nu: 9, nv: 6 }); },
  (m) => { m.acabado(0, 0.05); m.elip('#7a5526', [0, 0, 0], [28, 28, 28]); for (let i = 0; i < 22; i++) m.toro(['#a8793a', '#cf9f55', '#e2bd78'][i % 3], [0, 0, 0], 40 - i % 4 * 2, 2, { r: [i * 0.9, i * 1.37, 0], nu: 26, nv: 5 }); },
  (m, p) => { m.acabado(0.08, 0.7); const c = ['#ff4f9a', '#fff0fa', '#4fc3ff', '#fff0fa', '#ffd23f', '#fff0fa']; m.elip((u) => c[Math.floor(u * 5.999)], [0, 0, 0], [41, 41, 41], { nu: 30, nv: 18 }); for (const s of [-1, 1]) m.cil('#7b4fd0', [0, s * 40, 0], 9, 9, 5); },
  (m, p) => { m.acabado(0, 0.1); m.elip('#3a2228', [0, 0, 0], [37, 37, 37], { nu: 16, nv: 11 }); for (let i = 0; i < 24; i++) { m.acabado(0, 0.1); m.elip(i % 2 ? '#4a2c30' : '#33202a', p(i, 24, 31), [12, 11, 12], { cubo: 0.65, nu: 7, nv: 5 }); } m.acabado(1, 0); for (let i = 0; i < 24; i += 2) m.elip('#ff6a14', p(i + 0.5, 24, 36), [6, 6, 6], { nu: 7, nv: 5 }); }
];
export function bola(i) {
  const m = modelo({ detalle: 0.9 });
  // reparte puntos parejos sobre la esfera
  BOLAS[i](m, (k, n, r) => { const y = 1 - (k + 0.5) / n * 2, a = k * 2.39996, q = Math.sqrt(Math.max(0, 1 - y * y)) * r; return [cos(a) * q, y * r, sin(a) * q]; });
  return m.cerrar({ sombra: 0 });
}
