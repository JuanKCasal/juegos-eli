// Logros de «Zombis» (solo datos). Cada uno paga una vez; con trucos no se ganan. Se guardan en `progreso.logros`.
// listo: se mira durante la partida. Los demás los da `juego.js` cuando ocurren.
import { MUNDOS, ZOMBIS, NIVEL_ARMA } from './balance.js';

const evos = (s) => s.armas.filter((a) => a.nivel > NIVEL_ARMA).length;
const nombreJefe = (m) => ZOMBIS[m.jefes.at(-1).tipo].jefe;
export const LOGROS = {
  ...Object.fromEntries(MUNDOS.map((m, i) => [m.id, {
    nombre: nombreJefe(m).replace(/^(El|La) /, ''), texto: `Vence ${/^El /.test(nombreJefe(m)) ? 'al ' + nombreJefe(m).slice(3) : 'a ' + nombreJefe(m)}`, icono: 'zombi', premio: 40 + i * 30, listo: (s) => s.victoria && s.mundo === i
  }])),
  ...Object.fromEntries(MUNDOS.map((m, i) => ['p_' + m.id, {
    nombre: `Pesadilla: ${m.nombre}`, texto: 'Supera este mundo en modo pesadilla', icono: 'zombi', premio: 80 + i * 40, listo: (s) => s.pesadilla && s.victoria && s.mundo === i
  }])),
  evo: { nombre: 'Mutación', texto: 'Evoluciona un arma', icono: 'nieve', premio: 30, listo: (s) => evos(s) >= 1 },
  evos: { nombre: 'Laboratorio propio', texto: 'Evoluciona tres armas en una partida', icono: 'refresco', premio: 100, listo: (s) => evos(s) >= 3 },
  diez: { nombre: 'Recreo eterno', texto: 'Aguanta 10 minutos', icono: 't_velocidad', premio: 120, listo: (s) => s.tiempo >= 600 },
  mil: { nombre: 'Limpieza general', texto: 'Vence a 1.000 zombis en una partida', icono: 'sarten', premio: 60, listo: (s) => s.bajas >= 1000 },
  nivel: { nombre: 'Alumno destacado', texto: 'Llega al nivel 30', icono: 't_saber', premio: 80, listo: (s) => s.nivel >= 30 },
  intacto: { nombre: 'Ni un rasguño', texto: 'Vence a un minijefe sin recibir golpes en la pelea', icono: 't_armadura', premio: 60 },
  taller: { nombre: 'Cliente frecuente', texto: 'Lleva una mejora del taller al máximo', icono: 't_fuerza', premio: 50 }
};
