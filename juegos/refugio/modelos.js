// Lo que solo existe en «El refugio»: máquinas, mostrador, vallas, portón, torreta, autobús y productos.
// Una persona mide unas 52 de alto en el juego. El frente de cada cosa mira a +z.
import { modelo, tono, estrella, TAU, HUESO as H } from '../../js/arte/modelar.js';

const { sin, cos, abs, PI } = Math;
const METAL = '#aeb8bf', TINTA = '#2a2630', BLANCO = '#fff6e4', ORO = '#ffc93d', ROJO = '#e2473f', MADERA = '#a9713f', TABLA = '#c98d52', OXIDO = '#8a4a2c';
const lados = (f) => { f(-1); f(1); };
const hacer = (f, detalle = 0.8, op = { sombra: 14, minimo: 0.66 }) => () => { const m = modelo({ detalle }); f(m); return m.cerrar(op); };
const fuego = (m, x, y, z, k) => { m.acabado(1, 0); m.hueso(H.llama, [x, y, z]); m.torno(['#ffd35a', '#ff5a1c'], [x, y, z], [[0, 16 * k], [3 * k, 10 * k], [6 * k, 4 * k], [4 * k, 0], [0, -1]], { nu: 8 }); m.hueso(H.cuerpo).acabado(0, 0.2); };
const remaches = (m, pts) => { for (const p of pts) m.elip('#dfe5e8', p, [1.5, 1.5, 1.5], { nu: 6, nv: 4, lustre: 0.9 }); };

/* ---------- Estaciones, centradas en su lugar ---------- */
export const ESTACION = {
  corral: hacer((m) => {
    m.acabado(0, 0.08); m.caja('#d9b25f', [0, 1, 0], [112, 3, 84], { canto: 1 });
    // casita con techo de chapa
    m.caja(MADERA, [-28, 18, -22], [44, 34, 32], { canto: 1.5 }); m.caja(TINTA, [-28, 12, -5.6], [14, 18, 2], { canto: 1 }); lados((s) => m.caja(s < 0 ? '#c4552f' : '#b04a2a', [-28, 41, -22 + s * 10], [52, 3, 25], { r: [s * 0.55, 0, 0], canto: 0.8 }));
    for (const [x, z] of [[22, -24], [38, 6]]) { m.toro('#c99a3f', [x, 4, z], 9, 4, { r: [PI / 2, 0, 0], nu: 14 }); m.elip('#e6c06a', [x, 3, z], [8, 2.5, 8]); lados((s) => m.elip('#fffaf0', [x + s * 3, 6.5, z + s], [3, 3.8, 3], { nu: 8, nv: 6, lustre: 0.5 })); }
    m.acabado(0, 0.1); // cerca baja
    const poste = (x, z) => m.caja(TABLA, [x, 9, z], [4.5, 20, 4.5], { canto: 1 });
    for (const x of [-56, -28, 0, 28, 56]) { poste(x, -42); poste(x, 42); } for (const z of [-14, 14]) lados((s) => poste(s * 56, z));
    for (const y of [7, 14]) { lados((s) => { m.caja(MADERA, [0, y, s * 42], [112, 3, 2], { canto: 0.6 }); m.caja(MADERA, [s * 56, y, 0], [2, 3, 84], { canto: 0.6 }); }); }
  }),
  huerto: hacer((m) => {
    m.acabado(0, 0.05); m.caja('#6b4128', [0, 2, 0], [114, 5, 108], { canto: 1.5 });
    for (const x of [-42, -14, 14, 42]) { m.elip('#7f5033', [x, 4, 0], [10, 4.5, 50], { cubo: 0.8 }); for (let i = 0; i < 5; i++) { const z = -40 + i * 20, k = i % 2; for (let g = 0; g < 3; g++) m.elip(k ? '#5faa3f' : '#4b9438', [x + sin(g * 2.1 + i) * 6, 10 + g, z + cos(g * 2.1 + i) * 5], [5.5, 2.4, 4.4], { nu: 7, nv: 5, r: [0.3, g * 2, 0.2] }); if ((i + (x > 0 ? 1 : 0)) % 2) { for (let g = 0; g < 5; g++) m.elip(g % 2 ? '#ff922f' : '#ee7a1e', [x + sin(g * 1.257) * 3.4, 10, z + cos(g * 1.257) * 3.4], [4, 5.6, 4], { nu: 6, nv: 5 }); m.cil('#4f7a3a', [x, 16.5, z], 0.8, 1.2, 4, { nu: 5 }); } } }
    for (const x of [-57, 57]) m.caja(TABLA, [x, 4, 0], [3, 8, 112], { canto: 0.8 }); for (const z of [-54, 54]) m.caja(TABLA, [0, 4, z], [116, 8, 3], { canto: 0.8 });
    // espantapájaros con balde
    m.caja(MADERA, [0, 26, -50], [3, 48, 3], { canto: 0.8 }); m.caja(MADERA, [0, 34, -50], [34, 3, 3], { canto: 0.8 }); m.torno('#4f86b8', [0, 27, -50], [[0, 12], [7, 11], [10, -6], [0, -8]], { nu: 10 }); m.elip('#e0c48a', [0, 46, -50], [7.5, 8, 7.5]); m.cil(METAL, [0, 54, -50], 7, 8.6, 10, { nu: 12, lustre: 0.8 }); lados((s) => m.elip(TINTA, [s * 2.8, 47, -43], [1.3, 1.6, 0.8]));
  }),
  cocina: hacer((m) => {
    m.acabado(0, 0.15); m.caja(OXIDO, [0, 9, 0], [80, 18, 58], { canto: 2 }); m.caja('#d9c9a8', [0, 19, 0], [84, 4, 62], { canto: 1.4 });
    for (const x of [-22, 22]) { m.acabado(0, 0.3); m.caja(TINTA, [x, 8, 28.6], [24, 11, 3], { canto: 1 }); fuego(m, x, 4, 30, 0.7); }
    // olla gigante
    m.acabado(0, 0.75); m.torno('#6f8fa3', [-14, 21, 0], [[22, 30], [25, 31], [25, 28], [23, 26], [25, 10], [20, 0], [0, 0]], { nu: 20 }); m.acabado(0.15, 0.9); m.elip('#f08a2b', [-14, 47.5, 0], [21, 2, 21]); m.acabado(0, 0.7); lados((s) => m.toro('#4b5f6c', [-14 + s * 26, 40, 0], 5, 1.6, { r: [0, 0, 0], nu: 10 })); for (const [x, z] of [[-20, 6], [-6, -5], [-17, -9]]) m.elip('#ffb45e', [x, 49, z], [3, 1.6, 3]);
    m.tubo(MADERA, [[-8, 46, 4], [4, 70, 12]], 1.8, { nu: 6 });
    // latas y toldo
    m.acabado(0, 0.7); for (const [x, y, z] of [[24, 27, -12], [34, 27, -12], [29, 27, -2], [29, 40, -8]]) { m.cil(ROJO, [x, y, z], 4.8, 4.8, 11, { nu: 12 }); m.cil(BLANCO, [x, y, z], 5, 5, 3.4, { nu: 12 }); }
    m.acabado(0, 0.1); m.caja(TABLA, [29, 22, 18], [22, 2, 16], { canto: 0.8 }); m.elip('#57b85a', [29, 26, 18], [6, 4, 5]);
  }),
  chatarra: hacer((m) => {
    m.acabado(0, 0.1); m.elip('#7d6a58', [0, 0, 0], [56, 12, 52], { cubo: 0.8, nu: 18 }); m.acabado(0, 0.5);
    const auto = (c, p, r) => m.en({ p, r, e: 0.62 }, () => { m.acabado(0, 0.5); m.caja(c, [0, 12, 0], [98, 17, 42], { canto: 6 }); m.caja(c, [-3, 26, 0], [54, 17, 37], { canto: 7 }); m.acabado(0, 1); m.caja('#25303c', [-3, 26.5, 0], [56, 10, 38.4], { canto: 3 }); });
    auto('#4f86b8', [-8, 10, -10], [0.1, 0.5, 0.06]); auto('#c4552f', [2, 32, -14], [-0.1, -0.3, 0.14]); auto('#d9a531', [18, 6, 24], [0, 0.1, -0.05]);
    m.acabado(0, 0.35); for (const [x, y, z, a] of [[-38, 7, 24, 0.2], [-36, 16, 22, -0.1], [42, 8, -22, 0.4]]) { m.toro('#2e2a33', [x, y, z], 10, 4.6, { r: [PI / 2 + a, 0, 0], nu: 16 }); }
    m.acabado(0, 0.85); for (const [x, y, z, r] of [[-22, 12, 36, 9], [36, 15, 6, 8]]) { m.toro(METAL, [x, y, z], r, 2.6, { r: [0.5, 0.4, 0], nu: 16 }); for (let i = 0; i < 6; i++) { const g = i / 6 * TAU; m.caja(METAL, [x + sin(g) * (r + 3), y + cos(g) * (r + 3) * 0.9, z + cos(g) * 2], [4, 5, 4], { r: [0, 0, -g], canto: 0.6 }); } }
    m.caja(OXIDO, [-44, 22, -16], [5, 44, 5], { r: [0.1, 0, 0.3] }); m.caja(OXIDO, [30, 30, -34], [5, 50, 5], { r: [-0.1, 0, -0.35] });
  }),
  prensa: hacer((m) => {
    m.acabado(0, 0.45); m.caja('#e0a82e', [0, 10, 0], [82, 20, 60], { canto: 3 }); for (let i = 0; i < 6; i++) m.caja(TINTA, [-34 + i * 14, 10, 30.4], [6, 16, 1.4], { r: [0, 0, 0.5], canto: 0.4 });
    lados((s) => m.caja('#c08a22', [s * 33, 44, 0], [13, 52, 34], { canto: 3 })); m.caja('#e0a82e', [0, 72, 0], [82, 16, 40], { canto: 4 }); m.acabado(0, 0.9); m.cil(METAL, [0, 52, 0], 8, 8, 30, { nu: 14 }); m.cil('#dfe5e8', [0, 62, 0], 11, 11, 8, { nu: 14 }); m.caja('#6d7880', [0, 36, 0], [44, 10, 32], { canto: 2 }); m.caja('#4f5860', [0, 22, 0], [48, 6, 36], { canto: 2 });
    m.acabado(0.2, 1); m.cil(ORO, [0, 27, 0], 9, 9, 4, { nu: 6 }); m.acabado(0.8, 0); m.elip('#ff4d4d', [24, 83, 8], [4, 4, 4]); m.acabado(0, 0.8); remaches(m, [-30, -10, 10, 30].map((x) => [x, 74, 20.5]));
  }),
  horno: hacer((m) => {
    m.acabado(0, 0.08); m.caja('#8d8175', [0, 8, 0], [80, 16, 60], { canto: 2 }); m.elip('#c8674a', [0, 16, -2], [37, 42, 29], { hasta: 0.5, nu: 18, nv: 10 });
    for (let i = 0; i < 26; i++) { const g = i * 2.4, h = 0.15 + (i % 7) * 0.12, q = Math.sqrt(1 - h * h); if (cos(g) > 0.4 && h < 0.7) continue; m.caja(i % 2 ? '#dd8360' : '#a84f38', [sin(g) * 37 * q, 16 + 42 * h, -2 + cos(g) * 29 * q], [11, 5, 4], { r: [-h * 1.2, g, 0], canto: 1 }); }
    m.caja(TINTA, [0, 27, 21], [32, 20, 12], { canto: 5 }); m.toro('#efd9b8', [0, 20, 27], 18, 3.6, { arco: 0.5, desde: -PI / 2, nu: 16 }); fuego(m, -6, 19, 25, 0.8); fuego(m, 7, 19, 24, 1);
    m.acabado(0, 0.1); m.cil('#8a4a38', [16, 62, -8], 7, 8, 26, { nu: 10 }); m.cil('#6d7880', [16, 77, -8], 10, 10, 4, { nu: 10 }); m.caja(TABLA, [0, 17.5, 30], [46, 3, 12], { canto: 1 }); m.tubo(MADERA, [[40, 2, 24], [34, 56, 14]], 1.6, { nu: 6 }); m.cil(METAL, [33, 60, 13], 8, 8, 2, { r: [PI / 2 - 0.2, 0, 0], nu: 14 });
  }),
  residuo: hacer((m) => {
    m.acabado(0, 0.1); m.torno('#6f6a63', [0, 0, 0], [[32, 9], [36, 11], [42, 8], [44, 0], [0, -1]], { nu: 20, e: [1, 1, 0.94] }); for (let i = 0; i < 11; i++) { const g = i / 11 * TAU; m.elip(i % 2 ? '#857f76' : '#97907f', [sin(g) * 38, 7, cos(g) * 36], [8, 7, 7], { cubo: 0.7, nu: 7, nv: 5 }); }
    m.acabado(0.5, 1); m.elip('#a6e63a', [0, 8, 0], [34, 2.6, 32]); for (const [x, z, r] of [[-12, 8, 6], [10, -6, 8], [14, 14, 4], [-8, -14, 4]]) m.elip('#d2ff7a', [x, 9.6, z], [r, r * 0.6, r]);
    m.acabado(0, 0.5); for (const [x, z, a] of [[-26, -26, 0], [-4, -34, 0.1]]) { m.cil('#e0b22e', [x, 18, z], 10, 10, 30, { nu: 14, r: [0, 0, a] }); m.cil(TINTA, [x, 20, z], 10.4, 10.4, 7, { nu: 14, r: [0, 0, a] }); }
    m.acabado(0, 0.7); m.tubo('#6d7880', [[34, 0, -26], [34, 40, -26], [26, 46, -16], [18, 34, -4]], 4.4, { nu: 9, n: 14 }); m.acabado(0.5, 0.9); m.tubo('#a6e63a', [[18, 34, -4], [17, 20, -3], [17, 8, -2]], 2.6, { nu: 7 });
  }),
  embotelladora: hacer((m) => {
    m.acabado(0, 0.5); m.caja('#7b4fd0', [0, 11, 0], [82, 22, 60], { canto: 4 }); m.caja('#9a74e6', [0, 23, 0], [84, 4, 62], { canto: 1.6 }); m.acabado(0.18, 1); m.cil('#a6e63a', [-20, 46, -6], 17, 17, 42, { nu: 18 }); m.acabado(0, 0.85); for (const y of [26, 68]) m.cil(METAL, [-20, y, -6], 19, 19, 5, { nu: 18 }); m.torno(METAL, [-20, 70, -6], [[0, 14], [5, 12], [17, 0], [0, 0]], { nu: 18 });
    m.tubo('#5fe0d0', [[-20, 82, -6], [-4, 90, -4], [16, 80, 0], [20, 58, 2]], 4, { nu: 9, n: 16 }); m.caja('#5fe0d0', [20, 50, 2], [22, 16, 20], { canto: 4 }); m.caja(TINTA, [14, 26, 8], [48, 3, 18], { canto: 1 });
    for (const x of [2, 18, 34]) { m.acabado(0, 0.8); m.cil(ROJO, [x, 34, 9], 4.6, 4.2, 14, { nu: 12 }); m.torno(METAL, [x, 41, 9], [[0, 6], [2, 4], [4.4, 0], [0, 0]], { nu: 10 }); } m.acabado(0.9, 0); for (const [x, c] of [[-30, '#ff4d5e'], [-20, ORO], [-10, '#57e08a']]) m.elip(c, [x, 12, 30.6], [3, 3, 1.6]);
  })
};
/* ---------- Muebles ---------- */
export const MUEBLE = {
  tarima: hacer((m) => { m.acabado(0, 0.08); for (const z of [-15, -5, 5, 15]) m.caja(z % 2 ? TABLA : MADERA, [0, 3.4, z], [40, 2.4, 9], { canto: 0.7 }); for (const x of [-16, 0, 16]) m.caja('#7a4e2c', [x, 1, 0], [5, 2.4, 38], { canto: 0.6 }); }),
  tolva: hacer((m) => { m.acabado(0, 0.45); m.caja('#56707f', [0, 3, 0], [40, 6, 40], { canto: 1.6 }); m.acabado(0.35, 0.3); m.caja('#63e6ff', [0, 6, 0], [33, 1.2, 33], { canto: 0.5 }); m.acabado(0, 0.3); m.caja('#3d5160', [0, 6.6, 0], [27, 1.2, 27], { canto: 0.5 }); }),
  mostrador: hacer((m) => { // largo en z, los clientes al lado +x
    m.acabado(0, 0.3); m.caja('#c02f3c', [0, 14, 0], [40, 28, 146], { canto: 3 }); m.caja('#e2473f', [0, 29, 0], [48, 5, 152], { canto: 2 }); for (let i = 0; i < 9; i++) m.caja(i % 2 ? '#a82733' : BLANCO, [20.6, 14, -64 + i * 16], [2, 22, 15], { canto: 0.8 });
    m.acabado(0, 0.15); lados((s) => { m.caja(MADERA, [18, 44, s * 75], [5, 60, 5]); m.acabado(0.8, 0); m.elip('#ffd35a', [18, 77, s * 75], [5, 6, 5]); m.acabado(0, 0.15); });
    m.acabado(0, 0.7); m.caja('#4f6f86', [-12, 36, 58], [16, 9, 20], { canto: 2 }); m.caja('#7df3ff', [-5, 44, 58], [3, 12, 16], { r: [0, 0, -0.25], canto: 1 });
  }),
  basurero: hacer((m) => { m.acabado(0, 0.7); m.torno('#7c8a94', [0, 0, 0], [[13, 32], [14.6, 33], [14.6, 30], [11.6, 1], [0, 0]], { nu: 16 }); for (let i = 0; i < 10; i++) { const g = i / 10 * TAU; m.caja('#66737c', [sin(g) * 13, 16, cos(g) * 13], [2, 26, 2], { r: [0, g, 0], canto: 0.5 }); } m.cil('#8f9da7', [5, 36, -3], 15, 15.6, 4, { nu: 16, r: [0.2, 0, -0.3] }); m.elip('#57b85a', [-4, 33, 5], [7, 5, 7]); m.placa('#ffe1a8', [-8, 36, 0], [[-5, 5], [6, 0], [-5, -5]], 2, { r: [0.4, 0, 0.5] }); }),
  valla: hacer((m) => { // tramo de 40 a lo largo de x
    m.acabado(0, 0.1); const c = [MADERA, TABLA, '#8f5d35', '#b57d47']; for (let i = 0; i < 4; i++) m.caja(c[i], [-15 + i * 10, 15 + (i * 7 % 5), 0], [9, 30 + (i * 7 % 5) * 2, 3.4], { canto: 1, r: [0, 0, (i % 2 - 0.5) * 0.06] }); m.caja('#7a4e2c', [0, 11, -3], [41, 4, 3], { canto: 0.8 }); m.caja('#7a4e2c', [0, 24, -3], [41, 4, 3], { canto: 0.8 }); m.acabado(0, 0.6); m.caja('#8b979e', [6, 15, 2.4], [15, 12, 1.4], { canto: 0.6, r: [0, 0, 0.12] }); remaches(m, [[0.6, 18, 3.4], [11, 12, 3.4]]);
  }, 0.7),
  puerta: hacer((m) => { // a lo largo de z, 84 de ancho
    m.acabado(0, 0.55); m.caja('#6d7880', [0, 24, 0], [6, 40, 80], { canto: 1.4 }); m.caja('#e0a82e', [0, 24, 0], [8, 7, 82], { canto: 1 }); for (let i = 0; i < 5; i++) m.caja(TINTA, [-4, 24, -32 + i * 16], [1.4, 7, 7], { r: [0.5, 0, 0], canto: 0.4 }); m.caja(MADERA, [-4, 24, 0], [3, 7, 86], { r: [0.45, 0, 0] }); for (const z of [-30, -10, 10, 30]) m.cil(METAL, [-9, 34, z], 0.3, 2.6, 13, { r: [0, 0, PI / 2], nu: 7 }); for (const z of [-34, -12, 12, 34]) m.cil(METAL, [0, 48, z], 0.3, 3, 10, { nu: 7 });
  }),
  pilar: hacer((m) => { m.acabado(0, 0.1); m.caja('#7a6a5c', [0, 32, 0], [18, 64, 18], { canto: 2 }); m.caja('#9a8874', [0, 65, 0], [23, 6, 23], { canto: 2 }); m.acabado(1, 0); m.elip('#ffd35a', [0, 75, 0], [6, 7, 6]); m.acabado(0, 0.35); m.toro('#2e2a33', [0, 20, 9], 9, 4, { nu: 14 }); }),
  torreBase: hacer((m) => { m.acabado(0, 0.1); for (const x of [-10, 10]) for (const z of [-10, 10]) m.caja(MADERA, [x, 17, z], [4, 36, 4], { r: [z * 0.008, 0, -x * 0.008] }); for (const y of [12, 26]) lados((s) => { m.caja('#8f5d35', [0, y, s * 11.5], [26, 3, 2]); m.caja('#8f5d35', [s * 11.5, y, 0], [2, 3, 26]); }); m.caja(TABLA, [0, 36, 0], [32, 4, 32], { canto: 1 }); m.toro('#2e2a33', [0, 41, 0], 13, 4, { r: [PI / 2, 0, 0], nu: 16 }); }),
  torreArma: hacer((m) => { m.acabado(0, 0.7); m.cil('#4f86b8', [0, 47, 0], 9, 10, 12, { nu: 14 }); m.elip('#6aa6d8', [0, 54, 0], [10, 8, 10]); lados((s) => { m.cil(METAL, [s * 4, 55, 16], 2.6, 2.6, 24, { r: [PI / 2, 0, 0], nu: 10 }); m.cil(TINTA, [s * 4, 55, 28], 3.4, 3.4, 4, { r: [PI / 2, 0, 0], nu: 10 }); }); m.acabado(0.9, 0); m.elip('#ff4d5e', [0, 60, 6], [2.6, 2.6, 2.6]); }),
  flecha: hacer((m) => { m.acabado(0.55, 0.3); m.placa('#35dff2', [0, 0, 0], [[0, 16], [15, 0], [6.4, 0], [6.4, -14], [-6.4, -14], [-6.4, 0], [-15, 0]], 6, { bisel: 0.84 }); }, 0.8, { sombra: 0 }),
  billetes: hacer((m) => { // fajo acostado
    m.acabado(0.12, 0.2); m.caja('#3fae55', [0, 2, 0], [22, 4, 13], { canto: 0.8 }); m.caja('#8fe08a', [0, 4.1, 0], [18, 0.6, 9.4], { canto: 0.2 }); m.placa('#2f8a44', [0, 4.6, 0], estrella(3.8), 0.6, { r: [-PI / 2, 0, 0] }); m.caja(BLANCO, [0, 2, 0], [4, 4.6, 13.4], { canto: 0.4 }); m.placa('#2f8a44', [0, 4.9, 0], estrella(1.6), 0.5, { r: [-PI / 2, 0, 0] });
  }, 0.7, { sombra: 0 })
};
/** Globo del pedido, ya inclinado hacia la cámara. */
export const globo = () => { const m = modelo({ detalle: 1 }); m.acabado(0.5, 0); m.en({ r: [-0.84, PI / 4, 0] }, () => { m.cil('#dfeaf2', [0, 0, -3], 17.4, 17.4, 2, { r: [PI / 2, 0, 0], nu: 26, bisel: 0.2 }); m.cil('#ffffff', [0, 0, -2], 15.6, 15.6, 2, { r: [PI / 2, 0, 0], nu: 26, bisel: 0.2 }); m.placa('#dfeaf2', [0, -18, -3], [[-5, 4], [5, 4], [0, -5]], 2); }); return m.cerrar({ sombra: 0 }); };
/** Autobús escolar blindado, a lo largo de x. */
export const autobus = hacer((m) => {
  m.acabado(0, 0.45); m.caja('#f0b428', [0, 32, 0], [132, 40, 48], { canto: 6 }); m.caja('#f0b428', [70, 23, 0], [30, 22, 44], { canto: 5 }); m.caja('#fff0cf', [-2, 53, 0], [126, 5, 44], { canto: 2 }); m.caja(TINTA, [0, 20, 0], [134, 4, 49], { canto: 1 }); m.caja(TINTA, [0, 29, 0], [134, 2, 49], { canto: 0.6 });
  m.acabado(0, 1); for (let i = 0; i < 6; i++) lados((s) => m.caja('#2c4254', [-52 + i * 20, 41, s * 24], [15, 12, 1.6], { canto: 1 })); m.caja('#2c4254', [64, 42, 0], [6, 15, 38], { canto: 2 }); m.acabado(0, 0.7);
  for (let i = 0; i < 6; i++) lados((s) => { for (const q of [-4, 3]) m.caja('#8b979e', [-52 + i * 20 + q, 41, s * 25.4], [1.8, 15, 1.4], { canto: 0.4 }); }); lados((s) => m.caja('#8b979e', [-20, 13, s * 25], [60, 14, 2.4], { canto: 1 }));
  m.placa('#6d7880', [92, 13, 0], [[-26, 9], [0, 14], [26, 9], [28, -9], [-28, -9]], 7, { r: [0, PI / 2, 0] }); for (const z of [-18, -6, 6, 18]) m.cil(METAL, [99, 12, z], 0.3, 3, 14, { r: [0, 0, -PI / 2], nu: 7 });
  for (const x of [-42, 46]) lados((s) => { m.acabado(0, 0.3); m.cil('#28242c', [x, 11, s * 23], 12.5, 12.5, 9, { r: [PI / 2, 0, 0], nu: 16 }); m.cil(METAL, [x, 11, s * 28], 6, 6, 2, { r: [PI / 2, 0, 0], nu: 12 }); }); m.acabado(1, 0); lados((s) => m.elip('#fff2b0', [85.4, 26, s * 14], [2, 4.4, 4.4]));
  m.acabado(0, 0.2); m.caja('#8a5a35', [-30, 61, 4], [34, 13, 24], { canto: 2, r: [0, 0.1, 0] }); m.caja('#57b85a', [6, 60, -4], [24, 10, 20], { canto: 3 }); m.toro('#2e2a33', [34, 59, 0], 11, 4.6, { r: [PI / 2, 0, 0], nu: 14 }); m.tubo('#c9b48b', [[-46, 56, 18], [-30, 70, 6], [-14, 56, -12]], 1, { nu: 5 });
});
/* ---------- Productos propios; los demás salen de `js/arte/objetos.js` ---------- */
export const PRODUCTO = {
  huevo: hacer((m) => { m.acabado(0, 0.1); lados((s) => { m.caja(TABLA, [0, 4, s * 9], [20, 8, 1.8], { canto: 0.5 }); m.caja(MADERA, [s * 9.4, 4, 0], [1.8, 8, 17], { canto: 0.5 }); }); m.caja('#7a4e2c', [0, 0.8, 0], [19, 1.6, 18], { canto: 0.4 }); for (const x of [-4.4, 4.4]) for (const z of [-4.2, 4.2]) m.elip('#fffaf0', [x, 6.6, z], [4, 4.8, 4], { nu: 9, nv: 6, lustre: 0.5 }); }, 0.7, { sombra: 0 }),
  chatarra: hacer((m) => { m.acabado(0, 0.7); m.toro(METAL, [-3, 4, 2], 5, 2, { r: [PI / 2 - 0.2, 0, 0], nu: 12 }); m.caja('#c4552f', [4, 4, -4], [11, 7, 8], { r: [0.2, 0.5, 0.1], canto: 1 }); m.cil('#8b979e', [3, 8, 4], 2.2, 2.2, 17, { r: [0, 0.5, PI / 2], nu: 8 }); m.caja(OXIDO, [-3, 7, -4], [14, 2.4, 4], { r: [0.1, -0.5, 0.15], canto: 0.6 }); }, 0.7, { sombra: 0 })
};
