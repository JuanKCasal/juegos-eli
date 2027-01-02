// Simulación de paso fijo (60 por segundo) y dibujo a la velocidad de la pantalla.
export function crearBucle({ paso, dibujar }) {
  const DT = 1 / 60;
  let id = 0, antes = 0, resto = 0;
  function cuadro(ahora) {
    id = requestAnimationFrame(cuadro);
    const t = Math.max(0, Math.min(0.1, (ahora - antes) / 1000)); // tras un tirón no intenta recuperar todo; el primer cuadro puede traer una hora anterior a iniciar()
    antes = ahora;
    resto += t;
    while (resto >= DT) { paso(DT); resto -= DT; }
    dibujar(t);
  }
  return {
    iniciar() { if (!id) { antes = performance.now(); resto = 0; id = requestAnimationFrame(cuadro); } },
    detener() { cancelAnimationFrame(id); id = 0; }
  };
}
