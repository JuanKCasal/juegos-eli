// Reglas de una batalla, sin pantalla: se usa igual en el juego y en las partidas simuladas.
import { ANCHO, centro, clave, vecinas, casillaEn, distancia } from './hex.js';
import { crearTablero, crearOleadas, NIVELES } from './mapas.js';
import { TORRES, ENEMIGOS, HEROES, HEROICO, NIVEL_RAMA, NIVEL_MAX, REVIVE, MEJORA_HEROE, VIDAS, ENTRE_OLEADAS, ORO_ADELANTO, TRIBUTO, costoNivel, datosTorre, mods as calcularMods, estrellas } from './balance.js';
import { crearAzar } from '../../js/nucleo/azar.js';

const U = ANCHO, PASO = 4, { hypot, min, max, floor, atan2, PI } = Math;

/** Camino suave: redondea las esquinas y lo muestrea cada PASO unidades. */
function trazar(casillas) {
  const p = casillas.map(([c, f]) => centro(c, f)), a = { x: p[0].x - (p[1].x - p[0].x) * 0.6, z: p[0].z - U * 1.1 }, q = [a, ...p], fino = [];
  for (let i = 0; i < q.length - 1; i++) {
    const m0 = i ? { x: (q[i - 1].x + q[i].x) / 2, z: (q[i - 1].z + q[i].z) / 2 } : q[0], m1 = { x: (q[i].x + q[i + 1].x) / 2, z: (q[i].z + q[i + 1].z) / 2 };
    for (let k = 0; k < 12; k++) { const t = k / 12, u = 1 - t; fino.push({ x: u * u * m0.x + 2 * u * t * q[i].x + t * t * m1.x, z: u * u * m0.z + 2 * u * t * q[i].z + t * t * m1.z }); }
  }
  fino.push(q.at(-1));
  const pts = [fino[0]]; let falta = PASO;
  for (let i = 1; i < fino.length; i++) {
    let a = fino[i - 1]; const b = fino[i]; let l = hypot(b.x - a.x, b.z - a.z);
    while (l >= falta) { const k = falta / l; a = { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }; pts.push(a); l -= falta; falta = PASO; }
    falta -= l;
  }
  return { pts, largo: (pts.length - 1) * PASO };
}

/** Enemigos con la regla del desafío heroico ya aplicada. */
function enemigosDe(regla) {
  if (!regla?.vel && !regla?.arm) return ENEMIGOS;
  return Object.fromEntries(Object.entries(ENEMIGOS).map(([k, d]) => [k, { ...d, vel: d.vel * (regla.vel || 1), arm: min(0.8, (d.arm || 0) + (regla.arm || 0)) }]));
}
/** Oleadas del nivel, con las que agrega el desafío heroico. */
export function oleadasDe(nivel, heroico) {
  const l = crearOleadas(nivel, ENEMIGOS); if (!heroico) return l; const r = HEROICO.reglas[NIVELES[nivel].orden], vuela = NIVELES[nivel].mundo > 1 ? 'gargola' : 'murcielago';
  if (r.bandada) l.forEach((g, i) => g.push({ tipo: vuela, n: Math.round((3 + i * 1.1) * (vuela === 'gargola' ? 0.5 : 1)), cada: 0.7, espera: 4 }));
  if (r.doble) for (const g of l) for (const q of [...g]) if (ENEMIGOS[q.tipo].jefe) g.push({ ...q, espera: q.espera + 9 });
  return l;
}

/** nivel: índice en NIVELES. talentos: { id: nivel }. heroe: id. heroico: juega el desafío. desde: batalla guardada con `foto()`. */
export function crearBatalla({ nivel, talentos = {}, heroe = 'leonor', semilla, heroico = false, desde = null, sinHeroe = false }) {
  const tablero = crearTablero(nivel), def = NIVELES[nivel], M = calcularMods(talentos), az = crearAzar(semilla), caminos = tablero.caminos.map(trazar), regla = heroico ? HEROICO.reglas[def.orden] : null, oleadas = oleadasDe(nivel, heroico), DEF = enemigosDe(regla);
  const H = HEROES[heroe], vidas = (heroico ? HEROICO.vidas : VIDAS) + M.vidas; let serie = 1;
  const s = {
    nivel, def, heroico, regla, tablero, caminos, oleadas, mods: M, oro: Math.round(def.oro * (regla?.oro || 1)) + M.oro, pendientes: 0, vidas, vidasTotal: vidas, oleada: 0, cuenta: null, estado: 'preparando', tiempo: 0, bajas: 0,
    torres: [], enemigos: [], balas: [], zonas: [], eventos: [], salidas: [],
    heroe: { id: heroe, def: H, nivel: 1 + M.veterano, x: 0, z: 0, puesto: null, ruta: [], giro: 0, marcha: 0, espera: 0, caido: 0, cds: [0, 0, 0], invulnerable: 0, golpe: 0, frena: [] }
  };
  const ev = (t, d) => s.eventos.push({ t, ...d });
  const dist = (a, b) => hypot(a.x - b.x, a.z - b.z) / U;

  /* ---------- Héroe ---------- */
  const h = s.heroe;
  function numerosHeroe() {
    const k = 1 + MEJORA_HEROE * (h.nivel - 1), antes = h.total || 0;
    h.total = H.vida * k * (1 + M.temple); h.dano = H.dano * k * (1 + M.filo); h.poder = k * (1 + M.filo); h.vel = H.vel * (1 + M.botas);
    h.vida = antes ? min(h.total, h.vida + h.total - antes) : h.total;
  }
  numerosHeroe();
  { const c = caminos[0], q = c.pts[floor(c.pts.length * 0.62)]; h.x = q.x; h.z = q.z; h.puesto = { x: q.x, z: q.z }; }
  const pisable = (c, f) => { const q = tablero.de(c, f); return !!q && !q.torre && q.tipo !== 'agua' && q.tipo !== 'bosque'; };
  /** Ruta por casillas libres; al final llega al punto exacto si se puede pisar. */
  function buscarRuta(x, z) {
    let [c, f] = casillaEn(x, z); const ini = casillaEn(h.x, h.z), exacto = pisable(c, f);
    if (!exacto) { // la casilla libre más cercana al toque
      let mejor = null, d = 1e9; for (const q of tablero.casillas.values()) if (pisable(q.c, q.f)) { const l = hypot(q.x - x, q.z - z); if (l < d) { d = l; mejor = q; } }
      if (!mejor || d > U * 2.5) return null; c = mejor.c; f = mejor.f; ({ x, z } = mejor);
    }
    const meta = clave(c, f), de = new Map([[clave(...ini), null]]), cola = [ini];
    for (let i = 0; i < cola.length && !de.has(meta); i++) for (const v of vecinas(...cola[i])) { const k = clave(...v); if (!de.has(k) && pisable(...v)) { de.set(k, cola[i]); cola.push(v); } }
    if (!de.has(meta)) return null;
    const r = []; for (let q = [c, f]; q; q = de.get(clave(...q))) r.unshift(q);
    const pts = r.slice(1, -1).map((q) => centro(...q)); pts.push({ x, z });
    // recorta vueltas: salta casillas intermedias si el segmento directo no pisa nada
    const limpio = (a, b) => { const n = Math.ceil(hypot(b.x - a.x, b.z - a.z) / 12); for (let i = 0; i <= n; i++) if (!pisable(...casillaEn(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n))) return false; return true; };
    const corta = []; let a = { x: h.x, z: h.z }, i = 0;
    while (i < pts.length) { let j = pts.length - 1; while (j > i && !limpio(a, pts[j])) j--; corta.push(pts[j]); a = pts[j]; i = j + 1; }
    return corta;
  }
  function moverHeroe(x, z) {
    if (h.caido > 0) return false;
    const r = buscarRuta(x, z); if (!r) return false;
    h.ruta = r; h.puesto = r.at(-1); ev('orden', { x: h.puesto.x, z: h.puesto.z }); return true;
  }
  const apuntada = (i) => !!H.habilidades[i].apunta;
  /** Mejor lugar para una habilidad de zona: donde haya más vida enemiga junta. */
  function mejorZona(radio) {
    let mejor = null, v = 0;
    for (const e of s.enemigos) { let q = 0; for (const o of s.enemigos) if (dist(e, o) < radio) q += min(o.vida, 400); if (q > v) { v = q; mejor = e; } }
    if (!mejor) return null; const p = lugar(mejor, mejor.d + mejor.def.vel * U * 0.3); return { x: p.x, z: p.z };
  }
  function habilidad(i, x, z) {
    const q = H.habilidades[i]; if (h.caido > 0 || h.cds[i] > 0 || s.estado === 'ganada' || s.estado === 'perdida') return false;
    if (q.apunta && x === undefined) { const m = mejorZona(q.radio); if (!m) return false; ({ x, z } = m); }
    const k = h.poder, cerca = (r) => s.enemigos.filter((e) => dist(h, e) < r + (e.def.grande ? 0.3 : 0.1));
    switch (q.id) {
      case 'torbellino': for (const e of cerca(q.radio)) herir(e, q.dano * k, 'físico'); break;
      case 'muralla': h.invulnerable = q.dura; for (const e of cerca(q.radio)) { herir(e, q.dano * k, 'físico'); aturdir(e, 1.2); } break;
      case 'estandarte': s.zonas.push({ id: q.id, x: h.x, z: h.z, radio: q.radio, t: q.dura, dura: q.dura, apoyo: 0.6 }); break;
      case 'salva': { const l = cerca(q.radio).sort((a, b) => b.d - a.d); if (!l.length) return false; for (let n = 0; n < 8; n++) lanzar({ clase: 'flecha', de: h, e: l[n % l.length], vel: 9, dano: q.dano * k, tipo: 'físico', color: '#b8ff8a', alto: 26, retraso: n * 0.05 }); break; }
      case 'zarzas': s.zonas.push({ id: q.id, x, z, radio: q.radio, t: q.dura, dura: q.dura, dps: q.dano * k, tipo: 'físico', frena: 0.5, suelo: true }); break;
      case 'lluvia': s.zonas.push({ id: q.id, x, z, radio: q.radio, t: q.dura, dura: q.dura, dps: q.dano * k, tipo: 'físico', aire: true }); break;
      case 'bola': lanzar({ clase: 'bola', de: h, x, z, vel: 7, dano: q.dano * k, tipo: 'mágico', radio: q.radio, aire: true, alto: 34 }); break;
      case 'nova': for (const e of cerca(q.radio)) { herir(e, q.dano * k, 'mágico'); aturdir(e, q.dura, true); } break;
      case 'tormenta': if (!s.enemigos.length) return false; s.zonas.push({ id: q.id, x: h.x, z: h.z, radio: 0, t: 1.8, dura: 1.8, rayos: q.golpes, hechos: 0, dano: q.dano * k }); break;
    }
    h.cds[i] = q.cd * (1 - M.foco); h.golpe = 1; ev('habilidad', { id: q.id, x: x ?? h.x, z: z ?? h.z, radio: q.radio }); return true;
  }
  function pasoHeroe(dt) { if (sinHeroe) { h.caido = 1e9; return; }
    const recarga = 1 + s.torres.reduce((m, t) => max(m, t.datos.recarga && dist(t, h) < t.datos.radio + 0.6 ? t.datos.recarga : 0), 0);
    for (let i = 0; i < 3; i++) if (h.cds[i] > 0) { h.cds[i] = max(0, h.cds[i] - dt * recarga); if (!h.cds[i]) ev('lista', { i }); }
    if (h.caido > 0) { if ((h.caido -= dt) <= 0) { h.caido = 0; h.vida = h.total; ev('revive', { x: h.x, z: h.z }); } return; }
    h.invulnerable = max(0, h.invulnerable - dt); h.espera -= dt; h.sinGolpe = (h.sinGolpe || 0) + dt; h.golpe = max(0, h.golpe - dt * 3.5);
    if (h.sinGolpe > 3) h.vida = min(h.total, h.vida + h.total * 0.06 * dt);
    let meta = h.ruta[0], blanco = null, mejor = 1e9;
    for (const e of s.enemigos) { if (e.def.vuela && !H.aire) continue; const d = dist(h, e) - (e.def.grande ? 0.25 : 0); if (d < H.alcance && d - (e.freno ? 2 : 0) < mejor) { mejor = d - (e.freno ? 2 : 0); blanco = e; } }
    // la guerrera sale al encuentro de quien pasa cerca de su puesto y después vuelve
    if (!meta && H.cuerpo && !blanco) { let c = null, q = 1.5; for (const e of s.enemigos) { if (e.def.vuela) continue; const d = dist(h.puesto, e); if (d < q) { q = d; c = e; } } if (c) meta = c; else if (dist(h, h.puesto) > 0.12) meta = h.puesto; }
    if (meta) {
      const dx = meta.x - h.x, dz = meta.z - h.z, l = hypot(dx, dz), v = h.vel * U * dt;
      if (l <= v) { h.x = meta.x; h.z = meta.z; if (meta === h.ruta[0]) h.ruta.shift(); } else { h.x += dx / l * v; h.z += dz / l * v; }
      if (l > 1) h.giro = atan2(dx, dz); h.marcha = min(1, h.marcha + dt * 8);
    } else h.marcha = max(0, h.marcha - dt * 8);
    if (blanco && (!h.ruta.length || !H.cuerpo)) {
      if (!h.ruta.length) h.giro = atan2(blanco.x - h.x, blanco.z - h.z);
      if (h.espera <= 0) {
        h.espera = 1 / H.cad; h.golpe = 1;
        if (H.cuerpo) { herir(blanco, h.dano, H.tipo); for (const e of s.enemigos) if (e.freno && e !== blanco) herir(e, h.dano * H.barre, H.tipo); ev('tajo', { x: blanco.x, z: blanco.z }); }
        else lanzar({ clase: H.tipo === 'mágico' ? 'orbe' : 'flecha', de: h, e: blanco, vel: 8, dano: h.dano, tipo: H.tipo, color: H.tipo === 'mágico' ? '#ffb04a' : '#b8ff8a', alto: 26 });
      }
    }
    // a quién detiene; a los jefes no los para, pero la guerrera los frena si los tiene encima
    if (H.cuerpo) for (const e of s.enemigos) if (e.def.jefe && dist(h, e) < 1.05) frenar(e, 0.8, 0.3);
    const tope = H.frena * (h.invulnerable > 0 ? 2 : 1); let n = 0;
    for (const e of s.enemigos) if (e.freno) { if (dist(h, e) > 1.05 || h.ruta.length || n >= tope) e.freno = false; else n++; }
    if (!h.ruta.length) for (const e of s.enemigos) if (n < tope && !e.freno && !e.def.vuela && !e.def.jefe && dist(h, e) < 0.62) { e.freno = true; n++; }
  }
  function herirHeroe(d, e) {
    if (h.invulnerable > 0 || h.caido > 0) return;
    h.vida -= d * (1 - H.arm); h.sinGolpe = 0; ev('herido', { x: h.x, z: h.z });
    if (h.vida <= 0) { h.vida = 0; h.caido = REVIVE * (1 - M.fenix); h.ruta = []; h.marcha = 0; for (const o of s.enemigos) o.freno = false; ev('cae', { x: h.x, z: h.z, por: e.tipo }); }
  }

  /* ---------- Torres ---------- */
  function recalcular() {
    const aura = new Map();
    for (const t of s.torres) if (TORRES[t.tipo].aura) { t.datos = datosTorre(t.tipo, t.nivel, t.rama); for (const o of s.torres) if (o !== t && distancia([t.c, t.f], [o.c, o.f]) <= t.datos.radio) { const a = aura.get(o) || {}; for (const k of ['dano', 'cad', 'alcance', 'critico']) a[k] = max(a[k] || 0, t.datos[k] || 0); aura.set(o, a); } }
    for (const t of s.torres) if (!TORRES[t.tipo].aura) { t.aura = aura.get(t) || null; t.datos = datosTorre(t.tipo, t.nivel, t.rama, { mods: M, aura: t.aura || {}, alta: t.alta }); }
  }
  const puedeConstruir = (c, f) => { const q = tablero.de(c, f); return !!q && !q.torre && (q.tipo === 'libre' || q.tipo === 'colina'); };
  const costo = (tipo, nivel = 1) => costoNivel(tipo, nivel, M);
  function construir(tipo, c, f) {
    const q = tablero.de(c, f), v = costo(tipo); if (!puedeConstruir(c, f) || s.oro < v) return null;
    s.oro -= v; const t = { id: serie++, tipo, c, f, x: q.x, z: q.z, alta: q.tipo === 'colina', nivel: 1, rama: null, gastado: v, fresco: enCalma() ? v : 0, espera: 0.3, giro: 0, prioridad: 'primero', apagada: 0, disparo: 0, bajas: 0 };
    q.torre = t; s.torres.push(t); recalcular(); ev('construye', { x: q.x, z: q.z, torre: t });
    const [hc, hf] = casillaEn(h.x, h.z); if (hc === c && hf === f && !h.caido) { const v = vecinas(c, f).filter((p) => pisable(...p))[0]; if (v) { const p = centro(...v); h.ruta = [p]; h.puesto = p; } }
    return t;
  }
  /** Sube un nivel. Del 5 al 6 hay que decir la rama. */
  function mejorar(t, rama) {
    if (t.nivel >= NIVEL_MAX || (t.nivel === NIVEL_RAMA && !TORRES[t.tipo].ramas[rama])) return false;
    const v = costo(t.tipo, t.nivel + 1); if (s.oro < v) return false;
    s.oro -= v; t.gastado += v; if (enCalma()) t.fresco += v; t.nivel++; if (t.nivel === NIVEL_RAMA + 1) t.rama = rama; recalcular(); ev('mejora', { x: t.x, z: t.z, torre: t }); return true;
  }
  /** Lo gastado desde la última oleada se devuelve entero: sirve para corregir un toque equivocado. */
  const enCalma = () => s.estado !== 'oleada', valorVenta = (t) => floor((t.gastado - t.fresco) * M.venta) + t.fresco;
  function vender(t) { const i = s.torres.indexOf(t); if (i < 0) return; s.oro += valorVenta(t); s.torres.splice(i, 1); tablero.de(t.c, t.f).torre = null; recalcular(); ev('vende', { x: t.x, z: t.z, oro: valorVenta(t) }); }

  function elegir(t, d, n = 1, ya = null) {
    const aire = TORRES[t.tipo].aire, l = [];
    for (const e of s.enemigos) if ((aire || !e.def.vuela) && dist(t, e) < d.alcance + (e.def.grande ? 0.2 : 0) && e !== ya) l.push(e);
    const nota = t.prioridad === 'fuerte' ? (e) => -e.vida : t.prioridad === 'débil' ? (e) => e.vida : (e) => e.falta;
    if (n === 1) { let m = null, v = 1e12; for (const e of l) { const q = nota(e); if (q < v) { v = q; m = e; } } return m ? [m] : []; }
    return l.sort((a, b) => nota(a) - nota(b)).slice(0, n);
  }
  function pasoTorre(t, dt) {
    const d = t.datos; t.disparo = max(0, t.disparo - dt * 4); if (t.apagada > 0) { t.apagada -= dt; return; } if (!d.cad || TORRES[t.tipo].aura) return;
    let ritmo = 1; for (const z of s.zonas) if (z.apoyo && dist(z, t) < z.radio) ritmo = 1 + z.apoyo;
    t.espera -= dt * ritmo; if (t.espera > 0) return;
    const l = elegir(t, d, d.blancos || 1); if (!l.length) { t.espera = 0.05; return; }
    t.espera = 1 / d.cad; t.disparo = 1; t.giro = atan2(l[0].x - t.x, l[0].z - t.z); ev('dispara', { torre: t });
    const dano = d.dano * (d.critico && az.n() < d.critico ? 2 : 1), base = { de: t, dano, tipo: TORRES[t.tipo].tipo, perfora: d.perfora, datos: d, torre: t, alto: (t.alta ? 16 : 0) + 62 };
    if (t.tipo === 'arqueros') lanzar({ ...base, clase: 'flecha', e: l[0], vel: 9 });
    else if (t.tipo === 'catapulta') { const e = l[0], tt = dist(t, e) / 3.4 + 0.25, p = lugar(e, e.d + ritmoDe(e) * tt * U); lanzar({ ...base, clase: 'roca', x: p.x, z: p.z, vuelo: tt, radio: d.radio }); }
    else if (t.tipo === 'ballesta') { if (d.atraviesa) lanzar({ ...base, clase: 'virote', recto: l[0], vel: 13, tocados: new Set() }); else for (const e of l) lanzar({ ...base, clase: 'virote', e, vel: 13 }); }
    else if (d.saltos) {
      let a = { x: t.x, z: t.z, alto: base.alto + 14 }, e = l[0], q = dano; const ya = new Set(), pts = [a];
      for (let i = 0; i <= d.saltos && e; i++) { ya.add(e); pts.push({ x: e.x, z: e.z, alto: e.def.vuela ? 50 : 20 }); herir(e, q, 'mágico', t); if (d.maestria) aturdir(e, 0.25); q *= 0.8; let m = null, r = 1.5; for (const o of s.enemigos) if (!ya.has(o) && o.vida > 0) { const w = dist(e, o); if (w < r) { r = w; m = o; } } e = m; }
      ev('rayo', { pts });
    } else {
      let f = 1; if (d.crece) { if (t.foco === l[0]) t.carga = min(d.tope, t.carga + d.crece); else { if (!d.maestria || !t.carga) t.carga = 1; t.foco = l[0]; } f = t.carga; }
      lanzar({ ...base, dano: dano * f, clase: 'orbe', e: l[0], vel: 6, fuerza: f });
    }
  }

  /* ---------- Proyectiles ---------- */
  function lanzar(b) {
    const o = b.de, q = { t: 0, retraso: 0, ...b, ox: o.x, oz: o.z, x0: o.x, z0: o.z, px: o.x, pz: o.z, py: b.alto || 30 };
    if (b.recto) { const e = b.recto, a = atan2(e.x - o.x, e.z - o.z); q.vx = Math.sin(a); q.vz = Math.cos(a); q.queda = (b.datos.alcance + 0.6) * U; q.recto = true; }
    else if (!b.e) { q.mx = b.x; q.mz = b.z; q.vuelo = b.vuelo || max(0.15, hypot(b.x - o.x, b.z - o.z) / U / b.vel); }
    s.balas.push(q);
  }
  function pasoBala(b, dt) {
    if (b.retraso > 0) { b.retraso -= dt; return true; }
    b.t += dt;
    if (b.recto) {
      const v = b.vel * U * dt; b.px += b.vx * v; b.pz += b.vz * v; b.queda -= v; b.py = max(22, b.py - dt * 90); b.giro = atan2(b.vx, b.vz);
      for (const e of s.enemigos) if (!b.tocados.has(e) && hypot(e.x - b.px, e.z - b.pz) < U * (e.def.grande ? 0.5 : 0.34)) { b.tocados.add(e); herir(e, b.dano, b.tipo, b.torre, b.perfora); if (b.datos.maestria) b.dano *= 1.2; }
      return b.queda > 0;
    }
    if (b.e) {
      const e = b.e; if (e.vida > 0) { b.mx = e.x; b.mz = e.z; } const my = e.def.vuela ? 48 : 20;
      const dx = b.mx - b.px, dz = b.mz - b.pz, l = hypot(dx, dz), v = b.vel * U * dt;
      if (l <= v + 3) { if (e.vida > 0) impacto(b, e); return false; }
      b.py += (my - b.py) * min(1, v / l); b.px += dx / l * v; b.pz += dz / l * v; b.giro = atan2(dx, dz); return true;
    }
    const k = min(1, b.t / b.vuelo); b.px = b.ox + (b.mx - b.ox) * k; b.pz = b.oz + (b.mz - b.oz) * k; b.py = (b.alto || 30) * (1 - k) + Math.sin(k * PI) * (b.clase === 'roca' ? 90 : 40); b.giro = atan2(b.mx - b.ox, b.mz - b.oz);
    if (k < 1) return true;
    estallar(b); return false;
  }
  function estallar(b) {
    const d = b.datos || {}; ev('estalla', { x: b.mx, z: b.mz, radio: b.radio, clase: b.clase, rama: d.rama });
    for (const e of [...s.enemigos]) {
      if (e.def.vuela && !b.aire) continue; const l = hypot(e.x - b.mx, e.z - b.mz) / U - (e.def.grande ? 0.2 : 0); if (l > b.radio) continue;
      herir(e, b.dano * (l < b.radio * 0.5 ? 1 : 0.7), b.tipo, b.torre); if (d.aturde) aturdir(e, d.aturde); if (d.quiebra) e.rota = min(0.5, (e.rota || 0) + d.quiebra);
    }
    if (d.suelo) s.zonas.push({ id: 'brea', x: b.mx, z: b.mz, radio: b.radio, t: 4, dura: 4, dps: d.suelo, tipo: 'mágico', suelo: true, frena: d.maestria ? 0.3 : 0, torre: b.torre });
    if (d.trozos) for (let i = 0; i < d.trozos; i++) { const a = (i + az.n() * 0.5) / d.trozos * PI * 2, r = U * (0.7 + az.n() * 0.35); lanzar({ clase: 'trozo', de: { x: b.mx, z: b.mz }, x: b.mx + Math.sin(a) * r, z: b.mz + Math.cos(a) * r, vuelo: 0.32, dano: b.dano * 0.6, tipo: b.tipo, radio: 0.5, torre: b.torre, alto: 6 }); }
  }
  function impacto(b, e) {
    const d = b.datos || {}, t = b.torre; let q = b.dano;
    if (d.grande && e.def.grande) q *= d.grande;
    if (d.maldice) { ev('hechizo', { x: e.x, z: e.z, radio: d.radio }); for (const o of [...s.enemigos]) if (dist(o, e) < d.radio) { o.maldito = max(o.maldito || 0, d.maldice); o.malditoT = 4; o.malditoOro = d.maestria; if (o !== e) herir(o, q * 0.4, b.tipo, t); } }
    if (d.quema) { e.quema = max(e.quema || 0, d.quema); e.quemaT = 3; e.quemaDe = t; }
    if (d.veneno) { e.venenoN = min(6, (e.venenoN || 0) + 1); e.veneno = max(e.veneno || 0, d.veneno); e.venenoT = 4; e.venenoDe = t; }
    if (d.frena) { for (const o of s.enemigos) if (o !== e && dist(o, e) < 0.8) frenar(o, d.frena, 1.6); frenar(e, d.frena, 1.6); if (d.congela && az.n() < d.congela) aturdir(e, 1, true); }
    herir(e, q, b.tipo, t, b.perfora);
    if (d.rama === 'gigantes' && d.maestria && e.vida > 0 && !e.def.jefe && e.vida < e.total * 0.15) { ev('remata', { x: e.x, z: e.z }); herir(e, e.vida * 99, 'puro', t); }
  }
  function frenar(e, k, t) { if (e.def.firme) return; k *= e.def.jefe ? 0.5 : 1; if (k >= (e.lento || 0) || e.lentoT <= 0) { e.lento = k; e.lentoT = t; } }
  function aturdir(e, t, hielo) { if (e.def.firme) t *= 0.3; if (e.def.jefe) t *= 0.3; if (e.inmune > 0) return; if (t > (e.quieto || 0)) { e.quieto = t; e.hielo = !!hielo; if (e.def.grande) e.inmune = t + 2.5; } }

  /* ---------- Enemigos ---------- */
  const ritmoDe = (e) => (e.quieto > 0 || e.freno ? 0 : e.def.vel * (1 - (e.lentoT > 0 ? e.lento : 0)));
  function lugar(e, d) { const p = caminos[e.camino].pts, i = max(0, min(p.length - 1.001, d / PASO)), k = floor(i), a = p[k], b = p[k + 1], f = i - k, l = PASO; return { x: a.x + (b.x - a.x) * f + (b.z - a.z) / l * e.lado, z: a.z + (b.z - a.z) * f - (b.x - a.x) / l * e.lado, giro: atan2(b.x - a.x, b.z - a.z) }; }
  function nacer(tipo, camino, d = 0) {
    const def = DEF[tipo], def0 = s.def, vida = def.vida * s.def.vida * (heroico ? HEROICO.vida[def0.mundo] : 1) * (def.jefe && regla?.doble ? 0.75 : 1) * (1 + 0.09 * (s.oleada - 1)) * (def.jefe ? 1 / (1 + 0.09 * (s.oleada - 1)) : 1);
    const e = { id: serie++, tipo, def, camino, d, vida, total: vida, lado: def.grande ? 0 : (az.n() - 0.5) * 26, espera: 1, reloj: (def.poder || 2) * 0.7, falta: 0, blanco: 0, lentoT: 0, fase: az.n() * 6 };
    const p = lugar(e, d); e.x = p.x; e.z = p.z; e.giro = p.giro; e.falta = caminos[camino].largo - d; s.enemigos.push(e); return e;
  }
  function herir(e, cant, tipo, torre, perfora = 0, poco = false) {
    if (e.vida <= 0) return; const D = e.def;
    if (tipo === 'físico') cant *= 1 - max(0, (D.arm || 0) * (1 - perfora) - (e.rota || 0)); else if (tipo === 'mágico') cant *= 1 - (D.res || 0);
    if (e.malditoT > 0) cant *= 1 + e.maldito;
    e.vida -= cant; if (!poco) e.blanco = 1; if (torre) torre.hecho = (torre.hecho || 0) + min(cant, cant + e.vida);
    if (e.vida <= 0) morir(e, torre);
  }
  function morir(e, torre) {
    e.vida = 0; s.bajas++; if (torre) torre.bajas++;
    let k = 1 + M.botin + (e.malditoT > 0 && e.malditoOro ? 0.5 : 0); for (const t of s.torres) if (t.datos.botin && dist(t, e) < t.datos.radio + 0.9) { k += t.datos.botin; break; }
    const oro = e.sinOro ? 0 : Math.round(e.def.oro * k); s.oro += oro; ev('muere', { e, oro });
    if (e.quemaT > 0 && e.quemaDe?.datos.maestria) { ev('estalla', { x: e.x, z: e.z, radio: 0.8, clase: 'fuego' }); const d = e.quemaDe.datos.dano * 1.5; for (const o of [...s.enemigos]) if (o.vida > 0 && dist(o, e) < 0.8) herir(o, d, 'mágico', e.quemaDe); }
    if (e.venenoT > 0 && e.venenoDe?.datos.maestria) for (const o of s.enemigos) if (o.vida > 0 && dist(o, e) < 1.1) { o.venenoN = max(o.venenoN || 0, Math.ceil(e.venenoN / 2)); o.veneno = max(o.veneno || 0, e.veneno); o.venenoT = 4; o.venenoDe = e.venenoDe; }
  }
  function poder(e) {
    if (e.tipo === 'chaman') { let n = 0; for (const o of s.enemigos) if (o !== e && o.vida < o.total && dist(o, e) < 1.6) { o.vida = min(o.total, o.vida + (o.def.grande ? 0.02 : e.def.cura) * o.total); n++; } if (n) ev('cura', { x: e.x, z: e.z, radio: 1.6 }); return 2; }
    if (e.tipo === 'rey') { for (let i = 0; i < 4; i++) nacer('trasgo', e.camino, max(0, e.d - 20 + i * 14)).sinOro = true; ev('invoca', { x: e.x, z: e.z }); }
    if (e.tipo === 'liche') { for (let i = 0; i < 3; i++) nacer('esqueleto', e.camino, max(0, e.d + 20 + i * 22)).sinOro = true; for (const o of s.enemigos) if (o !== e && dist(o, e) < 2.2) o.vida = min(o.total, o.vida + o.total * 0.12); ev('invoca', { x: e.x, z: e.z }); }
    if (e.tipo === 'dragon') { const l = s.torres.filter((t) => dist(t, e) < 2.6 && !(t.apagada > 0)).sort((a, b) => b.gastado - a.gastado).slice(0, 2); for (const t of l) t.apagada = 4; if (l.length) { ev('aliento', { x: e.x, z: e.z, a: l.map((t) => ({ x: t.x, z: t.z })) }); } }
    return e.def.poder;
  }
  function pasoEnemigo(e, dt) {
    const D = e.def; e.blanco = max(0, e.blanco - dt * 7);
    for (const k of ['lentoT', 'malditoT', 'inmune', 'quemaT', 'venenoT']) if (e[k] > 0) e[k] -= dt;
    if (e.quemaT > 0) herir(e, e.quema * dt, 'mágico', e.quemaDe, 0, true); if (e.venenoT > 0) herir(e, e.veneno * e.venenoN * dt, 'puro', e.venenoDe, 0, true); else e.venenoN = 0;
    if (e.vida <= 0) return; if (D.regenera && !(e.quemaT > 0)) e.vida = min(e.total, e.vida + e.total * D.regenera * dt);
    if (e.quieto > 0) { e.quieto -= dt; return; }
    if ((D.cura || D.poder) && (e.reloj -= dt) <= 0) e.reloj = poder(e);
    if (e.freno || (D.jefe && !h.caido && dist(h, e) < 0.9)) { if ((e.espera -= dt) <= 0) { e.espera = 1.1; e.ataca = 1; herirHeroe(D.golpe * (1 + s.def.mundo * 0.35), e); } }
    e.ataca = max(0, (e.ataca || 0) - dt * 3); if (e.freno) { e.giro = atan2(h.x - e.x, h.z - e.z); return; }
    e.d += ritmoDe(e) * U * dt; const p = lugar(e, e.d); e.x = p.x; e.z = p.z; e.giro = p.giro; e.falta = caminos[e.camino].largo - e.d;
    if (e.falta <= 6) { e.vida = 0; e.llego = true; s.vidas = max(0, s.vidas - (D.cuesta || 1)); ev('golpeCastillo', { x: e.x, z: e.z, n: D.cuesta || 1 }); }
  }

  /* ---------- Oleadas ---------- */
  // También se puede llamar la siguiente en pleno combate, cuando ya salieron todos los de la actual.
  const puedeLlamar = () => s.oleada < oleadas.length && (s.estado === 'preparando' || s.estado === 'pausa' || (s.estado === 'oleada' && !s.salidas.length));
  const premioAdelanto = () => Math.round((s.estado === 'oleada' ? ENTRE_OLEADAS : max(0, s.cuenta || 0)) * ORO_ADELANTO * (1 + M.heraldo));
  function lanzarOleada() {
    if (!puedeLlamar()) return 0;
    const premio = premioAdelanto(); s.oro += premio; for (const t of s.torres) t.fresco = 0; s.pendientes++;
    for (const g of oleadas[s.oleada]) s.salidas.push({ tipo: g.tipo, n: g.n, cada: g.cada, t: g.espera + 0.4, i: 0 });
    s.oleada++; s.cuenta = null; s.estado = 'oleada'; ev('oleada', { n: s.oleada, jefe: oleadas[s.oleada - 1].find((g) => ENEMIGOS[g.tipo].jefe || ENEMIGOS[g.tipo].campeon)?.tipo, premio }); return premio;
  }
  function terminarOleada() {
    let oro = TRIBUTO + M.tributo; for (const t of s.torres) oro += t.datos.oro || 0; oro *= s.pendientes; s.oro += oro; h.nivel += s.pendientes; s.pendientes = 0; numerosHeroe(); ev('finOleada', { oro });
    if (s.oleada >= oleadas.length) { s.estado = 'ganada'; s.estrellas = estrellas(s.vidas, s.vidasTotal); ev('ganada', {}); } else { s.estado = 'pausa'; s.cuenta = ENTRE_OLEADAS; }
  }
  function paso(dt) {
    if (s.estado === 'ganada' || s.estado === 'perdida') return; s.tiempo += dt;
    if (s.cuenta !== null && (s.cuenta -= dt) <= 0) { s.cuenta = 0; lanzarOleada(); }
    for (const g of s.salidas) { g.t -= dt; while (g.t <= 0 && g.i < g.n) { nacer(g.tipo, (g.i + (ENEMIGOS[g.tipo].grande ? s.oleada : 0)) % caminos.length); g.i++; g.t += g.cada; } }
    if (s.salidas.length) s.salidas = s.salidas.filter((g) => g.i < g.n);
    pasoHeroe(dt); for (const t of s.torres) pasoTorre(t, dt);
    for (const z of s.zonas) {
      z.t -= dt; if (z.dps || z.frena) for (const e of s.enemigos) if ((z.aire || !e.def.vuela) && dist(z, e) < z.radio) { if (z.dps) herir(e, z.dps * dt, z.tipo, z.torre, 0, true); if (z.frena) frenar(e, z.frena, 0.25); }
      if (z.rayos) while (z.hechos < z.rayos * (1 - z.t / z.dura) && s.enemigos.length) { z.hechos++; const v = s.enemigos.filter((e) => e.vida > 0); if (!v.length) break; const e = v[floor(az.n() * v.length)]; ev('rayo', { pts: [{ x: e.x, z: e.z, alto: 320 }, { x: e.x, z: e.z, alto: 10 }] }); herir(e, z.dano, 'mágico'); }
    }
    s.zonas = s.zonas.filter((z) => z.t > 0);
    if (s.balas.length) { const l = s.balas; s.balas = []; for (const b of l) if (pasoBala(b, dt)) s.balas.push(b); }
    for (const e of [...s.enemigos]) if (e.vida > 0) pasoEnemigo(e, dt);
    s.enemigos = s.enemigos.filter((e) => e.vida > 0);
    if (s.vidas <= 0) { s.estado = 'perdida'; ev('perdida', {}); return; }
    if (s.estado === 'oleada' && !s.salidas.length && !s.enemigos.length) terminarOleada();
  }
  /* ---------- Guardar y retomar ---------- */
  /** Lo necesario para seguir la batalla más tarde; solo entre oleadas, cuando no queda nada en el camino. */
  function foto() {
    if (s.estado !== 'pausa' && s.estado !== 'preparando') return null;
    return { v: 1, nivel, heroico, talentos, heroe, oro: s.oro, vidas: s.vidas, oleada: s.oleada, bajas: s.bajas, tiempo: s.tiempo, guerrero: { nivel: h.nivel, x: h.puesto.x, z: h.puesto.z },
      torres: s.torres.map((t) => ({ tipo: t.tipo, c: t.c, f: t.f, nivel: t.nivel, rama: t.rama, prioridad: t.prioridad, gastado: t.gastado, fresco: t.fresco, bajas: t.bajas, hecho: Math.round(t.hecho || 0) })) };
  }
  if (desde) {
    for (const o of desde.torres) { s.oro = 1e9; const t = construir(o.tipo, o.c, o.f); if (t) Object.assign(t, o); }
    recalcular(); Object.assign(s, { oro: desde.oro, vidas: desde.vidas, oleada: desde.oleada, bajas: desde.bajas, tiempo: desde.tiempo, eventos: [] });
    h.nivel = desde.guerrero.nivel; numerosHeroe(); h.vida = h.total; h.x = desde.guerrero.x; h.z = desde.guerrero.z; h.puesto = { x: h.x, z: h.z }; h.ruta = [];
    if (s.oleada) { s.estado = 'pausa'; s.cuenta = ENTRE_OLEADAS; }
  }
  return Object.assign(s, { foto, puedeLlamar, premioAdelanto, paso, construir, mejorar, vender, valorVenta, costo, puedeConstruir, moverHeroe, habilidad, apuntada, mejorZona, lanzarOleada, recalcular });
}
