/* Service worker: deja los juegos disponibles sin conexión.
   Al publicar cambios: subir VERSION (y APP_VERSION en js/config.js); archivos nuevos → ASSETS.
   El origen se comparte con otras apps: aquí solo se tocan cachés que empiezan con PREFIJO. */
const VERSION = 'v0.13.0';
const PREFIJO = 'juegos-eli-';
const CACHE = PREFIJO + VERSION;

const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/app.js',
  'js/config.js',
  'js/juegos.js',
  'js/lib/three.min.js',
  'js/nucleo/audio.js',
  'js/nucleo/azar.js',
  'js/nucleo/bucle.js',
  'js/nucleo/cuenta.js',
  'js/nucleo/entrada.js',
  'js/nucleo/fluidez.js',
  'js/nucleo/guardado.js',
  'js/nucleo/musica.js',
  'js/nucleo/pantalla.js',
  'juegos/carriles/juego.js',
  'juegos/carriles/simulacion.js',
  'juegos/carriles/dibujo.js',
  'juegos/carriles/balance.js',
  'juegos/carriles/piso.js',
  'juegos/carriles/modelos.js',
  'juegos/carriles/estilo.css',
  'juegos/zombis/juego.js',
  'juegos/zombis/simulacion.js',
  'juegos/zombis/dibujo.js',
  'js/arte/personaje.js',
  'js/arte/modelar.js',
  'js/arte/materiales.js',
  'js/arte/figuras.js',
  'js/arte/objetos.js',
  'js/arte/sprites.js',
  'js/arte/escenario.js',
  'js/arte/iconos.js',
  'juegos/zombis/balance.js',
  'js/arte/mundos.js',
  'js/arte/jefes.js',
  'juegos/zombis/trucos.js',
  'juegos/zombis/logros.js',
  'juegos/zombis/estilo.css',
  'juegos/refugio/juego.js',
  'juegos/refugio/simulacion.js',
  'juegos/refugio/dibujo.js',
  'juegos/refugio/balance.js',
  'juegos/refugio/piso.js',
  'juegos/refugio/modelos.js',
  'juegos/refugio/estilo.css',
  'juegos/bastion/estilo.css',
  'juegos/bastion/juego.js',
  'juegos/bastion/balance.js',
  'juegos/bastion/mapas.js',
  'juegos/bastion/hex.js',
  'juegos/bastion/simulacion.js',
  'juegos/bastion/modelos.js',
  'juegos/bastion/torres.js',
  'juegos/bastion/gente.js',
  'juegos/bastion/paisaje.js',
  'juegos/bastion/taller.js',
  'juegos/bastion/tramas.js',
  'juegos/bastion/dibujo.js',
  'juegos/bastion/terreno.js',
  'juegos/bastion/iconos.js',
  'juegos/bastion/fuentes/grenze-latin-500-normal.woff2',
  'juegos/bastion/fuentes/grenze-latin-700-normal.woff2',
  'juegos/bastion/fuentes/grenze-gotisch-latin-700-normal.woff2',
  'icons/juegos/zombis.webp',
  'icons/juegos/carriles.webp',
  'icons/juegos/refugio.webp',
  'icons/juegos/bastion.webp',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png'
];

self.addEventListener('install', (event) => {
  // cache: 'reload' evita instalar archivos viejos de la caché HTTP (GitHub Pages la deja 10 min)
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIJO) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname === self.location.pathname) return;
  // «Bastión» tuvo página propia hasta la v0.12.0: su dirección vieja lleva al juego dentro de la app
  if (req.mode === 'navigate' && url.pathname.includes('/juegos/bastion/')) { event.respondWith(Response.redirect(self.registration.scope + '#/j/bastion')); return; }
  event.respondWith(caches.open(CACHE).then(async (c) =>
    (await c.match(req.mode === 'navigate' ? 'index.html' : req, { ignoreSearch: true })) || fetch(req)));
});
