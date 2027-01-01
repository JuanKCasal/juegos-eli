// Prueba de «zombis» en Chromium con tamaño de celular: node pruebas/navegador-zombis.cjs [carpeta-para-capturas]
// Adelanta la partida desde dentro para llegar rápido a la horda, al jefe final y a la derrota.
const { chromium, devices } = require('playwright');
const path = require('path'), { servir } = require('./servidor.cjs');
const salida = process.argv[2];
// deja la partida a mano solo en la copia que recibe la prueba
const srv = servir((f, b) => (f.endsWith(path.join('zombis', 'juego.js')) ? String(b).replace('  return {\n    iniciar: inicio', '  window.zombis = { get s() { return s; }, get dibujo() { return dibujo; } };\n$&') : b));
const ok = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };

(async () => {
  const url = await srv.url, nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); // 3D por programa: sirve sin tarjeta gráfica
  const ctx = await nav.newContext({ ...devices['Pixel 7'] }), p = await ctx.newPage(), errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  const foto = async (n) => { if (salida) await p.screenshot({ path: path.join(salida, n + '.png') }); };
  const leer = (k) => p.evaluate((c) => JSON.parse(localStorage.getItem('je:zombis:' + c)), k);
  const adelantar = (seg) => p.evaluate((n) => { const s = window.zombis.s; for (let i = 0; i < n * 60; i++) { s.vida = s.v.vida; if (s.opciones) s.elegir(0); else s.paso(1 / 60); s.tomarEventos(); } }, seg);
  await p.goto(url);
  // personaje de la versión 2D, para comprobar que se conserva; y calidad mínima, porque aquí no hay tarjeta gráfica
  await p.evaluate(() => { localStorage.setItem('je:zombis:fluidez', '4'); localStorage.setItem('je:zombis:aspecto', JSON.stringify({ piel: 2, pelo: 'rizado', colorPelo: 3, boca: 'bigote', gorro: 'corona', colorGorro: 2, ropa: 'overol', colorRopa: 6, pantalon: 4, ojos: 'parche', extra: 'bufanda', colorExtra: 1 })); });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  await foto('z0-menu');
  await ctx.setOffline(true); srv.closeAllConnections();
  await p.reload();
  await p.click('[href="#/j/zombis"]'); await p.waitForSelector('#zJugar'); await foto('z1-inicio');
  ok(true, 'sin conexión: abre el inicio');

  ok(await p.evaluate(() => window.zombis.dibujo.info.triangles > 5000), 'la portada se dibuja en 3D');
  // mundos: el segundo empieza cerrado
  await p.click('#zDespues');
  ok(await p.isDisabled('#zJugar') && (await p.textContent('#zMundo')).includes('Basurón'), 'el segundo mundo está cerrado y dice cómo abrirlo'); await foto('z1-cerrado');
  await p.click('#zAntes'); ok(await p.isEnabled('#zJugar'), 'el primer mundo está abierto');
  await p.click('#zEditar');
  await p.fill('#zApodo', '<b>Eli</b>');
  await p.click('[data-grupo="cabeza"]'); await p.click('[data-parte="gorro"]'); await p.click('[data-forma="vikingo"]'); await p.click('[data-clave="colorGorro"][data-v="1"]'); await foto('z2-editor');
  let ancho = true;
  for (const grupo of ['cara', 'ropa', 'extras', 'cuerpo', 'pandilla']) { await p.click(`[data-grupo="${grupo}"]`); await p.waitForTimeout(salida ? 2500 : 50); ancho &&= await p.evaluate(() => [...document.querySelectorAll('.z-hoja, .z-formas, .z-pestanas')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5; })); await foto('z2-' + grupo); }
  ok(ancho, 'el editor cabe a lo ancho');
  await p.waitForFunction(() => { const c = document.querySelector('[data-conjunto] canvas'); return c && c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v > 200); }, null, { timeout: 30000 });
  ok(true, 'las miniaturas se dibujan');
  await p.click('#zGuardar'); await p.click('[data-conjunto="0"]');
  ok((await leer('aspecto')).pelo === 'rizado' && (await leer('aspecto')).gorro === 'antiparras', 'aplica un personaje listo');
  await p.click('[data-propio="0"]');
  await p.click('#zListo');
  const a = await leer('aspecto');
  ok(a.gorro === 'vikingo' && a.colorGorro === 1, 'el editor guarda el personaje y lo recupera de «Mis personajes»');
  ok(a.piel === 2 && a.lentes === 'parche' && a.cubre === 'bigote' && a.colorCubre === 3 && a.cuello === 'bufanda' && a.colorCuello === 1, 'el personaje de la versión anterior se conserva');
  ok((await p.textContent('#zEditar')).includes('<b>Eli'), 'el apodo se muestra como texto, no como HTML');

  await p.click('#zJugar');
  await p.mouse.move(200, 600); await p.mouse.down(); await p.mouse.move(290, 600, { steps: 4 }); await p.waitForFunction(() => window.zombis.s.tiempo > 1.6, null, { timeout: 20000 });
  ok(await p.evaluate(() => window.zombis.s.x > 40 && Math.abs(window.zombis.s.y) < 15), 'arrastrar mueve al personaje'); await foto('z3-juego');
  ok(await p.evaluate(() => { const s = window.zombis.s, b = document.querySelector('#zVida').getBoundingClientRect(), [x, y] = window.zombis.dibujo.proyectar(s.x, s.y), l = document.querySelector('#lienzo').getBoundingClientRect(); return b.width > 50 && Math.abs(b.left + b.width / 2 - l.left - x) < 6 && b.bottom < y + l.top; }), 'la barra de vida va sobre el personaje');
  await p.mouse.up(); await p.waitForTimeout(500);
  ok(await p.evaluate(() => window.zombis.s.dx === 0), 'al soltar se detiene');
  await p.goBack(); await p.waitForTimeout(150);
  ok(await p.isVisible('#zSeguir'), '«atrás» durante la partida pausa');
  const quieto = await p.evaluate(() => window.zombis.s.tiempo); await p.click('#zSeguir'); await p.waitForTimeout(1000);
  ok(await p.evaluate((t) => window.zombis.s.tiempo === t, quieto) && /^[123]$/.test(await p.textContent('#zAviso')), 'al volver de la pausa hay cuenta atrás');
  await p.waitForFunction((t) => window.zombis.s.tiempo > t, quieto, { timeout: 20000 });

  await p.evaluate(() => { const s = window.zombis.s; s.xp = s.xpMeta; s.cosas.push({ tipo: 'xp', x: s.x, y: s.y, n: 1, va: true, v: 0 }); });
  await p.waitForSelector('.z-carta'); await foto('z4-nivel');
  await p.goBack(); await p.waitForTimeout(150);
  ok(await p.isVisible('.z-carta'), '«atrás» al subir de nivel no pierde la partida');
  await p.waitForTimeout(200); await p.click('.z-carta');
  ok(await p.isHidden('#zPanel'), 'elegir una mejora sigue la partida');

  // un zombi no se mete debajo de los pies del personaje
  ok(await p.evaluate(() => { const s = window.zombis.s; while (s.opciones) s.elegir(0); if (!s.zombis.length) for (let i = 0; i < 600 && !s.zombis.length; i++) s.paso(1 / 60); const z = { ...s.zombis[0], n: 1e6, tipo: 'comun', d: { vida: 7, golpe: 9, radio: 11, xp: 1 }, x: s.x + 1, y: s.y + 1, vx: 0, vy: 0, ex: 0, ey: 0, radio: 11, vida: 1e6, total: 1e6, velocidad: 36, lento: 0, sarten: 0, carga: 0, muerto: false }; s.zombis.length = 0; s.zombis.push(z); s.gracia = 1; s.paso(1 / 60); return Math.hypot(z.x - s.x, z.y - s.y) > 12; }), 'los zombis chocan con el personaje');
  await adelantar(190); await p.waitForTimeout(300); await p.waitForFunction(() => window.zombis.s.zombis.length > 10 || window.zombis.s.fin); await foto('z5-horda');
  ok(await p.evaluate(() => { const i = window.zombis.dibujo.info; console.log(JSON.stringify(i)); return i.calls < 90 && i.triangles < 900000; }), 'la horda se dibuja en pocas órdenes');
  // jefe final a punto de caer
  await p.evaluate(() => { const s = window.zombis.s; s.zombis.length = 0; s.cosas.length = 0; s.jefe = null; s.opciones = null; s.pendientes = 0; s.tiempo = 300; s.gracia = 1e6; });
  await p.evaluate(() => { document.querySelector('#zPanel').hidden = true; });
  // los jefes salen en orden: se vencen los que falten
  for (let i = 0; i < 6 && !(await p.evaluate(() => window.zombis.s.victoria)); i++) await p.evaluate(() => {
    const s = window.zombis.s;
    for (let k = 0; k < 60 * 45 && !s.jefe && !s.victoria; k++) { s.vida = s.v.vida; if (s.opciones) s.elegir(0); else s.paso(1 / 60); }
    if (s.jefe) { s.jefe.vida = 0.01; for (let k = 0; k < 60 * 25 && s.jefe; k++) { s.vida = s.v.vida; if (s.opciones) s.elegir(0); else s.paso(1 / 60); } }
  });
  if (!(await p.evaluate(() => window.zombis.s.victoria))) console.log(await p.evaluate(() => { const s = window.zombis.s; return JSON.stringify([s.tiempo, s.fin, s.vida, s.jefe?.tipo, s.jefe?.vida, s.opciones, s.pendientes, s.armas.map((a) => a.id + a.nivel)]); }));
  ok(await p.evaluate(() => window.zombis.s.victoria), 'vencer al jefe final da la victoria');
  await p.waitForFunction(() => { const c = document.querySelector('.z-carta'); if (c) c.click(); return /superado/.test(document.querySelector('#zPanel').textContent); }, null, { polling: 320, timeout: 20000 });
  ok((await p.textContent('#zLogro')).includes('¡Logro!'), 'avisa el logro'); await foto('z6-victoria');
  ok(/primera vez/.test(await p.textContent('#zPanel')) && await p.isVisible('#zSiguiente'), 'la primera victoria da un premio y abre el mundo siguiente');
  await p.click('#zSeguir');
  await p.waitForFunction(() => {
    const s = window.zombis.s, c = document.querySelector('.z-carta');
    if (c) c.click(); else if (!s.fin) { s.gracia = 0; s.vida = 0.1; s.revivir = 0; }
    return document.querySelector('#zOtra');
  }, null, { polling: 320, timeout: 40000 });
  await foto('z7-fin');
  const r = await leer('record'), g = await leer('progreso');
  // los premios de los logros se suman una vez; las monedas por tiempo se pagan aunque se haya ganado
  const cuenta = await p.evaluate(async (g) => { const { LOGROS } = await import('./juegos/zombis/logros.js'), s = window.zombis.s; return { partida: s.monedas, premios: Object.keys(g.logros).reduce((t, id) => t + LOGROS[id].premio, 0), tiempo: s.monedasTiempo === Math.floor(s.tiempo / 60 * 4) }; }, g);
  ok(g.logros.ciudad === 1 && g.monedas === cuenta.partida + cuenta.premios, `los logros se pagan una sola vez (${Object.keys(g.logros)})`);
  ok(cuenta.tiempo, 'las monedas por minuto se pagan también al ganar');
  ok(r.victorias === 1 && r.segundos >= 300, 'guarda récord y una sola victoria');
  // 30 + 120 + 150 menos las 16 que salta cada jefe, que pueden quedar sin recoger
  ok(g.monedas >= 268 && g.mundos.ciudad.victorias === 1, 'guarda las monedas (' + g.monedas + ')');

  await p.click('#zInicio'); await p.click('#zLogros'); ok(await p.locator('.z-hecho').count() === 17 && await p.locator('.z-hecho.si').count() === Object.keys(g.logros).length, 'la lista muestra los logros ganados'); await foto('z8-logros');
  await p.click('#zVolver'); await foto('z8-portada'); await p.click('#zTaller'); await p.click('[data-id="vida"]'); await foto('z8-taller');
  const h = await leer('progreso');
  ok(h.taller.vida === 1 && h.monedas === g.monedas - 25, 'el taller cobra y guarda la mejora');
  await p.click('[data-nivel="calcetines"]');
  ok((await leer('progreso')).niveles.calcetines === 1, 'el taller sube el nivel inicial de un arma');
  await p.click('#zVolver'); await p.click('[data-arma="calcetines"]');
  await p.click('#zComprar'); ok((await leer('progreso')).arma === 'calcetines', 'desbloquea un arma inicial');
  await p.click('#zJugar'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.zombis.s.v.vida === 108 && window.zombis.s.armas[0].id === 'calcetines' && window.zombis.s.armas[0].nivel === 2), 'la partida usa el arma y las mejoras compradas');
  await p.click('#zPausa'); await p.click('#zInicio');
  // modo pesadilla: solo en mundos vencidos; cuenta aparte y da su logro
  await p.click('#zDespues'); ok(await p.isHidden('#zPesadilla'), 'un mundo sin vencer no ofrece pesadilla'); await p.click('#zAntes');
  const antesP = (await leer('progreso')).mundos.ciudad; await p.click('#zPesadilla'); ok(await p.getAttribute('#zPesadilla', 'aria-checked') === 'true', 'el mundo vencido ofrece el modo pesadilla'); await foto('z8-pesadilla');
  await p.click('#zJugar'); await p.waitForTimeout(500); await foto('z8-pesadilla-juego');
  ok(await p.evaluate(() => window.zombis.s.pesadilla && window.zombis.s.v.codicia === 1.5), 'la partida usa el modo pesadilla');
  await p.evaluate(() => {
    const s = window.zombis.s, correr = (n, f) => { for (let i = 0; i < n && !f(); i++) { s.gracia = 9; s.vida = s.v.vida; if (s.opciones) s.elegir(0); else s.paso(1 / 60); } };
    s.tiempo = 150; correr(600, () => s.jefe); s.jefe.vida = 0.01; correr(6000, () => !s.jefe); s.tiempo = 300; correr(6000, () => s.jefe); s.jefe.vida = 0.01; correr(6000, () => s.victoria); while (s.opciones) s.elegir(0); s.gracia = 1e6;
  });
  await p.waitForFunction(() => { const c = document.querySelector('.z-carta'); if (c) c.click(); return /Pesadilla superada/.test(document.querySelector('#zPanel').textContent); }, null, { polling: 320, timeout: 30000 });
  await p.click('#zInicio'); const q = await leer('progreso');
  ok(q.logros.p_ciudad === 1 && q.mundos.ciudad.pesadilla === 1 && q.mundos.ciudad.victorias === antesP.victorias && q.mundos.ciudad.segundos === antesP.segundos && (await p.textContent('#zMundo')).includes('☠ 1'), 'ganar en pesadilla da su logro y su marca sin tocar la cuenta normal'); await foto('z8-pesadilla-marca');
  await p.click('#zPesadilla');
  // segundo mundo: se juega, aparece su jefe y todo sigue sin conexión
  await p.click('#zDespues'); ok(await p.isEnabled('#zJugar'), 'el segundo mundo quedó abierto'); await p.click('#zJugar');
  await p.evaluate(() => {
    const s = window.zombis.s, correr = (n, f) => { for (let i = 0; i < n && !f(); i++) { s.gracia = 9; s.vida = s.v.vida; if (s.opciones) s.elegir(0); else s.paso(1 / 60); } };
    s.tiempo = 150; correr(600, () => s.jefe); s.jefe.vida = 0.01; correr(3600, () => !s.jefe); s.tiempo = 300; correr(6000, () => s.jefe);
    s.zombis = s.zombis.filter((z) => z === s.jefe || Math.hypot(z.x - s.x, z.y - s.y) > 120); s.jefe.x = s.x + 20; s.jefe.y = s.y - 120; s.jefe.relojL = 0.1; while (s.opciones) s.elegir(0); s.gracia = 3;
  });
  await p.waitForTimeout(900);
  ok(await p.evaluate(() => window.zombis.s.mundo === 1 && window.zombis.s.jefe.tipo === 'nevado'), 'el segundo mundo trae su propio jefe'); await foto('z8-mundo2');
  await p.evaluate(() => { const s = window.zombis.s; while (s.opciones) s.elegir(0); document.querySelector('#zPanel').hidden = true; });
  await p.click('#zPausa'); await p.click('#zInicio'); await p.click('#zSalir');
  ok((await p.textContent('.ficha')).includes('Récord'), 'el menú muestra el récord'); await foto('z9-menu');
  for (let i = 0; i < 3; i++) { await p.click('[href="#/j/zombis"]'); await p.waitForSelector('#zJugar'); await p.click('#zSalir'); await p.waitForSelector('.ficha'); }
  ok(true, 'entrar y salir varias veces');
  // entrar a jugar sin esperar en la portada: los modelos se terminan de preparar durante la partida
  await p.reload(); await p.waitForSelector('.ficha'); await p.click('[href="#/j/zombis"]'); await p.waitForSelector('#zJugar'); await p.evaluate(() => document.querySelector('#zJugar').click());
  const quedan = await p.evaluate(() => window.zombis.dibujo.info.porModelar);
  await p.waitForFunction(() => { const { s, dibujo } = window.zombis; s.vida = s.v.vida; document.querySelector('.z-carta')?.click(); return s.tiempo > 25 || !dibujo.info.porModelar; }, null, { polling: 100, timeout: 90000 });
  ok(quedan > 20 && await p.evaluate(() => window.zombis.s.tiempo < 25 && !window.zombis.dibujo.info.porModelar), `los modelos pendientes (${quedan}) se preparan antes del segundo 25: ` + await p.evaluate(() => window.zombis.s.tiempo.toFixed(1)));
  ok(!errores.length, 'sin errores de consola ' + errores.join(' | '));
  await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
