// Un dedo (o ratón): arrastre relativo o palanca. En la PC, flechas o WASD.
const RADIO = 52; // recorrido de la palanca, en píxeles
export function crearEntrada(lienzo) {
  let dedo = null, xAntes = 0, arrastre = 0;
  const palanca = { activa: false, radio: RADIO, x0: 0, y0: 0, dx: 0, dy: 0 };
  const teclas = new Set();
  const ab = new AbortController();
  const op = { signal: ab.signal };
  lienzo.addEventListener('pointerdown', (e) => {
    if (dedo !== null) return;
    dedo = e.pointerId; xAntes = e.clientX;
    const r = lienzo.getBoundingClientRect();
    palanca.activa = true; palanca.x0 = e.clientX - r.left; palanca.y0 = e.clientY - r.top; palanca.dx = palanca.dy = 0;
    try { lienzo.setPointerCapture(dedo); } catch { /* el puntero ya no existe */ }
  }, op);
  lienzo.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dedo) return;
    arrastre += e.clientX - xAntes; xAntes = e.clientX;
    const r = lienzo.getBoundingClientRect(), a = e.clientX - r.left - palanca.x0, b = e.clientY - r.top - palanca.y0, l = Math.hypot(a, b), k = Math.max(RADIO, l);
    palanca.dx = a / k; palanca.dy = b / k;
    // si el dedo se aleja, la base lo sigue: así el cambio de dirección responde enseguida
    if (l > RADIO) { palanca.x0 += a * (1 - RADIO / l); palanca.y0 += b * (1 - RADIO / l); }
  }, op);
  const soltar = (e) => { if (e.pointerId === dedo) { dedo = null; palanca.activa = false; palanca.dx = palanca.dy = 0; } };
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
    /** Palanca bajo el dedo: base (x0, y0) en píxeles del lienzo y dirección (dx, dy) de largo 0 a 1. */
    palanca,
    /** Dirección [x, y] que piden la palanca o el teclado, de largo 0 a 1. */
    rumbo() {
      if (palanca.activa) return [palanca.dx, palanca.dy];
      const x = this.direccion(), y = (teclas.has('arrowdown') || teclas.has('s') ? 1 : 0) - (teclas.has('arrowup') || teclas.has('w') ? 1 : 0);
      return x && y ? [x * Math.SQRT1_2, y * Math.SQRT1_2] : [x, y];
    },
    destruir() { ab.abort(); }
  };
}
