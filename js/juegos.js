// Registro de juegos. `cargar` se ejecuta al abrir el juego, no al abrir la app.
export const JUEGOS = [
  {
    id: 'carriles',
    nombre: 'Carriles',
    descripcion: 'Defiende el puente, mejora tu arma y reúne compañeros.',
    etiqueta: 'Prototipo',
    icono: '⚔️',
    cargar: () => import('../juegos/carriles/juego.js')
  }
];
