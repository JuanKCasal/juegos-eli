// Trucos de «Zombis» (solo datos). Mientras el modo está encendido se juega con una copia aparte del progreso:
// monedas, récords, mundos y taller de verdad no se tocan.
export const TRUCOS = {
  inmortal:  { nombre: 'Vida infinita', texto: 'Nada te hace daño', icono: 't_vida' },
  golpe:     { nombre: 'Golpe demoledor', texto: 'Pegas 10 veces más fuerte', icono: 't_fuerza' },
  arsenal:   { nombre: 'Arsenal completo', texto: 'Las siete armas, ya evolucionadas', icono: 'refresco' },
  veloz:     { nombre: 'Súper velocidad', texto: 'Corres casi al doble', icono: 't_velocidad' },
  lentos:    { nombre: 'Zombis con sueño', texto: 'La horda camina a menos de la mitad', icono: 'zombi' },
  iman:      { nombre: 'Imán gigante', texto: 'Recoges todo lo que se ve', icono: 't_iman' },
  xp:        { nombre: 'Aprendizaje exprés', texto: 'Cinco veces más experiencia', icono: 't_saber' },
  taller:    { nombre: 'Taller al máximo', texto: 'Todas las mejoras compradas', icono: 't_armadura' },
  cambios:   { nombre: 'Dado infinito', texto: 'Cambia las opciones cuando quieras', icono: 't_cambios' }
};
export const FUERZA = { golpe: 10, veloz: 1.8, lentos: 0.4, iman: 12, xp: 5 };
/** Botones que actúan al momento, solo durante la partida. */
export const ACCIONES = { nivel: 'Subir un nivel', jefe: 'Llamar al jefe', bomba: 'Barrer la pantalla' };
/** Deja solo valores conocidos en lo leído del teléfono. */
export function revisarTrucos(t) {
  const r = { v: 1, modo: t?.modo === true };
  for (const id in TRUCOS) r[id] = t?.[id] === true;
  return r;
}
