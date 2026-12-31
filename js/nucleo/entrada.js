// Arrastre relativo con un dedo (o ratón) y flechas / A-D para probar en la PC.
export function crearEntrada(lienzo) {
  let dedo = null, xAntes = 0, arrastre = 0;
  const teclas = new Set();
  const ab = new AbortController();
  const op = { signal: ab.signal };
  lienzo.addEventListener('pointerdown', (e) => {
    if (dedo !== null) return;
    dedo = e.pointerId; xAntes = e.clientX;
    try { lienzo.setPointerCapture(dedo); } catch { /* el puntero ya no existe */ }
  }, op);
  lienzo.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dedo) return;
    arrastre += e.clientX - xAntes; xAntes = e.clientX;
  }, op);
  const soltar = (e) => { if (e.pointerId === dedo) dedo = null; };
  lienzo.addEventListener('pointerup', soltar, op);
  lienzo.addEventListener('pointercancel', soltar, op);
  window.addEventListener('keydown', (e) => teclas.add(e.key.toLowerCase()), op);
  window.addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()), op);
  window.addEventListener('blur', () => teclas.clear(), op);
  return {
    /** Píxeles arrastrados desde la última lectura. */
    tomarArrastre() { const a = arrastre; arrastre = 0; return a; },
    /** -1, 0 o 1 según las teclas. */
    direccion() {
      return (teclas.has('arrowright') || teclas.has('d') ? 1 : 0) - (teclas.has('arrowleft') || teclas.has('a') ? 1 : 0);
    },
    destruir() { ab.abort(); }
  };
}
