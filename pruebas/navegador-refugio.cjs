// Prueba en Chromium de «El refugio»: node pruebas/navegador-refugio.cjs [carpeta-para-capturas]
const { chromium, devices } = require('playwright');
const path = require('path'), { servir } = require('./servidor.cjs');
const salida = process.argv[2];
const srv = servir((f, b) => (f.endsWith(path.join('refugio', 'juego.js')) ? String(b).replace('  return {\n    iniciar: portada', '  window.refugio = { get s() { return s; }, get dibujo() { return dibujo; } };\n$&') : b));
const ok = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };

(async () => {
  const url = await srv.url, nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await nav.newContext({ ...devices['Pixel 7'] }), p = await ctx.newPage(), errores = [];
  p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  const foto = async (n) => { if (salida) await p.screenshot({ path: path.join(salida, n + '.png') }); };
  const ajenos = { 'fm:rec:1': 'ajeno', 'je:zombis:aspecto': JSON.stringify({ v: 2, piel: 2, gorro: 'vikingo', colorGorro: 1, mascota: 'perro' }), 'je:zombis:progreso': '{"v":2,"monedas":77}', 'je:carriles:record': '{"v":1,"puntos":9,"oleada":2}' };
  await p.goto(url);
  await p.evaluate((z) => { localStorage.setItem('je:refugio:fluidez', '4'); for (const k in z) localStorage.setItem(k, z[k]); }, ajenos);
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller); await foto('menu');
  await ctx.setOffline(true); srv.closeAllConnections(); await p.reload();
  await p.click('[href="#/j/refugio"]'); await p.waitForSelector('#rJugar'); await p.waitForTimeout(800); await foto('portada');
  ok(await p.evaluate(() => window.refugio.dibujo.info.triangles > 20000), 'sin conexión: abre y dibuja la base en 3D');
  await p.click('#rJugar');
  // se maneja con el dedo: arrastrar hacia donde queda la tarima de huevos
  const ir = async (dx, dy, hasta) => { await p.mouse.move(200, 500); await p.mouse.down(); await p.mouse.move(200 + dx, 500 + dy, { steps: 3 }); await p.waitForFunction(hasta, null, { timeout: 40000 }); await p.mouse.up(); };
  await ir(-60, 4, () => window.refugio.s.heroe.carga.length >= 2); ok(true, 'arrastrando llega a los huevos y los carga solo'); await foto('carga');
  await ir(60, -4, () => window.refugio.s.mostrador.huevo + window.refugio.s.p.ganado > 0); ok(true, 'los deja en el mostrador');
  await p.waitForFunction(() => window.refugio.s.p.caja > 0, null, { timeout: 60000 }); ok(true, 'los clientes compran');
  // una obra: se para encima y paga
  await p.evaluate(() => { const { s } = window.refugio; s.p.dinero = 40; s.heroe.x = -35; s.heroe.z = 42; });
  await p.waitForFunction(() => window.refugio.s.hecha('gallina2'), null, { timeout: 30000 }); ok(await p.evaluate(() => window.refugio.s.p.dinero === 15), 'pararse en una obra la paga y la construye');
  await p.goBack(); await p.waitForTimeout(150); ok(await p.isVisible('#rSeguir'), '«atrás» pausa'); await foto('pausa'); await p.click('#rSeguir');
  await p.evaluate(() => { window.refugio.s.p.dinero = 500; }); await p.click('#rMejoras'); await p.click('[data-id="mochila"]');
  ok(await p.evaluate(() => window.refugio.s.capacidad === 6 && window.refugio.s.p.dinero === 460), 'el panel compra mejoras'); await foto('mejoras'); await p.click('#rSeguir');
  // salir y volver conserva la base
  await p.click('#rPausa'); await p.click('#rSalir'); ok((await p.textContent('main')).includes('base 1 · 4 %'), 'el menú muestra el avance');
  await p.click('[href="#/j/refugio"]'); await p.waitForSelector('#rJugar'); ok(await p.evaluate(() => window.refugio.s.hecha('gallina2') && window.refugio.s.nivel('mochila') === 1), 'al volver sigue la misma base');
  // al volver tras un rato con la app cerrada, los ayudantes vendieron
  await p.evaluate(() => { location.hash = '#/'; }); await p.waitForSelector('.ficha');
  await p.evaluate(() => { const q = JSON.parse(localStorage.getItem('je:refugio:partida')); Object.assign(q, { obras: ['gallina2', 'cajero'], ritmo: 2, hora: Date.now() - 3600e3, caja: 0 }); localStorage.setItem('je:refugio:partida', JSON.stringify(q)); });
  await p.click('[href="#/j/refugio"]'); await p.waitForSelector('#rJugar');
  ok(await p.evaluate(() => window.refugio.s.p.caja === 1200) && /ayudantes vendieron/.test(await p.textContent('#rPanel')), 'al volver cobra lo que vendieron los ayudantes, con tope de 10 minutos'); await foto('volver');
  await p.click('#rSalir'); await p.click('[href="#/j/refugio"]'); await p.waitForSelector('#rJugar'); ok(await p.evaluate(() => window.refugio.s.p.caja === 1200), 'y lo cobra una sola vez');
  await p.click('#rJugar');
  // toda la base y una horda con jefe, dibujando un cuadro cada tanto
  await p.evaluate(() => { const { s, dibujo } = window.refugio; let i = 0; const avanza = (n) => { while (n--) { s.paso(1 / 60); for (const e of s.tomarEventos()) dibujo.evento(e, s); if (++i % 90 === 0) dibujo.dibujar(s, 0.1, true); } };
    for (let k; (k = s.disponibles().find((q) => q !== 'autobus'));) { s.p.dinero = 1e5; s.mover(0, 0); [s.heroe.x, s.heroe.z] = s.plano.obras[k].en; avanza(40); } s.horda.n = s.p.hordas = 3; s.horda.falta = 0.1; [s.heroe.x, s.heroe.z] = [-390, 20]; avanza(700); });
  ok(await p.evaluate(() => window.refugio.s.p.obras.length === 24 && window.refugio.s.ayudantes.length === 6), 'se construyen las 24 primeras obras'); await p.waitForTimeout(1900); await foto('horda');
  ok(await p.evaluate(() => window.refugio.s.p.hordas === 4), 'llega la horda con jefe');
  // pedido especial: llega, se entrega desde la mochila y se cobra
  await p.evaluate(() => { const { s, dibujo } = window.refugio; for (let i = 0; i < 60 * 400 && s.pedido?.estado !== 'espera'; i++) { for (const z of s.zombis) z.vida = 0; s.paso(1 / 60); for (const e of s.tomarEventos()) dibujo.evento(e, s); if (i % 120 === 0) dibujo.dibujar(s, 0.1, true); } [s.heroe.x, s.heroe.z] = [180, -110]; s.heroe.carga.length = 0; });
  await p.waitForTimeout(900); ok(await p.evaluate(() => window.refugio.s.pedido?.estado === 'espera') && /^Pedido: .+ ×\d · /.test(await p.textContent('#rGuia')), 'llega un pedido especial y la guía lo dice: ' + await p.textContent('#rGuia')); await foto('pedido');
  const cobro = await p.evaluate(() => { const { s } = window.refugio, o = s.pedido, antes = s.p.dinero, debe = s.venta(o.q) * 5 * o.pide; s.heroe.carga.push(...Array(o.pide).fill(o.q)); [s.heroe.x, s.heroe.z] = s.plano.pedidos; s.mover(0, 0); let n = 0; for (let i = 0; i < 90; i++) { s.paso(1 / 60); for (const e of s.tomarEventos()) if (e.t === 'pedidoPaga') n += e.n; } return [n === debe, o.estado === 'va', s.heroe.carga.length, s.p.dinero - antes, debe]; });
  ok(cobro[0] && cobro[1] && cobro[2] === 0, 'entregarlo paga cinco veces el precio: ' + cobro[3]);
  await p.evaluate(() => { const { s } = window.refugio; s.p.dinero = 1e5; [s.heroe.x, s.heroe.z] = s.plano.obras.autobus.en; });
  await p.waitForSelector('#rViajar', { timeout: 40000 }); await foto('final'); await p.click('#rViajar'); await p.waitForTimeout(900); await foto('base2');
  ok(await p.evaluate(() => window.refugio.s.p.mundo === 1 && !window.refugio.s.p.obras.length && window.refugio.s.nivel('mochila') === 1), 'el autobús lleva a la base 2 con las mejoras');
  ok(await p.evaluate((z) => Object.keys(z).every((k) => localStorage.getItem(k) === z[k]), ajenos), 'no toca los otros juegos ni otras apps');
  ok(!errores.length, 'sin errores de consola ' + errores.join(' | '));
  await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
