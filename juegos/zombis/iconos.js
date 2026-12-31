// Iconos del juego: son los mismos objetos en 3D, retratados una vez en una sola imagen que usa todo el HTML.
import { NOMBRES_ICONOS } from './objetos.js';

const COLUMNAS = 6, FILAS = Math.ceil(NOMBRES_ICONOS.length / COLUMNAS);
let direccion = null;
/** Prepara la imagen (una vez por visita) y la deja en la variable CSS --z-iconos. */
export function prepararIconos(dibujo) {
  if (direccion) return;
  direccion = 'pendiente';
  dibujo.iconos(NOMBRES_ICONOS, COLUMNAS).toBlob((b) => { direccion = URL.createObjectURL(b); document.documentElement.style.setProperty('--z-iconos', `url(${direccion})`); });
}
/** El texto que lo acompaña ya lo nombra, por eso va oculto a los lectores de pantalla. */
export function icono(id) {
  const i = NOMBRES_ICONOS.indexOf(id);
  return `<i class="z-ico" aria-hidden="true" style="background-position:${(i % COLUMNAS) / (COLUMNAS - 1) * 100}% ${Math.floor(i / COLUMNAS) / Math.max(1, FILAS - 1) * 100}%"></i>`;
}
export const TAMANO_ICONOS = `${COLUMNAS * 100}% ${FILAS * 100}%`;
