// Jefes que no son personas: cada uno cierra un mundo. Mismas medidas que `figuras.js`; miden unos 120 de alto.
import { modelo, tono, TAU, HUESO as H } from './modelar.js';

const { sin, cos, abs, PI } = Math, TINTA = '#231d24', BLANCO = '#fffaf0';
const lados = (f) => { f(-1); f(1); };
const colmillos = (m, xs, y, z, alto, r = 2.8) => { for (const x of xs) m.cil('#fff3d6', [x, y - abs(x) * 0.06, z - abs(x) * 0.22], alto > 0 ? 0.2 : r, alto > 0 ? r : 0.2, abs(alto), { nu: 7 }); };
const ojoMalo = (m, x, y, z, r, brillo) => { m.acabado(0, 0.85); m.elip('#fff3cf', [x, y, z], [r, r * 1.05, r * 0.65]); m.acabado(0.95, 0); m.elip(brillo, [x * 0.78, y - 1, z + r * 0.58], [r * 0.36, r * 0.42, r * 0.2]); m.acabado(0, 0.3); };

/** Muñeco de nieve mutante: boca de hielo, brazos de pino y balde por sombrero. */
export function nevado() {
  const m = modelo({ detalle: 1 }), n = '#eef6ff', n2 = '#c4dcf6';
  m.hueso(H.cuerpo).acabado(0, 0.2);
  m.elip([n, n2], [0, 24, 0], [43, 29, 38], { nu: 24, nv: 14 }); for (let i = 0; i < 9; i++) { const g = i / 9 * TAU; m.elip(i % 2 ? n : n2, [sin(g) * 36, 7, cos(g) * 31], [12, 8, 11], { nu: 9, nv: 6 }); }
  m.elip(n, [0, 56, 0], [32, 24, 28], { nu: 22, nv: 12 }); for (const y of [44, 56, 67]) m.elip('#2b2b36', [0, y, 28 - abs(y - 56) * 0.25], [4, 4, 3], { lustre: 0.6 });
  m.acabado(0, 0.2); m.tubo('#e2473f', [[-24, 74, 12], [0, 69, 27], [24, 74, 12]], 6, { n: 12 }); m.tubo('#e2473f', [[10, 70, 25], [15, 54, 31], [12, 40, 33]], [5, 6.4, 5], { plano: 0.45 }); m.tubo('#e2473f', [[-24, 74, 12], [0, 77, -25], [24, 74, 12]], 6, { n: 12 });
  m.hueso(H.cabeza, [0, 74, 0]).acabado(0, 0.2);
  m.elip(n, [0, 94, 0], [29, 24, 26], { nu: 22, nv: 13 }); lados((s) => ojoMalo(m, s * 10.5, 99, 20, 8.6, '#2fa8ff')); lados((s) => m.tubo('#5b463d', [[s * 3, 104, 26], [s * 20, 112, 20]], 2.2, { nu: 6 }));
  m.tubo(['#ff8a2b', '#ffb04a'], [[0, 93, 24], [2, 91, 38], [0, 88, 52]], [6, 4.6, 0.5], { nu: 10 }); m.elip('#14284e', [0, 82, 19], [17, 8, 8]); colmillos(m, [-12, -6, 0, 6, 12], 86.4, 27, -7); colmillos(m, [-9, -3, 3, 9], 77.6, 26.4, 6.4);
  m.acabado(0, 0.85); m.en({ p: [3, 113, -3], r: [-0.14, 0, -0.16] }, () => { m.torno('#6f8fb0', [0, 9, 0], [[0, 15], [18, 15], [20, 12], [25, -10], [27, -11], [27, -14], [22, -14]], { nu: 24 }); m.toro('#a9c4dc', [0, 6, 0], 22.6, 1.5, { r: [PI / 2, 0, 0], nu: 22 }); });
  m.acabado(0.25, 1); for (const [x, y, z, h, r] of [[-27, 72, -10, 26, -0.7], [28, 72, -10, 24, 0.7], [0, 76, -24, 28, 0], [-15, 74, -20, 20, -0.35], [15, 74, -20, 20, 0.35]]) m.cil('#9fe0ff', [x, y + h / 2, z], 0.3, 5, h, { nu: 6, r: [-0.4, 0, -r] });
  lados((s) => { m.hueso(s < 0 ? H.zarpaI : H.zarpaD, [s * 28, 60, 0]).acabado(0, 0.1); m.tubo('#5b463d', [[s * 27, 60, 0], [s * 46, 62, 8], [s * 54, 44, 24]], [5, 4.4, 4], { n: 10 }); for (const [a, b] of [[-9, 4], [0, -2], [9, 3]]) m.tubo('#5b463d', [[s * 54, 44, 24], [s * (55 + a * 0.5), 34 + b, 34], [s * (54 + a), 25 + b, 40]], [3.6, 2.8, 0.5], { nu: 6 }); m.elip(n, [s * 47, 64, 8], [10, 6, 9]); });
  return m.cerrar({ sombra: 20 });
}
/** Rey cactus en maceta rota, con flor por corona. */
export function cactus() {
  const m = modelo({ detalle: 1 }), v = '#4f9a4a', v2 = '#3b7d3f', raya = (k) => (u) => (sin(u * TAU * k) > 0.1 ? v : v2);
  const espinas = (x, y, z, rx, ry, rz, n, frente = true) => { for (let i = 0; i < n; i++) { const q = 1 - (i + 0.5) / n * 1.7, r = Math.sqrt(1 - q * q), g = i * 2.39996, a = sin(g) * r, b = cos(g) * r; if (frente && b > 0.45 && q > -0.35 && q < 0.75) continue; m.cil('#fff1c9', [x + a * (rx + 3), y + q * (ry + 3), z + b * (rz + 3)], 0.2, 1.5, 9, { nu: 5, r: [Math.acos(q), Math.atan2(a, b), 0] }); } };
  m.hueso(H.cuerpo).acabado(0, 0.2); m.torno('#c9673f', [0, 17, 0], [[0, 15], [35, 15], [39, 15], [39, 7], [35, 5], [27, -16], [0, -17]], { nu: 24 }); m.elip('#5a3a26', [0, 31, 0], [34, 3, 34]); m.linea('#7d3a24', [[-9, 10], [-4, 2], [-9, -7], [-3, -14]], 1, (x, y) => [x, y + 17, 31 + y * 0.35]);
  lados((s) => m.elip('#a8502f', [s * 17, 3, 8], [13, 6, 17]));
  m.hueso(H.cabeza, [0, 34, 0]).acabado(0, 0.25); m.elip(raya(13), [0, 76, 0], [31, 47, 28], { nu: 52, nv: 16 }); espinas(0, 76, 0, 31, 47, 28, 46);
  lados((s) => ojoMalo(m, s * 11, 88, 23.5, 9.4, '#ff8a1c')); lados((s) => m.tubo(v2, [[s * 2, 92, 33], [s * 12, 101, 29], [s * 23, 104, 20]], [2.6, 3.6, 2], { nu: 7 }));
  m.elip('#3a1020', [0, 66, 23], [16, 9, 8]); colmillos(m, [-11, -5.5, 0, 5.5, 11], 72, 31, -7); colmillos(m, [-8, -2.7, 2.7, 8], 60, 30.4, 6);
  m.acabado(0, 0.3); for (let i = 0; i < 9; i++) { const g = i / 9 * TAU; m.elip(['#ff4f9a', '#ff9ac6'], [sin(g) * 13, 125, cos(g) * 12], [7.6, 4, 9], { r: [-0.5, g, 0] }); } m.elip('#ffd23f', [0, 127, 0], [8, 5, 8]);
  m.acabado(0, 1); m.torno('#ffc93d', [0, 117, 0], [[18, 4], [20, 4], [21, -4], [18, -4]], { nu: 24 }); for (let i = 0; i < 8; i++) { const g = i / 8 * TAU; m.cil('#ffc93d', [sin(g) * 19.6, 125, cos(g) * 19.6], 0.4, 4.6, 11, { nu: 7 }); }
  lados((s) => { m.hueso(s < 0 ? H.zarpaI : H.zarpaD, [s * 28, 66, 0]).acabado(0, 0.25); const y = s > 0 ? 6 : 0; m.tubo((u) => (sin(u * TAU * 7) > 0 ? v : v2), [[s * 24, 62 + y, 0], [s * 46, 58 + y, 6], [s * 54, 72 + y, 14], [s * 53, 93 + y, 18]], [11, 11.4, 11, 8], { nu: 28, n: 18 }); for (let i = 0; i < 9; i++) m.cil('#fff1c9', [s * (54 + sin(i * 2.4) * 12), 66 + y + i * 3.4, 15 + cos(i * 2.4) * 12], 0.2, 1.4, 8, { nu: 5, r: [PI / 2, Math.atan2(sin(i * 2.4) * s, cos(i * 2.4)), 0] }); });
  return m.cerrar({ sombra: 22 });
}
/** Oso de peluche gigante, descosido, con ojo de botón. */
export function peluche() {
  const m = modelo({ detalle: 1 }), p = '#d9679a', p2 = '#f6b3cb', hilo = '#3b2034', costura = (pts, f) => { m.linea(hilo, pts, 0.9, f, { n: 10 }); };
  lados((s) => { m.hueso(s < 0 ? H.piernaI : H.piernaD, [s * 17, 26, 0]).acabado(0, 0.05); m.elip(p, [s * 19, 15, 6], [16, 16, 20]); m.elip(p2, [s * 19, 15, 24], [11, 11, 4]); });
  m.hueso(H.cuerpo).acabado(0, 0.05); m.elip(p, [0, 44, 0], [34, 31, 28], { nu: 22, nv: 13 }); m.elip(p2, [0, 42, 12], [24, 23, 18], { nu: 18, nv: 11 }); costura([[0, 60], [1, 46], [-1, 30]], (x, y) => [x, y, 30.4 - abs(y - 43) * 0.17]); for (const y of [35, 43, 51]) m.tubo(hilo, [[-6, y, 29], [6, y + 1, 29]], 0.9, { nu: 5 });
  m.elip('#fff6ea', [19, 34, 22], [8, 6, 6], { cubo: 0.8 }); m.elip('#fff6ea', [25, 29, 21], [6, 5, 5]); m.acabado(0, 0.5); lados((s) => m.elip('#ffd23f', [s * 12, 69, 24], [12, 7.6, 5], { r: [0, 0, s * 0.3] })); m.elip('#e0a51f', [0, 68, 27], [5, 5, 4]);
  m.hueso(H.cabeza, [0, 70, 0]).acabado(0, 0.05); m.elip(p, [0, 95, 2], [33, 28, 28], { nu: 24, nv: 14 }); lados((s) => { m.elip(p, [s * 25, 119, -2], [13, 13, 7]); m.elip(p2, [s * 25, 119, 4], [8, 8, 3]); });
  m.elip(p2, [0, 87, 25], [16, 12, 11]); m.acabado(0, 0.8); m.elip(hilo, [0, 93, 35], [5, 3.6, 3]);
  ojoMalo(m, 12.5, 101, 25, 9, '#ff2e63'); m.acabado(0, 0.8); m.cil('#2b2b36', [-12.5, 101, 27.4], 9, 9, 4, { r: [PI / 2 - 0.1, -0.35, 0], nu: 18 }); for (const [x, y] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) m.elip('#d9c6df', [-12.9 + x, 101 + y, 30], [1.3, 1.3, 0.9], { nu: 7, nv: 4 });
  m.acabado(0, 0.3); m.elip('#3a0f24', [0, 79, 29.6], [13, 6, 6]); colmillos(m, [-9, -3, 3, 9], 82.6, 36.4, -6.4, 2.6); colmillos(m, [-6, 0, 6], 75.4, 35.4, 5.4, 2.4);
  costura([[-27, 112], [-17, 117], [-8, 121]], (x, y) => [x, y, 15]); for (const x of [-23, -17, -11]) m.tubo(hilo, [[x - 2, 117 + x * 0.1, 16.5], [x + 3, 111 - x * 0.2, 19.5]], 0.9, { nu: 5 });
  lados((s) => { m.hueso(s < 0 ? H.zarpaI : H.zarpaD, [s * 27, 60, 0]).acabado(0, 0.05); m.tubo(p, [[s * 25, 59, 0], [s * 43, 50, 8], [s * 48, 30, 22]], [12, 13, 13], { nu: 14, n: 12 }); m.acabado(0, 0.9); for (const x of [-7, 0, 7]) m.cil('#dfe6ea', [s * 48 + x, 20, 33], 0.3, 3, 15, { nu: 7, r: [PI / 2 + 0.7, 0, 0] }); });
  return m.cerrar({ sombra: 20 });
}
/** Dragón de huesos con fuego adentro. */
export function dragon() {
  const m = modelo({ detalle: 1 }), h = '#efe3c4', h2 = '#c9b48a', esc = '#4a2f4c', esc2 = '#6d3f5e';
  lados((s) => { m.hueso(s < 0 ? H.piernaI : H.piernaD, [s * 19, 30, -4]).acabado(0, 0.25); m.tubo(esc2, [[s * 19, 32, -6], [s * 26, 18, 4], [s * 22, 5, 2]], [11, 9, 7], { nu: 12 }); m.elip(esc, [s * 22, 5, 9], [10, 6, 14]); m.acabado(0, 0.6); for (const x of [-6, 0, 6]) m.cil(h, [s * 22 + x, 4, 23], 0.3, 2.8, 10, { nu: 7, r: [PI / 2 + 0.2, 0, 0] }); });
  m.hueso(H.cuerpo).acabado(0, 0.3); m.elip([esc2, esc], [0, 42, -6], [29, 28, 30], { nu: 22, nv: 13 }); m.acabado(0.9, 0); m.elip(['#ffe27a', '#ff5a1c'], [0, 42, 10], [19, 20, 15]); m.acabado(0, 0.5);
  for (const y of [28, 36, 44, 52]) m.toro(h, [0, y, 2], 25 - abs(y - 42) * 0.35, 2.6, { arco: 0.42, desde: -PI * 0.42, r: [PI / 2, 0, 0], e: [1, 1, 1], nu: 16 }); m.tubo(h, [[0, 58, 25], [0, 42, 29], [0, 26, 25]], [3, 3.6, 2.4]);
  m.hueso(H.cola, [0, 36, -28]).acabado(0, 0.3); m.tubo([esc, esc2], [[0, 34, -26], [0, 20, -46], [14, 12, -58], [32, 14, -54]], [14, 10, 6, 2], { nu: 12, n: 18 }); m.acabado(0, 0.6); m.placa(h, [37, 16, -52], [[-6, -6], [-4, 8], [12, 2]], 4); for (const [y, z] of [[38, -38], [26, -47]]) m.cil(h, [0, y, z], 0.3, 4, 13, { nu: 6, r: [-0.8, 0, 0], e: [0.5, 1, 1] });
  m.hueso(H.cabeza, [0, 62, 4]).acabado(0, 0.3); m.tubo([esc2, esc], [[0, 58, 0], [0, 76, 2], [0, 90, 9]], [16, 12, 13], { nu: 14 }); for (const y of [66, 76, 86]) m.cil(h, [0, y, -14 + (y - 66) * 0.25], 0.3, 4, 13, { nu: 6, r: [-1, 0, 0], e: [0.5, 1, 1] });
  m.acabado(0, 0.45); m.elip(h, [0, 103, 10], [26, 20, 22], { nu: 22, nv: 13 }); m.elip(h, [0, 95, 34], [17, 10, 18], { nu: 16 }); m.elip(h2, [0, 82, 28], [15, 5, 19]); m.acabado(0.9, 0); m.elip('#ff7a1c', [0, 88, 27], [13, 5, 15]); m.acabado(0, 0.5);
  for (const z of [26, 34, 42, 48]) lados((s) => { const x = s * (15 - (z - 26) * 0.34); m.cil(BLANCO, [x, 88, z], 2.4, 0.2, 8, { nu: 6 }); if (z < 48) m.cil(BLANCO, [x * 0.9, 86, z + 4], 0.2, 2, 6, { nu: 6 }); });
  lados((s) => { m.elip(TINTA, [s * 11, 106, 26], [8.4, 8, 6]); m.elip(TINTA, [s * 5, 100, 50], [2, 2.4, 1.6]); m.acabado(1, 0); m.elip('#ffcf3a', [s * 10.4, 105.6, 31], [3.8, 4.4, 1.8]); m.acabado(0, 0.5); m.tubo([h, h2], [[s * 16, 116, 2], [s * 27, 130, -6], [s * 26, 145, -14], [s * 17, 152, -12]], [7, 5.6, 3.6, 0.4], { n: 14 }); m.cil(h, [s * 27, 104, 2], 0.4, 4.6, 16, { nu: 7, r: [0, 0, -s * 1.3] }); m.tubo(h2, [[s * 3, 113, 31], [s * 19, 117, 22]], 3, { nu: 7 }); });
  lados((s) => { m.hueso(s < 0 ? H.alaI : H.alaD, [s * 20, 60, -14]).acabado(0, 0.45); const pun = [[72, 104, -22], [86, 76, -20], [78, 46, -18], [56, 30, -16]]; m.tubo(h, [[s * 20, 60, -14], [s * 42, 92, -20], [s * 72, 106, -22]], [5, 4, 2.4], { nu: 8, n: 10 }); for (const q of pun.slice(1)) m.tubo(h, [[s * 42, 92, -20], [s * q[0], q[1], q[2]]], [3, 1.2], { nu: 6, n: 2 });
    m.acabado(0.12, 0.2); const borde = [[20, 60], [42, 92], [72, 105], [74, 88], [86, 76], [75, 62], [78, 46], [62, 44], [56, 30], [40, 42]]; m.placa('#a8324a', [0, 0, -19], borde.map(([x, y]) => [s * x, y]), 2.4); m.acabado(0, 0.5); m.cil(h, [s * 43, 98, -20], 0.3, 3.4, 13, { nu: 6 }); });
  return m.cerrar({ sombra: 20 });
}
