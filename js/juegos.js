// Registro de juegos. `cargar` se ejecuta al abrir el juego, no al abrir la app.
// El icono de la portada es icons/juegos/<id>.webp; se dibuja con pruebas/iconos.cjs.
// `record` convierte lo guardado en `clave` (por defecto, «record») en el texto bajo el nombre.
export const JUEGOS = [
  {
    id: 'zombis',
    nombre: 'Zombis: último recreo',
    record: (r) => `${Math.floor(r.segundos / 60)}:${String(r.segundos % 60).padStart(2, '0')} · ${Number(r.bajas)} zombis`,
    cargar: () => import('../juegos/zombis/juego.js')
  },
  {
    id: 'carriles',
    nombre: 'Carriles',
    record: (r) => `${Number(r.puntos)} · oleada ${Number(r.oleada)}`,
    cargar: () => import('../juegos/carriles/juego.js')
  },
  {
    id: 'refugio',
    nombre: 'El refugio',
    record: (r) => `base ${Number(r.base)} · ${Number(r.parte)} %`,
    cargar: () => import('../juegos/refugio/juego.js')
  },
  {
    id: 'bastion',
    nombre: 'Bastión',
    clave: 'progreso',
    record: (r) => { const n = Object.values(r.estrellas || {}).reduce((a, b) => a + Number(b), 0); return n ? `${n} de 45 estrellas` : ''; },
    cargar: () => import('../juegos/bastion/juego.js')
  }
];
