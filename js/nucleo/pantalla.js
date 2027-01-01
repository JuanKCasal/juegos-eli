// Ajusta el lienzo a su caja. Densidad limitada a 2 para no gastar de más en pantallas muy finas;
// `limitar` la baja aún más si el teléfono no alcanza.
// Con `plano: false` no pide contexto 2D: el juego dibuja en 3D y le da el tamaño al lienzo él mismo.
export function crearPantalla(lienzo, alCambiar, { plano = true } = {}) {
  const ctx = plano ? lienzo.getContext('2d', { alpha: false }) : null;
  let limite = 2;
  const p = { lienzo, ctx, ancho: 0, alto: 0, densidad: 1, limitar(n) { limite = n; medir(); }, destruir: () => obs.disconnect() };
  function medir() {
    const r = lienzo.getBoundingClientRect();
    const d = p.densidad = Math.min(limite, window.devicePixelRatio || 1);
    p.ancho = Math.max(1, r.width);
    p.alto = Math.max(1, r.height);
    if (ctx) {
      lienzo.width = Math.round(p.ancho * d);
      lienzo.height = Math.round(p.alto * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    if (alCambiar) alCambiar(p);
  }
  const obs = new ResizeObserver(medir);
  obs.observe(lienzo);
  medir();
  return p;
}
