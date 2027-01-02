// Torres de «Bastión» y lo que disparan. Base fija y cabeza que gira hacia el blanco.
// etapa: 1 (niveles 1 y 2), 2 (3 y 4), 3 (5), 4 (6 y 7, ya con rama), 5 (8, la maestría).
import { modelo, dado, tono, H, TAU, lados, usa, bloque, prisma, roca, almenas, ronda, pendon, tapiz, llama, brasero, cristal, ventana, techo, barril, cajon, calavera, RAMA, ORO, HIERRO, ACERO, MADERA, MADERA2, PIEDRA, PIEDRA2, AZUL, CUERO, HUESOS } from './taller.js';
import { gente, arco, capucha, capa, yelmo } from './gente.js';
const { sin, cos, PI, abs } = Math;

export const etapa = (n) => (n <= 2 ? 1 : n <= 4 ? 2 : n === 5 ? 3 : n <= 7 ? 4 : 5);
/** Altura a la que va la cabeza de cada torre. */
export const altoCabeza = (tipo, e) => ({ arqueros: 39 + e * 4, catapulta: 9 + e * 2, magos: 52 + e * 5, ballesta: 27 + e * 4, santuario: 0 })[tipo];

/** Cimiento: zócalo de piedra, tierra removida y piedras sueltas. */
function cimiento(m, e, r = 27) {
  usa(m, 'piedra'); prisma(m, e >= 3 ? PIEDRA : PIEDRA2, [0, 0, 0], [[0, 5], [r - 1.4, 5], [r, 3.8], [r + 2, -1], [0, -1]], 12);
  const q = dado(r + e); for (let i = 0; i < 7; i++) { const a = i * 0.9 + q(), d = r + 1.5 + q() * 2; usa(m, 'roca'); roca(m, i % 2 ? PIEDRA2 : PIEDRA, [sin(a) * d, 0.6, cos(a) * d], 2 + q() * 1.8, i + 3, { nu: 5, nv: 3 }); }
  if (e < 3) m.hojas(Array.from({ length: 14 }, (_, i) => { const a = i * 2.4 + q(), d = r + 1 + q() * 3; return [[sin(a) * d, -0.5, cos(a) * d], [sin(a) * 0.35, 0.93, cos(a) * 0.35], [sin(a), 0.6, cos(a)], 4 + q() * 3, 1.6, q() < 0.5 ? '#6fa33e' : '#8dbb4c']; }));
}
/** Marcas de la rama alrededor de la torre: fuego, hielo, veneno... Crecen en la maestría. */
function sello(m, rama, y, r, e) {
  const c = RAMA[rama], n = e === 5 ? 6 : 3, q = dado(7);
  ronda(n, r, (x, z, a, i) => {
    if (rama === 'fuego' || rama === 'brea') brasero(m, x, y + 1, z, 1.05);
    else if (rama === 'hielo') { cristal(m, c, [x, y + 4, z], 0.95, [0.16 * cos(a), 0, -0.16 * sin(a)]); cristal(m, c, [x + 2.6, y + 1.6, z + 1], 0.5, [0.3, 0, -0.3]); }
    else if (rama === 'rayo') { usa(m, 'metal'); m.cil('#c77b3e', [x, y + 4, z], 0.9, 1.5, 9, { nu: 6 }); for (let k = 0; k < 3; k++) m.toro('#e09a52', [x, y + 2 + k * 2.3, z], 2.1, 0.6, { r: [PI / 2, 0, 0], nu: 8, nv: 4 }); usa(m, 'luz'); m.elip('#d8f2ff', [x, y + 10, z], [1.9, 1.9, 1.9], { nu: 7, nv: 5 }); }
    else if (rama === 'arcano') cristal(m, c, [x, y + 5, z], 0.85);
    else if (rama === 'vigia') { usa(m, 'oro'); m.toro(ORO, [x, y + 5, z], 3, 0.7, { r: [0, a, 0], nu: 10, nv: 4 }); usa(m, 'cristal'); m.elip(c, [x, y + 5, z], [2.3, 2.3, 1], { r: [0, a, 0], nu: 8, nv: 5 }); usa(m, 'oro'); m.cil(ORO, [x, y, z], 0.7, 1.2, 4, { nu: 5 }); }
    else if (rama === 'veneno') { usa(m, 'madera'); m.cil(MADERA2, [x, y + 1, z], 3.6, 3, 5, { nu: 8 }); usa(m, 'brasa'); m.elip(c, [x, y + 3.6, z], [3, 1.5, 3], { nu: 8, nv: 4 }); for (let k = 0; k < 3; k++) m.elip('#d6ff8a', [x + (q() - 0.5) * 4, y + 4.6 + q(), z + (q() - 0.5) * 4], [0.9, 0.9, 0.9], { nu: 5, nv: 4 }); }
    else if (rama === 'maldicion') calavera(m, [x, y + 3, z], 0.85, a, '#ff8ac4');
    else if (rama === 'metralla') { usa(m, 'metal'); m.elip('#5a5560', [x, y + 2.6, z], [3, 3, 3], { nu: 8, nv: 6 }); for (let k = 0; k < 7; k++) { const b = k * 2.4, h = 1 - (k + 0.5) / 4; const s = Math.sqrt(Math.max(0, 1 - h * h)); m.tubo(c, [[x + sin(b) * s * 2.4, y + 2.6 + h * 2.4, z + cos(b) * s * 2.4], [x + sin(b) * s * 5, y + 2.6 + h * 5, z + cos(b) * s * 5]], [1, 0.1], { nu: 4, n: 1 }); } }
    else if (rama === 'sismica') { usa(m, 'roca'); roca(m, '#8a6a4c', [x, y + 2.4, z], 4.2, i + 2); usa(m, 'luz'); m.tubo('#ffb25a', [[x + sin(a) * 3.6 - 1.6, y + 1, z + cos(a) * 3.6], [x + sin(a) * 4, y + 3, z + cos(a) * 4], [x + sin(a) * 3.4 + 1.4, y + 5, z + cos(a) * 3.4]], 0.5, { nu: 4, n: 2 }); }
    else if (rama === 'tesoro') { usa(m, 'oro'); for (let k = 0; k < 3 + (i % 2); k++) m.cil(k % 2 ? '#ffe08a' : ORO, [x + (k % 2) * 0.5, y + k * 1.6, z], 3.4, 3.4, 1.5, { nu: 9 }); m.cil(ORO, [x + cos(a) * 4, y + 0.3, z - sin(a) * 4], 2.8, 2.8, 1.4, { nu: 8 }); }
    else if (rama === 'guerra') { usa(m, 'metal'); m.placa(ACERO, [x, y + 9, z], [[0, 9], [1.7, 6], [1.5, -5], [-1.5, -5], [-1.7, 6]], 0.9, { r: [PI, a, 0] }); usa(m, 'oro'); bloque(m, ORO, [x, y + 14.4, z], [6.4, 1.4, 1.8], { r: [0, a, 0] }); m.elip('#d8323c', [x, y + 19, z], [1.3, 1.3, 1.3], { nu: 6, nv: 4 }); usa(m, 'cuero'); m.cil(CUERO, [x, y + 16.8, z], 0.8, 0.8, 4, { nu: 5 }); }
    else if (rama === 'gigantes') { usa(m, 'hueso'); m.tubo(HUESOS, [[x, y, z], [x * 1.16, y + 6, z * 1.16], [x * 1.05, y + 13, z * 1.05]], [2, 1.5, 0.2], { nu: 6, n: 4 }); usa(m, 'metal'); m.cil(c, [x, y + 0.6, z], 2.5, 2.7, 2.6, { nu: 7 }); }
    else { usa(m, 'madera'); m.cil(MADERA2, [x, y + 6, z], 0.7, 0.7, 16, { nu: 5 }); usa(m, 'metal'); m.cil(c, [x, y + 16, z], 0, 1.8, 6, { nu: 5 }); usa(m, 'tela'); m.elip(c, [x, y + 12, z], [1.5, 0.9, 1.5], { nu: 6, nv: 4 }); }
  }, 0.5);
  usa(m, 'liso');
}
/** Carámbanos o goteras bajo un alero. */
function colgantes(m, y, r, n, col, mat, l = 7) { const q = dado(n); usa(m, mat); ronda(n, r, (x, z) => { const k = l * (0.6 + q() * 0.7); m.torno([tono(col, 0.35), col], [x, y, z], [[0, 0.6], [1.5, 0], [0.9, -k * 0.5], [0, -k]], { nu: 5 }); }, 0.2); }
/** Enredadera que sube por un muro. */
function enredadera(m, r0, r1, y0, y1, a0, semilla) { const q = dado(semilla), pts = [], l = []; for (let i = 0; i <= 5; i++) { const k = i / 5, a = a0 + sin(k * 5 + semilla) * 0.35 + k * 0.5, r = r0 + (r1 - r0) * k + 0.8; pts.push([sin(a) * r, y0 + (y1 - y0) * k, cos(a) * r]); for (let j = 0; j < 4; j++) { const b = a + (q() - 0.5) * 0.5; l.push([[sin(b) * (r + 0.3), y0 + (y1 - y0) * k + (q() - 0.5) * 6, cos(b) * (r + 0.3)], [cos(b) * (q() - 0.5), -0.8, -sin(b) * (q() - 0.5)], [sin(b), 0.3, cos(b)], 4.4, 3.2, q() < 0.5 ? '#5f9a34' : '#8cc94a']); } } usa(m, 'madera'); m.tubo('#4c6a30', pts, [1.3, 1, 0.5], { nu: 5, n: 8 }); m.hojas(l); }

const BASE = {
  arqueros(m, e, rama, col) {
    const alto = 36 + e * 4, pal = e >= 3 ? '#cbc6ba' : PIEDRA;
    if (e === 1) {
      usa(m, 'madera'); ronda(4, 1, (x, z) => { m.tubo(MADERA, [[x * 21, 3, z * 21], [x * 17, alto, z * 17]], [2.6, 2.3], { nu: 7, n: 2 }); }, PI / 4);
      for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, b = a + PI / 2, P = (q, y, r) => [sin(q) * r, y, cos(q) * r]; for (const [y0, y1, r0, r1] of [[7, 21, 20.4, 19], [22, 36, 18.8, 17.5]]) { m.tubo(MADERA2, [P(a, y0, r0), P(b, y1, r1)], 1.2, { nu: 5, n: 1 }); m.tubo(MADERA2, [P(b, y0, r0), P(a, y1, r1)], 1.2, { nu: 5, n: 1 }); } m.tubo(MADERA, [P(a, 21.5, 19), P(b, 21.5, 19)], 1.5, { nu: 5, n: 1 }); }
      usa(m, 'tablon'); prisma(m, '#8c5a34', [0, 4, 0], [[0, 17], [9, 17], [10.5, 0], [0, 0]], 4); // caseta entre las patas
      usa(m, 'madera'); lados((s) => m.tubo(MADERA2, [[s * 3.4, 4, 21], [s * 3.4, alto + 1, 16.5]], 0.9, { nu: 5, n: 1 })); for (let i = 0; i < 7; i++) m.tubo(MADERA, [[-3.6, 8 + i * 4.8, 20.6 - i * 0.63], [3.6, 8 + i * 4.8, 20.6 - i * 0.63]], 0.7, { nu: 4, n: 1 });
      usa(m, 'tablon', false, 0.9); prisma(m, MADERA, [0, alto - 2, 0], [[0, 5], [21, 5], [21.6, 4], [20, 0], [0, 0]], 8);
      usa(m, 'madera'); ronda(16, 20, (x, z, a, i) => { if (i !== 0) m.cil(i % 2 ? MADERA : '#8c5a34', [x, alto + 7, z], 0.4, 2, 10 + (i % 3), { nu: 5 }); }); usa(m, 'cuero'); m.toro('#d8c08a', [0, alto + 6, 0], 21.3, 0.7, { r: [PI / 2, 0, 0], nu: 18, nv: 4, arco: 1 });
      cajon(m, -14, 5, 15, 0.8, 0.4); pendon(m, -15, alto + 14, -12, '#c23a3a', 13, '#f0dcae');
      return;
    }
    usa(m, 'piedra'); const r0 = 19 + (e >= 3 ? 1 : 0); m.torno(pal, [0, 4, 0], [[16 + e * 0.3, alto - 9], [16.4, alto * 0.5], [r0, 3], [r0 + 2, 0]], { nu: 16 });
    if (e === 2) { // sobre la piedra, la galería de madera
      usa(m, 'tablon'); prisma(m, '#9c6a3e', [0, alto - 14, 0], [[19.6, 13], [18.4, 0], [0, 0]], 8); usa(m, 'madera'); ronda(8, 19.2, (x, z) => m.tubo(MADERA2, [[x * 0.84, alto - 18, z * 0.84], [x, alto - 11, z], [x * 1.03, alto, z * 1.03]], 1.5, { nu: 5, n: 2 }), PI / 8);
      prisma(m, MADERA2, [0, alto - 2, 0], [[0, 5], [21, 5], [21.6, 4], [20, 0], [0, 0]], 8); usa(m, 'tablon', false, 0.7); ronda(8, 20, (x, z, a) => bloque(m, MADERA, [x, alto + 6.5, z], [10.4, 7.6, 2.4], { r: [0, a, 0] }));
    } else {
      usa(m, 'roca'); ronda(12, 17.4, (x, z, a) => { bloque(m, PIEDRA2, [x, alto - 5.4, z], [3.4, 5, 5], { r: [0, a, 0] }); }); usa(m, 'piedra'); prisma(m, pal, [0, alto - 3, 0], [[0, 6], [21, 6], [21.6, 5], [20.6, 0], [0, 0]], 12); almenas(m, pal, alto + 6.4, 20, 9);
      usa(m, 'roca'); m.torno(PIEDRA2, [0, alto * 0.56, 0], [[16, 1.6], [17.8, 1.2], [17.8, -1.2], [16, -1.6]], { nu: 16 }); ronda(4, 19, (x, z, a) => { usa(m, 'piedra'); bloque(m, pal, [x, 13, z], [6, 19, 6], { r: [0, a, 0], b: 1.6 }); }, PI / 4);
    }
    usa(m, 'tablon'); m.en({ p: [0, 12, e >= 3 ? 18.4 : 17.6] }, () => { m.placa('#7a4c2c', [0, 0, 0], [[0, 8], [4.6, 6], [5.4, 2], [5.4, -8], [-5.4, -8], [-5.4, 2], [-4.6, 6]], 2); usa(m, 'metal'); for (const y of [-4, 3]) bloque(m, HIERRO, [0, y, 1.2], [10, 1.2, 0.8]); m.elip(ORO, [3.2, -1, 1.6], [0.8, 0.8, 0.6], { nu: 5, nv: 4 }); });
    for (const a of [1.15, -1.15, PI]) ventana(m, alto * 0.62, 16.6, a, 0.8, rama === 'fuego' ? '#ffae4a' : rama === 'hielo' ? '#c8f4ff' : rama === 'veneno' ? '#d4ff8a' : '#ffe08a');
    if (e >= 3) for (const a of [0, 2.2, -2.2]) tapiz(m, alto * 0.66 + 1, 17.9, a, rama ? tono(col, -0.38) : AZUL, 0.9, rama ? tono(col, 0.3) : ORO);
    if (!rama) { pendon(m, -16, alto + 14, -12, AZUL); return; }
    if (rama === 'hielo') { colgantes(m, alto - 3, 20.4, 16, '#bdeeff', 'cristal', 8); usa(m, 'pintado'); ronda(9, 20, (x, z, a) => m.elip('#f4fbff', [x, alto + 10.4, z], [3.4, 1.3, 2.4], { r: [0, a, 0], nu: 6, nv: 4 }), PI / 9); ronda(5, 25, (x, z, a) => cristal(m, '#8fe0ff', [x, 5, z], 0.9, [0.25 * cos(a), 0, -0.25 * sin(a)]), 0.4); }
    if (rama === 'veneno') { for (let i = 0; i < 4; i++) enredadera(m, 20, 17, 4, alto - 6, i * 1.57 + 0.75, i + 2); colgantes(m, alto - 3, 20.4, 9, '#9be34a', 'brasa', 7); }
    if (rama === 'fuego') { usa(m, 'luz'); const q = dado(3); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.35; m.tubo('#ff7a2a', [[sin(a) * 18.4, 8 + q() * 4, cos(a) * 18.4], [sin(a + 0.1) * 17.3, 15 + q() * 4, cos(a + 0.1) * 17.3], [sin(a - 0.05) * 16.9, 23 + q() * 4, cos(a - 0.05) * 16.9]], [0.9, 0.6, 0.1], { nu: 4, n: 3 }); } ronda(3, 17, (x, z) => m.elip('#ffb04a', [x, 6, z], [2, 1, 2], { nu: 5, nv: 3 })); }
    sello(m, rama, alto + (rama === 'fuego' ? 9 : 5), rama === 'fuego' ? 21 : 18.6, e); pendon(m, -17, alto + 15, -13, tono(col, -0.15), 17, '#fff0c8');
    if (e === 5) { usa(m, 'oro'); m.torno(ORO, [0, alto + 2.6, 0], [[20.6, 0.9], [22.3, 0.7], [22.3, -0.7], [20.6, -0.9]], { nu: 24 }); m.torno(ORO, [0, 9, 0], [[20, 0.9], [21.8, 0.6], [21.8, -0.6], [20, -0.9]], { nu: 20 }); }
  },
  catapulta(m, e, rama, col) {
    const alto = 8 + e * 2;
    if (e === 1) { usa(m, 'tablon'); prisma(m, '#a87244', [0, 4, 0], [[0, alto - 3], [25, alto - 3], [25.6, alto - 4], [26, 0]], 8); usa(m, 'madera'); ronda(8, 25.4, (x, z) => m.cil(MADERA2, [x, alto - 1.6, z], 1.9, 2.2, 11, { nu: 6 }), PI / 8); }
    else {
      usa(m, 'piedra'); prisma(m, e >= 3 ? '#cbc6ba' : PIEDRA, [0, 4, 0], [[0, alto - 3], [25, alto - 3], [25.8, alto - 4.2], [27, 0]], 12); usa(m, 'tablon', false, 1.1); m.cil('#9a683e', [0, alto + 1.2, 0], 19, 19, 1.4, { nu: 16 });
      usa(m, 'metal'); m.torno(HIERRO, [0, alto + 1.4, 0], [[18.6, 1], [20.4, 0.9], [20.4, -0.9], [18.6, -1]], { nu: 20 }); if (e >= 3) { almenas(m, '#cbc6ba', alto + 4.6, 24, 11, 0.85); usa(m, 'roca'); ronda(6, 26, (x, z, a) => bloque(m, PIEDRA2, [x, 5.6, z], [7, 11, 4.4], { r: [0, a, 0] })); }
    }
    // munición
    usa(m, 'roca'); for (const [x, y, z, r, i] of [[-17, 4, 13, 4.6, 1], [-10, 4, 18, 4.4, 2], [-13.6, 9.6, 15.6, 4.2, 3], [-19, 3, 6, 3.4, 4]]) roca(m, rama === 'sismica' ? '#9a7654' : i % 2 ? PIEDRA2 : PIEDRA, [x, alto + y - 2, z], r, i, { achata: 0.95 });
    if (e >= 2) barril(m, 17, alto + 1.6, 12, 0.95); else { usa(m, 'cuero'); for (let i = 0; i < 3; i++) m.toro('#d8c08a', [17, alto + 1.8 + i * 1.3, 12], 3.2, 0.8, { r: [PI / 2, 0, 0], nu: 10, nv: 4 }); }
    if (e >= 3) cajon(m, 18, alto + 1.4, -3, 0.75, 0.3);
    if (rama === 'brea') { usa(m, 'metal'); m.torno('#3c3844', [-4, alto + 1, 19], [[5, 6.6], [5.8, 6.6], [6, 3], [3.4, 0], [0, 0]], { nu: 10 }); usa(m, 'liso'); m.acabado(0, 1); m.elip('#1b1416', [-4, alto + 6.6, 19], [5, 1.3, 5], { nu: 9, nv: 4 }); usa(m, 'luz'); for (const [x, z] of [[-6, 18], [-2.6, 20.4], [-3, 17]]) m.elip('#ff8a3a', [x, alto + 7.5, z], [1, 0.7, 1], { nu: 5, nv: 3 }); }
    if (rama === 'metralla') { barril(m, 9, alto + 1.6, 19, 1, '#8a4a3a'); usa(m, 'metal'); for (let i = 0; i < 6; i++) m.cil(i % 2 ? RAMA.metralla : HIERRO, [9 + sin(i) * 2.2, alto + 12 + (i % 3), 19 + cos(i) * 2.2], 0.1, 0.9, 6, { nu: 4, r: [cos(i) * 0.4, 0, -sin(i) * 0.4] }); }
    if (rama === 'sismica') { usa(m, 'luz'); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; m.tubo('#ffb25a', [[sin(a) * 27.3, 5, cos(a) * 27.3], [sin(a + 0.08) * 26.8, 9, cos(a + 0.08) * 26.8], [sin(a - 0.04) * 26.3, 13, cos(a - 0.04) * 26.3]], [0.8, 0.6, 0.2], { nu: 4, n: 2 }); } }
    if (rama) { sello(m, rama, alto + (e === 5 ? 3 : 4), 24, e); pendon(m, 18, alto + 13, -15, tono(col, -0.1), 15, '#fff0c8'); } else if (e > 1) pendon(m, 18, alto + 13, -15, AZUL, 13);
    if (e === 5) { usa(m, 'oro'); m.torno(ORO, [0, alto + 0.4, 0], [[25, 0.8], [26.8, 0.6], [26.8, -0.8], [25, -1]], { nu: 24 }); }
  },
  magos(m, e, rama, col) {
    const alto = 38 + e * 5, muro = e > 1 ? '#a39fc4' : '#aeaabf', filo = '#6c66a0', runa = rama ? col : '#9fb8ff';
    usa(m, 'piedra'); m.torno(muro, [0, 4, 0], [[10.6, alto - 6], [11.2, alto * 0.62], [13.4, alto * 0.32], [18, 3], [20, 0]], { nu: 14, suave: 7 });
    usa(m, 'roca'); ronda(5, 18, (x, z, a) => m.tubo(filo, [[x * 1.2, 2, z * 1.2], [x * 0.98, 12, z * 0.98], [x * 0.66, 24, z * 0.66]], [3.2, 2.4, 0.5], { nu: 6, n: 4 }), 0.63); // contrafuertes como garras
    usa(m, 'roca'); ronda(8, 11.6, (x, z, a) => bloque(m, filo, [x * 1.1, alto - 6, z * 1.1], [3, 5, 5.6], { r: [0, a, 0] })); usa(m, 'piedra'); prisma(m, tono(filo, 0.12), [0, alto - 4, 0], [[0, 6], [17, 6], [17.6, 5], [14, 0], [0, 0]], 8);
    usa(m, e >= 3 ? 'oro' : 'roca'); m.torno(e >= 3 ? ORO : filo, [0, alto + 1.4, 0], [[15, 1.4], [18.4, 1.2], [18.4, -0.8], [15, -1]], { nu: 16 }); m.torno(e >= 3 ? ORO : filo, [0, alto * 0.42, 0], [[12, 1.2], [14.3, 1], [14.6, -1], [12, -1.2]], { nu: 14 });
    for (const a of [0, 2.1, 4.2]) ventana(m, alto * 0.62, 12.2, a + 0.35, 0.85, rama ? tono(col, 0.45) : '#ffe7a0', filo);
    usa(m, 'tablon'); m.en({ p: [0, 11.6, 17.4], r: [-0.16, 0, 0] }, () => m.placa('#6a4630', [0, 0, 0], [[0, 8], [3.6, 5], [4.6, 1], [4.6, -7], [-4.6, -7], [-4.6, 1], [-3.6, 5]], 2));
    usa(m, 'luz'); ronda(e >= 3 ? 7 : 4, 1, (x, z, a, i) => { const y = 21 + (i % 2) * 2.4, r = 14.9 - (i % 2) * 0.5; m.placa(runa, [x * r, y, z * r], i % 3 === 0 ? [[0, 2.4], [1.6, 0], [0, -2.4], [-1.6, 0]] : i % 3 === 1 ? [[-0.5, 2.4], [0.5, 2.4], [0.5, -2.4], [-0.5, -2.4]] : [[0, 2.2], [1.8, -1.6], [-1.8, -1.6]], 0.7, { r: [-0.14, a, 0] }); }, 0.7);
    if (e >= 2) { const x = 13.5, z = -7; usa(m, 'roca'); m.torno(filo, [x, alto * 0.52, z], [[4.6, 5], [4.4, 0], [0.4, -8]], { nu: 8 }); usa(m, 'piedra', false, 0.7); m.cil(muro, [x, alto * 0.52 + 9, z], 5, 4.8, 10, { nu: 9 }); techo(m, rama ? tono(col, -0.35) : '#4a4690', [x, alto * 0.52 + 14, z], 5.6, 15, { nu: 9 }); usa(m, 'luz'); m.placa('#ffe7a0', [x + 1.4, alto * 0.52 + 9.6, z + 4.6], [[0, 2.6], [1.3, 1], [1.3, -2.4], [-1.3, -2.4], [-1.3, 1]], 0.9, { r: [0, 0.3, 0] }); }
    const n = e >= 3 ? 6 : 3; ronda(n, 1, (x, z) => { usa(m, e >= 3 ? 'oro' : 'roca'); m.tubo(e >= 3 ? ORO : filo, [[x * 15, alto, z * 15], [x * 18.4, alto + 8, z * 18.4], [x * 16, alto + 17, z * 16], [x * 9, alto + 22 + e, z * 9]], [2.7, 2.3, 1.6, 0.4], { nu: 6, n: 7 }); if (e >= 3) { usa(m, 'cristal'); m.elip(runa, [x * 18.8, alto + 8, z * 18.8], [1.5, 2, 1.5], { nu: 6, nv: 4 }); } });
    if (rama === 'rayo') { usa(m, 'metal'); ronda(3, 20, (x, z) => { m.tubo('#c77b3e', [[x * 1.2, 4, z * 1.2], [x * 0.9, 22, z * 0.9], [x * 0.84, alto, z * 0.84]], 0.9, { nu: 5, n: 4 }); }, 1.1); }
    if (rama === 'arcano') { usa(m, 'cuero'); for (const [x, y, z, c, a] of [[21, 6.4, 9, '#8a3a5a', 0.3], [21.4, 8.6, 9, '#3a5a8a', 0.7], [21, 10.8, 9.2, '#4a7a4a', 0.1]]) bloque(m, c, [x, y, z], [7, 2, 5], { r: [0, a, 0] }); ronda(4, 24, (x, z, a) => cristal(m, '#c07cff', [x, 6, z], 0.9, [0.2 * cos(a), 0, -0.2 * sin(a)]), 2.4); }
    if (rama === 'maldicion') { usa(m, 'madera'); for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, pts = []; for (let k = 0; k <= 4; k++) pts.push([sin(a + k * 0.28) * (21 - k * 2.2), 3 + k * 8, cos(a + k * 0.28) * (21 - k * 2.2)]); m.tubo('#5a2a4a', pts, [2, 1.6, 1.2, 0.8, 0.2], { nu: 5, n: 7 }); for (let k = 1; k < 4; k++) { const p = pts[k]; m.tubo('#8a4a70', [p, [p[0] * 1.24, p[1] + 3, p[2] * 1.24]], [0.9, 0.1], { nu: 4, n: 1 }); } } calavera(m, [0, alto * 0.42 + 2, 15], 1.1, 0, '#ff8ac4'); }
    if (rama) sello(m, rama, alto + 1.6, rama === 'maldicion' ? 15.6 : 14.4, e);
    if (e === 5) { usa(m, 'oro'); m.torno(ORO, [0, 9, 0], [[17, 1], [19.4, 0.7], [19.8, -0.7], [17, -1]], { nu: 16 }); }
  },
  ballesta(m, e, rama, col) {
    const alto = 24 + e * 4, pal = e >= 3 ? '#cbc6ba' : PIEDRA;
    if (e === 1) {
      usa(m, 'tablon'); prisma(m, '#a87244', [0, 4, 0], [[19, alto - 5], [22.4, 0], [0, 0]], 8); usa(m, 'madera'); ronda(8, 1, (x, z) => m.tubo(MADERA2, [[x * 24, 4, z * 24], [x * 20, alto, z * 20]], [2.4, 2], { nu: 6, n: 1 })); m.torno(MADERA2, [0, 14, 0], [[19, 1.4], [22.8, 1.2], [23, -1.2], [19, -1.4]], { nu: 8 });
      usa(m, 'tablon', false, 0.9); prisma(m, '#8c5a34', [0, alto - 2, 0], [[0, 5], [22.4, 5], [23, 4], [20, 0], [0, 0]], 8); usa(m, 'tela'); ronda(9, 20, (x, z, a, i) => { if (i % 3) m.elip(i % 2 ? '#cdb68a' : '#bca478', [x, alto + 5, z], [4.8, 2.4, 2.8], { r: [0, a, 0], nu: 7, nv: 5, cubo: 0.8 }); });
    } else {
      usa(m, 'piedra'); prisma(m, pal, [0, 4, 0], [[19.4, alto - 5], [20.6, alto * 0.3], [24, 0]], 8); usa(m, 'roca'); ronda(8, 21.8, (x, z, a) => { m.tubo(tono(pal, 0.1), [[x * 1.12, 2, z * 1.12], [x * 0.98, 12, z * 0.98], [x * 0.9, alto * 0.72, z * 0.9]], [3.6, 2.6, 1], { nu: 5, n: 2 }); });
      usa(m, 'roca'); ronda(8, 19.8, (x, z, a) => bloque(m, PIEDRA2, [x, alto - 4.4, z], [4, 4.4, 5.4], { r: [0, a, 0] }), PI / 8); usa(m, 'piedra'); prisma(m, pal, [0, alto - 2, 0], [[0, 5], [22.6, 5], [23.2, 4], [21.6, 0], [0, 0]], 8); if (e >= 3) almenas(m, pal, alto + 6, 21.2, 8, 0.95);
      usa(m, 'metal'); m.torno(HIERRO, [0, alto + 3.4, 0], [[12, 0.8], [14.6, 0.8], [14.8, -0.6], [12, -0.6]], { nu: 20 });
    }
    usa(m, 'tablon'); m.en({ p: [0, 12, 21.6], r: [-0.1, 0, 0] }, () => { m.placa('#7a4c2c', [0, 0, 0], [[0, 7.4], [4.8, 6], [5.6, 2], [5.6, -8], [-5.6, -8], [-5.6, 2], [-4.8, 6]], 2); usa(m, 'metal'); for (const y of [-4, 3]) bloque(m, HIERRO, [0, y, 1.2], [10.4, 1.2, 0.8]); });
    // escudos en los muros
    if (e >= 2) for (const a of [PI / 4, -PI / 4, 3 * PI / 4, -3 * PI / 4]) m.en({ p: [sin(a) * 21, alto * 0.6, cos(a) * 21], r: [-0.1, a, 0] }, () => { usa(m, 'metal'); m.cil(HIERRO, [0, 0, 0], 5.6, 5.6, 1.6, { r: [PI / 2, 0, 0], nu: 12 }); usa(m, 'pintado'); m.cil(rama ? tono(col, -0.3) : AZUL, [0, 0, 0.7], 4.5, 4.5, 1.4, { r: [PI / 2, 0, 0], nu: 12 }); usa(m, 'oro'); m.elip(ORO, [0, 0, 1.4], [1.6, 1.6, 1.3], { nu: 7, nv: 5 }); });
    if (rama === 'gigantes') { calavera(m, [0, alto - 1, 22], 1.9, 0); for (const s of [-1, 1]) { usa(m, 'hueso'); m.tubo(HUESOS, [[s * 6, alto + 2, 22], [s * 12, alto + 4, 24], [s * 13, alto + 11, 24]], [2.2, 1.7, 0.2], { nu: 6, n: 5 }); } }
    if (rama === 'lanza') { usa(m, 'madera'); for (let i = 0; i < 4; i++) { m.cil(MADERA, [19 + i * 1.3, 20, 11 - i * 3], 0.7, 0.7, 34, { nu: 5, r: [0, 0, 0.14] }); } usa(m, 'metal'); for (let i = 0; i < 4; i++) m.cil(ACERO, [16.4 + i * 1.3, 39, 11 - i * 3], 0, 1.7, 7, { nu: 5, r: [0, 0, 0.14] }); }
    if (rama === 'rafaga') { cajon(m, 18, 5, 14, 1, 0.5); usa(m, 'madera'); for (let i = 0; i < 6; i++) m.cil('#d8c9a0', [16 + (i % 3) * 2, 15, 12.6 + (i > 2 ? 2.6 : 0)], 0.5, 0.5, 9, { nu: 4, r: [0.1 * (i - 2), 0, 0.06 * i] }); usa(m, 'tela'); for (let i = 0; i < 6; i++) m.elip('#ffcf4a', [16 + (i % 3) * 2 - 0.3 * i, 19.4, 12.6 + (i > 2 ? 2.6 : 0) + 0.4 * (i - 2)], [1, 1.9, 0.5], { nu: 5, nv: 4 }); }
    if (rama) { sello(m, rama, alto + 3, 21, e); pendon(m, -17, alto + 15, -14, tono(col, -0.15), 16, '#fff0c8'); } else if (e > 1) pendon(m, -17, alto + 13, -14, AZUL);
    if (e === 5) { usa(m, 'oro'); m.torno(ORO, [0, alto + 1.6, 0], [[21, 0.9], [24.2, 0.8], [24.2, -0.8], [21, -0.9]], { nu: 8, r: [0, PI / 8, 0] }); }
  },
  santuario(m, e, rama, col) {
    const alto = 20 + e * 3, marmol = '#ece5d6', te = rama ? tono(col, rama === 'vigia' ? -0.3 : -0.2) : AZUL, y1 = 13 + alto;
    usa(m, 'piedra'); prisma(m, '#d6cebd', [0, 4, 0], [[0, 3], [23.4, 3], [24, 2], [25, 0]], 6); prisma(m, '#e2dac9', [0, 7, 0], [[0, 3], [20, 3], [20.6, 2], [21.6, 0]], 6);
    usa(m, 'roca'); for (let i = 0; i < 3; i++) bloque(m, '#d6cebd', [0, 3 + i * 2, 25 - i * 2.4], [14 - i * 1.4, 2.6, 4]); // escalones
    usa(m, 'pintado'); ronda(6, 16.6, (x, z, a) => { m.torno(marmol, [x, 10, z], [[3.6, alto + 0.4], [3.6, alto - 1], [2.3, alto - 2.6], [2.5, alto * 0.45], [2.7, 2.8], [3.7, 1.2], [3.7, 0]], { nu: 8 }); });
    if (e >= 2) { usa(m, 'oro'); ronda(6, 16.6, (x, z) => m.torno(ORO, [x, 9 + alto, z], [[2.5, 0.9], [4, 0.9], [4, -0.3], [2.5, -0.9]], { nu: 8 })); }
    usa(m, 'piedra'); prisma(m, '#e2dac9', [0, 10 + alto, 0], [[0, 3.4], [20.8, 3.4], [21.4, 2.6], [20, 0], [0, 0]], 6);
    const hT = 22 + e * 3; if (e < 3) techo(m, te, [0, y1, 0], 20.4, hT, { nu: 12 });
    else { usa(m, 'roca'); m.cil(marmol, [0, y1 + 2.4, 0], 14.6, 15.4, 5.4, { nu: 14 }); ronda(8, 14.6, (x, z, a) => { usa(m, 'luz'); m.placa(rama ? tono(col, 0.5) : '#ffe7a0', [x * 1.02, y1 + 2.4, z * 1.02], [[0, 2], [1, 0.8], [1, -1.8], [-1, -1.8], [-1, 0.8]], 0.8, { r: [0, a, 0] }); }); usa(m, 'teja'); m.torno([tono(te, 0.15), tono(te, -0.05)], [0, y1 + 5, 0], [[1, hT - 7], [5.6, hT - 9.4], [11, hT - 15], [14.6, 4], [16.4, 0]], { nu: 16, suave: 7 }); usa(m, 'oro'); ronda(8, 1, (x, z) => m.tubo(ORO, [[x * 16, y1 + 5, z * 16], [x * 14.8, y1 + 9.4, z * 14.8], [x * 11, y1 + hT - 9.6, z * 11], [x * 5.4, y1 + hT - 4, z * 5.4]], [0.9, 0.8, 0.6], { nu: 4, n: 5 })); m.torno(ORO, [0, y1 + hT - 2, 0], [[0, 9], [0.6, 5], [2.4, 2.6], [2.4, 1], [0.8, -0.4], [2, -1.6]], { nu: 8 });
      ronda(6, 18.6, (x, z) => { usa(m, 'roca'); m.cil(marmol, [x, y1 + 2, z], 2, 2.4, 4, { nu: 6 }); techo(m, te, [x, y1 + 4, z], 2.7, 8, { nu: 7 }); }); }
    usa(m, 'oro'); const yc = y1 + hT + 7; bloque(m, ORO, [0, yc, 0], [1.9, 11, 1.9]); bloque(m, ORO, [0, yc + 1.6, 0], [7.4, 1.9, 1.9]);
    // altar con su llama, a la vista entre las columnas
    usa(m, 'roca'); prisma(m, '#cfc6b2', [0, 10, 0], [[0, 7], [7, 7], [7.4, 5.6], [5.4, 4.6], [5.8, 1.2], [7.6, 0]], 6); usa(m, 'luz'); m.elip(rama ? tono(col, 0.25) : '#fff0b0', [0, 23, 0], [4.6, 5.6, 4.6], { nu: 9, nv: 7 }); usa(m, 'oro'); m.toro(ORO, [0, 23, 0], 7.4, 0.7, { r: [1.3, 0, 0.2], nu: 16, nv: 4 });
    usa(m, 'pintado'); for (const [x, z, h] of [[12, 20.5, 4], [14.4, 18.6, 2.6], [-12, 20.5, 3.2], [-14.6, 18.4, 4.4]]) { m.cil('#f6efdc', [x, 7 + h / 2, z], 1, 1.2, h, { nu: 6 }); llama(m, x, 7.6 + h, z, 0.3); usa(m, 'pintado'); }
    if (rama === 'guerra') { for (const a of [PI / 3, -PI / 3, PI]) tapiz(m, 9 + alto * 0.62, 18.6, a, '#a8242c', 1.05); usa(m, 'metal'); m.torno('#5a5664', [15, 7, 19], [[0, 5.4], [3.6, 5.4], [3.2, 4], [1.6, 3], [2.8, 0]], { nu: 6 }); }
    if (rama === 'vigia') { usa(m, 'cristal'); m.elip('#eefaff', [0, yc + 12, 0], [5.6, 5.6, 5.6], { nu: 12, nv: 8 }); m.elip('#3f9ae0', [0, yc + 12, 2.6], [3.6, 3.6, 3.6], { nu: 10, nv: 7 }); usa(m, 'liso'); m.elip('#101a30', [0, yc + 12, 5.2], [1.6, 1.9, 1.3], { nu: 8, nv: 5 }); usa(m, 'oro'); m.toro(ORO, [0, yc + 12, 0], 7.4, 0.9, { nu: 18, nv: 5 }); }
    if (rama === 'tesoro') { usa(m, 'tablon', false, 0.6); bloque(m, '#8a4a30', [13, 9.6, 19.6], [9, 5, 6], { r: [0, 0.5, 0] }); usa(m, 'oro'); m.elip(ORO, [13, 12.4, 19.6], [4, 2.2, 2.6], { r: [0, 0.5, 0], nu: 8, nv: 5 }); for (let i = 0; i < 12; i++) { const a = i * 2.4; m.cil(i % 2 ? '#ffe08a' : ORO, [13 + sin(a) * (4 + i * 0.35), 7.6 + (i % 3) * 0.5, 21 + cos(a) * (2 + i * 0.3)], 1.5, 1.5, 0.7, { r: [0.3 * sin(a), 0, 0.3 * cos(a)], nu: 7 }); } }
    if (rama) { sello(m, rama, rama === 'guerra' ? 2 : 8.5, rama === 'guerra' ? 25.6 : 22.4, e); if (rama !== 'vigia') pendon(m, 0, yc + 12, 0, col, 18, '#fff0c8'); }
  }
};
function base(tipo, e, rama) {
  const m = modelo({ detalle: 1 }); m.hueso(H.cuerpo); cimiento(m, e, tipo === 'catapulta' ? 27.5 : 27); BASE[tipo](m, e, rama, rama ? RAMA[rama] : null);
  return m.cerrar({ sombra: 10, minimo: 0.82, rincon: 0.72 });
}
function cabeza(tipo, e, rama) {
  const m = modelo({ detalle: 0.9 }), c = rama ? RAMA[rama] : null;
  if (tipo === 'arqueros') { const ropa = c ? tono(c, rama === 'hielo' ? -0.45 : -0.35) : e >= 3 ? AZUL : '#6a8a42';
    return gente({ detalle: 0.68, piel: '#eab68e', ropa, pierna: '#6b5240', bota: '#5a3c28', alto: 0.95, ancho: 1, brazal: e >= 3 ? ACERO : CUERO, trama: e === 2 ? 'malla' : 'tela', izquierda: arco(e >= 3 ? ORO : MADERA, c), casco: e >= 2 ? yelmo.abierto(ACERO, c || (e >= 3 ? '#d8323c' : null)) : capucha('#6a8a42'), encima: (q, t, a) => { if (e >= 4) capa(c, 22, { ribete: '#fff0c8' })(q, t, a); carcaj(q, t, c || '#e2503a'); } }).cerrar({ sombra: 0, rincon: 0.7, suelo: false }); }
  if (tipo === 'catapulta') {
    const w = e >= 3 ? '#8a5f3c' : MADERA, h = e >= 3 ? ORO : HIERRO; m.hueso(H.cuerpo);
    lados((s) => {
      usa(m, 'madera', true); bloque(m, w, [s * 11, 4, 0], [4.6, 5.4, 42]); usa(m, 'madera'); m.tubo(w, [[s * 11, 5, -12], [s * 11, 24, 0]], 2.3, { nu: 6, n: 1 }); m.tubo(w, [[s * 11, 5, 13], [s * 11, 24, 0]], 2.3, { nu: 6, n: 1 });
      for (const z of [-14, 14]) { usa(m, 'tablon', true, 0.5); m.cil(MADERA, [s * 15, 5, z], 6.6, 6.6, 3.2, { r: [0, 0, PI / 2], nu: 14 }); usa(m, 'metal'); m.toro(HIERRO, [s * 15, 5, z], 6.5, 0.9, { r: [0, PI / 2, 0], nu: 14, nv: 4 }); m.cil(h, [s * 17, 5, z], 1.8, 2.2, 2, { r: [0, 0, PI / 2], nu: 7 }); usa(m, 'madera'); for (let i = 0; i < 3; i++) bloque(m, MADERA2, [s * 16.5, 5, z], [1, 11, 1.4], { r: [i * PI / 3, 0, 0] }); }
      usa(m, 'metal'); bloque(m, h, [s * 11, 24, 0], [5.6, 6, 6.4]); m.cil(h, [s * 14.6, 24, 0], 2, 2.6, 2.4, { r: [0, 0, PI / 2], nu: 7 }); for (const z of [-19.6, 19.6]) bloque(m, h, [s * 11, 4, z], [5.4, 6.2, 2.4]);
    });
    usa(m, 'madera', true); for (const z of [-18, 18]) bloque(m, MADERA2, [0, 4, z], [20, 4, 4]); usa(m, 'cuero'); m.cil('#d8c08a', [0, 23, 0], 3.2, 3.2, 15, { r: [0, 0, PI / 2], nu: 9 }); for (let i = -3; i <= 3; i++) m.toro('#c2a870', [i * 2.1, 23, 0], 3.1, 0.8, { r: [0, PI / 2, 0], nu: 9, nv: 4 });
    usa(m, 'madera'); m.cil(MADERA2, [0, 10, -16], 2.6, 2.6, 18, { r: [0, 0, PI / 2], nu: 8 }); usa(m, 'cuero'); m.tubo('#d8c08a', [[0, 12, -15], [0, 17, -7], [0, 21, -1]], 0.6, { nu: 4, n: 3 }); return m.cerrar({ sombra: 0, rincon: 0.75, suelo: false });
  }
  if (tipo === 'magos') {
    m.hueso(H.flota); const q = c || (e >= 3 ? '#b58cff' : '#7fa8ff'); cristal(m, q, [0, 8, 0], 1.3 + e * 0.1); usa(m, 'luz'); prisma(m, tono(q, 0.75), [0, 8, 0], [[0, 6], [1.8, 2], [1.8, -2], [0, -6]], 5);
    usa(m, 'oro'); if (e >= 2) m.toro(ORO, [0, 8, 0], 11 + e * 0.6, 0.9, { r: [1.2, 0, 0.3], nu: 22, nv: 5 }); if (e >= 3) { m.toro(ORO, [0, 8, 0], 8.4 + e * 0.5, 0.7, { r: [0.4, 0.5, 0], nu: 20, nv: 4 }); usa(m, 'cristal'); lados((s) => m.elip(q, [s * (11 + e * 0.6), 8, 0], [1.6, 1.6, 1.6], { nu: 6, nv: 5 })); }
    if (e >= 4) ronda(e === 5 ? 6 : 4, 16, (x, z, a, i) => { if (rama === 'maldicion') calavera(m, [x, 6 + (i % 2) * 4, z], 0.6, a, '#ffb0d8'); else cristal(m, q, [x, 5 + (i % 2) * 4, z], 0.5); }); return m.cerrar({ sombra: 0 });
  }
  if (tipo === 'ballesta') {
    const n = rama === 'rafaga' ? 3 : 1, w = e >= 3 ? '#7a4c34' : MADERA, h = e >= 3 ? ORO : HIERRO; m.hueso(H.cuerpo); usa(m, 'metal'); m.torno(HIERRO, [0, 0, 0], [[4, 9], [5, 8], [5.4, 3], [8, 1], [8, 0]], { nu: 10 }); lados((s) => bloque(m, h, [s * (5 + n * 0.6), 9, 1], [1.6, 8, 8])); usa(m, 'madera', true); bloque(m, w, [0, 12, 2], [7 + n * 1.6, 6, 44]); bloque(m, tono(w, -0.25), [0, 9, -12], [5, 4, 17]);
    usa(m, 'metal'); for (const z of [-17, -2, 15, 23]) bloque(m, h, [0, 12, z], [8.4 + n * 1.6, 7, 2]); m.toro(HIERRO, [6 + n, 11, -14], 3.6, 0.7, { r: [0, PI / 2, 0], nu: 10, nv: 4 }); usa(m, 'madera'); for (let i = 0; i < 2; i++) bloque(m, MADERA2, [7 + n, 11, -14], [1, 11, 1.2], { r: [i * PI / 2 + 0.5, 0, 0] });
    const ac = e >= 4 ? c : e >= 2 ? ACERO : MADERA2, k = e >= 3 ? 27 : 23; usa(m, e >= 2 ? 'metal' : 'madera'); m.tubo(ac, [[-k, 13, 2], [-k * 0.86, 13, 7], [-k * 0.5, 13, 16], [0, 13, 20], [k * 0.5, 13, 16], [k * 0.86, 13, 7], [k, 13, 2]], [0.9, 1.9, 2.8, 3.4, 2.8, 1.9, 0.9], { nu: 7, n: 14, plano: 0.8 });
    usa(m, 'cuero'); lados((s) => { for (const q of [0.24, 0.6]) m.cil(CUERO, [s * k * q, 13, 20 - q * q * 16], 2.9, 2.9, 3.4, { nu: 7, r: [0, s * q * 1.1, PI / 2] }); }); if (e >= 3) { usa(m, 'oro'); lados((s) => m.elip(ORO, [s * k, 13, 1.6], [2, 2, 2], { nu: 7, nv: 5 })); }
    if (rama === 'gigantes') { usa(m, 'hueso'); lados((s) => { m.tubo(HUESOS, [[s * 5, 14, 23], [s * 9, 15, 30], [s * 7, 18, 36]], [2, 1.5, 0.2], { nu: 5, n: 4 }); }); }
    usa(m, 'liso'); m.tubo('#f4ecd8', [[-k, 13, 2], [0, 15, -12], [k, 13, 2]], 0.6, { nu: 4, n: 2 });
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 4.2; usa(m, 'madera', true); m.cil('#e0cfa0', [x, 16.4, 6], 1, 1, 36, { r: [PI / 2, 0, 0], nu: 6 }); usa(m, 'metal'); m.cil(c || ACERO, [x, 16.4, 27], 0, 2.6, 8, { r: [PI / 2, 0, 0], nu: 4 }); usa(m, 'tela'); for (const r of [0, 1]) bloque(m, c ? tono(c, -0.1) : '#d8323c', [x, 16.4, -9], r ? [0.5, 4.4, 5] : [4.4, 0.5, 5]); } return m.cerrar({ sombra: 0, rincon: 0.7, suelo: false });
  }
  return m.cerrar({ sombra: 0 });
}
/** Carcaj a la espalda con las plumas a la vista. */
function carcaj(m, t, pluma) { m.hueso(H.cuerpo); m.en({ p: [4.6, t - 6, -8], r: [0, 0, -0.35] }, () => { usa(m, 'cuero'); m.cil(CUERO, [0, 0, 0], 3.3, 2.7, 15, { nu: 8 }); m.torno(ORO, [0, 6.6, 0], [[2.8, 0.8], [3.7, 0.7], [3.7, -0.7], [2.8, -0.8]], { nu: 8 }); for (const x of [-1.5, 0, 1.5]) { m.cil('#d8c9a0', [x, 10, x * 0.5], 0.4, 0.4, 7, { nu: 4 }); m.elip(pluma, [x, 13, x * 0.5], [1.1, 2.3, 0.6], { nu: 5, nv: 4 }); } }); }
/** Brazo de la catapulta: gira aparte, en vertical. */
export function brazo(e, rama) {
  const m = modelo({ detalle: 0.9 }), c = rama ? RAMA[rama] : null; m.hueso(H.cuerpo); usa(m, 'madera'); m.tubo([MADERA, MADERA2], [[0, -8, 0], [0, 10, 0], [0, 34, 0]], [3.4, 2.8, 2.1], { nu: 7, n: 4 }); usa(m, 'metal'); for (const y of [0, 14, 26]) m.cil(HIERRO, [0, y, 0], 3.3, 3.5, 2, { nu: 8 });
  usa(m, 'roca'); roca(m, PIEDRA2, [0, -11, 0], 6.6, 5, { achata: 0.9 }); usa(m, 'cuero'); m.tubo(CUERO, [[-5, -12, 4], [0, -6, 5.4], [5, -12, 4]], 0.9, { nu: 4, n: 4 });
  usa(m, 'madera'); m.torno(MADERA2, [0, 36, 1], [[6.4, 5], [7.2, 4.6], [6.6, 1], [3, -2], [0, -2]], { nu: 10, r: [0.5, 0, 0] }); usa(m, rama === 'brea' ? 'brasa' : 'roca'); roca(m, rama === 'brea' ? '#ff7a2a' : '#9a958c', [0, 40.6, 2.4], 5.6, 2, { achata: 0.95 }); return m.cerrar({ sombra: 0, rincon: 0.6, suelo: false });
}
export const TORRE = { base, cabeza };

/* ---------- Lo que se dispara ---------- */
export const BALA = {
  flecha: (c = '#dfe7ef', luz = 0) => { const m = modelo({ detalle: 0.6 }); usa(m, 'madera', true); m.acabado(luz * 0.5, 0.2); m.cil('#e0cfa0', [0, 0, 0], 0.7, 0.7, 22, { r: [PI / 2, 0, 0], nu: 5 }); m.trama().acabado(luz, 0.8); m.cil(c, [0, 0, 13], 0, 2, 6, { r: [PI / 2, 0, 0], nu: 5 }); m.acabado(luz * 0.5, 0.2); for (const r of [0, 1]) m.caja(c, [0, 0, -9], r ? [0.5, 4, 5] : [4, 0.5, 5]); return m.cerrar({ sombra: 0 }); },
  virote: () => { const m = modelo({ detalle: 0.7 }); usa(m, 'madera', true); m.cil('#9a6a42', [0, 0, 0], 1.5, 1.5, 34, { r: [PI / 2, 0, 0], nu: 6 }); usa(m, 'metal'); m.cil(ACERO, [0, 0, 21], 0, 3.6, 11, { r: [PI / 2, 0, 0], nu: 4 }); usa(m, 'tela'); for (const r of [0, 1]) bloque(m, '#c0392b', [0, 0, -14], r ? [0.7, 7, 8] : [7, 0.7, 8]); return m.cerrar({ sombra: 0 }); },
  roca: () => { const m = modelo({ detalle: 0.7 }); usa(m, 'roca'); roca(m, '#a9a49a', [0, 0, 0], 8.4, 4, { achata: 0.95, nu: 8, nv: 6 }); return m.cerrar({ sombra: 0 }); },
  trozo: () => { const m = modelo({ detalle: 0.5 }); usa(m, 'metal'); roca(m, '#d8b070', [0, 0, 0], 3.6, 2, { nu: 5, nv: 4 }); return m.cerrar({ sombra: 0 }); }
};
