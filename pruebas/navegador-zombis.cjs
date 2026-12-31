// Prueba de «zombis» en Chromium con tamaño de celular: node pruebas/navegador-zombis.cjs [carpeta-para-capturas]
// Adelanta la partida desde dentro para llegar rápido a la horda, al jefe final y a la derrota.
const { chromium, devices } = require('playwright');
const path = require('path'), { servir } = require('./servidor.cjs');
const salida = process.argv[2];
// deja la partida a mano solo en la copia que recibe la prueba
const srv = servir((f, b) => (f.endsWith(path.join('zombis', 'juego.js')) ? String(b).replace('  return {\n    iniciar: inicio', '  window.zombis = { get s() { return s; } };\n$&') : b));
const ok = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };

(async () => {
  const url = await srv.url, nav = await chromium.launch();
  const ctx = await nav.newContext({ ...devices['Pixel 7'] }), p = await ctx.newPage(), errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  const foto = async (n) => { if (salida) await p.screenshot({ path: path.join(salida, n + '.png') }); };
  const leer = (k) => p.evaluate((c) => JSON.parse(localStorage.getItem('je:zombis:' + c)), k);
  const adelantar = (seg) => p.evaluate((n) => { const s = window.zombis.s; for (let i = 0; i < n * 60; i++) { s.vida = s.v.vida; if (s.opciones) s.elegir(0); else s.paso(1 / 60); s.tomarEventos(); } }, seg);
  await p.goto(url);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  await foto('z0-menu');
  await ctx.setOffline(true); srv.closeAllConnections();
  await p.reload();
  await p.click('[href="#/j/zombis"]'); await p.waitForSelector('#zJugar'); await foto('z1-inicio');
  ok(true, 'sin conexión: abre el inicio');

  await p.click('#zEditar');
  await p.fill('#zApodo', '<b>Eli</b>');
  await p.click('[data-parte="gorro"]'); await p.click('[data-forma="vikingo"]'); await p.click('[data-clave="colorGorro"][data-v="1"]'); await foto('z2-editor');
  for (const parte of ['pandilla', 'pelo', 'ojos', 'boca', 'ropa', 'extra', 'piel']) { await p.click(`[data-parte="${parte}"]`); await foto('z2-' + parte); }
  ok(await p.evaluate(() => document.querySelector('#zPanel').scrollWidth <= innerWidth), 'el editor cabe a lo ancho');
  await p.click('#zListo');
  const a = await leer('aspecto');
  ok(a.gorro === 'vikingo' && a.colorGorro === 1, 'el editor guarda el personaje');
  ok((await p.textContent('#zEditar')).includes('<b>Eli'), 'el apodo se muestra como texto, no como HTML');

  await p.click('#zJugar');
  await p.mouse.move(200, 600); await p.mouse.down(); await p.mouse.move(290, 600, { steps: 4 }); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => window.zombis.s.x > 40 && Math.abs(window.zombis.s.y) < 15), 'arrastrar mueve al personaje'); await foto('z3-juego');
  await p.mouse.up(); await p.waitForTimeout(100);
  ok(await p.evaluate(() => window.zombis.s.dx === 0), 'al soltar se detiene');
  await p.goBack(); await p.waitForTimeout(150);
  ok(await p.isVisible('#zSeguir'), '«atrás» durante la partida pausa');
  await p.click('#zSeguir');

  await p.evaluate(() => { const s = window.zombis.s; s.xp = s.xpMeta; s.cosas.push({ tipo: 'xp', x: s.x, y: s.y, n: 1, va: true, v: 0 }); });
  await p.waitForSelector('.z-carta'); await foto('z4-nivel');
  await p.goBack(); await p.waitForTimeout(150);
  ok(await p.isVisible('.z-carta'), '«atrás» al subir de nivel no pierde la partida');
  await p.waitForTimeout(200); await p.click('.z-carta');
  ok(await p.isHidden('#zPanel'), 'elegir una mejora sigue la partida');

  await adelantar(190); await p.waitForTimeout(300); await p.waitForFunction(() => window.zombis.s.zombis.length > 10); await foto('z5-horda');
  // jefe final a punto de caer
  await p.evaluate(() => { const s = window.zombis.s; s.zombis.length = 0; s.cosas.length = 0; s.jefe = null; s.opciones = null; s.pendientes = 0; s.tiempo = 450; });
  await p.evaluate(() => { document.querySelector('#zPanel').hidden = true; });
  // los jefes salen en orden: se vencen los que falten
  for (let i = 0; i < 6 && !(await p.evaluate(() => window.zombis.s.victoria)); i++) await p.evaluate(() => {
    const s = window.zombis.s;
    for (let k = 0; k < 60 * 45 && !s.jefe && !s.victoria; k++) { s.vida = s.v.vida; if (s.opciones) s.elegir(0); else s.paso(1 / 60); }
    if (s.jefe) { s.jefe.vida = 0.01; for (let k = 0; k < 60 * 25 && s.jefe; k++) { s.vida = s.v.vida; if (s.opciones) s.elegir(0); else s.paso(1 / 60); } }
  });
  ok(await p.evaluate(() => window.zombis.s.victoria), 'vencer al jefe final da la victoria');
  await p.waitForFunction(() => { const c = document.querySelector('.z-carta'); if (c) c.click(); return /Salvaste/.test(document.querySelector('#zPanel').textContent); }, null, { polling: 320, timeout: 20000 });
  await foto('z6-victoria');
  await p.click('#zSeguir');
  await p.waitForFunction(() => {
    const s = window.zombis.s, c = document.querySelector('.z-carta');
    if (c) c.click(); else if (!s.fin) { s.gracia = 0; s.vida = 0.1; s.revivir = 0; }
    return document.querySelector('#zOtra');
  }, null, { polling: 320, timeout: 40000 });
  await foto('z7-fin');
  const r = await leer('record'), g = await leer('progreso');
  ok(r.victorias === 1 && r.segundos >= 450, 'guarda récord y una sola victoria');
  ok(g.monedas >= 80, 'guarda las monedas (' + g.monedas + ')');

  await p.click('#zInicio'); await p.click('#zTaller'); await p.click('[data-id="vida"]'); await foto('z8-taller');
  const h = await leer('progreso');
  ok(h.taller.vida === 1 && h.monedas === g.monedas - 25, 'el taller cobra y guarda la mejora');
  await p.click('#zVolver'); await p.click('[data-arma="calcetines"]');
  await p.click('#zComprar'); ok((await leer('progreso')).arma === 'calcetines', 'desbloquea un arma inicial');
  await p.click('#zJugar'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.zombis.s.v.vida === 108 && window.zombis.s.armas[0].id === 'calcetines'), 'la partida usa el arma y las mejoras compradas');
  await p.click('#zPausa'); await p.click('#zInicio'); await p.click('#zSalir');
  ok((await p.textContent('.ficha')).includes('Récord'), 'el menú muestra el récord'); await foto('z9-menu');
  ok(!errores.length, 'sin errores de consola ' + errores.join(' | '));
  await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
