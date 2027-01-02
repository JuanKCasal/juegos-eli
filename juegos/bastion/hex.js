// Cuadrícula hexagonal (punta arriba, filas impares corridas media casilla a la derecha).
// Distancias del juego: 1 = distancia entre los centros de dos casillas vecinas.
export const LADO = 40, ANCHO = Math.sqrt(3) * LADO, FILA = 1.5 * LADO, COLS = 8, FILAS = 15;
export const centro = (c, f) => ({ x: ANCHO * (c + (f & 1) * 0.5), z: FILA * f });
export const clave = (c, f) => c + ',' + f;
const aCubo = (c, f) => { const q = c - (f - (f & 1)) / 2; return [q, f, -q - f]; };
const deCubo = (q, r) => [q + (r - (r & 1)) / 2, r];
function redondear(q, r) {
  let a = Math.round(q), b = Math.round(r); const s = -q - r, c = Math.round(s), da = Math.abs(a - q), db = Math.abs(b - r), dc = Math.abs(c - s);
  if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c;
  return deCubo(a, b);
}
export const casillaEn = (x, z) => redondear((x * Math.sqrt(3) / 3 - z / 3) / LADO, z * 2 / 3 / LADO);
export function distancia(a, b) { const p = aCubo(...a), q = aCubo(...b); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])); }
export function vecinas(c, f) { const i = f & 1; return [[c + 1, f], [c - 1, f], [c - 1 + i, f - 1], [c + i, f - 1], [c - 1 + i, f + 1], [c + i, f + 1]]; }
export function linea(a, b) {
  const n = distancia(a, b), p = aCubo(...a), q = aCubo(...b), r = [];
  for (let i = 0; i <= n; i++) { const k = n ? i / n : 0; r.push(redondear(p[0] + (q[0] - p[0]) * k + 1e-4, p[1] + (q[1] - p[1]) * k + 2e-4)); }
  return r;
}
export const dentro = (c, f) => c >= 0 && f >= 0 && c < COLS && f < FILAS;
