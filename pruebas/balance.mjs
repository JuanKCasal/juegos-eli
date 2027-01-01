// Juega muchas partidas sin pantalla con distintos estilos: node pruebas/balance.mjs [partidas]
// Por oleada muestra la presión: qué tan cerca llega la horda (0 = la línea, 100 = el fondo) y cuántos golpes se reciben.
import { crearAzar } from '../js/nucleo/azar.js';
import { crearSimulacion } from '../juegos/carriles/simulacion.js';
import { PELIGRO, ELECCION } from '../juegos/carriles/balance.js';

const N = Number(process.argv[2]) || 40;
const cerca = (l) => l.reduce((m, o) => (o.z < m ? o.z : m), 999);
const apuntar = (s) => s.enemigos.reduce((m, o) => (o.z < m.z ? o : m), { z: 999, x: 0 }).x;
// Atiende el centro cuando el enemigo más cercano pasa de `alarma`; si no, va al cofre que más le conviene.
// Decide cada `reaccion` segundos, apunta con `error` y mueve el dedo a `rapidez` carriles por segundo, como una persona.
const listo = (alarma, reaccion, error, rapidez) => (s, m, azar) => {
  if (s.tiempo >= (m.t || 0)) {
    m.t = s.tiempo + reaccion * (0.7 + 0.6 * azar.n());
    // puertas de elección: escoge un lado al azar y va si el centro está tranquilo
    const o = s.eleccion; if (o && m.de !== o) { m.de = o; m.lado = azar.n() < 0.5 ? -1 : 1; }
    const c = s.cofres.filter((o) => o.z > 3 && o.z < 75).sort((a, b) => a.vida / a.z - b.vida / b.z)[0];
    m.x = (o && o.z < 14 && cerca(s.enemigos) >= alarma * 0.5 ? m.lado : cerca(s.enemigos) >= alarma && c ? c.x : apuntar(s)) + azar.entre(-error, error);
  }
  // se aparta de lo que cae cuando ya alcanzó a verlo: va al lugar libre más cercano a donde quería estar
  const ve = s.zonas.filter((o) => o.t > reaccion * 0.5 + 0.2), libre = (x) => Math.abs(x) <= 1.1 && ve.every((o) => Math.abs(x - o.x) >= PELIGRO.radio + 0.08), l = PELIGRO.radio + 0.12;
  let x = m.x || 0;
  if (!libre(x)) x = ve.flatMap((o) => [o.x - l, o.x + l]).filter(libre).reduce((a, b) => (Math.abs(b - x) + Math.abs(b - s.x) * 0.5 < Math.abs(a - x) + Math.abs(a - s.x) * 0.5 ? b : a), 9);
  if (x === 9) x = s.meta;
  const d = x - s.meta, tope = rapidez / 60; return s.meta + Math.max(-tope, Math.min(tope, d));
};
const estilos = {
  'solo centro': apuntar,
  'solo armas': () => -1,
  'solo amigos': () => 1,
  'principiante': listo(60, 0.9, 0.3, 3),
  'normal': listo(45, 0.5, 0.2, 4.5),
  'experto': listo(32, 0.25, 0.08, 8)
};
for (const [nombre, decide] of Object.entries(estilos)) {
  const r = [], presion = [];
  for (let k = 0; k < N; k++) {
    const s = crearSimulacion(crearAzar(k + 1)), m = {}, azar = crearAzar(k + 1000);
    while (!s.fin && s.tiempo < 900) {
      s.mover(decide(s, m, azar) - s.meta); s.paso(1 / 60);
      const p = presion[s.oleada] ||= { z: [], golpes: 0, n: 0 };
      if (m.o !== s.oleada) { m.o = s.oleada; p.z.push(100); p.n++; }
      p.z[p.z.length - 1] = Math.min(p.z[p.z.length - 1], cerca(s.enemigos));
      for (const e of s.tomarEventos()) if (e.t === 'pierde') p.golpes++;
    }
    r.push(s);
  }
  r.sort((a, b) => a.tiempo - b.tiempo);
  const q = (p) => r[Math.floor((N - 1) * p)];
  console.log(nombre.padEnd(13), 'segundos', [0.1, 0.5, 0.9].map((p) => q(p).tiempo.toFixed(0)).join(' / '), '· oleada', q(0.5).oleada, '· puntos', q(0.5).puntos, '· arma', q(0.5).nivel + '+' + q(0.5).extra, '· antes de 60 s', Math.round(r.filter((s) => s.tiempo < 60).length / N * 100) + ' %', '· elecciones', (r.reduce((t, s) => t + s.elegidos.length, 0) / N).toFixed(1));
  if (nombre.startsWith('solo')) continue;
  const fila = (f) => presion.slice(1, 25).filter((p) => p.n >= N / 4).map((p) => String(f(p)).padStart(4)).join('');
  console.log('   cercanía', fila((p) => Math.max(0, p.z.reduce((a, b) => a + b, 0) / p.z.length).toFixed(0)), '\n   golpes  ', fila((p) => (p.golpes / p.n).toFixed(1)));
}
// Puertas de elección: se cruza una sola, su premio se aplica una vez y la otra desaparece; por el centro no se elige.
const revisa = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };
const cruce = (x, semilla) => {
  const s = crearSimulacion(crearAzar(semilla)); s.companeros = 12;
  // vencer o dejar pasar al jefe abre el mundo siguiente; se quita a los demás para que no molesten
  for (let i = 0; !s.eleccion && i < 60 * 90; i++) { s.companeros = 12; s.vidas = 3; s.mover((s.enemigos.find((e) => e.tipo === 'jefe')?.x ?? 0) - s.meta); s.paso(1 / 60); }
  const o = { ...s.eleccion }; s.companeros = 5; s.vidas = 2; s.tomarEventos(); let puertas = 0;
  for (let i = 0; i < 60 * 14; i++) { s.enemigos.length = s.zonas.length = 0; s.mover(x - s.meta); s.paso(1 / 60); if (s.eleccion && s.cofres.some((c) => c.z > s.eleccion.z)) puertas++; }
  return { s, o, puertas, elige: s.tomarEventos().filter((e) => e.t === 'elige') };
};
for (const [x, lado] of [[-1, 'izquierda'], [1, 'derecha']]) {
  const r = Array.from({ length: 12 }, (_, k) => cruce(x, k + 1));
  revisa(r.every(({ s, o, elige, puertas }) => elige.length === 1 && elige[0].id === o[lado] && o.izquierda !== o.derecha && s.premios[o[lado]] === 1 && s.elegidos.length === 1 && !s.eleccion && !puertas), `cruzar por la ${lado} da su premio una sola vez (${[...new Set(r.map(({ o }) => o[lado]))].map((id) => ELECCION.premios[id].nombre).join(', ')})`);
}
revisa(!cruce(0, 1).s.elegidos.length, 'por el centro no se elige nada');
{ const s = crearSimulacion(crearAzar(1)); s.escudo = true; s.companeros = 3; for (let i = 0; s.escudo && i < 60 * 60; i++) s.paso(1 / 60); revisa(!s.escudo && s.companeros === 3 && s.vidas === 3, 'el escudo absorbe un golpe'); }
