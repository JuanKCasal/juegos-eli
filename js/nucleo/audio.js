// Sonidos sintetizados: no hay archivos que descargar. El navegador exige un toque antes del primer sonido.
// `activo`: si los efectos están encendidos. `haceFalta`: si algo (efectos o música) va a sonar.
export function crearAudio(activo, haceFalta = activo) {
  let ac = null, salida = null;
  const ultimo = {};
  function despertar() {
    if (!haceFalta()) return;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        // limitador: muchos tonos a la vez no saturan el altavoz del teléfono
        const limite = ac.createDynamicsCompressor(); salida = ac.createGain(); salida.gain.value = 0.9;
        limite.threshold.value = -14; limite.knee.value = 8; limite.ratio.value = 12; limite.attack.value = 0.003; limite.release.value = 0.15;
        salida.connect(limite).connect(ac.destination);
      }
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
    o.connect(g).connect(salida);
    o.start(t); o.stop(t + dura);
  }
  /** contexto y salida: para la música, que suena por el mismo limitador. Nulos hasta el primer toque. */
  return { tono, get contexto() { return ac; }, get salida() { return salida; } };
}
