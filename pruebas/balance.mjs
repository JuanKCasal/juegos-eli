// Juega muchas partidas sin pantalla con distintos estilos: node pruebas/balance.mjs [partidas]
// Por oleada muestra la presión: qué tan cerca llega la horda (0 = la línea, 100 = el fondo) y cuántos golpes se reciben.
import { crearAzar } from '../js/nucleo/azar.js';
import { crearSimulacion } from '../juegos/carriles/simulacion.js';
import { PELIGRO } from '../juegos/carriles/balance.js';

const N = Number(process.argv[2]) || 40;
const cerca = (l) => l.reduce((m, o) => (o.z < m ? o.z : m), 999);
const apuntar = (s) => s.enemigos.reduce((m, o) => (o.z < m.z ? o : m), { z: 999, x: 0 }).x;
// Atiende el centro cuando el enemigo más cercano pasa de `alarma`; si no, va al cofre que más le conviene.
// Decide cada `reaccion` segundos, apunta con `error` y mueve el dedo a `rapidez` carriles por segundo, como una persona.
const listo = (alarma, reaccion, error, rapidez) => (s, m, azar) => {
  if (s.tiempo >= (m.t || 0)) {
    m.t = s.tiempo + reaccion * (0.7 + 0.6 * azar.n());
    const c = s.cofres.filter((o) => o.z > 3 && o.z < 75).sort((a, b) => a.vida / a.z - b.vida / b.z)[0];
    m.x = (cerca(s.enemigos) >= alarma && c ? c.x : apuntar(s)) + azar.entre(-error, error);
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
  console.log(nombre.padEnd(13), 'segundos', [0.1, 0.5, 0.9].map((p) => q(p).tiempo.toFixed(0)).join(' / '), '· oleada', q(0.5).oleada, '· puntos', q(0.5).puntos, '· arma', q(0.5).nivel + '+' + q(0.5).extra);
  if (nombre.startsWith('solo')) continue;
  const fila = (f) => presion.slice(1, 25).filter((p) => p.n >= N / 4).map((p) => String(f(p)).padStart(4)).join('');
  console.log('   cercanía', fila((p) => Math.max(0, p.z.reduce((a, b) => a + b, 0) / p.z.length).toFixed(0)), '\n   golpes  ', fila((p) => (p.golpes / p.n).toFixed(1)));
}
