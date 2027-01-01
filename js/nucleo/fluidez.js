// Para juegos en 3D: si el teléfono no llega a unos 45 cuadros por segundo, baja la nitidez por pasos y al final
// quita las sombras. El nivel elegido se recuerda para la próxima partida.
const NIVELES = [[2, true], [1.5, true], [1.5, false], [1.2, false], [1, false]]; // densidad de píxeles, sombras

/** Devuelve la función que se llama en cada cuadro de la partida. `inicial`: nivel si aún no hay uno guardado. */
export function crearFluidez(guardado, dibujo, pantalla, inicial = 0) {
  let media = 1 / 60, espera = 3, nivel = Math.min(NIVELES.length - 1, Math.max(0, Number(guardado.leer('fluidez', inicial)) || 0));
  function aplicar() { const [densidad, sombras] = NIVELES[nivel]; dibujo.sombras(sombras); pantalla.limitar(densidad); }
  if (nivel) aplicar();
  return (dt) => {
    media += (dt - media) * 0.03;
    if ((espera -= dt) > 0 || media < 0.0222 || nivel >= NIVELES.length - 1) return;
    nivel++; espera = 3; media = 1 / 60; guardado.escribir('fluidez', nivel); aplicar();
  };
}
