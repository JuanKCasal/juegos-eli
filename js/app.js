// Menú, ajustes, instalación y actualizaciones.
import { APP_VERSION } from './config.js';
import { JUEGOS } from './juegos.js';
import { crearGuardado } from './nucleo/guardado.js';
import { crearEntrada } from './nucleo/entrada.js';
import { crearAudio } from './nucleo/audio.js';
import { crearMusica } from './nucleo/musica.js';
import { CALIDADES } from './nucleo/fluidez.js';

const app = document.getElementById('app');
const ajustes = crearGuardado('app');
const SI = {}; // ajustes de sí o no, en memoria: se consultan decenas de veces por segundo
for (const k of ['sonido', 'musica', 'vibracion']) SI[k] = ajustes.leer(k, true) !== false;
const audio = crearAudio(() => SI.sonido, () => SI.sonido || SI.musica);
const musica = crearMusica(audio, () => SI.musica);
const vibrar = (p) => { if (SI.vibracion && navigator.vibrate) navigator.vibrate(p); };

const cambiar = (k) => { SI[k] = !SI[k]; ajustes.escribir(k, SI[k]); };

let actual = null;       // { juego, entrada } abierto
let abriendo = 0;        // descarta una carga si se cambió de pantalla antes de que terminara
let instalar = null;     // evento de instalación de Chrome
let actualizar = false;  // hay versión nueva al mando y esta página sigue con la anterior

const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

/* ---------- Pantallas ---------- */
/* La pantalla no se apaga mientras hay un juego abierto. El navegador suelta el bloqueo al ocultarse la página. */
let despierta = null, quiere = false;
async function mantener(si) {
  quiere = si;
  try {
    if (!si) { const d = despierta; despierta = null; await d?.release(); return; }
    if (despierta || document.hidden || !navigator.wakeLock) return;
    const d = await navigator.wakeLock.request('screen');
    if (!quiere || despierta) { await d.release(); return; } // se cerró el juego mientras se pedía
    despierta = d; d.addEventListener('release', () => { if (despierta === d) despierta = null; });
  } catch { /* sin permiso o con poca batería: se juega igual */ }
}

function cerrar() {
  abriendo++; mantener(false); musica.soltar();
  if (actual) { actual.juego.destruir(); actual.entrada.destruir(); actual = null; }
}

function ruta() {
  const m = /^#\/j\/([\w-]+)$/.exec(location.hash);
  const def = m && JUEGOS.find((j) => j.id === m[1]);
  if (def && actualizar) { location.reload(); return; } // entrar a un juego siempre con la versión nueva
  cerrar();
  if (def) abrir(def); else menu();
}

function menu() {
  app.className = 'menu';
  app.innerHTML = `
    <header><h1>Juegos de Eli</h1></header>
    <main>
      <nav class="juegos">${JUEGOS.map((j) => {
        const r = crearGuardado(j.id).leer(j.clave || 'record'), marca = r && j.record(r);
        return `<a class="ficha" href="#/j/${j.id}"><img src="icons/juegos/${j.id}.webp" alt="" width="384" height="384"><b>${j.nombre}</b>${marca ? `<small><span class="oculto">Récord: </span>${marca}</small>` : ''}</a>`;
      }).join('')}</nav>
      <div id="avisos"></div>
      <section class="ajustes">
        <label><input type="checkbox" data-op="sonido" ${SI.sonido ? 'checked' : ''}> Sonido</label>
        <label><input type="checkbox" data-op="musica" ${SI.musica ? 'checked' : ''}> Música</label>
        <label><input type="checkbox" data-op="vibracion" ${SI.vibracion ? 'checked' : ''}> Vibración</label>
        <label>Calidad gráfica <select data-op="calidad">${Object.entries(CALIDADES).map(([k, n]) => `<option value="${k}" ${ajustes.leer('calidad', 'auto') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label><input type="checkbox" data-op="fps" ${ajustes.leer('fps', false) ? 'checked' : ''}> Mostrar cuadros por segundo</label>
      </section>
    </main>
    <footer>Versión ${APP_VERSION}</footer>`;
  app.querySelectorAll('[data-op]').forEach((c) => { c.onchange = () => { const k = c.dataset.op, v = c.type === 'checkbox' ? c.checked : c.value; ajustes.escribir(k, v); if (k in SI) SI[k] = v; }; });
  avisos();
}

function avisos() {
  const el = document.getElementById('avisos');
  if (!el) return;
  el.innerHTML = (actualizar ? '<button type="button" class="boton" id="bActualizar">Hay una versión nueva: actualizar</button>' : '')
    + (instalar && !instalada() ? '<button type="button" class="boton suave" id="bInstalar">Instalar en el teléfono</button>' : '')
    + (esIOS && !instalada() ? '<p>Para instalar: Compartir → «Agregar a inicio».</p>' : '');
  const a = document.getElementById('bActualizar'), i = document.getElementById('bInstalar');
  if (a) a.onclick = () => location.reload();
  if (i) i.onclick = async () => { const e = instalar; instalar = null; e.prompt(); await e.userChoice; avisos(); };
}

async function abrir(def) {
  const turno = ++abriendo;
  app.className = 'jugando';
  app.innerHTML = '<canvas id="lienzo"></canvas><div id="capa"></div>';
  try {
    const { crear } = await def.cargar();
    if (turno !== abriendo) return;
    const lienzo = document.getElementById('lienzo');
    const entrada = crearEntrada(lienzo);
    const juego = crear({ lienzo, capa: document.getElementById('capa'), entrada, audio, musica, vibrar, guardado: crearGuardado(def.id), ajustes, opciones: SI, cambiar, salir });
    actual = { juego, entrada };
    // El gesto «atrás» de Android sale fácil al arrastrar cerca del borde: con esta entrada extra, solo pausa.
    if (history.state?.je !== 'juego') history.pushState({ je: 'juego' }, '');
    juego.iniciar(); mantener(true);
  } catch (e) {
    console.error(e);
    if (turno !== abriendo) return;
    app.innerHTML = '<div class="panel"><div class="tarjeta"><h2>No se pudo abrir el juego</h2><a class="boton" href="#/">Volver al menú</a></div></div>';
  }
}

function salir() { history.replaceState(null, '', '#/'); ruta(); }

window.addEventListener('popstate', () => {
  if (actual && location.hash.startsWith('#/j/') && history.state?.je !== 'juego') {
    // un juego con pantallas propias trae `atras`, que dice si había algo que cerrar; los demás pausan
    const { juego } = actual, sigue = juego.atras ? juego.atras() : juego.jugando && (juego.pausar(), true);
    if (sigue) history.pushState({ je: 'juego' }, ''); else salir();
  }
});
window.addEventListener('hashchange', ruta);
document.addEventListener('visibilitychange', () => { if (!actual) return; if (document.hidden) actual.juego.pausar(); else mantener(true); });
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); instalar = e; avisos(); });
window.addEventListener('appinstalled', () => { instalar = null; avisos(); });

/* ---------- Actualizaciones ----------
   La versión nueva se instala sola; la página nunca recarga en medio de una partida:
   avisa en el menú y se aplica al tocar el botón o al entrar a un juego. */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  let registro = null, ultima = 0, habia = !!navigator.serviceWorker.controller;
  const buscar = () => {
    if (!registro || Date.now() - ultima < 60000) return;
    ultima = Date.now();
    registro.update().catch(() => { /* sin conexión */ });
  };
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => { registro = r; buscar(); }).catch((e) => console.warn('SW', e));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) buscar(); });
  window.addEventListener('online', buscar);
  setInterval(buscar, 30 * 60000);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habia) { habia = true; return; } // primera instalación
    actualizar = true; avisos();
  });
}

ruta();
