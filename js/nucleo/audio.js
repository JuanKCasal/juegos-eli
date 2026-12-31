// Sonidos sintetizados: no hay archivos que descargar. El navegador exige un toque antes del primer sonido.
export function crearAudio(activo) {
  let ac = null;
  const ultimo = {};
  function despertar() {
    if (!activo()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch { ac = null; }
  }
  window.addEventListener('pointerdown', despertar);
  window.addEventListener('keydown', despertar);
  /** Tono que va de f1 a f2. `clave` y `pausa` evitan que el mismo sonido se amontone. */
  function tono({ clave, f1, f2 = f1, dura = 0.1, volumen = 0.1, tipo = 'square', pausa = 0.05, espera = 0 }) {
    if (!ac || ac.state !== 'running' || !activo()) return;
    const t = ac.currentTime + espera;
    if (clave && t - (ultimo[clave] ?? -9) < pausa) return;
    if (clave) ultimo[clave] = t;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dura);
    g.gain.setValueAtTime(volumen, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    o.connect(g).connect(ac.destination);
    o.start(t); o.stop(t + dura);
  }
  return { tono };
}
