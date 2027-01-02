// Arranque de «Bastión» como página propia, separada de la app de Eli.
import { crear } from './juego.js';
import { crearGuardado } from '../../js/nucleo/guardado.js';
import { crearAudio } from '../../js/nucleo/audio.js';
import { crearMusica } from '../../js/nucleo/musica.js';
const guardado = crearGuardado('bastion'), SI = {};
for (const k of ['sonido', 'musica']) SI[k] = guardado.leer(k, true) !== false;
const audio = crearAudio(() => SI.sonido, () => SI.sonido || SI.musica), musica = crearMusica(audio, () => SI.musica);
const juego = crear({
  lienzo: document.getElementById('lienzo'), capa: document.getElementById('capa'), audio, musica, guardado,
  vibrar: (p) => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); },
  opciones: SI, cambiar(k) { SI[k] = !SI[k]; guardado.escribir(k, SI[k]); }
});
juego.iniciar();
let despierta = null;
const mantener = async () => { try { if (!document.hidden && !despierta) { despierta = await navigator.wakeLock?.request('screen'); despierta?.addEventListener('release', () => { despierta = null; }); } } catch { /* con poca batería no se puede: se juega igual */ } };
document.addEventListener('visibilitychange', () => { if (document.hidden) juego.pausar(); else mantener(); });
addEventListener('pointerdown', mantener, { once: true });
