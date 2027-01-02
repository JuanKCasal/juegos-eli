// Suelo pintado de «Bastión». El paisaje ya no son fichas sueltas: es una sola pintura (prado, camino, orilla,
// hierba, piedras, flores) que se hace por código al abrir cada nivel y se tiende sobre un relieve suave.
// La cuadrícula hexagonal sigue ahí, como una trama fina sobre las casillas donde se puede construir.
import { Mesh, BufferGeometry, BufferAttribute, MeshLambertMaterial, ShaderMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace, Color } from '../../js/lib/three.min.js';
import { LADO, ANCHO, FILA, COLS, FILAS, centro, casillaEn, vecinas } from './hex.js';

const { sin, cos, min, max, floor, hypot, PI, sqrt, abs, round } = Math, TAU = PI * 2;
// Trozo del mundo que cubre la pintura (proporción 1:2). Fuera de él, el suelo sigue con el color del borde.
const X0 = -133, ANCHO_T = 786, Z0 = -366, LARGO_T = 1572, M = 0.5; // M: puntos por unidad de las máscaras
const MW = round(ANCHO_T * M), MH = round(LARGO_T * M);
export const ALTO_COLINA = 15, NIVEL_AGUA = -3.2;

/** Colores y adornos de cada mundo. Tres tonos por material: oscuro, medio y claro. */
export const PINTURA = {
  valle: {
    hierba: ['#3c742c', '#5c9638', '#82b44a'], seca: '#a0aa52', fuera: '#346628', sombra: '#284f26',
    tierra: ['#a67f50', '#cfa670', '#e6c995'], borde: '#6f5232', rodada: '#8c6a42', piedra: ['#8d877c', '#b4aea2', '#d6d1c6'],
    arena: '#d8c48e', lecho: ['#58b0b8', '#2c6c98'], agua: { poco: '#62c2cc', hondo: '#2a6fae', espuma: '#f2fbff', hielo: false },
    brizna: ['#2c6424', '#4f8f30', '#a8d462'], flores: ['#fff6d8', '#ffd84a', '#ff9ab8', '#c9a2ff'], trama: 'rgba(28,52,18,', roca: ['#7d766c', '#a29b8f', '#c2bcb0'], labio: '#5f9a3a', matas: 1, guijarros: 1
  },
  cienaga: {
    hierba: ['#3c5638', '#5c7850', '#869c64'], seca: '#8c8650', fuera: '#31453a', sombra: '#22322c',
    tierra: ['#5c4c40', '#806954', '#a68e72'], borde: '#33291f', rodada: '#463a30', piedra: ['#666468', '#8a888c', '#aaa8ac'],
    arena: '#6a6a50', lecho: ['#4f7f6a', '#2f5a58'], agua: { poco: '#6f9f80', hondo: '#2f5f5a', espuma: '#b8d49a', hielo: false }, charcos: 1, tablas: 1, hojarasca: ['#a8703a', '#8a5230', '#c49a4a', '#6a4430'],
    brizna: ['#35482f', '#5f7a48', '#a4b878'], flores: ['#c9a2ff', '#f0e8c0'], trama: 'rgba(16,26,20,', roca: ['#5a565c', '#7d7a80', '#9c999e'], labio: '#5f7352', matas: 0.8, guijarros: 0.7
  },
  cumbres: {
    hierba: ['#c8d8ec', '#e6eef8', '#fcfdff'], seca: '#dce6f2', fuera: '#a9bfdc', sombra: '#7f9ac2', dunas: 1, losas: 1,
    tierra: ['#7f7672', '#a59b96', '#c6bdb8'], borde: '#5f5a60', rodada: '#6f6866', piedra: ['#6f7890', '#8f98ad', '#b9c2d4'],
    arena: '#c9d6e6', lecho: ['#8fd0ee', '#4c98d0'], agua: { poco: '#bfe6f8', hondo: '#8cc2e6', espuma: '#ffffff', hielo: true },
    brizna: ['#8d9fc0', '#b9cae2', '#ffffff'], flores: [], trama: 'rgba(60,80,120,', roca: ['#6f7890', '#8c96ac', '#b4bed0'], labio: '#eef4fa', matas: 0.25, guijarros: 0.8
  }
};

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const paso = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Ruido suave que se repite sin costura: una tabla de 256 × 256 con varias escalas sumadas. */
function tablaRuido(az, n = 256) {
  const t = new Float32Array(n * n);
  for (const [celdas, peso] of [[4, 0.42], [8, 0.26], [16, 0.16], [32, 0.1], [64, 0.06]]) {
    const g = new Float32Array(celdas * celdas), p = n / celdas; for (let i = 0; i < g.length; i++) g[i] = az.n();
    for (let y = 0; y < n; y++) { const fy = y / p, iy = floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty), a = (iy % celdas) * celdas, b = ((iy + 1) % celdas) * celdas;
      for (let x = 0; x < n; x++) { const fx = x / p, ix = floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx), i0 = ix % celdas, i1 = (ix + 1) % celdas; t[y * n + x] += ((g[a + i0] * (1 - sx) + g[a + i1] * sx) * (1 - sy) + (g[b + i0] * (1 - sx) + g[b + i1] * sx) * sy) * peso; } }
  }
  for (let i = 0; i < t.length; i++) t[i] = min(1, max(0, (t[i] - 0.5) * 2 + 0.5));
  return t;
}
function difuminar(a, w, h, r, veces = 2) {
  const b = new Float32Array(a.length), k = 1 / (2 * r + 1);
  for (let v = 0; v < veces; v++) {
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + min(w - 1, max(0, x))]; for (let x = 0; x < w; x++) { b[o + x] = s * k; s += a[o + min(w - 1, x + r + 1)] - a[o + max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[min(h - 1, max(0, y)) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s * k; s += b[min(h - 1, y + r + 1) * w + x] - b[max(0, y - r) * w + x]; } }
  }
  return a;
}

/**
 * Crea el suelo de un nivel. `s` es la batalla (tablero y caminos), `az` el azar del nivel,
 * `fino` cuántos puntos de pintura por unidad de mundo (2 en teléfonos buenos, 1,25 en los modestos).
 */
export function crearSuelo(s, id, az, { fino = 2, anis = 4 } = {}) {
  const T = PINTURA[id], tablero = s.tablero, R = tablaRuido(az);
  const nz = (x, z) => { x = ((x % 256) + 256) % 256; z = ((z % 256) + 256) % 256; const ix = floor(x), iz = floor(z), tx = x - ix, tz = z - iz, i1 = (ix + 1) & 255, a = iz * 256, b = ((iz + 1) & 255) * 256; return (R[a + ix] * (1 - tx) + R[a + i1] * tx) * (1 - tz) + (R[b + ix] * (1 - tx) + R[b + i1] * tx) * tz; };

  /* ---------- Máscaras: dónde hay camino, agua, tablero, bosque y colina ---------- */
  const mk = () => new Float32Array(MW * MH), A = mk(), B = mk(), D = mk(), F = mk(), E = mk(), L = mk();
  const bocas = s.caminos.map((c) => c.pts[0]), inicios = s.caminos.flatMap((c) => c.pts.slice(0, 8)), TIPOS = { libre: 1, camino: 2, castillo: 2, agua: 3, bosque: 4, colina: 5 }, rejilla = new Uint8Array(COLS * FILAS);
  for (const q of tablero.casillas.values()) rejilla[q.f * COLS + q.c] = TIPOS[q.tipo];
  // fila a fila y en una función aparte: así el navegador la optimiza pronto (son cientos de miles de puntos)
  function filaMascara(j) {
    const z = Z0 + (j + 0.5) / M;
    for (let i = 0; i < MW; i++) {
      const x = X0 + (i + 0.5) / M, [cc, ff] = casillaEn(x, z), t = cc >= 0 && ff >= 0 && cc < COLS && ff < FILAS ? rejilla[ff * COLS + cc] : 0, k = j * MW + i;
      if (t) { D[k] = L[k] = 1; if (t === 2) A[k] = 1; else if (t === 3) B[k] = 1; else if (t === 4) F[k] = 1; else if (t === 5) E[k] = 1; }
      else { F[k] = 1; for (const p of inicios) if (abs(p.x - x) < 33 && hypot(p.x - x, p.z - z) < 33) { A[k] = 1; break; } }
    }
  }
  for (let j = 0; j < MH; j++) filaMascara(j);
  difuminar(A, MW, MH, 3); difuminar(B, MW, MH, 4); difuminar(D, MW, MH, 5); difuminar(F, MW, MH, 6); difuminar(E, MW, MH, 3); difuminar(L, MW, MH, 30, 2);
  const lee = (m, x, z) => { const fx = min(MW - 1.001, max(0, (x - X0) * M - 0.5)), fz = min(MH - 1.001, max(0, (z - Z0) * M - 0.5)), ix = floor(fx), iz = floor(fz), tx = fx - ix, tz = fz - iz, o = iz * MW + ix; return (m[o] * (1 - tx) + m[o + 1] * tx) * (1 - tz) + (m[o + MW] * (1 - tx) + m[o + MW + 1] * tx) * tz; };
  const hondoAgua = T.agua.hielo ? -4.2 : -9;
  /** Altura del suelo: el camino va hundido, la laguna más, y fuera del tablero el terreno se levanta. */
  function altura(x, z) {
    let h = -5 * paso(0.22, 0.5, lee(A, x, z)); h += (hondoAgua - h) * paso(0.3, 0.62, lee(B, x, z));
    const lejos = 1 - lee(L, x, z) + max(0, X0 - x, x - X0 - ANCHO_T, Z0 - z, z - Z0 - LARGO_T) / 260; let boca = 1; for (const p of bocas) boca = min(boca, paso(50, 150, hypot(p.x - x, p.z - z)));
    return h + boca * (1 - paso(0.2, 0.7, lee(D, x, z))) * (3 + lejos ** 1.4 * (14 + 46 * nz(x / 3 + 40, z / 3)));
  }

  /* ---------- Pintura ---------- */
  // La base (tonos, camino, orilla) se calcula punto por punto a 1 punto por unidad y se amplía; el detalle fino va encima, dibujado.
  const PW = round(ANCHO_T * fino), PH = round(LARGO_T * fino), lienzo = document.createElement('canvas'); lienzo.width = PW; lienzo.height = PH;
  const c = lienzo.getContext('2d'), BW = ANCHO_T, BH = LARGO_T, base = document.createElement('canvas'); base.width = BW; base.height = BH; const cb = base.getContext('2d'), img = cb.createImageData(BW, BH), px = img.data;
  const [h0, h1, h2] = T.hierba.map(hex), [t0, t1, t2] = T.tierra.map(hex), seca = hex(T.seca), fuera = hex(T.fuera), borde = hex(T.borde), arena = hex(T.arena), [l0, l1] = T.lecho.map(hex), som = hex(T.sombra);
  // índices y pesos ya calculados por columna y por fila: así el bucle de dentro solo lee tablas
  const capas = [[1 / 2.2, 0, 0], [1 / 0.61, 9, 0], [5.3, 70, 0], [17, 5, 90], [1 / 1.2, 31, 7]].map(([e, ox, oz]) => { const eje = (n, o0, o) => { const i0 = new Int32Array(n), i1 = new Int32Array(n), w = new Float32Array(n); for (let i = 0; i < n; i++) { const v = (((o0 + i + 0.5) * e + o) % 256 + 256) % 256, k = floor(v); i0[i] = k; i1[i] = (k + 1) & 255; w[i] = v - k; } return [i0, i1, w]; }; return [...eje(BW, X0, ox), ...eje(BH, Z0, oz)]; });
  const ru = (n, i, j) => { const L = capas[n], a = L[3][j] * 256, b = L[4][j] * 256, x0 = L[0][i], x1 = L[1][i], tx = L[2][i], tz = L[5][j]; return (R[a + x0] * (1 - tx) + R[a + x1] * tx) * (1 - tz) + (R[b + x0] * (1 - tx) + R[b + x1] * tx) * tz; };
  const mx = new Int32Array(BW), mwx = new Float32Array(BW); for (let i = 0; i < BW; i++) { const v = min(MW - 4.001, max(3, (i + 0.5) * M - 0.5)); mx[i] = floor(v); mwx[i] = v - mx[i]; }
  function filaBase(j) {
    const bz = min(1, min(j, BH - 1 - j) / 30), vz = min(MH - 4.001, max(3, (j + 0.5) * M - 0.5)), mz = floor(vz), tz = vz - mz, fila = mz * MW;
    for (let i = 0; i < BW; i++) {
      const o0 = fila + mx[i], o1 = o0 + MW, tx = mwx[i], w00 = (1 - tx) * (1 - tz), w10 = tx * (1 - tz), w01 = (1 - tx) * tz, w11 = tx * tz;
      const mA = A[o0] * w00 + A[o0 + 1] * w10 + A[o1] * w01 + A[o1 + 1] * w11, mB = B[o0] * w00 + B[o0 + 1] * w10 + B[o1] * w01 + B[o1 + 1] * w11, mD = D[o0] * w00 + D[o0 + 1] * w10 + D[o1] * w01 + D[o1 + 1] * w11, mF = F[o0] * w00 + F[o0 + 1] * w10 + F[o1] * w01 + F[o1 + 1] * w11, mE = E[o0] * w00 + E[o0 + 1] * w10 + E[o1] * w01 + E[o1 + 1] * w11;
      const a = ru(0, i, j), b = ru(1, i, j), g = ru(2, i, j), f = ru(3, i, j);
      // hierba: manchas grandes de tono, claros secos y grano fino
      let t = a * 0.62 + b * 0.38, k = t < 0.5 ? t * 2 : (t - 0.5) * 2, p = t < 0.5 ? h0 : h1, q = t < 0.5 ? h1 : h2, r = p[0] + (q[0] - p[0]) * k, gg = p[1] + (q[1] - p[1]) * k, bb = p[2] + (q[2] - p[2]) * k;
      let u = paso(0.6, 0.85, ru(4, i, j)) * 0.5 + paso(0.12, 0.42, mA) * 0.2; r += (seca[0] - r) * u; gg += (seca[1] - gg) * u; bb += (seca[2] - bb) * u;
      u = 0.9 + g * 0.13 + f * 0.09; r *= u; gg *= u; bb *= u;
      // colinas: arriba más luz; bosque y afueras: más sombra
      u = paso(0.5, 0.85, mE) * 0.1; r += (255 - r) * u; gg += (255 - gg) * u; bb += (200 - bb) * u;
      u = mF * 0.34 * (0.7 + b * 0.5); r += (som[0] - r) * u; gg += (som[1] - gg) * u; bb += (som[2] - bb) * u;
      u = (1 - paso(0.25, 0.62, mD + (b - 0.5) * 0.3)) * 0.8; k = 0.8 + g * 0.35; r += (fuera[0] * k - r) * u; gg += (fuera[1] * k - gg) * u; bb += (fuera[2] * k - bb) * u;
      // camino: tierra pisada, más clara al medio y oscura en la orilla, con el borde mordido por la hierba
      const cA = mA + (g - 0.5) * 0.3 + (b - 0.5) * 0.14, pc = paso(0.4, 0.58, cA);
      if (pc > 0) {
        t = b * 0.45 + g * 0.35 + paso(0.75, 1, mA) * 0.3; k = t < 0.5 ? t * 2 : min(1, (t - 0.5) * 2); p = t < 0.5 ? t0 : t1; q = t < 0.5 ? t1 : t2;
        let tr = p[0] + (q[0] - p[0]) * k, tg = p[1] + (q[1] - p[1]) * k, tb = p[2] + (q[2] - p[2]) * k; u = 0.92 + f * 0.16; tr *= u; tg *= u; tb *= u;
        u = (1 - paso(0.5, 0.78, cA)) * 0.62; tr += (borde[0] - tr) * u; tg += (borde[1] - tg) * u; tb += (borde[2] - tb) * u;
        // la orilla que mira a la luz hace sombra sobre el camino; la de enfrente recibe un filo claro
        const d = 2 * MW - 2; u = 1 - 0.4 * paso(0.04, 0.4, mA - A[o0 + d]); tr *= u; tg *= u; tb *= u; u = paso(0.04, 0.4, mA - A[o0 - d]) * 0.16; tr += (255 - tr) * u; tg += (250 - tg) * u; tb += (220 - tb) * u;
        r += (tr - r) * pc; gg += (tg - gg) * pc; bb += (tb - bb) * pc;
      }
      // laguna: orilla de arena y lecho que se oscurece hacia el centro
      const cB = mB + (g - 0.5) * 0.14;
      if (cB > 0.2) {
        u = paso(0.22, 0.4, cB) * 0.85; k = 0.85 + f * 0.3; r += (arena[0] * k - r) * u; gg += (arena[1] * k - gg) * u; bb += (arena[2] * k - bb) * u;
        u = paso(0.4, 0.52, cB); k = paso(0.5, 0.95, mB); r += (l0[0] + (l1[0] - l0[0]) * k - r) * u; gg += (l0[1] + (l1[1] - l0[1]) * k - gg) * u; bb += (l0[2] + (l1[2] - l0[2]) * k - bb) * u;
      }
      // hacia el borde de la pintura todo se funde en un color liso, que es el que continúa más allá
      u = 1 - min(bz, min(1, min(i, BW - 1 - i) / 30)); if (u > 0) { r += (fuera[0] * 0.86 - r) * u; gg += (fuera[1] * 0.86 - gg) * u; bb += (fuera[2] * 0.86 - bb) * u; }
      const o = (j * BW + i) * 4; px[o] = r; px[o + 1] = gg; px[o + 2] = bb; px[o + 3] = 255;
    }
  }
  for (let j = 0; j < BH; j++) filaBase(j);
  cb.putImageData(img, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(base, 0, 0, PW, PH); base.width = base.height = 1;
  c.setTransform(fino, 0, 0, fino, -X0 * fino, -Z0 * fino); c.lineCap = c.lineJoin = 'round';
  const tono = (l, k) => { const a = k < 0.5 ? hex(l[0]) : hex(l[1]), b = k < 0.5 ? hex(l[1]) : hex(l[2]), t = k < 0.5 ? k * 2 : (k - 0.5) * 2; return `rgb(${a.map((v, i) => round(v + (b[i] - v) * t)).join(',')})`; };
  const casillas = [...tablero.casillas.values()], caminoEn = (x, z) => lee(A, x, z), aguaEn = (x, z) => lee(B, x, z);
  const sombraSuave = (x, z, r, a) => { const g = c.createRadialGradient(x, z, r * 0.15, x, z, r); g.addColorStop(0, `rgba(12,20,10,${a})`); g.addColorStop(1, 'rgba(12,20,10,0)'); c.fillStyle = g; c.fillRect(x - r, z - r, r * 2, r * 2); };
  /** Piedra vista desde arriba: sombra hacia arriba a la derecha, cuerpo y un toque de luz abajo a la izquierda. */
  function piedra(x, z, r, l, k, giro = az.n() * 3) {
    const e = 0.62 + az.n() * 0.3, n = 6, pts = []; for (let i = 0; i < n; i++) { const a = giro + i / n * TAU, q = r * (0.8 + az.n() * 0.35); pts.push([x + cos(a) * q, z + sin(a) * q * e]); }
    const traza = (dx, dz, m = 1) => { c.beginPath(); pts.forEach(([a, b], i) => { const X = x + (a - x) * m + dx, Z = z + (b - z) * m + dz; i ? c.lineTo(X, Z) : c.moveTo(X, Z); }); c.closePath(); };
    c.fillStyle = 'rgba(20,16,12,.34)'; traza(r * 0.22, -r * 0.2, 1.08); c.fill(); c.fillStyle = tono(l, k * 0.55); traza(0, 0); c.fill(); c.fillStyle = tono(l, 0.5 + k * 0.5); traza(-r * 0.12, r * 0.1, 0.66); c.fill();
  }
  // los trazos pequeños se juntan por color y grosor y se pintan de una vez: miles de llamadas sueltas tardarían segundos en un teléfono
  const lotes = new Map(), lote = (color, ancho) => { const k = color + '|' + ancho; let p = lotes.get(k); if (!p) lotes.set(k, p = { color, ancho, p: new Path2D() }); return p.p; }, cuanto = (k, n = 5) => round(k * n) / n;
  const soltarLotes = (alfa = 1) => { c.globalAlpha = alfa; for (const l of lotes.values()) { c.strokeStyle = l.color; c.lineWidth = l.ancho; c.stroke(l.p); } c.globalAlpha = 1; lotes.clear(); };
  let pies = new Path2D();
  /** Mata de hierba: briznas en abanico, oscuras abajo y claras en la punta. */
  function mata(x, z, alto, k) {
    pies.moveTo(x + alto * 0.65, z); pies.ellipse(x + alto * 0.15, z, alto * 0.5, alto * 0.2, 0, 0, TAU);
    const n = 3 + floor(az.n() * 3), g = alto < 3.4 ? 0.6 : alto < 5 ? 0.9 : 1.3, osc = lote(tono(T.brizna, cuanto(k * 0.45, 8)), g), cla = lote(tono(T.brizna, cuanto(0.55 + k * 0.45, 8)) + ' ', g * 0.55);
    for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 1.5 + (az.n() - 0.5) * 0.3, l = alto * (0.65 + az.n() * 0.5), x1 = x + sin(a) * l * 0.75, z1 = z - cos(a) * l; osc.moveTo(x + (i - n / 2) * 0.5, z); osc.quadraticCurveTo(x + sin(a) * l * 0.2, z - l * 0.6, x1, z1); cla.moveTo((x + x1) / 2, (z + z1) / 2 - l * 0.1); cla.lineTo(x1, z1); }
  }
  /** Pinta las matas acumuladas: primero su sombra, después lo oscuro y al final las puntas claras. */
  function pintarMatas() { c.fillStyle = 'rgba(14,30,10,.22)'; c.fill(pies); pies = new Path2D(); const l = [...lotes.values()]; lotes.clear(); for (const o of l.filter((o) => !o.color.endsWith(' ')).concat(l.filter((o) => o.color.endsWith(' ')))) { c.strokeStyle = o.color.trim(); c.lineWidth = o.ancho; c.stroke(o.p); } }

  // 1) manchas de luz y de sombra en el prado
  for (let i = 0; i < 70; i++) { const x = az.entre(-60, ANCHO * COLS + 20), z = az.entre(-80, FILA * FILAS + 60), r = az.entre(18, 46), cl = az.n() < 0.4; if (caminoEn(x, z) > 0.3 || aguaEn(x, z) > 0.25) continue; const g = c.createRadialGradient(x, z, 0, x, z, r); g.addColorStop(0, cl ? 'rgba(255,250,170,.09)' : 'rgba(10,40,20,.16)'); g.addColorStop(1, cl ? 'rgba(255,250,170,0)' : 'rgba(10,40,20,0)'); c.fillStyle = g; c.fillRect(x - r, z - r, r * 2, r * 2); }

  /** Contorno irregular y cerrado alrededor de un punto. */
  const mancha = (x, z, r, e = 0.7, k = 1) => { const n = 9, s = x * 7.3 + z * 3.1, p = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = r * k * (0.8 + 0.34 * sin(a * 2 + s) * cos(a * 3 + s * 1.7)); return [x + cos(a) * q, z + sin(a) * q * e]; }); c.beginPath(); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? c.quadraticCurveTo(a[0], a[1], m[0], m[1]) : c.moveTo((p[n - 1][0] + a[0]) / 2, (p[n - 1][1] + a[1]) / 2) || c.quadraticCurveTo(a[0], a[1], m[0], m[1]); } c.closePath(); };
  const sitio = (f, n = 40) => { for (let i = 0; i < n; i++) { const x = az.entre(-50, ANCHO * COLS + 10), z = az.entre(-60, FILA * FILAS + 40); if (f(x, z)) return [x, z]; } return null; };
  // ciénaga: charcos turbios que reflejan el cielo, en el prado y en el camino
  const charco = (x, z, r) => { c.fillStyle = 'rgba(38,28,20,.42)'; mancha(x, z, r, 0.66, 1.32); c.fill(); c.fillStyle = 'rgba(30,24,20,.55)'; mancha(x, z, r, 0.66, 1.12); c.fill(); const g = c.createLinearGradient(x, z - r * 0.7, x, z + r * 0.7); g.addColorStop(0, '#35504c'); g.addColorStop(0.55, '#5f8880'); g.addColorStop(1, '#a9c8ba'); c.fillStyle = g; mancha(x, z, r, 0.66); c.fill(); c.strokeStyle = 'rgba(226,244,226,.55)'; c.lineWidth = 0.9; c.beginPath(); c.ellipse(x - r * 0.1, z + r * 0.1, r * 0.55, r * 0.3, 0, 0.4, 2.4); c.stroke(); c.fillStyle = 'rgba(150,190,90,.75)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + az.entre(-0.6, 0.6) * r, z - az.entre(0, 0.4) * r, az.entre(0.6, 1.5), 0, TAU); c.fill(); } };
  // cumbres: lomos de nieve que dejó el viento, con su sombra azul, y manchones de roca pelada
  if (T.dunas) {
    for (let i = 0; i < 90; i++) { const x = az.entre(-80, ANCHO * COLS + 40), z = az.entre(-160, FILA * FILAS + 160); if (caminoEn(x, z) > 0.12 || aguaEn(x, z) > 0.1) continue; const l = az.entre(14, 38), h = az.entre(3, 7), g = c.createLinearGradient(x, z - h * 1.6, x, z + h); g.addColorStop(0, 'rgba(96,134,196,0)'); g.addColorStop(0.5, 'rgba(96,134,196,.3)'); g.addColorStop(0.54, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - l, z); c.quadraticCurveTo(x, z - h * 2.6, x + l, z - h * 0.4); c.quadraticCurveTo(x, z + h * 1.5, x - l, z); c.fill(); }
  }
  // 2) camino: rodadas de carro, guijarros y terrones
  for (const cam of s.caminos) {
    const pts = cam.pts; for (const lado of [-1, 1]) {
      c.lineWidth = 2.6; let abierto = false; c.strokeStyle = T.rodada; c.globalAlpha = 0.24; c.beginPath();
      for (let i = 2; i < pts.length - 6; i += 2) { const p = pts[i], q = pts[min(pts.length - 1, i + 2)], dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz) || 1, o = lado * (9.5 + (nz(i * 2.1, lado * 7 + 20) - 0.5) * 5), x = p.x - dz / d * o, z = p.z + dx / d * o; if (nz(i * 3.7 + lado * 11, 3) < 0.3) { abierto = false; continue; } if (abierto) c.lineTo(x, z); else { c.moveTo(x, z); abierto = true; } }
      c.stroke(); c.globalAlpha = 1;
    }
  }
  for (const q of casillas) if (q.tipo === 'camino') {
    for (let i = 0; i < 26 * T.guijarros; i++) { const a = az.n() * TAU, d = sqrt(az.n()) * LADO * 1.02, x = q.x + sin(a) * d, z = q.z + cos(a) * d, m = caminoEn(x, z); if (m < 0.45) continue; const orilla = m < 0.8; if (!orilla && az.n() < 0.55) continue; piedra(x, z, orilla ? az.entre(1.2, 3.4) : az.entre(0.8, 2), T.piedra, az.n()); }
    for (let i = 0; i < 7; i++) { const a = az.n() * TAU, d = sqrt(az.n()) * LADO, x = q.x + sin(a) * d, z = q.z + cos(a) * d; if (caminoEn(x, z) < 0.7) continue; c.fillStyle = az.n() < 0.5 ? 'rgba(60,40,20,.16)' : 'rgba(255,240,200,.16)'; c.beginPath(); c.ellipse(x, z, az.entre(2, 6), az.entre(1, 2.6), az.n() * 3, 0, TAU); c.fill(); }
  }
  if (T.charcos) { for (let i = 0; i < 15; i++) { const p = sitio((x, z) => caminoEn(x, z) < 0.05 && aguaEn(x, z) < 0.05); if (p) charco(...p, az.entre(6, 14)); } for (let i = 0; i < 9; i++) { const p = sitio((x, z) => caminoEn(x, z) > 0.97, 200); if (p) charco(...p, az.entre(4, 8)); } }
  // pasarelas de tablones sobre el barro
  if (T.tablas) for (const cam of s.caminos) { const pts = cam.pts; for (let i = 22; i < pts.length - 26; i += 24 + floor(az.n() * 30)) { const n = 4 + floor(az.n() * 4); for (let k = 0; k < n; k++) { const p = pts[i + k * 2], q = pts[i + k * 2 + 1]; if (!q) break; const a = Math.atan2(q.z - p.z, q.x - p.x) + az.entre(-0.07, 0.07), l = az.entre(40, 50); c.save(); c.translate(p.x + az.entre(-2, 2), p.z + az.entre(-2, 2)); c.rotate(a); c.fillStyle = 'rgba(20,12,8,.5)'; c.fillRect(-3.6, -l / 2 - 1, 8.6, l + 1.6); const v = az.n(); c.fillStyle = v < 0.5 ? '#80603f' : '#94734c'; c.beginPath(); c.roundRect(-3.7, -l / 2, 7.2, l, 1); c.fill(); c.fillStyle = 'rgba(240,214,168,.3)'; c.fillRect(-3.4, -l / 2 + 1, 1.7, l - 2); c.strokeStyle = 'rgba(40,24,14,.5)'; c.lineWidth = 0.5; c.beginPath(); for (const x of [-0.8, 1, 2.4]) { c.moveTo(x, -l / 2 + az.entre(0, 8)); c.lineTo(x, l / 2 - az.entre(0, 8)); } c.stroke(); c.fillStyle = '#2c1c12'; for (const y of [-l / 2 + 4, l / 2 - 4]) { c.beginPath(); c.arc(0, y, 0.9, 0, TAU); c.fill(); } c.restore(); } } }
  // losas de piedra gastadas, con nieve acumulada en las orillas
  if (T.losas) for (const q of casillas) if (q.tipo === 'camino') {
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + az.n(), d = sqrt((i + 0.5) / 9) * LADO * 0.72, x = q.x + sin(a) * d, z = q.z + cos(a) * d; if (caminoEn(x, z) > 0.86) piedra(x, z, az.entre(4.4, 7.4), ['#85808a', '#a6a2aa', '#cbc9d0'], az.n() * 0.8); }
    for (let i = 0; i < 12; i++) { const a = az.n() * TAU, d = LADO * az.entre(0.6, 1), x = q.x + sin(a) * d, z = q.z + cos(a) * d, m = caminoEn(x, z); if (m < 0.5 || m > 0.84) continue; const r = az.entre(5, 11), g = c.createRadialGradient(x, z, 0, x, z, r); g.addColorStop(0, 'rgba(244,249,255,.85)'); g.addColorStop(0.6, 'rgba(232,241,252,.5)'); g.addColorStop(1, 'rgba(232,241,252,0)'); c.fillStyle = g; c.fillRect(x - r, z - r, r * 2, r * 2); }
  }
  // 3) plaza empedrada ante el castillo y tierra quemada ante cada cueva
  { const f = tablero.caminos[0].at(-1), q = centro(...f); sombraSuave(q.x, q.z, 60, 0.28);
    for (let r = 5; r < 44; r += 6.4) { const n = max(5, floor(TAU * r / 8.4)), g0 = az.n() * 6; for (let i = 0; i < n; i++) { const a = g0 + i / n * TAU, x = q.x + cos(a) * r, z = q.z + sin(a) * r; if (caminoEn(x, z) < 0.5) continue; c.save(); c.translate(x, z); c.rotate(a + PI / 2); const w = TAU * r / n * 0.82, k = az.n(); c.fillStyle = 'rgba(30,24,20,.5)'; c.beginPath(); c.roundRect(-w / 2 - 0.5, -3, w + 1, 6, 1.6); c.fill(); c.fillStyle = tono(T.piedra, 0.25 + k * 0.5); c.beginPath(); c.roundRect(-w / 2, -2.6, w, 5.2, 1.5); c.fill(); c.fillStyle = tono(T.piedra, 0.6 + k * 0.4); c.beginPath(); c.roundRect(-w / 2 + 0.5, -1.2, w - 1.4, 3.2, 1.2); c.fill(); c.restore(); } } }
  for (const cam of s.caminos) { const p = cam.pts[3]; const g = c.createRadialGradient(p.x, p.z - 4, 4, p.x, p.z - 4, 52); g.addColorStop(0, 'rgba(24,14,30,.62)'); g.addColorStop(0.5, 'rgba(40,24,40,.3)'); g.addColorStop(1, 'rgba(40,24,40,0)'); c.fillStyle = g; c.fillRect(p.x - 60, p.z - 64, 120, 120); }

  // 4) la cuadrícula: una trama fina sobre las casillas donde se puede construir
  { const vistos = new Set(), esq = (q, i) => [q.x + sin(i / 6 * TAU) * LADO, q.z + cos(i / 6 * TAU) * LADO];
    for (const pasada of [[3, 0.12, 0, 0], [1.2, 0.4, 0, 0], [0.8, 0.16, -0.9, 0.9]]) { c.lineWidth = pasada[0]; c.strokeStyle = pasada[2] ? `rgba(255,255,220,${pasada[1]})` : T.trama + pasada[1] + ')'; c.beginPath(); vistos.clear();
      for (const q of casillas) if (q.tipo === 'libre') for (let i = 0; i < 6; i++) { const a = esq(q, i), b = esq(q, i + 1), k = round(a[0] + b[0]) + ',' + round(a[1] + b[1]); if (vistos.has(k)) continue; vistos.add(k); const d = 0.13, ax = a[0] + (b[0] - a[0]) * d, az2 = a[1] + (b[1] - a[1]) * d, bx = b[0] + (a[0] - b[0]) * d, bz2 = b[1] + (a[1] - b[1]) * d; c.moveTo(ax + pasada[2], az2 + pasada[3]); c.lineTo(bx + pasada[2], bz2 + pasada[3]); }
      c.stroke(); }
    // las colinas llevan su propio contorno, arriba
    }

  // 5) hierba, flores y piedras sueltas
  const enPrado = (x, z) => caminoEn(x, z) < 0.42 && aguaEn(x, z) < 0.3;
  for (let i = 0; i < 26000; i++) { const x = az.entre(-120, ANCHO * COLS + 80), z = az.entre(-300, FILA * FILAS + 300); if (!enPrado(x, z)) continue; const p = lote(tono(T.brizna, cuanto(az.n(), 8)), 0.55), l = az.entre(0.8, 2.2); p.moveTo(x, z); p.lineTo(x + az.entre(-0.7, 0.7), z - l); } soltarLotes(0.5);
  for (let i = 0; i < 9000 * T.matas; i++) { const x = az.entre(-90, ANCHO * COLS + 50), z = az.entre(-200, FILA * FILAS + 200); if (!enPrado(x, z)) continue; const ori = caminoEn(x, z) > 0.2 || aguaEn(x, z) > 0.14; mata(x, z, ori ? az.entre(3.4, 6) : az.entre(2.2, 4.6), az.n()); }
  for (const q of casillas) if (q.tipo === 'camino') for (let i = 0; i < 5 * T.matas; i++) { const a = az.n() * TAU, d = LADO * az.entre(0.78, 1.05), x = q.x + sin(a) * d, z = q.z + cos(a) * d, m = caminoEn(x, z); if (m > 0.36 && m < 0.62) mata(x, z, az.entre(3.5, 6.5), az.n() * 0.7); }
  pintarMatas();
  for (let i = 0; i < (T.flores.length ? 46 : 0); i++) { const x = az.entre(-40, ANCHO * COLS), z = az.entre(-40, FILA * FILAS + 20), col = T.flores[floor(az.n() * T.flores.length)]; if (!enPrado(x, z) || caminoEn(x, z) > 0.15) continue; for (let k = 0, n = 4 + floor(az.n() * 9); k < n; k++) { const a = az.n() * TAU, d = sqrt(az.n()) * 13, fx = x + cos(a) * d, fz = z + sin(a) * d * 0.8; if (!enPrado(fx, fz)) continue; c.strokeStyle = tono(T.brizna, 0.2); c.lineWidth = 0.5; c.beginPath(); c.moveTo(fx, fz + 2.2); c.lineTo(fx, fz); c.stroke(); c.fillStyle = 'rgba(20,30,10,.3)'; c.beginPath(); c.arc(fx + 0.4, fz - 0.3, 1.5, 0, TAU); c.fill(); c.fillStyle = col; for (let e = 0; e < 5; e++) { c.beginPath(); c.arc(fx + cos(e * 1.257) * 0.9, fz + sin(e * 1.257) * 0.9, 0.78, 0, TAU); c.fill(); } c.fillStyle = '#e8a020'; c.beginPath(); c.arc(fx, fz, 0.55, 0, TAU); c.fill(); } }
  for (let i = 0; i < 150; i++) { const x = az.entre(-60, ANCHO * COLS + 20), z = az.entre(-100, FILA * FILAS + 100); if (!enPrado(x, z)) continue; const n = 1 + floor(az.n() * 3); for (let k = 0; k < n; k++) piedra(x + az.entre(-5, 5), z + az.entre(-4, 4), az.entre(1.2, 3.6), T.piedra, az.n()); }
  if (T.hojarasca) for (let i = 0; i < 900; i++) { const x = az.entre(-80, ANCHO * COLS + 40), z = az.entre(-150, FILA * FILAS + 150); if (aguaEn(x, z) > 0.4) continue; c.fillStyle = T.hojarasca[i % 4]; c.globalAlpha = 0.75; c.beginPath(); c.ellipse(x, z, az.entre(0.9, 1.9), az.entre(0.5, 0.9), az.n() * 3, 0, TAU); c.fill(); } c.globalAlpha = 1;
  if (T.dunas) {
    for (let i = 0; i < 15; i++) { const p = sitio((x, z) => caminoEn(x, z) < 0.06 && aguaEn(x, z) < 0.05); if (!p) continue; const r = az.entre(7, 14); c.fillStyle = 'rgba(112,120,140,.5)'; mancha(...p, r, 0.6, 1.1); c.fill(); for (let k = 0; k < 9; k++) { const a = az.n() * TAU, d = sqrt(az.n()) * r; piedra(p[0] + cos(a) * d, p[1] + sin(a) * d * 0.6, az.entre(1.2, 4), T.roca, az.n()); } const l = lote('#a8925e', 0.9), b = lote('#d8c68e', 0.6); for (let k = 0; k < 16; k++) { const a = az.n() * TAU, x = p[0] + cos(a) * r, z = p[1] + sin(a) * r * 0.6, o = k % 2 ? l : b; o.moveTo(x, z); o.lineTo(x + az.entre(-2, 2), z - az.entre(3, 6)); } soltarLotes(); }
    // huellas que cruzan la nieve
    for (let i = 0; i < 4; i++) { const p = sitio((x, z) => caminoEn(x, z) < 0.05); if (!p) continue; let [x, z] = p, a = az.n() * TAU; for (let k = 0; k < 22; k++) { a += az.entre(-0.14, 0.14); x += cos(a) * 6; z += sin(a) * 6; if (!enPrado(x, z)) break; const d = k % 2 ? 1.7 : -1.7, px0 = x - sin(a) * d, pz0 = z + cos(a) * d; c.fillStyle = 'rgba(92,124,178,.5)'; c.beginPath(); c.ellipse(px0, pz0, 1.9, 1.2, a, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(px0 - 0.5, pz0 + 0.9, 1.5, 0.5, a, 0, TAU); c.fill(); } }
    c.fillStyle = '#ffffff'; for (let i = 0; i < 420; i++) { const x = az.entre(-80, ANCHO * COLS + 40), z = az.entre(-120, FILA * FILAS + 120); if (!enPrado(x, z)) continue; const r = az.entre(0.3, 0.8); c.fillRect(x - r * 2, z - 0.2, r * 4, 0.4); c.fillRect(x - 0.2, z - r * 2, 0.4, r * 4); }
  }
  for (const q of casillas) if (q.tipo === 'colina') {
    const g = c.createRadialGradient(q.x + 4, q.z - 4, LADO * 0.8, q.x + 4, q.z - 4, LADO * 1.7); g.addColorStop(0, 'rgba(10,18,8,.5)'); g.addColorStop(1, 'rgba(10,18,8,0)'); c.fillStyle = g; c.beginPath(); c.rect(q.x - 80, q.z - 80, 160, 160); c.arc(q.x, q.z, LADO * 0.8, 0, TAU, true); c.fill('evenodd');
    const h = c.createRadialGradient(q.x - 6, q.z + 6, 2, q.x, q.z, LADO * 0.86); h.addColorStop(0, 'rgba(255,250,170,.2)'); h.addColorStop(1, 'rgba(255,250,170,.04)'); c.fillStyle = h; c.beginPath(); c.arc(q.x, q.z, LADO * 0.86, 0, TAU); c.fill();
    for (const [w, col] of [[1.2, T.trama + '0.4)'], [0.8, 'rgba(255,255,220,.2)']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); const rr = LADO * (w > 1 ? 0.66 : 0.63); for (let i = 0; i < 6; i++) { const a0 = i / 6 * TAU, a1 = (i + 1) / 6 * TAU, d = 0.13, ax = sin(a0) * rr, az0 = cos(a0) * rr, bx = sin(a1) * rr, bz0 = cos(a1) * rr; c.moveTo(q.x + ax + (bx - ax) * d, q.z + az0 + (bz0 - az0) * d); c.lineTo(q.x + bx + (ax - bx) * d, q.z + bz0 + (az0 - bz0) * d); } c.stroke(); }
  }
  // orilla de la laguna: juncos y piedras mojadas; hielo con grietas en las cumbres
  for (const q of casillas) if (q.tipo === 'agua') {
    for (let i = 0; i < 30; i++) { const a = az.n() * TAU, d = LADO * az.entre(0.5, 1.25), x = q.x + sin(a) * d, z = q.z + cos(a) * d, m = aguaEn(x, z); if (m > 0.26 && m < 0.44) { if (az.n() < 0.45) piedra(x, z, az.entre(1.4, 3.6), T.piedra, az.n() * 0.7); else if (T.matas > 0.5) mata(x, z, az.entre(5, 9), az.n() * 0.5); } }
    if (T.agua.hielo) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.7; for (let i = 0; i < 5; i++) { let x = q.x + az.entre(-24, 24), z = q.z + az.entre(-24, 24), a = az.n() * TAU; c.beginPath(); c.moveTo(x, z); for (let k = 0; k < 5; k++) { a += az.entre(-0.8, 0.8); x += cos(a) * 7; z += sin(a) * 7; if (aguaEn(x, z) < 0.5) break; c.lineTo(x, z); } c.stroke(); } const g = c.createRadialGradient(q.x - 8, q.z + 6, 2, q.x - 8, q.z + 6, 30); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(q.x - 40, q.z - 40, 80, 80); }
    else for (let i = 0; i < 4; i++) { const x = q.x + az.entre(-22, 22), z = q.z + az.entre(-22, 22); if (aguaEn(x, z) > 0.6) piedra(x, z, az.entre(2, 4.4), T.lecho.map((h) => h).concat(T.arena), az.n() * 0.6); }
  }
  pintarMatas(); c.setTransform(1, 0, 0, 1, 0, 0);

  /** Sombra de contacto bajo árboles y rocas: se pinta antes de tender la pintura. */
  function asentar(lista) { c.setTransform(fino, 0, 0, fino, -X0 * fino, -Z0 * fino); for (const [x, z, r, a = 0.3] of lista) sombraSuave(x + r * 0.12, z - r * 0.1, r, a); c.setTransform(1, 0, 0, 1, 0, 0); }

  /* ---------- Mallas ---------- */
  let textura = null, grano = null, mascara = null, mat = null, malla = null, agua = null, risco = null; const matAgua = { reloj: { value: 0 } };
  function cerrar(matRisco) {
    textura = new CanvasTexture(lienzo); textura.colorSpace = SRGBColorSpace; textura.flipY = false; textura.anisotropy = anis;
    const lg = document.createElement('canvas'); lg.width = lg.height = 256; { const cg = lg.getContext('2d'), d = cg.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const x = i & 255, z = i >> 8, v = 255 * min(1, max(0, 0.5 + (nz(x * 4, z * 4) - 0.5) * 0.9 + (nz(x * 16 + 9, z * 16) - 0.5) * 0.5)); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } cg.putImageData(d, 0, 0); }
    grano = new CanvasTexture(lg); grano.colorSpace = NoColorSpace; grano.wrapS = grano.wrapT = RepeatWrapping; grano.flipY = false;
    mat = new MeshLambertMaterial({ map: textura });
    mat.onBeforeCompile = (sh) => { sh.uniforms.grano = { value: grano }; sh.vertexShader = 'varying vec2 vGrano;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGrano = position.xz / 46.;'); sh.fragmentShader = 'uniform sampler2D grano; varying vec2 vGrano;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= .8 + .4 * texture2D(grano, vGrano).r;'); };
    // relieve: una rejilla fina donde hay pintura y unos pocos tramos largos hacia el horizonte
    const eje = (a, n, fuera0, fuera1) => [...fuera0, ...Array.from({ length: n + 1 }, (_, i) => a[0] + (a[1] - a[0]) * i / n), ...fuera1];
    const xs = eje([X0, X0 + ANCHO_T], 66, [-1300, -800, -450, -250], [800, 1000, 1350, 1900]), zs = eje([Z0, Z0 + LARGO_T], 131, [-1300, -900, -600, -450], [1300, 1500, 1800, 2200]), nx = xs.length, nzz = zs.length;
    const colinas = casillas.filter((q) => q.tipo === 'colina'), NC = 12, nv = nx * nzz + colinas.length * (NC + 1), P = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = [];
    for (let j = 0; j < nzz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; P[k * 3] = xs[i]; P[k * 3 + 1] = altura(xs[i], zs[j]); P[k * 3 + 2] = zs[j]; U[k * 2] = (xs[i] - X0) / ANCHO_T; U[k * 2 + 1] = (zs[j] - Z0) / LARGO_T; }
    for (let j = 0; j < nzz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1; I.push(a, d, b, b, d, e); }
    // colinas: la tapa lleva la misma pintura; el risco, piedra tallada en facetas
    const T3 = [], N3 = [], K3 = [], col = new Color(), va = [0, 0, 0], vb = [0, 0, 0];
    const tri = (p, q, r, h, k = 1) => { for (let i = 0; i < 3; i++) { va[i] = q[i] - p[i]; vb[i] = r[i] - p[i]; } const n = [va[1] * vb[2] - va[2] * vb[1], va[2] * vb[0] - va[0] * vb[2], va[0] * vb[1] - va[1] * vb[0]], l = hypot(...n) || 1; col.set(h); for (const v of [p, q, r]) { T3.push(...v); N3.push(n[0] / l, n[1] / l, n[2] / l); K3.push(col.r * k, col.g * k, col.b * k); } };
    colinas.forEach((q, n) => {
      const o = nx * nzz + n * (NC + 1), ar = [], me = [], ab = [], rad = (i) => LADO * (i % 2 ? 0.765 : 0.84);
      P.set([q.x, ALTO_COLINA, q.z], o * 3); U.set([(q.x - X0) / ANCHO_T, (q.z - Z0) / LARGO_T], o * 2);
      for (let i = 0; i < NC; i++) { const a = i / NC * TAU, r = rad(i) + az.entre(-1, 1), x = q.x + sin(a) * r, z = q.z + cos(a) * r, k = o + 1 + i; P.set([x, ALTO_COLINA, z], k * 3); U.set([(x - X0) / ANCHO_T, (z - Z0) / LARGO_T], k * 2); I.push(o, k, o + 1 + (i + 1) % NC);
        ar.push([x, ALTO_COLINA, z]); const a2 = a + az.entre(-0.1, 0.1), r2 = r + az.entre(3, 6.5), r3 = r2 + az.entre(2.5, 7); me.push([q.x + sin(a2) * r2, az.entre(5, 10), q.z + cos(a2) * r2]); ab.push([q.x + sin(a2) * r3, -2.5, q.z + cos(a2) * r3]); }
      for (let i = 0; i < NC; i++) { const j = (i + 1) % NC, k = 0.86 + az.n() * 0.3; const la = [ar[i][0] + (me[i][0] - ar[i][0]) * 0.22, ALTO_COLINA - 1.6, ar[i][2] + (me[i][2] - ar[i][2]) * 0.22], lb = [ar[j][0] + (me[j][0] - ar[j][0]) * 0.22, ALTO_COLINA - 1.6, ar[j][2] + (me[j][2] - ar[j][2]) * 0.22];
        tri(ar[i], la, lb, T.labio, 0.82); tri(ar[i], lb, ar[j], T.labio, 0.82); tri(la, me[i], me[j], T.roca[2], k); tri(la, me[j], lb, T.roca[1], k * 1.08); tri(me[i], ab[i], ab[j], T.roca[1], k * 0.92); tri(me[i], ab[j], me[j], T.roca[0], k * 1.05); }
    });
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    { const N = g.attributes.normal.array; for (let k = nx * nzz; k < nv; k++) { N[k * 3] = 0; N[k * 3 + 1] = 1; N[k * 3 + 2] = 0; } }
    malla = new Mesh(g, mat); malla.receiveShadow = true; malla.frustumCulled = false;
    if (T3.length) { const gr = new BufferGeometry(); gr.setAttribute('position', new BufferAttribute(new Float32Array(T3), 3)); gr.setAttribute('normal', new BufferAttribute(new Float32Array(N3), 3)); gr.setAttribute('color', new BufferAttribute(new Float32Array(K3), 3)); risco = new Mesh(gr, matRisco); risco.receiveShadow = true; risco.castShadow = true; risco.frustumCulled = false; }
    // agua viva: una lámina sobre la laguna, con ondas, brillos y espuma en la orilla
    const lag = casillas.filter((q) => q.tipo === 'agua');
    if (lag.length && !T.agua.hielo) {
      const lm = document.createElement('canvas'); lm.width = MW; lm.height = MH; { const cm = lm.getContext('2d'), d = cm.createImageData(MW, MH); for (let i = 0; i < MW * MH; i++) { d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255 * min(1, B[i]); d.data[i * 4 + 3] = 255; } cm.putImageData(d, 0, 0); }
      mascara = new CanvasTexture(lm); mascara.colorSpace = NoColorSpace; mascara.flipY = false; mascara.generateMipmaps = false;
      const x0 = min(...lag.map((q) => q.x)) - 80, x1 = max(...lag.map((q) => q.x)) + 80, z0 = min(...lag.map((q) => q.z)) - 80, z1 = max(...lag.map((q) => q.z)) + 80, ga = new BufferGeometry();
      ga.setAttribute('position', new BufferAttribute(new Float32Array([x0, NIVEL_AGUA, z0, x1, NIVEL_AGUA, z0, x1, NIVEL_AGUA, z1, x0, NIVEL_AGUA, z1]), 3)); ga.setIndex([0, 3, 1, 1, 3, 2]);
      const u = (h) => ({ value: new Color(h).convertLinearToSRGB() });
      agua = new Mesh(ga, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { mapa: { value: mascara }, grano: { value: grano }, reloj: matAgua.reloj, poco: u(T.agua.poco), hondo: u(T.agua.hondo), espuma: u(T.agua.espuma) },
        vertexShader: `varying vec2 vU, vW; void main(){ vW=position.xz; vU=(position.xz-vec2(${X0}.,${Z0}.))/vec2(${ANCHO_T}.,${LARGO_T}.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `uniform sampler2D mapa, grano; uniform float reloj; uniform vec3 poco, hondo, espuma; varying vec2 vU, vW;
          void main(){ float b=texture2D(mapa,vU).r; vec2 q=vW/420.;
            float n1=texture2D(grano,q+vec2(reloj*.006,reloj*.004),2.5).r, n2=texture2D(grano,q*1.7-vec2(reloj*.005,-reloj*.007),2.5).r, onda=n1+n2-1.;
            float orilla=b+onda*.07, a=smoothstep(.41,.47,orilla); if(a<.02) discard;
            float prof=smoothstep(.48,.95,b); vec3 c=mix(poco,hondo,prof);
            c+=smoothstep(.035,.0,abs(onda-.14))*.16*(.3+prof)+smoothstep(.03,.0,abs(onda+.2))*.07;
            float late=.5+.5*sin(reloj*1.3+vW.x*.07+vW.y*.05), e=smoothstep(.535+.03*late,.47,orilla)*smoothstep(.41,.45,orilla);
            c=mix(c,espuma,e*.7); gl_FragColor=vec4(c,a*max(mix(.5,.84,prof),e)); }` }));
      agua.frustumCulled = false; agua.renderOrder = 1;
    }
    return { malla, agua, risco };
  }
  return { altura, asentar, cerrar, reloj: matAgua.reloj, soltar() { malla?.geometry.dispose(); mat?.dispose(); textura?.dispose(); grano?.dispose(); mascara?.dispose(); if (agua) { agua.geometry.dispose(); agua.material.dispose(); } risco?.geometry.dispose(); lienzo.width = lienzo.height = 1; } };
}
