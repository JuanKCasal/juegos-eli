// Personaje de recortes de cartulina: opciones del editor y dibujo. Sirve para el héroe, los zombis y los jefes.
// Medidas propias: los pies están en (0, 0) y un niño mide unos 96 de alto; la cabeza ocupa dos tercios.
// Personajes originales: el estilo es de recortes de papel; no copiar a los de ninguna serie.
import { TAU, TINTA, tono, papel, mancha, ovalo, poli, caja, trazo, estrella } from './papel.js';

export const PIEL = ['#ffdfc4', '#f3c39b', '#d99e6e', '#a86b41', '#6f4427', '#9fd3ff', '#c9a4f0', '#ff9eb5'];
export const COLORES = ['#e2473f', '#ff8a2b', '#ffd23f', '#57b85a', '#1fa3a0', '#3d7de0', '#7b4fd0', '#ee6fb1', '#ffffff', '#9aa3ad', '#6b4a32', '#2b2b36'];

// Cada parte: nombre de la pestaña, formas para elegir y, si lleva color, su clave.
export const PARTES = [
  { id: 'pelo', nombre: 'Pelo', color: 'colorPelo', formas: ['ninguno', 'corto', 'flequillo', 'largo', 'coletas', 'rizado', 'cresta', 'moño', 'puntas', 'trenzas'] },
  { id: 'gorro', nombre: 'Gorro', color: 'colorGorro', formas: ['ninguno', 'pompon', 'gorra', 'gato', 'mago', 'vikingo', 'corona', 'pirata', 'audifonos', 'antiparras', 'casco', 'olla', 'cono'] },
  { id: 'ojos', nombre: 'Ojos', formas: ['normales', 'enojados', 'dormidos', 'pestañas', 'locos', 'lentes', 'oscuros', 'parche', 'sospecha', 'cicatriz'] },
  { id: 'boca', nombre: 'Boca', formas: ['sonrisa', 'seria', 'dientes', 'lengua', 'gritona', 'malvada', 'colmillos', 'bigote', 'pañuelo', 'antigas'] },
  { id: 'ropa', nombre: 'Ropa', color: 'colorRopa', formas: ['chaqueta', 'sudadera', 'rayas', 'overol', 'vestido', 'armadura', 'estrella', 'remendada', 'chaleco', 'llanta'] },
  { id: 'extra', nombre: 'Extra', color: 'colorExtra', formas: ['ninguno', 'bufanda', 'capa', 'mochila', 'alas', 'cola', 'antena', 'señal'] }
];
export const INICIAL = {
  v: 1, piel: 0, pelo: 'coletas', colorPelo: 1, gorro: 'antiparras', colorGorro: 10, ojos: 'normales', boca: 'malvada',
  ropa: 'remendada', colorRopa: 4, extra: 'señal', colorExtra: 2, pantalon: 11
};
// Conjuntos listos para usar, con personajes propios. Se aplican completos y luego se cambia cualquier pieza.
const conj = (nombre, o) => ({ nombre, aspecto: { v: 1, piel: 0, colorPelo: 10, colorGorro: 9, colorExtra: 9, ...o } });
export const PANDILLA = [
  conj('Chispa', { piel: 1, pelo: 'rizado', colorPelo: 6, gorro: 'antiparras', colorGorro: 11, ojos: 'normales', boca: 'dientes', ropa: 'llanta', colorRopa: 2, extra: 'antena', colorExtra: 0, pantalon: 6 }),
  conj('Tornillo', { piel: 3, pelo: 'ninguno', gorro: 'cono', colorGorro: 1, ojos: 'sospecha', boca: 'seria', ropa: 'overol', colorRopa: 9, extra: 'ninguno', pantalon: 9 }),
  conj('Sopapa', { piel: 0, pelo: 'trenzas', colorPelo: 7, gorro: 'olla', colorGorro: 9, ojos: 'pestañas', boca: 'colmillos', ropa: 'armadura', colorRopa: 6, extra: 'señal', colorExtra: 0, pantalon: 11 }),
  conj('Radar', { piel: 4, pelo: 'cresta', colorPelo: 3, gorro: 'audifonos', colorGorro: 7, ojos: 'oscuros', boca: 'antigas', ropa: 'chaleco', colorRopa: 11, extra: 'ninguno', pantalon: 3 }),
  conj('Mapache', { piel: 2, pelo: 'largo', colorPelo: 9, gorro: 'gato', colorGorro: 11, ojos: 'locos', boca: 'lengua', ropa: 'rayas', colorRopa: 11, extra: 'cola', colorExtra: 9, pantalon: 7 }),
  conj('Óxido', { piel: 5, pelo: 'puntas', colorPelo: 8, gorro: 'pirata', colorGorro: 4, ojos: 'cicatriz', boca: 'pañuelo', ropa: 'remendada', colorRopa: 10, extra: 'capa', colorExtra: 4, pantalon: 11 })
];
/** Completa lo que falte y descarta valores que ya no existan. */
export function revisar(a) {
  const r = { ...INICIAL };
  if (!a || typeof a !== 'object') return r;
  for (const p of PARTES) {
    if (p.formas.includes(a[p.id])) r[p.id] = a[p.id];
    if (p.color && COLORES[a[p.color]]) r[p.color] = a[p.color];
  }
  if (PIEL[a.piel]) r.piel = a.piel;
  if (COLORES[a.pantalon]) r.pantalon = a.pantalon;
  return r;
}
export function alAzar() {
  const n = (l) => Math.floor(Math.random() * l.length), r = { v: 1, piel: n(PIEL), pantalon: n(COLORES) };
  for (const p of PARTES) { r[p.id] = p.formas[n(p.formas)]; if (p.color) r[p.color] = n(COLORES); }
  return r;
}

const N = TINTA;
const cabezaForma = ovalo(0, -66, 32, 28);

/** zombi: ropa rota y brazos al frente. paso: -1 a 1, levanta un pie. `a.adulto` alarga el cuerpo y achica la cabeza. */
export function dibujarPersonaje(c, a, { zombi = false, paso = 0, brazos = zombi } = {}) {
  const piel = a.pielHex || (zombi ? '#a9bf86' : PIEL[a.piel]);
  const pelo = COLORES[a.colorPelo], gorro = COLORES[a.colorGorro], ropa = COLORES[a.colorRopa], extra = COLORES[a.colorExtra];
  const pant = COLORES[a.pantalon], ancho = a.ancho || 1, pierna = a.adulto ? 7 : 0, talla = a.adulto ? 1.6 : 1;
  const enTronco = (f) => { c.save(); c.translate(0, -11 - pierna); c.scale(1, talla); c.translate(0, 11); f(); c.restore(); };
  const enCabeza = (f) => {
    c.save();
    if (a.adulto) { c.translate(0, -61 - pierna); c.scale(0.86, 0.86); c.translate(0, 38); }
    c.translate(0, -65); c.scale(1.1, 1.1); c.translate(0, 66); f(); c.restore();
  };
  c.save();
  enTronco(() => detras(c, a.extra, extra));
  enCabeza(() => {
    if (a.pelo === 'largo') papel(c, pelo, (k) => { k.moveTo(-30, -70); k.quadraticCurveTo(-39, -36, -31, -27); k.lineTo(-20, -31); k.lineTo(-10, -26); k.lineTo(12, -30); k.lineTo(30, -26); k.quadraticCurveTo(39, -36, 30, -70); k.closePath(); });
    if (a.pelo === 'coletas') for (const s of [-1, 1]) { papel(c, pelo, (k) => { k.moveTo(s * 27, -76); k.quadraticCurveTo(s * 50, -84, s * 49, -58); k.lineTo(s * 44, -44); k.lineTo(s * 40, -51); k.lineTo(s * 34, -46); k.lineTo(s * 26, -60); k.closePath(); }); }
    if (a.pelo === 'trenzas') for (const s of [-1, 1]) { for (const [x, y] of [[31, -56], [35, -46], [37, -36]]) papel(c, pelo, ovalo(s * x, y, 7, 7.5)); papel(c, '#e2473f', caja(s * 38 - 5, -31, 10, 5, 2)); papel(c, pelo, poli(s * 38 - 5, -26, s * 38 + 5, -26, s * 38 + 6, -17, s * 38, -20, s * 38 - 5, -17)); }
    if (a.pelo === 'rizado') for (const [x, y] of [[-29, -54], [-34, -68], [-28, -84], [-11, -96], [11, -96], [28, -84], [34, -68], [29, -54]]) papel(c, pelo, ovalo(x, y, 12));
  });

  // piernas: un solo recorte de pantalón y dos zapatones
  for (const s of [-1, 1]) {
    const alza = Math.max(0, s * paso) * 4.5;
    papel(c, zombi && s > 0 ? piel : '#2a2422', (k) => { const x = s * 11 * ancho; k.moveTo(x - 12, -0.6 - alza); k.bezierCurveTo(x - 13, -9 - alza, x + 13, -9 - alza, x + 12, -0.6 - alza); k.closePath(); });
    papel(c, pant, caja(s * 10.5 * ancho - 10 * ancho, -18 - pierna, 20 * ancho, 13.5 + pierna - alza, 2), { alza: 0 });
  }
  // tronco
  const base = a.ropa === 'vestido' ? 30 : 25 * ancho, sup = 16 * ancho;
  const cuerpo = (k) => { k.moveTo(-sup, -43); k.lineTo(sup, -43); k.quadraticCurveTo(base, -34, base + 0.5, -12); k.quadraticCurveTo(0, -8, -base - 0.5, -12); k.quadraticCurveTo(-base, -34, -sup, -43); };
  enTronco(() => {
    papel(c, a.ropa === 'overol' ? '#efe6d3' : ropa, cuerpo);
    c.save(); c.beginPath(); cuerpo(c); c.clip(); detalleRopa(c, a.ropa, ropa);
    if (zombi) {
      mancha(c, piel, poli(-30, -9, -26, -20, -20, -14, -15, -22, -9, -13, -4, -17, 0, -6, -30, -4));
      trazo(c, N, 0.9, (k) => { k.moveTo(-26, -20); k.lineTo(-20, -14); k.lineTo(-15, -22); k.lineTo(-9, -13); k.lineTo(-4, -17); k.lineTo(-1, -9); });
      mancha(c, 'rgba(52,44,22,.4)', (k) => { ovalo(10, -29, 5, 3.4, 0.4)(k); ovalo(16, -18, 3, 2)(k); });
    }
    c.restore();
    trazo(c, N, 1.15, cuerpo);
    delante(c, a.ropa, ropa);
    if (a.extra === 'mochila' || a.extra === 'antena') for (const s of [-1, 1]) papel(c, tono(extra, -0.12), poli(s * 9, -43, s * 14, -43, s * 17, -20, s * 12, -19));
  });
  // brazos caídos: manga y mitón
  if (!brazos) enTronco(() => { for (const s of [-1, 1]) {
    papel(c, a.ropa === 'overol' ? '#efe6d3' : a.ropa === 'chaleco' ? '#7d7468' : ropa, (k) => { k.moveTo(s * sup * 0.92, -42); k.quadraticCurveTo(s * (base + 5), -37, s * (base + 6), -19); k.lineTo(s * (base - 4), -17); k.quadraticCurveTo(s * (base - 7), -30, s * sup * 0.8, -36); k.closePath(); });
    const mano = a.guantes || tono(ropa, -0.45);
    papel(c, mano, ovalo(s * (base - 2.5), -20, 2.7, 3.8, s * 0.5), { alza: 0 }); papel(c, mano, ovalo(s * (base + 1.5), -15.5, 6.2, 6 / talla));
  } });

  // cabeza
  enCabeza(() => {
    papel(c, piel, cabezaForma);
    c.save(); c.beginPath(); cabezaForma(c); c.clip();
    if (zombi) { mancha(c, tono(piel, -0.16), (k) => { ovalo(21, -80, 9, 5.5, 0.5)(k); ovalo(-25, -53, 6, 4.5)(k); ovalo(23, -49, 5, 3)(k); }); }
    c.restore();
    marcas(c, a.marca, piel);
    const casco = (k) => { k.moveTo(-32.6, -65); k.bezierCurveTo(-33, -105, 33, -105, 32.6, -65); };
    if (['corto', 'coletas', 'trenzas'].includes(a.pelo)) papel(c, pelo, (k) => { casco(k); k.quadraticCurveTo(27, -80, 6, -83); k.lineTo(2, -80); k.lineTo(-3, -83.5); k.quadraticCurveTo(-25, -82, -32.6, -65); });
    if (a.pelo === 'flequillo' || a.pelo === 'largo') papel(c, pelo, (k) => { casco(k); k.lineTo(26, -78); k.lineTo(18, -75); k.lineTo(11, -80); k.lineTo(2, -76); k.lineTo(-7, -80); k.lineTo(-15, -75); k.lineTo(-24, -79); k.closePath(); });
    if (a.pelo === 'rizado') for (const [x, y] of [[-21, -86], [-7, -90], [7, -90], [21, -86]]) papel(c, pelo, ovalo(x, y, 8.5));
    if (a.pelo === 'cresta') papel(c, pelo, poli(-7, -86, -15, -101, -6, -98, -5, -113, 3, -102, 11, -110, 9, -97, 17, -97, 8, -86));
    if (a.pelo === 'moño') { papel(c, pelo, ovalo(0, -101, 11, 10)); papel(c, pelo, (k) => { casco(k); k.quadraticCurveTo(18, -86, 0, -86); k.quadraticCurveTo(-18, -86, -32.6, -65); }); }
    if (a.pelo === 'puntas') papel(c, pelo, poli(-32, -68, -41, -86, -27, -86, -27, -103, -13, -95, -3, -111, 6, -96, 20, -105, 23, -90, 40, -90, 32, -68, 21, -81, 6, -79, -10, -82, -23, -78));
    caraOjos(c, a.ojos, zombi, piel);
    caraBoca(c, a.boca, zombi, pelo, piel);
    if (a.extra === 'bufanda') { papel(c, extra, (k) => { k.moveTo(-23, -45); k.quadraticCurveTo(0, -36, 23, -45); k.lineTo(25, -36); k.quadraticCurveTo(0, -26, -25, -36); k.closePath(); }); papel(c, tono(extra, -0.15), poli(9, -34, 19, -36, 23, -18, 19, -20, 17, -16, 14, -20, 11, -17)); }
    poner(c, a.gorro, gorro);
  });
  // brazos al frente, encima de todo
  if (brazos) enTronco(() => { for (const [x, y, t] of [[-15, -36, 0], [13, -31, 1]]) {
    papel(c, piel, caja(x + 12, y - 3.6, 18, 7.5, 3));
    papel(c, piel, (k) => { ovalo(x + 32, y, 6.4, 5.6)(k); });
    trazo(c, N, 1, (k) => { k.moveTo(x + 33, y - 1.8); k.lineTo(x + 38, y - 1.6); k.moveTo(x + 33, y + 1.6); k.lineTo(x + 37.6, y + 1.8); });
    papel(c, t ? ropa : tono(ropa, -0.12), poli(x, y - 6.5, x + 19, y - 6, x + 16, y - 2, x + 21, y + 1, x + 16, y + 3, x + 18, y + 6.5, x, y + 7));
  } });
  c.restore();
}

function detras(c, tipo, extra) {
  const osc = tono(extra, -0.25);
  if (tipo === 'capa') papel(c, extra, poli(-14, -42, 14, -42, 27, -24, 35, -4, 24, -9, 17, -2, 7, -8, -4, -2, -12, -9, -22, -3, -35, -6, -27, -24));
  if (tipo === 'alas') for (const s of [-1, 1]) { papel(c, extra, (k) => { k.moveTo(s * 10, -34); k.quadraticCurveTo(s * 34, -60, s * 52, -46); k.lineTo(s * 44, -36); k.lineTo(s * 48, -26); k.lineTo(s * 37, -24); k.lineTo(s * 35, -13); k.quadraticCurveTo(s * 18, -14, s * 10, -22); k.closePath(); }); trazo(c, osc, 1.6, (k) => { k.moveTo(s * 20, -30); k.lineTo(s * 42, -36); k.moveTo(s * 20, -26); k.lineTo(s * 35, -25); }); }
  if (tipo === 'mochila') { papel(c, extra, caja(-31, -42, 62, 34, 10)); papel(c, '#c9b48b', caja(-24, -51, 48, 11, 5.5)); }
  if (tipo === 'antena') { trazo(c, N, 2.4, (k) => { k.moveTo(28, -34); k.lineTo(39, -86); }); trazo(c, N, 1.4, (k) => { for (const y of [-80, -70, -60]) { k.moveTo(28 - y / 20 + 1, y - 1); k.lineTo(49 - (y + 86) * 0.1, y + 3); } }); papel(c, '#e2473f', ovalo(39, -87, 3.4)); papel(c, extra, caja(-32, -43, 64, 34, 5)); }
  if (tipo === 'cola') papel(c, extra, (k) => { k.moveTo(8, -16); k.quadraticCurveTo(38, -4, 43, -30); k.quadraticCurveTo(45, -42, 37, -42); k.quadraticCurveTo(36, -20, 12, -26); k.closePath(); });
  if (tipo === 'señal') { c.save(); c.translate(24, -36); c.rotate(0.42); papel(c, '#8d8a86', caja(-2.4, -34, 4.8, 66, 1.5)); papel(c, extra, poli(-8, -52, 8, -52, 17, -43, 17, -29, 8, -20, -8, -20, -17, -29, -17, -43)); papel(c, '#fff7e4', caja(-10, -39.5, 20, 7, 1), { alza: 0 }); c.restore(); }
}

function detalleRopa(c, tipo, ropa) {
  const osc = tono(ropa, -0.32), cla = tono(ropa, 0.5);
  const boton = (x, y, col = osc) => papel(c, col, ovalo(x, y, 2), { alza: 0, borde: 0.8 });
  if (tipo === 'chaqueta' || tipo === 'remendada') { trazo(c, N, 1.1, (k) => { k.moveTo(0, -43); k.lineTo(0, -8); }); for (const y of [-33, -25, -17]) boton(4.5, y); mancha(c, osc, caja(-40, -14, 80, 10, 0)); }
  if (tipo === 'remendada') {
    papel(c, '#c9a24a', poli(-18, -34, -7, -35, -6, -25, -17, -24)); papel(c, '#a8483a', poli(10, -24, 20, -25, 21, -16, 11, -15));
    trazo(c, '#fff3d6', 1, (k) => { for (const [x, y] of [[-16, -35.5], [-12, -36], [-8, -36], [-15, -23], [-10, -23], [12, -25], [17, -26]]) { k.moveTo(x, y); k.lineTo(x + 0.4, y + 3); } });
  }
  if (tipo === 'sudadera') { papel(c, osc, poli(-14, -11, -10, -23, 10, -23, 14, -11)); trazo(c, cla, 1.6, (k) => { k.moveTo(-5, -40); k.lineTo(-6, -28); k.moveTo(5, -40); k.lineTo(6, -28); }); }
  if (tipo === 'rayas') { for (const y of [-36, -26, -16]) mancha(c, cla, caja(-40, y, 80, 5, 0)); }
  if (tipo === 'overol') { papel(c, ropa, poli(-40, -23, -13, -23, -12, -35, 12, -35, 13, -23, 40, -23, 40, 0, -40, 0)); for (const s of [-1, 1]) papel(c, ropa, poli(s * 8, -46, s * 13, -46, s * 12, -32, s * 7, -32)); boton(-9.5, -32, '#ffd23f'); boton(9.5, -32, '#ffd23f'); papel(c, osc, caja(-6, -29, 12, 9, 2), { alza: 0 }); }
  if (tipo === 'vestido') { for (const [x, y] of [[-9, -34], [8, -31], [-17, -20], [0, -22], [16, -17], [-8, -13], [9, -12]]) mancha(c, cla, ovalo(x, y, 2.6)); }
  if (tipo === 'armadura') { mancha(c, cla, caja(-2, -44, 4, 36, 0)); trazo(c, osc, 2, (k) => { k.moveTo(-30, -28); k.quadraticCurveTo(0, -20, 30, -28); }); for (const x of [-12, 12]) boton(x, -34); }
  if (tipo === 'estrella') papel(c, '#ffe27a', estrella(0, -26, 11));
  if (tipo === 'chaleco') { papel(c, '#7d7468', caja(-8, -46, 16, 40, 0), { alza: 0 }); for (const s of [-1, 1]) { papel(c, osc, caja(s * 15 - 6, -24, 12, 10, 2)); trazo(c, N, 1, (k) => { k.moveTo(s * 15 - 6, -20); k.lineTo(s * 15 + 6, -20); }); } }
  if (tipo === 'llanta') { trazo(c, cla, 2, (k) => { k.moveTo(-14, -43); k.lineTo(12, -10); }); }
  if (tipo === 'traje') { papel(c, '#efe6d3', poli(-9, -44, 9, -44, 0, -18), { alza: 0 }); papel(c, '#c23a33', poli(-3, -41, 3, -41, 4, -26, 0, -20, -4, -26), { alza: 0 }); for (const s of [-1, 1]) papel(c, tono(ropa, 0.14), poli(s * 9, -44, s * 14, -44, s * 13, -30, s * 1, -17)); }
  if (tipo === 'correo') { mancha(c, osc, caja(-40, -15, 80, 4, 0)); papel(c, '#efe6d3', caja(6, -36, 13, 8, 1), { alza: 0 }); trazo(c, '#c23a33', 1.2, (k) => { k.moveTo(7, -35); k.lineTo(12.5, -31); k.lineTo(18, -35); }); }
}
function delante(c, tipo, ropa) {
  if (tipo === 'llanta') for (const s of [-1, 1]) { papel(c, '#37332f', ovalo(s * 21, -35, 11, 8.5, s * 0.5)); papel(c, tono(ropa, -0.2), ovalo(s * 21, -35, 4.6, 3.2, s * 0.5), { alza: 0 }); }
}
function marcas(c, tipo, piel) {
  if (tipo === 'cerebro') { papel(c, '#f0a3a8', (k) => { k.moveTo(-23, -84); k.bezierCurveTo(-24, -104, -8, -105, -4, -99); k.bezierCurveTo(2, -107, 22, -102, 23, -84); k.closePath(); }); trazo(c, '#b8606b', 1.5, (k) => { k.moveTo(-1, -99); k.quadraticCurveTo(-4, -92, 0, -86); k.moveTo(-16, -93); k.quadraticCurveTo(-11, -97, -9, -90); k.moveTo(8, -96); k.quadraticCurveTo(14, -95, 11, -89); k.moveTo(-19, -87); k.lineTo(-13, -87); }); papel(c, piel, poli(-29, -78, -25, -87, -18, -83, -12, -88, -5, -83, 2, -88, 9, -83, 16, -88, 23, -83, 27, -86, 29, -77, 0, -80)); }
  if (tipo === 'venda') { papel(c, '#ece0c4', poli(-31, -76, -27, -84, 30, -76, 31, -67)); trazo(c, '#b7a884', 1, (k) => { k.moveTo(-28, -80); k.lineTo(30, -71); }); }
  if (tipo === 'costura') trazo(c, '#40331f', 1.5, (k) => { k.moveTo(14, -90); k.lineTo(26, -76); for (const t of [0.15, 0.5, 0.85]) { const x = 14 + 12 * t, y = -90 + 14 * t; k.moveTo(x - 3.5, y + 2.6); k.lineTo(x + 3.5, y - 2.6); } });
}

// Ojos: dos óvalos blancos grandes que se tocan en el centro, con pupila mínima.
const ojo = (s, a = 11, b = 12.6) => ovalo(s * 10.4, -67, a, b, -s * 0.32);
function caraOjos(c, tipo, zombi, piel) {
  const pupila = (x, y, r = 2.3) => mancha(c, N, ovalo(x, y, r));
  const cejas = (g = 3.2, col = N) => trazo(c, col, g, (k) => { k.moveTo(-22, -84); k.lineTo(-3, -76); k.moveTo(22, -84); k.lineTo(3, -76); });
  if (zombi && tipo !== 'lentes') {
    for (const s of [-1, 1]) mancha(c, tono(piel, -0.3), ovalo(s * 10.6, -65, 13, 14.4, -s * 0.32));
    papel(c, '#fbf3c8', ojo(-1)); papel(c, '#fbf3c8', ojo(1, 9.4, 10.4));
    pupila(-12, -64, 2.1); pupila(9, -70, 1.7);
    trazo(c, '#c0564a', 0.8, (k) => { k.moveTo(-19, -66); k.lineTo(-16, -65); k.moveTo(-8, -75); k.lineTo(-9, -72); k.moveTo(17, -64); k.lineTo(14, -65); });
    if (tipo === 'enojados') cejas(3.8, '#2e2a1c');
    return;
  }
  if (tipo === 'oscuros') { for (const s of [-1, 1]) papel(c, '#22202b', (k) => { k.moveTo(s, -75); k.lineTo(s * 25, -76); k.quadraticCurveTo(s * 24, -57, s * 12, -57); k.quadraticCurveTo(s * 2, -58, s, -75); }); trazo(c, '#fff', 1.8, (k) => { k.moveTo(-19, -72); k.lineTo(-15, -66); k.moveTo(7, -72); k.lineTo(11, -66); }); return; }
  for (const s of [-1, 1]) papel(c, '#ffffff', ojo(s));
  if (tipo === 'locos') { pupila(-14, -72, 1.6); pupila(8, -61, 3.6); }
  else if (tipo !== 'sospecha') { pupila(-5.4, -66); pupila(5.4, -66); }
  const parpado = (y, alto) => { for (const s of [-1, 1]) { c.save(); c.beginPath(); c.rect(s * 10.4 - 14, -84, 28, alto); c.clip(); papel(c, tono(piel, -0.1), ojo(s), { alza: 0 }); c.restore(); trazo(c, N, 1.4, (k) => { k.moveTo(s * 10.4 - 9.5, y); k.lineTo(s * 10.4 + 9.5, y); }); } };
  if (tipo === 'enojados') cejas();
  if (tipo === 'dormidos') parpado(-67, 17);
  if (tipo === 'sospecha') { parpado(-70, 14); pupila(-13, -66); pupila(7, -66); }
  if (tipo === 'cicatriz') { trazo(c, '#a5463c', 2, (k) => { k.moveTo(16, -88); k.lineTo(21, -46); for (const t of [0.08, 0.86]) { const x = 16 + 5 * t, y = -88 + 42 * t; k.moveTo(x - 3.5, y + 1); k.lineTo(x + 3.5, y - 1); } }); trazo(c, N, 2.6, (k) => { k.moveTo(-20, -83); k.lineTo(-6, -81); k.moveTo(5, -80); k.lineTo(20, -84); }); }
  if (tipo === 'pestañas') for (const s of [-1, 1]) trazo(c, N, 1.7, (k) => { for (const [x, y, p, q] of [[17, -77, 22, -82], [20.5, -71, 27, -74], [11, -79.5, 13, -86]]) { k.moveTo(s * x, y); k.lineTo(s * p, q); } });
  if (tipo === 'lentes') { for (const s of [-1, 1]) trazo(c, '#22202b', 2.4, (k) => ovalo(s * 12, -67, 12.6, 12.6)(k)); trazo(c, '#22202b', 2.4, (k) => { k.moveTo(-25, -68); k.lineTo(-32, -70); k.moveTo(25, -68); k.lineTo(32, -70); }); }
  if (tipo === 'parche') { trazo(c, '#22202b', 2.2, (k) => { k.moveTo(-27, -82); k.lineTo(31, -58); }); papel(c, '#22202b', ovalo(10.6, -67, 11.6, 12)); }
}

function caraBoca(c, tipo, zombi, pelo, piel) {
  const abierta = (f) => papel(c, '#4a1420', f, { alza: 0 });
  if (tipo === 'baba') { // cachetes llenos de ácido
    for (const s of [-1, 1]) papel(c, tono(piel, 0.12), ovalo(s * 17, -49, 9, 8)); abierta(ovalo(0, -48, 11, 7));
    papel(c, '#b6ea3c', (k) => { k.moveTo(-10, -48); k.lineTo(10, -48); k.lineTo(9, -38); k.quadraticCurveTo(7, -33, 5, -39); k.lineTo(2, -41); k.lineTo(0, -31); k.quadraticCurveTo(-3, -27, -4, -33); k.lineTo(-6, -40); k.closePath(); }); return;
  }
  if (zombi) {
    abierta((k) => { k.moveTo(-12, -51); k.quadraticCurveTo(0, -55, 12, -51); k.quadraticCurveTo(12, -40.5, 0, -40.5); k.quadraticCurveTo(-12, -40.5, -12, -51); });
    for (const p of [[-9, -51.8, -5, -52.6, -5.4, -47.5, -8.4, -47], [1, -53, 5, -52.6, 4.6, -48, 1.4, -48], [-3, -41, 1, -41, 0.6, -45, -2.6, -45]]) mancha(c, '#f3e7b4', poli(...p));
    trazo(c, '#a7d94a', 2, (k) => { k.moveTo(9, -45); k.lineTo(9.5, -37); });
    return;
  }
  if (tipo === 'sonrisa') trazo(c, N, 1.9, (k) => k.arc(0, -57, 10.5, 0.45, Math.PI - 0.45));
  if (tipo === 'seria') trazo(c, N, 1.9, (k) => { k.moveTo(-7, -47.5); k.lineTo(7, -47.5); });
  if (tipo === 'malvada') trazo(c, N, 1.9, (k) => { k.moveTo(-9, -48); k.quadraticCurveTo(3, -43, 12, -51.5); k.moveTo(10, -53); k.lineTo(14, -50.5); });
  if (tipo === 'dientes') { papel(c, '#fff', (k) => { k.moveTo(-13, -52); k.quadraticCurveTo(0, -50, 13, -52); k.quadraticCurveTo(10, -41, 0, -41); k.quadraticCurveTo(-10, -41, -13, -52); }, { alza: 0 }); trazo(c, N, 0.9, (k) => { for (const x of [-7, -2.4, 2.4, 7]) { k.moveTo(x, -51); k.lineTo(x * 0.9, -42.5); } k.moveTo(-11.5, -47); k.lineTo(11.5, -47); }); }
  if (tipo === 'lengua') { abierta((k) => { k.moveTo(-11, -51.5); k.lineTo(11, -51.5); k.arc(0, -51.5, 11, 0, Math.PI); k.closePath(); }); papel(c, '#ff7d94', ovalo(3, -42, 4.8, 6.4), { alza: 0.6 }); }
  if (tipo === 'gritona') { abierta(ovalo(0, -46.5, 9, 7)); papel(c, '#ff7d94', ovalo(0, -42.4, 5.4, 2.4), { alza: 0 }); mancha(c, '#fff', poli(-6, -51.6, 6, -51.6, 5, -49, -5, -49)); }
  if (tipo === 'colmillos') { trazo(c, N, 1.9, (k) => { k.moveTo(-11, -51); k.quadraticCurveTo(0, -45, 11, -51); }); for (const x of [-6, 6]) papel(c, '#fff', poli(x - 2.8, -49, x + 2.8, -49, x, -41.5), { alza: 0.5 }); }
  if (tipo === 'bigote') { papel(c, pelo, (k) => { k.moveTo(0, -54); k.quadraticCurveTo(12, -58, 19, -47); k.quadraticCurveTo(8, -46, 0, -50); k.quadraticCurveTo(-8, -46, -19, -47); k.quadraticCurveTo(-12, -58, 0, -54); }); trazo(c, N, 1.7, (k) => { k.moveTo(-4, -43.5); k.lineTo(4, -43.5); }); }
  if (tipo === 'pañuelo') { papel(c, '#c2382f', (k) => { k.moveTo(-31.5, -58); k.quadraticCurveTo(0, -50, 31.5, -58); k.quadraticCurveTo(28, -43, 14, -38); k.lineTo(0, -26); k.lineTo(-14, -38); k.quadraticCurveTo(-28, -43, -31.5, -58); }); for (const [x, y] of [[-18, -48], [-7, -44], [6, -47], [18, -48], [0, -36]]) mancha(c, '#ffe9cf', ovalo(x, y, 1.8)); }
  if (tipo === 'antigas') { trazo(c, '#2f2b28', 4, (k) => { k.moveTo(-31, -62); k.lineTo(-14, -50); k.moveTo(31, -62); k.lineTo(14, -50); }); papel(c, '#6d6a5a', (k) => { k.moveTo(-14, -55); k.quadraticCurveTo(0, -60, 14, -55); k.quadraticCurveTo(17, -38, 0, -36); k.quadraticCurveTo(-17, -38, -14, -55); }); for (const s of [-1, 1]) { papel(c, '#3c3933', ovalo(s * 14, -44, 7, 7)); papel(c, '#a8a28c', ovalo(s * 14, -44, 3.8, 3.8), { alza: 0 }); } trazo(c, N, 1.3, (k) => { for (const y of [-51, -48, -45]) { k.moveTo(-4, y); k.lineTo(4, y); } }); }
}

function poner(c, tipo, color) {
  const osc = tono(color, -0.25), cla = tono(color, 0.4);
  const tapa = (alto = -106) => (k) => { k.moveTo(-33, -73); k.bezierCurveTo(-32, alto, 32, alto, 33, -73); k.quadraticCurveTo(0, -84, -33, -73); };
  const ribete = (col, h = 9) => papel(c, col, (k) => { k.moveTo(-34.5, -71); k.quadraticCurveTo(0, -83, 34.5, -71); k.lineTo(34, -71 - h); k.quadraticCurveTo(0, -84 - h, -34, -71 - h); k.closePath(); });
  if (tipo === 'pompon') { papel(c, color, tapa(-113)); ribete(osc); papel(c, cla, estrella(0, -106, 10, 10, 0.74)); }
  if (tipo === 'gorra') { papel(c, color, tapa(-112)); trazo(c, osc, 1.2, (k) => { k.moveTo(0, -102); k.quadraticCurveTo(-12, -92, -14, -80); }); papel(c, osc, (k) => { k.moveTo(0, -80); k.quadraticCurveTo(34, -86, 50, -71); k.quadraticCurveTo(28, -72, 2, -74); k.closePath(); }); papel(c, cla, ovalo(0, -102, 3.5, 2)); }
  if (tipo === 'gato') { for (const s of [-1, 1]) { papel(c, color, poli(s * 7, -93, s * 32, -78, s * 29, -109)); papel(c, '#ffb3c7', poli(s * 15, -92, s * 28, -83, s * 26, -100), { alza: 0 }); } trazo(c, osc, 3, (k) => k.arc(0, -66, 30, -2.5, -0.64)); }
  if (tipo === 'mago') { papel(c, color, (k) => { k.moveTo(-27, -82); k.quadraticCurveTo(-10, -112, 6, -124); k.lineTo(20, -120); k.quadraticCurveTo(14, -106, 28, -82); k.closePath(); }); papel(c, osc, ovalo(0, -81, 42, 7)); for (const [x, y, r] of [[-6, -96, 5], [9, -101, 3.5], [6, -114, 3]]) mancha(c, '#ffe27a', estrella(x, y, r)); }
  if (tipo === 'vikingo') { for (const s of [-1, 1]) papel(c, '#f3e6c4', (k) => { k.moveTo(s * 26, -87); k.quadraticCurveTo(s * 47, -87, s * 44, -113); k.quadraticCurveTo(s * 35, -98, s * 24, -98); k.closePath(); }); papel(c, color, tapa(-115)); ribete(osc, 7); papel(c, osc, caja(-4, -105, 8, 24, 3)); for (const x of [-26, -13, 13, 26]) mancha(c, cla, ovalo(x, -80 + Math.abs(x) * 0.18, 1.8)); }
  if (tipo === 'corona') { papel(c, color, poli(-24, -82, -28, -108, -14, -97, 0, -114, 14, -97, 28, -108, 24, -82)); for (const x of [-13, 0, 13]) papel(c, '#e2473f', ovalo(x, -89, 2.8), { alza: 0 }); }
  if (tipo === 'pirata') { papel(c, color, (k) => { k.moveTo(-44, -78); k.quadraticCurveTo(-27, -87, -21, -102); k.quadraticCurveTo(0, -120, 21, -102); k.quadraticCurveTo(27, -87, 44, -78); k.quadraticCurveTo(0, -92, -44, -78); }); papel(c, '#fff', (k) => { ovalo(0, -101, 6.4, 5.6)(k); }); papel(c, '#fff', caja(-3, -97, 6, 4, 1), { alza: 0, borde: 0 }); mancha(c, N, (k) => { ovalo(-2.5, -101, 1.6)(k); ovalo(2.5, -101, 1.6)(k); }); }
  if (tipo === 'audifonos') { trazo(c, N, 6.5, (k) => k.arc(0, -68, 34, Math.PI * 1.02, -0.06)); trazo(c, osc, 4.4, (k) => k.arc(0, -68, 34, Math.PI * 1.02, -0.06)); for (const s of [-1, 1]) papel(c, color, caja(s * 34 - 6, -78, 12, 22, 6)); }
  if (tipo === 'antiparras') { papel(c, color, (k) => { k.moveTo(-32, -78); k.quadraticCurveTo(0, -96, 32, -78); k.lineTo(31, -85); k.quadraticCurveTo(0, -103, -31, -85); k.closePath(); }); for (const s of [-1, 1]) { papel(c, '#8f8a80', ovalo(s * 11.5, -90, 11, 9.4, s * 0.16)); papel(c, '#ff9d3c', ovalo(s * 11.5, -90, 7.8, 6.4, s * 0.16), { alza: 0 }); trazo(c, '#fff3d0', 1.8, (k) => { k.moveTo(s * 11.5 - 4, -90); k.lineTo(s * 11.5 - 1, -93.5); }); } }
  if (tipo === 'casco') { papel(c, color, (k) => { k.moveTo(-37, -72); k.bezierCurveTo(-37, -112, 37, -112, 37, -72); k.lineTo(31, -76); k.quadraticCurveTo(0, -84, -31, -76); k.closePath(); }); mancha(c, osc, (k) => { ovalo(-15, -89, 7, 4, 0.4)(k); ovalo(12, -94, 8, 4, -0.2)(k); ovalo(23, -82, 5, 3)(k); }); papel(c, '#e8dcc0', caja(-10, -90, 12, 7, 1), { alza: 0 }); trazo(c, '#5b4a35', 2, (k) => { k.moveTo(-31, -74); k.lineTo(-27, -50); k.moveTo(31, -74); k.lineTo(27, -50); }); }
  if (tipo === 'olla') { papel(c, osc, caja(27, -96, 26, 6, 3)); papel(c, color, (k) => { k.moveTo(-31, -77); k.lineTo(-28, -106); k.quadraticCurveTo(0, -112, 28, -106); k.lineTo(31, -77); k.quadraticCurveTo(0, -87, -31, -77); }); papel(c, cla, (k) => { k.moveTo(-35, -73); k.quadraticCurveTo(0, -85, 35, -73); k.lineTo(35, -78); k.quadraticCurveTo(0, -90, -35, -78); k.closePath(); }); trazo(c, osc, 1.8, (k) => { k.moveTo(-15, -101); k.lineTo(-17, -92); k.moveTo(8, -97); k.lineTo(13, -93); k.lineTo(10, -90); }); }
  if (tipo === 'cono') { papel(c, color, poli(-20, -84, -5, -121, 5, -121, 20, -84)); papel(c, '#fff7e4', poli(-15, -96, -10.5, -107, 10.5, -107, 15, -96), { alza: 0 }); papel(c, osc, poli(-31, -78, -27, -86, 27, -86, 31, -78, 0, -83)); }
  if (tipo === 'banda') { papel(c, osc, poli(-30, -78, -46, -86, -43, -78, -47, -70, -31, -72)); ribete(color, 7); }
}

/* ---------- Zombis ---------- */
const z = (o) => ({ ...INICIAL, extra: 'ninguno', gorro: 'ninguno', ojos: 'normales', boca: 'seria', pantalon: 9, ...o });
export const VECINOS = [
  z({ pelo: 'ninguno', marca: 'cerebro', ropa: 'rayas', colorRopa: 0, pantalon: 5 }),
  z({ pelo: 'largo', colorPelo: 2, ropa: 'vestido', colorRopa: 7, adulto: true, pantalon: 11, pielHex: '#b7c79a' }),
  z({ pelo: 'ninguno', gorro: 'gorra', colorGorro: 5, ropa: 'overol', colorRopa: 5, pantalon: 5, marca: 'costura' }),
  z({ pelo: 'rizado', colorPelo: 9, ropa: 'chaqueta', colorRopa: 6, pantalon: 10, pielHex: '#9db58a' }),
  z({ pelo: 'corto', colorPelo: 10, ropa: 'traje', colorRopa: 9, adulto: true, pantalon: 11, marca: 'costura', pielHex: '#a3b97c' }),
  z({ pelo: 'ninguno', gorro: 'pompon', colorGorro: 3, ropa: 'chaqueta', colorRopa: 10, marca: 'venda' })
];
export const TIPOS = {
  corredor: z({ pelo: 'puntas', colorPelo: 1, gorro: 'banda', colorGorro: 0, ropa: 'rayas', colorRopa: 2, ojos: 'enojados', pielHex: '#cbd070', pantalon: 0 }),
  gordo: z({ pelo: 'corto', colorPelo: 11, ropa: 'overol', colorRopa: 3, pantalon: 3, ancho: 1.55, pielHex: '#8dab6b' }),
  escupe: z({ pelo: 'ninguno', ropa: 'sudadera', colorRopa: 6, pielHex: '#b795cf', boca: 'baba', marca: 'costura' }),
  director: z({ pelo: 'moño', colorPelo: 9, ropa: 'traje', colorRopa: 11, ojos: 'enojados', ancho: 1.3, adulto: true, pantalon: 11, marca: 'costura' }),
  cartero: z({ pelo: 'ninguno', gorro: 'gorra', colorGorro: 5, ropa: 'correo', colorRopa: 5, extra: 'mochila', colorExtra: 10, ojos: 'enojados', ancho: 1.15, adulto: true, pantalon: 5 })
};
/** Gallina mutante de dos cabezas. */
export function dibujarGallina(c) {
  for (const s of [-1, 1]) trazo(c, '#c9761f', 3, (k) => { k.moveTo(s * 7, -12); k.lineTo(s * 8, -1); k.lineTo(s * 8 + 7, -1); });
  const cabeza = (x, y, g) => {
    c.save(); c.translate(x, y); c.rotate(g);
    papel(c, '#d5372f', poli(-8, -8, -9, -20, -2, -14, 2, -22, 6, -14, 12, -17, 9, -6));
    papel(c, '#efe9d2', (k) => { k.moveTo(-11, 24); k.quadraticCurveTo(-14, -12, 2, -12); k.quadraticCurveTo(16, -11, 10, 24); k.closePath(); });
    papel(c, '#e79a2b', poli(9, -3, 23, 1, 9, 6)); papel(c, '#d5372f', ovalo(11, 8, 3, 4.5));
    papel(c, '#fbf3c8', ovalo(-1, -2, 5.4, 6)); papel(c, '#fbf3c8', ovalo(7, -3, 5, 5.6)); mancha(c, N, (k) => { ovalo(0.5, -1, 1.5)(k); ovalo(8, -4, 1.4)(k); });
    c.restore();
  };
  cabeza(0, -52, -0.35);
  papel(c, '#d8cfae', poli(-30, -30, -48, -48, -36, -47, -38, -56, -27, -48, -16, -30));
  papel(c, '#efe9d2', (k) => { k.moveTo(-36, -36); k.quadraticCurveTo(-10, -42, 16, -40); k.quadraticCurveTo(33, -34, 24, -18); k.quadraticCurveTo(0, 0, -22, -11); k.quadraticCurveTo(-34, -20, -36, -36); });
  papel(c, '#d8cfae', poli(-20, -30, 6, -31, 4, -22, -2, -24, -5, -16, -10, -20, -15, -14)); mancha(c, '#9fc24a', (k) => { ovalo(14, -20, 4, 3)(k); ovalo(-27, -29, 3, 2.4)(k); });
  cabeza(20, -44, 0.12);
}
/** Jefe final: un montón de basura con vida. */
export function dibujarBasuron(c) {
  const bolsa = (x, y, r, col = '#3f4149') => { papel(c, col, (k) => { k.moveTo(x - r, y); k.quadraticCurveTo(x - r * 1.05, y - r * 0.95, x - r * 0.2, y - r); k.lineTo(x - r * 0.3, y - r * 1.3); k.lineTo(x + r * 0.3, y - r * 1.25); k.lineTo(x + r * 0.2, y - r); k.quadraticCurveTo(x + r * 1.1, y - r * 0.8, x + r, y); k.quadraticCurveTo(x, y + r * 0.3, x - r, y); }); trazo(c, 'rgba(255,255,255,.35)', 1.6, (k) => { k.moveTo(x - r * 0.6, y - r * 0.35); k.quadraticCurveTo(x - r * 0.55, y - r * 0.7, x - r * 0.25, y - r * 0.8); }); };
  mancha(c, '#9fd23a', (k) => { ovalo(0, -1, 46, 7)(k); });
  for (const s of [-1, 1]) { // brazos de tubo con guante
    trazo(c, N, 11, (k) => { k.moveTo(s * 26, -50); k.quadraticCurveTo(s * 50, -52, s * 47, -30); }); trazo(c, '#a8a29a', 8.6, (k) => { k.moveTo(s * 26, -50); k.quadraticCurveTo(s * 50, -52, s * 47, -30); });
    papel(c, '#ef8b2c', (k) => { ovalo(s * 47, -24, 9.5, 8.5)(k); }); papel(c, '#ef8b2c', ovalo(s * 39, -26, 3.4, 5.4, s * 0.5));
  }
  bolsa(-24, -4, 20); bolsa(24, -4, 21, '#4d4a57'); bolsa(0, -2, 22, '#35363e');
  papel(c, '#37332f', ovalo(0, -40, 34, 15)); papel(c, '#5a5650', ovalo(0, -42, 24, 9)); // llanta de cinturón
  papel(c, '#c9a24a', poli(-34, -24, -18, -30, -14, -16, -30, -11)); trazo(c, '#7d5f1f', 1.2, (k) => { k.moveTo(-27, -28); k.lineTo(-22, -13); });
  papel(c, '#f0e4c0', (k) => { ovalo(24, -24, 6, 5)(k); }); trazo(c, '#f0e4c0', 2, (k) => { k.moveTo(16, -22); k.lineTo(2, -19); for (const x of [13, 9, 5]) { k.moveTo(x, -26); k.lineTo(x, -15.5); } }); mancha(c, N, ovalo(26, -25, 1.3));
  // cabeza: tacho abollado
  papel(c, '#8b9699', (k) => { k.moveTo(-27, -94); k.lineTo(27, -94); k.lineTo(22, -46); k.quadraticCurveTo(0, -39, -22, -46); k.closePath(); });
  trazo(c, 'rgba(30,20,20,.35)', 1.6, (k) => { for (const x of [-17, -9, 9, 17]) { k.moveTo(x * 1.15, -91); k.lineTo(x, -47); } });
  papel(c, '#4a1420', (k) => { k.moveTo(-19, -62); k.lineTo(19, -62); k.quadraticCurveTo(16, -47, 0, -46); k.quadraticCurveTo(-16, -47, -19, -62); });
  for (const x of [-16, -8, 0, 8]) papel(c, '#efe6d3', poli(x, -62, x + 8, -62, x + 4, -54), { alza: 0 });
  for (const s of [-1, 1]) papel(c, '#fbf3c8', ovalo(s * 10.4, -78, 11, 12.4, -s * 0.32)); mancha(c, '#c42a22', (k) => { ovalo(-6, -76, 2.8)(k); ovalo(6, -76, 2.8)(k); });
  trazo(c, N, 4.4, (k) => { k.moveTo(-23, -94); k.lineTo(-3, -85); k.moveTo(23, -94); k.lineTo(3, -85); });
  papel(c, '#a3adb0', (k) => { k.moveTo(-32, -92); k.quadraticCurveTo(0, -112, 32, -96); k.lineTo(32, -91); k.quadraticCurveTo(0, -104, -32, -87); k.closePath(); });
  papel(c, '#ef8b2c', poli(-13, -100, -3, -130, 5, -130, 15, -102)); papel(c, '#fff7e4', poli(-9.5, -110, -6, -120, 8.5, -120, 12, -111), { alza: 0 });
  papel(c, '#ffd84a', poli(20, -100, 30, -110, 27, -98, 40, -96, 28, -92, 33, -80, 24, -92)); // cáscara de banana
  papel(c, '#a7dc3c', (k) => { k.moveTo(-31, -91); k.quadraticCurveTo(-20, -101, -8, -100); k.lineTo(-11, -88); k.quadraticCurveTo(-14, -82, -16, -90); k.lineTo(-20, -80); k.quadraticCurveTo(-24, -73, -25, -82); k.closePath(); });
}
/** Gato callejero con láser. */
export function dibujarGato(c) {
  trazo(c, N, 7.6, (k) => { k.moveTo(-16, -14); k.quadraticCurveTo(-34, -16, -30, -38); }); trazo(c, '#f0913a', 5.4, (k) => { k.moveTo(-16, -14); k.quadraticCurveTo(-34, -16, -30, -38); });
  papel(c, '#f0913a', ovalo(-2, -11, 18, 11)); trazo(c, '#b85f1c', 2, (k) => { for (const x of [-12, -6, 0]) { k.moveTo(x, -20); k.lineTo(x - 1, -14); } });
  papel(c, '#f0913a', poli(-9, -36, -7, -54, 3, -44)); papel(c, '#f0913a', poli(9, -44, 21, -54, 18, -48, 22, -46, 21, -35));
  papel(c, '#f0913a', ovalo(6, -31, 21, 16.5));
  for (const s of [-1, 1]) papel(c, '#fff6d8', ovalo(6 + s * 7, -33, 7.4, 8.4, -s * 0.3));
  mancha(c, '#e2261f', (k) => { ovalo(9.5, -32, 2.4)(k); ovalo(3, -32, 2.4)(k); });
  trazo(c, N, 2.4, (k) => { k.moveTo(-9, -44); k.lineTo(4, -39); k.moveTo(21, -44); k.lineTo(8, -39); });
  papel(c, '#e8798a', poli(4, -24.5, 8, -24.5, 6, -22.5), { alza: 0, borde: 0.8 }); trazo(c, N, 1.2, (k) => { k.moveTo(1, -20); k.lineTo(6, -21.5); k.lineTo(11, -20); k.moveTo(-8, -26); k.lineTo(-20, -28); k.moveTo(-8, -23); k.lineTo(-19, -22); k.moveTo(20, -26); k.lineTo(32, -28); k.moveTo(20, -23); k.lineTo(31, -22); });
}
