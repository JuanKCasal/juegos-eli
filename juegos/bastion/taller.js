// Herramientas de modelado de «Bastión»: materiales con su trama y piezas que repiten torres, figuras y paisaje.
import { modelo, dado, tono, HUESO as H, TAU } from '../../js/arte/modelar.js';
import { T } from './tramas.js';
export { modelo, dado, tono, H, TAU, T };
const { sin, cos, PI, sqrt } = Math;
export const lados = (f) => { f(-1); f(1); };
export const ORO = '#f0b840', HIERRO = '#8f9aa8', ACERO = '#cdd6e0', MADERA = '#a06a3c', MADERA2 = '#744a2b', PIEDRA = '#bdb8ac', PIEDRA2 = '#938e86', AZUL = '#2f62c0', CUERO = '#7c4e2e', HUESOS = '#efe6ca';
export const RAMA = { fuego: '#ff6a2a', hielo: '#8fe0ff', veneno: '#9be34a', brea: '#ff6a2a', metralla: '#e8b545', sismica: '#d08a4a', rayo: '#7fc4ff', arcano: '#c07cff', maldicion: '#ff5aa8', lanza: '#dfe7ef', gigantes: '#e0483a', rafaga: '#ffcf4a', guerra: '#e0483a', vigia: '#7fd8ff', tesoro: '#ffd25a' };

/** Material de las piezas que siguen: [luz, lustre, trama, cuánto mide]. */
const MAT = {
  liso: [0, 0.2, 0, 1], piel: [0.2, 0.2, 0, 1], bicho: [0.1, 0.25, T.piel, 20], tela: [0, 0.08, T.tela, 20], malla: [0, 0.7, T.malla, 15], metal: [0, 0.85, T.metal, 26], oro: [0, 0.95, T.metal, 26], cuero: [0, 0.3, T.pincel, 20], hueso: [0, 0.25, T.pincel, 24],
  madera: [0, 0.12, T.madera, 24], tablon: [0, 0.12, T.tablon, 26], piedra: [0, 0.1, T.sillar, 30], roca: [0, 0.1, T.roca, 30], teja: [0, 0.25, T.teja, 25], hoja: [0, 0.1, T.hoja, 30], pelo: [0, 0.15, T.pelo, 22], escama: [0, 0.5, T.escama, 24], pintado: [0, 0.2, T.pincel, 34], luz: [1, 0, 0, 1], cristal: [0.5, 0.9, 0, 1], brasa: [0.8, 0.1, 0, 1]
};
export function usa(m, k, gira = false, e = 1) { const [l, b, t, s] = MAT[k]; return m.acabado(l, b).trama(t, s * e, gira); }

/** Bloque de cantos vivos, con el borde matado: barato (28 triángulos) y toma la luz en cada cara. */
export function bloque(m, col, p, [w, h, d], { b = Math.min(w, h, d) * 0.16, ...op } = {}) {
  const f = [[0, h / 2, 0], [1 - b * 2 / Math.min(w, d), h / 2], [1, h / 2 - b], [1, -h / 2], [0, -h / 2, 0]], e = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  return m.rejilla(4, 4, (u, v) => { const [k, y, c] = f[Math.round(v * 4)], q = e[Math.round(u * 4) % 4], i = c === 0 ? 0 : 1, r = k === 1 || !i ? 0 : b; return [q[0] * (w / 2 - r) * i, y, q[1] * (d / 2 - r) * i]; }, col, { p, duro: true, ...op });
}
/** Cuerpo de lados planos (8 por defecto), de perfil [radio, altura] de arriba abajo. */
export const prisma = (m, col, p, perfil, n = 8, op = {}) => m.rejilla(n, perfil.length - 1, (u, v) => { const [r, y] = perfil[Math.round(v * (perfil.length - 1))], a = (u + 0.5 / n) * TAU; return [sin(a) * r, y, cos(a) * r]; }, col, { p, duro: true, ...op });
/** Roca irregular de facetas. achata: alto respecto del ancho. */
export function roca(m, col, p, r, semilla = 1, { achata = 0.85, nu = 7, nv = 5, arriba, ...op } = {}) {
  const q = dado(semilla), g = Array.from({ length: (nu + 1) * (nv + 1) }, () => 0.78 + q() * 0.42);
  return m.rejilla(nu, nv, (u, v) => { const i = Math.round(u * nu) % nu, j = Math.round(v * nv), t = v * PI, k = j === 0 || j === nv ? 1 : g[i * (nv + 1) + j], a = u * TAU + j * 0.3; return [sin(t) * sin(a) * r * k, cos(t) * r * achata * (j === 0 ? 0.92 : k), sin(t) * cos(a) * r * k]; }, arriba ? (u, v) => (v < 0.45 ? arriba : col) : col, { p, duro: true, ...op });
}
/** Hojas repartidas por la cáscara de un elipsoide: dan silueta de follaje o de pelaje. */
export function fronda(m, c, [rx, ry, rz], n, largo, ancho, colores, semilla = 1, { desde = -0.35, cae = 0.35, alza = 0.9 } = {}) {
  const q = dado(semilla), l = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + 0.5) / n * (1 - desde), r = sqrt(Math.max(0, 1 - y * y)), a = i * 2.399 + q() * 0.5, nx = sin(a) * r, nz = cos(a) * r, g = q() * TAU, k = largo * (0.75 + q() * 0.5);
    // crece hacia afuera y un poco hacia abajo, con un giro al azar sobre la cáscara
    let d = [nx * 0.55 + cos(g) * 0.5 * (1 - r), y * 0.5 - cae + sin(g) * 0.25, nz * 0.55 + sin(g) * 0.5 * (1 - r)]; const t = sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2) || 1; d = d.map((v) => v / t);
    const s = Math.min(colores.length - 1, Math.floor(((y - desde) / (1 - desde) * 0.75 + q() * 0.35) * colores.length));
    l.push([[c[0] + nx * rx * alza, c[1] + y * ry * alza, c[2] + nz * rz * alza], d, [nx, y + 0.35, nz], k, ancho * (0.8 + q() * 0.4), colores[s]]);
  }
  return m.hojas(l);
}
export function almenas(m, col, y, r, n = 8, k = 1) { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; bloque(m, col, [sin(a) * r, y, cos(a) * r], [6.4 * k, 7.4 * k, 4.4 * k], { r: [0, a, 0], b: 0.9 }); } }
/** Alrededor de un círculo: f(x, z, ángulo, i). */
export const ronda = (n, r, f, desde = 0) => { for (let i = 0; i < n; i++) { const a = desde + i / n * TAU; f(sin(a) * r, cos(a) * r, a, i); } };
export function pendon(m, x, y, z, col, l = 15, borde = ORO) {
  m.hueso(H.cuerpo); usa(m, 'madera'); m.cil(MADERA2, [x, y, z], 0.8, 1, 22, { nu: 6 }); usa(m, 'oro'); m.elip(ORO, [x, y + 12, z], [1.7, 2.2, 1.7], { nu: 6, nv: 5 });
  m.hueso(H.tela, [x, y + 10, z]); usa(m, 'tela'); for (const d of [1, -1]) m.rejilla(7, 3, (u, v) => [x + u * l * (1 - 0.22 * (1 - Math.abs(v - 0.5) * 2) * (u > 0.8 ? 1 : 0)), y + 10.5 - v * 10, z + sin(u * 6) * 1.4 + d * 0.3], (u, v) => (v < 0.2 || v > 0.8 ? borde : col), { abierta: true, frente: [0, 0, d] }); m.hueso(H.cuerpo);
}
/** Tapiz colgado de un muro: escudo de armas con flecos. gira: hacia dónde mira. */
export function tapiz(m, y, r, a, col, k = 1, signo = ORO) {
  m.en({ p: [sin(a) * r, y, cos(a) * r], r: [0, a, 0] }, () => { usa(m, 'oro'); m.cil(ORO, [0, 10.5 * k, 0.4], 0.8, 0.8, 12 * k, { r: [0, 0, PI / 2], nu: 6 }); usa(m, 'tela'); m.placa(ORO, [0, 0, 0], [[0, 10 * k], [5.4 * k, 10 * k], [5.4 * k, -6 * k], [0, -11 * k], [-5.4 * k, -6 * k], [-5.4 * k, 10 * k]], 1.2); m.placa(col, [0, 0.4, 0.4], [[0, 9 * k], [4.2 * k, 9 * k], [4.2 * k, -5.4 * k], [0, -9 * k], [-4.2 * k, -5.4 * k], [-4.2 * k, 9 * k]], 1.4); usa(m, 'oro'); m.placa(signo, [0, 2 * k, 1.3], [[0, 4.4 * k], [1.1 * k, 1.1 * k], [3 * k, 0], [1.1 * k, -1.1 * k], [0, -4.4 * k], [-1.1 * k, -1.1 * k], [-3 * k, 0], [-1.1 * k, 1.1 * k]], 0.8); });
}
export function llama(m, x, y, z, k = 1, c = ['#fff0a0', '#ff7a2a']) { m.hueso(H.llama, [x, y, z]); usa(m, 'luz'); m.torno(c, [x, y, z], [[0, 11 * k], [2.4 * k, 6 * k], [3.6 * k, 2 * k], [0, -1]], { suave: 6, nu: 7 }); m.torno('#fff8d0', [x, y, z + 1.6 * k], [[0, 6 * k], [1.5 * k, 3 * k], [1.9 * k, 1 * k], [0, -0.4]], { suave: 4, nu: 6 }); m.hueso(H.cuerpo); usa(m, 'liso'); }
/** Brasero de hierro con patas. */
export function brasero(m, x, y, z, k = 1, c) { usa(m, 'metal'); m.torno('#4a4450', [x, y, z], [[2.4 * k, 4.4 * k], [4 * k, 4.6 * k], [3.6 * k, 2 * k], [1.4 * k, 0], [0, 0]], { nu: 8 }); ronda(3, 2.4 * k, (a, b) => m.tubo('#3a3440', [[x + a * 0.5, y + k, z + b * 0.5], [x + a * 1.3, y - 4 * k, z + b * 1.3]], 0.6 * k, { nu: 4, n: 1 })); llama(m, x, y + 4 * k, z, 0.8 * k, c); }
export function cristal(m, col, p, k = 1, r) { usa(m, 'cristal'); prisma(m, (u, v) => (v < 0.3 ? tono(col, 0.65) : v < 0.7 ? tono(col, 0.15) : tono(col, -0.2)), p, [[0, 9 * k], [3.3 * k, 4.4 * k], [3.5 * k, -3.6 * k], [0, -8 * k]], 6, { r }); usa(m, 'liso'); }
/** Ventana de arco con marco y luz dentro. */
export function ventana(m, y, r, a, k = 1, luz = '#ffe08a', marco = PIEDRA2) { m.en({ p: [sin(a) * r, y, cos(a) * r], r: [0, a, 0], e: k }, () => { const f = (q) => [[0, 6 * q], [2.2 * q, 4.6 * q], [2.9 * q, 2 * q], [2.9 * q, -4.4 * q], [-2.9 * q, -4.4 * q], [-2.9 * q, 2 * q], [-2.2 * q, 4.6 * q]]; usa(m, 'roca'); m.placa(marco, [0, 0, 0], f(1.32), 1.8); usa(m, 'luz'); m.placa(luz, [0, 0, 0.7], f(0.92), 1); usa(m, 'metal'); bloque(m, '#3a3038', [0, 0.4, 1.3], [0.8, 9, 0.6]); bloque(m, '#3a3038', [0, 0.6, 1.3], [5, 0.8, 0.6]); }); }
/** Techo cónico de tejas, con alero y remate. */
export function techo(m, col, p, r, h, { nu = 12, remate = ORO, vuelo = 0.12 } = {}) { usa(m, 'teja'); m.torno([tono(col, 0.12), tono(col, -0.12)], p, [[0.5, h], [r * 0.24, h * 0.66], [r * 0.56, h * 0.3], [r, 0], [r * (1 + vuelo), -h * 0.07]], { nu }); usa(m, 'madera', true); m.torno(MADERA2, p, [[r * (1 + vuelo), -h * 0.07], [r * (1 + vuelo) - 0.4, -h * 0.07 - 1.4], [0, -h * 0.07 - 1]], { nu }); if (remate) { usa(m, 'oro'); m.torno(remate, [p[0], p[1] + h, p[2]], [[0, 7], [0.5, 3.6], [1.7, 1.9], [1.7, 0.6], [0.6, -0.8], [1.5, -2]], { nu: 6 }); } }
/** Cuerda enrollada, barril, cajón y calavera: utilería. */
export function barril(m, x, y, z, k = 1, col = MADERA) { usa(m, 'tablon', false, 0.55); m.torno(col, [x, y, z], [[0, 9 * k], [3.2 * k, 9 * k], [4.1 * k, 4.6 * k], [3.3 * k, 0]], { nu: 9, suave: 4 }); usa(m, 'metal'); for (const h of [2, 7]) m.torno(HIERRO, [x, y + h * k, z], [[3.6 * k, 0.7 * k], [4.1 * k, 0.6 * k], [4.1 * k, -0.6 * k], [3.6 * k, -0.7 * k]], { nu: 9 }); }
export function cajon(m, x, y, z, k = 1, a = 0) { m.en({ p: [x, y, z], r: [0, a, 0], e: k }, () => { usa(m, 'tablon', false, 0.6); bloque(m, MADERA, [0, 3.6, 0], [8, 7.2, 8]); usa(m, 'madera'); lados((s) => lados((t) => bloque(m, MADERA2, [s * 3.7, 3.7, t * 3.7], [1.6, 7.8, 1.6]))); }); }
export function calavera(m, p, k = 1, a = 0, luz = null) { m.en({ p, r: [0, a, 0], e: k }, () => { usa(m, 'hueso'); m.elip(HUESOS, [0, 1.4, 0], [4, 3.8, 4.2], { nu: 9, nv: 7 }); bloque(m, tono(HUESOS, -0.1), [0, -2, 1.3], [4.2, 2.6, 3.4]); usa(m, luz ? 'luz' : 'liso'); lados((s) => m.elip(luz || '#1a1420', [s * 1.6, 0.9, 3.4], [1.1, 1.3, 1], { nu: 6, nv: 4 })); usa(m, 'liso'); m.elip('#1a1420', [0, -0.5, 4], [0.5, 0.8, 0.5], { nu: 5, nv: 4 }); }); }
