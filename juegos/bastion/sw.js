/* «Bastión» ya no es una app aparte: este service worker reemplaza al anterior, borra solo sus cachés y se retira.
   No quitar el archivo: hay teléfonos que aún tienen instalado el anterior y lo buscan aquí. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('bastion-')).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
  );
});
