// Prueba en Chromium de las combinaciones de «zombis»: cartas, marcador, pausa y premios: node pruebas/navegador-combinaciones.cjs [carpeta-para-capturas]
const { chromium, devices } = require('playwright');
const path = require('path'), { servir } = require('./servidor.cjs');
const salida = process.argv[2];
const srv = servir((f, b) => (f.endsWith(path.join('zombis', 'juego.js')) ? String(b).replace('  return {\n    iniciar: inicio', '  window.zombis = { get s() { return s; }, get dibujo() { return dibujo; }, ver: mostrarNivel };\n$&') : b));
const ok = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };

(async () => {
  const url = await srv.url, nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await nav.newContext({ ...devices['Pixel 7'] }), p = await ctx.newPage(), errores = [];
  p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  const foto = async (n, calma = 0) => { if (salida) await p.waitForTimeout(calma); if (salida) await p.screenshot({ path: path.join(salida, n + '.png') }); };
  /** Abre las cartas pedidas y elige una. */
  const cartas = (l) => p.evaluate((o) => { const s = window.zombis.s; s.opciones = o; s.pendientes = 1; window.zombis.ver(); }, l);
  const elegir = async (i) => { await p.waitForTimeout(320); await p.locator('.z-carta').nth(i).click(); };
  const arma = (id, nivel, nueva) => ({ tipo: 'arma', id, nivel, nueva, texto: textos.armas[id][nueva ? 0 : nivel - 1] }), stat = (id, nivel) => ({ tipo: 'stat', id, nivel, texto: textos.stats[id] });
  await p.goto(url); await p.evaluate(() => localStorage.setItem('je:zombis:fluidez', '4'));
  await p.click('[href="#/j/zombis"]'); await p.waitForSelector('#zJugar'); await p.waitForTimeout(1500); await p.click('#zJugar');
  const textos = await p.evaluate(async () => { const { ARMAS, STATS } = await import('./juegos/zombis/balance.js'); window.zombis.s.usarTrucos({ inmortal: true }); return { armas: Object.fromEntries(Object.entries(ARMAS).map(([k, a]) => [k, [a.texto, ...a.niveles.map((n) => n.txt)]])), stats: Object.fromEntries(Object.entries(STATS).map(([k, a]) => [k, a.texto])) }; });
  await cartas([arma('sarten', 1, true), stat('velocidad', 1), stat('cadencia', 1)]);
  const t = await p.locator('.z-carta').allTextContents();
  ok(/Combina con.*Zapatillas/.test(t[0]) && /rebotan/.test(t[2]) && !/gira/.test(t[1]), 'las cartas dicen con qué combina cada cosa'); await foto('c1-cartas', 2200);
  await elegir(0);
  ok(await p.locator('.z-arma').count() === 2 && await p.locator('.z-arma .z-par.si').count() === 0 && /faltan 4 niveles y Zapatillas/.test(await p.locator('.z-arma').nth(1).getAttribute('aria-label')), 'el marcador muestra lo que falta, con la pareja apagada');
  await cartas([stat('velocidad', 1), arma('sarten', 2), stat('area', 1)]); ok(/Gira más rápido/.test(await p.locator('.z-carta').nth(0).textContent()), 'la carta de la pareja dice qué le hace al arma');
  await elegir(0);
  ok(/Combinación/.test(await p.textContent('#zAviso')) && await p.locator('.z-arma .z-par.si').count() === 1, 'al combinar lo avisa y la pareja se enciende'); await p.waitForTimeout(500); await foto('c2-combinada');
  for (let n = 2; n < 5; n++) { await cartas([arma('sarten', n)]); await elegir(0); }
  await cartas([arma('sarten', 5), stat('vida', 1), stat('curitas', 1)]); ok(/lista para evolucionar/.test(await p.locator('.z-carta').nth(0).textContent()), 'la carta del nivel 5 avisa que quedará lista'); await elegir(0);
  ok(await p.locator('.z-arma.lista').count() === 1 && /lista/.test(await p.textContent('#zAviso')), 'lista para evolucionar: brilla y avisa');
  await p.click('#zPausa'); ok(/Faltan 4 niveles y Soda/.test(await p.textContent('.z-evos')) && /¡lista!/i.test(await p.textContent('.z-evos')), 'la pausa explica cada combinación'); await foto('c3-pausa', 2200);
  ok(await p.evaluate(() => { const e = document.querySelector('#zPanel .tarjeta').getBoundingClientRect(); return e.left >= 0 && e.right <= innerWidth; }), 'la pausa cabe a lo ancho');
  await p.click('#zSeguir'); await p.waitForTimeout(3500);
  for (let n = 2; n < 5; n++) { await cartas([stat('velocidad', n)]); await elegir(0); }
  await cartas([stat('velocidad', 5), stat('vida', 1), arma('gato', 1, true)]); ok(/Suelas ardientes/.test(await p.locator('.z-carta').nth(0).textContent()), 'la carta del nivel máximo anuncia el premio'); await foto('c4-premio', 2200); await elegir(0);
  // cuatro armas y cuatro mejoras: el marcador más lleno posible
  await p.evaluate(() => { const s = window.zombis.s, dar = (o) => { s.opciones = [o]; s.pendientes = 1; s.elegir(0); }; for (const id of ['gato', 'pizza']) dar({ tipo: 'arma', id, nivel: 1, nueva: true }); for (const id of ['vida', 'fuerza', 'area']) for (let n = 1; n <= 5; n++) dar({ tipo: 'stat', id, nivel: n }); s.tiempo = 200; });
  await cartas([{ tipo: 'evo', id: 'sarten', nivel: 6, texto: 'Seis sartenes' }]); await elegir(0);
  ok(await p.evaluate(() => document.querySelector('#zEquipo').getBoundingClientRect().height < 120 && [...document.querySelectorAll('#zEquipo span')].every((e) => e.getBoundingClientRect().right <= innerWidth)), 'el marcador lleno cabe');
  await p.click('#zPausa'); await foto('c6-pausa-llena', 2200);
  ok(await p.evaluate(() => { const c = document.querySelector('#zPanel .tarjeta').getBoundingClientRect(), b = document.querySelector('#zSeguir').getBoundingClientRect(), z = document.querySelector('#zPanel'); z.scrollTop = 1e6; const f = document.querySelector('#zInicio').getBoundingClientRect(); z.scrollTop = 0; return c.top >= 0 && b.bottom < innerHeight && f.bottom <= innerHeight; }), 'con cuatro armas la pausa se ve desde arriba, con «Seguir» a la vista, y el final se alcanza');
  await p.click('#zSeguir'); await p.waitForTimeout(3500);
  await p.mouse.move(200, 600); await p.mouse.down(); await p.mouse.move(290, 560, { steps: 4 });
  const hay = {}; let fotos = 0;
  for (let i = 0; i < 40; i++) {
    await p.waitForTimeout(250); const e = await p.evaluate(() => { const s = window.zombis.s, c = document.querySelector('.z-carta'); if (c) c.click(); return { huellas: s.huellas.length, escudo: s.escudo, n: s.zombis.length }; });
    if (e.huellas > 3) hay.huellas = true; if (e.escudo) hay.escudo = true;
    if (e.n > 12 && e.huellas > 5 && fotos < 4 && i % 4 === 0) await foto('c5-efectos-' + fotos++);
    if (hay.huellas && hay.escudo && i > (salida ? 30 : 4)) break;
  }
  await p.mouse.up();
  ok(hay.huellas && hay.escudo, 'rastro de fuego y coraza en la partida');
  ok(!errores.length, 'sin errores de consola ' + errores.join(' | '));
  await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
