// Prueba en Chromium con tamaño de celular: node pruebas/navegador.cjs [carpeta-para-capturas]
// Requiere Playwright (npm i -g playwright) y levanta su propio servidor. El juego de zombis tiene la suya: navegador-zombis.cjs
const { chromium, devices } = require('playwright');
const path = require('path'), { servir } = require('./servidor.cjs');
const salida = process.argv[2];
// deja la partida a mano solo en la copia que recibe la prueba
const srv = servir((f, b) => (f.endsWith(path.join('carriles', 'juego.js')) ? String(b).replace('  return {\n    iniciar: portada', '  window.carriles = { get s() { return s; }, get dibujo() { return dibujo; } };\n$&') : b));
const ok = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };

(async () => {
  const url = await srv.url;
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }) /* 3D por programa: sirve sin tarjeta gráfica */;
  const ctx = await nav.newContext({ ...devices['Pixel 7'] });
  const p = await ctx.newPage(), errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  const foto = async (n) => { if (salida) await p.screenshot({ path: path.join(salida, n + '.png') }); };
  await p.goto(url);
  // calidad mínima, porque aquí no hay tarjeta gráfica; y datos de «Zombis», que este juego solo debe leer
  const deZombis = { 'je:zombis:aspecto': JSON.stringify({ v: 2, piel: 2, gorro: 'vikingo', colorGorro: 1, mascota: 'perro' }), 'je:zombis:armario': JSON.stringify([{ v: 2, gorro: 'chef' }]), 'je:zombis:progreso': '{"v":2,"monedas":77}' };
  await p.evaluate((z) => { localStorage.setItem('fm:rec:1', 'ajeno'); localStorage.setItem('je:carriles:fluidez', '4'); for (const k in z) localStorage.setItem(k, z[k]); }, deZombis);
  await p.evaluate(() => caches.open('formularios-merex-prueba'));
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  await foto('menu');
  await ctx.setOffline(true); srv.closeAllConnections();
  await p.reload();
  await p.click('[href="#/j/carriles"]');
  await p.waitForSelector('#cJugar'); await p.waitForTimeout(1500); await foto('portada');
  ok(await p.evaluate(() => window.carriles.dibujo.info.triangles > 5000), 'la portada se dibuja en 3D');
  await p.click('#cJugar'); await p.waitForFunction(() => window.carriles.s.tiempo > 1.5);
  const caja = await p.locator('#lienzo').boundingBox(), y = caja.height * 0.8;
  await p.mouse.move(200, y); await p.mouse.down(); await p.mouse.move(90, y, { steps: 5 });
  await p.waitForFunction(() => window.carriles.s.puntos > 0, null, { timeout: 60000 }); await p.waitForTimeout(300); await foto('juego');
  ok(Number(await p.textContent('#cPuntos')) > 0, 'sin conexión: abre, se mueve al carril de armas y puntúa');
  await p.mouse.up();
  await p.goBack(); await p.waitForTimeout(200);
  ok(await p.isVisible('#cSeguir'), '«atrás» durante la partida pausa'); await foto('pausa');
  await p.click('#cSeguir');
  // cinco mundos: se adelanta la partida dibujando un cuadro por segundo
  const mundos = await p.evaluate(() => { const { s, dibujo } = window.carriles, v = new Set(); for (let i = 1; s.tiempo < 250; i++) { s.vidas = 3; s.companeros = Math.max(s.companeros, 4); s.paso(1 / 60); for (const o of s.enemigos) if (o.z < 20) o.vida = Math.min(o.vida, 1); s.mover(-s.meta); for (const e of s.tomarEventos()) dibujo.evento(e, s); if (i % 60 === 0) dibujo.dibujar(s, 1, true); v.add(s.mundo); } return [...v].join(); });
  ok(mundos.startsWith('0,1,2,3'), 'al irse cada jefe cambia el mundo: ' + mundos); await p.waitForTimeout(800); await foto('mundo');
  await p.evaluate(() => { const { s } = window.carriles; s.vidas = 1; s.companeros = 0; });
  await p.waitForSelector('#cOtra', { timeout: 90000 }); await foto('fin');
  ok(!!(await p.evaluate(() => localStorage.getItem('je:carriles:record'))), 'al perder guarda el récord');
  ok(await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('je:carriles:record')), { s } = window.carriles; return r.cruzados === s.cruzados && r.cruzados >= 4 && r.bajas === s.bajas; }) && /mundos cruzados/.test(await p.textContent('#cPanel')), 'el final muestra zombis, mundos y arma, y guarda la mejor marca');
  await p.click('#cOtra'); await p.waitForTimeout(400);
  ok(await p.isHidden('#cPanel'), '«Otra vez» reinicia');
  await ctx.setOffline(false);
  srv.version = '9.9.9';
  await p.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  await p.waitForFunction(async () => (await caches.keys()).join() .includes('9.9.9') && !(await caches.keys()).some((k) => k.startsWith('juegos-eli-v0')));
  ok(await p.isVisible('#cPausa'), 'una versión nueva no corta la partida');
  await p.click('#cPausa'); await p.click('#cSalir');
  ok(await p.isVisible('#bActualizar'), 'el menú avisa la versión nueva');
  await p.click('#bActualizar');
  await p.waitForFunction(() => document.querySelector('footer')?.textContent.includes('9.9.9'));
  ok(true, 'al actualizar queda la versión nueva');
  ok(await p.evaluate(async () => localStorage.getItem('fm:rec:1') === 'ajeno' && caches.has('formularios-merex-prueba')), 'no toca datos de otras apps');
  ok(await p.evaluate((z) => Object.keys(z).every((k) => localStorage.getItem(k) === z[k]), deZombis), 'no cambia el personaje ni el progreso de «Zombis»');
  // calidad gráfica y contador de cuadros
  for (const [calidad, densidad, fps] of [['alta', 2, true], ['media', 1.5, false], ['baja', 1, true], ['auto', 1, false]]) { // en automática manda el nivel guardado, que aquí es el mínimo
    await p.goto(url + '#/'); await p.waitForSelector('[data-op="calidad"]'); await p.selectOption('[data-op="calidad"]', calidad); await p.setChecked('[data-op="fps"]', fps); if (calidad === 'alta') await foto('ajustes');
    await p.click('[href="#/j/carriles"]'); await p.waitForSelector('#cJugar');
    const d = await p.evaluate(() => { const l = document.querySelector('#lienzo'); return l.width / l.clientWidth; });
    await p.click('#cJugar'); if (fps) await p.waitForFunction(() => /^\d+ cps/.test(document.querySelector('#cuadros')?.textContent || ''), null, { timeout: 30000 }); else await p.waitForTimeout(700);
    ok(Math.abs(d - densidad) < 0.02 && (await p.locator('#cuadros').count() === 1) === fps, `calidad ${calidad}: densidad ${d.toFixed(2)}, contador ${fps ? 'visible' : 'apagado'}`); if (calidad === 'baja') await foto('contador');
    await p.click('#cPausa'); await p.click('#cSalir');
  }
  ok(!errores.length, 'sin errores de consola ' + errores.join(' | '));
  await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
