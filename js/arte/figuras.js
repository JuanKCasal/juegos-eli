// Figuras en 3D: el héroe con todas sus piezas, los zombis, los jefes, el gato y las mascotas.
// Medidas propias: los pies están en y = 0, el frente mira a +z y un niño mide unos 96 de alto.
import { modelo, tono, mezcla, redondo, estrella, corazon, cuadro, TAU, HUESO as H } from './modelar.js';
import { PIEL, COLORES, color } from './personaje.js';

const { sin, cos, max, min, sqrt, abs, PI } = Math;
const TINTA = '#231d24', BLANCO = '#fffaf0', METAL = '#aeb6bd', ORO = '#ffc93d';
const CABEZA = [31, 27.5, 27];
const suave = (k) => k * k * (3 - 2 * k);
/** Punto sobre la cara; alza lo separa de la piel. */
const cara = (x, y, alza = 0) => { const k = 1 + alza / 27, q = max(0, 1 - (x / CABEZA[0]) ** 2 - (y / CABEZA[1]) ** 2); return [x * k, y * k, CABEZA[2] * sqrt(q) * k]; };
/** Límite del pelo o del gorro: ángulo desde la coronilla al frente, a los lados y atrás. */
const limite = (f, l, a, onda) => (phi) => { const c = cos(phi), k = c > 0 ? mezcla(l, f, suave(min(1, c * 1.25))) : mezcla(l, a, suave(-c)); return k + (onda ? onda(phi) : 0); };
const lados = (f) => { f(-1); f(1); };

/* ================= Persona ================= */
/** a: aspecto. zombi: piel podrida, brazos al frente. detalle: 1 en el editor, menos en la horda. */
export function persona(a, { zombi = false, detalle = 1 } = {}) {
  const m = modelo({ detalle }), piel = a.pielHex || (zombi ? '#a9bf86' : PIEL[a.piel]);
  const ropa = color(a, 'colorRopa'), ropa2 = color(a, 'colorRopa2', tono(ropa, ropa === '#ffffff' ? -0.3 : 0.55)), pant = color(a, 'pantalon');
  const w = (a.ancho || 1) * ({ delgada: 0.86, ancha: 1.18, redonda: 1.4 }[a.figura] || 1), panza = a.figura === 'redonda' || a.ancho > 1.4 ? 1.22 : 1;
  const alza = { plataforma: 6, patines: 5, cohete: 3 }[a.zapatos] || 0;
  const cadera = (a.adulto ? 25 : { baja: 16, alta: 29, gigante: 36 }[a.altura] || 21.5) + alza, T = a.adulto ? 41 : { baja: 24, alta: 34, gigante: 41 }[a.altura] || 28;
  const ec = a.adulto ? 0.9 : { chica: 0.85, 'cabezón': 1.2 }[a.craneo] || 1, cuello = cadera + T;
  const formaCraneo = { huevo: [0.88, 1.16, 0.95], cuadrada: [1, 1.02, 1] }[a.craneo] || [1, 1, 1];
  const c = { m, a, zombi, piel, ropa, ropa2, pant, w, T, cadera, cuello, alza, detalle };
  // torso: radio según la altura y punto sobre su superficie
  c.radio = (y) => { const k = max(0, min(1, y / T)), r = k < 0.35 ? mezcla(20.5, 21.5 * panza, sin(k / 0.35 * PI / 2)) : mezcla(21.5 * panza, 12.5, ((k - 0.35) / 0.65) ** (panza > 1 ? 2.3 : 1.7)); return r * w; };
  c.fondo = 0.8;
  c.torso = (s = 1) => (x, y, al = 0) => { const r = c.radio(y) + al; return [x, y, s * c.fondo * sqrt(max(0, r * r - x * x))]; };

  piernas(c);
  m.en({ p: [0, cadera, 0] }, () => { m.hueso(H.cuerpo); tronco(c); brazos(c); if (!zombi || a.extra === 'mochila') espalda(c); });
  m.en({ p: [0, cuello + 21.5 * ec * formaCraneo[1], 0], e: formaCraneo.map((k) => k * ec) }, () => { m.hueso(H.cabeza, [0, -22, 0]); cabeza(c); });
  return m.cerrar({ sombra: cadera + 10 });
}

/** Persona muy simple: solo sirve para que la horda dé sombra con poco trabajo. */
export function siluetaPersona() {
  const m = modelo({ detalle: 0.3 }), op = { nu: 7, nv: 5 };
  m.elip('#fff', [0, 78, 0], [30, 26, 27], op); m.elip('#fff', [0, 38, 0], [20, 20, 15], op); for (const x of [-10, 10]) m.caja('#fff', [x, 11, 0], [13, 22, 15], { canto: 1 }); m.caja('#fff', [0, 46, 18], [34, 7, 26], { canto: 1 });
  return m.cerrar({ sombra: 0 });
}

/* ---------- Piernas y zapatos ---------- */
function piernas({ m, a, zombi, piel, pant, w, cadera, detalle }) {
  const x = 9.4 * w, r = 8.6 * w, f = a.piernas, corta = f === 'corto' || f === 'falda' || f === 'tutú' || f === 'calzoncillos';
  m.acabado(0, f === 'metal' ? 0.8 : 0.12);
  const osc = tono(pant, -0.2), cla = tono(pant, 0.45);
  lados((s) => {
    m.hueso(s < 0 ? H.piernaI : H.piernaD, [s * x, cadera, 0]);
    const y1 = cadera + 3, y0 = 4;
    if (corta || (zombi && s > 0)) {
      m.cil(piel, [s * x, (y1 + y0) / 2, 0], r * 0.72, r * 0.62, y1 - y0, { nu: 10 });
      if (f !== 'falda' && f !== 'tutú') m.cil(pant, [s * x, y1 - (f === 'calzoncillos' ? 3 : 5), 0], r, r * 1.04, f === 'calzoncillos' ? 7 : 11, { nu: 12, bisel: 2 });
    } else if (f === 'bombacho') { m.elip(pant, [s * x, y0 + (y1 - y0) * 0.52, 0], [r * 1.22, (y1 - y0) * 0.55, r * 1.2]); m.toro(osc, [s * x, y0 + 2.5, 0], r * 0.7, 2, { r: [PI / 2, 0, 0] }); }
    else {
      m.cil(pant, [s * x, (y1 + y0) / 2, 0], r, r * (f === 'deportivo' ? 0.84 : 0.98), y1 - y0, { nu: 12, bisel: 2 });
      if (f === 'cargo') m.caja(osc, [s * (x + r * 0.9), cadera * 0.55, 0], [4, 9, 10]);
      if (f === 'deportivo') for (const d of [-1.7, 1.7]) m.tubo(BLANCO, [[s * (x + r * 0.96), y1 - 2, d], [s * (x + r * 0.86), y0 + 2, d]], 0.8, { nu: 5 });
      if (f === 'roto') { m.elip(piel, [s * x, cadera * 0.55 + s * 2, r * 0.62], [4.6, 3.8, 3.4]); m.tubo(cla, [[s * x - 5, cadera * 0.55 + s * 2 + 3, r * 0.86], [s * x + 5, cadera * 0.55 + s * 2 + 3.4, r * 0.86]], 0.8, { nu: 5 }); }
      if (f === 'metal') { m.elip(cla, [s * x, cadera * 0.58, r * 0.55], [6 * w, 5, 5]); m.toro(osc, [s * x, cadera * 0.3 + 2, 0], r * 0.96, 1.2, { r: [PI / 2, 0, 0] }); }
      if (f === 'largo' && detalle > 0.8) m.toro(osc, [s * x, y0 + 1.6, 0], r * 0.92, 1.3, { r: [PI / 2, 0, 0], nv: 5 });
    }
    zapato(m, a, zombi && s > 0 ? 'descalzo' : a.zapatos, s, x, piel, detalle);
  });
  m.hueso(H.cuerpo);
  if (f === 'falda') { const g = (phi) => 1 + 0.07 * sin(phi * 9); m.casco(pant, [25 * w, 19, 22 * w], { p: [0, cadera - 12, 0], borde: () => 1.5, bulto: (phi, t) => (g(phi) - 1) * 26 * t, extra: 0, nu: 30, nv: 5 }); m.toro(osc, [0, cadera + 4, 0], 20.6 * w, 1.6, { r: [PI / 2, 0, 0], e: [1, 0.82, 1], nu: 22 }); }
  if (f === 'tutú') for (const [k, y, col] of [[1, cadera - 3, pant], [1.12, cadera + 0.5, cla], [0.92, cadera + 3.5, pant]]) m.torno(col, [0, y, 0], [[0, 2], [19 * w, 2], [30 * w * k, 0], [19 * w, -2], [0, -2]], { nu: 26, e: [1, 1, 0.86] });
}
function zapato(m, a, tipo, s, x, piel, detalle) {
  const col = color(a, 'colorZapatos', '#2a2422'), osc = tono(col, -0.35), cla = tono(col, 0.45);
  const base = (cc, lar = 12.5, an = 8.6, al = 6, z = 3, y = 0) => m.elip(cc, [s * x, y, z], [an, al * 1.9, lar], { hasta: 0.5, cubo: 0.85, nu: 14, nv: 7 });
  const suela = (cc, h = 2.4, lar = 13.2, y = h / 2) => m.elip(cc, [s * x, y, 3], [9.3, h * 0.75, lar], { cubo: 0.7, nv: 6 });
  m.acabado(0, 0.35);
  if (tipo === 'descalzo') { m.elip(piel, [s * x, 0, 3], [7.6, 9, 11], { hasta: 0.5, nv: 6 }); if (detalle > 0.6) for (let i = -1; i <= 1; i++) m.elip(piel, [s * x + i * 4.4, 2.4, 12.5 - abs(i) * 1.4], [2.7, 2.6, 3], { nu: 7, nv: 5 }); return; }
  if (tipo === 'zapatos') return void (base(col), detalle > 0.8 && suela(osc, 2));
  if (tipo === 'zapatillas') { base(col, 13, 8.8, 6.6); suela(BLANCO, 3); m.elip(BLANCO, [s * x, 4, 11.5], [6.6, 4.4, 5]); for (const z of [3, 6]) m.tubo(BLANCO, [[s * x - 3.6, 10.6 - z * 0.45, z + 1], [s * x + 3.6, 10.6 - z * 0.45, z + 1]], 0.9, { nu: 5 }); return; }
  if (tipo === 'botas') { base(col, 13, 9.2, 7); m.cil(col, [s * x, 9, 0], 8.8, 8.8, 12, { bisel: 2 }); m.toro(cla, [s * x, 14.4, 0], 8.2, 2, { r: [PI / 2, 0, 0] }); suela(osc, 3.2, 14); m.caja(cla, [s * x, 9, 9], [6, 2, 2]); return; }
  if (tipo === 'plataforma') { base(col, 12.5, 8.8, 6, 3, 7); m.caja(osc, [s * x, 4, 3], [17, 8, 24], { canto: 3 }); m.caja(cla, [s * x, 4, 3], [17.6, 2, 24.6], { canto: 1 }); return; }
  if (tipo === 'pantuflas') { base(col, 14, 9.8, 7.6); lados((q) => { m.elip(col, [s * x + q * 3.6, 14, 8], [2.4, 7, 2], { r: [-0.35, 0, -q * 0.22] }); m.elip('#ffb3c7', [s * x + q * 3.6, 14, 9.4], [1.2, 5, 1], { r: [-0.35, 0, -q * 0.22] }); m.elip(TINTA, [s * x + q * 3.4, 8.2, 14], [1.2, 1.4, 0.9], { lustre: 1 }); }); m.elip('#ff7d94', [s * x, 6.4, 16.6], [1.5, 1.2, 1]); return; }
  if (tipo === 'patines') { base(col, 13, 8.8, 6.6, 3, 5); m.cil(col, [s * x, 13, 0], 8.4, 8.6, 9, { bisel: 2 }); m.caja(METAL, [s * x, 5, 3], [7, 2, 24]); for (const z of [-5, 11]) lados((q) => m.cil(cla, [s * x + q * 4.6, 3.2, z], 3.4, 3.4, 3.4, { r: [0, 0, PI / 2] })); return; }
  if (tipo === 'aletas') { base(col, 11, 8.4, 6); m.placa(col, [s * x, 1.4, 19], [[-5, -10], [5, -10], [9, 6], [12, 13], [5, 10], [0, 14], [-5, 10], [-12, 13], [-9, 6]], 2.6, { r: [PI / 2, 0, 0], e: [1, 1, 1] }); return; }
  if (tipo === 'sandalias') { m.elip(BLANCO, [s * x, 1, 2.6], [7.6, 9, 11], { hasta: 0.5 }); m.cil(BLANCO, [s * x, 9, 0], 6.8, 7, 9, { bisel: 2 }); m.toro('#e2473f', [s * x, 12, 0], 6.6, 1, { r: [PI / 2, 0, 0] }); suela(osc, 3); for (const z of [1, 8]) m.toro(col, [s * x, 2, z], 7.8, 1.7, { arco: 0.5, desde: -PI / 2, plano: 1.8 }); return; }
  if (tipo === 'cohete') { base(col, 13, 9.2, 7, 3, 3); m.cil(col, [s * x, 12, 0], 8.8, 9, 11, { bisel: 2 }); m.cil(METAL, [s * x, 2.4, -3], 5, 6.4, 5); m.placa(cla, [s * (x + 9), 11, -4], [[0, 7], [6, -5], [0, -4]], 2, { r: [0, s < 0 ? PI : 0, 0] }); m.acabado(1, 0); m.elip(['#fff3a0', '#ff8a2b'], [s * x, 0.6, -3], [4.4, 2.6, 4.4]); return m.acabado(0, 0.25); }
  if (tipo === 'garras') { base(col, 13, 9.8, 7); for (let i = -1; i <= 1; i++) m.cil(BLANCO, [s * x + i * 5.4, 3.4, 15.5 - abs(i) * 1.6], 0.3, 2.5, 7, { r: [PI / 2 + 0.3, 0, 0], nu: 7 }); }
}

/* ---------- Tronco y ropa ---------- */
function tronco(c) {
  const { m, a, zombi, piel, ropa, ropa2, T, w } = c, d = c.detalle, t = a.ropa, f = c.torso(1), at = c.torso(-1), osc = tono(ropa, -0.28);
  const metal = t === 'armadura' || t === 'robot' || t === 'espacial';
  m.acabado(0, metal ? 0.75 : t === 'llanta' || t === 'púas' ? 0.45 : 0.12);
  const base = { overol: '#efe6d3', chaleco: '#8a8074', esqueleto: '#26222c', 'arcoíris': '#fffaf0' }[t] || ropa, perfil = [];
  for (let i = 0; i <= 8; i++) { const y = T * (1 - i / 8); perfil.push([c.radio(y), y]); }
  m.torno(base, [0, 0, 0], [[0, T + 3], [8, T + 2], ...perfil, [c.radio(0) * 0.8, -3], [0, -4]], { fondo: c.fondo, nu: 20 });
  const banda = (y, h, col, al = 0.7) => m.torno(col, [0, 0, 0], [[c.radio(y + h) - 2, y + h + 0.4], [c.radio(y + h) + al, y + h], [c.radio(y) + al, y], [c.radio(y) - 2, y - 0.4]], { fondo: c.fondo, nu: 20 });
  const boton = (x, y, col, r = 1.9) => m.elip(col, f(x, y, 0.4), [r, r, 1.1], { nu: 8, nv: 5, lustre: 0.7 });
  const cierre = (col = osc) => m.linea(col, [[0, T - 1], [0, T * 0.5], [0, 0]], 1, f);
  const pega = (col, b, al = 0.7, op) => m.pegatina(col, b, f, { alza: al, ...op });
  const bolsillo = (x, y, an, al, col) => m.caja(col, f(x, y, 0.6), [an, al, 3], { r: [0, x * 0.035 / w, 0] });
  const solapas = (col) => lados((s) => m.placa(col, f(s * 6, T * 0.76, 0.7), [[-s * 4, 7], [s * 4.6, 8], [s * 5, -1], [-s * 4.6, -11]], 1.8, { r: [-0.22, s * 0.3, 0] }));
  const cuelloAlto = (col, r = 13) => m.toro(col, [0, T - 1, 0], r * w ** 0.5, 3.2, { r: [PI / 2, 0, 0], e: [1, 0.84, 1] });
  const h = T / 28;

  if (t === 'chaqueta' || t === 'remendada') { cierre(); if (d > 0.7) for (const y of [20, 13, 6]) boton(4, y * h, tono(ropa2, -0.1)); banda(0, 3.4, osc); cuelloAlto(osc); }
  if (t === 'remendada') { pega('#d9a84a', cuadro(5.5, 5, -10 * w, 17 * h)); pega('#b04a3a', cuadro(5.5, 4.6, 12 * w, 8 * h)); lados((s) => { for (const q of [-3, 0, 3]) m.linea(BLANCO, [[s * 11 * w + q, (s < 0 ? 21 : 11) * h], [s * 11 * w + q + 0.5, (s < 0 ? 24 : 14) * h]], 0.6, (x, y) => f(x, y, 1.2), { n: 2 }); }); }
  if (t === 'sudadera') { m.placa(osc, f(0, 6.5 * h, 0.4), [[-7, 5], [7, 5], [11, -5], [-11, -5]], 3); cuelloAlto(osc, 14); lados((s) => m.tubo(ropa2, [f(s * 4, T - 3, 2), f(s * 5, T * 0.62, 1.4)], [0.9, 1.3], { nu: 5 })); banda(0, 3, osc); m.elip(osc, [0, T - 3, -c.radio(T * 0.8) * 0.8], [12, 8, 6]); }
  if (t === 'rayas') { for (const y of [3, 11, 19]) banda(y * h, 4 * h, ropa2, 0.35); cuelloAlto(ropa2, 11); }
  if (t === 'overol') { banda(-1, 11 * h, ropa, 0.8); m.placa(ropa, f(0, 14.5 * h, 0.5), [[-10, 7], [10, 7], [11, -7], [-11, -7]], 2.6, { r: [-0.1, 0, 0] }); bolsillo(0, 14 * h, 10, 7, osc); lados((s) => { m.tubo(ropa, [f(s * 8.5, 19 * h, 0.8), [s * 9.5, T + 1.5, 2], at(s * 8, 14 * h, 0.8)], 2.4, { plano: 0.45 }); m.elip(ORO, f(s * 8.4, 20 * h, 2.4), [2, 2, 1], { nu: 8, nv: 5, lustre: 0.9 }); }); }
  if (t === 'vestido') { m.casco(ropa, [23 * w, 21, 20 * w], { p: [0, 1, 0], borde: () => 1.62, extra: 2, bulto: (p, q) => 1.4 * sin(p * 8) * q, nu: 28, nv: 6 }); for (const [x, y] of [[-8, 21], [7, 19], [0, 14.5]]) pega(ropa2, redondo(2.4, 2.4, x, y * h, 8), 0.8); m.placa(ropa2, f(0, T - 4, 1.2), [[-7, 4], [0, 1.6], [7, 4], [7, -4], [0, -1.6], [-7, -4]], 2.4); }
  if (t === 'armadura') { m.placa(tono(ropa, 0.25), f(0, 15 * h, 0.2), [[-14, 9], [0, 11], [14, 9], [13, -4], [0, -10], [-13, -4]], 4, { r: [-0.12, 0, 0] }); m.placa(ropa2, f(0, 16 * h, 3), estrella(5.5, 0, 0, 4), 2); lados((s) => m.elip(tono(ropa, 0.25), [s * 17 * w, T - 4, 0], [9, 7, 9])); banda(1, 4, osc, 1.6); }
  if (t === 'estrella') { pega(ropa2, estrella(8.6, 0, 14 * h), 0.9, { centro: [0, 14 * h] }); cuelloAlto(ropa2, 11); }
  if (t === 'corazón') { pega(ropa2, corazon(9, 0, 14 * h), 0.9); banda(0, 2.6, ropa2); }
  if (t === 'chaleco') { lados((s) => { m.placa(ropa, f(s * 11 * w, T * 0.48, 0.6), [[-6.5 * w, 12 * h], [6 * w, 12 * h], [8 * w, -12 * h], [-7 * w, -12 * h]], 4, { r: [-0.08, s * 0.5, 0] }); m.caja(osc, f(s * 12 * w, 8 * h, 3), [9, 7, 4], { r: [0, s * 0.5, 0] }); m.caja(ropa2, f(s * 12 * w, 11.6 * h, 4), [9.6, 2.4, 4], { r: [0, s * 0.5, 0] }); }); m.torno(ropa, [0, 0, 0], [[13 * w, T], [c.radio(T * 0.5) + 1.5, T * 0.5], [c.radio(0) + 1.5, 1], [10, 0]], { fondo: c.fondo, e: [0.96, 1, 1], p: [0, 0, -2.6] }); }
  if (t === 'llanta') { m.tubo(ropa2, [f(-12 * w, T - 3, 1), f(0, T * 0.5, 1), f(13 * w, 2, 1)], 2, { plano: 0.4 }); lados((s) => { m.toro('#34313a', [s * 18 * w, T - 3, 0], 6.4, 4, { r: [0, 0, -s * 0.5], e: [1, 1, 1.2] }); m.elip(METAL, [s * 18 * w, T - 3, 0], [4, 4, 4.6]); }); m.caja(METAL, f(0, 2.4, 1), [9, 5, 2.4]); }
  if (t === 'camiseta') { cuelloAlto(ropa2, 10.5); pega(ropa2, redondo(6.5, 6.5, 0, 14 * h, 14)); lados((s) => pega(TINTA, redondo(1.1, 1.8, s * 2.3, 15.6 * h, 7), 1.2)); m.linea(TINTA, [[-3.4, 12.6 * h], [0, 10.8 * h], [3.4, 12.6 * h]], 0.7, (x, y) => f(x, y, 1.2)); }
  if (t === 'equipo') { pega(ropa2, [[-6, 21 * h], [6, 21 * h], [6, 17.5 * h], [1, 7 * h], [-3.4, 7 * h], [1.4, 17.5 * h], [-6, 17.5 * h]], 0.9, { centro: [1.6, 18.6 * h] }); banda(0, 2.6, ropa2); cuelloAlto(ropa2, 10.5); lados((s) => m.tubo(ropa2, [f(s * 15 * w, T - 5, 0.4), f(s * 18 * w, 3, 0.4)], 1.3, { nu: 5 })); }
  if (t === 'esqueleto') { const b = '#fff8e4'; m.tubo(b, [f(0, T - 3, 0.4), f(0, 3, 0.6)], 1.7); for (const [y, q] of [[21, 9.5], [15.5, 11], [10, 9.5]]) lados((s) => m.linea(b, [[s * 2, y * h], [s * q * 0.7, (y + 1.6) * h], [s * q, (y - 1.8) * h]], 1.35, f)); m.elip(b, f(0, 3, 0.4), [8, 3, 2]); }
  if (t === 'karate') { solapas(tono(ropa, -0.08)); m.linea(osc, [[-7, T - 2], [2, T * 0.55], [8, 8 * h]], 0.9, f); banda(5 * h, 4.4, ropa2 === tono(ropa, 0.55) ? TINTA : ropa2, 1.4); m.elip(TINTA, f(0, 7.4 * h, 2), [3, 2.6, 2]); lados((s) => m.tubo(TINTA, [f(s, 7 * h, 2.6), f(s * 4, 0, 3), f(s * 5, -6, 3)], 1.7, { plano: 0.4 })); }
  if (t === 'elegante') { m.placa(BLANCO, f(0, T * 0.7, 0), [[-7, 9 * h], [7, 9 * h], [0, -10 * h]], 2, { r: [-0.2, 0, 0] }); if (!a.cuello || a.cuello === 'ninguno') m.placa(tono(ropa2, -0.05), f(0, T * 0.68, 1.4), [[-2, 8 * h], [2, 8 * h], [2.6, -5 * h], [0, -9 * h], [-2.6, -5 * h]], 1.8, { r: [-0.2, 0, 0] }); solapas(tono(ropa, 0.14)); for (const y of [8, 3]) boton(0, y * h, osc); pega(ropa2, cuadro(3, 1.6, 11 * w, 19 * h), 0.9); }
  if (t === 'universitaria') { cierre(ropa2); banda(0, 3.6, ropa2); cuelloAlto(ropa2, 11.5); pega(ropa2, estrella(5, -9 * w, 17 * h), 0.9, { centro: [-9 * w, 17 * h] }); if (d > 0.7) for (const y of [21, 14, 7]) boton(3, y * h, BLANCO); }
  if (t === 'abrigo') { m.casco(ropa, [22 * w, 15, 19 * w], { p: [0, 1, 0], borde: () => 2.1, extra: 2, nu: 24, nv: 6 }); cierre(); solapas(ropa2); banda(6 * h, 3.6, osc, 2); m.caja(ORO, f(0, 7.8 * h, 2.6), [6, 5, 2]); for (const y of [20, 14]) lados((s) => boton(s * 5, y * h, osc)); }
  if (t === 'hawaiana') { cierre(); solapas(ropa2); for (const [x, y] of [[-12, 17], [11, 12], [-9, 6], [13, 21], [5, 4]]) { pega(ropa2, estrella(4, x * w, y * h, 5, 0.6), 0.6, { centro: [x * w, y * h] }); pega('#ffd23f', redondo(1.3, 1.3, x * w, y * h, 6), 1.1); } }
  if (t === 'púas') { cierre(METAL); solapas(osc); for (const y of [4, 10]) for (const x of [-15, -9, 9, 15]) { const q = f(x * w, y * h); m.cil(METAL, q, 0.2, 1.9, 4, { r: [PI / 2, 0, 0], nu: 7, lustre: 0.9 }); } lados((s) => { for (const k of [-0.7, 0, 0.7]) m.cil(METAL, [s * (16 + k * 2) * w, T - 1.5 - abs(k) * 2, k * 7], 0.2, 2.3, 7, { r: [k * 0.6, 0, -s * 0.5], nu: 7, lustre: 0.9 }); }); }
  if (t === 'espacial') { cuelloAlto(METAL, 13.5); m.caja(tono(ropa, -0.15), f(0, 12 * h, 0.5), [15, 11, 4]); m.acabado(0.7, 0); for (const [x, k] of [[-4, '#ff4d5e'], [0, '#ffd23f'], [4, '#57e08a']]) m.elip(k, f(x, 14 * h, 3), [1.4, 1.4, 1], { nu: 7, nv: 5 }); m.acabado(0, 0.7); lados((s) => m.tubo(ropa2, [f(s * 7, 9 * h, 1.6), f(s * 14 * w, 5 * h, 2.6), at(s * 12 * w, 12 * h, 1)], 1.5)); banda(1, 3, ropa2, 0.9); }
  if (t === 'dinosaurio') { m.pegatina(ropa2, redondo(11 * w, 12 * h, 0, 12 * h, 16), f, { alza: 0.8 }); for (const y of [7, 13, 19]) m.linea(tono(ropa2, -0.18), [[-8 * w, y * h], [0, (y - 1) * h], [8 * w, y * h]], 0.5, (x, q) => f(x, q, 0.8)); for (const y of [4, 13, 22]) m.cil(ropa2, at(0, y * h, 2.4), 0.4, 4.6, 8, { r: [-PI / 2, 0, 0], e: [0.45, 1, 1], nu: 8 }); }
  if (t === 'robot') { m.caja(tono(ropa, 0.2), f(0, 14 * h, 0), [22, 15, 5]); m.acabado(0.9, 0); m.linea(ropa2, [[-8, 14 * h], [-4, 14 * h], [-2, 18 * h], [1, 10.5 * h], [3.4, 14 * h], [8, 14 * h]], 0.9, (x, y) => [x, y, f(0, 14 * h, 2.9)[2]], { n: 14 }); m.acabado(0, 0.75); banda(2, 3, osc, 1); lados((s) => m.cil(METAL, [s * 18 * w, T - 3, 0], 5.6, 5.6, 7, { r: [0, 0, PI / 2] })); }
  if (t === 'héroe') { m.placa(ropa2, f(0, 17 * h, 0.9), [[-8, 5], [8, 5], [9, 1], [0, -9], [-9, 1]], 2, { r: [-0.14, 0, 0] }); m.placa(ropa, f(0, 17.4 * h, 2.2), [[2, 5], [-4, -1], [-0.6, -1], [-2, -6], [4, 0.6], [0.6, 0.6]], 1.4, { r: [-0.14, 0, 0] }); banda(0.5, 4, ropa2, 1.2); m.caja(ORO, f(0, 2.6, 1.6), [7, 5, 2.4], { lustre: 0.9 }); }
  if (t === 'arcoíris') ['#e2473f', '#ff8a2b', '#ffd23f', '#57b85a', '#3d7de0', '#7b4fd0'].forEach((k, i) => banda(T * (0.8 - i * 0.16), T * 0.16, k, 0.4));
  if (t === 'correo') { banda(1, 4, osc, 1); m.caja(BLANCO, f(9 * w, T * 0.68, 0.6), [11, 7.5, 1.6], { r: [0, 0.35, 0] }); cierre(osc); lados((s) => boton(s * 4, T * 0.4, ORO)); }
  if (zombi) { // agujeros y manchas
    m.acabado(0, 0.1);
    m.pegatina(piel, [[-14, 8], [-11, 11], [-9, 8], [-5, 10], [-5, 6], [-2, 3], [-7, 2.4], [-9, -1], [-11, 3], [-15, 3]].map(([x, y]) => [x * w, y * h]), f, { alza: 0.9 }); m.pegatina(tono(ropa, -0.45), redondo(4.6, 3.2, 10 * w, 13 * h, 9), f, { alza: 0.8 });
  }
  if (a.bomba) { // cartuchos en la panza, con lucecita
    m.acabado(0, 0.35); for (const x of [-12, -6, 0, 6, 12]) { const q = f(x, 11 * h, 3); m.cil('#e2473f', q, 3.2, 3.2, 15, { nu: 8 }); m.cil(TINTA, [q[0], q[1] + 8, q[2]], 1, 1, 3, { nu: 5 }); }
    banda(9.5 * h, 3, TINTA, 6.4); m.acabado(1, 0); m.elip('#ffe14a', f(0, 11 * h, 8), [3.4, 3.4, 2.4]); m.acabado(0, 0.2);
  }
  cuelloPiezas(c, f, at);
}
function cuelloPiezas({ m, a, T, w }, f) {
  const t = a.cuello, col = color(a, 'colorCuello'), osc = tono(col, -0.25), y = T + 0.5, R = 13.5;
  if (!t || t === 'ninguno') return;
  const aro = (cc, r, alto = 1, yy = y, q = R) => m.toro(cc, [0, yy, 0], q, r, { r: [PI / 2 - 0.08, 0, 0], e: [1.08, 0.95, alto], nu: 22 });
  m.acabado(0, 0.15);
  if (t === 'bufanda') { aro(col, 5, 1.1); aro(osc, 3.6, 1, y - 3.5, R + 1.6); m.tubo([col, osc], [[8, T - 2, 13], [11, T - 11, 17], [12, T - 20, 18.5]], [4.4, 5, 5.4], { plano: 0.35 }); }
  if (t === 'corbata') { m.elip(col, f(0, T - 2, 2.4), [3, 2.6, 2]); m.placa(col, f(0, T * 0.58, 2), [[-2, 9], [2, 9], [4.2, -5], [0, -10], [-4.2, -5]], 2.2, { r: [-0.16, 0, 0] }); }
  if (t === 'moño') { lados((s) => m.placa(col, f(s * 5.6, T - 3, 2.6), [[-s * 5, 1.6], [s * 4.6, 5], [s * 5, -5], [-s * 5, -1.6]], 3.4, { r: [-0.2, s * 0.25, 0] })); m.elip(osc, f(0, T - 3, 3.6), [2.6, 3, 2]); }
  if (t === 'púas') { aro('#2b2630', 2.8); for (let i = 0; i < 12; i++) { const g = i / 12 * TAU; m.cil(METAL, [sin(g) * 17, y, cos(g) * 15], 0.2, 1.9, 6, { r: [PI / 2, g, 0], nu: 6, lustre: 1 }); } }
  if (t === 'cadena') { m.acabado(0, 1); for (let i = 0; i < 15; i++) { const g = (i / 14 - 0.5) * PI * 1.1, q = f(sin(g) * 11.5, T - 2 - cos(g) * T * 0.3, 1.6); m.toro(col === '#e2473f' ? ORO : col, q, 1.5, 0.75, { r: [0, 0, g + (i % 2) * 1.2], nu: 9, nv: 5 }); } m.placa(col === '#e2473f' ? ORO : col, f(0, T * 0.52, 2.4), estrella(4.6), 2.2); }
  if (t === 'medalla') { lados((s) => m.tubo(col, [[s * 10, T, 9], f(s * 5, T * 0.8, 1.6), f(0, T * 0.56, 1.8)], 1.7, { plano: 0.4 })); m.cil(ORO, f(0, T * 0.44, 2.4), 5.4, 5.4, 2.4, { r: [PI / 2 - 0.12, 0, 0], lustre: 1 }); m.placa('#fff0a8', f(0, T * 0.44, 4), estrella(3.4), 1.2, { r: [-0.12, 0, 0] }); }
  if (t === 'flores') for (let i = 0; i < 11; i++) { const g = i / 11 * TAU, k = [col, '#ffd23f', '#ffffff'][i % 3]; const q = [sin(g) * (R + 2.5), y - 2.5 - (cos(g) + 1) * 2, cos(g) * (R + 1)]; m.elip(k, q, [4, 3.6, 4], { nu: 8, nv: 5 }); m.elip(tono(k, -0.3), [q[0] * 1.2, q[1], q[2] * 1.22], [1.4, 1.4, 1.4], { nu: 6, nv: 4 }); }
  if (t === 'pañoleta') { aro(col, 3.4, 0.9); m.placa(col, f(0, T * 0.74, 2), [[-12, 7], [12, 7], [0, -10]], 2.4, { r: [-0.25, 0, 0] }); for (const [x, q] of [[-4, 3], [4, 3], [0, -2]]) m.elip(BLANCO, f(x, T * 0.74 + q, 3.6), [1.3, 1.3, 0.8], { nu: 6, nv: 4 }); }
  if (t === 'cascabel') { aro(col, 2.6); m.elip(ORO, f(0, T - 6, 4), [4.4, 4.4, 4.4], { lustre: 1 }); m.caja(TINTA, f(0, T - 8, 7.6), [5, 1.2, 1.6]); }
  if (t === 'gorguera') m.torno(col, [0, y, 0], [[8, 3], [21, 3.4], [22, 0], [21, -3.4], [8, -3]], { nu: 30, e: [1, 1, 0.92] });
}

/* ---------- Brazos y manos ---------- */
function brazos(c) {
  const { m, a, zombi, piel, ropa, ropa2, T, w } = c, t = a.ropa, d = c.detalle;
  const manga = { overol: '#efe6d3', chaleco: '#8a8074', universitaria: ropa2, esqueleto: '#26222c', 'arcoíris': '#fffaf0', espacial: ropa }[t] || ropa, corta = ['camiseta', 'equipo', 'hawaiana', 'chaleco', 'vestido'].includes(t);
  lados((s) => {
    const hx = s * 15.5 * w, hy = T - 6;
    m.acabado(0, ['armadura', 'robot', 'espacial'].includes(t) ? 0.7 : 0.12);
    if (zombi) { // brazos al frente, con la manga rota
      m.hueso(s < 0 ? H.zarpaI : H.zarpaD, [hx, hy, 0]);
      const y = hy + (s < 0 ? 1 : -2), l = a.adulto ? 36 : 29;
      m.tubo(piel, [[hx, hy, 0], [hx * 1.02, y - 1, l * 0.55], [hx * 0.86, y + 1, l]], [5, 4.2, 3.8], { nu: 8, n: 5 });
      m.tubo(manga, [[hx, hy, -1], [hx * 1.05, y - 0.5, l * (s < 0 ? 0.36 : 0.55)]], [6.6, 6.8], { nu: 9, n: 3, punta: 0.1 });
      m.elip(piel, [hx * 0.84, y + 0.5, l + 4.5], [5, 4.4, 5.4], { nu: 9, nv: 6 });
      for (const q of d > 0.5 ? [-2.8, 0, 2.8] : [-2, 2]) m.tubo(piel, [[hx * 0.84 + q, y + 1.6, l + 8], [hx * 0.84 + q * 1.3, y - 1.6, l + 12.5]], [1.9, 1.2], { nu: 5, n: 2 });
      return;
    }
    m.hueso(s < 0 ? H.brazoI : H.brazoD, [hx, hy, 0]);
    const mx = s * 24.5 * w, my = T * 0.16, medio = [s * 23 * w, T * 0.48, 1];
    if (corta) { m.tubo(piel, [[hx, hy, 0], medio, [mx, my + 2, 3]], [4.6, 4.6, 4.2], { nu: 9, n: 7 }); m.tubo(manga, [[hx, hy, 0], [s * 21.5 * w, T * 0.6, 0.6]], [6.6, 6.8], { nu: 10, n: 4, punta: 0.15 }); if (t === 'equipo') m.toro(ropa2, [s * 21.2 * w, T * 0.62, 0.6], 5.7, 1.3, { r: [PI / 2 - 0.1, 0, s * 0.45] }); }
    else {
      m.tubo(manga, [[hx, hy, 0], medio, [mx, my + 2, 3]], [6.4, 6.2, 5.8], { nu: 10, n: 8, punta: 0.3 });
      if (t === 'rayas') for (const k of [0.32, 0.66]) m.toro(ropa2, [mezcla(hx, mx, k) + s * 3.2 * w * (1 - k), mezcla(hy, my, k), 1 + k], 5.7, 1.4, { r: [PI / 2, 0, s * 0.35], plano: 1.5 });
      if (t === 'esqueleto') m.tubo('#fff8e4', [[hx * 1.02, hy, 5.6], [medio[0], medio[1], 6.4], [mx, my + 4, 8]], 1.3, { nu: 5 });
      if (d > 0.7) m.toro(tono(manga, -0.2), [mx, my + 3.4, 2.8], 5, 1.7, { r: [PI / 2 - 0.2, 0, s * 0.15] });
    }
    m.en({ p: [mx + s * 0.6, my - 3, 3.6] }, () => mano(c, s, corta));
  });
  m.hueso(H.cuerpo);
}
function mano({ m, a, piel }, s) {
  const t = a.manos, col = color(a, 'colorManos'), osc = tono(col, -0.25), cla = tono(col, 0.35);
  const dedos = (cc, r = 1.9, l = 5) => { for (const q of [-3, 0, 3]) m.tubo(cc, [[0, -2, q], [-s * 0.6, -3 - l, q * 1.1 + 0.6]], [r, r * 0.8], { nu: 6, n: 3 }); m.tubo(cc, [[-s * 1, 0, 4], [-s * 3.4, -4, 6.4]], [r, r * 0.8], { nu: 6, n: 3 }); };
  const miton = (cc, k = 1) => { m.elip(cc, [0, -1.5, 0], [5.6 * k, 6.2 * k, 6.2 * k]); m.elip(cc, [-s * 2.6 * k, 0, 5.4 * k], [2.4 * k, 3.4 * k, 2.6 * k], { r: [0.5, 0, 0] }); };
  m.acabado(0, 0.2);
  if (t === 'mitones') { miton(col); m.toro(cla, [0, 3.4, -0.2], 4.8, 1.8, { r: [PI / 2, 0, 0] }); }
  else if (t === 'guantes') { m.elip(col, [0, 0, 0], [4.8, 5, 5.6]); dedos(col, 2.1); m.toro(osc, [0, 3.6, 0], 4.8, 1.4, { r: [PI / 2, 0, 0] }); }
  else if (t === 'boxeo') { m.acabado(0, 0.6); miton(col, 1.75); m.cil(BLANCO, [0, 7, -0.6], 6, 6.4, 5); }
  else if (t === 'garras') { m.elip(piel, [0, 0, 0], [4.4, 4.6, 5.2]); m.caja(osc, [s * 2, 1, 0], [5, 5, 11]); m.acabado(0, 1); for (const q of [-3.6, 0, 3.6]) m.tubo(METAL, [[s * 2, 0, q], [s * 3, -7, q + 1], [s * 1, -14, q + 3]], [1.7, 1.4, 0.2], { nu: 5 }); }
  else if (t === 'garfio' && s > 0) { m.cil(col, [0, 1.6, 0], 5.6, 4.4, 6); m.acabado(0, 1); m.tubo(METAL, [[0, -1, 0], [0, -6, 0], [0, -11, 3], [0, -10.5, 8], [0, -6.5, 8.6]], [1.8, 1.8, 1.7, 1.4, 0.3], { nu: 7, n: 14 }); }
  else if (t === 'robot') { m.acabado(0, 0.8); m.cil(osc, [0, 3.4, 0], 5.4, 5.4, 3); m.caja(col, [0, -2, 0], [9, 8, 10]); for (const q of [-3, 0, 3]) m.caja(cla, [0, -7.6, q], [4.6, 5, 2.6]); m.acabado(0.9, 0); m.elip('#7df3ff', [s * 4.6, -2, 0], [1, 2, 2], { nu: 8, nv: 5 }); }
  else if (t === 'títere' && s > 0) { m.elip(col, [0, -3, 3], [6.4, 6, 8.6]); m.elip('#7a1f2c', [0, -5, 9.6], [4.4, 1.8, 3]); lados((q) => { m.elip(BLANCO, [q * 3, 3.4, 6.4], [2.8, 3, 2.6]); m.elip(TINTA, [q * 3, 3.8, 8.8], [1.1, 1.3, 0.8]); }); for (let i = -1; i <= 1; i++) m.tubo(cla, [[i * 2, 2.6, 0], [i * 3.4, 7, -3]], [1.4, 0.5], { nu: 5, n: 3 }); }
  else if (t === 'espuma' && s > 0) { m.en({ p: [2, -2, 2], r: [0, 0, -0.15] }, () => { m.caja(col, [0, 0, 0], [12, 15, 7], { canto: 3 }); m.caja(col, [-2, 14, 0], [6, 17, 6.6], { canto: 2.8 }); m.elip(col, [-7, 3, 0], [3, 6, 3], { r: [0, 0, 0.5] }); m.placa(BLANCO, [0.6, 0, 3.8], estrella(4.4), 1.2); }); }
  else if (t === 'pinzas') { m.acabado(0, 0.5); m.elip(col, [0, -1, 1], [6, 5.6, 6]); lados((q) => m.tubo(col, [[q * 2, -4, 3], [q * 6.6, -10, 5], [q * 1.6, -16, 6]], [3.4, 3.6, 0.6], { nu: 8, n: 8 })); }
  else { const g = t === 'garfio' || t === 'títere' || t === 'espuma'; m.elip(piel, [0, 0, 0], [4.3, 4.8, 5.2]); dedos(piel, 1.8, g ? 4 : 4.6); }
}

/* ---------- Espalda ---------- */
function espalda(c) {
  const { m, a, T, w, cadera } = c, t = a.extra, col = color(a, 'colorExtra'), osc = tono(col, -0.28), cla = tono(col, 0.4), at = c.torso(-1), zb = -c.radio(T * 0.5) * 0.8;
  if (!t || t === 'ninguno') return;
  m.acabado(0, 0.2);
  const correas = (cc = osc) => lados((s) => m.tubo(cc, [at(s * 9, T * 0.7, 0), [s * 10.5, T + 1.6, 0], c.torso(1)(s * 11, T * 0.7, 0.8), c.torso(1)(s * 14 * w, T * 0.3, 0.8)], 2, { plano: 0.45 }));
  if (t === 'capa') {
    m.hueso(H.tela, [0, T - 2, zb]);
    const l = T + cadera - 5; m.torno([col, tono(col, -0.12)], [0, T, zb - 1], [[0, 0], [15, 0], [17, -l * 0.3], [22, -l * 0.7], [27 * w ** 0.5, -l], [24 * w ** 0.5, -l + 1.5], [0, -l + 5]], { fondo: 0.2, nu: 22, r: [0.1, 0, 0] });
    m.hueso(H.cuerpo); m.toro(col, [0, T - 0.5, 0], 13.5, 3, { r: [PI / 2, 0, 0], e: [1.1, 1, 1] }); lados((s) => m.elip(ORO, c.torso(1)(s * 8, T - 3.4, 1.4), [2.6, 2.6, 1.4], { lustre: 1 }));
  }
  if (t === 'mochila') { correas(); m.caja(col, [0, T * 0.5, zb - 8], [31, T * 0.95, 17], { canto: 6 }); m.caja(osc, [0, T * 0.32, zb - 17], [21, T * 0.42, 6], { canto: 2.4 }); m.caja(cla, [0, T * 0.5, zb - 19], [22, 3, 4]); m.tubo('#c9b48b', [[-15, T + 4, zb - 7], [15, T + 4, zb - 7]], 5, { nu: 9 }); lados((s) => m.toro(osc, [s * 8, T + 4, zb - 7], 5.2, 1, { r: [0, PI / 2, 0] })); }
  if (t === 'alas') lados((s) => { m.hueso(s < 0 ? H.alaD : H.alaI, [s * 5, T * 0.7, zb]); for (const [k, g, l] of [[0, 0.95, 34], [1, 0.45, 32], [2, -0.02, 27], [3, -0.45, 20]]) m.tubo([col, cla], [[s * 5, T * 0.72 - k * 2.6, zb - 2], [s * (6 + cos(g) * l * 0.55), T * 0.76 - k * 2.6 + sin(g) * l * 0.6, zb - 6], [s * (6 + cos(g) * l), T * 0.7 - k * 2.6 + sin(g) * l * 0.8, zb - 7]], [3, 5.4, 1.6], { plano: 0.34, ref: [0, 1, 0], nu: 8, n: 7 }); });
  if (t === 'murciélago') lados((s) => { m.hueso(s < 0 ? H.alaD : H.alaI, [s * 5, T * 0.7, zb]); m.placa(col, [s * 24, T * 0.78, zb - 4], [[-s * 19, 0], [-s * 6, 15], [s * 16, 20], [s * 20, 2], [s * 12, -4], [s * 9, -14], [s * 1, -8], [-s * 5, -16], [-s * 10, -7]], 1.8); for (const [x, y] of [[16, 20], [9, -13], [-5, -15]]) m.tubo(osc, [[s * 6, T * 0.8, zb - 3], [s * (24 + x * 0.95), T * 0.78 + y * 0.95, zb - 3.4]], [1.8, 0.8], { nu: 6 }); });
  if (t === 'hada') lados((s) => { m.hueso(s < 0 ? H.alaD : H.alaI, [s * 4, T * 0.6, zb]); m.acabado(0.35, 0.8); for (const [g, l, r] of [[0.75, 34, 10], [-0.35, 24, 7.5]]) m.elip([cla, col], [s * (5 + cos(g) * l * 0.55), T * 0.62 + sin(g) * l * 0.6, zb - 4], [r, l * 0.52, 1.2], { r: [0, 0, -s * (PI / 2 - g)] }); });
  if (t === 'cola') { m.hueso(H.cola, [0, 3, zb]); const p = [[0, 3, zb + 3], [3, 1, zb - 9], [9, 9, zb - 19], [10, 22, zb - 19], [6, 33, zb - 14]]; m.tubo((u, v) => (sin(v * 26) > 0.25 ? osc : col), p, [4, 6.4, 8, 7.4, 1.4], { nu: 11, n: 26 }); }
  if (t === 'antena') { correas(); m.caja(col, [0, T * 0.5, zb - 6], [32, T * 0.86, 13], { canto: 3 }); m.acabado(0, 0.8); for (const x of [-8, 0, 8]) m.cil(METAL, [x, T * 0.34, zb - 13], 2.6, 2.6, 2, { r: [PI / 2, 0, 0] }); m.tubo(METAL, [[12, T * 0.8, zb - 6], [16, T + 54, zb - 12]], [1.4, 0.8]); for (const y of [28, 38, 47]) m.tubo(METAL, [[13.6 + y * 0.03 - 9, T + y, zb - 9], [13.6 + y * 0.03 + 9, T + y + 1.4, zb - 9]], 0.8, { nu: 5 }); m.acabado(0.9, 0); m.elip('#ff4d4d', [16, T + 56, zb - 12.4], [3, 3, 3]); }
  if (t === 'señal') m.en({ p: [15, T * 0.62, zb - 5], r: [0, 0, -0.42] }, () => { m.cil('#a5a29d', [0, 0, 0], 2, 2, 66, { lustre: 0.7 }); const o = [[-7, 17], [7, 17], [17, 7], [17, -7], [7, -17], [-7, -17], [-17, -7], [-17, 7]]; m.placa(BLANCO, [0, 34, -1], o, 3); m.placa(col, [0, 34, 0.4], o.map(([x, y]) => [x * 0.88, y * 0.88]), 3); m.placa(col, [0, 34, -2.4], o.map(([x, y]) => [x * 0.88, y * 0.88]), 3); for (const z of [2.4, -4.4]) m.caja(BLANCO, [0, 34, z], [20, 6, 1]); });
  if (t === 'jetpack') { correas(); m.acabado(0, 0.7); lados((s) => { m.elip(col, [s * 8, T * 0.55, zb - 8], [7, T * 0.5, 7], { cubo: 0.8 }); m.elip(cla, [s * 8, T * 0.95, zb - 8], [5, 5, 5]); m.cil(METAL, [s * 8, T * 0.02, zb - 8], 4, 6, 6); m.placa(osc, [s * 17, T * 0.3, zb - 8], [[-s * 3, 8], [s * 6, -6], [-s * 3, -5]], 2); m.hueso(H.llama, [s * 8, -3, zb - 8]); m.acabado(1, 0); m.elip(['#fff3a0', '#ff7a1f'], [s * 8, -8, zb - 8], [4, 8, 4]); m.hueso(H.cuerpo); m.acabado(0, 0.7); }); m.caja(METAL, [0, T * 0.5, zb - 7], [8, 7, 6]); }
  if (t === 'guitarra') m.en({ p: [2, T * 0.45, zb - 5], r: [0, PI, 0.62] }, () => { m.acabado(0, 0.7); m.elip(col, [0, -7, 0], [13, 11, 3.6]); m.elip(col, [0, 6, 0], [9.6, 9, 3.6]); m.elip(BLANCO, [0, -4, 2.2], [7, 9, 2]); m.cil(TINTA, [0, -1, 4], 3.6, 3.6, 1, { r: [PI / 2, 0, 0] }); m.caja('#6b4a32', [0, 29, 1.6], [4.6, 36, 3]); m.caja(osc, [0, 49, 1], [8.6, 10, 3]); for (const x of [-1.2, 1.2]) m.tubo(BLANCO, [[x, -10, 4.6], [x, 46, 3.6]], 0.35, { nu: 4 }); });
  if (t === 'espadas') lados((s) => m.en({ p: [0, T * 0.52, zb - 5 - (s > 0 ? 3 : 0)], r: [0, 0, s * 0.62] }, () => { m.caja(col, [0, -4, 0], [5.4, 42, 3.6]); m.acabado(0, 0.9); m.elip(ORO, [0, 18, 0], [5.4, 1.6, 3.6]); m.acabado(0, 0.2); m.caja(osc, [0, 27, 0], [3.6, 16, 3.4]); for (const y of [22, 26, 30]) m.caja(cla, [0, y, 0], [4.2, 1.2, 4]); }));
  if (t === 'globo') { m.tubo(BLANCO, [[0, T * 0.7, zb], [4, T + 26, zb - 10], [8, T + 58, zb - 14]], 0.6, { nu: 4 }); m.hueso(H.flota); m.acabado(0, 0.95); m.elip(col, [8, T + 78, zb - 14], [16, 19, 16]); m.cil(osc, [8, T + 58.6, zb - 14], 1, 3, 3.4); m.hueso(H.cuerpo); }
  if (t === 'tentáculos') { m.caja(osc, [0, T * 0.55, zb - 4], [22, T * 0.6, 8]); m.acabado(0, 0.8); lados((s) => { for (const [k, sube] of [[0, 1], [1, -0.25]]) { m.hueso(s < 0 ? H.alaD : H.alaI, [s * 6, T * 0.6, zb]); const p = [[s * 7, T * (0.7 - k * 0.35), zb - 6], [s * 24, T * 0.7 + sube * 16, zb - 15], [s * 38, T * 0.7 + sube * 30, zb - 4], [s * 35, T * 0.7 + sube * 26 + (k ? -6 : 8), zb + 14]]; m.tubo((u, v) => (sin(v * 70) > 0 ? col : tono(col, -0.35)), p, [3.4, 3, 2.7, 2.4], { nu: 8, n: 30 }); const e = p[3]; for (const g of [-0.7, 0.7]) m.tubo(cla, [e, [e[0] + g * 6, e[1], e[2] + 5], [e[0] + g * 2, e[1], e[2] + 11]], [2, 2, 0.5], { nu: 6 }); } }); m.hueso(H.cuerpo); }
  if (t === 'caparazón') { m.elip(col, [0, T * 0.5, zb + 1], [21 * w, T * 0.62, 17]); m.toro('#f3e2b4', [0, T * 0.5, zb + 2], 20 * w, 3, { e: [1, T * 0.62 / 20 / w, 1] }); for (const [x, y] of [[0, 0.5], [-9, 0.8], [9, 0.8], [-9, 0.2], [9, 0.2]]) m.elip(osc, [x, T * y, zb - 12 + abs(x) * 0.3], [4.6, 4.6, 5]); correas('#f3e2b4'); }
  if (t === 'peluche') { correas(); m.en({ p: [0, T * 0.55, zb - 9], r: [0, PI, 0] }, () => { m.elip(col, [0, -4, 0], [10, 10, 8]); m.elip(col, [0, 11, 1], [9.5, 8.6, 8.4]); lados((s) => { m.elip(col, [s * 7.6, 18, 0], [3.8, 3.8, 2.6]); m.elip(col, [s * 10, -1, 4], [3.6, 6, 3.6], { r: [-0.6, 0, s * 0.5] }); m.elip(col, [s * 6, -12, 5], [4, 4, 6]); m.elip(TINTA, [s * 3.6, 12.6, 8.8], [1.4, 1.6, 1], { lustre: 1 }); }); m.elip(cla, [0, 8.6, 8], [4.6, 3.6, 3]); m.elip(TINTA, [0, 10, 10.6], [1.8, 1.3, 1]); }); }
  if (t === 'bandera') { m.cil('#c9b48b', [12, T * 0.9, zb - 4], 1.7, 1.7, 74); m.elip(ORO, [12, T * 0.9 + 38, zb - 4], [3, 3, 3], { lustre: 1 }); m.hueso(H.tela, [12, T * 0.9 + 34, zb - 4]); m.placa(col, [29, T * 0.9 + 24, zb - 4], [[-16, 11], [-5, 9], [6, 12], [17, 9], [11, 0], [17, -9], [6, -8], [-5, -11], [-16, -9]], 1.8); for (const q of [-2, 2]) m.placa(BLANCO, [26, T * 0.9 + 24, zb - 4 + q * 0.6], estrella(6), 1); m.hueso(H.cuerpo); }
  if (t === 'patineta') m.en({ p: [0, T * 0.55, zb - 5], r: [0, 0, 0.7] }, () => { m.caja(col, [0, 0, 0], [15, 56, 3], { canto: 1.4 }); for (const y of [-30, 30]) m.elip(col, [0, y, y > 0 ? 1 : 1], [7.5, 5, 1.6]); for (const y of [-17, 17]) { m.caja(METAL, [0, y, -3], [14, 3, 3]); lados((s) => m.cil(cla, [s * 7.5, y, -5], 3.4, 3.4, 4, { r: [0, 0, PI / 2] })); } m.placa(cla, [0, 0, -2], estrella(6), 1); });
  if (t === 'llave') { m.acabado(0, 0.95); m.cil(col, [0, T * 0.5, zb - 7], 2.6, 2.6, 14, { r: [PI / 2, 0, 0] }); lados((s) => m.toro(col, [s * 9, T * 0.5, zb - 15], 6.6, 2.7)); m.elip(col, [0, T * 0.5, zb - 15], [4, 4, 3]); }
  m.hueso(H.cuerpo); m.acabado(0, 0.25);
}

/* ================= Cabeza ================= */
const CUBREN = new Set(['pompon', 'orejeras', 'gorra', 'mago', 'vikingo', 'pirata', 'casco', 'olla', 'copa', 'vaquero', 'chef', 'hongo', 'tiburón', 'dinosaurio', 'astronauta', 'boina', 'hélice', 'maceta', 'balde', 'cono']);
function cabeza(c) {
  const { m, a, zombi, piel } = c, d = c.detalle;
  m.acabado(0, 0.22);
  m.elip(piel, [0, 0, 0], CABEZA, { nu: 26, nv: 16, cubo: a.craneo === 'cuadrada' ? 0.62 : 1 });
  if (zombi && d > 0.5) { m.pegatina(tono(piel, -0.18), redondo(5, 4, 19, 15, 9), cara, { alza: 0.3 }); m.pegatina(tono(piel, -0.18), redondo(4, 3, -22, -8, 8), cara, { alza: 0.3 }); }
  if (a.orejas === 'normales' || (zombi && a.orejas)) lados((s) => m.elip(piel, [s * 31, -2, -1], [3.6, 6, 4.6], { nu: 9, nv: 6 }));
  else orejas(c);
  herida(c); marcas(c); ojos(c); boca(c); cubre(c); pelo(c); lentes(c); gorro(c);
}
function orejas({ m, a, piel }) {
  const t = a.orejas, col = color(a, 'colorOrejas');
  if (!t || t === 'ninguna') return;
  lados((s) => {
    if (t === 'elfo') { m.tubo(piel, [[s * 27, -3, 0], [s * 38, 3, -3], [s * 50, 13, -8]], [6, 5, 0.6], { plano: 0.5, ref: [0, 1, 0] }); m.tubo(tono(piel, -0.18), [[s * 32, -1, 2.4], [s * 43, 7.4, -2.4]], [2.6, 0.8], { plano: 0.4, ref: [0, 1, 0] }); return; }
    if (t === 'oso') { m.elip(col, [s * 23, 22, -3], [10, 10, 5.4]); m.elip(tono(col, 0.45), [s * 23.4, 22, 0.6], [6, 6, 3.4]); return; }
    if (t === 'aletas') { for (const [y, l] of [[6, 15], [-2, 18], [-10, 13]]) m.tubo([col, tono(col, 0.4)], [[s * 28, -2, 0], [s * (30 + l), y, -5]], [3.6, 0.6], { plano: 0.4, ref: [0, 1, 0] }); return; }
    if (t === 'tornillos') { m.acabado(0, 0.9); m.cil(col, [s * 33, -4, 0], 3, 3, 8, { r: [0, 0, PI / 2] }); m.cil(col, [s * 38, -4, 0], 5.6, 5.6, 3.4, { r: [0, 0, PI / 2], nu: 6 }); return m.acabado(0, 0.22); }
    m.elip(piel, [s * 31, -2, -1], [3.6, 6, 4.6], { nu: 9, nv: 6 });
    if (t === 'argollas') m.toro(col, [s * 33.4, -13, 0], 5, 1.1, { lustre: 1 });
    if (t === 'aros') m.elip(col, [s * 33.6, -6.6, 1.4], [2, 2, 2], { lustre: 1 });
  });
}
function herida({ m, a }) {
  if (a.bomba) { m.acabado(0, 0.3); m.tubo('#8a7a68', [[0, 26, 0], [3, 38, -2], [10, 44, 0]], [3, 2, 1.6], { nu: 6 }); m.hueso(H.llama, [10, 42, 0]).acabado(1, 0); m.elip(['#fff3a0', '#ff6a1c'], [10, 49, 0], [5, 8, 5]); m.hueso(H.cabeza, [0, -22, 0]).acabado(0, 0.22); }
  if (a.herida === 'cerebro') { m.casco('#f0a3a8', CABEZA, { borde: limite(0.86, 1, 1), extra: 2.6, bulto: (p, t) => 1.6 * sin(p * 6 + t * 9) * sin(t * 14), nu: 26, nv: 8, lustre: 0.7 }); m.aro('#8a4a4a', CABEZA, { borde: (p) => 0.92 + 0.08 * sin(p * 9), extra: 0.8, r: 1.6 }); }
  if (a.herida === 'venda') { m.aro('#ece0c4', CABEZA, { borde: (p) => 0.98 + 0.16 * sin(p), extra: 0.6, r: 1.4, alto: 4.4 }); m.aro('#d8c9a4', CABEZA, { borde: (p) => 1.04 - 0.12 * sin(p), extra: 0.8, r: 1.2, alto: 3 }); }
}
function marcas({ m, a, piel }) {
  const t = a.marca, col = color(a, 'colorMarca', '#e2473f'), p = (b, al = 0.35, cc = col, o) => m.pegatina(cc, b, cara, { alza: al, ...o });
  if (!t || t === 'ninguna') return;
  if (t === 'pecas') lados((s) => { for (const [x, y] of [[17, -9], [21, -12], [15.6, -13]]) p(redondo(1.2, 1.2, s * x, y, 6), 0.3, tono(piel, -0.35)); });
  if (t === 'rubor') lados((s) => p(redondo(5, 3.4, s * 20, -10, 12), 0.3));
  if (t === 'cicatriz') { m.linea('#a5463c', [[13, 20], [17, 2], [18, -15]], 1, cara, { n: 10 }); for (const [x, y] of [[13.8, 17], [18, -10]]) m.linea('#a5463c', [[x - 3.4, y - 0.8], [x + 3.4, y + 0.8]], 0.8, cara, { n: 2 }); }
  if (t === 'curita') m.en({ r: [0, 0, 0] }, () => { p([[12, -8], [14, -5.6], [23, -9], [24, -12], [22, -14.4], [13, -11]], 0.8, '#e6b98a'); p([[16, -8.2], [20, -9.6], [19.4, -12.4], [15.4, -11]], 1.2, '#f6dcb8'); });
  if (t === 'pintura') lados((s) => { for (const y of [-7.6, -12]) p([[s * 13, y + 1.6], [s * 25, y + 0.6], [s * 24, y - 2], [s * 13, y - 1.4]]); });
  if (t === 'rayo') p([[17, 24], [9, 12], [14, 12], [10, -2], [21, 14], [15.6, 14], [22, 22]].map(([x, y]) => [x * 0.6 + 9.8, y * 0.6 - 16]), 0.5, col, { centro: [18.6, -8.4] });
  if (t === 'estrella') p(estrella(7, 18, -9), 0.4, col, { centro: [18, -9] });
  if (t === 'corazón') p(corazon(5, 19, -10), 0.4);
  if (t === 'costura') { m.linea('#40331f', [[12, 19], [23, 10]], 0.9, cara); for (const k of [0.15, 0.5, 0.85]) { const x = 12 + 11 * k, y = 19 - 9 * k; m.linea('#40331f', [[x - 1.6, y - 2.6], [x + 1.6, y + 2.6]], 0.7, cara, { n: 2 }); } }
  if (t === 'lunar') m.elip('#4a2c1a', cara(12, -14, 0.4), [1.6, 1.6, 1.2], { nu: 8, nv: 5 });
  if (t === 'bigotes') lados((s) => { for (const g of [-1, 0, 1]) m.tubo(col, [cara(s * 14, -9 + g * 2, 0.3), [s * 31, -8 + g * 5, 19]], [0.8, 0.35], { nu: 5 }); });
  if (t === 'lágrima') { p([[17, -7], [19.4, -12], [19, -15.4], [17, -16.6], [15, -15.4], [14.6, -12]], 0.8); }
  if (t === 'circuito') { m.acabado(0.9, 0); lados((s) => { m.linea(col, [[s * 28, 4], [s * 23, -6], [s * 17, -10], [s * 16, -16]], 0.6, cara, { n: 8 }); m.linea(col, [[s * 12, 22], [s * 18, 17], [s * 25, 15]], 0.6, cara, { n: 6 }); m.elip(col, cara(s * 16, -17, 0.3), [1.6, 1.6, 0.8], { nu: 7, nv: 4 }); m.elip(col, cara(s * 12, 22.4, 0.3), [1.6, 1.6, 0.8], { nu: 7, nv: 4 }); }); m.acabado(0, 0.22); }
  if (t === 'antifaz') m.casco(col, CABEZA, { extra: 0.7, borde: () => 1.72, nv: 12, nu: 34, e: 1, labio: 0.6, bulto: (phi, th) => (cos(phi) > -2 && th > 0.93 + 0.0 && th < 1.68 ? 0 : -3) });
}

/* ---------- Ojos ---------- */
const OJO = { x: 10.2, y: 1.6, z: 21.4, r: [10.4, 12, 6.6] };
/** Punto sobre el globo del ojo del lado s, corrido dx, dy desde su centro. */
const enOjo = (s, dx, dy, al = 0, k = 1) => { const [a, b, c] = OJO.r, q = c * sqrt(max(0, 1 - (dx / a / k) ** 2 - (dy / b / k) ** 2)) + al; return [s * OJO.x + dx + s * q * 0.16, OJO.y + dy, OJO.z + q]; };
function ojos(c) {
  const { m, a, zombi, piel } = c, d = c.detalle, t = a.ojos, iris = color(a, 'colorOjos', '#4a2c1a'), parp = tono(piel, -0.1);
  const globo = (s, k = 1, col = '#ffffff', op) => m.elip(col, [s * OJO.x, OJO.y, OJO.z], OJO.r.map((v) => v * k), { r: [0, s * 0.16, 0], nu: 16, nv: 11, lustre: 0.85, ...op });
  const pupila = (s, dx, dy, r = 4.4, ri = r * 0.6) => {
    if (r > 2.4 && d > 0.6) m.elip([tono(iris, 0.25), iris], enOjo(s, dx, dy, -0.3), [r, r * 1.06, 1], { r: [-dy * 0.05, dx * 0.07 + s * 0.16, 0], nu: 14, nv: 6, lustre: 0.9 });
    m.elip('#16121a', enOjo(s, dx, dy, r > 2.4 ? 0.3 : -0.2), [ri, ri * 1.1, 0.9], { r: [-dy * 0.05, dx * 0.07 + s * 0.16, 0], nu: 10, nv: 5, lustre: 1 });
    if (d > 0.6) m.elip('#ffffff', enOjo(s, dx - r * 0.32, dy + r * 0.4, 0.9), [r * 0.27, r * 0.27, 0.5], { nu: 7, nv: 4, luz: 0.8 });
  };
  /** Párpado: cubre desde arriba una parte del ojo; g lo ladea (positivo = enojado). */
  const parpado = (s, cuanto, g = 0, col = parp) => m.elip(col, [s * OJO.x, OJO.y, OJO.z - 0.3], OJO.r.map((v) => v + 0.9), { hasta: cuanto, r: [0.12, s * 0.16, s * g], nu: 16, nv: 6 });
  const cejaZ = (col, r, p, s) => m.tubo(col, p.map(([x, y]) => { const q = cara(s * x, y, 2.4); return [q[0], q[1], max(q[2], 20)]; }), r, { nu: 7, n: 6 });

  if (zombi) {
    const am = a.jefe ? '#ffe9a0' : '#fbf6cf';
    globo(-1, 1, am); globo(1, 0.86, am);
    if (d > 0.5) lados((s) => m.aro(tono(piel, -0.32), OJO.r, { p: [s * OJO.x, OJO.y, OJO.z - 2.6], r: 1.6, borde: () => PI / 2, extra: 0.4, nu: 14 })); // ojera
    pupila(-1, -1, -1.6, 2.4, 2.3); pupila(1, -1, 1.8, 2, 1.9);
    if (t === 'enojados') { lados((s) => parpado(s, 0.4, 0.38)); if (!a.jefe) lados((s) => cejaZ('#3a3524', [2.2, 1.6], [[4, 9], [20, 17]], s)); }
  } else if (t === 'ciclope') {
    m.elip('#ffffff', [0, 2, 19], [14.5, 14.5, 10.5], { nu: 20, nv: 13, lustre: 0.85 }); m.elip([tono(iris, 0.25), iris], [0, 2, 28.6], [6.6, 6.8, 1.6], { lustre: 0.9 }); m.elip('#16121a', [0, 2, 29.8], [3.6, 3.8, 1], { lustre: 1 }); m.elip('#fff', [-2.2, 4.6, 30.6], [1.7, 1.7, 0.6], { luz: 0.8 }); m.elip(parp, [0, 2, 18.7], [15.6, 15.6, 11.4], { hasta: 0.34, r: [0.1, 0, 0] });
  } else if (t === 'robot') {
    m.acabado(0, 0.8); m.caja('#1b1822', [0, OJO.y, 22.5], [44, 19, 12], { canto: 4 }); m.acabado(1, 0); lados((s) => m.caja(tono(iris, 0.25), [s * 10, OJO.y, 28.4], [9.4, 9.4, 1.6], { canto: 0.6 })); m.acabado(0, 0.22);
  } else if (t === 'felices') lados((s) => m.tubo(TINTA, [[-8, -2], [-5, 4], [0, 6.4], [5, 4], [8, -2]].map(([x, y]) => cara(s * 11 + x, y - 0.5, 0.6)), 1.7, { nu: 6, n: 10 }));
  else {
    lados((s) => {
      const guino = t === 'guiño' && s > 0;
      if (guino) return void m.tubo(TINTA, [[-8, 2], [-3, -2.4], [3, -2.4], [8, 2]].map(([x, y]) => cara(11 + x, y, 0.8)), 1.7, { nu: 6, n: 8 });
      globo(s);
      if (t === 'corazones' || t === 'estrellas') { const k = t === 'corazones' ? corazon(6.6) : estrella(7.4); m.pegatina(iris === '#2b2b36' ? '#ff3d5e' : iris, k, (x, y, al) => enOjo(s, x, y, al), { alza: 0.7, centro: [0, 0], lustre: 0.8 }); m.elip('#fff', enOjo(s, -2, 2.4, 1), [1.2, 1.2, 0.5], { luz: 0.8, nu: 7, nv: 4 }); return; }
      if (t === 'espiral') { const p = Array.from({ length: 22 }, (_, i) => { const g = i * 0.62, r = 0.6 + i * 0.36; return enOjo(s, cos(g) * r, sin(g) * r, 0.2); }); m.tubo(iris, p, 0.95, { nu: 5, n: 40 }); return; }
      if (t === 'gatunos') { m.elip([tono(iris, 0.3), iris], enOjo(s, -s * 2, 0, -0.4), [6.6, 7.4, 1.2], { r: [0, s * 0.05, 0], lustre: 0.9 }); m.elip('#16121a', enOjo(s, -s * 2, 0, 0.7), [1.5, 5.6, 0.8], { lustre: 1 }); m.elip('#fff', enOjo(s, -s * 2 - 2, 3, 0.8), [1.3, 1.3, 0.5], { luz: 0.8 }); parpado(s, 0.32, 0.3); return; }
      if (t === 'grandes') { m.elip([tono(iris, -0.2), tono(iris, 0.35)], enOjo(s, -s * 1.4, -0.4, -0.6), [7, 8.4, 1.6], { lustre: 0.9 }); m.elip('#16121a', enOjo(s, -s * 1.4, 0, 0.9), [4, 5, 0.9], { lustre: 1 }); m.elip('#fff', enOjo(s, -s * 1.4 - 2.4, 3.8, 1.4), [2.2, 2.6, 0.6], { luz: 0.9 }); m.elip('#fff', enOjo(s, -s * 1.4 + 2.6, -3.6, 1.2), [1.2, 1.3, 0.5], { luz: 0.9 }); m.tubo(TINTA, [-9, -5, 0, 5, 9].map((x) => enOjo(s, x, 11.4 * sqrt(1 - (x / 10.4) ** 2), 0.4)), [0.9, 1.7, 1.8, 1.7, 0.9], { nu: 6, n: 8 }); return; }
      if (t === 'locos') return s < 0 ? pupila(s, -2.6, 5, 2.6, 1.8) : pupila(s, -1, -4.6, 5.4, 3.2);
      if (t === 'sorpresa') return pupila(s, -s * 2, 0, 2.2, 1.6);
      pupila(s, t === 'sospecha' ? -3 : -s * 3.4, t === 'dormidos' ? -4 : t === 'tristes' ? -1.6 : 0);
      if (t === 'enojados') parpado(s, 0.4, 0.42);
      if (t === 'tristes') parpado(s, 0.38, -0.4);
      if (t === 'dormidos') parpado(s, 0.54);
      if (t === 'sospecha') { parpado(s, 0.42); m.elip(parp, [s * OJO.x, OJO.y, OJO.z - 0.3], OJO.r.map((v) => v + 0.9), { hasta: 0.34, r: [PI - 0.1, s * 0.16, 0] }); }
      if (t === 'pestañas') { parpado(s, 0.24); for (const [x, y, q] of [[9, 7, 5], [6, 10, 5.4], [2, 12, 5]]) { const b = enOjo(s, s * x * 0.86, y * 0.92, 0.6, 1.1); m.tubo(TINTA, [b, [b[0] + s * q * 0.5 * (x / 6), b[1] + q * 0.7, b[2] + 1.4]], [1, 0.3], { nu: 5, n: 3 }); } }
    });
  }
  // cejas
  const ce = a.cejas, cc = color(a, 'colorCejas', TINTA);
  if (!ce || ce === 'ninguna') return;
  const arco = { finas: [[4, 15], [11, 17.4], [18, 15]], gruesas: [[4, 15.4], [11, 17.6], [19, 14.6]], enojadas: [[3, 10.6], [11, 15], [19, 18]], tristes: [[4, 18.4], [11, 16.6], [19, 11.8]], cortada: [[4, 15.4], [11, 17.6], [19, 14.6]], arqueada: [[4, 15], [11, 17], [18, 14.6]] }[ce];
  const gr = ce === 'finas' || ce === 'arqueada' ? [1.2, 1.4, 0.8] : [2.4, 2.8, 1.6];
  if (ce === 'uniceja') return void m.tubo(cc, [[-19, 14.5], [-10, 17.4], [0, 14.4], [10, 17.4], [19, 14.5]].map(([x, y]) => { const q = cara(x, y, 2.6); return [q[0], q[1], max(q[2], 20)]; }), [1.6, 2.7, 2.3, 2.7, 1.6], { nu: 8, n: 14 });
  lados((s) => { const p = arco.map(([x, y]) => [x, y + (ce === 'arqueada' && s > 0 ? 5 : 0)]); cejaZ(cc, gr, p, s); if (ce === 'cortada' && s > 0) lados((q) => m.linea(piel, [[13 + q * 0.6, 13], [15 + q * 0.6, 20]], 0.9, (x, y) => cara(x, y, 5), { n: 2 })); });
}

/* ---------- Boca, barba y máscaras ---------- */
function boca(c) {
  const { m, a, zombi, piel } = c, t = a.boca, d = c.detalle, l = (p, r = 1.05, col = TINTA, op) => m.linea(col, p, r, cara, { n: 10, ...op }), hueco = (b, al = 0.5) => m.pegatina('#4a1420', b, cara, { alza: al });
  const tapada = ['pañuelo', 'antigas', 'mascarilla', 'hockey', 'pico'].includes(a.cubre); if (tapada && !zombi) return;
  const media = (w, h, y) => [...Array.from({ length: 9 }, (_, i) => { const g = i / 8 * PI; return [-cos(g) * -w, y - sin(g) * h]; })];
  if (a.baba) { lados((s) => m.elip(tono(piel, 0.12), cara(s * 14, -14, -4), [8, 7, 7])); hueco(redondo(9, 5.4, 0, -13)); m.acabado(0.35, 0.9); m.tubo('#b6ea3c', [cara(0, -13, 1), cara(1, -19, 3), [1, -28, 25]], [6, 4.4, 2], { plano: 0.5 }); m.tubo('#b6ea3c', [cara(-5, -13, 1), cara(-6, -20, 3)], [2.6, 1.6]); return m.acabado(0, 0.22); }
  if (zombi) {
    hueco([[-12, -10.4], [0, -8.6], [12, -10.4], [11, -17], [5, -20.4], [-5, -20.4], [-11, -17]]);
    for (const [x, y, g] of d > 0.5 ? [[-7, -10.4, 1], [-1.6, -9.8, 1], [5.4, -10, 1], [2, -19, -1], [-5, -18.6, -1]] : [[-5, -10.4, 1], [4, -10, 1]]) m.caja('#f3e7b4', cara(x, y - g * 1.6, 1), [3.4, 4, 2], { canto: 0.8 });
    return;
  }
  if (t === 'sonrisa') l([[-9, -11.6], [-5, -15], [0, -16.2], [5, -15], [9, -11.6]]);
  if (t === 'seria') l([[-6.4, -14], [6.4, -14]]);
  if (t === 'triste') l([[-8, -17], [-4, -13.6], [0, -12.8], [4, -13.6], [8, -17]]);
  if (t === 'malvada') { l([[-9, -13.4], [-2, -16], [5, -14.8], [12, -9.4]]); l([[10, -8.6], [13.6, -10.2]]); }
  if (t === 'dientes' || t === 'brackets') {
    m.pegatina('#4a1420', [[-12.6, -9.4], [0, -8.4], [12.6, -9.4], [10, -16.4], [4, -19.4], [-4, -19.4], [-10, -16.4]], cara, { alza: 0.4 });
    m.pegatina('#ffffff', [[-11.4, -10], [0, -9.2], [11.4, -10], [9, -16], [3.6, -18.6], [-3.6, -18.6], [-9, -16]], cara, { alza: 0.9, lustre: 0.8 });
    for (const x of [-6.6, -2.2, 2.2, 6.6]) m.linea('#c9bfc4', [[x, -9.6], [x * 0.92, -18]], 0.35, (q, y) => cara(q, y, 1), { n: 3 });
    if (t === 'brackets') { m.linea(METAL, [[-10.4, -13], [0, -13.6], [10.4, -13]], 0.45, (q, y) => cara(q, y, 1.3)); for (const x of [-8.6, -4.4, 0, 4.4, 8.6]) m.caja('#8fd0ff', cara(x, -13.3, 1.5), [2, 2, 1.2], { lustre: 0.9 }); } else m.linea('#c9bfc4', [[-10.6, -13.6], [0, -14], [10.6, -13.6]], 0.35, (q, y) => cara(q, y, 1));
  }
  if (t === 'lengua') { hueco(media(10.4, 9, -10.4)); m.tubo(['#ff7d94', '#ff5f7c'], [cara(2, -14, 0.6), cara(3, -19, 2.6), [3.4, -25, 20.5]], [4.4, 4.8, 4], { plano: 0.4 }); }
  if (t === 'gritona') { hueco(redondo(8.6, 7, 0, -14)); m.pegatina('#ff7d94', redondo(5, 2.4, 0, -18, 9), cara, { alza: 1 }); m.pegatina('#fff', [[-6, -8.6], [6, -8.6], [5, -11], [-5, -11]], cara, { alza: 1 }); }
  if (t === 'colmillos') { l([[-10, -11], [-4, -14], [4, -14], [10, -11]]); lados((s) => m.cil('#ffffff', cara(s * 5.6, -16, 0.6), 2.2, 0.2, 6.4, { nu: 8 })); }
  if (t === 'colmillo') { l([[-8, -12], [0, -15.4], [8, -12]]); m.cil('#ffffff', cara(4.4, -11.4, 1), 0.2, 2.1, 6, { nu: 8 }); }
  if (t === 'gato') { l([[-8, -11], [-5, -15], [-1.4, -14.4], [0, -11.6], [1.4, -14.4], [5, -15], [8, -11]], 1, TINTA, { n: 16 }); m.elip('#ff8fa8', cara(0, -10.4, 1), [2.4, 1.7, 1.4]); }
  if (t === 'sorpresa') { hueco(redondo(4, 5, 0, -14, 12)); m.toro(tono(piel, -0.2), cara(0, -14, 0.2), 4.4, 0.9, { e: [1, 1.2, 1], r: [0.5, 0, 0] }); }
  if (t === 'chicle') { m.toro('#e0607a', cara(0, -13.5, 0.2), 2.6, 1.2, { r: [0.5, 0, 0] }); m.elip('#ff86bd', [0, -15, 34], [9.4, 9.4, 9.4], { lustre: 1 }); m.elip('#ffffff', [-3.4, -11, 41.2], [1.8, 2.4, 1], { luz: 0.6 }); }
  if (t === 'paleta') { l([[-7, -12.4], [0, -15], [7, -12.4]]); m.cil(BLANCO, [9, -17, 27], 0.9, 0.9, 15, { r: [0.7, 0, 0.9] }); m.elip('#ff4d6d', cara(5.4, -13.4, 0.4), [3.6, 3.6, 3], { lustre: 1 }); }
  if (t === 'silbido') { m.toro(tono(piel, -0.18), cara(2, -13.5, 0.6), 2.2, 1.5, { r: [0.5, 0, 0] }); m.elip('#4a1420', cara(2, -13.5, 0.4), [1.6, 1.6, 1]); }
}
function cubre({ m, a, zombi }) {
  const t = a.cubre, col = color(a, 'colorCubre', '#6b4a32'), osc = tono(col, -0.25), cla = tono(col, 0.35);
  if (!t || t === 'ninguna') return;
  const media = (al, ang = 0) => ({ extra: al, p: [0, 0, 0], r: [PI, 0, 0], borde: (phi) => { const c = -cos(phi); return c > 0 ? mezcla(1.2, 1.32, c) + ang : mezcla(1.2, 0.5, -c); }, nu: 28, nv: 8 });
  if (t === 'bigote') lados((s) => m.tubo(col, [cara(0, -8.6, 1.6), cara(s * 8, -8.4, 2.4), cara(s * 15, -12.6, 1.4)], [3, 3, 0.7], { nu: 8, n: 8, ref: [0, 1, 0] }));
  if (t === 'mostacho') lados((s) => m.tubo(col, [cara(0, -8, 2), cara(s * 9, -10, 3.4), cara(s * 17, -12, 4), cara(s * 23, -4, 4)], [3.4, 4.4, 2.8, 0.6], { nu: 9, n: 12, ref: [0, 0, 1] }));
  if (t === 'barba') { m.casco(col, CABEZA, { ...media(3.4), borde: (phi) => { const c = -cos(phi); return c > 0 ? mezcla(1.42, 0.98, suave(min(1, c * 1.15))) : mezcla(1.42, 0.5, min(1, -c * 1.6)); }, bulto: (p, q) => 1.3 * sin(p * 11) * sin(q * 5) }); lados((s) => m.tubo(col, [cara(0, -8.6, 1.6), cara(s * 8, -8.6, 2.6), cara(s * 15, -14, 2)], [3, 3, 2], { nu: 8, n: 8, ref: [0, 1, 0] })); }
  if (t === 'chivo') m.tubo([col, cla], [cara(0, -18.5, 1), [0, -30, 20], [2, -40, 22]], [5.6, 4.4, 0.5], { nu: 9 });
  if (t === 'pañuelo') { m.casco(col, CABEZA, { ...media(1.8), bulto: (p, q) => 0.5 * sin(p * 7) * q }); m.placa(col, [0, -24, 21], [[-14, 8], [14, 8], [0, -13]], 3, { r: [-0.3, 0, 0] }); for (const [x, y] of [[-14, -12], [-5, -14], [5, -14], [14, -12], [0, -20], [-9, -19], [9, -19]]) m.elip(BLANCO, cara(x, y, 2), [1.5, 1.5, 0.8], { nu: 7, nv: 4 }); }
  if (t === 'antigas') { m.acabado(0, 0.55); m.aro(TINTA, CABEZA, { borde: () => 1.86, extra: 0.4, r: 1.2, alto: 2.4 }); m.elip(col, [0, -13, 22], [14.5, 11.5, 12]); lados((s) => { m.cil(osc, [s * 13, -16, 29], 6.6, 7.4, 9, { r: [PI / 2 - 0.2, s * 0.62, 0] }); m.cil(cla, [s * 15.6, -16.8, 32.6], 4.4, 4.4, 2, { r: [PI / 2 - 0.2, s * 0.62, 0] }); }); m.cil(osc, [0, -14, 34], 4.4, 5, 3, { r: [PI / 2, 0, 0] }); for (const y of [-11.8, -14, -16.2]) m.caja(TINTA, [0, y, 35.6], [5, 0.9, 0.8]); m.acabado(0, 0.22); }
  if (t === 'mascarilla') { m.casco(col, CABEZA, { ...media(1.6), borde: (phi) => { const c = -cos(phi); return c > 0.1 ? mezcla(1.0, 1.3, suave(min(1, c * 1.3))) : 0.4; } }); for (const y of [-10, -14, -18]) m.linea(osc, [[-15, y], [0, y - 1.4], [15, y]], 0.5, (x, q) => cara(x, q, 1.8), { n: 8 }); lados((s) => m.tubo(BLANCO, [cara(s * 22, -9, 1.6), [s * 32.4, -2, 3], [s * 33, -6, -2]], 0.6, { nu: 5 })); }
  if (t === 'payaso') { m.elip(col === '#6b4a32' ? '#e2473f' : col, cara(0, -7.4, 3), [6, 5.8, 5.8], { lustre: 0.95 }); lados((s) => m.pegatina('#ff9db5', redondo(4.6, 4.6, s * 20, -11, 12), cara, { alza: 0.4 })); }
  if (t === 'cerdito') { const k = col === '#6b4a32' ? '#ff9eb5' : col; m.cil(k, cara(0, -8, 2.4), 7, 7.6, 6, { r: [PI / 2 + 0.25, 0, 0], e: [1, 1, 0.8] }); lados((s) => m.elip(tono(k, -0.45), [s * 2.7, -9, 32.2], [1.3, 2, 0.8])); }
  if (t === 'pico') { const k = col === '#6b4a32' ? '#ff9a2b' : col; m.elip(k, [0, -10, 25], [11, 4, 14], { lustre: 0.5 }); m.elip(tono(k, -0.18), [0, -14, 23.6], [9, 3, 11]); lados((s) => m.elip(TINTA, [s * 3, -6.8, 32], [0.9, 0.7, 1])); }
  if (t === 'hockey') { const k = col === '#6b4a32' ? '#f4efe2' : col; m.acabado(0, 0.5); m.casco(k, CABEZA, { ...media(2.6), borde: (phi) => { const c = -cos(phi); return c > 0 ? mezcla(0.9, 1.3, suave(min(1, c * 1.3))) : 0.35; } }); for (const [x, y] of [[-10, -12], [-4, -11], [4, -11], [10, -12], [-7, -17], [0, -17], [7, -17]]) m.elip(TINTA, cara(x, y, 2.8), [1.5, 1.5, 0.7], { nu: 7, nv: 4 }); lados((s) => m.pegatina('#e2473f', [[s * 14, -7], [s * 22, -11], [s * 14, -11.6]], cara, { alza: 3.2 })); m.acabado(0, 0.22); }
}
function lentes({ m, a }) {
  const t = a.lentes, col = color(a, 'colorLentes', TINTA), z = 30.5, cla = tono(col, 0.35);
  if (!t || t === 'ninguno') return;
  const patas = (y = 3, cc = col) => lados((s) => m.tubo(cc, [[s * 21.5, y, z - 3], [s * 30.5, y, 16], [s * 33, y - 1, -2]], 1.1, { nu: 5 }));
  m.acabado(0, 0.8);
  const puente = () => m.tubo(col, [[-2, 4, z + 0.6], [0, 5.4, z + 1], [2, 4, z + 0.6]], 1.1, { nu: 5 });
  if (t === 'redondos') { patas(); puente(); lados((s) => m.toro(col, [s * 11, 1.8, z - 0.4], 10, 1.4, { r: [0, s * 0.16, 0], nu: 24 })); }
  if (t === 'cuadrados') { patas(); puente(); lados((s) => m.en({ p: [s * 11.6, 1.8, z], r: [0, s * 0.16, 0] }, () => { m.caja(col, [0, 8.4, 0], [21, 3.4, 2.6]); m.caja(col, [0, -8, 0], [20, 2, 2.4]); lados((q) => m.caja(col, [q * 9.6, 0, 0], [2.2, 17, 2.4])); })); }
  if (t === 'oscuros') { patas(5); lados((s) => m.elip('#1b1822', [s * 11, 1.6, z - 2], [11.4, 9.4, 4], { cubo: 0.75, r: [0, s * 0.16, 0], lustre: 1 })); m.caja(col, [0, 8.6, z - 1], [44, 3.4, 4]); }
  if (t === 'corazones') { patas(); puente(); lados((s) => m.placa(col, [s * 11.6, 1, z], corazon(12), 3.4, { r: [0, s * 0.16, 0] })); lados((s) => m.placa(cla, [s * 11.6, 1.4, z + 1.4], corazon(8.6), 1.6, { r: [0, s * 0.16, 0] })); }
  if (t === 'estrellas') { patas(); puente(); lados((s) => m.placa(col, [s * 12, 2, z], estrella(14, 0, 0, 5, 0.56), 3.4, { r: [0, s * 0.16, 0] })); lados((s) => m.placa(cla, [s * 12, 2, z + 1.4], estrella(9.4, 0, 0, 5, 0.56), 1.6, { r: [0, s * 0.16, 0] })); }
  if (t === 'parche') { m.elip(col, [11, 1.8, 23], [11.6, 11.6, 7.4], { r: [0, 0.16, 0] }); m.aro(col, CABEZA, { borde: (p) => 1.24 - 0.34 * sin(p), extra: 0.4, r: 0.9, alto: 1.3, nu: 30 }); }
  if (t === 'monóculo') { m.toro(col === TINTA || col === '#2b2b36' ? ORO : col, [11, 1.8, z], 10.6, 1.5, { r: [0, 0.16, 0], nu: 24 }); m.tubo(ORO, [[21, -2, z - 2], [26, -16, 20], [22, -30, 16]], 0.6, { nu: 4 }); }
  if (t === 'visor') { m.acabado(0.3, 1); m.casco((u, v) => (v < 0.2 ? cla : col), [30, 27.5, 27], { p: [0, 1.5, 3.4], extra: 8.6, r: [PI / 2, 0, 0], e: [1, 1, 0.4], borde: () => 1.4, nu: 24, nv: 8 }); m.acabado(0, 0.8); m.aro('#2b2630', CABEZA, { borde: () => 1.5, extra: 1, r: 1.6, alto: 3 }); }
  if (t === 'cine 3D') { patas(4, BLANCO); m.caja(BLANCO, [0, 2, z - 1], [47, 19, 3], { canto: 1.4 }); m.acabado(0.35, 1); m.caja('#ff3b4e', [-11.4, 2, z + 0.4], [18, 13, 2.4], { canto: 1 }); m.caja('#36c5ff', [11.4, 2, z + 0.4], [18, 13, 2.4], { canto: 1 }); }
  if (t === 'buceo') { m.caja(col, [0, 1, 24], [50, 27, 13], { canto: 6 }); m.elip('#a7ecff', [0, 1.4, 27.6], [21, 10, 5], { cubo: 0.6, lustre: 1 }); m.aro(col, CABEZA, { borde: () => 1.52, extra: 0.6, r: 1.2, alto: 3 }); m.tubo(col, [[31, -14, 14], [37, -4, 8], [37, 24, 4], [36, 36, 2]], 2.4); m.cil('#ffd23f', [36, 38, 2], 2.8, 2.8, 5); m.tubo(col, [[31, -14, 14], [16, -16, 27], [4, -14, 28]], 2.4); }
  if (t === 'pixel') { const k = '#17141d'; m.caja(k, [0, 6.4, z], [48, 4.6, 3], { canto: 0.4 }); lados((s) => { m.caja(k, [s * 11.6, 2, z], [18, 5, 3.2], { canto: 0.4 }); m.caja(k, [s * 11.6, -2.4, z], [12, 4.4, 3.2], { canto: 0.4 }); m.caja(BLANCO, [s * 11.6 - 4, 2.4, z + 1.2], [4, 3, 1.6], { canto: 0.3 }); m.caja(k, [s * 26, 6.4, z - 7], [4.6, 4.6, 14], { canto: 0.4 }); }); }
  m.acabado(0, 0.22);
}

/* ---------- Pelo ---------- */
function pelo({ m, a }) {
  const t = a.pelo, k1 = color(a, 'colorPelo', '#6b4a32'), k2 = color(a, 'colorPuntas', null), col = k2 ? [k1, k2] : k1, cla = tono(k1, 0.16), g = k2 || k1, bajo = CUBREN.has(a.gorro);
  if (!t || t === 'ninguno') return;
  m.acabado(0, 0.4);
  const E = bajo ? 1.2 : 2.6, zig = (n, k) => (p) => (cos(p) > 0.1 ? k * abs(((p * n / PI) % 1 + 1) % 1 - 0.5) * 2 : 0);
  const casco = (f, l, at, o = {}) => m.casco(col, CABEZA, { extra: E, borde: limite(f, l, at, o.onda), nu: 34, nv: 9, ...o, bulto: bajo ? undefined : o.bulto });
  const mechon = (p, r, o) => m.tubo(col, p, r, { nu: 8, n: 8, ...o });
  if (t === 'corto') { casco(0.92, 1.55, 1.95, { onda: zig(7, 0.09), bulto: (p, q) => 1.4 * sin(q * 2) }); if (!bajo) mechon([[6, 27, 10], [-6, 32, 16], [-17, 25, 22]], [3, 5, 0.8]); }
  if (t === 'flequillo') casco(1.06, 1.7, 2.1, { onda: zig(5, 0.1), bulto: (p, q) => 1.2 * sin(q * 2) });
  if (t === 'largo') { casco(1.0, 1.75, 2, { onda: zig(5, 0.11), bulto: (p, q) => 1.4 * sin(q * 2) }); m.torno(col, [0, 0, -14], [[0, 8], [26, 7], [33, -4], [34, -20], [31, -38], [26, -44], [0, -42]], { nu: 24, suave: 10, fondo: 0.46 }); }
  if (t === 'melena') { casco(1.02, 1.8, 2, { bulto: (p, q) => 1.8 * sin(q * 2) }); lados((s) => { mechon([[s * 27, 10, 6], [s * 36, -10, 8], [s * 31, -25, 11]], [5, 8.6, 4]); mechon([[s * 24, 8, -10], [s * 32, -14, -9], [s * 25, -29, -4]], [7, 10, 5]); }); m.elip(g, [0, -12, -20], [25, 18, 10]); }
  if (t === 'coletas') { casco(0.92, 1.6, 1.95, { onda: (p) => (cos(p) > 0.1 ? 0.12 * abs(sin(p * 1.2)) : 0) }); lados((s) => { m.toro('#e2473f', [s * 31, 8, -4], 4, 2, { r: [0, PI / 2, 0] }); mechon([[s * 31, 8, -4], [s * 45, 13, -5], [s * 50, -5, -3], [s * 45, -23, 1]], [4, 9.6, 9, 0.8], { nu: 10, n: 11, ref: [0, 0, 1] }); }); }
  if (t === 'trenzas') { casco(0.92, 1.65, 2, { onda: (p) => (cos(p) > 0.1 ? 0.12 * abs(sin(p * 1.2)) : 0) }); lados((s) => { for (let i = 0; i < 5; i++) m.elip(k2 && i > 2 ? k2 : i % 2 ? cla : k1, [s * (32 + min(i, 3) * 1.6), -6 - i * 8, 5 + i * 1.4], [6.4 - i * 0.4, 5.6, 6 - i * 0.4]); m.toro('#ffd23f', [s * 37, -43, 11.6], 3.2, 1.5, { r: [PI / 2, 0, 0] }); m.tubo(g, [[s * 37, -43, 11.6], [s * 37.4, -52, 13]], [3.4, 0.8]); }); }
  if (t === 'rizado') { const y0 = bajo ? 4 : 30; for (let i = 0; i < 46; i++) { const y = 1 - (i + 0.5) / 46 * 1.5, r = sqrt(1 - y * y), q = i * 2.39996, x = sin(q) * r, z = cos(q) * r; if (z > 0.42 && y < 0.62) continue; if (y * 30 > y0) continue; m.elip(k2 && i % 3 === 0 ? k2 : i % 2 ? k1 : cla, [x * 33, y * 29 + 2, z * 28 - 2], [9.4, 9.2, 9.4], { nu: 9, nv: 6 }); } if (bajo) casco(0.9, 1.5, 1.9); }
  if (t === 'cresta') { m.casco(tono(k1, -0.2), CABEZA, { extra: 0.5, borde: limite(0.95, 1.4, 1.9), nu: 26 }); if (!bajo) for (let i = 0; i < 8; i++) { const q = 0.75 - i * 0.38, s = sin(q), c = cos(q); mechon([[0, c * 26, s * 25], [0, c * 40, s * 36 - 3], [0, c * (50 - abs(i - 2)), s * 42 - 8]], [6, 5.4, 0.5], { plano: 0.75 }); } }
  if (t === 'moño') { casco(0.86, 1.55, 1.95, { bulto: (p, q) => 0.8 * sin(q * 2) }); if (!bajo) { m.toro('#e2473f', [0, 28, -5], 7, 2.6, { r: [PI / 2 - 0.2, 0, 0] }); m.elip(g, [0, 38, -7], [13, 11.6, 12.6]); m.toro(cla, [0, 38, -7], 9, 3, { r: [PI / 2 - 0.4, 0, 0.3] }); } }
  if (t === 'dos moños') { casco(0.92, 1.6, 1.95, { onda: (p) => (cos(p) > 0.1 ? 0.12 * abs(sin(p * 1.2)) : 0) }); lados((s) => { const y = bajo ? 10 : 26, x = bajo ? 33 : 23; m.elip(g, [s * x, y, -4], [11.6, 11, 11]); m.toro(cla, [s * x, y, -4], 8, 2.6, { r: [PI / 2 - 0.3, 0, -s * 0.7] }); }); }
  if (t === 'puntas') { casco(0.88, 1.5, 1.95, { onda: zig(6, 0.1) }); if (!bajo) for (let i = 0; i < 22; i++) { const y = 1 - (i + 0.4) / 22 * 0.92, r = sqrt(1 - y * y), q = i * 2.39996, x = sin(q) * r, z = cos(q) * r; if (z > 0.7 || (z > 0.3 && y < 0.62)) continue; mechon([[x * 28, y * 25, z * 24], [x * 38, y * 36 + 2, z * 34 - 1], [x * 46, y * 43 + 8, z * 40 - 4]], [8, 5.4, 0.4], { nu: 7, n: 5 }); } }
  if (t === 'erizo') { casco(0.9, 1.5, 1.9); if (!bajo) for (let i = 0; i < 5; i++) for (const s of i ? [-1, 1] : [0]) mechon([[s * i * 5, 24 - i, -6], [s * i * 9, 30 - i * 4, -30], [s * i * 10, 20 - i * 6, -50 + i * 3]], [9, 8, 0.5], { nu: 8, n: 7 }); }
  if (t === 'cola') { casco(0.86, 1.55, 1.9, { bulto: (p, q) => 0.8 * sin(q * 2) }); m.toro('#ff3d8b', [0, bajo ? 0 : 16, -26], 5, 2.4, { r: [-0.5, 0, 0] }); const y = bajo ? 0 : 16; mechon([[0, y, -26], [0, y + 9, -41], [0, y - 13, -49], [3, y - 38, -42]], [5, 10.4, 10, 0.8], { nu: 11, n: 13 }); }
  if (t === 'samurái') { casco(0.6, 1.45, 1.9, { bulto: (p, q) => 0.6 * sin(q * 2) }); if (!bajo) { m.toro(TINTA, [0, 29, -8], 4, 2, { r: [PI / 2 - 0.3, 0, 0] }); mechon([[0, 29, -8], [0, 40, -13], [0, 41, -25], [0, 33, -32]], [4, 6.4, 5.4, 0.8]); } }
  if (t === 'de lado') { casco(0.95, 1.6, 2.05); m.tubo(col, [[16, 27, 4], [-4, 27, 21], [-22, 13, 24], [-29, -7, 20], [-27, -22, 17]], [6, 11, 11, 7, 0.8], { nu: 10, n: 16, plano: 0.55, ref: [0, 1, 0.3] }); }
  if (t === 'rastas') { casco(0.9, 1.4, 1.7, { bulto: (p) => 0.8 * sin(p * 12) }); for (let i = 0; i < 15; i++) { const p = 0.95 + i / 14 * (TAU - 1.9), x = sin(p), z = cos(p); mechon([[x * 26, 14, z * 22], [x * 36, 0, z * 31], [x * 37, -18, z * 31 - 1], [x * 34, -32 - (i % 3) * 4, z * 29]], [3.6, 4.2, 4, 2.6], { nu: 7, n: 7 }); } }
  if (t === 'tazón') { casco(1.12, 1.62, 1.85, { bulto: (p, q) => 3.2 * sin(q * 1.7), labio: 1 }); }
  if (t === 'rapado') m.casco(tono(k1, 0.1), CABEZA, { extra: 0.5, borde: limite(0.86, 1.5, 1.95), nu: 30, lustre: 0.05 });
  if (t === 'llama') { casco(0.92, 1.5, 1.95, { onda: zig(6, 0.1) }); if (!bajo) { m.hueso(H.llama, [0, 18, 0]); for (const [x, z, h] of [[0, 0, 54], [-14, 3, 40], [14, 3, 42], [-8, -13, 44], [8, -13, 42], [0, 15, 38], [-23, -4, 28], [23, -4, 29]]) mechon([[x, 16, z], [x * 1.25, 27, z * 1.2], [x * 0.95, h, z * 0.8 - 2]], [10, 8.4, 0.4], { nu: 8, n: 7 }); m.hueso(H.cabeza, [0, -22, 0]); } }
  if (t === 'ondas') { casco(0.98, 1.7, 1.9, { bulto: (p, q) => 1.8 * sin(q * 2) }); for (let i = 0; i < 9; i++) { const p = 1.15 + i / 8 * (TAU - 2.3), x = sin(p), z = cos(p), q = i % 2 ? 3 : -3; mechon([[x * 28, 8, z * 24], [x * 37 + q, -8, z * 31], [x * 31 - q, -22, z * 27], [x * 36 + q, -36, z * 30], [x * 30, -46, z * 26]], [7, 8, 7.4, 6.4, 1], { nu: 8, n: 14 }); } }
  if (t === 'a cuchillo') { // liso, corto y con las puntas cortadas en desorden
    casco(0.98, 1.66, 2.02, { onda: (p) => 0.1 * abs(sin(p * 5.5)) + 0.05 * sin(p * 9 + 1), bulto: (p, q) => 1.8 * sin(q * 2), lustre: 0.7 });
    if (!bajo) { mechon([[-4, 29, -6], [8, 31, 8], [21, 22, 20]], [6, 8, 0.6], { plano: 0.5 }); mechon([[-2, 29, -6], [-10, 31, 8], [-19, 23, 21]], [5, 7, 0.6], { plano: 0.5 }); mechon([[0, 26, -16], [3, 35, -18], [9, 38, -26]], [5, 4, 0.4]); }
    lados((s) => mechon([[s * 29, 6, 4], [s * 34, -6, 6], [s * 37, -14, 10]], [5, 5, 0.5], { plano: 0.6 }));
  }
  if (t === 'alborotado') { // mechones para todos lados, como recién levantado
    casco(0.9, 1.6, 2, { onda: zig(9, 0.1) });
    for (let i = 0; i < 34; i++) {
      const y = 1 - (i + 0.4) / 34 * 1.25, r = sqrt(1 - y * y), q = i * 2.39996, x = sin(q) * r, z = cos(q) * r;
      if ((z > 0.5 && y < 0.6) || (bajo && y > 0.2)) continue;
      const g1 = sin(i * 12.9) * 9, g2 = cos(i * 7.3) * 9, l = 9 + (i * 7 % 5) * 2.2;
      m.tubo(i % 3 === 0 ? [cla, g] : col, [[x * 27, y * 25, z * 24], [x * (31 + l * 0.5) + g1 * 0.4, y * (29 + l * 0.5) + 2, z * (28 + l * 0.5) + g2 * 0.4], [x * (31 + l) + g1, y * (29 + l) + 1, z * (28 + l) + g2]], [7.4, 5.4, 0.4], { nu: 7, n: 6 });
    }
  }
  if (t === 'mechón') { m.casco(k1, CABEZA, { extra: 0.4, borde: limite(0.6, 1.2, 1.6), nu: 24, lustre: 0.05 }); if (!bajo) for (const [x, y] of [[-6, 0], [0, 6], [6, 0]]) mechon([[0, 25, 4], [x * 0.8, 38 + y, 5], [x * 2.4, 43 + y, 10]], [3.4, 3.2, 0.4]); }
}

/* ---------- Gorros ---------- */
function gorro({ m, a, piel, detalle }) {
  const pompon = (n, y0, R, r, f) => { if (detalle < 0.5) { m.elip(f(0), [0, y0, 0], [R + r, R + r, R + r], { nu: 9, nv: 6 }); return; } for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, k = sqrt(1 - y * y), q = i * 2.4; m.elip(f(i), [sin(q) * k * R, y0 + y * R, cos(q) * k * R], [r, r, r], { nu: 7, nv: 5 }); } }; // en la horda, una sola bola
  const t = a.gorro, col = color(a, 'colorGorro', '#e2473f'), osc = tono(col, -0.25), cla = color(a, 'colorGorro2', tono(col, 0.4)), B = CABEZA;
  if (!t || t === 'ninguno') return;
  m.acabado(0, 0.2);
  const copa = (cc, f, l, at, extra = 4.4, o) => m.casco(cc, B, { extra, borde: limite(f, l, at), nu: 28, nv: 9, ...o });
  const ribete = (cc, f, l, at, r = 3, alto = 4, extra = 4) => m.aro(cc, B, { borde: limite(f, l, at), extra, r, alto, nu: 30 });
  const ala = (cc, y, r1, r2, op) => m.torno(cc, [0, y, 0], [[r1 - 4, 2], [r2 - 2, 1.4], [r2, 0], [r2 - 2, -1.4], [r1 - 4, -1.4]], { nu: 30, e: [1, 1, 0.92], ...op });
  if (t === 'pompon') { copa(col, 0.98, 1.2, 1.45, 5, { bulto: (p, q) => 0.5 * sin(p * 22) + 3 * (1 - q) }); ribete(cla, 1, 1.22, 1.46, 3, 4.6); pompon(12, 41, 5, 5, () => cla); }
  if (t === 'orejeras') { // tejido, con franja de rombos, orejeras con trenza y pompón
    copa(col, 0.94, 1.5, 1.72, 4.8, { bulto: (p, q) => 0.5 * sin(p * 24) + 4 * (1 - q) ** 2 }); ribete(cla, 0.96, 1.52, 1.74, 2.2, 2.4, 4.6);
    if (detalle > 0.5) for (let i = 0; i < 16; i++) { const p = i / 16 * TAU, q = 0.74; m.elip(i % 2 ? cla : osc, [sin(q) * sin(p) * 36.6, cos(q) * 33.4, sin(q) * cos(p) * 32.6], [3.6, 3.6, 1.6], { r: [-(PI / 2 - q), p, 0], nu: 8, nv: 5 }); }
    lados((s) => { m.elip(col, [s * 33, -8, 2], [4.6, 14, 11]); m.elip(cla, [s * 35.6, -8, 2], [2.8, 9, 6.6]); m.tubo((u, v) => (sin(v * 34) > 0 ? cla : osc), [[s * 34, -20, 3], [s * 34, -32, 7], [s * 31, -44, 9]], [2.6, 2.4, 2.2], { nu: 7, n: 12 }); m.elip(cla, [s * 31, -47, 9], [4, 4.6, 4]); });
    pompon(12, 41, 4.6, 4.4, (i) => (i % 3 ? cla : osc));
  }
  if (t === 'gorra') { copa(col, 0.98, 1.2, 1.4, 4.6, { bulto: (p, q) => 2 * sin(q * 2) }); m.elip(osc, [0, 16.4, 28], [23, 3, 19], { r: [0.16, 0, 0] }); m.elip(cla, [0, 35, 0], [3, 2, 3]); m.pegatina(cla, estrella(6.4, 0, 24), (x, y, al) => { const q = max(0, 1 - (x / 38) ** 2 - (y / 35) ** 2); return [x, y, 34 * sqrt(q) + al]; }, { centro: [0, 24], alza: 0.9 }); }
  if (t === 'gato') { m.toro(col, [0, -1, 0], 31.6, 2, { arco: 0.5, desde: -PI / 2, e: [1.04, 0.95, 1], plano: 1.7, nu: 26 }); lados((s) => { m.placa(col, [s * 19, 30, 2], [[-9, -9], [s * 3, 14], [9, -9]], 7, { r: [0, 0, -s * 0.36] }); m.placa(cla, [s * 19.4, 28.6, 5], [[-5, -6], [s * 2, 8], [5, -6]], 3, { r: [0, 0, -s * 0.36] }); }); }
  if (t === 'conejo') { m.toro(col, [0, -1, 0], 31.6, 2, { arco: 0.5, desde: -PI / 2, e: [1.04, 0.95, 1], plano: 1.7, nu: 26 }); lados((s) => { const p = s > 0 ? [[9, 27, 0], [14, 48, -1], [17, 60, 6], [21, 56, 17]] : [[-9, 27, 0], [-13, 50, -2], [-15, 74, -5]]; m.tubo(col, p, s > 0 ? [5, 8, 7.4, 3.4] : [5, 8.4, 3.6], { plano: 0.5, n: 12 }); m.tubo(cla, p.slice(0, 3).map(([x, y, z], i) => [x, y - (i === 2 ? 3 : 0), z + 2.6]), [2, 5, 2.6], { plano: 0.4 }); }); }
  if (t === 'mago') { ala(osc, 17, 25, 47); m.tubo(col, [[0, 17, 0], [0, 36, -1], [3, 54, -6], [12, 66, -14]], [27, 17, 8, 0.6], { nu: 18, n: 14, punta: 0.1 }); m.toro(cla, [0, 21, 0], 25.4, 2.2, { r: [PI / 2, 0, 0], plano: 1.4 }); m.acabado(0.5, 0.4); for (const [p, y, r] of [[0.3, 32, 5], [-0.6, 42, 3.6], [0.9, 46, 3]]) { const R = (24 - (y - 20) * 0.62); m.placa('#ffe27a', [sin(p) * R, y, cos(p) * R - (y - 20) * 0.12], estrella(r), 1.6, { r: [-0.5, p, 0] }); } }
  if (t === 'vikingo') { m.acabado(0, 0.8); copa(col, 0.98, 1.24, 1.5, 4.6); ribete(cla, 1, 1.26, 1.52, 2.4, 3.6); m.tubo(cla, [[0, 11, 33], [0, 27, 22], [0, 32.6, 0], [0, 25, -22]], 3, { plano: 0.6, n: 12 }); m.acabado(0, 0.5); lados((s) => m.tubo(['#f8efd6', '#b99a68'], [[s * 29, 13, 0], [s * 46, 18, 0], [s * 52, 34, 0], [s * 47, 48, 0]], [7, 6, 4, 0.4], { n: 12 })); }
  if (t === 'corona') { m.acabado(0, 1); m.torno(col, [0, 21, 0], [[21, 5], [24.6, 5], [24, -5], [20, -5]], { nu: 30, e: [1.06, 1, 0.98] }); for (let i = 0; i < 8; i++) { const g = i / 8 * TAU; m.cil(col, [sin(g) * 24.4, 31, cos(g) * 22.6], 0.6, 6, 14, { r: [0, g, 0], e: [1, 1, 0.42], nu: 8 }); m.elip(i % 2 ? '#e2473f' : '#4fc3ff', [sin(g) * 26, 38.6, cos(g) * 24], [2.6, 2.6, 2.6], { nu: 8, nv: 5 }); m.elip(i % 2 ? '#4fc3ff' : '#ff6fb1', [sin(g + 0.39) * 26, 21, cos(g + 0.39) * 24], [2.4, 2.4, 1.8], { nu: 8, nv: 5 }); } }
  if (t === 'pirata') { copa(col, 0.98, 1.2, 1.4, 4.4); for (const f of [1, -1]) m.placa(col, [0, 24, f * 21], [[-45, -9], [-30, 2], [-17, 15], [0, 20], [17, 15], [30, 2], [45, -9], [20, -7], [0, -9], [-20, -7]], 4, { r: [f * -0.28, 0, 0] }); m.tubo(cla, [[-44, 16, 18], [-24, 18, 26], [0, 15, 29], [24, 18, 26], [44, 16, 18]], 1.5, { n: 14 }); m.elip(BLANCO, [0, 31, 24], [7, 6.4, 3]); m.caja(BLANCO, [0, 25, 25.4], [7, 5, 3]); lados((s) => m.elip(TINTA, [s * 2.7, 31, 26.6], [1.7, 2, 1])); }
  if (t === 'audifonos') { m.acabado(0, 0.6); m.toro(osc, [0, 0, -2], 35, 2.8, { arco: 0.5, desde: -PI / 2, plano: 1.6, nu: 24 }); lados((s) => { m.cil(col, [s * 34.4, -1, -2], 11.4, 11.4, 9, { r: [0, 0, PI / 2] }); m.cil(cla, [s * 39.4, -1, -2], 7, 7, 3, { r: [0, 0, PI / 2] }); m.toro('#2b2630', [s * 31, -1, -2], 8.6, 3, { r: [0, PI / 2, 0] }); }); }
  if (t === 'antiparras') { m.aro(col, B, { borde: limite(0.86, 1.15, 1.35), extra: 3, r: 1.8, alto: 4.4, nu: 30 }); lados((s) => m.en({ p: [s * 11.4, 22, 22], r: [-0.62, s * 0.24, 0] }, () => { m.acabado(0, 0.85); m.cil(cla === tono(col, 0.4) ? '#8f8a80' : cla, [0, 0, 0], 9.4, 11, 9, { r: [PI / 2, 0, 0] }); m.elip(['#ffd27a', '#ff7a2b'], [0, 0, 3.6], [7.6, 7.6, 3], { luz: 0.25, lustre: 1 }); m.elip('#fff6d8', [-2.6, 3, 6], [2, 1.4, 0.6], { luz: 0.8 }); })); m.caja('#6d685f', [0, 22, 27], [6, 4, 4]); }
  if (t === 'casco') { m.acabado(0, 0.3); copa(col, 0.96, 1.36, 1.6, 7); ribete(osc, 0.98, 1.38, 1.62, 2, 2, 7); for (const [x, y, r] of [[-12, 27, 6], [14, 24, 5], [2, 33, 4]]) m.pegatina(osc, redondo(r, r * 0.6, x, y, 9), (q, w, al) => { const k = max(0, 1 - (q / 38.6) ** 2 - (w / 35) ** 2); return [q, w, 34.6 * sqrt(k) + al]; }); m.caja('#f3e7c8', [-6, 27, 25.6], [13, 8, 3], { r: [-0.7, 0, 0.1] }); lados((s) => m.tubo('#5b4a35', [[s * 33, 6, 8], [s * 32, -12, 11], [s * 14, -27, 13]], 1.3)); }
  if (t === 'olla') { m.acabado(0, 0.95); m.torno(col, [0, 24, 0], [[0, 15], [26, 15], [29, 12], [30.6, -11], [33.6, -12], [33.6, -14], [28, -14]], { nu: 30, e: [1.05, 1, 0.98] }); m.toro(cla, [0, 11, 0], 33.4, 1.6, { r: [PI / 2, 0, 0], e: [1.05, 0.98, 1], nu: 30 }); m.cil(osc, [48, 27, 0], 3, 3, 32, { r: [0, 0, PI / 2 + 0.12] }); m.elip('#7d8890', [-14, 34, 25], [5, 3, 3]); }
  if (t === 'cono') { m.caja(osc, [0, 21, 0], [50, 4, 46], { canto: 1.8 }); m.torno((u, v) => (v > 0.34 && v < 0.62 ? cla : col), [0, 42, 0], [[0, 22], [4.6, 21], [7.6, 13], [12, 2], [16, -8], [21, -20], [18, -20]], { nu: 22 }); }
  if (t === 'copa') { m.acabado(0, 0.55); ala(col, 17, 25, 38); m.torno(col, [0, 36, 0], [[0, 19], [24, 19], [26, 17], [23.6, 0], [25, -19], [22, -19]], { nu: 26, suave: 0 }); m.toro(cla, [0, 21.6, 0], 24.4, 2.6, { r: [PI / 2, 0, 0], plano: 1.6, nu: 26 }); }
  if (t === 'vaquero') { m.rejilla(30, 5, (u, v) => { const g = u * TAU, R = [20, 44, 46, 44, 20][Math.min(4, Math.round(v * 5))], y = [2, 1.4, 0, -1.4, -1.4][Math.min(4, Math.round(v * 5))]; return [sin(g) * R * 1.05, 15.5 + y + abs(sin(g)) ** 3 * R * 0.26, cos(g) * R * 0.84]; }, col, {}); m.elip(col, [0, 21, 0], [25, 25, 23], { hasta: 0.56 }); lados((s) => m.elip(col, [s * 8, 39, 0], [11, 7, 19])); m.toro(cla, [0, 20.6, 0], 25, 2, { r: [PI / 2, 0, 0], plano: 1.5, e: [1, 0.94, 1], nu: 26 }); m.placa(ORO, [0, 22, 24.6], estrella(5), 2, { lustre: 1 }); }
  if (t === 'chef') { m.torno(col, [0, 22, 0], [[24, 8], [26.4, 8], [26.4, -7], [23, -7]], { nu: 28, e: [1.04, 1, 0.98] }); for (let i = 0; i < 9; i++) { const g = i / 9 * TAU; m.elip(col, [sin(g) * 19, 40 + (i % 2) * 2, cos(g) * 18], [13, 13, 13], { nu: 11, nv: 7 }); } m.elip(col, [0, 46, 0], [19, 13, 18]); m.toro(cla, [0, 16.6, 0], 27, 1.2, { r: [PI / 2, 0, 0], e: [1.04, 0.98, 1], nu: 28 }); }
  if (t === 'hongo') { m.elip(col, [0, 13, 0], [46, 38, 43], { hasta: 0.52, nu: 28, nv: 10, lustre: 0.6 }); m.torno('#fff2d8', [0, 12, 0], [[0, 1], [38, 1], [44, -1.4], [30, -3]], { nu: 28 }); for (const [p, q, r] of [[0.2, 0.75, 9], [1.5, 0.85, 8], [-1.2, 0.8, 8.6], [2.9, 0.8, 9], [0.4, 0.08, 9], [-2.4, 1.1, 6], [0.9, 1.25, 5.4], [-0.55, 1.2, 5.6]]) m.elip(cla, [sin(q) * sin(p) * 44, 13 + cos(q) * 36.4, sin(q) * cos(p) * 41], [r, r, 3.4], { r: [-(PI / 2 - q), p, 0] }); }
  if (t === 'flores') { for (let i = 0; i < 13; i++) { const g = i / 13 * TAU, q = 0.92 - 0.12 * cos(g), p = [sin(q) * sin(g) * 34, cos(q) * 30 + 1, sin(q) * cos(g) * 30], k = [col, cla, '#ffffff', '#ffb199'][i % 4]; if (i % 3 === 2) m.elip('#4c9a4a', p, [5, 3, 5]); else { for (let j = 0; j < 5; j++) { const h = j / 5 * TAU; m.elip(k, [p[0] + sin(h) * 3.8, p[1] + cos(h) * 3.8, p[2] * 1.05], [3, 3, 2.4], { nu: 7, nv: 5 }); } m.elip('#ffd23f', [p[0] * 1.06, p[1] * 1.03, p[2] * 1.13], [2.2, 2.2, 2], { nu: 7, nv: 5 }); } } }
  if (t === 'tiburón') { copa(col, 1.02, 2, 2.35, 5, { nu: 34 }); m.aro('#ffffff', B, { borde: limite(1.02, 2, 2.35), extra: 4.6, r: 1, alto: 1 }); for (let i = -4; i <= 4; i++) { const p = i * 0.24, q = limite(1.02, 2, 2.35)(p) + 0.05; m.cil('#ffffff', [sin(q) * sin(p) * 35, cos(q) * 32 - 1, sin(q) * cos(p) * 31.4], 2.6, 0.2, 6.4, { nu: 6 }); } lados((s) => { m.elip('#fff', [s * 24, 22, 18], [4.6, 4.6, 3.6]); m.elip(TINTA, [s * 25.4, 22.4, 20.6], [2.2, 2.4, 2]); }); m.placa(col, [0, 41, -8], [[-13, -10], [-11, 4], [-17, 17], [3, 8], [14, -10]], 6, { r: [0, -PI / 2, 0] }); }
  if (t === 'dinosaurio') { copa(col, 1, 2, 2.35, 5, { nu: 34 }); m.aro(cla, B, { borde: limite(1, 2, 2.35), extra: 4.6, r: 1.8, alto: 1.8 }); for (let i = 0; i < 6; i++) { const q = 0.35 - i * 0.44; m.cil(cla, [0, cos(q) * 37, sin(q) * 36], 0.4, 7, 13, { r: [q, 0, 0], e: [0.42, 1, 1], nu: 10 }); } lados((s) => { m.elip(cla, [s * 14, 34, 14], [5.6, 5.6, 5]); m.elip('#fff', [s * 14, 35, 17], [4, 4, 3]); m.elip(TINTA, [s * 14, 35.4, 19.4], [1.8, 2.2, 1.4]); m.elip(osc, [s * 5, 25, 27], [1.4, 1, 1]); }); }
  if (t === 'astronauta') { m.acabado(0, 0.75); m.casco(col, B, { extra: 9, borde: limite(0.86, 1.75, 2.5), nu: 34, nv: 10 }); m.aro(cla, B, { borde: limite(0.88, 1.77, 2.5), extra: 7.6, r: 2.6, alto: 2.6, nu: 36 }); lados((s) => m.cil(cla, [s * 40, 0, -4], 8, 8, 6, { r: [0, 0, PI / 2] })); m.tubo(METAL, [[40, 6, -4], [44, 30, -6]], 1); m.acabado(0.9, 0); m.elip('#ff4d4d', [44, 31, -6], [2.6, 2.6, 2.6]); m.toro('#ece6da', [0, -24, -1], 22, 4.4, { r: [PI / 2, 0, 0], luz: 0, lustre: 0.6 }); }
  if (t === 'aureola') { m.acabado(0.75, 0.6); m.hueso(H.flota); m.toro(col === '#e2473f' ? '#ffe27a' : col, [0, 45, -4], 18, 2.7, { r: [PI / 2 - 0.28, 0, 0], nu: 28 }); m.hueso(H.cabeza, [0, -22, 0]); }
  if (t === 'cuernos') { m.acabado(0, 0.7); lados((s) => m.tubo([col, tono(col, -0.5)], [[s * 15, 21, 8], [s * 22, 33, 10], [s * 21, 46, 6], [s * 14, 54, 4]], [6, 5, 3, 0.3], { n: 12 })); }
  if (t === 'unicornio') { m.acabado(0.15, 0.9); m.tubo((u, v) => (sin(v * 30 + u * TAU) > 0 ? col : cla), [[0, 24, 14], [0, 40, 22], [0, 60, 31]], [6, 4, 0.3], { n: 26, nu: 12 }); lados((s) => m.tubo(BLANCO, [[s * 18, 22, 0], [s * 23, 33, 0], [s * 24, 42, 2]], [5, 5, 0.6], { plano: 0.5 })); }
  if (t === 'pato') { m.acabado(0, 0.7); const k = col === '#e2473f' ? '#ffd23f' : col; m.elip(k, [0, 34, -2], [15, 11, 17]); m.tubo(k, [[0, 36, -14], [0, 44, -23]], [7, 0.8]); m.elip(k, [0, 51, 6], [10.6, 10, 10]); m.elip('#ff8a2b', [0, 49, 17], [6, 2.4, 6]); lados((s) => { m.elip(TINTA, [s * 5, 54, 14], [1.7, 2, 1.2], { lustre: 1 }); m.elip(tono(k, -0.1), [s * 14, 35, -4], [3, 6, 10]); }); }
  if (t === 'maceta') { m.torno(col, [0, 30, 0], [[0, 9], [22, 9], [25, 13], [28, 13], [28, 5], [25, 4], [20, -12], [0, -12]], { nu: 26 }); m.elip('#4a3020', [0, 40, 0], [23, 3, 23]); m.tubo('#3f8a3c', [[0, 40, 0], [2, 54, 0], [0, 68, 2]], 2); lados((s) => m.tubo(['#57b85a', '#8fe07a'], [[0, 54, 0], [s * 12, 64, 2], [s * 24, 58, 3]], [2, 6, 0.6], { plano: 0.3, ref: [0, 0, 1] })); for (let j = 0; j < 7; j++) { const h = j / 7 * TAU; m.elip(cla, [sin(h) * 7, 72 + cos(h) * 7, 4], [4.6, 4.6, 2.6]); } m.elip('#ffd23f', [0, 72, 6], [5, 5, 3]); }
  if (t === 'boina') { m.en({ r: [-0.1, 0, 0.2] }, () => { m.elip(col, [-4, 28, -2], [36, 11, 33]); m.toro(osc, [0, 19, 0], 25, 2.4, { r: [PI / 2, 0, 0], nu: 26 }); m.tubo(osc, [[-4, 37, -2], [-3, 43, -1]], 1.5); }); }
  if (t === 'hélice') { m.casco((u) => [col, cla, '#ffd23f', '#3d7de0'][Math.floor(u * 7.99) % 4], B, { extra: 4.4, borde: limite(0.98, 1.2, 1.4), nu: 32, nv: 8 }); m.elip(osc, [0, 16.4, 27], [19, 2.6, 15], { r: [0.16, 0, 0] }); m.cil(METAL, [0, 37, 0], 1.4, 1.4, 12); m.hueso(H.helice, [0, 43, 0]); for (const s of [-1, 1]) m.elip(s > 0 ? col : '#ffd23f', [s * 12, 43, 0], [12, 1.2, 4.4], { r: [s * 0.35, 0, 0] }); m.elip(BLANCO, [0, 43, 0], [2.6, 2.6, 2.6]); m.hueso(H.cabeza, [0, -22, 0]); }
  if (t === 'hacha') m.en({ p: [10, 27, 0], r: [0, 0, -0.5] }, () => { m.caja('#8a5a35', [4, 22, 0], [5, 44, 4.4]); m.acabado(0, 1); m.placa(METAL, [-6, 4, 0], [[7, 9], [-5, 14], [-13, 11], [-17, 0], [-13, -11], [-5, -14], [7, -7]], 4.4); m.acabado(0, 0.2); m.caja(col, [4, 38, 0], [6, 9, 5.4]); });
  if (t === 'balde') { m.acabado(0, 0.8); m.torno(col, [0, 28, 0], [[0, 19], [23, 19], [25, 17], [30.6, -15], [33, -16], [33, -19], [28, -19]], { nu: 28, e: [1.04, 1, 0.98] }); m.toro(cla, [0, 24, 0], 28, 1.4, { r: [PI / 2, 0, 0], e: [1.04, 0.98, 1], nu: 28 }); m.toro(METAL, [0, 12, 0], 33, 1.2, { arco: 0.5, desde: PI / 2, r: [0.9, 0, 0], e: [1.02, 1, 1] }); }
  if (t === 'lazo') { m.toro(col, [0, -1, 0], 31.6, 2, { arco: 0.5, desde: -PI / 2, e: [1.04, 0.95, 1], plano: 1.7, nu: 26 }); m.en({ p: [15, 28, 8], r: [-0.3, 0.2, -0.45] }, () => { lados((s) => { m.elip(col, [s * 11, 0, 0], [11, 8.6, 5], { r: [0, 0, s * 0.12] }); m.elip(osc, [s * 10, 0, 3.4], [6, 3, 2.4]); }); m.elip(cla, [0, 0, 1.6], [5, 5.4, 5]); }); }
  m.acabado(0, 0.22);
}

/* ================= Otros ================= */
/** Gallina mutante de dos cabezas. */
export function gallina() {
  const m = modelo({ detalle: 0.62 }), b = '#efe9d2';
  lados((s) => { m.hueso(s < 0 ? H.piernaI : H.piernaD, [s * 6, 16, 0]); m.tubo('#e08a26', [[s * 6, 16, 0], [s * 7, 2, 0], [s * 7, 1.4, 9]], 1.8, { nu: 5, n: 5 }); });
  m.hueso(H.cuerpo); m.elip(b, [0, 24, -3], [15, 14, 19]); for (const x of [-5, 0, 5]) m.tubo([b, '#cfc39c'], [[x, 27, -17], [x * 1.6, 39, -29]], [5, 1], { nu: 6, n: 3 });
  lados((s) => { m.hueso(s < 0 ? H.alaI : H.alaD, [s * 13, 26, 0]); m.elip('#ddd3b3', [s * 16, 25, -5], [4, 8, 12]); });
  m.hueso(H.cabeza, [0, 28, 6]);
  for (const [x, y, z, g] of [[-9, 50, 9, 0.25], [9, 44, 13, -0.3]]) { m.tubo(b, [[x * 0.4, 28, 6], [x * 0.9, y - 9, z - 3], [x, y, z]], [8, 5.6, 6], { nu: 8, n: 5 }); m.en({ p: [x, y, z], r: [0, g, 0] }, () => { m.elip(b, [0, 1, 0], [8, 8.4, 8]); m.cil('#f0a02b', [0, -1, 10], 0.4, 3.4, 9, { r: [PI / 2, 0, 0], nu: 7 }); for (const q of [-4, 0, 4]) m.elip('#dc3a30', [0, 9.6 - abs(q) * 0.3, q], [2, 4, 2.6], { nu: 6, nv: 4 }); m.elip('#dc3a30', [0, -6, 8], [2, 3.4, 2], { nu: 6, nv: 4 }); lados((s) => { m.elip('#fff8cf', [s * 5, 3, 5], [3.8, 4.2, 3], { nu: 8, nv: 5, lustre: 0.8 }); m.elip(TINTA, [s * 5.8, 3, 7.8], [1.2, 1.3, 0.9], { nu: 6, nv: 4 }); }); }); }
  return m.cerrar({ sombra: 20 });
}
/** Jefe final: un basurero vivo, con pala y rueda por manos. */
export function basuron() {
  const m = modelo({ detalle: 1 });
  m.hueso(H.cuerpo).acabado(0, 0.55);
  for (const [x, y, z, r, k] of [[-20, 13, 4, 19, '#2f2c37'], [20, 13, 4, 19, '#35323d'], [0, 13, 16, 19, '#2b2832'], [0, 14, -16, 20, '#2f2c37'], [0, 26, 0, 25, '#37343f'], [-13, 28, 10, 15, '#3f3b48'], [14, 28, 8, 15, '#312e39']]) m.elip(k, [x, y, z], [r, r * 0.86, r * 0.94]);
  m.acabado(0.15, 0.8); m.elip('#8fd43a', [0, 1, 6], [44, 3, 38]); m.acabado(0, 0.3);
  m.caja('#c08a4a', [-22, 18, 22], [15, 11, 11], { r: [0.2, 0.5, 0.2] }); m.toro('#26232b', [25, 11, 20], 8, 4, { r: [0.4, 0.5, 0] }); m.tubo('#f3ead2', [[-6, 16, 34], [9, 21, 34]], 2); lados((s) => m.elip('#f3ead2', [s * 8 + 1.5, 18.4 + s * 2.6, 34], [3, 3.4, 3]));
  m.hueso(H.cabeza, [0, 40, 0]).acabado(0, 0.7);
  m.torno('#8b959c', [0, 72, 0], [[0, 33], [27, 33], [30, 31], [30, 28], [26.6, 27], [27.6, 10], [26, 8], [27, -10], [25.4, -12], [26, -32], [22, -34], [0, -34]], { nu: 26 });
  m.torno('#59636b', [0, 109, -9], [[0, 6], [8, 6], [31, 1], [32, -3], [0, -3]], { nu: 26, r: [-0.42, 0, 0] }); m.toro('#59636b', [0, 118, -13], 6, 1.8, { r: [-0.2, 0, 0] });
  m.acabado(0, 0.85); lados((s) => m.elip('#fff3cf', [s * 10.6, 84, 23], [10.6, 11, 7])); m.acabado(0.9, 0); lados((s) => m.elip('#ff3b3b', [s * 7.6, 82.6, 29.6], [3.4, 3.8, 1.6])); m.acabado(0, 0.3); lados((s) => m.elip('#4d575e', [s * 10.6, 84, 22.8], [11.8, 12.2, 8], { hasta: 0.4, r: [0.1, 0, s * 0.45] }));
  m.elip('#3a0f1a', [0, 60, 21], [18, 10, 8]); for (const x of [-12, -6, 0, 6, 12]) { m.cil('#fff3d6', [x, 66.4 - abs(x) * 0.1, 27 - abs(x) * 0.24], 2.9, 0.2, 7.6, { nu: 7 }); m.cil('#fff3d6', [x * 0.86 + 1.6, 53.6 + abs(x) * 0.1, 26.4 - abs(x) * 0.22], 0.2, 2.7, 6.6, { nu: 7 }); }
  m.tubo('#7ccb3a', [[-20, 104, 12], [-28, 98, 16], [-27, 84, 18]], [4, 7, 1], { plano: 0.4 }); m.elip('#ffd23f', [22, 105, 10], [6, 3, 5]);
  lados((s) => { m.hueso(s < 0 ? H.zarpaI : H.zarpaD, [s * 24, 58, 0]).acabado(0, 0.7); m.tubo((u, v) => (sin(v * 60) > 0 ? '#6d777e' : '#4b545b'), [[s * 24, 58, 0], [s * 48, 52, 8], [s * 50, 26, 26]], 6, { n: 26 }); if (s < 0) { m.toro('#2a2730', [s * 50, 18, 32], 13, 6.4, { r: [0.4, 0.4, 0] }); m.elip('#c9d0d4', [s * 50, 18, 32], [8, 8, 5], { r: [0.4, 0.4, 0] }); } else { m.caja('#ff8a2b', [s * 50, 17, 33], [26, 18, 13]); for (const x of [-9, -3, 3, 9]) m.cil('#ffcf6a', [s * 50 + x, 9, 42], 0.5, 2.8, 11, { r: [PI / 2 + 0.4, 0, 0], nu: 7 }); } });
  return m.cerrar({ sombra: 24 });
}
/** El gato con láser. evo: ojos blancos y pelaje encendido. */
export function gato(col = '#f08a35') {
  const m = modelo({ detalle: 0.9 }), osc = tono(col, -0.25), cla = tono(col, 0.55);
  lados((s) => { for (const z of [9, -9]) { m.hueso(s * z > 0 ? H.piernaI : H.piernaD, [s * 6, 15, z]); m.tubo(col, [[s * 6, 15, z], [s * 6, 3, z + 1]], [5, 4]); m.elip(cla, [s * 6, 2.4, z + 2.4], [4.6, 3, 5.4]); } });
  m.hueso(H.cuerpo); m.elip((u, v) => (sin(v * 0 + u * 25) > 0.75 ? osc : col), [0, 18, 0], [12, 11, 18], { nu: 20 });
  m.hueso(H.cola, [0, 22, -15]); m.tubo((u, v) => (sin(v * 24) > 0.3 ? osc : col), [[0, 20, -14], [0, 28, -25], [3, 43, -26], [8, 50, -21]], [4, 4, 3.8, 2], { n: 20 });
  m.hueso(H.cabeza, [0, 24, 10]); m.elip(col, [0, 34, 14], [17, 14.5, 14]); m.elip(cla, [0, 29, 24], [8, 6, 5]); m.elip('#ff8fa8', [0, 32, 29], [2, 1.4, 1.2]);
  lados((s) => { m.cil(col, [s * 10.6, 49, 12], 0.5, 6.6, 13, { r: [0, 0, -s * 0.25], e: [1, 1, 0.6], nu: 8 }); m.elip('#fff', [s * 6.6, 36.6, 25], [5.6, 6, 3.4], { lustre: 0.8 }); });
  m.acabado(1, 0); lados((s) => m.elip('#ff2e44', [s * 6, 36.6, 28], [2.6, 2.8, 1.2])); m.acabado(0, 0.2); lados((s) => { for (const g of [0, 3]) m.tubo('#fff4e0', [[s * 6, 29 + g * 0.5, 27], [s * 19, 27 + g * 2, 24]], 0.4, { nu: 4 }); });
  return m.cerrar({ sombra: 16 });
}

/** Mascotas: siguen al héroe. Miden unos 40 de alto. */
export function mascota(tipo, col = '#ff8a2b') {
  const m = modelo(), osc = tono(col, -0.28), cla = tono(col, 0.5);
  const ojito = (x, y, z, r = 3) => { m.elip('#fff', [x, y, z], [r, r * 1.1, r * 0.7], { lustre: 0.8 }); m.elip(TINTA, [x * 0.86, y, z + r * 0.62], [r * 0.45, r * 0.5, r * 0.25], { lustre: 1 }); };
  const patas = (r, sep, ys, zs, cc) => lados((s) => { for (const z of zs) { m.hueso(s * z > 0 ? H.piernaI : H.piernaD, [s * sep, ys, z]); m.tubo(cc, [[s * sep, ys, z], [s * sep, r * 0.6, z + 1]], [r, r * 0.85]); } });
  if (tipo === 'perro') { patas(4, 6, 13, [8, -8], col); m.hueso(H.cuerpo); m.elip(col, [0, 17, 0], [10.6, 9.4, 15]); m.elip(cla, [0, 13, 5], [7, 6, 9]); m.hueso(H.cola, [0, 21, -13]); m.tubo(col, [[0, 20, -13], [0, 32, -21]], [3, 1.4]); m.hueso(H.cabeza, [0, 24, 9]); m.elip(col, [0, 33, 13], [14, 12.6, 12]); m.elip(cla, [0, 28, 23], [7, 5.4, 6.4]); m.elip(TINTA, [0, 31, 29], [2.8, 2, 1.8], { lustre: 1 }); m.tubo('#ff7d94', [[0, 25, 27], [0, 19, 29]], [2.6, 2.4], { plano: 0.4 }); lados((s) => { m.tubo(osc, [[s * 10, 42, 11], [s * 18, 40, 11], [s * 19, 27, 13]], [4, 5.4, 3.4], { plano: 0.55 }); ojito(s * 6, 36, 23.4, 3.4); }); m.toro('#e2473f', [0, 24.6, 9], 9, 1.7, { r: [PI / 2 - 0.4, 0, 0] }); }
  if (tipo === 'pollito') { patas(1.4, 5, 9, [0.1], '#ff8a2b'); m.hueso(H.cuerpo); m.elip(col, [0, 21, 0], [15, 14.6, 14]); lados((s) => { m.hueso(s < 0 ? H.alaI : H.alaD, [s * 13, 21, 0]); m.elip(osc, [s * 15, 20, -1], [2.6, 6, 7]); }); m.hueso(H.cuerpo); lados((s) => ojito(s * 6, 25, 11.4, 3.2)); m.cil('#ff8a2b', [0, 20, 16], 0.4, 3.4, 7, { r: [PI / 2, 0, 0] }); for (const x of [-3, 0, 3]) m.tubo(col, [[x * 0.5, 34, 0], [x * 1.6, 41, -2]], [2, 0.4]); }
  if (tipo === 'rata') { patas(2.6, 6, 8, [7, -7], '#ffb3c7'); m.hueso(H.cuerpo); m.elip(col, [0, 13, -2], [11, 10, 16]); m.hueso(H.cola, [0, 10, -16]); m.tubo('#ffb3c7', [[0, 9, -16], [5, 5, -30], [-3, 14, -40], [2, 22, -42]], [2, 1.6, 1.2, 0.5], { n: 14 }); m.hueso(H.cabeza, [0, 16, 10]); m.elip(col, [0, 19, 15], [9, 8.6, 11]); m.elip('#ff7d94', [0, 18, 26], [2, 1.8, 1.8]); lados((s) => { m.elip(col, [s * 9, 29, 11], [7, 7, 2.4]); m.elip('#ffb3c7', [s * 9, 29, 12.8], [4.6, 4.6, 1.6]); ojito(s * 4.6, 22, 22, 2.8); }); m.caja('#fff', [0, 12.6, 24], [3.4, 4, 1.4]); }
  if (tipo === 'gelatina') { m.hueso(H.flota).acabado(0.18, 1); m.elip([cla, col], [0, 13, 0], [19, 21, 18], { hasta: 0.62, nu: 22 }); m.elip(col, [0, 6, 0], [21, 6, 20]); lados((s) => ojito(s * 6.6, 18, 15, 4)); m.linea(TINTA, [[-3.6, 10], [0, 8], [3.6, 10]], 0.8, (x, y) => [x, y, 18.6]); m.elip('#ffffff', [-8, 27, 8], [3, 2, 1.6], { luz: 0.5 }); }
  if (tipo === 'robotito') { m.acabado(0, 0.8); lados((s) => { m.hueso(H.cuerpo); m.caja('#3b3843', [s * 11, 5, 0], [7, 10, 22], { canto: 4 }); }); m.caja(col, [0, 17, 0], [19, 15, 17], { canto: 3 }); m.hueso(H.cabeza, [0, 25, 0]); m.caja(cla, [0, 34, 0], [24, 16, 17], { canto: 4 }); m.caja('#1b1822', [0, 34, 7.6], [19, 10, 4], { canto: 2 }); m.acabado(1, 0); lados((s) => m.elip('#7df3ff', [s * 4.6, 34, 10], [2.4, 3.2, 1])); m.elip('#ff4d4d', [0, 52, 0], [2.4, 2.4, 2.4]); m.acabado(0, 0.8); m.cil(METAL, [0, 46, 0], 0.9, 0.9, 10); }
  if (tipo === 'fantasma') { m.hueso(H.flota).acabado(0.3, 0.3); m.torno(col === '#ff8a2b' ? '#f4f0ff' : cla, [0, 24, 0], [[0, 23], [9, 21], [15, 13], [16, 0], [17, -10], [18, -14], [0, -10]], { nu: 20, suave: 9 }); for (let i = 0; i < 6; i++) { const g = i / 6 * TAU; m.elip(col === '#ff8a2b' ? '#f4f0ff' : cla, [sin(g) * 13, 10, cos(g) * 13], [6, 6, 6]); } m.acabado(0, 0.9); lados((s) => m.elip(TINTA, [s * 5.4, 31, 14.6], [2.8, 4.2, 1.6])); m.elip('#5a3b6b', [0, 23, 16], [3, 3.6, 1.4]); lados((s) => m.elip('#ff9db5', [s * 10, 26, 12.6], [2.6, 1.6, 1])); }
  if (tipo === 'cactus') { m.hueso(H.cuerpo); lados((s) => { m.hueso(s < 0 ? H.piernaI : H.piernaD, [s * 5, 8, 0]); m.elip('#a8593a', [s * 6, 2.6, 2], [5, 3.4, 7]); }); m.hueso(H.cuerpo); m.torno('#c96f45', [0, 10, 0], [[0, 6], [15, 6], [15, 2], [11, -5], [0, -5]], { nu: 18 }); m.elip((u) => (sin(u * 63) > 0 ? '#57b85a' : '#4aa450'), [0, 30, 0], [12, 18, 11], { nu: 30 }); lados((s) => m.tubo('#57b85a', [[s * 10, 28 + s * 3, 0], [s * 20, 29 + s * 3, 0], [s * 20, 40 + s * 3, 0]], 4.4)); for (let i = 0; i < 5; i++) { const g = i / 5 * TAU; m.elip(col, [sin(g) * 4.4, 49, cos(g) * 4.4], [3.6, 2.4, 3.6]); } m.elip('#ffd23f', [0, 50.4, 0], [2.6, 2, 2.6]); lados((s) => ojito(s * 4.6, 32, 9.6, 3)); m.linea(TINTA, [[-3, 25], [0, 23.4], [3, 25]], 0.7, (x, y) => [x, y, 11]); }
  if (tipo === 'dron') { m.hueso(H.flota).acabado(0, 0.8); m.elip(col, [0, 36, 0], [15, 9, 15]); m.elip('#1b1822', [0, 35, 11], [8, 6, 6]); m.acabado(1, 0); m.elip('#ff4d4d', [0, 35, 16], [3, 3, 1.6]); m.acabado(0, 0.8); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { m.hueso(H.flota); m.tubo(osc, [[x * 9, 38, z * 9], [x * 20, 42, z * 18]], 2); m.hueso(H.helice, [x * 20, 45, z * 18]); m.elip(cla, [x * 20, 45, z * 18], [11, 0.8, 2]); } }
  if (tipo === 'pez') { m.hueso(H.flota).acabado(0, 0.95); m.elip('#bfeaff', [0, 28, 0], [20, 19, 20], { hasta: 0.0 + 1, luz: 0.05 }); m.hueso(H.flota); m.en({ p: [0, 27, 13] }, () => { m.elip(col, [0, 0, 5], [8, 7, 9]); m.placa(osc, [0, 9, 3], [[-5, -3], [0, 6], [6, -3]], 2, { r: [0, PI / 2, 0] }); lados((s) => { ojito(s * 4.6, 2, 11, 2.8); m.elip(osc, [s * 8, -2, 5], [1.4, 3, 4]); }); }); m.toro(BLANCO, [0, 45, 0], 9, 1.6, { r: [PI / 2, 0, 0] }); lados((s) => m.elip('#ffffff', [s * 14 - 2, 36, 11], [1.6, 3, 1], { luz: 0.7 })); }
  if (tipo === 'cerebro') { patas(2, 6, 10, [0.1], '#c9707a'); m.hueso(H.cuerpo).acabado(0, 0.8); lados((s) => m.casco([tono(col, 0.35), col], [10, 13, 16], { p: [s * 7.4, 22, 0], borde: () => 3, extra: 1, nu: 22, nv: 12, bulto: (p, q) => 1.5 * sin(p * 5 + sin(q * 7) * 2) })); lados((s) => ojito(s * 5.6, 22, 17, 4)); m.linea(TINTA, [[-3, 14], [3, 14]], 0.8, (x, y) => [x, y, 17.4]); }
  if (tipo === 'dragón') { patas(4, 7, 12, [7, -8], col); m.hueso(H.cuerpo).acabado(0, 0.5); m.elip(col, [0, 18, -1], [12, 11.6, 15]); m.elip(cla, [0, 15, 7], [8, 8, 8]); m.hueso(H.cola, [0, 14, -14]); m.tubo(col, [[0, 14, -13], [0, 9, -27], [3, 16, -37]], [6, 4, 1.4], { n: 9 }); m.placa(osc, [3, 19, -39], [[-5, -4], [0, 6], [5, -4]], 2.4); lados((s) => { m.hueso(s < 0 ? H.alaD : H.alaI, [s * 7, 26, -3]); m.placa(osc, [s * 20, 32, -6], [[-s * 13, -5], [-s * 3, 8], [s * 13, 13], [s * 10, -1], [s * 2, -3], [-s * 4, -8]], 1.8); }); m.hueso(H.cabeza, [0, 28, 9]); m.elip(col, [0, 37, 11], [13, 11.6, 11.6]); m.elip(cla, [0, 33, 20], [8, 5.6, 7]); lados((s) => { ojito(s * 6.4, 40, 19.6, 3.8); m.tubo('#fff0c8', [[s * 7, 46, 7], [s * 11, 55, 3]], [2.6, 0.3]); m.elip(osc, [s * 3, 36, 26], [1, 0.9, 0.8]); }); for (const [y, z] of [[49, 4], [40, -2], [31, -9]]) m.cil(osc, [0, y, z], 0.4, 3.6, 7, { r: [-0.5, 0, 0], e: [0.5, 1, 1], nu: 7 }); }
  return m.cerrar({ sombra: 14 });
}
export { COLORES };
