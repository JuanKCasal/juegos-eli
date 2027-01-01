// Prueba de los trucos de «zombis» en Chromium con tamaño de celular: node pruebas/navegador-trucos.cjs [carpeta-para-capturas]
// Lo principal: que jugar con trucos nunca cambie el progreso ni el récord de verdad.
const { chromium, devices } = require('playwright');
const path = require('path'), { servir } = require('./servidor.cjs');
const salida = process.argv[2];
const srv = servir((f, b) => (f.endsWith(path.join('zombis', 'juego.js')) ? String(b).replace('  return {\n    iniciar: inicio', '  window.zombis = { get s() { return s; }, get dibujo() { return dibujo; } };\n$&') : b));
const ok = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };

(async () => {
  const url = await srv.url, nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await nav.newContext({ ...devices['Pixel 7'] }), p = await ctx.newPage(), errores = [];
  p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  const foto = async (n) => { if (salida) await p.screenshot({ path: path.join(salida, n + '.png') }); };
  const leer = (k) => p.evaluate((c) => JSON.parse(localStorage.getItem('je:zombis:' + c)), k);
  await p.goto(url);
  await p.evaluate(() => { const g = (k, v) => localStorage.setItem('je:zombis:' + k, JSON.stringify(v)); g('fluidez', 4); g('progreso', { v: 2, monedas: 120, taller: { vida: 2 }, armas: ['calcetines'], arma: 'calcetines', niveles: {}, mundos: { ciudad: { segundos: 310, victorias: 1 } }, mundo: 1 }); g('record', { v: 1, segundos: 310, bajas: 400, victorias: 1 }); });
  await p.click('[href="#/j/zombis"]'); await p.waitForSelector('#zJugar');
  // trucos: todo se abre, pero el progreso y el récord de verdad no cambian
  const antes = JSON.stringify([await leer('progreso'), await leer('record')]), igual = async () => JSON.stringify([await leer('progreso'), await leer('record')]) === antes;
  await p.click('#zTrucos'); ok(await p.isDisabled('[data-truco="inmortal"]'), 'los trucos empiezan apagados');
  await p.click('[data-truco="modo"]'); for (const t of ['inmortal', 'arsenal']) await p.click(`[data-truco="${t}"]`); await foto('t1-trucos');
  await p.click('#zVolver'); for (let i = 0; i < 3; i++) await p.click('#zDespues'); await foto('t2-portada');
  ok(await p.isEnabled('#zJugar') && (await p.textContent('.z-bolsa')).includes('∞'), 'con trucos se abren todos los mundos y las monedas no se acaban');
  await p.click('#zJugar');
  ok(await p.evaluate(() => { const s = window.zombis.s; s.zombis.length = 0; for (let i = 0; i < 3600; i++) { if (s.opciones) s.elegir(0); else s.paso(1 / 60); } return s.vida >= 100 && s.armas.length === 7 && s.armas.every((a) => a.nivel === 6); }), 'vida infinita y arsenal completo');
  await p.waitForTimeout(400); await p.evaluate(() => { const s = window.zombis.s; while (s.opciones) s.elegir(0); document.querySelector('#zPanel').hidden = true; }); await foto('t3-partida');
  await p.click('#zPausa'); await p.click('#zTrucos'); await foto('t4-en-partida');
  ok(await p.isDisabled('[data-truco="modo"]'), 'el modo trucos no se apaga en plena partida');
  await p.click('[data-accion="jefe"]'); await p.waitForFunction(() => window.zombis.s.jefe || (document.querySelector('.z-carta')?.click(), false), null, { polling: 320, timeout: 20000 });
  ok(await p.isVisible('#zJefe'), 'se puede llamar al jefe');
  await p.waitForFunction(() => document.querySelector('#zPanel').hidden || (document.querySelector('.z-carta')?.click(), false), null, { polling: 320, timeout: 20000 });
  await p.evaluate(() => { window.zombis.s.monedas += 500; }); await p.click('#zPausa'); await p.click('#zInicio');
  ok(await igual(), 'jugar con trucos no cambia el progreso ni el récord');
  ok(JSON.stringify(Object.keys((await leer('progreso')).logros)) === '["ciudad"]', 'con trucos no se ganan logros, y la victoria que ya estaba sí cuenta');
  await p.click('#zTrucos'); await p.click('[data-truco="modo"]'); await p.click('#zVolver');
  ok(await igual() && !(await p.textContent('.z-bolsa')).includes('∞'), 'al apagarlos vuelve el progreso de verdad');
  // encender en plena partida: lo ganado antes se guarda y lo de después no
  await p.click('#zJugar'); await p.evaluate(() => { window.zombis.s.monedas = 7; }); await p.click('#zPausa');
  const previas = (await leer('progreso')).monedas; await p.click('#zTrucos'); await p.click('[data-truco="modo"]'); await p.click('#zVolver');
  await p.evaluate(() => { const s = window.zombis.s; s.monedas += 900; s.tiempo += 3000; }); await p.click('#zSeguir'); await p.click('#zPausa'); await p.click('#zInicio');
  const despues = await leer('progreso');
  ok(previas === JSON.parse(antes)[0].monedas + 7 && despues.monedas === previas && Object.values(despues.mundos).every((m) => m.segundos < 3000), 'encender los trucos a mitad de partida conserva lo ganado y no suma lo demás');
  await p.click('#zTrucos'); await p.click('[data-truco="modo"]'); await p.click('#zVolver');
  ok(!errores.length, 'sin errores de consola ' + errores.join(' | '));
  await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
