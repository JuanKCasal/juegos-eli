// Juega muchas partidas de «zombis» sin pantalla: node pruebas/zombis.mjs [partidas] [filtro]
// Cada mundo se prueba con el taller que se espera tener al llegar a él.
// Reparte los estilos entre los núcleos del equipo. Ej.: `node pruebas/zombis.mjs 8 normal`
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { crearAzar } from '../js/nucleo/azar.js';
import { crearSimulacion } from '../juegos/zombis/simulacion.js';
import { ARMAS, MUNDOS, TALLER, PRECIO_NIVEL, precioTaller } from '../juegos/zombis/balance.js';

// Huye de lo cercano y va por la experiencia. `ojo`: hasta dónde ve; `reaccion`: cada cuánto decide.
const jugador = ({ ojo, reaccion, quieto }) => (s, m) => {
  if (quieto) return [0, 0];
  if (s.tiempo < (m.t || 0)) return m.d;
  m.t = s.tiempo + reaccion;
  let mejor = -1e9; m.d = [0, 0];
  const cosas = s.cosas.filter((c) => Math.hypot(c.x - s.x, c.y - s.y) < 220);
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); let v = 0;
    for (const p of [18, 45]) {
      const px = s.x + x * p, py = s.y + y * p;
      for (const z of s.zombis) { const d = Math.hypot(z.x - px, z.y - py) - z.radio; if (d < ojo) v -= (ojo / Math.max(4, d + 4)) ** 2 * (z.d.jefe ? 4 : 1); }
      for (const e of s.escupitajos) { const d = Math.hypot(e.x - px, e.y - 12 - py); if (d < 30) v -= 25; }
      for (const o of s.zonas) { const d = Math.hypot(o.x - px, o.y - py) - o.r; if (d < 12) v -= 18; }
    }
    for (const c of cosas) { const d = Math.hypot(c.x - s.x, c.y - s.y) || 1; v += ((c.x - s.x) * x + (c.y - s.y) * y) / d * 60 / (d + 20) * (c.tipo === 'xp' ? 1 : 3); }
    if (m.a !== undefined) v += Math.cos(a - m.a) * 0.6;
    if (v > mejor) { mejor = v; m.d = [x, y]; m.n = a; }
  }
  m.a = m.n;
  return m.d;
};
const pesos = { evo: 9, arma: 3, stat: 2, sopa: 1, monedas: 0 };
const estilos = {
  'quieto': { quieto: true },
  'principiante': { ojo: 45, reaccion: 0.55 },
  'normal': { ojo: 70, reaccion: 0.3 },
  'experto': { ojo: 95, reaccion: 0.12, elige: true }
};
export function partida(k, arma, e, taller = {}, mundo = 0, niveles = {}, pesadilla = false, tope = 900) {
  const azar = crearAzar(k + 1), s = crearSimulacion(crearAzar(k * 7 + 3), { arma, taller, mundo, niveles, pesadilla }), m = {}, decide = jugador(e);
  while (!s.fin && s.tiempo < tope && !(s.victoria && s.tiempo > MUNDOS[mundo].jefes.at(-1).t + 120)) {
    if (s.opciones) {
      let i = Math.floor(azar.n() * s.opciones.length);
      if (e.elige) i = s.opciones.reduce((b, o, j, l) => (pesos[o.tipo] > pesos[l[b].tipo] ? j : b), 0);
      s.elegir(i); continue;
    }
    s.mover(...decide(s, m)); s.paso(1 / 60); s.tomarEventos();
    if (s.jefe) { if (s.jefe !== m.j) { m.j = s.jefe; m.nace = s.tiempo; } m.pelea = s.tiempo - m.nace; if (s.jefe.final) m.pelea2 = m.pelea; else if (!s.victoria) m.pelea1 = m.pelea; }
    m.max = Math.max(m.max || 0, s.zombis.length);
    if (!s.victoria) m.ganoEn = 0; else m.ganoEn ||= s.tiempo;
  }
  s.m = m;
  return s;
}
function resumen(nombre, r) {
  r.sort((a, b) => a.tiempo - b.tiempo);
  const q = (p, f) => f(r[Math.floor((r.length - 1) * p)]), monedas = r.map((s) => s.monedas).sort((a, b) => a - b);
  return [nombre.padEnd(34), 'segundos', [0.1, 0.5, 0.9].map((p) => q(p, (s) => s.tiempo.toFixed(0))).join(' / ').padEnd(16),
    '· gana', String(Math.round(r.filter((s) => s.victoria).length / r.length * 100)).padStart(3) + ' %',
    '· nivel', q(0.5, (s) => s.nivel), '· bajas', q(0.5, (s) => s.bajas), '· monedas', `${Math.round((monedas[(r.length - 1) >> 1] + monedas[r.length >> 1]) / 2)} (media ${Math.round(monedas.reduce((a, b) => a + b, 0) / r.length)})`, '· pelea con los jefes', ['pelea1', 'pelea2'].map((k) => { const l = r.map((s) => s.m[k]).filter((v) => v).sort((a, b) => a - b); return l.length ? l[l.length >> 1].toFixed(0) + ' s' : '-'; }).join(' y '), '· a la vez', Math.max(...r.map((s) => s.m.max))].join(' ');
}
const todos = (n, sin = {}) => ({ ...Object.fromEntries(Object.entries(TALLER).map(([id, t]) => [id, Math.min(t.max, n)])), revivir: n >= 5 ? 1 : 0, madrugar: n >= 4 ? 2 : n >= 2 ? 1 : 0, ...sin });
const armasEn = (n) => Object.fromEntries(Object.keys(ARMAS).map((id) => [id, n]));
/** Taller que se espera al llegar a cada mundo: [mejoras, niveles de armas]. */
const LLEGADA = [[{}, {}], [todos(1), { nieve: 1 }], [todos(2), { nieve: 2, palomitas: 1, sarten: 1 }], [todos(3), { ...armasEn(1), nieve: 2 }], [todos(4), { ...armasEn(2), nieve: 3 }]];
const costo = (t, a) => Object.entries(t).reduce((q, [id, n]) => { for (let i = 0; i < n; i++) q += precioTaller(id, i); return q; }, 0) + Object.values(a).reduce((q, n) => q + PRECIO_NIVEL.slice(0, n).reduce((x, y) => x + y, 0), 0);
const casos = [
  ...Object.entries(estilos).map(([n, e]) => [n, 'nieve', e, {}]),
  ...['principiante', 'normal', 'experto'].flatMap((n) => MUNDOS.slice(1).map((m, i) => [`${n}, mundo ${i + 2}`, 'nieve', estilos[n], LLEGADA[i + 1][0], i + 1, LLEGADA[i + 1][1]])),
  ...MUNDOS.slice(1).map((m, i) => [`sin taller, mundo ${i + 2}`, 'nieve', estilos.normal, {}, i + 1]),
  ['normal, todo, mundo 5', 'nieve', estilos.normal, todos(5), 4, armasEn(3)],
  ...MUNDOS.map((m, i) => [`normal, todo, pesadilla, mundo ${i + 1}`, 'nieve', estilos.normal, todos(5), i, armasEn(3), true]),
  ['experto, todo, pesadilla, mundo 5', 'nieve', estilos.experto, todos(5), 4, armasEn(3), true],
  ...Object.keys(ARMAS).slice(1).map((a) => ['normal, ' + a, a, estilos.normal, {}])
];
if (isMainThread) {
  const N = Number(process.argv[2]) || 12, filtro = process.argv[3] || '';
  const elegidos = casos.map((c, i) => i).filter((i) => casos[i][0].includes(filtro));
  const salida = {}; let sig = 0;
  const uno = () => new Promise((ok, mal) => {
    const w = new Worker(new URL(import.meta.url), { workerData: N });
    const dar = () => (sig < elegidos.length ? w.postMessage(elegidos[sig++]) : w.terminate().then(ok));
    w.on('message', ([i, t]) => { salida[i] = t; dar(); }); w.on('error', mal); dar();
  });
  await Promise.all(Array.from({ length: Math.min(availableParallelism(), elegidos.length) }, uno));
  for (const i of elegidos) console.log(salida[i]);
  console.log('Costo del taller esperado por mundo:', LLEGADA.map(([t, a]) => costo(t, a)).join(' / '), '· completo:', costo(todos(5), armasEn(3)));
} else {
  parentPort.on('message', (i) => {
    const [n, arma, e, taller, mundo, niveles, pesadilla] = casos[i];
    parentPort.postMessage([i, resumen(n, Array.from({ length: workerData }, (_, k) => partida(k, arma, e, taller, mundo, niveles, pesadilla)))]);
  });
}
