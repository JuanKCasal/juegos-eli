// Comprueba que cada pareja potencie su arma y que cada mejora dé su premio al máximo: node pruebas/combinaciones.mjs
import { crearAzar } from '../js/nucleo/azar.js';
import { crearSimulacion, camino, valoresArma } from '../juegos/zombis/simulacion.js';
import { ARMAS, STATS, NIVEL_ARMA, NIVEL_STAT, PREMIOS } from '../juegos/zombis/balance.js';
const ok = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };

/** Juega `seg` segundos en círculos, sin morir, y cuenta los sucesos y el daño. */
function jugar(arma, stats, { nivel = 3, seg = 60, semilla = 5, vida = 1 } = {}) {
  const s = crearSimulacion(crearAzar(semilla), { arma }), n = { dano: 0, maximo: 0 };
  s.armas[0].nivel = nivel; Object.assign(s.stats, stats); s.ajustar(); s.vida = s.v.vida;
  for (let i = 0; i < seg * 60 && !s.fin; i++) {
    if (s.opciones) { s.opciones = null; s.pendientes = 0; }
    if (vida) s.vida = s.v.vida * vida;
    s.mover(Math.cos(i / 90), Math.sin(i / 90)); s.paso(1 / 60);
    for (const e of s.tomarEventos()) { n[e.t] = (n[e.t] || 0) + 1; if (e.t === 'dano') { n.dano += e.n - 0; n.maximo = Math.max(n.maximo, e.n); } }
  }
  return { s, n };
}
for (const id in ARMAS) {
  const con = ARMAS[id].evo.con, v = [0, 1, 5].map((p) => valoresArma(id, 3, p)), sube = Object.keys(ARMAS[id].par).filter((k) => k !== 'txt');
  ok(sube.every((k) => v[1][k] > v[0][k] && v[2][k] > v[1][k]), `${ARMAS[id].nombre}: ${STATS[con].nombre} la potencia desde el nivel 1 (${ARMAS[id].par.txt})`);
  const { s } = jugar(id, { [con]: 1 }, { seg: 0 }), otra = jugar(id, { [Object.keys(STATS).find((k) => k !== con)]: 1 }, { seg: 0 }).s;
  ok(sube.every((k) => s.armas[0].v[k] === v[1][k] && otra.armas[0].v[k] === v[0][k]), '  vale en la partida, y solo con su pareja');
}
// elegir la pareja avisa; completar el camino también
{
  const s = crearSimulacion(crearAzar(1), { arma: 'sarten' }), dar = (o) => { s.opciones = [o]; s.pendientes = 1; s.elegir(0); return s.tomarEventos().map((e) => e.t).join(); };
  ok(camino(s.armas[0], s.stats).faltan === 4 && dar({ tipo: 'stat', id: 'fuerza', nivel: 1 }) === '', 'una mejora cualquiera no avisa combinación');
  ok(dar({ tipo: 'stat', id: 'velocidad', nivel: 1 }) === 'pareja', 'la mejora pareja avisa la combinación');
  const l = []; for (let n = 2; n <= NIVEL_ARMA; n++) l.push(dar({ tipo: 'arma', id: 'sarten', nivel: n }));
  ok(l.join('/') === '///lista' && camino(s.armas[0], s.stats).lista, 'al llegar al nivel 5 avisa que está lista');
  for (let n = 2; n < NIVEL_STAT; n++) dar({ tipo: 'stat', id: 'velocidad', nivel: n });
  ok(dar({ tipo: 'stat', id: 'velocidad', nivel: NIVEL_STAT }) === 'maximo', 'la mejora al máximo avisa su premio, una vez');
  ok(dar({ tipo: 'evo', id: 'sarten', nivel: 6 }) === 'evo' && camino(s.armas[0], s.stats).hecha && s.armas[0].v.giro === valoresArma('sarten', 6, 5).giro, 'evolucionada, la pareja la sigue potenciando');
}
const P = (id, n = NIVEL_STAT) => ({ [id]: n });
const casos = {
  fuerza: [(n) => n.reventon > 3, 'nieve'], cadencia: null, vida: [(n) => n.escudo > 0 && n.escudo <= 60 / PREMIOS.vida.cada + 1, 'nieve'],
  velocidad: [(n, s) => s.huellas.length > 3, 'nieve'], iman: [(n) => n.tiron > 0 && n.tiron <= 4, 'nieve'], area: [(n) => n.grito > 3 && n.grito <= 9, 'nieve'],
  curitas: [(n) => n.vendaje === 2, 'nieve', 0.2]
};
for (const [id, c] of Object.entries(casos)) if (c) {
  const a = jugar(c[1], P(id), { vida: c[2] }), b = jugar(c[1], P(id, NIVEL_STAT - 1), { vida: c[2] });
  ok(c[0](a.n, a.s) && !c[0](b.n, b.s), `${STATS[id].nombre} al máximo: ${STATS[id].premio.nombre}; en el nivel 4 todavía no`);
}
// disparos: el premio debe dar más de lo que da por sí solo el quinto nivel (45 % frente a 36 %)
const veces = (n) => jugar('palomitas', P('cadencia', n), { seg: 120 }).n.disparo, razon = veces(5) / veces(4);
ok(razon > 1.13 && razon < 1.4, `Soda al máximo: dispara ${Math.round((razon - 1) * 100)} % más que en el nivel 4`);
const pega = (n) => jugar('gato', P('suerte', n)).n.maximo;
ok(Math.abs(pega(5) / pega(4) - 1.5) < 0.01, 'Moneda al máximo: los golpes dobles pasan a triples');
