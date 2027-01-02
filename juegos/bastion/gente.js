// Personas y criaturas de dos piernas de «Bastión»: un cuerpo común con opciones, y sus armas, ropas y cascos.
// z es el frente. `encima`, `casco` y `cara` agregan piezas propias; las manos llevan `arma` e `izquierda`.
import { modelo, dado, tono, H, TAU, lados, usa, bloque, ORO, HIERRO, ACERO, MADERA, MADERA2, AZUL, CUERO, HUESOS } from './taller.js';
const { sin, cos, PI, abs } = Math;

export function gente({ piel = '#f0bd94', ropa = AZUL, pierna = '#5b4a42', bota = '#4a352a', ancho = 1, alto = 1, cabeza = 1, trama = 'tela', encima, arma, izquierda, casco, cara, detalle = 0.6, ojos = '#1d1620', brillan = 0, flaco = 0, falda = tono(ropa, -0.14), ribete = ORO, brazal = CUERO, pellejo = 'piel', nariz = true, cinto = CUERO, hebilla = ORO, garras = false, rodillera }) {
  const m = modelo({ detalle }), a = ancho, y = 13 * alto, t = 30 * alto, f = 1 - flaco * 0.45, af = a * f;
  lados((s) => {
    m.hueso(s < 0 ? H.piernaI : H.piernaD, [s * 4.4 * a, y, 0]); usa(m, flaco ? 'hueso' : 'tela'); m.tubo(pierna, [[s * 4.4 * a, y, 0], [s * 4.8 * a, 4, 0]], [4 * af, 3.3 * af], { nu: 8 });
    if (flaco) { m.elip(pierna, [s * 4.7 * a, y * 0.52, 0.6], [2.5 * a, 2, 2.5 * a], { nu: 7, nv: 5 }); m.elip(bota, [s * 4.8 * a, 2, 2], [2.8 * a, 2, 4.8 * a], { nu: 7, nv: 5 }); return; }
    usa(m, 'cuero'); m.torno(bota, [s * 4.8 * a, 0, 0.3], [[2.6 * a, y * 0.56 + 1], [4.1 * a, y * 0.56 + 0.8], [4.2 * a, y * 0.56 - 1.2], [3.5 * a, y * 0.5 - 1.6], [3.6 * a, 1]], { nu: 9 }); m.elip(bota, [s * 4.9 * a, 2.6, 2], [3.9 * a, 2.9, 5.7 * a], { nu: 9, nv: 6 }); m.elip(tono(bota, -0.4), [s * 4.9 * a, 1, 2], [4.1 * a, 1.5, 5.9 * a], { nu: 9, nv: 4 });
    if (garras) { usa(m, 'hueso'); for (const q of [-2, 0, 2]) m.cil(HUESOS, [s * 4.9 * a + q * a, 1.6, 7.8 * a], 0, 1 * a, 3.4 * a, { r: [PI / 2, 0, 0], nu: 5 }); }
    if (rodillera) { usa(m, 'metal'); m.elip(rodillera, [s * 4.8 * a, y * 0.66, 2.6 * a], [3.1 * a, 3.2, 2.2 * a], { nu: 8, nv: 6 }); }
  });
  m.hueso(H.cuerpo); usa(m, trama); m.torno(ropa, [0, 0, 0], [[0, t + 1], [5 * af, t], [8.4 * af, t - 4], [8.7 * af, y + 8], [7.6 * af, y + 4], [0, y + 3]], { suave: 8, fondo: 0.8, nu: 15 });
  if (!flaco) { // faldón con vuelo, partido adelante, y su orla
    usa(m, trama === 'metal' ? 'malla' : trama); m.torno([falda, tono(falda, -0.16)], [0, 0, 0], [[7.5 * a, y + 5], [8.6 * a, y + 1.6], [10 * a, y - 3.4], [8.6 * a, y - 3]], { fondo: 0.84, nu: 15 }); if (ribete) { usa(m, 'oro'); m.acabado(0, ribete === ORO ? 0.9 : 0.15); m.torno(ribete, [0, y - 2.8, 0], [[9.5 * a, 0.8], [10.3 * a, 0.5], [10.4 * a, -0.7], [9.3 * a, -0.9]], { fondo: 0.84, nu: 15 }); }
  }
  usa(m, 'cuero'); m.torno(cinto, [0, y + 4.4, 0], [[7 * af, 1.5], [8.6 * af, 1.4], [8.6 * af, -1.4], [7 * af, -1.5]], { fondo: 0.84, nu: 13 }); if (hebilla) { usa(m, 'oro'); bloque(m, hebilla, [0, y + 4.4, 7.2 * af], [4, 3.8, 1.4]); m.trama().acabado(0, 0.2); bloque(m, tono(cinto, -0.4), [0, y + 4.4, 7.8 * af], [2, 1.8, 0.8]); } if (!flaco) { usa(m, 'cuero'); bloque(m, tono(cinto, 0.12), [-5.8 * a, y + 2.4, 5.2 * a], [3.6 * a, 4.2, 2.6], { r: [0, -0.7, 0] }); }
  encima?.(m, t, a);
  lados((s) => {
    const x = s * 9.4 * af, h = t - 4; m.hueso(s < 0 ? H.brazoI : H.brazoD, [x, h, 0]); usa(m, flaco ? 'hueso' : trama); m.tubo(ropa, [[x, h + 0.6, 0], [x + s * 2.6, h - 6, 1.5]], [4 * af, 3.3 * af], { nu: 8 });
    if (!flaco) { usa(m, 'liso'); m.elip(tono(ropa, 0.1), [x + s * 2.6, h - 6.2, 1.6], [3.6 * a, 1.3, 3.6 * a], { nu: 8, nv: 4, r: [0.3, 0, -s * 0.3] }); }
    usa(m, pellejo); m.tubo(piel, [[x + s * 2.6, h - 6, 1.5], [x + s * 1.6, h - 10.5, 6]], [2.7 * af, 2.4 * af], { nu: 7 }); if (brazal && !flaco) { usa(m, brazal === CUERO ? 'cuero' : 'metal'); m.tubo(brazal, [[x + s * 2.3, h - 7.4, 2.9], [x + s * 1.8, h - 9.8, 5.3]], [3.2 * a, 2.9 * a], { nu: 8, punta: 0.1, n: 1 }); }
    usa(m, pellejo); const mx = x + s * 1.4, my = h - 11, mz = 7; m.elip(piel, [mx, my, mz], [2.9 * af, 2.7 * af, 2.9 * af], { nu: 8, nv: 6 }); m.elip(piel, [mx - s * 2 * af, my + 0.8, mz + 1.6 * af], [1.1 * af, 1.5 * af, 1.1 * af], { nu: 5, nv: 4 });
    m.en({ p: [mx, my, mz] }, () => (s > 0 ? arma : izquierda)?.(m, a));
  });
  m.hueso(H.cabeza, [0, t, 0]); usa(m, pellejo); if (piel && !flaco) m.cil(tono(piel, -0.12), [0, t + 0.6, 0], 3.6 * a, 4 * a, 4, { nu: 8 });
  m.en({ p: [0, t + 7.5 * cabeza, 1], e: cabeza }, () => {
    if (piel) {
      usa(m, pellejo); m.elip(piel, [0, 0, 0], [8.2, 8.6, 7.8], { nu: 16, nv: 11 }); usa(m, 'liso');
      lados((s) => { // ojos con párpado, iris y brillo
        if (brillan) { m.trama().acabado(brillan, 0.3); m.elip(ojos, [s * 3.2, 0.7, 6.9], [1.7, 2, 1.2], { nu: 8, nv: 6 }); m.acabado(0, 0.3); m.elip('#241418', [s * 3, 0.5, 7.9], [0.55, 1.2, 0.5], { nu: 5, nv: 4 }); }
        else { m.elip('#fffaf0', [s * 3.2, 0.7, 6.7], [1.75, 2.1, 1.1], { nu: 8, nv: 6 }); m.acabado(0, 0.7); m.elip(ojos, [s * 3, 0.5, 7.25], [1.25, 1.7, 0.9], { nu: 8, nv: 6 }); m.trama().acabado(1, 0); m.elip('#ffffff', [s * 3 + 0.5, 1.3, 8.05], [0.42, 0.5, 0.3], { nu: 5, nv: 4 }); }
        usa(m, pellejo); m.elip(tono(piel, -0.12), [s * 3.2, 2.4, 6.5], [2.2, 1, 1.3], { nu: 8, nv: 4, r: [0, 0, -s * (brillan ? 0.35 : 0.08)] });
      });
      if (nariz) m.elip(tono(piel, -0.05), [0, -1.2, 7.9], [1.1, 1, 1.1], { nu: 6, nv: 5 });
    }
    usa(m, 'liso'); cara?.(m); usa(m, 'liso'); casco?.(m);
  });
  return m;
}

/* ---------- Armas y escudos ---------- */
export const espada = (col = ACERO, l = 24, { guarda = ORO, gema = '#d8323c', dientes = false } = {}) => (m) => {
  const h = l / 2; usa(m, 'metal'); m.placa(col, [0, 3 + h, 0], dientes ? [[0, h + 3], [2.4, h - 2], [1.4, h * 0.4], [2.5, h * 0.1], [1.5, -h * 0.4], [2, -h], [-2, -h], [-2.3, -h * 0.2], [-1.4, h * 0.1], [-2.5, h * 0.5]] : [[0, h + 3], [2.3, h - 2], [2, -h], [-2, -h], [-2.3, h - 2]], 1.5, { bisel: 0.5 }); m.trama().acabado(0, 0.9); bloque(m, tono(col, -0.3), [0, 2 + h * 0.9, 0], [0.9, l * 0.7, 1.9]);
  usa(m, 'oro'); m.tubo(guarda, [[-5.4, 3.4, 0], [-2, 2.4, 0], [2, 2.4, 0], [5.4, 3.4, 0]], [1.3, 1.1, 1.1, 1.3], { nu: 6, n: 4 }); usa(m, 'cuero'); m.cil(CUERO, [0, -1.4, 0], 1.1, 1.1, 6, { nu: 6 }); usa(m, 'oro'); m.elip(guarda, [0, -5, 0], [1.9, 1.9, 1.5], { nu: 7, nv: 5 }); if (gema) { m.trama().acabado(0.5, 0.9); m.elip(gema, [0, 2.6, 1], [1.1, 1.1, 0.8], { nu: 6, nv: 4 }); }
};
export const hacha = (col = HIERRO, l = 24, doble = false) => (m) => {
  usa(m, 'madera'); m.cil(MADERA2, [0, l / 2 - 5, 0], 1.1, 1.3, l, { nu: 7 }); usa(m, 'cuero'); for (const y of [-4, 1, l - 15]) m.torno(CUERO, [0, y, 0], [[1, 1.2], [1.7, 0.9], [1.7, -0.9], [1, -1.2]], { nu: 7 });
  usa(m, 'metal'); const hoja = (s) => { m.placa(tono(col, -0.15), [s * 3.6, l - 9, 0], [[-4, 3.6], [1, 4.4], [4, 8.6], [5.4, 0], [4, -8.6], [1, -4.4], [-4, -3.6]], 2.2, { r: [0, s < 0 ? PI : 0, 0] }); m.placa(tono(col, 0.45), [s * 7.4, l - 9, 0], [[0, 8.8], [1.6, 4], [2, 0], [1.6, -4], [0, -8.8], [-0.4, 0]], 1.5, { r: [0, s < 0 ? PI : 0, 0] }); }; hoja(1); if (doble) hoja(-1); m.cil(HIERRO, [0, l - 9, 0], 2, 2, 8, { nu: 7 }); m.cil(HIERRO, [0, l - 2.4, 0], 0, 1.5, 5, { nu: 6 });
};
export const garrote = (k = 1) => (m) => { usa(m, 'madera'); m.tubo([MADERA2, MADERA], [[0, -5, 0], [0, 8 * k, 0], [0, 17 * k, 0.5], [0, 23 * k, 1]], [1.6 * k, 2.2 * k, 5 * k, 4.6 * k], { nu: 9 }); usa(m, 'metal'); for (const y of [11, 19.5]) m.torno(HIERRO, [0, y * k, 0.5], [[3 * k, 1.1 * k], [(y > 15 ? 5.9 : 3.9) * k, k], [(y > 15 ? 5.9 : 3.8) * k, -k], [3 * k, -1.1 * k]], { nu: 9 }); for (let i = 0; i < 9; i++) { const b = i * 2.4; m.cil(ACERO, [sin(b) * 5 * k, (13 + i * 1.15) * k, 0.5 + cos(b) * 5 * k], 0, 1.3 * k, 4.2 * k, { nu: 5, r: [cos(b) * 1.5, 0, -sin(b) * 1.5] }); } usa(m, 'cuero'); m.cil(CUERO, [0, 0, 0], 2 * k, 2 * k, 6, { nu: 7 }); };
export const baston = (luz, palo = MADERA2, l = 30) => (m) => {
  usa(m, 'madera'); m.tubo(palo, [[0, -9, 0], [0.8, l * 0.3, 0], [-0.5, l * 0.6, 0], [0, l - 6, 0]], [1.1, 1.4, 1.2, 1.7], { nu: 7 }); lados((s) => m.tubo(palo, [[0, l - 7, 0], [s * 4.4, l - 3.4, 0], [s * 4, l + 1, 0], [s * 1.2, l + 4.6, 0]], [1.4, 1.3, 1, 0.3], { nu: 6 })); m.tubo(palo, [[0, l - 7, 0], [0, l - 3.6, -4], [0, l + 2, -3.4]], [1.3, 1, 0.3], { nu: 5 });
  usa(m, 'oro'); for (const y of [l - 8, l * 0.32]) m.torno(ORO, [0, y, 0], [[1, 1], [2.1, 0.7], [2.1, -0.7], [1, -1]], { nu: 8 }); m.trama().acabado(0.75, 0.9); m.elip(luz, [0, l - 0.6, 0], [3, 3.3, 3], { nu: 9, nv: 7 }); m.acabado(1, 0); m.elip(tono(luz, 0.7), [-0.9, l + 0.8, 1.9], [1, 1, 1], { nu: 5, nv: 4 }); usa(m, 'liso');
};
export const arco = (col = MADERA, punta) => (m) => { const metal = col === ORO; usa(m, metal ? 'oro' : 'madera'); m.tubo(col, [[0, 17, -3], [0, 15, -5.4], [0, 9.6, -0.6], [0, 0, 2.4], [0, -9.6, -0.6], [0, -15, -5.4], [0, -17, -3]], [0.4, 0.9, 1.5, 1.6, 1.5, 0.9, 0.4], { nu: 7 }); usa(m, 'cuero'); m.cil('#3f2a20', [0, 0, 2.3], 2, 2, 5, { nu: 7 }); usa(m, 'oro'); for (const s of [1, -1]) m.cil(ORO, [0, s * 5, 1.5], 1.9, 1.9, 1, { nu: 7 }); usa(m, 'liso'); m.tubo('#f4ecd8', [[0, 15.4, -5.4], [0, -15.4, -5.4]], 0.34, { nu: 4, n: 1 }); if (punta) { m.acabado(0.9, 0); m.elip(punta, [0, 0, 9], [1.3, 1.3, 2.6], { nu: 6, nv: 5 }); usa(m, 'madera', true); m.cil('#e0cfa0', [0, 0, 1], 0.5, 0.5, 14, { r: [PI / 2, 0, 0], nu: 4 }); } };
export const escudo = (col, borde = ORO, k = 1, { signo = borde, gastado = false } = {}) => (m) => {
  const b = [[0, 11.6], [4, 9.8], [8.2, 10], [8.4, 2], [7.4, -3.4], [4.6, -8.4], [0, -12.4], [-4.6, -8.4], [-7.4, -3.4], [-8.4, 2], [-8.2, 10], [-4, 9.8]].map(([x, y]) => [x * k, y * k]), e = (q, g = b) => g.map(([x, y]) => [x * q, y * q]);
  usa(m, 'metal'); m.placa(borde, [-1, 1, 3], b, 2.6); usa(m, gastado ? 'tablon' : 'pintado', false, 0.7); m.acabado(0, gastado ? 0.1 : 0.6); m.placa(col, [-1, 1, 4.1], e(0.84), 2.4); usa(m, gastado ? 'metal' : 'oro'); m.placa(signo, [-1, 1.6 * k, 5.4], [[0, 7.4], [1.4, 2], [5.6, 1], [1.8, -1.4], [0, -8], [-1.8, -1.4], [-5.6, 1], [-1.4, 2]].map(([x, y]) => [x * k, y * k]), 1.2); m.elip(tono(signo, 0.25), [-1, 1.8 * k, 6], [1.9 * k, 1.9 * k, 1.3 * k], { nu: 8, nv: 5 }); for (const i of [1, 4, 6, 8, 11]) m.elip(tono(borde, 0.3), [-1 + b[i][0] * 0.91, 1 + b[i][1] * 0.91, 4.6], [0.8 * k, 0.8 * k, 0.6], { nu: 5, nv: 4 });
};

/* ---------- Ropa y cabeza ---------- */
export const hombreras = (col, { orla = ORO, capas = 2, pecho = true, pua } = {}) => (m, t, a) => {
  lados((s) => { for (let i = capas - 1; i >= 0; i--) { usa(m, 'metal'); m.elip(i % 2 ? tono(col, -0.12) : col, [s * (9.4 + i * 1.1) * a, t - 2 - i * 2.5, 0], [(5.5 - i * 0.2) * a, 4.6, 5.9 * a], { hasta: 0.58, nu: 13, r: [0, 0, -s * 0.22] }); } if (orla) { usa(m, 'oro'); m.toro(orla, [s * 9.7 * a, t - 2.6, 0], 5.5 * a, 0.7, { r: [PI / 2, s * 0.22, 0], nu: 14, nv: 4 }); } if (pua) { usa(m, 'hueso'); for (const q of [-2.6, 1.4]) m.cil(pua, [s * 11.6 * a, t + 3.6, q], 0, 1.5 * a, 7 * a, { nu: 5, r: [0, 0, -s * 0.5] }); } });
  if (pecho) { usa(m, 'metal'); m.elip(col, [0, t - 7, 2.4], [7.9 * a, 6.9, 5.7 * a], { nu: 14, nv: 9 }); bloque(m, tono(col, 0.3), [0, t - 7.4, 2.4 + 5.5 * a], [1, 10, 1]); if (orla) { usa(m, 'oro'); m.torno(orla, [0, t - 0.6, 0.6], [[4, 1.2], [5.6 * a, 0.6], [5.8 * a, -0.6], [4, -1]], { nu: 12, fondo: 0.9 }); } }
};
export const capa = (col, largo = 25, { ribete = null, rota = false, signo } = {}) => (m, t, a) => {
  m.hueso(H.tela, [0, t - 1, -5]); usa(m, 'tela'); const P = (d) => (u, v) => { const x = (u - 0.5) * (13 + v * 9) * a; return [x, t - 1 - v * largo, d - v * 5 + cos(u * PI * 5) * v * 1.5]; };
  m.rejilla(12, 6, P(-6.5), ribete ? (u, v) => (v > 0.95 ? ribete : col) : col, { abierta: true, frente: [0, 0, -1] }); m.rejilla(12, 5, P(-5.9), tono(col, -0.4), { abierta: true, frente: [0, 0, 1] });
  if (rota) { const q = dado(4), l = []; for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, p = P(-6.5)(u, 0.97); l.push([p, [0, -1, -0.15], [0, 0.1, -1], 5 + q() * 5, 3.2 * a, col], [[p[0], p[1], p[2] + 0.4], [0, -1, -0.15], [0, 0.1, 1], 5 + q() * 5, 3.2 * a, tono(col, -0.4)]); } m.hojas(l); }
  else if (ribete) { usa(m, 'oro'); m.acabado(0, 0.5); m.tubo(ribete, Array.from({ length: 9 }, (_, i) => P(-6.2)(i / 8, 1)), 0.9, { nu: 5, n: 14 }); }
  if (signo) { usa(m, 'oro'); m.placa(signo, [0, t - 11, -9.6], [[0, 5], [1.4, 1.4], [4.4, 0], [1.4, -1.4], [0, -6], [-1.4, -1.4], [-4.4, 0], [-1.4, 1.4]], 0.8, { r: [0.2, 0, 0] }); }
  m.hueso(H.cuerpo); usa(m, 'oro'); lados((s) => m.elip(ribete || HIERRO, [s * 5.6 * a, t - 2, 4.4 * a], [1.5, 1.5, 1], { nu: 7, nv: 5 }));
};
export function yelmo(col, { pluma, rendija = '#16131c', luz = 0, cuernos, orla } = {}) {
  return (m) => {
    usa(m, 'metal'); m.torno(col, [0, 0, 0], [[0, 10.8], [5, 10.2], [9, 5.8], [9.7, 0.6], [9.3, -6], [7.8, -9.6], [0, -9.6]], { suave: 9, nu: 17 }); m.placa(tono(col, -0.18), [0, -4.2, 7.4], [[0, 5.4], [6, 3.4], [6.6, -1], [3.6, -6], [0, -7.6], [-3.6, -6], [-6.6, -1], [-6, 3.4]], 4.4); m.trama().acabado(luz, 0.1); bloque(m, rendija, [0, 1.2, 8.9], [11.4, 2.3, 2.2]); usa(m, 'metal'); bloque(m, tono(col, 0.3), [0, 2, 9.4], [1.8, 15, 1.9]); m.torno(orla || tono(col, 0.25), [0, 3.4, 0], [[8, 1], [10.2, 0.8], [10.3, -0.7], [8, -1]], { nu: 17 });
    m.trama().acabado(0, 0); for (const s of [-1, 1]) for (const i of [0, 1, 2]) bloque(m, '#16131c', [s * (2.4 + i * 1.5), -4.6 + i * 0.3, 9.5 - i * 0.5], [0.7, 3.4, 0.8]);
    if (pluma) { usa(m, 'pelo'); m.tubo(pluma, [[0, 9, 4], [0, 16.4, 0], [0, 15.6, -8], [0, 5, -13]], [1.6, 3.6, 4, 1], { plano: 2, nu: 8 }); }
    if (cuernos) { usa(m, 'hueso'); lados((s) => { m.tubo(cuernos, [[s * 8, 4, 0], [s * 14, 5.4, 1], [s * 17.4, 11, 2], [s * 16, 18, 2.4]], [3, 2.6, 1.7, 0.2], { nu: 8 }); usa(m, 'oro'); m.toro(ORO, [s * 9.8, 4.2, 0.2], 2.9, 0.8, { r: [0, PI / 2, 0], nu: 9, nv: 4 }); usa(m, 'hueso'); }); }
  };
}
/** Casco que deja ver la cara, con nasal y cimera. */
yelmo.abierto = (col, pluma) => (m) => { usa(m, 'metal'); m.casco(col, [8.2, 8.6, 7.8], { extra: 1.7, borde: (p) => (cos(p) > 0.4 ? 1.02 : 1.75) }); m.aro(ORO, [8.2, 8.6, 7.8], { extra: 2, borde: (p) => (cos(p) > 0.4 ? 1.04 : 1.72), r: 0.8, alto: 1.1, nu: 18 }); bloque(m, col, [0, 1.6, 8.6], [1.7, 6, 1.5]); if (pluma) { usa(m, 'pelo'); m.tubo(pluma, [[0, 8.6, 2], [0, 15, -1], [0, 14, -7], [0, 6, -10.6]], [1, 2.6, 3, 0.6], { plano: 1.9, nu: 7 }); } };
export const capucha = (col, orla) => (m) => { usa(m, 'tela'); m.casco(col, [8.4, 9, 8.2], { extra: 2, borde: (p) => (cos(p) > 0.35 ? 0.95 : 2.35), nu: 22 }); m.tubo(col, [[0, 6, -5], [0, 8, -11], [0, 3, -16]], [5, 3, 0.3], { nu: 8 }); m.aro(orla || tono(col, -0.3), [8.4, 9, 8.2], { extra: 2.2, borde: (p) => (cos(p) > 0.35 ? 0.96 : 2.3), r: 0.9, alto: 1.2, nu: 20 }); m.hueso(H.cuerpo); m.hueso(H.cabeza, [0, 0, 0]); };
export const orejas = (col, l = 9, aro = false) => (m) => lados((s) => { usa(m, 'bicho'); m.tubo(col, [[s * 7, 0.6, 0], [s * (7 + l * 0.5), 2.6, -0.6], [s * (7 + l), 4.6, -2]], [3, 2.6, 0.2], { plano: 0.4, ref: [0, 1, 0], nu: 7 }); m.tubo(tono(col, -0.35), [[s * 7.6, 0.7, 0.9], [s * (7 + l * 0.45), 2.3, 0.6], [s * (7 + l * 0.8), 3.7, -0.8]], [1.7, 1.4, 0.1], { plano: 0.3, ref: [0, 1, 0], nu: 5 }); if (aro) { usa(m, 'oro'); m.toro(ORO, [s * (7 + l * 0.5), -0.8, 0], 1.6, 0.5, { nu: 9, nv: 4 }); } usa(m, 'liso'); });
export const colmillos = (m, k = 1) => { usa(m, 'hueso'); lados((s) => m.tubo('#fff3d6', [[s * 2.8 * k, -5.4 * k, 6.6 * k], [s * 3.4 * k, -3 * k, 7.8 * k], [s * 3.1 * k, -0.9 * k, 8 * k]], [1.2 * k, 0.9 * k, 0.1], { nu: 5, n: 3 })); usa(m, 'liso'); };
/** Boca ancha con dientes, para trasgos, orcos y ogros. */
export const bocaza = (m, piel, k = 1) => { usa(m, 'bicho'); m.elip(tono(piel, -0.08), [0, -4.4 * k, 4.2 * k], [5.6 * k, 3.4 * k, 4.4 * k], { nu: 10, nv: 6 }); m.trama().acabado(0, 0.3); m.elip('#3a1218', [0, -3.6 * k, 7.9 * k], [3.8 * k, 1, 0.9 * k], { nu: 9, nv: 4 }); usa(m, 'liso'); };
export const corona = (m, r = 7, y = 8, col = ORO, gema = '#e2304a') => { usa(m, 'oro'); m.torno(col, [0, y, 0], [[r - 1.6, 2], [r, 2], [r + 0.5, 0], [r, -2], [r - 1.6, -2]], { nu: 16 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = sin(a) * (r - 0.6), z = cos(a) * (r - 0.6); m.trama().acabado(0, 0.95); m.cil(col, [x, y + 4, z], 0.3, 1.9, 5, { nu: 5 }); m.elip(i % 2 ? gema : '#fff4d0', [x, y + 6.9, z], [0.9, 0.9, 0.9], { nu: 5, nv: 4 }); if (i % 2 === 0) { m.acabado(0.45, 0.9); m.elip(i % 4 ? '#4ab0ff' : gema, [sin(a) * (r + 0.3), y, cos(a) * (r + 0.3)], [1.5, 1.5, 1.5], { nu: 6, nv: 4 }); } } usa(m, 'tela'); m.elip(tono(gema, -0.4), [0, y + 1, 0], [r - 1.4, 3.6, r - 1.4], { nu: 9, nv: 5 }); usa(m, 'liso'); };
