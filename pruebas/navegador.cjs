// Prueba en Chromium con tamaño de celular: node pruebas/navegador.cjs [carpeta-para-capturas]
// Requiere Playwright (npm i -g playwright) y levanta su propio servidor.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), salida = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
let version = null; // si tiene valor, el servidor simula que se publicó esa versión
const srv = http.createServer((q, r) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f);
  if (version && /sw\.js$|config\.js$/.test(f)) b = Buffer.from(String(b).replace(/(v?)\d+\.\d+\.\d+/, `$1${version}`));
  r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'text/plain' }); r.end(b);
});
const ok = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };

(async () => {
  await new Promise((r) => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`;
  const nav = await chromium.launch();
  const ctx = await nav.newContext({ ...devices['Pixel 7'] });
  const p = await ctx.newPage(), errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  const foto = async (n) => { if (salida) await p.screenshot({ path: path.join(salida, n + '.png') }); };
  await p.goto(url);
  await p.evaluate(() => localStorage.setItem('fm:rec:1', 'ajeno'));
  await p.evaluate(() => caches.open('formularios-merex-prueba'));
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  await foto('menu');
  await ctx.setOffline(true); srv.closeAllConnections();
  await p.reload();
  await p.click('.ficha');
  await p.waitForSelector('#cPausa');
  await p.waitForTimeout(2500);
  const caja = await p.locator('#lienzo').boundingBox(), y = caja.height * 0.8;
  await p.mouse.move(200, y); await p.mouse.down(); await p.mouse.move(90, y, { steps: 5 });
  await p.waitForTimeout(4500); await foto('juego');
  ok(Number(await p.textContent('#cPuntos')) > 0, 'sin conexión: abre, se mueve al carril de armas y puntúa');
  await p.mouse.up();
  await p.goBack(); await p.waitForTimeout(200);
  ok(await p.isVisible('#cSeguir'), '«atrás» durante la partida pausa'); await foto('pausa');
  await p.click('#cSeguir');
  await p.waitForSelector('#cOtra', { timeout: 60000 }); await foto('fin');
  ok(!!(await p.evaluate(() => localStorage.getItem('je:carriles:record'))), 'al perder guarda el récord');
  await p.click('#cOtra'); await p.waitForTimeout(400);
  ok(await p.isHidden('#cPanel'), '«Otra vez» reinicia');
  await ctx.setOffline(false);
  version = '9.9.9';
  await p.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  await p.waitForFunction(async () => (await caches.keys()).join() .includes('9.9.9') && !(await caches.keys()).some((k) => k.startsWith('juegos-eli-v0')));
  ok(await p.isVisible('#cPausa'), 'una versión nueva no corta la partida');
  await p.click('#cPausa'); await p.click('#cSalir');
  ok(await p.isVisible('#bActualizar'), 'el menú avisa la versión nueva');
  await p.click('#bActualizar');
  await p.waitForFunction(() => document.querySelector('footer')?.textContent.includes('9.9.9'));
  ok(true, 'al actualizar queda la versión nueva');
  ok(await p.evaluate(async () => localStorage.getItem('fm:rec:1') === 'ajeno' && caches.has('formularios-merex-prueba')), 'no toca datos de otras apps');
  ok(!errores.length, 'sin errores de consola ' + errores.join(' | '));
  await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
