// Taller de modelado: arma figuras 3D sumando piezas suaves (elipsoides, tubos, cajas, calcomanías).
// Cada pieza es una rejilla de puntos; todas quedan en una sola geometría con color por vértice.
// Ejes de una figura: x a su izquierda en pantalla, y hacia arriba, z hacia su frente.
import { BufferGeometry, BufferAttribute, Color, Matrix4, Vector3 } from '../../js/lib/three.min.js';

export const TAU = Math.PI * 2;
const { sin, cos, sqrt, max, min, abs, sign } = Math;
export const mezcla = (a, b, k) => a + (b - a) * k;

const color0 = new Color();
/** Aclara (k > 0) u oscurece (k < 0) un color «#rrggbb». */
export function tono(hex, k) {
  color0.set(hex);
  const [r, g, b] = color0.getHexString().match(/../g).map((h) => parseInt(h, 16)).map((v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)));
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}
const lineales = new Map(); // color ya convertido a luz lineal
function lineal(hex) {
  let c = lineales.get(hex);
  if (!c) { const k = new Color(hex); lineales.set(hex, c = [k.r, k.g, k.b]); }
  return c;
}

/** Curva suave (Catmull-Rom) por los puntos dados, muestreada en n + 1 lugares. Sirve para puntos y para listas de números. */
export function curva(pts, n) {
  const num = typeof pts[0] === 'number', p = num ? pts.map((v) => [v]) : pts, r = [], u = p.length - 1;
  for (let i = 0; i <= n; i++) {
    const t = i / n * u, k = min(u - 1, Math.floor(t)), f = t - k, a = p[max(0, k - 1)], b = p[k], c = p[k + 1], d = p[min(u, k + 2)];
    const q = b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f));
    r.push(num ? q[0] : q);
  }
  return r;
}

/* ---------- Contornos planos para placas y calcomanías ---------- */
export const redondo = (rx, ry = rx, x = 0, y = 0, n = 14) => Array.from({ length: n }, (_, i) => [x + sin(i / n * TAU) * rx, y + cos(i / n * TAU) * ry]);
export const estrella = (r, x = 0, y = 0, p = 5, k = 0.48) => Array.from({ length: p * 2 }, (_, i) => { const q = i % 2 ? r * k : r, a = i / p * Math.PI; return [x + sin(a) * q, y + cos(a) * q]; });
export const corazon = (r, x = 0, y = 0) => Array.from({ length: 20 }, (_, i) => { const t = i / 20 * TAU; return [x + r * sin(t) ** 3, y + r * (0.82 * cos(t) - 0.32 * cos(2 * t) - 0.13 * cos(3 * t) - 0.05 * cos(4 * t))]; });
export const cuadro = (w, h, x = 0, y = 0) => [[x, y + h], [x + w, y + h], [x + w, y], [x + w, y - h], [x, y - h], [x - w, y - h], [x - w, y], [x - w, y + h]];

/** detalle: 1 para el héroe; menos para figuras que se repiten muchas veces. */
export function modelo({ detalle = 1 } = {}) {
  const P = [], N = [], C = [], H = [], A = [], I = [];
  const M = new Matrix4(), L = new Matrix4(), G = new Matrix4(), v = new Vector3(), pila = [];
  let hueso = [0, 0, 0, 0], acabado = [0, 0.25];
  const seg = (n, m = 5) => max(m, Math.round(n * detalle));

  function matriz(L, { p = [0, 0, 0], r, e } = {}) {
    L.makeTranslation(p[0], p[1], p[2]);
    if (r) { if (r[1]) L.multiply(G.makeRotationY(r[1])); if (r[0]) L.multiply(G.makeRotationX(r[0])); if (r[2]) L.multiply(G.makeRotationZ(r[2])); }
    if (e !== undefined) L.multiply(typeof e === 'number' ? G.makeScale(e, e, e) : G.makeScale(...e));
    return L;
  }
  /** Rejilla cerrada en u. f(u, v) da el punto; normales suaves y hacia afuera. */
  function rejilla(nu, nv, f, col, op) {
    const base = P.length / 3, w = nv + 1, total = (nu + 1) * w, pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), caras = [];
    L.copy(M).multiply(matriz(new Matrix4(), op));
    for (let i = 0, k = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k += 3) { const q = f(i === nu && !op.abierta ? 0 : i / nu, j / nv); v.set(q[0], q[1], q[2]).applyMatrix4(L); pos[k] = v.x; pos[k + 1] = v.y; pos[k + 2] = v.z; }
    let cx = 0, cy = 0, cz = 0, vol = 0, sx = 0, sy = 0, sz = 0;
    for (let k = 0; k < pos.length; k += 3) { cx += pos[k]; cy += pos[k + 1]; cz += pos[k + 2]; }
    cx /= total; cy /= total; cz /= total;
    const cara = (a, b, c) => {
      const x = a * 3, y = b * 3, z = c * 3, ux = pos[y] - pos[x], uy = pos[y + 1] - pos[x + 1], uz = pos[y + 2] - pos[x + 2], wx = pos[z] - pos[x], wy = pos[z + 1] - pos[x + 1], wz = pos[z + 2] - pos[x + 2];
      const n0 = uy * wz - uz * wy, n1 = uz * wx - ux * wz, n2 = ux * wy - uy * wx;
      if (n0 * n0 + n1 * n1 + n2 * n2 < 1e-7) return;
      caras.push(a, b, c); vol += n0 * (pos[x] - cx) + n1 * (pos[x + 1] - cy) + n2 * (pos[x + 2] - cz); sx += n0; sy += n1; sz += n2;
      for (const q of [x, y, z]) { nor[q] += n0; nor[q + 1] += n1; nor[q + 2] += n2; }
    };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * w + j, b = a + w; cara(a, b, a + 1); cara(b, b + 1, a + 1); }
    // une la costura y los polos para que no se note la unión
    const juntar = (l) => { let a = 0, b = 0, c = 0; for (const q of l) { a += nor[q * 3]; b += nor[q * 3 + 1]; c += nor[q * 3 + 2]; } for (const q of l) { nor[q * 3] = a; nor[q * 3 + 1] = b; nor[q * 3 + 2] = c; } };
    if (!op.abierta) for (let j = 0; j <= nv; j++) juntar([j, nu * w + j]);
    for (const j of [0, nv]) { const m = (nu >> 1) * w + j; if (abs(pos[j * 3] - pos[m * 3]) + abs(pos[j * 3 + 1] - pos[m * 3 + 1]) + abs(pos[j * 3 + 2] - pos[m * 3 + 2]) < 1e-3) juntar(Array.from({ length: nu + 1 }, (_, i) => i * w + j)); }
    const alReves = op.frente ? sx * op.frente[0] + sy * op.frente[1] + sz * op.frente[2] < 0 : vol < 0, s = alReves ? -1 : 1;
    const ac = [op.luz ?? acabado[0], op.lustre ?? acabado[1]], dos = Array.isArray(col), c1 = dos || typeof col === 'function' ? null : lineal(col), ca = dos && lineal(col[0]), cb = dos && lineal(col[1]);
    for (let i = 0, k = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k += 3) {
      P.push(pos[k], pos[k + 1], pos[k + 2]);
      const l = s / (sqrt(nor[k] ** 2 + nor[k + 1] ** 2 + nor[k + 2] ** 2) || 1); N.push(nor[k] * l, nor[k + 1] * l, nor[k + 2] * l);
      if (c1) C.push(c1[0], c1[1], c1[2]);
      else if (dos) { const q = j / nv, t = q * q * (3 - 2 * q); C.push(mezcla(ca[0], cb[0], t), mezcla(ca[1], cb[1], t), mezcla(ca[2], cb[2], t)); }
      else C.push(...lineal(col(i / nu, j / nv)));
      H.push(hueso[0], hueso[1], hueso[2], hueso[3]); A.push(ac[0], ac[1]);
    }
    for (let k = 0; k < caras.length; k += 3) alReves ? I.push(base + caras[k], base + caras[k + 2], base + caras[k + 1]) : I.push(base + caras[k], base + caras[k + 1], base + caras[k + 2]);
    return m;
  }
  const pot = (x, e) => (e === 1 ? x : sign(x) * abs(x) ** e);

  const m = {
    rejilla,
    /** Hueso de las piezas que siguen y el punto sobre el que gira (en las medidas actuales). Ver HUESO. */
    hueso(n, p = [0, 0, 0]) { v.set(...p).applyMatrix4(M); hueso = [n, v.x, v.y, v.z]; return m; },
    /** luz: brilla sola (0 a 1). lustre: reflejo (0 mate, 1 metal o vidrio). */
    acabado(luz = 0, lustre = 0.25) { acabado = [luz, lustre]; return m; },
    /** Mueve, gira o escala lo que se agregue dentro de f. */
    en(op, f) { pila.push(M.clone()); M.multiply(matriz(new Matrix4(), op)); f(m); M.copy(pila.pop()); return m; },

    /** Elipsoide. hasta < 1 corta la parte de abajo; cubo < 1 lo hace más cuadrado. */
    elip(col, p, [rx, ry, rz], { hasta = 1, cubo = 1, nu = 14, nv = 9, ...op } = {}) {
      return rejilla(seg(nu), seg(nv, 4), (u, w) => { const a = u * TAU, t = w * Math.PI * hasta; return [pot(sin(t), cubo) * pot(sin(a), cubo) * rx, pot(cos(t), cubo) * ry, pot(sin(t), cubo) * pot(cos(a), cubo) * rz]; }, col, { p, ...op });
    },
    /** Cuerpo de revolución: perfil de [radio, altura] de arriba hacia abajo. fondo aplasta en z. */
    torno(col, p, perfil, { suave = 0, fondo = 1, nu = 14, ...op } = {}) {
      const q = suave ? curva(perfil, seg(suave, 3)) : perfil, n = q.length - 1;
      return rejilla(seg(nu), n, (u, w) => { const [r, y] = q[Math.round(w * n)], a = u * TAU; return [sin(a) * max(0, r), y, cos(a) * max(0, r) * fondo]; }, col, { p, ...op });
    },
    /** Cilindro o cono con el canto matado. r1 arriba, r2 abajo. */
    cil(col, p, r1, r2, h, { bisel = min(1.2, h * 0.3), ...op } = {}) {
      const b = bisel, y = h / 2;
      return m.torno(col, p, [[0, y], [max(0, r1 - b), y], [r1, y - (r1 ? b : 0)], [r2, b - y], [max(0, r2 - b), -y], [0, -y]], op);
    },
    /** Caja de medidas completas con esquinas de radio r. */
    caja(col, p, [w, h, d], { canto = min(w, h, d) * 0.28, ...op } = {}) {
      const r = canto, k = r * 0.3, filas = [[0, h / 2, 1], [r, h / 2], [k, h / 2 - k], [0, h / 2 - r], [0, r - h / 2], [k, k - h / 2], [r, -h / 2], [0, -h / 2, 1]];
      const esq = [[1, 1], [1, -1], [-1, -1], [-1, 1]], n = detalle > 0.7 ? 3 : 2;
      return rejilla(4 * n, 7, (u, t) => {
        const [ins, y, cero] = filas[Math.round(t * 7)]; if (cero) return [0, y, 0];
        const i = Math.round(u * 4 * n) % (4 * n), e = esq[Math.floor(i / n)], a = (i % n) / (n - 1) * Math.PI / 2 + Math.floor(i / n) * Math.PI / 2, q = r - ins;
        return [e[0] * (w / 2 - r) + sin(a) * q, y, e[1] * (d / 2 - r) + cos(a) * q];
      }, col, { p, ...op });
    },
    /** Tubo por puntos, con un radio por punto. plano: grosor respecto del ancho. ref: hacia dónde queda el ancho. */
    tubo(col, pts, radios, { plano = 1, ref = [1, 0, 0], nu = 8, n = (pts.length - 1) * 4, punta = 0.6, ...op } = {}) {
      const k = seg(n, pts.length - 1), q = curva(pts, k), r = curva(Array.isArray(radios) ? radios : [radios, radios], k), an = [];
      const unir = (a) => { const l = sqrt(a[0] ** 2 + a[1] ** 2 + a[2] ** 2) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
      q.forEach((c, i) => {
        const a = q[max(0, i - 1)], b = q[min(k, i + 1)], t = unir([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); let e = ref, d = e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
        if (abs(d) > 0.97) { e = [0.1, 0.2, 1]; d = e[0] * t[0] + e[1] * t[1] + e[2] * t[2]; }
        const l = unir([e[0] - t[0] * d, e[1] - t[1] * d, e[2] - t[2] * d]);
        an.push([c, max(0.05, r[i]), l, [t[1] * l[2] - t[2] * l[1], t[2] * l[0] - t[0] * l[2], t[0] * l[1] - t[1] * l[0]], t]);
      });
      // puntas redondeadas
      const tapa = (o, s) => { const [c, R, l, b, t] = o, g = R * punta * s * min(1, plano * 1.5); return [[[c[0] + t[0] * g, c[1] + t[1] * g, c[2] + t[2] * g], 0, l, b], [[c[0] + t[0] * g * 0.7, c[1] + t[1] * g * 0.7, c[2] + t[2] * g * 0.7], R * 0.7, l, b]]; };
      const ini = tapa(an[0], -1), fin = tapa(an[k], 1); an.unshift(...ini); an.push(fin[1], fin[0]);
      const u1 = an.length - 1;
      return rejilla(seg(nu, 4), u1, (u, w) => { const [c, R, l, b] = an[Math.round(w * u1)], a = u * TAU, x = cos(a) * R, y = sin(a) * R * plano; return [c[0] + l[0] * x + b[0] * y, c[1] + l[1] * x + b[1] * y, c[2] + l[2] * x + b[2] * y]; }, col, op);
    },
    /** Dona o arco de dona en el plano xy. */
    toro(col, p, R, r, { arco = 1, desde = 0, nu = 18, nv = 7, plano = 1, ...op } = {}) {
      return rejilla(seg(nv, 5), seg(nu, 7), (u, w) => { const a = desde + w * TAU * arco, b = u * TAU, q = R + cos(b) * r; return [sin(a) * q, cos(a) * q, sin(b) * r * plano]; }, col, { p, ...op });
    },
    /** Placa con el contorno dado (visto desde su centro) y canto redondeado. */
    placa(col, p, borde, grueso, { bisel = 0.86, ...op } = {}) {
      const n = borde.length, g = grueso / 2, cx = borde.reduce((s, q) => s + q[0], 0) / n, cy = borde.reduce((s, q) => s + q[1], 0) / n, f = [[0, g], [bisel, g], [1, g * 0.4], [1, -g * 0.4], [bisel, -g], [0, -g]];
      return rejilla(n, 5, (u, w) => { const b = borde[Math.round(u * n) % n], [k, z] = f[Math.round(w * 5)]; return [cx + (b[0] - cx) * k, cy + (b[1] - cy) * k, z]; }, col, { p, ...op });
    },
    /** Calcomanía pegada a una superficie. sup(x, y, alza) da el punto en 3D. */
    pegatina(col, borde, sup, { alza = 0.5, frente = [0, 0, 1], centro, ...op } = {}) {
      const n = borde.length, cx = centro ? centro[0] : borde.reduce((s, q) => s + q[0], 0) / n, cy = centro ? centro[1] : borde.reduce((s, q) => s + q[1], 0) / n;
      return rejilla(n, 4, (u, w) => { const b = borde[Math.round(u * n) % n], k = min(1, w / 0.75); return sup(cx + (b[0] - cx) * k, cy + (b[1] - cy) * k, w > 0.8 ? -0.6 : alza); }, col, { frente, ...op });
    },
    /** Línea en relieve sobre una superficie. */
    linea(col, pts, r, sup, op = {}) { return m.tubo(col, curva(pts, op.n || 6).map(([x, y]) => sup(x, y, 0.1)), r, { nu: 5, n: op.n || 6, ...op }); },
    /** Capa que cubre un elipsoide desde arriba hasta el ángulo borde(phi). bulto suma grosor. */
    casco(col, [rx, ry, rz], { extra = 2, borde = () => 1.4, bulto = () => 0, nu = 24, nv = 8, labio = 0.93, ...op } = {}) {
      const a = seg(nu, 10), b = seg(nv, 5);
      return rejilla(a, b + 1, (u, w) => {
        const phi = u * TAU, j = Math.round(w * (b + 1)), t = min(1, j / b) * borde(phi), g = j > b ? -1.5 : extra * (j === b ? labio : 1) + bulto(phi, t);
        return [sin(t) * sin(phi) * (rx + g), cos(t) * (ry + g), sin(t) * cos(phi) * (rz + g)];
      }, col, op);
    },
    /** Cordón alrededor de un elipsoide a la altura del ángulo borde(phi). */
    aro(col, [rx, ry, rz], { extra = 2, borde = () => 1.4, r = 3, alto = r, nu = 24, ...op } = {}) {
      return rejilla(seg(nu, 10), 6, (u, w) => {
        const phi = u * TAU, t = borde(phi), b = w * TAU, g = extra + cos(b) * r;
        return [sin(t) * sin(phi) * (rx + g), cos(t) * (ry + extra) + sin(b) * alto, sin(t) * cos(phi) * (rz + g)];
      }, col, op);
    },
    get triangulos() { return I.length / 3; },
    /** sombra: oscurece lo que está pegado al suelo, para dar peso. */
    cerrar({ sombra = 26, minimo = 0.68 } = {}) {
      if (sombra) for (let i = 0; i < P.length / 3; i++) {
        if (A[i * 2] > 0) continue;
        const k = min(1, max(0, P[i * 3 + 1] / sombra)), q = mezcla(minimo, 1, k) * (N[i * 3 + 1] < -0.4 ? 0.8 : 1);
        C[i * 3] *= q; C[i * 3 + 1] *= q; C[i * 3 + 2] *= q;
      }
      const g = new BufferGeometry(), n = P.length / 3;
      g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3));
      g.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); g.setAttribute('hueso', new BufferAttribute(new Float32Array(H), 4)); g.setAttribute('acabado', new BufferAttribute(new Float32Array(A), 2));
      g.setIndex(new BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
      g.computeBoundingBox(); g.computeBoundingSphere();
      return g;
    }
  };
  return m;
}

/** Cómo se mueve cada pieza; lo aplica el sombreador de `materiales.js`. */
export const HUESO = { cuerpo: 0, piernaI: 1, piernaD: 2, brazoI: 3, brazoD: 4, cabeza: 5, tela: 6, llama: 7, zarpaI: 8, zarpaD: 9, alaI: 10, alaD: 11, cola: 12, helice: 13, flota: 14 };
