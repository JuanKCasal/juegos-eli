// Registro de juegos. `cargar` se ejecuta al abrir el juego, no al abrir la app.
// `record` (opcional) convierte el récord guardado en el texto de la ficha.
export const JUEGOS = [
  {
    id: 'zombis',
    nombre: 'Zombis: último recreo',
    descripcion: 'El mundo se acabó y suena el timbre: arma tu personaje, vence a los jefes y abre cinco mundos.',
    icono: '🧟',
    record: (r) => `${Math.floor(r.segundos / 60)}:${String(r.segundos % 60).padStart(2, '0')} · ${Number(r.bajas)} zombis`,
    cargar: () => import('../juegos/zombis/juego.js')
  },
  {
    id: 'carriles',
    nombre: 'Carriles',
    descripcion: 'Defiende el puente con tu personaje: consigue armas, suma amigos y cruza cinco mundos.',
    icono: '🌉',
    cargar: () => import('../juegos/carriles/juego.js')
  },
  {
    id: 'refugio',
    nombre: 'El refugio',
    descripcion: 'Junta, cocina y vende para levantar tu base. Suma ayudantes, abre zonas y frena a los zombis.',
    icono: '🏕️',
    record: (r) => `base ${Number(r.base)} · ${Number(r.parte)} %`,
    cargar: () => import('../juegos/refugio/juego.js')
  }
];
