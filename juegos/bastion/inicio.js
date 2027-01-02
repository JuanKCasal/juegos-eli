// Arranque de «Bastión» como página propia, separada de la app de Eli.
import { crear } from './juego.js';
import { crearGuardado } from '../../js/nucleo/guardado.js';
import { crearAudio } from '../../js/nucleo/audio.js';
import { crearMusica } from '../../js/nucleo/musica.js';
const guardado = crearGuardado('bastion'), SI = {};
for (const k of ['sonido', 'musica']) SI[k] = guardado.leer(k, true) !== false;
const audio = crearAudio(() => SI.sonido, () => SI.sonido || SI.musica), musica = crearMusica(audio, () => SI.musica);
const app = { instalar: null, actualizar: false, async pedir() { const e = app.instalar; app.instalar = null; e?.prompt(); await e?.userChoice; juego.avisos(); } };
const juego = crear({
  app,
  lienzo: document.getElementById('lienzo'), capa: document.getElementById('capa'), audio, musica, guardado,
  vibrar: (p) => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); },
  opciones: SI, cambiar(k) { SI[k] = !SI[k]; guardado.escribir(k, SI[k]); }
});
juego.iniciar();
let despierta = null;
const mantener = async () => { try { if (!document.hidden && !despierta) { despierta = await navigator.wakeLock?.request('screen'); despierta?.addEventListener('release', () => { despierta = null; }); } } catch { /* con poca batería no se puede: se juega igual */ } };
document.addEventListener('visibilitychange', () => { if (document.hidden) juego.pausar(); else mantener(); });
addEventListener('pointerdown', mantener, { once: true });

/* ---------- Gesto «atrás»: cierra o pausa en vez de salir a mitad de una batalla ---------- */
let puesta = false;
const poner = () => { if (!puesta) { puesta = true; try { history.pushState({ bastion: 1 }, ''); } catch { /* dentro de otra página puede estar prohibido */ } } };
addEventListener('click', poner);
addEventListener('popstate', () => { puesta = false; if (juego.atras()) poner(); });

/* ---------- Instalación y versiones nuevas: se avisa en el mapa, nunca se recarga sola ---------- */
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); app.instalar = e; juego.avisos(); });
addEventListener('appinstalled', () => { app.instalar = null; juego.avisos(); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  let habia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia) { app.actualizar = true; juego.avisos(); } habia = true; });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { /* sin conexión */ }); });
  }).catch((e) => console.warn('SW', e));
}
