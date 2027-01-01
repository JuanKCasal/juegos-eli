// Bases simuladas de «El refugio»: node pruebas/refugio.mjs [bases] [estilo] [semilla]
// Dos estilos: «atento» compra apenas puede; «tranquilo» se detiene a cada rato y camina más lento.
import { crearSimulacion, partidaNueva, revisarPartida } from '../juegos/refugio/simulacion.js';
import { crearAzar } from '../js/nucleo/azar.js';
import { MEJORAS, PRODUCTOS } from '../juegos/refugio/balance.js';

const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function jugar(mundo, mejoras, estilo, semilla, { ver = false, tope = 5400, previa } = {}) {
  const azar = crearAzar(semilla), s = crearSimulacion(previa || partidaNueva(mundo, mejoras), azar), T = s.plano, H = s.heroe, DT = 1 / 30;
  let pausa = 0, meta = null, pensar = 0, ultimo = 0, hueco = 0, antesDe = '', robado = 0, deHordas = 0, rotos = 0, mordidas = 0, pedidos = 0, cumplidos = 0, dePedidos = 0, atasco = 0, ax = H.x, az = H.z;
  const marcas = [];
  while (!s.ganada && s.tiempo < tope) {
    const p = s.p;
    if ((pensar -= DT) <= 0) {
      pensar = 0.25;
      const falta = (k) => s.costo(k) - (p.pagado[k] || 0), d = s.disponibles().sort((a, b) => falta(a) - falta(b));
      // mejoras baratas respecto de la próxima obra
      for (const k in MEJORAS) if ((p.mejoras[k] || 0) < MEJORAS[k].max && s.precioMejora(k) < p.dinero && s.precioMejora(k) < falta(d[0]) * 0.5) s.comprar(k);
      const obra = d.find((k) => falta(k) <= p.dinero), carga = H.carga.length, E = Object.values(s.estaciones);
      const destino = (q) => { const m = E.find((e) => e.usa?.includes(q) && e.dentro[q] < 8); return PRODUCTOS[q].crudo ? m?.entra : s.mostrador[q] < 10 ? T.mostrador.vende : m?.entra; };
      const o = s.pedido, vaPedido = estilo.pedidos && o && o.estado !== 'va', fuente = vaPedido && E.find((e) => e.da === o.q), lleva = vaPedido ? H.carga.filter((q) => q === o.q).length : 0;
      if (vaPedido && !(obra && o.queda > 20) && (lleva || fuente.n > 0 || H.carga.length >= s.capacidad)) { // salvo una obra que ya se puede pagar, el pedido manda: junta lo que falta y lo lleva; si está cargado de otra cosa, primero la deja
        const otra = H.carga.find((q) => q !== o.q), lleno = H.carga.length >= s.capacidad;
        meta = lleva && (lleva >= o.falta || lleno || fuente.n < 1) ? [T.pedidos, 34] : lleno ? [destino(otra) || T.basurero, 34] : [fuente.sale, 40];
      } else if (obra) meta = [T.obras[obra].en, 20];
      else if (p.caja > 0 && (p.caja + p.dinero >= falta(d[0]) || p.caja > falta(d[0]) * 0.3)) meta = [T.caja, 36];
      else if (carga && (carga >= s.capacidad || (pensar > 0 && !E.some((e) => e.n > 2 && Math.hypot(e.sale[0] - H.x, e.sale[1] - H.z) < 60)))) { const q = destino(H.carga.at(-1)); meta = q ? [q, 34] : [T.basurero, 34]; }
      else if (!s.hecha('cajero') && s.clientes.some((c) => c.estado === 'espera' && s.mostrador[c.q] > 0)) meta = [T.mostrador.vende, 30];
      else {
        // lo más valioso que haya para mover
        const nota = (e) => { const q = e.da, a = destino(q); if (!a || e.n < 1) return 0; const v = PRODUCTOS[q].crudo ? Math.max(...E.filter((m) => m.usa?.includes(q)).map((m) => PRODUCTOS[m.da].venta * 0.6), 0) : PRODUCTOS[q].venta; return v * Math.min(s.capacidad, e.n) / (120 + Math.hypot(H.x - e.sale[0], H.z - e.sale[1])); };
        const e = E.map((q) => [nota(q), q]).sort((a, b) => b[0] - a[0])[0]; meta = e[0] ? [e[1].sale, 40] : p.caja ? [T.caja, 36] : null;
      }
      if (estilo.pausa && azar.n() < estilo.pausa) pausa = azar.entre(1, 4);
    }
    pausa -= DT; const r = meta && pausa <= 0 ? s.rumbo(H.x, H.z, ...meta) : null; s.mover(...(r ? r.map((v) => v * estilo.paso) : [0, 0]));
    if (r && Math.hypot(H.x - ax, H.z - az) < 0.2) { if ((atasco += DT) > 5 && !H.aturdido) { console.log('ATASCO', H.x | 0, H.z | 0, meta); process.exitCode = 1; atasco = -1e9; } } else if (atasco > 0) atasco = 0; ax = H.x; az = H.z;
    s.paso(DT);
    for (const e of s.tomarEventos()) {
      if (e.t === 'obra') { if (s.tiempo - ultimo > hueco) { hueco = s.tiempo - ultimo; antesDe = e.id; } marcas.push(`${mmss(s.tiempo)} ${e.id}`); ultimo = s.tiempo; }
      if (e.t === 'roba') robado += e.n; if (e.t === 'hordaFin' || e.t === 'muere') deHordas += e.n; if (e.t === 'roto') rotos++; if (e.t === 'muerde') mordidas++; if (e.t === 'pedido') pedidos++; if (e.t === 'pedidoListo') cumplidos++; if (e.t === 'pedidoPaga') dePedidos += e.n;
    }
    if (!Number.isFinite(H.x + H.z + p.dinero + p.caja)) throw new Error('número inválido');
  }
  if (ver) console.log('   ' + marcas.join(' · '));
  return { s, t: s.tiempo, hueco, antesDe, robado, deHordas, rotos, mordidas, pedidos, cumplidos, dePedidos, hordas: s.p.hordas, obras: s.p.obras.length, ganado: s.p.ganado };
}
const ESTILOS = { atento: { paso: 1, pausa: 0.01, pedidos: true }, tranquilo: { paso: 0.85, pausa: 0.05 } }, mundos = Number(process.argv[2]) || 2;
for (const [nombre, estilo] of Object.entries(ESTILOS)) {
  if (process.argv[3] && process.argv[3] !== nombre) continue;
  let mejoras = {};
  for (let m = 0; m < mundos; m++) {
    const r = jugar(m, mejoras, estilo, (Number(process.argv[4]) || 7) + m, { ver: m === 0 }); mejoras = { ...r.s.p.mejoras };
    console.log(`${nombre} base ${m + 1}: ${mmss(r.t)} ${r.s.ganada ? '' : 'SIN TERMINAR '}· ${r.obras} obras · mayor espera entre obras ${mmss(r.hueco)} (antes de ${r.antesDe}) · ${r.hordas} hordas, portón roto ${r.rotos}, mordidas ${r.mordidas}, robado ${r.robado} · hordas dieron ${r.deHordas} de ${r.ganado} (${Math.round(r.deHordas / r.ganado * 100)} %), portón roto en ${Math.round(r.rotos / r.hordas * 100)} % · pedidos ${r.cumplidos} de ${r.pedidos}, dieron ${Math.round(r.dePedidos / r.ganado * 100)} %`);
    if (!r.s.ganada) process.exitCode = 1;
  }
}
// Guardar a mitad de camino y seguir da la misma base; los datos raros no rompen nada.
const a = jugar(1, {}, ESTILOS.atento, 3, { tope: 600 }).s, b = crearSimulacion(revisarPartida(JSON.parse(JSON.stringify(a.exportar()))), crearAzar(1));
const ver = (x) => { const e = x.exportar(); e.obras.sort(); e.mejoras = Object.entries(e.mejoras).sort(); return JSON.stringify(e); }, igual = ver(a) === ver(b); console.log(igual ? 'OK    guardar y seguir conserva la base' : 'FALLA guardar y seguir'); if (!igual) { process.exitCode = 1; console.log(ver(a), ver(b)); }
const revisa = (c, t) => { console.log(c ? 'OK   ' : 'FALLA', t); if (!c) process.exitCode = 1; };
{ // app cerrada: se cobra a la caja, con tope de 10 minutos
  const q = jugar(0, {}, ESTILOS.atento, 3, { tope: 900 }).s, caja = q.p.caja, ritmo = q.p.ritmo, corto = q.volver(30), medio = q.volver(300), mucho = q.volver(1e6);
  revisa(ritmo > 0.5 && corto === 0 && medio === Math.floor(ritmo * 300) && mucho === Math.floor(ritmo * 600) && q.p.caja === caja + medio + mucho && q.volver(NaN) === 0, `al volver, los ayudantes vendieron ${medio} en 5 minutos y ${mucho} como máximo`);
  const c = crearSimulacion(revisarPartida({ v: 1, obras: ['gallina2', 'cajero'], dinero: 10, pagado: { gallina3: 900 } }), crearAzar(1)); revisa(c.p.dinero === 835 && c.p.pagado.gallina3 === 75, 'si una obra bajó de precio, devuelve lo pagado de más');
  const f = crearSimulacion(partidaNueva(), crearAzar(1)); f.heroe.x = -140; f.heroe.z = -230; f.paso(1 / 60); revisa(f.heroe.x > -100 && f.heroe.z > -200, 'nadie queda encerrado fuera de la cerca');
}
for (const raro of [null, 5, {}, { v: 1, mundo: 'x', obras: ['zLab', 'nada'], dinero: -4, mejoras: { mochila: 99 }, existencias: { corral: 3 } }]) crearSimulacion(revisarPartida(raro), crearAzar(1)).paso(1 / 60);
console.log('OK    datos raros');
