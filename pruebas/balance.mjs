// Juega muchas partidas sin pantalla con distintos estilos: node pruebas/balance.mjs [partidas]
import { crearAzar } from '../js/nucleo/azar.js';
import { crearSimulacion } from '../juegos/carriles/simulacion.js';

const N = Number(process.argv[2]) || 40;
const cerca = (l) => l.reduce((m, o) => (o.z < m ? o.z : m), 999);
// Atiende el centro cuando el enemigo más cercano pasa de `alarma`; si no, va al cofre más avanzado.
const listo = (alarma, reaccion) => (s, m) => {
  if (s.tiempo < (m.t || 0)) return m.x || 0;
  m.t = s.tiempo + reaccion;
  const c = s.cofres.filter((o) => o.z > 3 && o.z < 75).sort((a, b) => a.vida / a.z - b.vida / b.z)[0];
  if (cerca(s.enemigos) >= alarma && c) return (m.x = c.x);
  return (m.x = apuntar(s));
};
const apuntar = (s) => s.enemigos.reduce((m, o) => (o.z < m.z ? o : m), { z: 999, x: 0 }).x;
const estilos = {
  'solo centro': apuntar,
  'solo armas': () => -1,
  'solo compañeros': () => 1,
  'principiante': listo(60, 1.2),
  'normal': listo(45, 0.6),
  'experto': listo(32, 0.25)
};
for (const [nombre, decide] of Object.entries(estilos)) {
  const r = [];
  for (let k = 0; k < N; k++) {
    const s = crearSimulacion(crearAzar(k + 1)), m = {};
    while (!s.fin && s.tiempo < 900) { s.mover(decide(s, m) - s.meta); s.paso(1 / 60); s.tomarEventos(); }
    r.push(s);
  }
  r.sort((a, b) => a.tiempo - b.tiempo);
  const q = (p) => r[Math.floor((N - 1) * p)];
  console.log(nombre.padEnd(17), 'segundos', [0.1, 0.5, 0.9].map((p) => q(p).tiempo.toFixed(0)).join(' / '), '· oleada', q(0.5).oleada, '· puntos', q(0.5).puntos, '· arma', q(0.5).nivel + '+' + q(0.5).extra);
}
