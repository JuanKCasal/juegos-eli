// Reglas del juego, sin pantalla ni sonido. El dibujo lee el estado y los eventos.
import { JUGADOR, xpPara, ARMAS, NIVEL_ARMA, STATS, NIVEL_STAT, PREMIOS, TALLER, ZOMBIS, HORDA, MUNDOS, SIN_FIN, BOTIN, VISTA, PRECIO_NIVEL, PESADILLA, premio } from './balance.js';
import { FUERZA } from './trucos.js';

const TAU = Math.PI * 2;
const CELDA = 44, COLS = 32, FILAS = 48; // cuadrícula alrededor del jugador para buscar vecinos

/** Valores de un arma en su nivel (NIVEL_ARMA + 1 = evolucionada), con `par` niveles de su estadística pareja. */
export function valoresArma(id, nivel, par = 0) {
  const a = ARMAS[id], v = { frio: 0, todo: 0, cura: 0, rebote: 0, ...a.base };
  const suma = (d) => { for (const k in d) if (typeof d[k] === 'number') v[k] = (v[k] || 0) + d[k]; };
  for (let i = 0; i < Math.min(nivel, NIVEL_ARMA) - 1; i++) suma(a.niveles[i]);
  if (nivel > NIVEL_ARMA) suma(a.evo);
  for (let i = 0; i < par; i++) suma(a.par);
  return v;
}
/** Cuánto le falta a un arma para evolucionar: niveles, y si ya tiene su pareja. */
export function camino(a, stats) {
  const hecha = a.nivel > NIVEL_ARMA, con = ARMAS[a.id].evo.con, par = stats[con] || 0, faltan = Math.max(0, NIVEL_ARMA - a.nivel);
  return { hecha, con, par, faltan, lista: !hecha && !faltan && par > 0 };
}

export function crearSimulacion(azar, { arma = 'nieve', taller = {}, niveles = {}, mundo = 0, pesadilla = false, trucos = {}, vista = { ancho: VISTA, alto: VISTA * 2 } } = {}) {
  // `trucos` se lee en vivo: puede cambiar en plena partida (después, llamar a ajustar)
  const comprado = (id) => (trucos.taller ? TALLER[id].max : taller[id] || 0), mejora = (id) => comprado(id) * TALLER[id].suma;
  const M = MUNDOS[mundo] || MUNDOS[0], JEFES = M.jefes, nMundo = MUNDOS.indexOf(M);
  const MAL = pesadilla ? PESADILLA.mundos[nMundo] : { vida: 1, golpe: 1, velocidad: 1, grupo: 1, jefe: 1 }, PAGA = pesadilla ? PESADILLA.monedas : 1;
  const clases = [...Object.entries(ZOMBIS).filter(([, d]) => d.peso).map(([tipo, d]) => ({ tipo, desde: d.desde, peso: d.peso })), ...Object.entries(M.mas).map(([tipo, d]) => ({ tipo, ...d }))];
  const s = {
    vista, mundo: nMundo, pesadilla: !!pesadilla, tiempo: 0, fin: false, victoria: false,
    x: 0, y: 0, dx: 0, dy: 0, mira: 1, vida: 0, gracia: 0, revivir: comprado('revivir'),
    nivel: 1, xp: 0, xpMeta: xpPara(1), pendientes: 0, opciones: null, cambios: JUGADOR.cambios + mejora('cambios'),
    bajas: 0, monedas: 0, monedasTiempo: 0, armas: [], stats: {}, v: {}, jefe: null,
    zombis: [], balas: [], escupitajos: [], zonas: [], cosas: [], huellas: [], escudo: false, angulo: 0,
    mover, paso, elegir, cambiar, tomarEventos, ajustar, truco, usarTrucos(t) { trucos = t; }
  };
  let eventos = [], dirX = 0, dirY = 0, ids = 0, resto = 0;
  let relojGrupo = 0.5, cerco = HORDA.cerco.primero, estampida = HORDA.estampida.primero, nJefe = 0, proxJefe = JEFES[0].t, peligro = M.peligro ? M.peligro.desde : Infinity;
  const reventones = [], espera = { vida: 0, iman: 0, area: 0, curitas: 0, huella: 0, pulso: 0 }; // premios del nivel máximo
  const tope = (id) => s.stats[id] >= NIVEL_STAT;
  const cabeza = new Int32Array(COLS * FILAS), sigue = new Int32Array(HORDA.maximo + 80);
  const libres = [];       // balas para reutilizar
  const cerca = [];        // resultado de la última búsqueda
  const ev = (t, d) => eventos.push(d ? { t, ...d } : { t });
  function tomarEventos() { const e = eventos; eventos = []; return e; }

  function recalcular() {
    const n = (id) => (s.stats[id] || 0) * STATS[id].suma, v = s.v, antes = v.vida || 0;
    v.dano = 1 + n('fuerza') + mejora('fuerza');
    v.cadencia = 1 + n('cadencia') + mejora('cadencia');
    v.vida = JUGADOR.vida + n('vida') + mejora('vida');
    v.velocidad = JUGADOR.velocidad * (1 + n('velocidad') + mejora('velocidad')) * (trucos.veloz ? FUERZA.veloz : 1);
    v.iman = JUGADOR.iman * (1 + n('iman') + mejora('iman')) * (trucos.iman ? FUERZA.iman : 1);
    v.area = 1 + n('area');
    v.critico = JUGADOR.critico + n('suerte') + mejora('suerte');
    v.cura = n('curitas') + mejora('curitas');
    v.defensa = 1 - mejora('armadura'); v.saber = (1 + mejora('saber')) * (trucos.xp ? FUERZA.xp : 1);
    v.codicia = (1 + mejora('codicia')) * PAGA;
    if (v.vida > antes) s.vida += v.vida - antes;
    for (const a of s.armas) armar(a);
  }
  const armar = (a) => { a.v = valoresArma(a.id, a.nivel, s.stats[ARMAS[a.id].evo.con]); };
  /** Nivel con que aparece un arma, según lo comprado en el taller. */
  const nivelInicial = (id) => Math.min(NIVEL_ARMA, 1 + (trucos.taller ? PRECIO_NIVEL.length : niveles[id] || 0));
  function ponerArma(id) {
    let a = s.armas.find((o) => o.id === id);
    if (!a) s.armas.push(a = { id, nivel: nivelInicial(id) - 1, reloj: 0.3 });
    a.nivel++; armar(a);
  }
  /** Aplica los trucos que se hayan encendido o apagado. Las armas del arsenal se quedan hasta el final de la partida. */
  function ajustar() {
    recalcular(); s.vida = Math.min(s.vida, s.v.vida);
    if (trucos.arsenal) for (const id in ARMAS) while (!(s.armas.find((a) => a.id === id)?.nivel > NIVEL_ARMA)) ponerArma(id);
  }
  recalcular(); ponerArma(arma); ajustar();
  s.pendientes = mejora('madrugar');

  /** Dirección deseada; el largo (0 a 1) regula la velocidad. */
  function mover(x, y) {
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    dirX = x; dirY = y;
  }

  /* ---------- Subir de nivel ---------- */
  function sortear() {
    const evos = [], pool = [];
    for (const a of s.armas) {
      const d = ARMAS[a.id];
      if (a.nivel < NIVEL_ARMA) pool.push({ tipo: 'arma', id: a.id, nivel: a.nivel + 1, texto: d.niveles[a.nivel - 1].txt, peso: 1.5 });
      else if (a.nivel === NIVEL_ARMA && s.stats[d.evo.con]) evos.push({ tipo: 'evo', id: a.id, nivel: a.nivel + 1, texto: d.evo.txt });
    }
    if (s.armas.length < JUGADOR.maxArmas) for (const id in ARMAS) if (!s.armas.some((a) => a.id === id)) pool.push({ tipo: 'arma', id, nivel: nivelInicial(id), nueva: true, texto: ARMAS[id].texto, peso: 1 });
    const llenos = Object.keys(s.stats).length >= JUGADOR.maxStats;
    for (const id in STATS) {
      const n = s.stats[id] || 0;
      if (n >= NIVEL_STAT || (!n && llenos)) continue;
      // la que evoluciona un arma que ya se tiene sale un poco más
      pool.push({ tipo: 'stat', id, nivel: n + 1, texto: STATS[id].texto, peso: s.armas.some((a) => ARMAS[a.id].evo.con === id) ? 1.3 : 0.9 });
    }
    const r = evos.slice(0, 2);
    while (r.length < 3 && pool.length) {
      let q = azar.n() * pool.reduce((t, o) => t + o.peso, 0), i = 0;
      while (i < pool.length - 1 && (q -= pool[i].peso) > 0) i++;
      r.push(pool.splice(i, 1)[0]);
    }
    if (r.length < 3) r.push({ tipo: 'sopa', texto: `Recuperas ${BOTIN.cura * 2} de vida` });
    if (r.length < 3) r.push({ tipo: 'monedas', texto: '+10 monedas' });
    s.opciones = r;
  }
  function elegir(i) {
    const o = s.opciones && s.opciones[i];
    if (!o) return;
    const listas = s.armas.filter((a) => camino(a, s.stats).lista).length;
    if (o.tipo === 'arma' || o.tipo === 'evo') ponerArma(o.id);
    else if (o.tipo === 'stat') { s.stats[o.id] = (s.stats[o.id] || 0) + 1; recalcular(); }
    else if (o.tipo === 'sopa') curar(BOTIN.cura * 2);
    else s.monedas += 10;
    if (o.tipo === 'evo') ev('evo', { id: o.id });
    else if (o.tipo === 'arma' || o.tipo === 'stat') {
      const nueva = o.tipo === 'stat' ? o.nivel === 1 : o.nueva;
      if (nueva) for (const a of s.armas) { const c = camino(a, s.stats); if (c.par && (a.id === o.id || c.con === o.id)) ev('pareja', { id: a.id, con: c.con }); }
      if (o.tipo === 'stat' && o.nivel === NIVEL_STAT) ev('maximo', { id: o.id });
      const l = s.armas.filter((a) => camino(a, s.stats).lista);
      if (l.length > listas) ev('lista', { id: (l.find((a) => a.id === o.id) || l.at(-1)).id });
    }
    s.pendientes--; s.opciones = null;
    if (s.pendientes > 0) sortear(); else s.gracia = Math.max(s.gracia, 0.6);
  }
  function cambiar() { if (s.opciones && (trucos.cambios || s.cambios > 0)) { if (!trucos.cambios) s.cambios--; sortear(); } }
  function ganarXp(n) {
    s.xp += n * s.v.saber;
    while (s.xp >= s.xpMeta) { s.xp -= s.xpMeta; s.nivel++; s.xpMeta = xpPara(s.nivel); s.pendientes++; ev('nivel'); }
  }
  function curar(n) { s.vida = Math.min(s.v.vida, s.vida + n); }

  /* ---------- Horda ---------- */
  const minuto = () => s.tiempo / 60;
  function borde(ang, extra = 30) { // punto justo fuera de la pantalla en esa dirección
    const c = Math.cos(ang), n = Math.sin(ang), a = s.vista.ancho / 2 + extra, b = s.vista.alto / 2 + extra;
    const k = Math.min(a / Math.max(1e-6, Math.abs(c)), b / Math.max(1e-6, Math.abs(n)));
    return [s.x + c * k, s.y + n * k];
  }
  function crearZombi(tipo, x, y) {
    if (s.zombis.length >= HORDA.maximo + (ZOMBIS[tipo].jefe ? 10 : 0)) return null;
    const d = ZOMBIS[tipo], m = minuto();
    let f = (1 + (HORDA.vidaPorMinuto * m + HORDA.vidaPorMinuto2 * m * m) * M.crece) * M.vida * MAL.vida;
    if (d.jefe) f = (s.victoria ? SIN_FIN.dureza ** (nJefe - JEFES.length + 1) : 1) * MAL.jefe;
    else if (s.victoria) f *= SIN_FIN.dureza ** Math.max(0, nJefe - JEFES.length);
    const z = {
      n: ++ids, tipo, d, x, y, vx: 0, vy: 0, ex: 0, ey: 0, vida: d.vida * f, total: d.vida * f, radio: d.radio,
      golpe: d.golpe * (d.jefe ? 1 : M.golpe * MAL.golpe) * (1 + HORDA.golpePorMinuto * m), velocidad: d.velocidad * (d.jefe ? 1 : M.velocidad * MAL.velocidad) * azar.entre(0.88, 1.12),
      lento: 0, blanco: 0, sarten: 0, reloj: azar.entre(1, 2.5), relojB: 2, relojL: 2.6, relojI: 5, carga: 0, aspecto: Math.floor(azar.n() * 6), fase: azar.n() * TAU, muerto: false
    };
    s.zombis.push(z);
    return z;
  }
  function aparicion(dt) {
    const m = minuto(), H = HORDA;
    relojGrupo -= dt;
    const pocos = s.zombis.length < Math.min(H.maximo * 0.7, H.minimo + H.minimoPorMinuto * m);
    if (relojGrupo <= 0 || (pocos && relojGrupo < H.cadaMin * 0.6)) {
      relojGrupo = Math.max(H.cadaMin, H.cada - m * 0.08);
      const n = Math.floor((H.grupo + H.grupoPorMinuto * m) * M.grupo * MAL.grupo + azar.n());
      const ang = azar.n() * TAU, posibles = clases.filter((c) => s.tiempo >= c.desde);
      const total = posibles.reduce((t, c) => t + c.peso, 0);
      for (let i = 0; i < n; i++) {
        let q = azar.n() * total, k = 0;
        while (k < posibles.length - 1 && (q -= posibles[k].peso) > 0) k++;
        crearZombi(posibles[k].tipo, ...borde(ang + azar.entre(-0.7, 0.7), azar.entre(20, 60)));
      }
    }
    if (s.tiempo >= cerco) {
      cerco += H.cerco.cada;
      const n = Math.round(H.cerco.cantidad + H.cerco.porMinuto * m);
      for (let i = 0; i < n; i++) crearZombi('comun', ...borde(i / n * TAU, 25));
      ev('aviso', { texto: '¡Te rodean!' });
    }
    if (s.tiempo >= estampida) {
      estampida += H.estampida.cada;
      const n = Math.round(H.estampida.cantidad + H.estampida.porMinuto * m), ang = azar.n() * TAU, [x, y] = borde(ang, 60);
      const l = Math.hypot(s.x - x, s.y - y), ux = (s.x - x) / l, uy = (s.y - y) / l;
      for (let i = 0; i < n; i++) {
        const a = azar.entre(-75, 75), b = azar.entre(0, 130);
        const z = crearZombi('gallina', x - uy * a - ux * b, y + ux * a - uy * b);
        if (z) { z.vx = ux; z.vy = uy; }
      }
      ev('aviso', { texto: '¡Gallinas zombi!' });
    }
    if (s.tiempo >= proxJefe && !s.jefe) {
      const j = JEFES[nJefe] || { tipo: JEFES[nJefe % JEFES.length].tipo };
      s.jefe = crearZombi(j.tipo, ...borde(azar.n() * TAU, 50));
      if (s.jefe) { s.jefe.final = !!j.final; ev('jefe', { nombre: s.jefe.d.jefe, final: s.jefe.final }); }
    }
    if (s.tiempo >= peligro) { const p = M.peligro; peligro += p.cada; llover(p.piedras, p.radio, p.dano); }
  }

  /** Zona marcada en el suelo que golpea al cumplirse la espera. */
  function zona(x, y, r, dano, espera, tipo) { if (s.zonas.length < 60) s.zonas.push({ x, y, r, dano, t: 0, espera, tipo }); }
  /** La primera cae cerca del jugador y las demás alrededor, siempre con huecos para escapar. */
  function llover(n, r, dano, tipo = 'cae') {
    const a0 = azar.n() * TAU;
    for (let i = 0; i < n; i++) { const a = a0 + i / Math.max(1, n - 1) * TAU, d = i ? azar.entre(70, 150) : 0; zona(s.x + dirX * 30 + Math.cos(a) * d, s.y + dirY * 30 + Math.sin(a) * d, r, dano, 1.15 + i * 0.1, tipo); }
    ev('silba');
  }
  function zonas(dt) {
    for (const o of s.zonas) {
      o.t += dt; if (o.t < o.espera) continue;
      ev('estallido', { x: o.x, y: o.y, r: o.r, tipo: o.tipo });
      if (Math.hypot(o.x - s.x, o.y - s.y) < o.r + JUGADOR.radio * 0.5) recibir(o.dano);
    }
    s.zonas = s.zonas.filter((o) => o.t < o.espera);
  }

  function indexar() {
    cabeza.fill(-1);
    const ox = s.x - COLS * CELDA / 2, oy = s.y - FILAS * CELDA / 2;
    for (let i = 0; i < s.zombis.length; i++) {
      const z = s.zombis[i], c = Math.floor((z.x - ox) / CELDA), f = Math.floor((z.y - oy) / CELDA);
      if (c < 0 || f < 0 || c >= COLS || f >= FILAS) continue;
      const k = f * COLS + c;
      sigue[i] = cabeza[k]; cabeza[k] = i;
    }
    s.ox = ox; s.oy = oy;
  }
  /** Deja en `cerca` los zombis vivos que tocan el círculo. */
  function buscar(x, y, r) {
    cerca.length = 0;
    const m = r + 38, c0 = Math.max(0, Math.floor((x - m - s.ox) / CELDA)), c1 = Math.min(COLS - 1, Math.floor((x + m - s.ox) / CELDA));
    const f0 = Math.max(0, Math.floor((y - m - s.oy) / CELDA)), f1 = Math.min(FILAS - 1, Math.floor((y + m - s.oy) / CELDA));
    for (let f = f0; f <= f1; f++) for (let c = c0; c <= c1; c++) for (let i = cabeza[f * COLS + c]; i >= 0; i = sigue[i]) {
      const z = s.zombis[i], a = z.x - x, b = z.y - z.radio * 0.6 - y, q = r + z.radio;
      if (!z.muerto && a * a + b * b < q * q) cerca.push(z);
    }
    return cerca;
  }
  const visible = (z, m = 10) => Math.abs(z.x - s.x) < s.vista.ancho / 2 + m && Math.abs(z.y - s.y) < s.vista.alto / 2 + m;

  function herir(z, dano, empuje = 0, desdeX = s.x, desdeY = s.y) {
    if (z.muerto) return;
    const critico = azar.n() < s.v.critico;
    dano *= s.v.dano * (critico ? (tope('suerte') ? PREMIOS.suerte.golpe : 2) : 1) * (trucos.golpe ? FUERZA.golpe : 1);
    z.vida -= dano; z.blanco = 0.09;
    if (empuje) {
      const l = Math.hypot(z.x - desdeX, z.y - desdeY) || 1, k = empuje * (z.d.firme ?? 1) / l;
      z.ex += (z.x - desdeX) * k; z.ey += (z.y - desdeY) * k;
    }
    ev('dano', { x: z.x, y: z.y - z.radio * 2.4, n: dano, critico });
    if (z.vida <= 0) matar(z);
  }
  function soltar(tipo, x, y, n = 1) {
    if (tipo === 'xp' && s.cosas.length >= BOTIN.maximo) { const c = s.cosas.find((o) => o.tipo === 'xp'); if (c) { c.n += n; return; } }
    s.cosas.push({ tipo, x, y, n, va: false, v: 0 });
  }
  function matar(z) {
    z.muerto = true; s.bajas++;
    ev('muere', { x: z.x, y: z.y, tipo: z.tipo, z });
    if (!reventando && tope('fuerza') && azar.n() < PREMIOS.fuerza.prob) reventones.push(z);
    if (z.d.xp) soltar('xp', z.x, z.y, z.d.xp);
    if (z.d.estalla) zona(z.x, z.y, z.d.estalla.radio, z.d.estalla.dano * M.golpe * MAL.golpe, z.d.estalla.espera, 'bomba');
    const alr = () => azar.entre(-14, 14);
    if (azar.n() < BOTIN.moneda) soltar('moneda', z.x + alr(), z.y + alr(), 1 + BOTIN.porMundo * nMundo);
    if (azar.n() < BOTIN.sopa) soltar('sopa', z.x + alr(), z.y + alr());
    if (azar.n() < BOTIN.iman) soltar('iman', z.x + alr(), z.y + alr());
    if (z.d.jefe) {
      const p = z.final ? BOTIN.jefe : BOTIN.mini, n = premio(p.monedas, nMundo);
      soltar('cofre', z.x, z.y, p.niveles); soltar('sopa', z.x + 25, z.y + 10);
      // el premio ya cuenta aunque la partida termine; las monedas que saltan son parte de él
      const sueltas = Math.min(n, 16);
      ganarMonedas(n - sueltas);
      for (let i = 0; i < sueltas; i++) { const g = i / sueltas * TAU; soltar('moneda', z.x + Math.cos(g) * 42, z.y + Math.sin(g) * 42); }
      ev('premio', { monedas: n, final: !!z.final });
      s.jefe = null; nJefe++; s.zonas.length = 0;
      proxJefe = nJefe < JEFES.length ? Math.max(JEFES[nJefe].t, s.tiempo + 30) : s.tiempo + SIN_FIN.jefeCada;
      if (z.final && !s.victoria) { s.victoria = true; s.gracia = Math.max(s.gracia, 2.5); ev('victoria'); }
    }
  }
  function recibir(n) {
    if (s.gracia > 0 || s.fin || trucos.inmortal) return;
    if (s.escudo) { s.escudo = false; espera.vida = PREMIOS.vida.cada; s.gracia = JUGADOR.gracia; ev('escudo'); return; }
    s.vida -= n * s.v.defensa; s.gracia = JUGADOR.gracia; ev('golpe');
    if (s.vida > 0) return;
    if (s.revivir > 0) {
      s.revivir--; s.vida = s.v.vida * 0.6; s.gracia = 2; ev('revive');
      for (const z of s.zombis) if (visible(z)) herir(z, 40, 500);
      return;
    }
    s.vida = 0; s.fin = true;
    ev('fin');
  }

  /* ---------- Armas ---------- */
  function bala(tipo, x, y, ang, v, vida, extra) {
    const b = libres.pop() || { golpes: [] };
    b.golpes.length = 0;
    b.tipo = tipo; b.x = x; b.y = y; b.ang = ang; b.vx = Math.cos(ang) * v.velocidad; b.vy = Math.sin(ang) * v.velocidad;
    b.vida = b.total = vida; b.dano = v.dano; b.radio = v.radio * s.v.area; b.atraviesa = v.atraviesa || 0; b.frio = v.frio; b.rebote = v.rebote; b.area = (v.area || 0) * s.v.area;
    b.vuelve = false; b.muerta = false; b.grande = !!extra;
    s.balas.push(b);
  }
  function objetivo(max = 1e9) {
    let m = null, d = max * max;
    for (const z of s.zombis) {
      if (z.muerto || !visible(z, 0)) continue;
      const q = (z.x - s.x) ** 2 + (z.y - s.y) ** 2;
      if (q < d) { d = q; m = z; }
    }
    return m;
  }
  function alAzar() {
    let m = null, n = 0;
    for (const z of s.zombis) if (!z.muerto && visible(z, -5) && azar.n() * ++n < 1) m = z;
    return m;
  }
  const hacia = (z) => Math.atan2(z.y - z.radio * 0.8 - (s.y - 14), z.x - s.x);
  const disparar = {
    nieve(a, v) {
      const z = objetivo(); if (!z) return false;
      const g = hacia(z);
      for (let i = 0; i < v.tiros; i++) bala('nieve', s.x, s.y - 14, g + (i - (v.tiros - 1) / 2) * 0.16, v, 1.3);
    },
    palomitas(a, v) {
      const z = objetivo(190 * s.v.area); if (!z) return false;
      const g = hacia(z);
      for (let i = 0; i < v.tiros; i++) {
        const k = v.todo ? i / v.tiros * TAU : (i / (v.tiros - 1) - 0.5) * 0.95 + azar.entre(-0.06, 0.06);
        bala('palomita', s.x, s.y - 14, g + k, v, 0.5 * s.v.area * azar.entre(0.85, 1.1));
      }
    },
    refresco(a, v) {
      let hubo = false;
      for (let i = 0; i < v.tiros; i++) {
        const z = alAzar(); if (!z) break;
        hubo = true;
        bala('refresco', s.x, s.y - 14, hacia(z), v, Math.max(0.12, Math.hypot(z.x - s.x, z.y - s.y) / v.velocidad), a.nivel > NIVEL_ARMA);
      }
      return hubo;
    },
    pizza(a, v) {
      const z = objetivo(); if (!z) return false;
      const g = hacia(z);
      for (let i = 0; i < v.tiros; i++) bala('pizza', s.x, s.y - 14, g + (v.todo ? i / v.tiros * TAU : (i - (v.tiros - 1) / 2) * 0.4), v, 0.62);
    },
    gato(a, v) {
      let hubo = false;
      for (let i = 0; i < v.tiros; i++) {
        let z = alAzar(); if (!z) break;
        hubo = true;
        const puntos = [s.gx, s.gy - 12], ya = [];
        for (let k = 0; k <= v.saltos && z; k++) {
          puntos.push(z.x, z.y - z.radio); ya.push(z);
          const { x, y } = z;
          herir(z, v.dano);
          z = null; let d = 1e9;
          for (const o of buscar(x, y, 85 * s.v.area)) { const q = (o.x - x) ** 2 + (o.y - y) ** 2; if (q < d && !ya.includes(o)) { d = q; z = o; } }
        }
        ev('rayo', { puntos });
      }
      return hubo;
    },
    calcetines(a, v) {
      let n = 0;
      for (const z of buscar(s.x, s.y - 8, v.area * s.v.area)) { z.lento = 0.6; herir(z, v.dano); n++; }
      if (v.cura && n) curar(Math.min(n, 10) * v.cura);
      return true;
    }
  };
  const doble = () => tope('cadencia') && azar.n() < PREMIOS.cadencia.prob;
  /** Premios del nivel máximo que no dependen de un arma. */
  let reventando = false;
  function premios(dt) {
    for (const k in espera) espera[k] -= dt;
    if (tope('vida') && !s.escudo && espera.vida <= 0) { s.escudo = true; ev('escudoListo'); }
    if (tope('curitas') && espera.curitas <= 0 && s.vida < s.v.vida * PREMIOS.curitas.bajo) { espera.curitas = PREMIOS.curitas.cada; curar(s.v.vida * PREMIOS.curitas.parte); ev('vendaje'); }
    if (tope('iman') && espera.iman <= 0 && s.cosas.some((c) => !c.va && c.tipo !== 'cofre' && visible(c))) {
      espera.iman = PREMIOS.iman.cada; for (const c of s.cosas) if (c.tipo !== 'cofre' && visible(c)) c.va = true;
      ev('tiron');
    }
    if (tope('area') && espera.area <= 0) {
      const p = PREMIOS.area, r = p.radio * s.v.area;
      if (buscar(s.x, s.y, r).length) { espera.area = p.cada; ev('grito', { r }); for (const z of cerca) herir(z, p.dano, p.empuje); }
    }
    if (tope('velocidad')) {
      const p = PREMIOS.velocidad;
      if (espera.huella <= 0 && Math.hypot(dirX, dirY) > 0.3) { espera.huella = p.cada; s.huellas.push({ x: s.x, y: s.y, t: 0, dura: p.dura }); }
      if (s.huellas.length) {
        for (const h of s.huellas) h.t += dt;
        while (s.huellas.length && s.huellas[0].t >= p.dura) s.huellas.shift();
        if (espera.pulso <= 0) { // cada zombi se quema una vez por pulso aunque pise varias llamas
          espera.pulso = p.pulso;
          const quema = new Set(); for (const h of s.huellas) for (const z of buscar(h.x, h.y - 6, p.radio * s.v.area)) quema.add(z);
          for (const z of quema) herir(z, p.dano);
        }
      }
    }
    // los que revientan se atienden aparte: la búsqueda de vecinos usa una sola lista. No encadenan.
    reventando = true;
    for (const z of reventones) { const p = PREMIOS.fuerza; ev('reventon', { x: z.x, y: z.y, r: p.radio }); for (const o of buscar(z.x, z.y, p.radio)) herir(o, Math.min(z.total, 400) * p.parte / s.v.dano, 90, z.x, z.y); }
    reventando = false; reventones.length = 0;
  }
  function armas(dt) {
    // el gato camina detrás
    const gx = s.x - s.mira * 26, gy = s.y + 6;
    s.gx = s.gx === undefined ? gx : s.gx + (gx - s.gx) * Math.min(1, dt * 5);
    s.gy = s.gy === undefined ? gy : s.gy + (gy - s.gy) * Math.min(1, dt * 5);
    for (const a of s.armas) {
      const v = a.v;
      if (a.id === 'sarten') {
        s.angulo += v.giro * (1 + (s.v.cadencia - 1) * 0.6) * dt;
        for (let i = 0; i < v.tiros; i++) {
          const g = s.angulo + i / v.tiros * TAU, r = v.distancia * s.v.area;
          for (const z of buscar(s.x + Math.cos(g) * r, s.y - 12 + Math.sin(g) * r, v.radio * s.v.area)) if (z.sarten <= 0) { z.sarten = doble() ? 0.1 : 0.42; herir(z, v.dano, 150); ev('sarten'); }
        }
        continue;
      }
      a.reloj -= dt * s.v.cadencia;
      if (a.reloj > 0) continue;
      if (disparar[a.id](a, v) === false) a.reloj = 0.08;
      else { a.extra = !a.extra && doble(); a.reloj = a.extra ? PREMIOS.cadencia.espera : v.cada; ev('disparo', { id: a.id }); }
    }
  }
  function explotar(b) {
    ev('explosion', { x: b.x, y: b.y, r: b.area });
    for (const z of buscar(b.x, b.y, b.area)) herir(z, b.dano, 110, b.x, b.y);
  }
  /** La tuerca salta al zombi más cercano que no haya golpeado, con la mitad de fuerza. */
  function rebotar(b) {
    let m = null, d = 1e9;
    for (const z of buscar(b.x, b.y, 80)) { const q = (z.x - b.x) ** 2 + (z.y - b.y) ** 2; if (q < d && !b.golpes.includes(z.n)) { d = q; m = z; } }
    if (!m) return false;
    const g = Math.atan2(m.y - m.radio * 0.6 - b.y, m.x - b.x), v = Math.hypot(b.vx, b.vy);
    b.rebote--; b.dano *= 0.5; b.ang = g; b.vx = Math.cos(g) * v; b.vy = Math.sin(g) * v; b.vida = Math.max(b.vida, 0.4);
    return true;
  }
  function balas(dt) {
    for (const b of s.balas) {
      b.vida -= dt;
      if (b.tipo === 'pizza') {
        b.ang += dt * 14;
        if (!b.vuelve && b.vida <= 0) { b.vuelve = true; b.golpes.length = 0; }
        if (b.vuelve) {
          const l = Math.hypot(s.x - b.x, s.y - 14 - b.y) || 1, q = 290;
          b.vx += ((s.x - b.x) / l * q - b.vx) * Math.min(1, dt * 7); b.vy += ((s.y - 14 - b.y) / l * q - b.vy) * Math.min(1, dt * 7);
          if (l < 16 || b.vida < -3) { b.muerta = true; continue; }
        }
      } else if (b.vida <= 0) { b.muerta = true; if (b.tipo === 'refresco') explotar(b); continue; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      for (const z of buscar(b.x, b.y, b.radio)) {
        if (b.golpes.includes(z.n)) continue;
        if (b.tipo === 'refresco') { b.muerta = true; explotar(b); break; }
        b.golpes.push(z.n);
        if (b.frio) z.lento = 1.5;
        herir(z, b.dano, b.tipo === 'pizza' ? 40 : 75, b.x - b.vx, b.y - b.vy);
        if (b.rebote > 0 && rebotar(b)) break;
        if (b.tipo !== 'pizza' && b.atraviesa-- <= 0) { b.muerta = true; break; }
      }
    }
    for (let i = s.balas.length - 1; i >= 0; i--) if (s.balas[i].muerta) { libres.push(s.balas[i]); s.balas[i] = s.balas[s.balas.length - 1]; s.balas.pop(); }
  }

  /* ---------- Zombis ---------- */
  function escupir(z, ang, v = 105) { s.escupitajos.push({ x: z.x, y: z.y - z.radio, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 4, dano: z.d.dano, radio: z.d.jefe ? 7 : 5, tipo: z.tipo }); }
  function zombis(dt) {
    const lejosX = s.vista.ancho / 2 + 130, lejosY = s.vista.alto / 2 + 130;
    for (let i = 0; i < s.zombis.length; i++) {
      const z = s.zombis[i], d = z.d;
      if (z.muerto) continue;
      z.lento -= dt; z.blanco -= dt; z.sarten -= dt;
      const a = s.x - z.x, b = s.y - z.y, l = Math.hypot(a, b) || 1;
      let q = z.velocidad * (z.lento > 0 ? (d.jefe ? 0.8 : 0.55) : 1) * (trucos.lentos ? FUERZA.lentos : 1), ux = a / l, uy = b / l;
      if (d.recta) {
        ux = z.vx; uy = z.vy;
        if (a * ux + b * uy < -(lejosY + 60)) { z.muerto = true; z.huye = true; continue; }
      } else if (Math.abs(a) > lejosX || Math.abs(b) > lejosY) {
        // quedó atrás: vuelve a entrar por delante
        const [x, y] = borde(dirX || dirY ? Math.atan2(dirY, dirX) + azar.entre(-0.9, 0.9) : azar.n() * TAU, 35);
        z.x = x; z.y = y; continue;
      }
      if (d.dispara && l < 190) {
        if (l < 150) q = l < 95 ? -q * 0.7 : 0;
        z.reloj -= dt;
        if (z.reloj <= 0) { z.reloj = d.dispara; escupir(z, Math.atan2(b - 10, a)); ev('escupe'); }
      }
      if (d.embiste) {
        z.reloj -= dt;
        if (z.carga > 0) { z.carga -= dt; ux = z.vx; uy = z.vy; q = z.velocidad * 5; }
        else if (z.aviso > 0) { z.aviso -= dt; q = 0; if (z.aviso <= 0) { z.carga = 0.75; z.vx = ux; z.vy = uy; } }
        else if (z.reloj <= 0 && l < 260) { z.reloj = d.embiste; z.aviso = 0.65; ev('embiste'); }
      }
      if (d.abanico && l < 330) {
        z.relojB -= dt;
        if (z.relojB <= 0) {
          z.relojB = d.abanico; const g = Math.atan2(b, a), n = d.tiros;
          for (let k = 0; k < n; k++) escupir(z, d.ronda ? g + k / n * TAU : g + (k - (n - 1) / 2) * 0.26, d.rapido || (d.ronda ? 92 : 125));
          ev('escupe');
        }
      }
      if (d.lluvia && l < 360 && (z.relojL -= dt) <= 0) { z.relojL = d.lluvia; llover(d.piedras, d.radioLluvia, d.dano); }
      if (d.invoca && (z.relojI -= dt) <= 0) {
        z.relojI = d.invoca;
        for (let k = 0; k < d.cuantos; k++) { const g = k / d.cuantos * TAU, o = crearZombi(d.llama, z.x + Math.cos(g) * 50, z.y + Math.sin(g) * 50); if (o && o.d.recta) { o.vx = a / l; o.vy = b / l; } }
        ev('invoca', { x: z.x, y: z.y });
      }
      z.dir = ux < 0 ? -1 : 1;
      z.x += (ux * q + z.ex) * dt; z.y += (uy * q + z.ey) * dt;
      const f = Math.max(0, 1 - dt * 9); z.ex *= f; z.ey *= f;
      // no se amontonan en un punto
      if (!d.recta) {
        const c = Math.floor((z.x - s.ox) / CELDA), h = Math.floor((z.y - s.oy) / CELDA);
        if (c >= 0 && h >= 0 && c < COLS && h < FILAS) for (let k = cabeza[h * COLS + c], n = 0; k >= 0 && n < 8; k = sigue[k], n++) {
          const o = s.zombis[k]; if (o === z || o.muerto || o.d.recta) continue;
          const p = z.x - o.x, r = z.y - o.y, m = (z.radio + o.radio) * 0.85, w = p * p + r * r;
          if (w < m * m && w > 0.01) { const e = Math.sqrt(w), j = (m - e) / e * 0.22 * (z.radio > o.radio * 1.4 ? 0.15 : 1); z.x += p * j; z.y += r * j; }
        }
      }
      // el jugador ocupa lugar: nadie se le mete debajo de los pies
      if (!d.recta) { const p = z.x - s.x, r = z.y - s.y, w = Math.hypot(p, r), m = (z.radio + JUGADOR.radio) * 0.68; if (w < m) { if (w > 0.1) { z.x = s.x + p / w * m; z.y = s.y + r / w * m; } else z.y = s.y - m; } }
      if (l < z.radio * 0.85 + JUGADOR.radio) recibir(z.golpe);
    }
    for (const e of s.escupitajos) {
      e.vida -= dt; e.x += e.vx * dt; e.y += e.vy * dt;
      if ((e.x - s.x) ** 2 + (e.y - s.y + 12) ** 2 < (e.radio + JUGADOR.radio) ** 2) { recibir(e.dano); e.vida = 0; }
    }
    s.escupitajos = s.escupitajos.filter((e) => e.vida > 0);
  }

  function cosas(dt) {
    let iman = false;
    for (const c of s.cosas) {
      const a = s.x - c.x, b = s.y - 8 - c.y, l = Math.hypot(a, b) || 1;
      if (!c.va && l < (c.tipo === 'cofre' ? 26 : s.v.iman)) c.va = true;
      if (!c.va) continue;
      c.v = Math.min(520, c.v + 900 * dt);
      const q = Math.min(l, c.v * dt); c.x += a / l * q; c.y += b / l * q;
      if (l > 14) continue;
      c.tomada = true;
      if (c.tipo === 'xp') { ganarXp(c.n); ev('xp'); }
      else if (c.tipo === 'moneda') { ganarMonedas(c.n); ev('moneda'); }
      else if (c.tipo === 'sopa') { curar(BOTIN.cura); ev('cura'); }
      else if (c.tipo === 'iman') { iman = true; ev('cura'); }
      else { s.pendientes += c.n; ev('cofre'); }
    }
    if (iman) for (const c of s.cosas) if (c.tipo === 'xp' || c.tipo === 'moneda') c.va = true;
    s.cosas = s.cosas.filter((c) => !c.tomada);
  }
  function ganarMonedas(n) { resto += n * s.v.codicia; const e = Math.floor(resto + 1e-9); resto -= e; s.monedas += e; }

  /** Acciones del menú de trucos. */
  function truco(id) {
    if (s.fin) return;
    if (id === 'nivel') { s.xp = s.xpMeta; ganarXp(0); }
    else if (id === 'jefe') { if (!s.jefe) proxJefe = s.tiempo; }
    else if (id === 'bomba') {
      ev('explosion', { x: s.x, y: s.y, r: 130 });
      for (const z of s.zombis) if (!z.muerto && visible(z)) { if (z.d.jefe) herir(z, z.total * 0.25 / s.v.dano); else matar(z); }
    }
  }

  function paso(dt) {
    if (s.fin || s.opciones) return;
    s.tiempo += dt; s.gracia -= dt;
    curar(s.v.cura * dt);
    const porTiempo = Math.floor(minuto() * BOTIN.monedasPorMinuto * PAGA * (1 + BOTIN.porMundo * nMundo));
    if (porTiempo > s.monedasTiempo) { s.monedas += porTiempo - s.monedasTiempo; s.monedasTiempo = porTiempo; }
    s.dx = dirX; s.dy = dirY;
    s.x += dirX * s.v.velocidad * dt; s.y += dirY * s.v.velocidad * dt;
    if (Math.abs(dirX) > 0.08) s.mira = dirX < 0 ? -1 : 1;
    aparicion(dt); indexar(); armas(dt); balas(dt); premios(dt); zombis(dt); zonas(dt); cosas(dt);
    let hueco = 0;
    for (const z of s.zombis) if (!z.muerto) s.zombis[hueco++] = z;
    s.zombis.length = hueco;
    if (s.pendientes > 0 && !s.fin) sortear();
  }
  return s;
}
