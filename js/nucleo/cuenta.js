// Cuenta atrás (3, 2, 1) al volver de la pausa: el juego se ve, pero todavía no avanza.
// `decir` muestra cada número; `sonar` es opcional. Mientras `activa`, el juego no da pasos y dibuja con tiempo cero.
const PASO = 0.7; // segundos por número
export function crearCuenta(decir, sonar) {
  let falta = 0, dicho = 0;
  return {
    get activa() { return falta > 0; },
    iniciar() { falta = 3 * PASO; dicho = 0; },
    cortar() { falta = 0; },
    /** Se llama en cada paso; devuelve true mientras haya que esperar. */
    espera(dt) {
      if (falta <= 0) return false;
      const n = Math.ceil(falta / PASO - 1e-6);
      if (n !== dicho) { dicho = n; decir(String(n)); sonar?.(n); }
      if ((falta -= dt) > 0) return true;
      decir('¡Ya!'); return false;
    }
  };
}
