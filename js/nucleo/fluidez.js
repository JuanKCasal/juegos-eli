// Calidad de los juegos en 3D, y el contador de cuadros por segundo que se enciende en el menú.
// En «Automática»: si el teléfono no llega a unos 45 cuadros por segundo, baja la nitidez por pasos y al final quita las
// sombras; si después va sobrado, recupera un paso. El nivel se recuerda por juego. En las demás opciones queda fijo.
import { crearGuardado } from './guardado.js';

const NIVELES = [[2, true], [1.5, true], [1.5, false], [1.2, false], [1, false]]; // densidad de píxeles, sombras
export const CALIDADES = { auto: 'Automática', alta: 'Alta', media: 'Media', baja: 'Baja' };
const FIJAS = { alta: 0, media: 2, baja: 4 };
const LENTO = 1 / 45, SOBRADO = 1 / 55, SUBE = 20; // segundos seguidos por encima de 55 cuadros para recuperar un paso

/** Devuelve la función que se llama en cada cuadro de la partida; su `partida()` se llama al empezar otra.
    `inicial`: nivel si aún no hay uno guardado. `app`: de dónde se leen los ajustes «calidad» y «fps». */
export function crearFluidez(guardado, dibujo, pantalla, inicial = 0, app = crearGuardado('app')) {
  const calidad = app.leer('calidad', 'auto'), fija = Object.hasOwn(FIJAS, calidad) ? FIJAS[calidad] : null;
  let media = 1 / 60, espera = 3, bien = 0, puedeSubir = true, rebote = false;
  let nivel = fija ?? Math.min(NIVELES.length - 1, Math.max(0, Number(guardado.leer('fluidez', inicial)) || 0));
  function aplicar() { const [densidad, sombras] = NIVELES[nivel]; dibujo.sombras(sombras); pantalla.limitar(densidad); }
  function pasar(n) { nivel = n; espera = 3; media = 1 / 60; bien = 0; guardado.escribir('fluidez', nivel); aplicar(); }
  if (nivel) aplicar();

  let letrero = null, cuadros = 0, desde = 0;
  if (app.leer('fps', false)) { letrero = document.createElement('div'); letrero.id = 'cuadros'; pantalla.lienzo.after(letrero); }
  function contar() {
    const t = performance.now(), pasado = t - desde;
    if (pasado > 1500) { desde = t; cuadros = 0; return; } // venía de una pausa
    cuadros++;
    if (pasado >= 500) { letrero.textContent = `${Math.round(cuadros * 1000 / pasado)} cps · calidad ${NIVELES.length - nivel}/${NIVELES.length}`; desde = t; cuadros = 0; }
  }

  function cuidar(dt) {
    if (letrero) contar();
    if (fija !== null || !dt) return;
    media += (dt - media) * 0.03;
    if ((espera -= dt) > 0) return;
    if (media >= LENTO) { if (nivel < NIVELES.length - 1) { if (!puedeSubir) rebote = true; pasar(nivel + 1); } return; }
    bien = media < SOBRADO ? bien + dt : 0;
    // un solo paso por partida, y ninguno más si el anterior no aguantó: así no oscila
    if (bien >= SUBE && nivel > 0 && puedeSubir && !rebote) { puedeSubir = false; pasar(nivel - 1); }
  }
  cuidar.partida = () => { puedeSubir = true; bien = 0; };
  return cuidar;
}
