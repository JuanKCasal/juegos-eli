// Compara torres y ramas de «Bastión» a igual oro: node pruebas/bastion-ramas.mjs [nivel de torre] [niveles del mapa, p. ej. 7,10,13]
// Tablero fijo: cuatro torres básicas de apoyo y dos de la que se prueba en los mejores sitios. Vida infinita para el castillo.
// Nota = vida enemiga eliminada, comparada con las mismas dos torres en el nivel 5 (sin rama).
import { crearBatalla } from '../juegos/bastion/simulacion.js';
import { TORRES, costoNivel } from '../juegos/bastion/balance.js';
import { crearCobertura } from './bastion-jugador.mjs';
const NV = Number(process.argv[2]) || 8, MAPAS = (process.argv[3] || '6,9,10,14').split(',').map(Number), DUREZA = Number(process.argv[4]) || 1.6;
function medir(mapa, tipo, nivel, rama) {
  const s = crearBatalla({ nivel: mapa, semilla: 5 }), cubre = crearCobertura(s); s.def = { ...s.def, vida: s.def.vida * DUREZA }; s.vidas = 1e9; s.heroe.caido = 1e9;
  const poner = (t, nv, r, guia) => { const l = [...s.tablero.casillas.values()].filter((q) => s.puedeConstruir(q.c, q.f) && (!guia || guia(q))).sort((a, b) => cubre(b, TORRES[t].alcance || 2) - cubre(a, TORRES[t].alcance || 2)); s.oro = 1e7; const o = s.construir(t, l[0].c, l[0].f); while (o.nivel < nv) s.mejorar(o, r); return o; };
  const ap = ['arqueros', 'magos', 'ballesta', 'catapulta'].map((t) => poner(t, 5)); const cerca = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < 75;
  for (let i = 0; i < 2; i++) poner(tipo, nivel, rama, tipo === 'santuario' ? (q) => ap.some((t) => cerca(t, q)) : null);
  let hp = 0, tot = 0, oro = 0; const vistos = new Set();
  while (s.estado !== 'ganada' && s.tiempo < 2400) { if (s.estado === 'preparando' || s.cuenta !== null) s.lanzarOleada(); s.oro = 0; s.paso(1 / 60); oro += s.oro; for (const e of s.enemigos) vistos.add(e); s.eventos.length = 0; }
  for (const e of vistos) { tot += e.total * 1; if (!e.llego) hp += e.total; }
  return { k: hp / tot, oro };
}
const suma = (t, n) => Array.from({ length: n }, (_, i) => costoNivel(t, i + 1)).reduce((a, b) => a + b, 0);
console.log(`torres de nivel ${NV}; nota: % de vida enemiga eliminada en los mapas ${MAPAS}`);
for (const [t, d] of Object.entries(TORRES)) { const base = MAPAS.map((m) => medir(m, t, 5, null)); const media = (l) => l.reduce((a, b) => a + b.k, 0) / l.length * 100; console.log(`\n${d.nombre} nivel 5 (${suma(t, 5)} oro): ${media(base).toFixed(1)}`); for (const r of Object.keys(d.ramas)) { const l = MAPAS.map((m) => medir(m, t, NV, r)); console.log(`  ${d.ramas[r].nombre.padEnd(22)} ${suma(t, NV)} oro | ${media(l).toFixed(1)} | por mapa ${l.map((x) => (x.k * 100).toFixed(0)).join(' ')} | oro ${Math.round(l.reduce((a, b) => a + b.oro, 0))}`); } }
