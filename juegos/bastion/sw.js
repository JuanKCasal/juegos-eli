/* Service worker de «Bastión», aparte del de la app de Eli: deja el juego disponible sin conexión.
   Al publicar cambios: subir VERSION; archivos nuevos → ASSETS (también los de js/ que use).
   El origen se comparte con otras apps: aquí solo se tocan cachés que empiezan con PREFIJO. */
const VERSION = 'v0.3.1';
const PREFIJO = 'bastion-';
const CACHE = PREFIJO + VERSION;

const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'estilo.css',
  'inicio.js',
  'juego.js',
  'balance.js',
  'mapas.js',
  'hex.js',
  'simulacion.js',
  'modelos.js',
  'dibujo.js',
  'terreno.js',
  'iconos.js',
  'fuentes/grenze-latin-500-normal.woff2',
  'fuentes/grenze-latin-700-normal.woff2',
  'fuentes/grenze-gotisch-latin-700-normal.woff2',
  'iconos/icono-192.png',
  'iconos/icono-512.png',
  'iconos/icono-maskable-512.png',
  '../../js/lib/three.min.js',
  '../../js/arte/materiales.js',
  '../../js/arte/modelar.js',
  '../../js/arte/sprites.js',
  '../../js/nucleo/audio.js',
  '../../js/nucleo/azar.js',
  '../../js/nucleo/bucle.js',
  '../../js/nucleo/fluidez.js',
  '../../js/nucleo/guardado.js',
  '../../js/nucleo/musica.js',
  '../../js/nucleo/pantalla.js'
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
  event.respondWith(caches.open(CACHE).then(async (c) =>
    (await c.match(req.mode === 'navigate' ? 'index.html' : req, { ignoreSearch: true })) || fetch(req)));
});
