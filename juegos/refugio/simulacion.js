// Reglas de «El refugio», sin pantalla. El suelo es x, z; `paso(dt)` avanza y `tomarEventos` cuenta lo que pasó.
import { AUSENCIA, HEROE, AYUDANTE, CLIENTE, PEDIDO, CAMINO, TOPE, PRODUCTOS, MEJORAS, HORDA, PORTON, TORRE, ZOMBIS, LADO_OBRA, plano, subida } from './balance.js';

const { hypot, min, max, floor, round, abs, sign } = Math;
const CELDA = 20, X0 = -460, Z0 = -490, NX = 39, NZ = 49, MEDIO_PORTON = 42;

/** Partida nueva. Las mejoras y los billetes que se pasen vienen de la base anterior. */
export const partidaNueva = (mundo = 0, mejoras = {}, extra = {}) => ({ v: 1, mundo, dinero: 0, caja: 0, obras: [], pagado: {}, mejoras, hordas: 0, tiempo: 0, existencias: {}, ganado: 0, ritmo: 0, ...extra });
/** Deja solo valores conocidos en lo leído del teléfono. */
export function revisarPartida(p) {
  const num = (v, tope = 1e12) => min(tope, max(0, floor(Number(v)) || 0));
  if (!p || typeof p !== 'object' || !(p.v >= 1)) return partidaNueva();
  const mundo = num(p.mundo, 999), t = plano(mundo), r = partidaNueva(mundo);
  for (const k of ['dinero', 'caja', 'hordas', 'tiempo', 'ganado']) r[k] = num(p[k]); r.ritmo = min(1e9, max(0, Number(p.ritmo) || 0));
  for (const k in MEJORAS) { const n = num(p.mejoras?.[k], MEJORAS[k].max); if (n) r.mejoras[k] = n; }
  // se respeta el orden: una obra solo vale si existe lo que pide
  const hechas = new Set(Array.isArray(p.obras) ? p.obras : []);
  for (const k in t.obras) if (hechas.has(k) && (t.obras[k].pide || []).every((q) => r.obras.includes(q))) r.obras.push(k);
  for (const k in t.obras) { const n = num(p.pagado?.[k]); if (n && !r.obras.includes(k)) r.pagado[k] = n; }
  const e = p.existencias; if (e && typeof e === 'object') for (const k of [...Object.keys(t.estaciones), 'mostrador']) if (e[k] && typeof e[k] === 'object') { r.existencias[k] = {}; for (const q of ['n', ...Object.keys(PRODUCTOS)]) if (e[k][q]) r.existencias[k][q] = num(e[k][q], 20); }
  return r;
}

export function crearSimulacion(partida, azar) {
  const p = partida, T = plano(p.mundo), K = subida(p.mundo), eventos = [];
  const avisa = (t, o = {}) => eventos.push({ t, ...o });
  const hecha = (id) => p.obras.includes(id), nivel = (k) => p.mejoras[k] || 0;
  const costo = (id) => round(T.obras[id].precio * K.costo), venta = (q) => round(PRODUCTOS[q].venta * K.venta * (1 + 0.1 * nivel('precios')));
  const precioMejora = (id) => round(MEJORAS[id].precio * MEJORAS[id].sube ** nivel(id));

  const s = {
    p, plano: T, tiempo: 0, estaciones: {}, mostrador: {}, zonas: ['patio'], cajas: [], clientes: [], ayudantes: [], zombis: [], balas: [], torres: [], ganada: false,
    heroe: { x: 150, z: 20 * T.espejo, giro: 0.8, vx: 0, vz: 0, marcha: 0, carga: [], quieto: 0, aturdido: 0, gracia: 0, recarga: 0, mano: 0 },
    porton: { x: -100, vida: 1, total: 1, roto: false, golpe: 0 }, horda: { falta: HORDA.primera, activa: false, n: p.hordas, porSalir: [], jefe: null },
    pedido: null, // cliente especial: { q, pide, falta, queda, estado: llega, espera o va }
    costo, venta, hecha, nivel, precioMejora, paso, mover, comprar, volver, guia, disponibles, exportar, campo, rumbo, tomarEventos: () => eventos.splice(0),
    get capacidad() { return HEROE.carga + 2 * nivel('mochila'); },
    get avance() { return p.obras.length / Object.keys(T.obras).length; }
  };
  const H = s.heroe;
  let pedidoFalta = PEDIDO.cada[0];
  let clienteFalta = 1.5, entrega = 0, serie = 0, cobro = 0;

  /* ---------- Terreno ---------- */
  const caja = (x, z, w, d, tipo) => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, tipo });
  function cercas() { // un tramo por cada borde que no da a otra zona abierta
    const r = [], ab = s.zonas.map((k) => T.zonas[k]);
    for (const [a, b, c, d] of ab) {
      const hay = (x, z) => ab.some((q) => x > q[0] && x < q[1] && z > q[2] && z < q[3]), mx = (a + b) / 2, mz = (c + d) / 2;
      if (!hay(a - 20, mz)) { const puerta = c < 0 && d > 0; r.push(...(puerta ? [[a, c, a, -MEDIO_PORTON], [a, MEDIO_PORTON, a, d]] : [[a, c, a, d]])); }
      if (!hay(b + 20, mz)) r.push(...(c < 0 && d > 0 ? [[b, c, b, -78], [b, 78, b, d]] : [[b, c, b, d]]));
      if (!hay(mx, c - 20)) r.push([a, c, b, c]);
      if (!hay(mx, d + 20)) r.push([a, d, b, d]);
    }
    return r;
  }
  let campos = new Map(), libre = null;
  function terreno() {
    s.porton.x = min(...s.zonas.map((k) => T.zonas[k][0]));
    s.cercas = cercas(); const l = s.cajas = s.cercas.map(([a, c, b, d]) => caja((a + b) / 2, (c + d) / 2, b - a + 10, d - c + 10, 'cerca'));
    l.push(caja(s.porton.x, 0, 12, MEDIO_PORTON * 2, 'porton'), caja(...T.mostrador.c, ...T.mostrador.d), caja(...T.basurero, 26, 26));
    for (const e of Object.values(s.estaciones)) { l.push(caja(...e.c, ...e.d), caja(...e.sale, 40, 40)); if (e.entra) l.push(caja(...e.entra, 40, 40)); }
    s.torres.forEach((t, i) => { t.x = s.porton.x + 48; t.z = (i ? 1 : -1) * PORTON.torres * T.espejo; l.push(caja(t.x, t.z, 26, 26)); });
    campos = new Map(); libre = new Uint8Array(NX * NZ);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const x = X0 + i * CELDA, z = Z0 + j * CELDA;
      libre[j * NX + i] = s.zonas.some((k) => { const q = T.zonas[k]; return x >= q[0] && x <= q[1] && z >= q[2] && z <= q[3]; }) && !l.some((c) => x > c.x0 - 12 && x < c.x1 + 12 && z > c.z0 - 12 && z < c.z1 + 12) ? 1 : 0;
    }
  }
  /** Distancias desde cada casilla hasta un lugar: sirve para que cualquiera llegue rodeando las cosas. */
  function campo([x, z], radio = 42) {
    const clave = round(x) + ',' + round(z) + ',' + radio; let d = campos.get(clave); if (d) return d;
    d = new Float32Array(NX * NZ).fill(1e9); let cola = [];
    for (let q = radio; !cola.length && q < 200; q += 10) for (let k = 0; k < d.length; k++) if (libre[k] && hypot(X0 + k % NX * CELDA - x, Z0 + floor(k / NX) * CELDA - z) < q) { d[k] = 0; cola.push(k); }
    while (cola.length) {
      const otra = []; for (const k of cola) { const i = k % NX, j = floor(k / NX); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const q = (j + b) * NX + i + a; if (i + a < 0 || i + a >= NX || j + b < 0 || j + b >= NZ || !libre[q]) continue; if (a && b && (!libre[j * NX + i + a] || !libre[(j + b) * NX + i])) continue; const v = d[k] + (a && b ? 1.414 : 1); if (v < d[q] - 1e-4) { d[q] = v; otra.push(q); } } }
      cola = otra;
    }
    campos.set(clave, d); return d;
  }
  /** Dirección [x, z] para acercarse a un lugar desde (x, z), o null si ya se llegó. */
  function rumbo(x, z, a, radio = 42) {
    if (hypot(a[0] - x, a[1] - z) < radio + 4) return null;
    const d = campo(a, radio), i = round((x - X0) / CELDA), j = round((z - Z0) / CELDA); let r = null;
    for (const lejos of [1, 2, 3]) { // se mira primero lo más cercano que se vea sin nada en medio
      let mejor = 1e9;
      for (let u = -lejos; u <= lejos; u++) for (let v = -lejos; v <= lejos; v++) {
        const q = (j + v) * NX + i + u; if (i + u < 0 || i + u >= NX || j + v < 0 || j + v >= NZ || d[q] > 1e8) continue;
        const cx = X0 + (i + u) * CELDA - x, cz = Z0 + (j + v) * CELDA - z, l = hypot(cx, cz), w = d[q] + l / CELDA; if (l < 4 || w >= mejor || !despejado(x, z, cx, cz)) continue;
        mejor = w; r = [cx / l, cz / l];
      }
      if (r) break;
    }
    if (!r) { const l = hypot(a[0] - x, a[1] - z) || 1; r = [(a[0] - x) / l, (a[1] - z) / l]; }
    return r;
  }
  const despejado = (x, z, dx, dz) => !s.cajas.some((c) => { for (const k of [0.3, 0.65, 1]) { const a = x + dx * k, b = z + dz * k; if (a > c.x0 - 7 && a < c.x1 + 7 && b > c.z0 - 7 && b < c.z1 + 7) return true; } return false; });
  function empujar(o, radio, salvo) { // saca a alguien de adentro de las cosas
    for (const c of s.cajas) {
      if (salvo && salvo(c)) continue;
      const px = max(c.x0, min(c.x1, o.x)), pz = max(c.z0, min(c.z1, o.z)), dx = o.x - px, dz = o.z - pz, l = hypot(dx, dz);
      if (l >= radio) continue;
      if (l > 0.001) { o.x = px + dx / l * radio; o.z = pz + dz / l * radio; } else { const a = o.x - c.x0, b = c.x1 - o.x, e = o.z - c.z0, f = c.z1 - o.z, m = min(a, b, e, f); if (m === a) o.x = c.x0 - radio; else if (m === b) o.x = c.x1 + radio; else if (m === e) o.z = c.z0 - radio; else o.z = c.z1 + radio; }
    }
  }

  /** Devuelve adentro a quien haya quedado al otro lado de la cerca (un empujón podía atravesarla). */
  function encerrar(o, radio) {
    let mejor = null, d = 1e9;
    for (const k of s.zonas) { const q = T.zonas[k]; if (o.x >= q[0] && o.x <= q[1] && o.z >= q[2] && o.z <= q[3]) return; const x = max(q[0] + radio, min(q[1] - radio, o.x)), z = max(q[2] + radio, min(q[3] - radio, o.z)), l = hypot(x - o.x, z - o.z); if (l < d) { d = l; mejor = [x, z]; } }
    [o.x, o.z] = mejor;
  }

  /* ---------- Obras ---------- */
  function poner(id, e = {}) { const q = T.estaciones[id]; s.estaciones[id] = { id, ...q, nivel: 1, n: e.n || 0, dentro: Object.fromEntries((q.usa || []).map((k) => [k, e[k] || 0])), reloj: 0, marcha: false }; }
  function aplicar(id, nueva) {
    const o = T.obras[id];
    if (o.zona) s.zonas.push(o.zona);
    if (o.pone) poner(o.pone, nueva ? {} : p.existencias[o.pone]);
    if (o.sube) s.estaciones[o.sube].nivel++;
    if (o.torre) s.torres.push({ x: 0, z: 0, giro: -Math.PI / 2, recarga: 0, tiro: 0 });
    if (o.ayuda) { const c = o.ayuda === 'cajero'; s.ayudantes.push({ id, viajes: c ? null : o.ayuda, x: nueva ? o.en[0] : c ? T.mostrador.cajero[0] : 120, z: nueva ? o.en[1] : c ? T.mostrador.cajero[1] : 0, giro: 0, carga: [], marcha: 0, viaje: null, mano: 0, espera: 0, n: s.ayudantes.length }); }
    if (nueva) { p.obras.push(id); delete p.pagado[id]; avisa('obra', { id, x: o.en[0], z: o.en[1], zona: o.zona }); if (o.zona || o.torre) repararPorton(); }
  }
  function disponibles() { return Object.keys(T.obras).filter((k) => !hecha(k) && (T.obras[k].pide || []).every(hecha)); }
  function repararPorton() { const q = s.porton; q.total = PORTON.vida + PORTON.nivel * nivel('porton'); q.vida = q.total; q.roto = false; }
  function comprar(id) { // mejoras del panel
    const c = precioMejora(id); if (p.dinero < c || nivel(id) >= MEJORAS[id].max) return false;
    p.dinero -= c; p.mejoras[id] = nivel(id) + 1; if (id === 'porton') { const q = s.porton; q.total += PORTON.nivel; if (!q.roto) q.vida += PORTON.nivel; }
    avisa('mejora', { id }); return true;
  }
  /** Lo que los ayudantes vendieron mientras la app estaba cerrada: queda en la caja. Necesita cajero. */
  function volver(segundos) {
    if (!(segundos >= AUSENCIA.minimo) || !hecha('cajero')) return 0;
    const n = floor(p.ritmo * min(AUSENCIA.tope, segundos)); p.caja += n; p.ganado += n; return n;
  }
  // si una obra ahora cuesta menos de lo que ya se había pagado, se devuelve la diferencia
  for (const id in p.pagado) { const sobra = p.pagado[id] - costo(id); if (sobra > 0) { p.dinero += sobra; p.pagado[id] -= sobra; } }
  poner('corral', p.existencias.corral || { n: 4 }); for (const q in PRODUCTOS) s.mostrador[q] = min(TOPE.mostrador, p.existencias.mostrador?.[q] || 0);
  for (const id of p.obras) aplicar(id, false); repararPorton(); terreno();
  s.ganada = hecha('autobus');

  const usado = (q) => !PRODUCTOS[q].crudo || Object.values(s.estaciones).some((e) => e.usa?.includes(q));
  const vendibles = () => Object.values(s.estaciones).map((e) => e.da).filter((q) => !PRODUCTOS[q].crudo);

  /* ---------- Producción ---------- */
  function producir(dt) {
    const k = 1 + 0.12 * nivel('maquinas');
    for (const e of Object.values(s.estaciones)) {
      const cada = e.cada / e.nivel / k; e.marcha = false;
      if (e.n >= e.tope) continue;
      if (e.tipo === 'maquina' && !e.reloj) { if (!e.usa.every((q) => e.dentro[q] > 0)) continue; for (const q of e.usa) e.dentro[q]--; e.reloj = 1e-6; }
      e.marcha = true; e.reloj += dt;
      if (e.reloj >= cada) { e.reloj = 0; e.n++; avisa('hecho', { id: e.id, q: e.da }); }
    }
  }
  const lugar = (a, q) => (a === 'mostrador' ? TOPE.mostrador - s.mostrador[q] : TOPE.entrada - (s.estaciones[a]?.dentro[q] ?? TOPE.entrada));
  const punto = (a) => (a === 'mostrador' ? T.mostrador.vende : s.estaciones[a].entra);
  function dejar(quien, i, a) { const q = quien.carga.splice(i, 1)[0]; if (a === 'pedido') cumplir(q); else if (a === 'mostrador') s.mostrador[q]++; else s.estaciones[a].dentro[q]++; if (quien !== H && a === 'mostrador') p.ritmo += venta(q) / AUSENCIA.memoria; avisa('mueve', { q, de: [quien.x, quien.z], a, quien: quien === H ? 'heroe' : 'ayudante' }); }
  function tomar(quien, e) { e.n--; quien.carga.push(e.da); avisa('mueve', { q: e.da, de: e.sale, a: quien, quien: quien === H ? 'heroe' : 'ayudante' }); }
  const enVenta = (o) => abs(o.x - T.mostrador.vende[0]) < 48 && abs(o.z - T.mostrador.vende[1]) < 66;

  /* ---------- Héroe ---------- */
  let pide = [0, 0];
  /** Dirección pedida por el jugador, ya en ejes del mundo y de largo 0 a 1. */
  function mover(x, z) { pide = [x, z]; }
  function heroe(dt) {
    H.gracia = max(0, H.gracia - dt); H.aturdido = max(0, H.aturdido - dt);
    const v = HEROE.velocidad * (1 + 0.08 * nivel('zapatillas')), l = hypot(...pide), va = l > 0.15 && !H.aturdido;
    H.marcha = va ? min(1, l) : 0; if (va) { H.x += pide[0] * v * dt; H.z += pide[1] * v * dt; H.giro = Math.atan2(pide[0], pide[1]); }
    H.quieto = va ? 0 : H.quieto + dt; empujar(H, HEROE.radio); encerrar(H, HEROE.radio + 6);
    // manos: deja antes de tomar, de a una cosa
    if ((H.mano -= dt) <= 0 && !H.aturdido) {
      H.mano = HEROE.mano; let listo = false; const cerca = ([x, z]) => hypot(H.x - x, H.z - z) < HEROE.alcance, o = s.pedido;
      if (o?.estado === 'espera' && cerca(T.pedidos)) { const i = H.carga.lastIndexOf(o.q); if (i >= 0) { dejar(H, i, 'pedido'); listo = true; } }
      for (const e of Object.values(s.estaciones)) if (!listo && e.entra && cerca(e.entra)) { const i = H.carga.findLastIndex((q) => e.usa.includes(q) && lugar(e.id, q) > 0); if (i >= 0) { dejar(H, i, e.id); listo = true; } }
      if (!listo && enVenta(H)) { const i = H.carga.findLastIndex((q) => !PRODUCTOS[q].crudo && lugar('mostrador', q) > 0); if (i >= 0) { dejar(H, i, 'mostrador'); listo = true; } }
      for (const e of Object.values(s.estaciones)) if (!listo && e.n > 0 && H.carga.length < s.capacidad && cerca(e.sale) && usado(e.da)) { tomar(H, e); listo = true; }
      if (!listo && H.carga.length && H.quieto > 0.6 && hypot(H.x - T.basurero[0], H.z - T.basurero[1]) < 46) { const q = H.carga.pop(); avisa('mueve', { q, de: [H.x, H.z], a: 'basurero', quien: 'heroe' }); H.mano = 0.18; }
    }
    // dinero: cobra la caja y paga la obra donde está parado
    if (p.caja > 0 && hypot(H.x - T.caja[0], H.z - T.caja[1]) < 50 && (cobro -= dt) <= 0) { const n = max(1, Math.ceil(p.caja * 0.16)); p.caja -= n; p.dinero += n; cobro = 0.05; avisa('cobra', { n }); }
    s.pagando = null;
    if (H.quieto > 0.15 && p.dinero > 0) for (const id of disponibles()) {
      const [x, z] = T.obras[id].en; if (abs(H.x - x) > LADO_OBRA / 2 + 4 || abs(H.z - z) > LADO_OBRA / 2 + 4) continue;
      const c = costo(id), n = min(p.dinero, c - (p.pagado[id] || 0), max(1, Math.ceil(c * dt / 1.1))); p.dinero -= n; p.pagado[id] = (p.pagado[id] || 0) + n; s.pagando = id; avisa('paga', { id });
      if (p.pagado[id] >= c) { aplicar(id, true); terreno(); if (T.obras[id].final) { s.ganada = true; avisa('final'); } }
      break;
    }
    // tirachinas: dispara solo
    H.recarga -= dt; if (H.recarga <= 0 && !H.aturdido) { const e = blanco(H, HEROE.tiro); if (e) { H.recarga = HEROE.cada; disparar(H, e, HEROE.dano * (1 + 0.5 * nivel('arma')), 360); if (!va) H.giro = Math.atan2(e.x - H.x, e.z - H.z); } }
  }

  /* ---------- Clientes ---------- */
  function clientes(dt) {
    const vale = vendibles(), cada = max(CLIENTE.minimo, CLIENTE.cada / (1 + 0.35 * (vale.length - 1)) / (1 + 0.15 * nivel('cartel')));
    const puestos = s.clientes.filter((c) => c.estado !== 'va');
    if ((clienteFalta -= dt) <= 0 && puestos.length < CLIENTE.puestos) {
      clienteFalta = cada * azar.entre(0.7, 1.3); const libres = [2, 1, 3, 0, 4].filter((i) => !puestos.some((c) => c.puesto === i)), lado = azar.n() < 0.5 ? -1 : 1;
      const peso = (q) => 1 + (s.mostrador[q] > 2 ? 2 : 0); let r = azar.n() * vale.reduce((a, q) => a + peso(q), 0), q = vale[0]; for (const v of vale) if ((r -= peso(v)) <= 0) { q = v; break; }
      s.clientes.push({ n: serie++, x: CAMINO + azar.entre(-16, 16), z: lado * 420, lado, puesto: libres[0], estado: 'llega', q, falta: 1 + floor(azar.n() * CLIENTE.maximo), giro: 0, marcha: 1, espera: 0 });
    }
    const mano = s.ayudantes.some((a) => !a.viajes && a.enPuesto) || enVenta(H); s.atendido = mano; entrega -= dt;
    for (const c of s.clientes) {
      const mz = (c.puesto - 2) * 33, meta = c.estado === 'va' ? [CAMINO, c.lado * -460] : c.estado === 'llega' && abs(c.z - mz) > 30 ? [CAMINO, mz] : [352, mz], dx = meta[0] - c.x, dz = meta[1] - c.z, l = hypot(dx, dz);
      if (c.estado === 'va' && abs(c.x - CAMINO) > 12 && l > 1) { c.x += 50 * dt; }
      if (l > 3) { const v = min(l, CLIENTE.velocidad * dt); c.x += dx / l * v; c.z += dz / l * v; c.giro = Math.atan2(dx, dz); c.marcha = 1; }
      else { c.marcha = 0; if (c.estado === 'llega') c.estado = 'espera'; if (c.estado === 'va') c.fuera = true; c.giro = -Math.PI / 2; }
      if (c.estado === 'espera' && (c.espera += dt) > 24) { c.estado = 'va'; avisa('seVa', { x: c.x, z: c.z }); }
    }
    if (mano && entrega <= 0) { const c = s.clientes.filter((q) => q.estado === 'espera' && s.mostrador[q.q] > 0).sort((a, b) => a.n - b.n)[0]; if (c) { entrega = CLIENTE.entrega; s.mostrador[c.q]--; c.falta--; c.espera = 0; const n = venta(c.q); p.caja += n; p.ganado += n; avisa('vende', { q: c.q, n, x: c.x, z: c.z }); if (!c.falta) { c.estado = 'va'; c.feliz = true; } } }
    s.clientes = s.clientes.filter((c) => !c.fuera);
  }

  /* ---------- Pedidos especiales ---------- */
  function cumplir(q) { // se paga cada unidad al entregarla: lo llevado a medias no se pierde
    const o = s.pedido, n = venta(q) * PEDIDO.paga; o.falta--; o.pago += n; p.dinero += n; p.ganado += n; avisa('pedidoPaga', { n, x: o.x, z: o.z });
    if (!o.falta) { o.estado = 'va'; o.feliz = true; avisa('pedidoListo', { n: o.pago, q, x: o.x, z: o.z }); }
  }
  function pedidos(dt) {
    const o = s.pedido, [, pz] = T.pedidos, px = 340, h = s.horda; if (hecha(PEDIDO.desde)) pedidoFalta -= dt;
    if (!o) {
      if (!hecha(PEDIDO.desde) || s.ganada || pedidoFalta > 0) return;
      // lo más nuevo y caro se pide más seguido
      if (h.activa || (hecha(HORDA.desde) && h.falta < HORDA.aviso + 8)) return; // espera a que pase la horda
      const vale = vendibles(), q = vale[floor(vale.length * azar.n() ** 0.5)], pide = PEDIDO.minimo + floor(azar.n() * (PEDIDO.maximo - PEDIDO.minimo + 1)), lado = sign(pz);
      pedidoFalta = azar.entre(...PEDIDO.cada); s.pedido = { n: serie++, q, pide, falta: pide, queda: PEDIDO.espera, pago: 0, estado: 'llega', x: CAMINO, z: lado * 420, lado, giro: 0, marcha: 1 };
      avisa('pedido', { q, n: pide }); return;
    }
    if (o.estado === 'espera') { o.marcha = 0; o.giro = -Math.PI / 2; if ((o.queda -= dt) <= 0) { o.estado = 'va'; avisa('pedidoSeVa'); } return; }
    const meta = o.estado === 'llega' ? (abs(o.z - pz) > 6 && o.x > px + 30 ? [CAMINO, pz] : [px, pz]) : o.x < CAMINO - 6 ? [CAMINO, o.z] : [CAMINO, o.lado * 460], dx = meta[0] - o.x, dz = meta[1] - o.z, l = hypot(dx, dz), v = CLIENTE.velocidad * 1.3 * dt;
    if (l > v) { o.x += dx / l * v; o.z += dz / l * v; o.giro = Math.atan2(dx, dz); o.marcha = 1; } else { o.x = meta[0]; o.z = meta[1]; if (o.estado === 'llega' && o.x === px) o.estado = 'espera'; else if (o.estado === 'va' && abs(o.z) > 455) s.pedido = null; }
  }

  /* ---------- Ayudantes ---------- */
  function elegirViaje(a, tope) {
    let mejor = null, nota = 0;
    a.viajes.forEach(([de, hacia], i) => {
      const e = s.estaciones[de]; if (!e || (hacia !== 'mostrador' && !s.estaciones[hacia])) return;
      const q = e.da, cabe = lugar(hacia, q), n = min(tope, e.n, cabe); if (n <= 0) return;
      const v = n / tope + (hacia === 'mostrador' ? 0.25 : (TOPE.entrada - (TOPE.entrada - cabe)) / TOPE.entrada * 0.6) + i * 0.01; if (v > nota) { nota = v; mejor = { de, a: hacia, q, n }; }
    });
    return mejor;
  }
  function ayudantes(dt) {
    const v = AYUDANTE.velocidad * (1 + 0.12 * nivel('ayudantes')), tope = AYUDANTE.carga + nivel('ayudantes');
    for (const a of s.ayudantes) {
      a.mano -= dt; let meta = null, radio = 42;
      if (!a.viajes) { const [x, z] = T.mostrador.cajero, d = hypot(a.x - x, a.z - z); a.enPuesto = d < 14; if (!a.enPuesto) { meta = [x, z]; radio = 10; if (d < 40) { a.x += (x - a.x) / d * v * dt; a.z += (z - a.z) / d * v * dt; a.marcha = 1; a.giro = Math.atan2(x - a.x, z - a.z); continue; } } else a.giro = Math.PI / 2; }
      else if (!a.viaje) { if ((a.espera -= dt) <= 0) { a.viaje = elegirViaje(a, tope); a.espera = 0.4; a.va = 'toma'; } }
      else if (a.va === 'toma') {
        const e = s.estaciones[a.viaje.de]; meta = e.sale;
        if (!rumbo(a.x, a.z, meta)) { meta = null; a.giro = Math.atan2(e.sale[0] - a.x, e.sale[1] - a.z); if (a.mano <= 0) { a.mano = AYUDANTE.mano; if (e.n > 0 && a.carga.length < tope && lugar(a.viaje.a, e.da) > a.carga.length) tomar(a, e); else if (a.carga.length) { a.va = 'deja'; a.espera = 0; } else a.viaje = null; } }
      } else {
        meta = punto(a.viaje.a); radio = a.viaje.a === 'mostrador' ? 34 : 42;
        if (!rumbo(a.x, a.z, meta, radio)) { a.giro = Math.atan2(meta[0] - a.x, meta[1] - a.z); meta = null; if (a.viaje.a === 'mostrador') a.giro = Math.PI / 2; if (!a.carga.length) a.viaje = null; else if (a.mano <= 0) { if (lugar(a.viaje.a, a.carga.at(-1)) > 0) { a.mano = AYUDANTE.mano; a.espera = 0; dejar(a, a.carga.length - 1, a.viaje.a); } else if (a.viaje.a !== 'mostrador' && (a.espera += dt) > 4) { a.carga.pop(); a.espera = 3; avisa('humo', { x: a.x, z: a.z }); } } }
      }
      const r = meta && rumbo(a.x, a.z, meta, radio); a.marcha = r ? 1 : 0;
      if (r) { a.dx = (a.dx ?? r[0]) + (r[0] - (a.dx ?? 0)) * min(1, dt * 10); a.dz = (a.dz ?? r[1]) + (r[1] - (a.dz ?? 0)) * min(1, dt * 10); const l = hypot(a.dx, a.dz) || 1; a.x += a.dx / l * v * dt; a.z += a.dz / l * v * dt; a.giro = Math.atan2(a.dx, a.dz); }
      empujar(a, AYUDANTE.radio - 2); encerrar(a, AYUDANTE.radio + 6);
    }
  }

  /* ---------- Hordas ---------- */
  function blanco(o, alcance) { let m = null, d = alcance; for (const e of s.zombis) { if (e.vida <= 0) continue; const l = hypot(e.x - o.x, e.z - o.z); if (l < d) { d = l; m = e; } } return m; }
  function disparar(o, e, dano, v) { const l = hypot(e.x - o.x, e.z - o.z) || 1; s.balas.push({ x: o.x, z: o.z, e, dano, v, vx: (e.x - o.x) / l, vz: (e.z - o.z) / l, t: 1.4, torre: o !== H }); avisa('disparo', { x: o.x, z: o.z, torre: o !== H }); }
  function llamarHorda() {
    const h = s.horda; h.n = ++p.hordas; h.activa = true; h.intacto = true; h.jefe = null; const n = min(HORDA.maximo, round(HORDA.base + h.n * HORDA.crece)), tipos = Object.keys(ZOMBIS).filter((k) => k !== 'jefe' && (ZOMBIS[k].desde || 0) <= h.n + p.mundo * 2);
    h.porSalir = Array.from({ length: n }, (_, i) => ({ tipo: azar.n() < 0.55 ? 'comun' : tipos[floor(azar.n() * tipos.length)], t: i * 0.7 })); if (h.n % HORDA.jefeCada === 0) h.porSalir.push({ tipo: 'jefe', t: n * 0.4 });
    h.porRobar = Math.ceil(p.caja * HORDA.roba) + 5; h.reloj = 0; h.total = h.porSalir.length; avisa('horda', { n: h.n, jefe: h.n % HORDA.jefeCada === 0 });
  }
  function hordas(dt) {
    const h = s.horda, q = s.porton; q.golpe = max(0, q.golpe - dt);
    if (!h.activa) { if (!hecha(HORDA.desde) || s.ganada) return; const antes = h.falta; h.falta -= dt; if (antes > HORDA.aviso && h.falta <= HORDA.aviso) avisa('avisoHorda', { jefe: (h.n + 1) % HORDA.jefeCada === 0 }); if (h.falta <= 0) llamarHorda(); return; }
    h.reloj += dt; const dura = K.zombi * (1 + h.n * 0.07);
    h.porSalir = h.porSalir.filter((o) => { if (o.t > h.reloj) return true; const z = ZOMBIS[o.tipo], vida = z.vida * dura; const e = { tipo: o.tipo, x: q.x - HORDA.lejos + azar.entre(-30, 30), z: azar.entre(-120, 120), carril: o.tipo === 'jefe' ? 0 : azar.entre(-34, 34), vida, total: vida, giro: Math.PI / 2, n: serie++, golpe: 0, muerde: 0, fase: azar.n() * 9 }; s.zombis.push(e); if (o.tipo === 'jefe') h.jefe = e; return false; });
    for (const e of s.zombis) {
      const z = ZOMBIS[e.tipo], radio = e.tipo === 'jefe' ? 26 : 11; e.golpe = max(0, e.golpe - dt); e.muerde -= dt; let d = null; e.marcha = 1;
      if (e.x < q.x + 16) { // todavía afuera
        if (!q.roto && e.x > q.x - 20 - radio) { e.marcha = 0.2; if (e.muerde <= 0) { e.muerde = 0.9; q.vida -= z.dano * K.golpe; q.golpe = 0.2; avisa('golpePorton', { x: q.x, z: e.z }); if (q.vida <= 0) { q.roto = true; h.intacto = false; avisa('roto', { x: q.x, z: 0 }); } } }
        else { const a = q.roto || e.x < q.x - 90 ? q.x + 30 : q.x, b = e.x < q.x - 240 ? e.carril * 2 : e.carril, l = hypot(a - e.x, b - e.z) || 1; d = [(a - e.x) / l, (b - e.z) / l]; }
      } else {
        const hx = H.x - e.x, hz = H.z - e.z, l = hypot(hx, hz);
        if (l < radio + 20 && !H.gracia) { H.aturdido = HEROE.aturde; H.gracia = HEROE.gracia; const c = H.carga.splice(max(0, H.carga.length - 3)); avisa('muerde', { x: H.x, z: H.z, caen: c }); H.x += hx / (l || 1) * 26; H.z += hz / (l || 1) * 26; encerrar(H, HEROE.radio + 6); }
        if (l < 130 || p.caja <= 0 || h.porRobar <= 0) d = l > radio + 14 ? [hx / l, hz / l] : null;
        else { d = rumbo(e.x, e.z, T.caja, 38); if (!d && e.muerde <= 0) { e.muerde = 0.8; const n = min(p.caja, h.porRobar, max(1, Math.ceil(h.porRobar * 0.06))); h.porRobar -= n; p.caja -= n; if (n) avisa('roba', { n, x: e.x, z: e.z }); } }
      }
      if (d) { const v = z.velocidad * dt; e.x += d[0] * v; e.z += d[1] * v; e.giro += Math.atan2(Math.sin(Math.atan2(d[0], d[1]) - e.giro), Math.cos(Math.atan2(d[0], d[1]) - e.giro)) * min(1, dt * 6); }
      if (e.x > q.x + 16) { empujar(e, min(radio, 12), (c) => c.tipo === 'porton'); encerrar(e, 18); }
    }
    const separa = s.zombis; for (let i = 0; i < separa.length; i++) for (let j = i + 1; j < separa.length; j++) { const a = separa[i], b = separa[j], dx = b.x - a.x, dz = b.z - a.z, l = hypot(dx, dz), m = a.tipo === 'jefe' || b.tipo === 'jefe' ? 34 : 19; if (l < m && l > 0.01) { const k = (m - l) / 2 / l * 0.3; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; } }
    s.zombis = s.zombis.filter((e) => e.vida > 0);
    if (!h.porSalir.length && !s.zombis.length) { h.activa = false; h.falta = HORDA.cada; const P = HORDA.premio, n = round(valor() * (P.base + min(P.tope, h.n) * P.crece) * (h.jefe ? P.jefe : 1) * (h.intacto ? 1 : P.roto)); p.dinero += n; p.ganado += n; repararPorton(); avisa('hordaFin', { n, jefe: !!h.jefe, intacto: h.intacto }); }
  }
  /** Lo que vale una venta de ahora: con eso se calculan los premios. */
  const valor = () => max(...vendibles().map(venta)) * 0.7;
  function balas(dt) {
    s.torres.forEach((t) => { t.recarga -= dt; t.tiro = max(0, t.tiro - dt); const e = blanco(t, TORRE.alcance); if (e) { t.giro = Math.atan2(e.x - t.x, e.z - t.z); if (t.recarga <= 0) { t.recarga = TORRE.cada; t.tiro = 0.12; disparar(t, e, TORRE.dano * (1 + 0.35 * nivel('arma')) * K.zombi, TORRE.bala); } } });
    for (const b of s.balas) {
      b.t -= dt; const e = b.e; if (e.vida > 0) { const dx = e.x - b.x, dz = e.z - b.z, l = hypot(dx, dz) || 1; b.vx = dx / l; b.vz = dz / l; if (l < b.v * dt + 9) { b.t = 0; e.vida -= b.dano; e.golpe = 0.1; if (e.vida <= 0) { const n = max(1, round(ZOMBIS[e.tipo].botin * valor() * HORDA.botin)); p.dinero += n; p.ganado += n; avisa('muere', { e, x: e.x, z: e.z, n }); } else avisa('golpe', { x: e.x, z: e.z }); } }
      b.x += b.vx * b.v * dt; b.z += b.vz * b.v * dt;
    }
    s.balas = s.balas.filter((b) => b.t > 0);
  }

  /* ---------- Guía: a dónde conviene ir ahora ---------- */
  function guia() {
    const o = s.pedido; // un pedido especial va primero, porque tiene tiempo
    if (o && o.estado !== 'va') {
      const lleva = H.carga.filter((q) => q === o.q).length, e = Object.values(s.estaciones).find((q) => q.da === o.q), t = `Pedido: ${PRODUCTOS[o.q].nombre} ×${o.falta} · ${Math.ceil(o.queda)} s`;
      return { en: lleva && (lleva >= o.falta || H.carga.length >= s.capacidad || !e.n) ? T.pedidos : e.sale, texto: t, pedido: true };
    }
    const falta = (k) => costo(k) - (p.pagado[k] || 0), d = disponibles().sort((a, b) => falta(a) - falta(b)), paga = d.find((k) => p.dinero >= falta(k));
    if (paga) return { en: T.obras[paga].en, texto: `Construye: ${T.obras[paga].nombre}`, obra: paga };
    if (p.obras.length > 5 && !['cocina', 'prensa', 'horno', 'embotelladora'].includes(p.obras.at(-1))) return null; // ya sabe jugar
    if (p.caja > 0 && (p.caja + p.dinero >= (d[0] ? falta(d[0]) : 0) || (!H.carga.length && p.caja > 20))) return { en: T.caja, texto: 'Recoge los billetes' };
    const c = H.carga.at(-1);
    if (c && PRODUCTOS[c].crudo) { const e = Object.values(s.estaciones).find((q) => q.usa?.includes(c)); if (e) return { en: e.entra, texto: `Lleva ${PRODUCTOS[c].nombre} a la máquina` }; }
    if (c || (s.mostrador.huevo > 0 && !hecha('cajero') && s.clientes.some((q) => q.estado === 'espera'))) return { en: T.mostrador.vende, texto: 'Vende en el mostrador' };
    if (p.caja > 0) return { en: T.caja, texto: 'Recoge los billetes' };
    const u = Object.values(s.estaciones).at(-1), m = u.tipo === 'maquina' && u.n < 1 ? Object.values(s.estaciones).find((q) => u.usa.includes(q.da) && u.dentro[q.da] < 1) : u;
    return m ? { en: m.sale, texto: `Junta ${PRODUCTOS[m.da].nombre}` } : null;
  }

  function paso(dt) { s.tiempo += dt; p.tiempo += dt; p.ritmo *= 1 - dt / AUSENCIA.memoria; producir(dt); heroe(dt); ayudantes(dt); clientes(dt); pedidos(dt); hordas(dt); balas(dt); }
  /** Lo que se guarda en el teléfono. */
  function exportar() {
    const e = { mostrador: { ...s.mostrador } }; for (const k in s.estaciones) e[k] = { n: s.estaciones[k].n, ...s.estaciones[k].dentro };
    return { ...p, obras: [...p.obras], pagado: { ...p.pagado }, mejoras: { ...p.mejoras }, tiempo: floor(p.tiempo), ritmo: round(p.ritmo * 100) / 100, existencias: e };
  }
  return s;
}
