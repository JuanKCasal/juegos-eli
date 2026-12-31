// El mundo en ruinas: suelo por baldosas, adornos y la portada. Todo se dibuja una vez y luego se copia.
import { TAU, TINTA, papel, mancha, ovalo, poli, caja, trazo, acabado } from './papel.js';

export const azarDe = (x, y, k) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n;

/* ---------- Adornos: pies en (0, 0) ---------- */
const sombra = (c, a, b = a * 0.3, x = a * 0.28) => mancha(c, 'rgba(40,18,22,.3)', ovalo(x, 0, a, b));
const matas = (c, x, y = 0) => trazo(c, '#8d8a3c', 1.8, (k) => { for (const d of [-5, -2, 2, 5]) { k.moveTo(x + d * 0.5, y); k.lineTo(x + d * 1.4, y - 8 - Math.abs(3 - Math.abs(d))); } });
export const ADORNOS = {
  auto(c) {
    sombra(c, 52, 11, 8);
    papel(c, '#a5492f', (k) => { k.moveTo(-50, -10); k.lineTo(-49, -25); k.lineTo(-31, -30); k.lineTo(-19, -47); k.lineTo(17, -48); k.lineTo(31, -31); k.lineTo(48, -27); k.lineTo(50, -9); k.closePath(); });
    papel(c, '#2c2a33', poli(-25, -30, -16, -43, -2, -43, -2, -30), { alza: 0 }); papel(c, '#2c2a33', poli(3, -30, 3, -44, 15, -44, 25, -31), { alza: 0 });
    trazo(c, '#cfd8d4', 1.1, (k) => { k.moveTo(6, -40); k.lineTo(13, -36); k.lineTo(11, -32); k.moveTo(13, -36); k.lineTo(18, -39); });
    mancha(c, '#6d2c20', (k) => { ovalo(-36, -18, 8, 5, 0.3)(k); ovalo(12, -20, 11, 4)(k); ovalo(38, -20, 5, 4)(k); });
    papel(c, '#8f3d28', poli(-52, -8, -52, -14, 52, -13, 52, -7), { alza: 0 });
    papel(c, '#37332f', ovalo(-30, -7, 9)); papel(c, '#8b867c', ovalo(-30, -7, 4), { alza: 0 }); papel(c, '#8b867c', ovalo(30, -7, 4.5)); // le falta una llanta
    papel(c, '#e8dcb0', ovalo(46, -20, 3, 4), { alza: 0 }); matas(c, -46, 1); matas(c, 14, 1);
  },
  barril(c) {
    mancha(c, '#7fa336', (k) => { ovalo(9, -1, 22, 6)(k); ovalo(26, 3, 8, 3)(k); }); mancha(c, '#a8cf45', ovalo(8, -2, 14, 3));
    papel(c, '#d9a92c', (k) => { k.moveTo(-14, -36); k.lineTo(14, -36); k.lineTo(14, -4); k.quadraticCurveTo(0, 3, -14, -4); k.closePath(); }); papel(c, '#a67d1b', ovalo(0, -36, 14, 4.5), { alza: 0 });
    trazo(c, '#8f6a14', 2, (k) => { for (const y of [-26, -11]) { k.moveTo(-14, y); k.quadraticCurveTo(0, y + 6, 14, y); } });
    papel(c, TINTA, ovalo(0, -16, 7.5), { alza: 0, borde: 0 }); for (let i = 0; i < 3; i++) mancha(c, '#ffd84a', (k) => { const a = i / 3 * TAU - 0.5; k.moveTo(0, -16); k.arc(0, -16, 6.4, a, a + 1.05); k.closePath(); }); mancha(c, TINTA, ovalo(0, -16, 2)); mancha(c, '#ffd84a', ovalo(0, -16, 1.2));
    papel(c, '#a8cf45', poli(8, -36, 15, -35, 14, -20, 11, -17, 10, -26, 8, -24), { alza: 0 });
  },
  fuego(c) { sombra(c, 16); papel(c, '#6b6259', (k) => { k.moveTo(-13, -32); k.lineTo(13, -32); k.lineTo(12, -3); k.quadraticCurveTo(0, 3, -12, -3); k.closePath(); }); papel(c, '#2a1c18', ovalo(0, -32, 13, 4.2), { alza: 0 }); mancha(c, '#ff9a35', (k) => { ovalo(-5, -15, 2)(k); ovalo(5, -11, 2)(k); ovalo(3, -20, 1.7)(k); }); trazo(c, '#40372f', 1.8, (k) => { k.moveTo(-12.5, -23); k.quadraticCurveTo(0, -18, 12.5, -23); }); },
  arbol(c) {
    sombra(c, 24, 6);
    papel(c, '#4a372d', (k) => { k.moveTo(-9, 0); k.lineTo(-5, -34); k.lineTo(-25, -58); k.lineTo(-22, -61); k.lineTo(-13, -52); k.lineTo(-15, -70); k.lineTo(-11, -70); k.lineTo(-7, -49); k.lineTo(0, -44); k.lineTo(6, -84); k.lineTo(10, -84); k.lineTo(8, -56); k.lineTo(24, -75); k.lineTo(27, -72); k.lineTo(9, -42); k.lineTo(7, -28); k.lineTo(10, 0); k.lineTo(4, -4); k.lineTo(-2, 0); k.closePath(); });
    papel(c, '#231a17', ovalo(1, -24, 3.6, 5), { alza: 0 }); matas(c, -12, 1);
  },
  ruina(c) {
    sombra(c, 52, 9, 8);
    papel(c, '#b08a68', poli(-48, 0, -48, -62, -38, -57, -31, -74, -20, -70, -13, -82, -3, -62, 9, -57, 15, -39, 28, -34, 33, -17, 46, -12, 48, 0));
    trazo(c, 'rgba(90,50,35,.65)', 1.1, (k) => { for (let y = -9, f = 0; y > -72; y -= 9, f++) { const x1 = y > -14 ? 44 : y > -32 ? 28 : y > -40 ? 12 : y > -60 ? 0 : -14; k.moveTo(-47, y); k.lineTo(x1, y); for (let x = -40 + (f % 2) * 8; x < x1; x += 16) { k.moveTo(x, y); k.lineTo(x, y + 8); } } });
    papel(c, '#2b2430', caja(-36, -48, 21, 24, 0)); trazo(c, '#7d5b41', 3, (k) => { k.moveTo(-38, -45); k.lineTo(-14, -28); k.moveTo(-38, -29); k.lineTo(-14, -43); });
    trazo(c, '#5b514b', 2, (k) => { k.moveTo(-13, -80); k.lineTo(-10, -92); k.lineTo(-5, -95); k.moveTo(11, -56); k.lineTo(17, -68); k.moveTo(29, -34); k.lineTo(38, -42); });
    papel(c, '#8f6d52', poli(18, 2, 24, -8, 36, -6, 40, 3)); papel(c, '#c29c78', poli(-52, 3, -46, -7, -34, -5, -32, 4)); matas(c, 8, 1);
  },
  poste(c) {
    sombra(c, 11, 4); c.save(); c.rotate(0.13); papel(c, '#5d4636', caja(-3.4, -92, 6.8, 93, 1)); papel(c, '#6f5542', poli(-23, -84, 23, -79, 23, -74, -23, -79)); for (const x of [-19, -9, 10, 19]) papel(c, '#c7d3cf', caja(x - 2, -89 + (x + 23) * 0.1, 4, 6, 1), { alza: 0 }); c.restore();
    trazo(c, TINTA, 1.5, (k) => { k.moveTo(-9, -88); k.bezierCurveTo(-24, -70, -8, -40, -20, -16); k.moveTo(30, -80); k.bezierCurveTo(38, -60, 24, -50, 30, -36); }); papel(c, '#ffe27a', poli(28, -36, 34, -32, 31, -31, 35, -25, 27, -30, 30, -31), { alza: 0, borde: 0.7 });
  },
  letrero(c) { sombra(c, 13, 4); papel(c, '#6d5642', caja(-2.5, -36, 5, 37, 1)); c.save(); c.translate(0, -44); c.rotate(-0.09); papel(c, '#d8c48f', poli(-27, -13, 25, -14, 27, 12, -26, 13)); papel(c, '#f3ead0', ovalo(-13, -2, 7, 6)); papel(c, '#f3ead0', caja(-16, 2, 6, 5, 1), { alza: 0 }); mancha(c, TINTA, (k) => { ovalo(-15.5, -2, 1.7)(k); ovalo(-10.5, -2, 1.7)(k); }); c.fillStyle = '#a02a20'; c.font = '900 13px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText('¡NO!', 9, 4); c.restore(); },
  llantas(c) { sombra(c, 23, 6); for (const [x, y] of [[-11, -7], [12, -6], [1, -17], [2, -26]]) { papel(c, '#3a3532', ovalo(x, y, 14, 7.5)); papel(c, '#211c1b', ovalo(x, y - 1.6, 6.6, 3), { alza: 0 }); } },
  escombros(c) { sombra(c, 24, 6); papel(c, '#8d7f72', poli(-24, 1, -19, -11, -7, -14, -2, 1)); papel(c, '#a49584', poli(-9, 2, -4, -18, 9, -21, 17, -6, 14, 3)); papel(c, '#766a60', poli(10, 3, 14, -8, 24, -7, 28, 3)); trazo(c, '#8a4a30', 2, (k) => { k.moveTo(2, -18); k.lineTo(-3, -30); k.moveTo(8, -19); k.quadraticCurveTo(11, -30, 18, -28); }); },
  tumba(c) { sombra(c, 15, 4); papel(c, '#7a5a3f', caja(-3.4, -36, 6.8, 36, 1)); papel(c, '#8c6a4b', poli(-14, -28, 13, -31, 14, -24, -13, -21)); papel(c, '#9aa3ad', (k) => { k.moveTo(-9, -34); k.quadraticCurveTo(0, -50, 9, -34); k.closePath(); }); papel(c, '#8a6f4d', poli(-17, 3, -10, -5, 8, -6, 17, 3)); },
  tele(c) { sombra(c, 20, 5); trazo(c, TINTA, 1.8, (k) => { k.moveTo(-3, -31); k.lineTo(-14, -46); k.moveTo(3, -31); k.lineTo(9, -49); }); papel(c, '#7b4f33', caja(-20, -32, 40, 32, 4)); papel(c, '#2b2f38', caja(-15, -27, 23, 21, 5)); trazo(c, '#aebcc0', 1.1, (k) => { k.moveTo(-6, -17); k.lineTo(-12, -23); k.moveTo(-6, -17); k.lineTo(1, -24); k.moveTo(-6, -17); k.lineTo(-10, -9); k.moveTo(-6, -17); k.lineTo(4, -12); }); papel(c, '#d8c48f', ovalo(14, -21, 2.8), { alza: 0 }); papel(c, '#d8c48f', ovalo(14, -12, 2.8), { alza: 0 }); }
};
const CAMPO = ['arbol', 'arbol', 'ruina', 'ruina', 'barril', 'poste', 'letrero', 'llantas', 'escombros', 'tumba', 'tele', 'fuego', 'matas'];
const PISTA = ['auto', 'auto', 'escombros', 'llantas', 'fuego'];
ADORNOS.matas = (c) => { matas(c, -8); matas(c, 5, 2); matas(c, 0, -3); };

/* ---------- Suelo ---------- */
const CALLE = 760, MEDIA = 46, CASILLA = 118;
export const BALDOSA = 190, COLUMNAS = 4, HILERAS = 8; // el dibujo del suelo se repite cada 760 × 1520
const enCalle = (v, extra = 22) => Math.abs(mod(v, CALLE) - CALLE / 2) < MEDIA + extra;

/** Adorno de una casilla o null. */
export function adornoEn(i, j) {
  if (azarDe(i, j, 4) > 0.5 || (!i && !j)) return null;
  const x = (i + 0.15 + azarDe(i, j, 5) * 0.7) * CASILLA, y = (j + 0.15 + azarDe(i, j, 6) * 0.7) * CASILLA, pista = enCalle(x) || enCalle(y);
  if (pista && azarDe(i, j, 8) > 0.42) return null;
  const l = pista ? PISTA : CAMPO;
  return { x, y, o: l[Math.floor(azarDe(i, j, 7) * l.length)] };
}
export { CASILLA };

const irregular = (x, y, r, b, s, n = 9) => (k) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, q = 0.72 + azarDe(s, i, 21) * 0.5; k[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * q, y + Math.sin(a) * b * q); } k.closePath(); };
function grieta(k, x, y, s, largo) { let a = azarDe(s, 1, 31) * TAU; k.moveTo(x, y); for (let i = 0; i < 5; i++) { a += (azarDe(s, i, 32) - 0.5) * 1.5; x += Math.cos(a) * largo; y += Math.sin(a) * largo; k.lineTo(x, y); if (i === 2) { k.lineTo(x + Math.cos(a + 1.1) * largo, y + Math.sin(a + 1.1) * largo); k.moveTo(x, y); } } }

export function pintarBaldosa(c, i, j) {
  const x0 = i * BALDOSA, y0 = j * BALDOSA, x1 = x0 + BALDOSA + 2, y1 = y0 + BALDOSA + 2;
  c.translate(-x0, -y0);
  /** Recorre una rejilla que calza con la repetición: f(x, y, semilla, azar). */
  const rejilla = (paso, margen, sal, f) => {
    const nx = CALLE / paso, ny = BALDOSA * HILERAS / paso;
    for (let b = Math.floor((y0 - margen) / paso); b <= (y1 + margen) / paso; b++) for (let a = Math.floor((x0 - margen) / paso); a <= (x1 + margen) / paso; a++) {
      const u = mod(a, nx), v = mod(b, ny), z = (k) => azarDe(u + sal * 97, v, k); f((a + z(1)) * paso, (b + z(2)) * paso, u * 131 + v * 7 + sal * 1009, z);
    }
  };
  c.fillStyle = '#a18560'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  rejilla(95, 90, 1, (x, y, s, z) => mancha(c, z(3) < 0.5 ? 'rgba(128,96,66,.55)' : 'rgba(190,160,112,.5)', irregular(x, y, 34 + z(4) * 40, 18 + z(4) * 20, s, 11)));
  rejilla(47.5, 30, 2, (x, y, s, z) => {
    const q = z(3);
    if (q < 0.2) trazo(c, 'rgba(74,48,34,.6)', 1.3, (k) => grieta(k, x, y, s, 9));
    else if (q < 0.36) { trazo(c, '#8d8a3c', 1.5, (k) => { for (const d of [-3, 0, 3]) { k.moveTo(x + d * 0.5, y); k.lineTo(x + d * 1.6, y - 7); } }); }
    else if (q < 0.62) for (let n = 0; n < 3; n++) papel(c, n ? '#8a7258' : '#b59b78', irregular(x + n * 7 - 5, y + (n % 2) * 4, 3.2 - n * 0.6, 2.2, s + n, 6), { alza: 0.4, borde: 0.7 });
    else if (q < 0.65) { trazo(c, TINTA, 4, (k) => { k.moveTo(x - 5, y); k.lineTo(x + 5, y + 3); }); trazo(c, '#efe4c6', 2.6, (k) => { k.moveTo(x - 5, y); k.lineTo(x + 5, y + 3); }); papel(c, '#efe4c6', (k) => { ovalo(x - 6, y - 1.6, 2)(k); ovalo(x + 6, y + 4.4, 2)(k); }, { alza: 0, borde: 0.6 }); }
    else if (q < 0.69) papel(c, '#d9cfb6', poli(x, y, x + 9, y + 2, x + 7, y + 9, x - 2, y + 7), { alza: 0.5, borde: 0.7 });
  });
  // calles: acera rota, asfalto parchado y líneas gastadas
  const ejes = (a, b) => { const l = []; for (let k = Math.floor((a - 80) / CALLE) - 1; k <= (b + 80) / CALLE; k++) l.push((k + 0.5) * CALLE); return l.filter((v) => v > a - 80 && v < b + 80); };
  const vs = ejes(x0, x1), hs = ejes(y0, y1), todas = (m, color) => { c.fillStyle = color; for (const v of vs) c.fillRect(v - m, y0, m * 2, y1 - y0); for (const v of hs) c.fillRect(x0, v - m, x1 - x0, m * 2); };
  if (!vs.length && !hs.length) return acabado(c, { fuerza: 0.4, luz: false });
  todas(MEDIA + 13, 'rgba(50,28,22,.35)'); todas(MEDIA + 11, TINTA); todas(MEDIA + 10, '#a59a8a');
  c.fillStyle = 'rgba(60,45,40,.55)';
  for (const v of vs) for (let y = Math.floor(y0 / 23.75) * 23.75; y < y1; y += 23.75) c.fillRect(v - MEDIA - 10, y, MEDIA * 2 + 20, 1.2);
  for (const v of hs) for (let x = Math.floor(x0 / 23.75) * 23.75; x < x1; x += 23.75) c.fillRect(x, v - MEDIA - 10, 1.2, MEDIA * 2 + 20);
  todas(MEDIA + 1.2, TINTA); todas(MEDIA, '#5d5658');
  const enPista = (x, y, m) => Math.abs(mod(x, CALLE) - CALLE / 2) < MEDIA - m || Math.abs(mod(y, CALLE) - CALLE / 2) < MEDIA - m;
  rejilla(38, 40, 3, (x, y, s, z) => {
    const q = z(3), r = 9 + z(4) * 13; if (!enPista(x, y, r + 1)) return;
    if (q < 0.4) mancha(c, q < 0.2 ? 'rgba(48,42,46,.6)' : 'rgba(122,113,110,.4)', irregular(x, y, r, r * 0.7, s));
    else if (q < 0.6) trazo(c, '#383136', 1.4, (k) => grieta(k, x, y, s, r / 3.6));
    else if (q < 0.65) { papel(c, '#8b7355', irregular(x, y, r * 0.75, r * 0.5, s), { alza: 0 }); }
  });
  c.fillStyle = 'rgba(232,190,92,.8)';
  const linea = (n, k) => azarDe(mod(n, 32), k, 41) > 0.22;
  for (const v of vs) for (let n = Math.floor(y0 / 47.5) - 1; n * 47.5 < y1; n++) if (!enCalle(n * 47.5 + 11, 22) && linea(n, 1)) mancha(c, 'rgba(232,190,92,.8)', poli(v - 2, n * 47.5, v + 2.2, n * 47.5 + 1, v + 1.8, n * 47.5 + 22, v - 2.2, n * 47.5 + 20));
  for (const v of hs) for (let n = Math.floor(x0 / 47.5) - 1; n * 47.5 < x1; n++) if (!enCalle(n * 47.5 + 11, 22) && linea(n, 2)) mancha(c, 'rgba(232,190,92,.8)', poli(n * 47.5, v - 2, n * 47.5 + 22, v - 2.2, n * 47.5 + 20, v + 2, n * 47.5 + 1, v + 1.8));
  for (const v of vs) for (const h of hs) for (const s of [-1, 1]) for (let k = -3; k <= 3; k++) if (azarDe(k + 5, s, 42) > 0.2) { // paso de cebra borroso
    mancha(c, 'rgba(226,214,190,.6)', caja(v + k * 13 - 4, h + s * (MEDIA + 24) - 9, 8, 18, 0));
  }
  acabado(c, { fuerza: 0.45, luz: false });
}

/* ---------- Fuego: tres llamas que se turnan ---------- */
export const llama = (n) => (c) => {
  const d = [0, 3, -3][n], alto = [34, 29, 38][n];
  papel(c, '#f0602a', (k) => { k.moveTo(-11, 0); k.quadraticCurveTo(-16, -14, -6 + d, -alto * 0.6); k.lineTo(-2, -alto * 0.5); k.lineTo(2 + d, -alto); k.quadraticCurveTo(16, -16, 11, 0); k.closePath(); }, { alza: 0 });
  papel(c, '#ffc23d', (k) => { k.moveTo(-6, 0); k.quadraticCurveTo(-8, -9, d * 0.6, -alto * 0.55); k.quadraticCurveTo(9, -9, 6, 0); k.closePath(); }, { alza: 0, borde: 0 });
};

/* ---------- Portada ---------- */
export function pintarPortada(c, w, h) {
  const suelo = h * 0.5, k = w / 390;
  const g = c.createLinearGradient(0, 0, 0, suelo);
  g.addColorStop(0, '#2d1a38'); g.addColorStop(0.45, '#8a3345'); g.addColorStop(0.8, '#e8743a'); g.addColorStop(1, '#ffc466');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  papel(c, '#ffd97a', ovalo(w * 0.5, suelo - 96 * k, 92 * k), { borde: 0 });
  papel(c, 'rgba(94,37,60,.55)', (p) => { const y = 64 * k; p.moveTo(-20, y); p.quadraticCurveTo(w * 0.2, y - 26 * k, w * 0.42, y + 4); p.lineTo(w * 0.3, y + 16 * k); p.lineTo(-20, y + 22 * k); p.closePath(); }, { borde: 0 });
  papel(c, 'rgba(94,37,60,.5)', (p) => { const y = 128 * k; p.moveTo(w + 20, y); p.quadraticCurveTo(w * 0.86, y - 22 * k, w * 0.68, y + 5); p.lineTo(w * 0.8, y + 14 * k); p.lineTo(w + 20, y + 16 * k); p.closePath(); }, { borde: 0 });
  // dos filas de edificios rotos
  const ciudad = (color, alto, ancho, sal, ventana) => {
    for (let i = 0, x = -10; x < w; i++) {
      const a = ancho * (0.7 + azarDe(i, sal, 1) * 0.6), t = alto * (0.55 + azarDe(i, sal, 2) * 0.6) * (1 - 0.42 * Math.max(0, 1 - Math.abs(x + a / 2 - w / 2) / (w * 0.32))), y = suelo - t, s = azarDe(i, sal, 3);
      papel(c, color, poli(x, suelo + 6, x, y + s * 14, x + a * 0.25, y, x + a * 0.4, y + 15 * s, x + a * 0.62, y + 6, x + a * 0.75, y + 24 * s, x + a, y + 12, x + a, suelo + 6), { borde: 0.8 });
      for (let v = 0; v < 12; v++) { const q = azarDe(i * 13 + v, sal, 4); if (q < 0.55) mancha(c, q < 0.07 ? '#ffd25e' : ventana, caja(x + a * (0.16 + (v % 3) * 0.26), y + 32 + Math.floor(v / 3) * 19 * k, a * 0.14, 10 * k, 0)); }
      x += a * 0.94;
    }
  };
  ciudad('#a4483f', 190 * k, 54 * k, 7, '#7d3239'); ciudad('#53263a', 128 * k, 66 * k, 3, '#34182b');
  papel(c, '#8a6646', (p) => { p.moveTo(-9, suelo); for (let i = 0; i <= 8; i++) p.lineTo(w * i / 8, suelo - 4 - azarDe(i, 5, 9) * 9 * k); p.lineTo(w + 9, h + 9); p.lineTo(-9, h + 9); p.closePath(); });
  papel(c, '#5a5053', poli(w * 0.4, suelo - 2, w * 0.6, suelo - 2, w * 1.12, h + 9, -w * 0.12, h + 9));
  for (let i = 0; i < 5; i++) { const t = i / 5, y = suelo + (h - suelo) * t * t + 8, q = 3 + t * 9; papel(c, '#d9a94e', poli(w / 2 - q * 0.6, y, w / 2 + q * 0.6, y, w / 2 + q, y + 10 + t * 44, w / 2 - q, y + 10 + t * 44), { alza: 0, borde: 0 }); }
  const poner = (n, x, y, e) => { c.save(); c.translate(x, y); c.scale(e, e); (typeof n === 'string' ? ADORNOS[n] : n)(c); c.restore(); };
  poner('ruina', w * 0.13, suelo + 14 * k, 0.95 * k); poner('poste', w * 0.88, suelo + 10 * k, 1.15 * k); poner('auto', w * 0.13, suelo + 68 * k, 0.95 * k);
  poner(llama(0), w * 0.87, suelo + 26 * k, 1.05 * k); poner('fuego', w * 0.87, suelo + 60 * k, 1.05 * k); poner('llantas', w * 0.95, suelo + 84 * k, 0.9 * k);
  acabado(c, { fuerza: 0.42, luz: false });
  const o = c.createLinearGradient(0, suelo, 0, h); o.addColorStop(0, 'rgba(38,18,28,0)'); o.addColorStop(0.3, 'rgba(38,18,28,.55)'); o.addColorStop(1, 'rgba(38,18,28,.9)');
  c.fillStyle = o; c.fillRect(0, suelo, w, h - suelo);
}
