// Tramas pintadas de «Bastión»: sillares, tejas, madera, malla, hojas... Se dibujan por código una sola vez, al abrir el juego,
// y las figuras las repiten sobre sus piezas. El gris medio (128) no cambia el color de la pieza; más claro u oscuro, sí.
import { DataArrayTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, NoColorSpace } from '../../js/lib/three.min.js';
import { dado } from '../../js/arte/modelar.js';

/** Número de capa de cada trama. */
export const T = { pincel: 1, sillar: 2, madera: 3, teja: 4, malla: 5, tela: 6, metal: 7, hoja: 8, roca: 9, pelo: 10, piel: 11, escama: 12, tablon: 13 };
const N = 128, TAU = Math.PI * 2, { sin, cos } = Math;

const DIBUJO = {
  pincel(c, r, P) { gris(c, 128); manchas(c, r, P, 46, 10, 30, 0.11); trazos(c, r, P, 90, 10, 22, 1.5, 0.1, 0.3); },
  sillar(c, r, P) {
    c.fillStyle = 'rgb(62,58,62)'; c.fillRect(0, 0, N, N); const h = N / 4;
    for (let f = 0; f < 4; f++) { let x = (f % 2) * 20 + r() * 5; const fin = x + N; while (x < fin - 4) { let w = 34 + r() * 18; if (fin - x - w < 24) w = fin - x; const v = 112 + r() * 44, t = r(), x0 = x, y0 = f * h;
      P((X, Y) => { c.fillStyle = `rgb(${v + 4 * t},${v + 1},${v - 5 * t})`; c.beginPath(); c.roundRect(X + x0 + 1.8, Y + y0 + 1.8, w - 3.6, h - 3.6, 5); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,250,235,.3)'; c.fillRect(X + x0, Y + y0 + 1, w, 4.5); c.fillRect(X + x0 + 1, Y + y0, 3, h); c.fillStyle = 'rgba(20,14,28,.3)'; c.fillRect(X + x0, Y + y0 + h - 7, w, 6); c.fillRect(X + x0 + w - 5, Y + y0, 4, h); c.restore(); });
      if (r() < 0.45) { const gx = x0 + w * (0.25 + r() * 0.5), gy = y0 + 6, a = (r() - 0.5) * 9; P((X, Y) => { c.strokeStyle = 'rgba(40,34,44,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X + gx, Y + gy); c.lineTo(X + gx + a, Y + gy + 8); c.lineTo(X + gx + a * 0.3, Y + gy + 15); c.stroke(); }); } x += w; } }
    manchas(c, r, P, 26, 5, 16, 0.1);
  },
  madera(c, r, P) {
    gris(c, 124); c.lineCap = 'butt'; for (let x = 0; x < N; x += 3) { const v = r(), w = 1 + r() * 3.4, f = r() * 6, a = 1 + r() * 3; P((X, Y) => { c.strokeStyle = v < 0.55 ? `rgba(46,26,14,${0.16 + v * 0.5})` : `rgba(255,226,180,${v * 0.3})`; c.lineWidth = w; c.beginPath(); for (let y = 0; y <= N; y += 8) c.lineTo(X + x + sin(y / N * TAU + f) * a, Y + y); c.stroke(); }); } c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const x = r() * N, y = r() * N; P((X, Y) => { for (let k = 4; k > 0; k--) { c.fillStyle = k % 2 ? 'rgba(50,28,16,.5)' : 'rgba(210,170,120,.35)'; c.beginPath(); c.ellipse(X + x, Y + y, k * 1.7, k * 3, 0, 0, TAU); c.fill(); } }); }
  },
  tablon(c, r, P) {
    DIBUJO.madera(c, r, P); for (let i = 0; i < 4; i++) { const x = i * 32, v = r() - 0.5; c.fillStyle = v > 0 ? `rgba(255,236,200,${v * 0.35})` : `rgba(30,16,8,${-v * 0.55})`; c.fillRect(x, 0, 32, N); c.fillStyle = 'rgba(28,14,8,.8)'; c.fillRect(x, 0, 3, N); c.fillStyle = 'rgba(255,232,190,.35)'; c.fillRect(x + 3, 0, 2.4, N); const y = r() * N; c.fillStyle = 'rgba(28,14,8,.65)'; c.fillRect(x, y, 32, 2.4); for (const q of [-7, 8]) { c.beginPath(); c.arc(x + 17, (y + q + N) % N, 2, 0, TAU); c.fill(); } }
  },
  teja(c, r, P) {
    c.fillStyle = 'rgb(56,50,60)'; c.fillRect(0, 0, N, N); const h = N / 4, w = N / 4;
    for (let f = -1; f < 5; f++) for (let i = -1; i < 5; i++) { const q = dado(((f + 4) % 4) * 9 + ((i + 4) % 4) + 3), x = i * w + (((f + 4) % 4) % 2) * w / 2, y = f * h, v = 104 + q() * 56; const g = c.createLinearGradient(0, y, 0, y + h * 1.25); g.addColorStop(0, `rgb(${v * 0.55},${v * 0.55},${v * 0.62})`); g.addColorStop(0.5, `rgb(${v},${v},${v})`); g.addColorStop(1, `rgb(${v * 1.28},${v * 1.25},${v * 1.15})`); c.fillStyle = 'rgba(24,18,32,.75)'; c.beginPath(); c.roundRect(x + 0.5, y, w - 1, h * 1.3, [0, 0, 14, 14]); c.fill(); }
    for (let f = 4; f >= -1; f--) for (let i = -1; i < 5; i++) { const q = dado(((f + 4) % 4) * 9 + ((i + 4) % 4) + 3), x = i * w + (((f + 4) % 4) % 2) * w / 2, y = f * h, v = 104 + q() * 56, g = c.createLinearGradient(0, y, 0, y + h * 1.2); g.addColorStop(0.1, `rgb(${v * 0.5},${v * 0.5},${v * 0.58})`); g.addColorStop(0.55, `rgb(${v},${v},${v})`); g.addColorStop(1, `rgb(${v * 1.32},${v * 1.28},${v * 1.18})`); c.fillStyle = 'rgba(20,14,28,.8)'; c.beginPath(); c.roundRect(x + 0.4, y - 4, w - 0.8, h * 1.2 + 6, [0, 0, 14, 14]); c.fill(); c.fillStyle = g; c.beginPath(); c.roundRect(x + 1.8, y - 4, w - 3.6, h * 1.2 + 3, [0, 0, 12, 12]); c.fill(); }
  },
  malla(c) { c.fillStyle = 'rgb(50,48,58)'; c.fillRect(0, 0, N, N); const p = 16; for (let f = -1; f <= N / p * 2; f++) for (let i = -1; i <= N / p; i++) { const x = i * p + (f & 1) * p / 2, y = f * p / 2; c.lineWidth = 3.4; c.strokeStyle = 'rgb(112,112,122)'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgb(214,214,216)'; c.beginPath(); c.arc(x, y, 6, 3.4, 5.4); c.stroke(); } },
  tela(c, r, P) {
    gris(c, 128); c.lineCap = 'butt'; for (let i = 0; i < 9; i++) { const x = r() * N, w = 6 + r() * 12, f = r() * 6, cl = i % 2; P((X, Y) => { c.strokeStyle = cl ? 'rgba(255,250,235,.13)' : 'rgba(20,10,40,.17)'; c.lineWidth = w; c.beginPath(); for (let y = 0; y <= N; y += 8) c.lineTo(X + x + sin(y / N * TAU + f) * 6, Y + y); c.stroke(); }); }
    for (let i = 0; i < N; i += 4) { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(0, i, N, 1.6); c.fillStyle = 'rgba(0,0,20,.07)'; c.fillRect(i, 0, 1.6, N); } c.lineCap = 'round'; manchas(c, r, P, 18, 8, 22, 0.07);
  },
  metal(c, r, P) { gris(c, 130); manchas(c, r, P, 30, 10, 30, 0.13); for (let i = 0; i < 44; i++) { const x = r() * N, y = r() * N, l = 6 + r() * 22, a = -0.5 + r() * 0.5, cl = r() < 0.55; P((X, Y) => { c.strokeStyle = cl ? 'rgba(255,255,255,.28)' : 'rgba(20,20,36,.3)'; c.lineWidth = 0.8 + (i % 3) * 0.4; c.beginPath(); c.moveTo(X + x, Y + y); c.lineTo(X + x + cos(a) * l, Y + y + sin(a) * l); c.stroke(); }); } },
  hoja(c, r, P) {
    gris(c, 74); for (let i = 0; i < 210; i++) { const x = r() * N, y = r() * N, a = r() * TAU, k = i / 210, v = 62 + k * 110 + r() * 30, l = 7 + r() * 5; P((X, Y) => { c.save(); c.translate(X + x, Y + y); c.rotate(a); c.fillStyle = `rgb(${v * 1.05},${v},${v * 0.8})`; c.beginPath(); c.ellipse(0, 0, l, l * 0.52, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(20,30,10,${0.25})`; c.fillRect(-l * 0.8, -0.5, l * 1.6, 1); c.restore(); }); }
  },
  roca(c, r, P) {
    gris(c, 122); manchas(c, r, P, 34, 8, 28, 0.16); for (let i = 0; i < 13; i++) { let x = r() * N, y = r() * N, a = r() * TAU; const pts = [[x, y]]; for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 1.4; x += cos(a) * 10; y += sin(a) * 10; pts.push([x, y]); } P((X, Y) => { for (const [d, col, w] of [[1.6, 'rgba(255,250,235,.38)', 1.6], [0, 'rgba(26,20,34,.6)', 1.8]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const q of pts) c.lineTo(X + q[0] + d, Y + q[1] + d); c.stroke(); } }); }
    for (let i = 0; i < 70; i++) { const x = r() * N, y = r() * N, q = 0.8 + r() * 1.8; P((X, Y) => { c.fillStyle = i % 2 ? 'rgba(255,255,245,.25)' : 'rgba(20,16,30,.3)'; c.beginPath(); c.arc(X + x, Y + y, q, 0, TAU); c.fill(); }); }
  },
  pelo(c, r, P) { gris(c, 110); for (let i = 0; i < 330; i++) { const x = r() * N, y = r() * N, l = 12 + r() * 14, d = (r() - 0.5) * 9, v = r(); P((X, Y) => { c.strokeStyle = v < 0.5 ? `rgba(22,16,24,${0.2 + v * 0.5})` : `rgba(255,248,230,${v * 0.42})`; c.lineWidth = 1.3 + v * 1.3; c.beginPath(); c.moveTo(X + x, Y + y); c.quadraticCurveTo(X + x + d, Y + y + l * 0.5, X + x + d * 0.4, Y + y + l); c.stroke(); }); } },
  piel(c, r, P) { gris(c, 128); manchas(c, r, P, 40, 5, 18, 0.13); for (let i = 0; i < 46; i++) { const x = r() * N, y = r() * N, q = 1.4 + r() * 3.2; P((X, Y) => { c.fillStyle = 'rgba(30,20,20,.24)'; c.beginPath(); c.arc(X + x + 1, Y + y + 1.2, q, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,250,210,.3)'; c.beginPath(); c.arc(X + x, Y + y, q * 0.72, 0, TAU); c.fill(); }); } },
  escama(c) { c.fillStyle = 'rgb(46,34,44)'; c.fillRect(0, 0, N, N); const w = 16, h = 16; for (let f = 9; f >= -1; f--) for (let i = -1; i < 9; i++) { const q = dado(((f + 8) % 8) * 8 + ((i + 8) % 8) + 40), v = 96 + q() * 48, x = i * w + (f & 1) * w / 2, y = f * h, g = c.createLinearGradient(0, y - 4, 0, y + h + 5); g.addColorStop(0, `rgb(${v * 0.5},${v * 0.45},${v * 0.5})`); g.addColorStop(0.7, `rgb(${v * 1.1},${v * 1.05},${v})`); g.addColorStop(1, `rgb(${v * 1.6},${v * 1.45},${v * 1.25})`); c.fillStyle = 'rgba(24,10,20,.8)'; c.beginPath(); c.ellipse(x + w / 2, y + h * 0.35, w * 0.54, h * 0.98, 0, 0, TAU); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(x + w / 2, y + h * 0.3, w * 0.46, h * 0.88, 0, 0, TAU); c.fill(); } }
};
function gris(c, v) { c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, 0, N, N); }
function manchas(c, r, P, n, a, b, alfa) { for (let i = 0; i < n; i++) { const x = r() * N, y = r() * N, q = a + r() * (b - a), cl = r() < 0.5; P((X, Y) => { const g = c.createRadialGradient(X + x, Y + y, 0, X + x, Y + y, q); g.addColorStop(0, cl ? `rgba(255,246,220,${alfa})` : `rgba(18,8,40,${alfa})`); g.addColorStop(1, cl ? 'rgba(255,246,220,0)' : 'rgba(18,8,40,0)'); c.fillStyle = g; c.fillRect(X + x - q, Y + y - q, q * 2, q * 2); }); } }
function trazos(c, r, P, n, a, b, w, alfa, incl) { for (let i = 0; i < n; i++) { const x = r() * N, y = r() * N, l = a + r() * (b - a), g = incl + (r() - 0.5) * 0.5, cl = r() < 0.5; P((X, Y) => { c.strokeStyle = cl ? `rgba(255,248,226,${alfa})` : `rgba(20,10,40,${alfa})`; c.lineWidth = w + (i % 3); c.beginPath(); c.moveTo(X + x, Y + y); c.lineTo(X + x + cos(g) * l, Y + y + sin(g) * l); c.stroke(); }); } }

/** Todas las tramas en una sola textura por capas. La capa 0 es lisa. */
export function crearTramas() {
  const capas = Object.keys(T).length + 1, datos = new Uint8Array(N * N * 4 * capas).fill(128), l = document.createElement('canvas'); l.width = l.height = N; const c = l.getContext('2d', { willReadFrequently: true }); c.lineCap = c.lineJoin = 'round';
  // lo que cruza un borde se dibuja también al otro lado: la trama se repite sin costura
  const P = (f) => { for (const X of [-N, 0, N]) for (const Y of [-N, 0, N]) f(X, Y); };
  for (const [k, n] of Object.entries(T)) { c.clearRect(0, 0, N, N); DIBUJO[k](c, dado(n + 5), P); datos.set(c.getImageData(0, 0, N, N).data, N * N * 4 * n); }
  const t = new DataArrayTexture(datos, N, N, capas); t.colorSpace = NoColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; l.width = l.height = 1;
  return t;
}
