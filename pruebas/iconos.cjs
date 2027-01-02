// Dibuja los iconos de la portada con las figuras de los propios juegos: node pruebas/iconos.cjs [id]
// Guarda icons/juegos/<id>.webp. Para un juego nuevo, sumar su escena en ESCENAS. Requiere Playwright.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { servir } = require('./servidor.cjs');
(async () => {
  const srv = servir(), url = await srv.url, nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await nav.newPage(); p.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1; });
  await p.route('**/vacio.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html>' })); await p.goto(url + 'vacio.html');
  const fotos = await p.evaluate(async () => {
    const T = await import('/js/lib/three.min.js'), { materialFigura, materialSombra, crearCopias } = await import('/js/arte/materiales.js');
    const F = await import('/js/arte/figuras.js'), P = await import('/js/arte/personaje.js'), O = await import('/js/arte/objetos.js');
    const C = await import('/juegos/carriles/modelos.js'), R = await import('/juegos/refugio/modelos.js'), B = await import('/juegos/bastion/modelos.js'), { crearTramas } = await import('/juegos/bastion/tramas.js');
    // cada figura: [geometría, x, y, z, giro, escala, pose]; mira: [alto al que apunta, ancho que abarca, cuánto sube la cámara]
    const ESCENAS = {
      zombis: { fondo: ['#ffb23e', '#e2563a'], piso: '#8a4a3a', mira: [60, 108, 0.1], f: [[F.persona(P.VECINOS[2], { zombi: true }), 0, 0, 20, 0.3, 1, { fase: 1.2, marcha: 0.5 }], [F.persona(P.VECINOS[0], { zombi: true }), -42, 0, -34, 0.5, 0.95, { fase: 3, marcha: 0.6 }], [F.persona(P.VECINOS[3], { zombi: true }), 42, 0, -34, -0.1, 0.95, { fase: 5, marcha: 0.6 }]] },
      carriles: { fondo: ['#7fd4ff', '#2f78d8'], piso: '#4a5a86', mira: [50, 118, 0.22], f: [[F.persona(P.INICIAL), -16, 0, 30, 0.45, 1, { fase: 1.4, marcha: 0.9 }], [C.bola(3), 34, 42, -34, 0.4, 1.05]] },
      refugio: { fondo: ['#b6ec7a', '#3f9d5a'], piso: '#5f9a48', mira: [32, 140, 0.45], f: [[R.ESTACION.corral(), 6, 0, -14, -0.35, 1], [F.gallina(), -24, 0, 50, 0.5, 1.7]] },
      bastion: { tramas: true, fondo: ['#6f8cf0', '#2a2f6e'], piso: '#4f7a4a', mira: [66, 176, 0.3], f: [[B.PAISAJE.castillo(), 0, 0, 0, 0.5, 1]] }
    };
    const N = 384, lienzo = document.createElement('canvas'), r = new T.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(N, N, false); r.shadowMap.enabled = true;
    const sale = {};
    for (const [id, e] of Object.entries(ESCENAS)) {
      const s = new T.Scene(), sol = new T.DirectionalLight('#fff1d8', 2.9), mat = materialFigura(e.tramas ? { borde: 0.35, tramas: crearTramas() } : {}), som = materialSombra(), [alto, ancho, sube] = e.mira;
      sol.position.set(-90, 190, 150); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, far: 600 }); s.add(sol, new T.HemisphereLight('#eaf2ff', '#8a6a5a', 1.7));
      const piso = new T.Mesh(new T.PlaneGeometry(ancho * 4, ancho * 1.6), new T.MeshLambertMaterial({ color: e.piso })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; s.add(piso);
      for (const [g, x, y, z, giro, k, pose] of e.f) { const c = crearCopias(g, mat, som, 1).agregar(s); c.malla.receiveShadow = true; c.poner(x, y, z, giro, k, pose); c.listo(); }
      const cam = new T.PerspectiveCamera(24, 1, 10, 2000), lejos = ancho / 2 / Math.tan(12 * Math.PI / 180); cam.position.set(0, alto + Math.sin(sube) * lejos, Math.cos(sube) * lejos); cam.lookAt(0, alto, 0); r.render(s, cam);
      const d = document.createElement('canvas'); d.width = d.height = N; const x = d.getContext('2d'), g = x.createRadialGradient(N * 0.5, N * 0.36, 10, N * 0.5, N * 0.5, N * 0.72); g.addColorStop(0, e.fondo[0]); g.addColorStop(1, e.fondo[1]); x.fillStyle = g; x.fillRect(0, 0, N, N); x.drawImage(lienzo, 0, 0);
      sale[id] = d.toDataURL('image/webp', 0.88);
    }
    return sale;
  });
  for (const [id, d] of Object.entries(fotos)) { if (process.argv[2] && process.argv[2] !== id) continue; const f = path.join(__dirname, '..', 'icons', 'juegos', id + '.webp'); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log(id, fs.statSync(f).size); }
  await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
