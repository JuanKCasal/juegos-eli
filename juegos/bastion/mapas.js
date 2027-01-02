// Mundos y niveles. Un camino es una lista de casillas [columna, fila] unidas por líneas rectas.
// Obstáculos, agua y colinas salen de una semilla fija: el nivel siempre es igual.
import { COLS, FILAS, linea, clave, centro, dentro, vecinas, distancia } from './hex.js';
import { crearAzar } from '../../js/nucleo/azar.js';

/* oleadas: cuántas. vida: multiplica la vida. grupos: [enemigo, desde qué oleada]. jefes: { oleada: enemigo }. */
export const MUNDOS = [
  {
    id: 'valle', nombre: 'Valle de Robledal', niveles: [
      { nombre: 'El vado', oleadas: 6, oro: 260, vida: 1.5, caminos: [[[1, 0], [1, 3], [6, 3], [6, 7], [1, 7], [1, 11], [5, 11], [5, 14]]], grupos: [['trasgo', 1], ['lobo', 3], ['orco', 4]], jefes: {} },
      { nombre: 'Camino del molino', oleadas: 7, oro: 300, vida: 1.9, caminos: [[[6, 0], [6, 2], [1, 4], [3, 7], [6, 8], [6, 10], [2, 12], [2, 14]]], grupos: [['trasgo', 1], ['lobo', 2], ['orco', 3], ['murcielago', 4]], jefes: {} },
      { nombre: 'Puente roto', oleadas: 8, oro: 340, vida: 2.2, caminos: [[[3, 0], [3, 2], [0, 4], [0, 7], [4, 7], [6, 4], [7, 8], [5, 11], [1, 11], [1, 14]]], grupos: [['trasgo', 1], ['orco', 2], ['lobo', 3], ['murcielago', 4], ['chaman', 5]], jefes: { 8: 'ogro' } },
      { nombre: 'Dos sendas', oleadas: 9, oro: 380, vida: 2.1, caminos: [[[1, 0], [1, 4], [3, 6], [3, 9], [6, 11], [6, 14]], [[6, 0], [6, 4], [4, 6], [3, 8], [3, 9], [6, 11], [6, 14]]], grupos: [['trasgo', 1], ['orco', 2], ['murcielago', 3], ['lobo', 4], ['chaman', 5]], jefes: { 6: 'ogro' } },
      { nombre: 'La guarida del rey', oleadas: 10, oro: 400, vida: 2.2, caminos: [[[4, 0], [4, 1], [1, 3], [1, 6], [5, 6], [6, 3], [7, 7], [5, 9], [1, 9], [1, 12], [5, 12], [5, 14]]], grupos: [['trasgo', 1], ['orco', 2], ['lobo', 3], ['murcielago', 4], ['chaman', 5]], jefes: { 5: 'ogro', 10: 'rey' } }
    ]
  },
  {
    id: 'cienaga', nombre: 'Ciénaga de los Caídos', niveles: [
      { nombre: 'Aguas quietas', oleadas: 8, oro: 320, vida: 2.4, caminos: [[[6, 0], [6, 3], [2, 3], [1, 6], [5, 7], [6, 10], [3, 12], [3, 14]]], grupos: [['esqueleto', 1], ['lobo', 2], ['murcielago', 3], ['espectro', 4]], jefes: {} },
      { nombre: 'El cementerio', oleadas: 9, oro: 330, vida: 3.1, caminos: [[[2, 0], [2, 2], [6, 2], [6, 5], [1, 5], [1, 9], [6, 9], [6, 12], [3, 12], [3, 14]]], grupos: [['esqueleto', 1], ['espectro', 3], ['caballero', 4], ['murcielago', 5]], jefes: { 9: 'negro' } },
      { nombre: 'Cruce de niebla', oleadas: 10, oro: 360, vida: 2.1, caminos: [[[0, 0], [1, 3], [4, 5], [4, 8], [1, 10], [1, 14]], [[7, 0], [6, 3], [4, 5], [4, 8], [1, 10], [1, 14]]], grupos: [['esqueleto', 1], ['lobo', 2], ['espectro', 3], ['chaman', 4], ['caballero', 5]], jefes: { 7: 'negro' } },
      { nombre: 'Torre hundida', oleadas: 10, oro: 360, vida: 2.6, caminos: [[[4, 0], [4, 2], [7, 4], [6, 7], [3, 5], [0, 7], [1, 10], [6, 10], [6, 14]]], grupos: [['esqueleto', 1], ['murcielago', 2], ['caballero', 3], ['espectro', 4], ['gargola', 6]], jefes: { 5: 'negro', 10: 'negro' } },
      { nombre: 'El trono de huesos', oleadas: 12, oro: 380, vida: 2.5, caminos: [[[1, 0], [1, 3], [5, 3], [5, 6], [1, 7], [1, 10], [5, 11], [5, 14]], [[7, 0], [7, 4], [5, 6], [1, 7], [1, 10], [5, 11], [5, 14]]], grupos: [['esqueleto', 1], ['espectro', 2], ['murcielago', 3], ['caballero', 4], ['chaman', 5], ['gargola', 7]], jefes: { 6: 'negro', 12: 'liche' } }
    ]
  },
  {
    id: 'cumbres', nombre: 'Cumbres del Dragón', niveles: [
      { nombre: 'Primera nieve', oleadas: 10, oro: 400, vida: 2.8, caminos: [[[3, 0], [3, 2], [7, 4], [6, 7], [1, 7], [1, 10], [5, 12], [5, 14]]], grupos: [['lobo', 1], ['orco', 1], ['gargola', 3], ['chaman', 4], ['troll', 5]], jefes: {} },
      { nombre: 'Paso angosto', oleadas: 10, oro: 420, vida: 3.9, caminos: [[[6, 0], [6, 2], [3, 2], [1, 5], [3, 8], [6, 7], [7, 10], [4, 12], [1, 12], [1, 14]]], grupos: [['orco', 1], ['lobo', 2], ['caballero', 3], ['gargola', 4], ['troll', 5]], jefes: { 10: 'ogro' } },
      { nombre: 'Dos abismos', oleadas: 11, oro: 460, vida: 2.1, caminos: [[[1, 0], [0, 4], [2, 7], [4, 9], [4, 11], [6, 14]], [[6, 0], [7, 4], [5, 7], [4, 9], [4, 11], [6, 14]]], grupos: [['orco', 1], ['lobo', 2], ['espectro', 3], ['gargola', 4], ['troll', 5], ['chaman', 6]], jefes: { 6: 'ogro', 11: 'negro' } },
      { nombre: 'Puerta de hielo', oleadas: 12, oro: 480, vida: 2.7, caminos: [[[1, 0], [1, 3], [4, 4], [4, 7], [1, 9], [1, 12], [4, 12], [4, 14]], [[6, 0], [6, 3], [7, 6], [5, 8], [7, 10], [4, 12], [4, 14]]], grupos: [['orco', 1], ['caballero', 2], ['lobo', 3], ['gargola', 4], ['troll', 5], ['espectro', 6]], jefes: { 6: 'negro', 12: 'ogro' } },
      { nombre: 'El nido', oleadas: 13, oro: 500, vida: 2.5, caminos: [[[1, 0], [0, 3], [3, 5], [3, 8], [0, 10], [3, 12], [3, 14]], [[4, 0], [4, 3], [3, 5], [3, 8], [0, 10], [3, 12], [3, 14]], [[7, 0], [7, 4], [5, 6], [7, 9], [5, 11], [3, 12], [3, 14]]], grupos: [['orco', 1], ['lobo', 2], ['gargola', 3], ['caballero', 4], ['troll', 5], ['chaman', 6], ['espectro', 7]], jefes: { 5: 'ogro', 9: 'negro', 13: 'dragon' } }
    ]
  }
];
export const NIVELES = MUNDOS.flatMap((m, i) => m.niveles.map((n, j) => ({ ...n, mundo: i, orden: j, id: `${i + 1}-${j + 1}` })));

/** Arma el tablero: qué hay en cada casilla y los caminos como listas de casillas. */
export function crearTablero(indice) {
  const nivel = NIVELES[indice], az = crearAzar(7001 + indice * 97), casillas = new Map();
  for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) casillas.set(clave(c, f), { c, f, tipo: 'libre', ...centro(c, f) });
  const caminos = nivel.caminos.map((p) => { const r = [p[0]]; for (let i = 1; i < p.length; i++) r.push(...linea(p[i - 1], p[i]).slice(1)); return r; });
  for (const r of caminos) for (const [c, f] of r) casillas.get(clave(c, f)).tipo = 'camino';
  const fin = caminos[0].at(-1); casillas.get(clave(...fin)).tipo = 'castillo';
  const cerca = (q) => { let n = 9; for (const r of caminos) for (const p of r) n = Math.min(n, distancia(p, [q.c, q.f])); return n; };
  const libres = () => [...casillas.values()].filter((q) => q.tipo === 'libre'), sacar = (l) => l[Math.floor(az.n() * l.length)];
  // una laguna donde haya sitio, obstáculos sueltos (más lejos que cerca del camino) y colinas junto al camino
  const lejos = libres().filter((q) => cerca(q) >= 2);
  if (lejos.length) { const a = sacar(lejos); a.tipo = 'agua'; for (const [c, f] of vecinas(a.c, a.f)) { const q = casillas.get(clave(c, f)); if (q?.tipo === 'libre' && cerca(q) >= 2 && az.n() < 0.7) q.tipo = 'agua'; } }
  for (let i = 0; i < 9; i++) { const q = sacar(libres()); if (cerca(q) >= 2 || az.n() < 0.45) q.tipo = 'bosque'; }
  for (let i = 0; i < 4; i++) { const l = libres().filter((q) => cerca(q) === 1); if (l.length) sacar(l).tipo = 'colina'; }
  return { nivel, casillas, caminos, de: (c, f) => (dentro(c, f) ? casillas.get(clave(c, f)) : null) };
}

/** Oleadas del nivel: cada una es una lista de grupos { tipo, n, cada, espera }. */
export function crearOleadas(indice, ENEMIGOS) {
  const nivel = NIVELES[indice], az = crearAzar(311 + indice * 53), lista = [];
  for (let w = 1; w <= nivel.oleadas; w++) {
    const jefe = nivel.jefes[w], ultima = w === nivel.oleadas, pool = nivel.grupos.filter((g) => g[1] <= w).map((g) => g[0]), nuevo = nivel.grupos.find((g) => g[1] === w && w > 1)?.[0];
    let peso = (8 + w * 4.6 + nivel.mundo * 5) * (jefe ? 0.6 : ultima ? 1.25 : 1); const g = [];
    const tipos = new Set([nuevo || pool[w % pool.length]]); for (let i = 0; i < 3 && tipos.size < Math.min(3, 1 + (w > 1) + (w > 4)); i++) tipos.add(pool[Math.floor(az.n() * pool.length)]);
    let espera = 0; const parte = peso / tipos.size;
    for (const t of tipos) {
      const e = ENEMIGOS[t], n = Math.max(1, Math.round(parte / e.peso)), cada = Math.max(0.35, (e.peso > 5 ? 3.4 : 0.62 / e.vel) * (0.9 + az.n() * 0.4));
      g.push({ tipo: t, n, cada, espera }); espera += n * cada * 0.55 + 1.5;
    }
    if (jefe) g.push({ tipo: jefe, n: 1, cada: 1, espera: ENEMIGOS[jefe].jefe ? 3 : espera * 0.6 });
    lista.push(g);
  }
  return lista;
}
