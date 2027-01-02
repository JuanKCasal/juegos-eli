// Prueba en Chromium de «Bastión»: node pruebas/navegador-bastion.cjs [carpeta-para-capturas]
const { chromium, devices } = require('playwright');
const path = require('path'), { servir } = require('./servidor.cjs');
const salida = process.argv[2], srv = servir((f, b) => (f.endsWith(path.join('bastion', 'juego.js')) ? String(b).replace('  return {\n    iniciar: verMapa', '  window.bastion = { get s() { return s; }, dibujo, p };\n$&') : b));
const ok = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };
(async () => {
  const url = (await srv.url) + 'juegos/bastion/index.html', nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await nav.newContext({ ...devices['Pixel 7'] }), p = await ctx.newPage(), errores = []; p.setDefaultTimeout(9000);
  p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  const foto = async (n) => { if (salida) await p.screenshot({ path: path.join(salida, n + '.png') }); };
  await p.goto(url); await p.evaluate(() => { localStorage.setItem('fm:rec:1', 'ajeno'); localStorage.setItem('je:bastion:fluidez', '3'); }); await p.reload();
  ok(await p.locator('.nodo.si').count() === 1, 'al empezar solo está abierto el primer nivel'); await foto('mapa');
  await p.click('.nodo.si'); await foto('nivel'); await p.click('[data-a=jugar]'); await p.waitForTimeout(600);
  /** Toca una casilla del tablero como lo haría un dedo. */
  const tocar = async (c, f) => { const [x, y] = await p.evaluate(([c, f]) => { const q = bastion.s.tablero.de(c, f); return bastion.dibujo.aPantalla(q.x, q.y, q.z); }, [c, f]); await p.mouse.click(x, y); };
  const libre = (n) => p.evaluate((n) => { const s = bastion.s, l = [...s.tablero.casillas.values()].filter((q) => s.puedeConstruir(q.c, q.f) && q.f > 3 && q.f < 10 && s.caminos[0].pts.some((a) => Math.hypot(a.x - q.x, a.z - q.z) < 72)); return [l[n].c, l[n].f]; }, n);
  const a = await libre(4); await tocar(...a); await p.click('[data-t=arqueros]'); await foto('construir'); await p.click('[data-a=construir]');
  ok(await p.evaluate(([c, f]) => bastion.s.torres.length === 1 && bastion.s.torres[0].c === c && bastion.s.torres[0].f === f && bastion.s.oro === 160, a), 'construye en la casilla tocada y cobra');
  await p.evaluate(() => { bastion.s.oro = 5000; }); await tocar(...a); for (let i = 0; i < 4; i++) await p.click('[data-a=mejorar]'); await p.click('[data-r=hielo]'); await foto('ramas'); await p.click('[data-a=mejorar]');
  ok(await p.evaluate(() => bastion.s.torres[0].nivel === 6 && bastion.s.torres[0].rama === 'hielo'), 'del nivel 5 pasa a la rama elegida'); await foto('torre');
  await tocar(3, 3); ok(await p.evaluate(() => bastion.s.heroe.ruta.length > 0), 'tocar el camino mueve al héroe');
  await p.click('#uOleada button'); ok(await p.evaluate(() => bastion.s.oleada === 1), 'el botón llama a la oleada');
  await p.waitForFunction(() => bastion.s.enemigos.length > 1, null, { timeout: 15000 }); await p.click('[data-i="1"].hb'); ok(await p.evaluate(() => bastion.s.heroe.cds[1] > 0), 'una habilidad se usa y queda en recarga'); await foto('oleada');
  await p.click('#uPausa'); const t0 = await p.evaluate(() => bastion.s.tiempo); await p.waitForTimeout(250); ok(await p.evaluate((t) => bastion.s.tiempo === t, t0), 'la pausa detiene la batalla'); await p.click('#uPausa');
  await p.evaluate(() => { const s = bastion.s; for (let i = 0; i < 60 * 900 && s.estado !== 'ganada' && s.estado !== 'perdida'; i++) { s.oro += 1; s.paso(1 / 60); for (const t of s.torres) if (t.nivel < 8) s.mejorar(t, 'hielo'); if (i % 300 === 0 && s.torres.length < 9) { const q = [...s.tablero.casillas.values()].find((q) => s.puedeConstruir(q.c, q.f) && s.caminos[0].pts.some((a) => Math.hypot(a.x - q.x, a.z - q.z) < 72)); s.construir(i % 600 ? 'magos' : 'catapulta', q.c, q.f); } if (s.cuenta !== null) s.lanzarOleada(); if (s.estado !== 'ganada') s.eventos.length = 0; } });
  await p.waitForSelector('.granEstrellas'); await foto('victoria'); await p.waitForTimeout(700); await p.click('[data-a=mapa]');
  ok(await p.locator('.nodo.si').count() === 2 && await p.evaluate(() => JSON.parse(localStorage.getItem('je:bastion:progreso')).estrellas['1-1'] === 3), 'ganar vuelve al mapa, guarda 3 estrellas y abre el siguiente nivel'); await foto('mapa2');
  await p.click('[data-a=talentos]'); await p.click('[data-k=arcas]'); await p.click('[data-a=comprar]'); await foto('talentos'); ok(await p.evaluate(() => bastion.p.talentos.arcas === 1), 'un punto compra un talento'); await p.click('[data-a=cerrar]');
  await p.click('[data-a=heroes]'); await foto('heroes'); await p.click('[data-a=cerrar]');
  await p.click('.nodo.sigue'); await p.click('[data-a=jugar]'); await p.waitForTimeout(300); ok(await p.evaluate(() => bastion.s.oro === bastion.s.def.oro + 20), 'el talento vale en la batalla siguiente');
  await p.evaluate(() => { bastion.s.vidas = 1; bastion.s.lanzarOleada(); for (let i = 0; i < 60 * 200 && bastion.s.estado !== 'perdida'; i++) bastion.s.paso(1 / 60); }); await p.waitForSelector('#hoja.final h2'); ok((await p.textContent('#hoja')).includes('El castillo cayó'), 'al perder se puede repetir'); await foto('derrota'); await p.click('[data-a=mapa]');
  await p.locator('.prueba input').check(); ok(await p.locator('.nodo.si').count() === 15, 'el modo de prueba abre los 15 niveles'); await p.locator('.prueba input').uncheck(); ok(await p.locator('.nodo.si').count() === 2, 'y al quitarlo vuelve el avance real');
  ok(await p.evaluate(() => localStorage.getItem('fm:rec:1') === 'ajeno'), 'no toca datos de otras apps');
  ok(!errores.length, 'sin errores en la consola ' + errores.slice(0, 3).join(' | ')); await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
