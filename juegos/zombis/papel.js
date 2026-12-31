// Herramientas del estilo de recortes de cartulina: capas con canto, borde de luz, contorno fino y grano de papel.
export const TAU = Math.PI * 2;
export const TINTA = '#1c1512';

export function tono(hex, k) { // k < 0 oscurece, k > 0 aclara
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** Un recorte pegado encima de lo anterior: sombra corta debajo, luz en el canto de arriba y contorno. */
export function papel(c, color, traza, { borde = 1.15, alza = 1 } = {}) {
  c.lineJoin = 'round';
  if (alza) {
    c.fillStyle = 'rgba(28,12,8,.15)';
    for (const d of [2.6, 1.5]) { c.save(); c.translate(d * 0.45 * alza, d * alza); c.beginPath(); traza(c); c.fill(); c.restore(); }
  }
  c.beginPath(); traza(c); c.fillStyle = color; c.fill();
  c.save(); c.clip();
  c.translate(0.5, 1.7); c.beginPath(); traza(c); c.strokeStyle = 'rgba(255,255,255,.26)'; c.lineWidth = 1.6; c.stroke();
  c.translate(-1, -3.6); c.beginPath(); traza(c); c.strokeStyle = 'rgba(30,10,10,.13)'; c.lineWidth = 2; c.stroke();
  c.restore();
  if (borde) { c.beginPath(); traza(c); c.strokeStyle = TINTA; c.lineWidth = borde; c.stroke(); }
}
/** Mancha plana, sin canto ni contorno. */
export const mancha = (c, color, traza) => { c.fillStyle = color; c.beginPath(); traza(c); c.fill(); };
export const ovalo = (x, y, a, b = a, g = 0) => (c) => { c.moveTo(x + a * Math.cos(g), y + a * Math.sin(g)); c.ellipse(x, y, a, b, g, 0, TAU); };
export const poli = (...p) => (c) => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
export const caja = (x, y, w, h, r) => (c) => c.roundRect(x, y, w, h, r);
export const trazo = (c, color, ancho, f) => { c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); f(c); c.stroke(); };
export function estrella(x, y, r, n = 5, k = 0.45) {
  return (c) => { for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU - Math.PI / 2, q = i % 2 ? r * k : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
}

let grano = null;
function hacerGrano() {
  const l = document.createElement('canvas'), n = l.width = l.height = 128, c = l.getContext('2d'), d = c.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = Math.random() < 0.5 ? 0 : 255; d.data.set([v, v, v, Math.random() ** 2 * 60], i * 4); }
  c.putImageData(d, 0, 0);
  for (let i = 0; i < 70; i++) { // fibras
    const x = Math.random() * n, y = Math.random() * n, a = Math.random() * TAU;
    c.strokeStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.16)'; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5, x + Math.cos(a + 0.6) * 10, y + Math.sin(a + 0.6) * 10); c.stroke();
  }
  return l;
}
/** Grano de cartulina y, si se pide, luz desde arriba, solo sobre lo que ya está pintado en el lienzo. */
export function acabado(c, { fuerza = 0.36, luz = true } = {}) {
  const { width: w, height: h } = c.canvas;
  grano ||= hacerGrano();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = fuerza; c.fillStyle = c.createPattern(grano, 'repeat'); c.fillRect(0, 0, w, h);
  if (luz) {
    const g = c.createLinearGradient(w * 0.25, 0, w * 0.6, h);
    g.addColorStop(0, 'rgba(255,214,150,.2)'); g.addColorStop(0.45, 'rgba(255,214,150,0)'); g.addColorStop(1, 'rgba(50,16,50,.3)');
    c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  c.restore();
}
