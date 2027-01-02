// Prueba en Chromium de «Bastión»: node pruebas/navegador-bastion.cjs [carpeta-para-capturas]
const { chromium, devices } = require('playwright');
const path = require('path'), { servir } = require('./servidor.cjs');
const salida = process.argv[2], srv = servir((f, b) => (f.endsWith(path.join('bastion', 'juego.js')) ? String(b).replace('  return {\n    iniciar: verMapa', '  window.bastion = { get s() { return s; }, dibujo, p, jugar };\n$&') : b));
const ok = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };
(async () => {
  const url = (await srv.url) + 'juegos/bastion/index.html', nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await nav.newContext({ ...devices['Pixel 7'] }), p = await ctx.newPage(), errores = []; p.setDefaultTimeout(9000);
  p.on('pageerror', (e) => errores.push(e.stack.split('\n').slice(0, 4).join(' '))); p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  const foto = async (n) => { if (salida) await p.screenshot({ path: path.join(salida, n + '.png') }); };
  await p.goto(url); await p.evaluate(() => { localStorage.setItem('fm:rec:1', 'ajeno'); localStorage.setItem('je:bastion:fluidez', '3'); }); await p.reload();
  ok(await p.locator('.nodo.si').count() === 1, 'al empezar solo está abierto el primer nivel'); await foto('mapa');
  await p.click('.nodo.si'); await foto('nivel'); await p.click('[data-a=jugar]'); await p.waitForTimeout(600);
  /** Toca una casilla del tablero como lo haría un dedo. */
  const tocar = async (c, f) => { const [x, y] = await p.evaluate(([c, f]) => { const q = bastion.s.tablero.de(c, f); return bastion.dibujo.aPantalla(q.x, q.y, q.z); }, [c, f]); await p.mouse.click(x, y); };
  const libre = (n) => p.evaluate((n) => { const s = bastion.s, l = [...s.tablero.casillas.values()].filter((q) => s.puedeConstruir(q.c, q.f) && q.f > 3 && q.f < 10 && s.caminos[0].pts.some((a) => Math.hypot(a.x - q.x, a.z - q.z) < 72)); return [l[n].c, l[n].f]; }, n);
  const a = await libre(4); await tocar(...a); await p.click('[data-t=arqueros]'); await foto('construir'); await p.click('[data-a=construir]');
  ok(await p.evaluate(([c, f]) => bastion.s.torres.length === 1 && bastion.s.torres[0].c === c && bastion.s.torres[0].f === f && bastion.s.oro === bastion.s.def.oro - bastion.s.costo('arqueros'), a), 'construye en la casilla tocada y cobra');
  await tocar(...a); ok((await p.textContent('[data-a=vender]')).includes('Deshacer'), 'antes de la oleada se puede deshacer'); await p.click('[data-a=vender]');
  ok(await p.evaluate(() => !bastion.s.torres.length && bastion.s.oro === bastion.s.def.oro), 'y devuelve todo el oro'); await tocar(...a); await p.click('[data-t=arqueros]'); await p.click('[data-a=construir]');
  await p.click('#uSigue'); ok((await p.textContent('#panel')).includes('Trasgo'), 'la próxima oleada explica a sus enemigos'); await foto('proxima'); await p.click('[data-a=cierraPanel]');
  await p.evaluate(() => { bastion.s.oro = 5000; }); await tocar(...a); for (let i = 0; i < 4; i++) await p.click('[data-a=mejorar]'); await p.click('[data-r=hielo]'); await foto('ramas'); await p.click('[data-a=mejorar]');
  ok(await p.evaluate(() => bastion.s.torres[0].nivel === 6 && bastion.s.torres[0].rama === 'hielo'), 'del nivel 5 pasa a la rama elegida'); await foto('torre');
  await tocar(3, 3); ok(await p.evaluate(() => bastion.s.heroe.ruta.length > 0), 'tocar el camino mueve al héroe');
  await p.click('#uLlama'); ok(await p.evaluate(() => bastion.s.oleada === 1), 'el botón llama a la oleada');
  await p.waitForFunction(() => bastion.s.enemigos.length > 1, null, { timeout: 15000 }); await p.click('[data-i="1"].hb'); ok(await p.evaluate(() => bastion.s.heroe.cds[1] > 0), 'una habilidad se usa y queda en recarga'); await foto('oleada');
  await p.click('#uPausa'); const t0 = await p.evaluate(() => bastion.s.tiempo); await p.waitForTimeout(250); ok(await p.evaluate((t) => bastion.s.tiempo === t, t0), 'la pausa detiene la batalla'); await p.click('#uPausa');
  await p.evaluate(() => { const s = bastion.s; for (let i = 0; i < 60 * 900 && s.estado !== 'ganada' && s.estado !== 'perdida'; i++) { s.oro += 1; s.paso(1 / 60); for (const t of s.torres) if (t.nivel < 8) s.mejorar(t, 'hielo'); if (i % 300 === 0 && s.torres.length < 9) { const q = [...s.tablero.casillas.values()].find((q) => s.puedeConstruir(q.c, q.f) && s.caminos[0].pts.some((a) => Math.hypot(a.x - q.x, a.z - q.z) < 72)); s.construir(i % 600 ? 'magos' : 'catapulta', q.c, q.f); } if (s.cuenta !== null) s.lanzarOleada(); if (s.estado !== 'ganada') s.eventos.length = 0; } });
  await p.waitForSelector('.granEstrellas'); await foto('victoria'); await p.waitForTimeout(700); await p.click('[data-a=mapa]');
  ok(await p.locator('.nodo.si').count() === 2 && await p.evaluate(() => JSON.parse(localStorage.getItem('je:bastion:progreso')).estrellas['1-1'] === 3), 'ganar vuelve al mapa, guarda 3 estrellas y abre el siguiente nivel'); await foto('mapa2');
  await p.click('[data-a=talentos]'); await p.click('[data-k=arcas]'); await p.click('[data-a=comprar]'); await foto('talentos'); ok(await p.evaluate(() => bastion.p.talentos.arcas === 1), 'un punto compra un talento'); await p.click('[data-a=cerrar]');
  await p.click('[data-a=heroes]'); await foto('heroes'); await p.click('[data-a=cerrar]');
  await p.click('.nodo.sigue'); await p.click('[data-a=jugar]'); await p.waitForTimeout(300); ok(await p.evaluate(() => bastion.s.oro === bastion.s.def.oro + 20), 'el talento vale en la batalla siguiente');
  await p.evaluate(() => { bastion.s.vidas = 1; bastion.s.lanzarOleada(); for (let i = 0; i < 60 * 200 && bastion.s.estado !== 'perdida'; i++) bastion.s.paso(1 / 60); }); await p.waitForSelector('#hoja.final h2'); ok((await p.textContent('#hoja')).includes('El castillo cayó'), 'al perder se puede repetir'); await foto('derrota'); await p.click('[data-a=mapa]');
  // batalla a medias: se anota entre oleadas y sigue después de cerrar la página
  await p.evaluate(() => { bastion.jugar(1); const s = bastion.s, q = [...s.tablero.casillas.values()].filter((q) => s.puedeConstruir(q.c, q.f) && s.caminos[0].pts.some((a) => Math.hypot(a.x - q.x, a.z - q.z) < 72)); for (let i = 0; i < 9; i++) { s.oro = 1e4; const t = s.construir(i % 2 ? 'magos' : 'arqueros', q[i * 3].c, q[i * 3].f); while (t.nivel < 6) s.mejorar(t, i % 2 ? 'rayo' : 'fuego'); } s.oro = 321; s.lanzarOleada(); for (let i = 0; i < 60 * 200 && s.estado === 'oleada'; i++) s.paso(1 / 60); });
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('je:bastion:batalla'))?.oleada === 1); const antes = await p.evaluate(() => [bastion.s.oro, bastion.s.vidas, bastion.s.torres.length]);
  await p.reload(); await p.waitForSelector('.medias'); await foto('medias'); await p.click('[data-a=continuar]'); await p.waitForTimeout(300);
  ok(await p.evaluate((a) => { const s = bastion.s; return s.oleada === 1 && s.oro === a[0] && s.vidas === a[1] && s.torres.length === a[2] && s.torres.every((t) => t.nivel === 6 && t.rama); }, antes), 'la batalla a medias sigue con su oro, vidas y torres');
  await p.click('#uLlama'); await p.waitForFunction(() => document.querySelector('#uLlama').className === 'a', null, { timeout: 60000 }); const oro = await p.evaluate(() => bastion.s.oro); await p.click('#uLlama'); ok(await p.evaluate((o) => bastion.s.oleada === 3 && bastion.s.oro >= o + 40, oro), 'en combate se puede llamar otra oleada por más oro'); await foto('dobleOleada');
  await p.goBack(); ok(await p.locator('[data-a=seguir]').isVisible(), 'el gesto atrás pausa la batalla'); await p.click('[data-a=mapa]'); await p.goBack().catch(() => {}); await p.waitForTimeout(200);
  // desafío heroico
  await p.click('[data-i="0"].nodo'); await p.click('[data-m="1"]'); await foto('heroico'); await p.click('[data-a=jugar]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => bastion.s.heroico && bastion.s.vidas === 10 && bastion.s.regla.id === 'marcha'), 'el desafío heroico aplica su regla'); const pts = await p.evaluate(() => { const s = bastion.s; s.enemigos.length = 0; s.oleada = s.oleadas.length; s.pendientes = 1; s.salidas.length = 0; s.estado = 'oleada'; return 1; });
  await p.waitForSelector('#hoja.final'); ok(await p.evaluate(() => bastion.p.heroico['1-1'] === true && bastion.p.estrellas['1-1'] === 3) && pts === 1, 'vencerlo da su corona y conserva las estrellas'); await foto('heroicoVencido'); await p.click('[data-a=mapa]'); await foto('mapa3');
  await p.locator('.prueba input').check(); ok(await p.locator('.nodo.si').count() === 15, 'el modo de prueba abre los 15 niveles'); await p.locator('.prueba input').uncheck(); ok(await p.locator('.nodo.si').count() === 2, 'y al quitarlo vuelve el avance real');
  ok(await p.evaluate(() => localStorage.getItem('fm:rec:1') === 'ajeno'), 'no toca datos de otras apps');
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500); await p.reload(); await ctx.setOffline(true); await p.reload(); ok(await p.locator('.nodo.si').count() === 2, 'funciona sin conexión'); await ctx.setOffline(false);
  ok(await p.evaluate(async () => (await caches.keys()).every((k) => k.startsWith('bastion-'))), 'sus cachés llevan su propio prefijo');
  ok(!errores.length, 'sin errores en la consola ' + errores.slice(0, 3).join(' | ')); await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
