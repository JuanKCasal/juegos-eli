// Ajusta el lienzo a su caja. Densidad limitada a 2 para no gastar de más en pantallas muy finas;
// `limitar` la baja aún más si el teléfono no alcanza.
export function crearPantalla(lienzo, alCambiar) {
  const ctx = lienzo.getContext('2d', { alpha: false });
  let limite = 2;
  const p = { ctx, ancho: 0, alto: 0, densidad: 1, limitar(n) { limite = n; medir(); }, destruir: () => obs.disconnect() };
  function medir() {
    const r = lienzo.getBoundingClientRect();
    const d = p.densidad = Math.min(limite, window.devicePixelRatio || 1);
    p.ancho = Math.max(1, r.width);
    p.alto = Math.max(1, r.height);
    lienzo.width = Math.round(p.ancho * d);
    lienzo.height = Math.round(p.alto * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (alCambiar) alCambiar(p);
  }
  const obs = new ResizeObserver(medir);
  obs.observe(lienzo);
  medir();
  return p;
}
