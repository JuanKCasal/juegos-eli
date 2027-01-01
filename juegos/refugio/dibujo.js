// Dibuja «El refugio» en 3D con vista en diagonal. La pantalla mira hacia -x -z: a la derecha queda +x -z.
import { WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, DirectionalLight, HemisphereLight, Fog, Color, Vector3, NeutralToneMapping, PCFShadowMap } from '../../js/lib/three.min.js';
import { VECINOS, TIPOS, COLORES, alAzar, revisar } from '../../js/arte/personaje.js';
import { persona, siluetaPersona, gallina, mascota, basuron } from '../../js/arte/figuras.js';
import { nevado, cactus, peluche, dragon } from '../../js/arte/jefes.js';
import { TEMAS, vestir } from '../../js/arte/mundos.js';
import { BALAS, COSAS, ADORNOS, LUCES, MENUDENCIAS, iconoGeometria } from '../../js/arte/objetos.js';
import { comunes, materialFigura, materialSombra, crearCopias } from '../../js/arte/materiales.js';
import { crearEstampas, CELDA, rgb } from '../../js/arte/sprites.js';
import { azarDe } from '../../js/arte/escenario.js';
import { crearAzar } from '../../js/nucleo/azar.js';
import { PRODUCTOS, PEDIDO, OBRAS, BASES, CAMINO, TOPE, LADO_OBRA } from './balance.js';
import { ESTACION, MUEBLE, PRODUCTO, autobus, globo } from './modelos.js';
import { crearPiso, crearLetrero, marcoObra } from './piso.js';

const { sin, cos, abs, min, max, floor, hypot, atan2, random, PI, tan, SQRT1_2 } = Math, TAU = PI * 2;
const ANCHO = 400, LEJOS = 1250, CABECEO = 0.84; // ANCHO: cuánto suelo se ve a lo ancho
const C = { blanco: [1, 1, 1], negro: [0.05, 0.03, 0.08], oro: rgb('#ffd23f'), rojo: rgb('#ff3b4e'), verde: rgb('#3fe06a'), billete: rgb('#7dffa0'), polvo: rgb('#d9bd9a'), cian: rgb('#35dff2'), brasa: rgb('#ffb347') };
const CONFETI = ['#e2473f', '#ffd23f', '#57b85a', '#3d7de0', '#ee6fb1', '#a9c878'].map(rgb);
const ESCALA = { comun: 0.5, corredor: 0.48, blindado: 0.54, gordo: 0.6 }, JEFES = { basuron, nevado, cactus, peluche, dragon };
const PERSONA = 0.54, CLIENTES = 8;
// cómo se ve cada producto: geometría, escala, alto que ocupa apilado, si va acostado y cuánto sube su centro
const ASPECTO = {
  huevo: [PRODUCTO.huevo, 0.95, 9.4, 0, 0], calabaza: [ADORNOS.calabaza, 0.46, 13, 0, 0], sopa: [COSAS.sopa, 0.58, 14.6, 0, 7.3], chatarra: [PRODUCTO.chatarra, 0.95, 9, 0, 0],
  tuerca: [BALAS.nieve2, 0.95, 6.4, -PI / 2, 3], residuo: [ADORNOS.barril, 0.42, 15, 0, 0], pizza: [BALAS.pizza, 1, 4.6, 0, 1.6], refresco: [BALAS.refresco, 0.52, 16, -PI / 2, 11]
};
const ALTO = { corral: 1, huerto: 1, chatarra: 1, residuo: 0.9, cocina: 0.9, prensa: 0.78, horno: 0.84, embotelladora: 0.76 };
const suave = (k) => k * k * (3 - 2 * k), rebote = (k) => (k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2), giro = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;

/** heroe: aspecto del personaje; grupo: aspectos de los ayudantes, en el orden en que llegan. */
export function crearDibujo(lienzo, pantalla, { heroe: aspecto, grupo: elenco }) {
  const r = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  let W = 1, H = 1, reloj = 0, temblor = 0, sombras = true, tema = TEMAS[0], mundo = -1, base = null, cuadro = 0;
  const escena = new Scene(), mini = new Scene(), camara = new PerspectiveCamera(20, 1, 200, 5200), camaraM = new OrthographicCamera(-1, 1, 1, -1, 1, 1200), niebla = new Fog('#ffffff', 1900, 3200); escena.fog = niebla;
  const material = materialFigura({ borde: 0.3 }), sombraMat = materialSombra(), estampas = crearEstampas(), piso = crearPiso();
  const luz = new DirectionalLight('#fff', 2.5), ambiente = new HemisphereLight('#fff', '#888', 1.5), luzM = new DirectionalLight('#fff2dc', 2.6); luzM.position.set(-0.5, 1, 1); mini.add(luzM, new HemisphereLight('#fff', '#8a7a9a', 1.7));
  luz.castShadow = true; luz.shadow.mapSize.set(1536, 1536); luz.shadow.bias = -0.0008; luz.shadow.normalBias = 1.2; luz.shadow.intensity = 0.7;
  Object.assign(luz.shadow.camera, { left: -430, right: 430, top: 560, bottom: -560, near: 10, far: 2200 }); luz.shadow.camera.updateProjectionMatrix();
  escena.add(luz, luz.target, ambiente, piso.malla, estampas.mundo.malla, estampas.encima.malla, estampas.suelo.malla);

  /* ---------- Figuras: se modelan la primera vez que hacen falta ---------- */
  const grupos = new Map();
  function grupo(clave, crear, max = 8, sombra = true) {
    let g = grupos.get(clave);
    if (!g) { g = crearCopias(crear(), material, sombra ? sombraMat : null, max).agregar(escena); g.sombra = sombra; g.malla.castShadow = sombra && sombras; grupos.set(clave, g); }
    return g;
  }
  const oculto = materialFigura({ borde: 0 }); oculto.colorWrite = oculto.depthWrite = false;
  const silueta = crearCopias(siluetaPersona(), oculto, sombraMat, 64).agregar(escena); // sombra de la horda, con poco trabajo
  const zombi = (a) => persona(a, { zombi: true, detalle: 0.34 });
  const gente = Array.from({ length: CLIENTES }, (_, i) => { const z = crearAzar(40 + i * 7); return { ...alAzar(z.n), extra: i % 3 ? 'ninguno' : 'mochila', efecto: 'ninguno', mascota: 'ninguna' }; });
  const ESPECIAL = revisar({ v: 2, piel: 3, pelo: 'melena', colorPelo: 11, gorro: 'corona', colorGorro: 2, ojos: 'estrellas', colorOjos: 2, cubre: 'mostacho', colorCubre: 11, ropa: 'héroe', colorRopa: 4, colorRopa2: 2, extra: 'capa', colorExtra: 4, mascota: 'ninguna' }); // quien trae los pedidos especiales
  const de = {
    especial: () => grupo('especial', () => persona(ESPECIAL, { detalle: 0.5 }), 1),
    heroe: () => grupo('heroe', () => persona(aspecto), 1), mascota: () => grupo('mascota', () => mascota(aspecto.mascota, COLORES[aspecto.colorMascota]), 1),
    amigo: (i) => grupo('amigo' + i % elenco.length, () => persona(elenco[i % elenco.length], { detalle: 0.5 }), 2),
    cliente: (n) => grupo('cliente' + n % CLIENTES, () => persona(gente[n % CLIENTES], { detalle: 0.42 }), 3),
    zombi(tipo, n) {
      if (tipo === 'jefe') return grupo('jefe@', JEFES[BASES[mundo].jefe], 1);
      if (tipo === 'comun') { const i = n % VECINOS.length; return grupo(`comun${i}@`, () => zombi(vestir(VECINOS[i], i, tema)), 8, false); }
      return grupo(tipo + '@', () => zombi(vestir(TIPOS[tipo], 5, tema)), 12, false);
    },
    gallina: () => grupo('gallina', gallina, 4), producto: (q) => grupo('p_' + q, ASPECTO[q][0], 48), estacion: (id) => grupo('e_' + id, ESTACION[id], 2), mueble: (id, n = 4, sombra = true) => grupo('m_' + id, MUEBLE[id], n, sombra),
    adorno: (o) => grupo(`a_${o}@`, ADORNOS[o], 10), chico: (o) => grupo(`c_${o}@`, MENUDENCIAS[o], 24, false), autobus: () => grupo('autobus', autobus, 2), globo: () => grupo('globo', globo, 5, false), tuerca: () => grupo('bala', BALAS.nieve, 12, false)
  };
  const espera = [];

  /* ---------- Terreno ---------- */
  let adornos = [], vallas = [], zonasVistas = '', zonaNueva = null;
  function usarMundo(w) {
    w %= TEMAS.length; if (w === mundo) return; mundo = w; tema = TEMAS[w]; piso.pintar(tema);
    for (const [k, g] of grupos) if (k.endsWith('@')) { g.soltar(); grupos.delete(k); }
    luz.color.set(tema.luz[0]).lerp(new Color('#fff4e0'), 0.4); luz.intensity = tema.luz[1] * 1.02; ambiente.color.set(tema.luz[2]); ambiente.groundColor.set(tema.luz[3]); ambiente.intensity = tema.luz[4] * 1.05; comunes.contra.value.set(tema.contra);
    const c = tema.cielo[0], c1 = tema.cielo[1]; niebla.color.set('#' + c.map((v, i) => Math.round(255 * min(1, max(0, v * 0.6 + c1[i] * 0.4))).toString(16).padStart(2, '0')).join('')); zonasVistas = '';
    espera.length = 0; espera.push(...VECINOS.map((_, n) => () => de.zombi('comun', n)), ...['corredor', 'blindado', 'gordo', 'jefe'].map((t) => () => de.zombi(t, 0)));
  }
  function trazar(s) {
    const clave = s.p.mundo + s.zonas.join() + Object.keys(s.estaciones).join(); if (clave === zonasVistas) return;
    const T = s.plano, e = T.espejo, zonas = s.zonas.map((k) => T.zonas[k]), centro = [120, 0], S = Object.values(s.estaciones), sen = [[[s.porton.x - 300, 0], centro], [centro, T.mostrador.vende, [CAMINO, 0]], [T.mostrador.vende, T.caja]];
    for (const z of ['huerto', 'chatarral']) if (s.zonas.includes(z)) { const q = z === 'huerto' ? e : -e; sen.push([centro, [118, 170 * q], [118, 390 * q]]); }
    for (const q of S) { const lab = q.c[0] < -110, hub = lab ? [q.sale[0], 0] : abs(q.c[1]) > 200 ? [118, q.sale[1]] : [q.sale[0], 20 * e]; sen.push([hub, q.sale]); if (q.entra) sen.push([lab ? [q.entra[0], 0] : [118, q.entra[1]], q.entra]); }
    piso.trazar(zonas, sen); zonasVistas = clave;
    vallas = []; for (const [a, c, b, d] of s.cercas) { const l = hypot(b - a, d - c), n = max(1, Math.round(l / 40)); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; vallas.push([a + (b - a) * k, c + (d - c) * k, a === b ? PI / 2 : 0, l / n / 40]); } }
    // adornos afuera, y pasto y piedritas adentro
    const dentro = (x, z, m) => zonas.some((q) => x > q[0] - m && x < q[1] + m && z > q[2] - m && z < q[3] + m), G = 92; adornos = [];
    for (let i = -16; i <= 11; i++) for (let j = -17; j <= 17; j++) {
      const az = (n) => azarDe(i, j * e, n + s.p.mundo * 31), x = (i + 0.2 + az(2) * 0.6) * G, z = (j + 0.2 + az(3) * 0.6) * G; if (abs(x - CAMINO) < 78 || (x < s.porton.x + 10 && abs(z) < 105 && x > s.porton.x - 560)) continue;
      if (dentro(x, z, 42)) { if (!dentro(x, z, -14)) continue; continue; }
      if (az(1) > 0.5) continue; const lista = az(4) < 0.25 ? tema.pista : tema.campo, o = lista[floor(az(5) * lista.length)];
      adornos.push({ o, x, z, g: ['cartel', 'taquilla', 'algodon', 'ruina'].includes(o) ? PI / 4 + (az(6) - 0.5) : az(6) * TAU, e: 0.95 + az(7) * 0.35 });
    }
    const obst = [...s.cajas, ...Object.values(T.obras).map(({ en: [x, z] }) => ({ x0: x - 40, x1: x + 40, z0: z - 40, z1: z + 40 })), { x0: 180, x1: 300, z0: -165, z1: 165 }], libre = (x, z) => !obst.some((q) => x > q.x0 - 12 && x < q.x1 + 12 && z > q.z0 - 12 && z < q.z1 + 12);
    for (let i = -13; i <= 9; i++) for (let j = -14; j <= 14; j++) { const az = (n) => azarDe(i, j, n + 60), x = (i + az(1)) * 36, z = (j + az(2)) * 36; if (az(3) < 0.3 && dentro(x, z, -14) && libre(x, z) && abs(x - 118) > 30 && abs(z) > 30) adornos.push({ chico: 1, o: az(4) < 0.9 ? tema.mata : tema.chicos[0], x, z, g: az(5) * TAU, e: 0.9 + az(6) * 0.6 }); }
  }

  /* ---------- Letreros ---------- */
  const letreros = Array.from({ length: 5 }, () => { const l = crearLetrero(LADO_OBRA + 6, LADO_OBRA + 6); l.clave = ''; escena.add(l.malla); return l; });
  const vender = crearLetrero(124, 86), cobrar = crearLetrero(70, 70), pedir = crearLetrero(76, 62); escena.add(vender.malla, cobrar.malla, pedir.malla);
  const marco = (c, w, h, col, guion) => { c.beginPath(); c.roundRect(3, 3, w - 6, h - 6, 15); c.fillStyle = 'rgba(40,190,200,.3)'; c.fill(); c.setLineDash(guion ? [17, 9] : []); c.lineWidth = 4; c.strokeStyle = col; c.stroke(); c.setLineDash([]); };
  vender.dibujar((c, w, h) => { marco(c, w, h, '#5ff0ff', true); c.font = '900 27px system-ui, sans-serif'; c.lineWidth = 5; c.strokeStyle = '#17495c'; c.strokeText('VENDER', w / 2, h * 0.5); c.fillStyle = '#fff'; c.fillText('VENDER', w / 2, h * 0.5); });
  cobrar.dibujar((c, w, h) => marco(c, w, h, '#8dffb4', false));
  pedir.dibujar((c, w, h) => { marco(c, w, h, '#ffd23f', true); c.font = '900 17px system-ui, sans-serif'; c.lineWidth = 4; c.strokeStyle = '#5a3a00'; c.strokeText('PEDIDO', w / 2, h * 0.5); c.fillStyle = '#ffe79a'; c.fillText('PEDIDO', w / 2, h * 0.5); });
  const corto = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + ' M' : n >= 1e4 ? Math.floor(n / 100) / 10 + ' k' : String(n)).replace(/(\d)\.(\d)/, '$1,$2');

  /* ---------- Efectos ---------- */
  const bits = [], ondas = [], vuelos = [], caidos = [], textos = []; const nacio = new Map(); let feliz = 0;
  function bit(celda, x, y, z, vx, vy, vz, tam, color, dura, { cae = 0, crece = 0, suma = 0, alfa = 1, gira = 0 } = {}) { if (bits.length < 320) bits.push({ celda, x, y, z, vx, vy, vz, tam, color, dura, t: 0, cae, crece, suma, alfa, giro: random() * 6, gira }); }
  function confeti(x, y, z, n, v, colores = CONFETI) { for (let i = 0; i < n; i++) { const a = random() * TAU, q = v * (0.3 + random() * 0.7); bit(CELDA.confeti, x, y, z, cos(a) * q, 80 + random() * v, sin(a) * q, 6 + random() * 5, colores[floor(random() * colores.length)], 0.6 + random() * 0.5, { cae: 420, gira: 14 }); } }
  function humo(x, y, z, n, v, tam = 18) { for (let i = 0; i < n; i++) { const a = random() * TAU; bit(CELDA.humo, x, y, z, cos(a) * v, 14 + random() * 26, sin(a) * v, tam * (0.7 + random() * 0.6), C.polvo, 0.4 + random() * 0.3, { crece: 1.2, alfa: 0.6 }); } }
  const vivos = (l, dt) => { let n = 0; for (const o of l) { o.t += dt; if (o.t < o.dura) l[n++] = o; } l.length = n; };
  const texto = (t, x, y, z, color, tam = 18) => { if (textos.length < 24) textos.push({ t, x, y, z, color, tam, dura: 0.9, t0: 0 }); };
  const lugarDe = (a, s, q) => (a === 'mostrador' ? [s.plano.mostrador.c[0] - 4, 44, puestoEn(q)] : a === 'basurero' ? [s.plano.basurero[0], 34, s.plano.basurero[1]] : a === 'pedido' ? [s.pedido?.x ?? s.plano.pedidos[0], 30, s.plano.pedidos[1]] : typeof a === 'string' ? [s.estaciones[a].entra[0], 24, s.estaciones[a].entra[1]] : null);

  function evento(e, s) {
    if (e.t === 'mueve') { if (vuelos.length < 40) vuelos.push({ q: e.q, de: [e.de[0], 26, e.de[1]], a: lugarDe(e.a, s, e.q), quien: typeof e.a === 'object' ? e.a : null, t: 0, dura: 0.2 }); }
    else if (e.t === 'cobra') { const k = s.plano.caja; for (let i = 0; i < 2; i++) vuelos.push({ billete: 1, de: [k[0] + random() * 20 - 10, 16, k[1] + random() * 20 - 10], quien: s.heroe, t: 0, dura: 0.28 }); }
    else if (e.t === 'paga') { if (cuadro % 3 === 0) { const o = s.plano.obras[e.id].en; vuelos.push({ billete: 1, de: [s.heroe.x, 34, s.heroe.z], a: [o[0] + random() * 36 - 18, 2, o[1] + random() * 36 - 18], t: 0, dura: 0.3 }); } }
    else if (e.t === 'vende') { texto(e.n, e.x - 6, 64, e.z, C.billete, 17); const k = s.plano.caja; vuelos.push({ billete: 1, de: [e.x, 30, e.z], a: [k[0], 14, k[1]], t: 0, dura: 0.45 }); }
    else if (e.t === 'obra') { const o = s.plano.obras[e.id]; nacio.set(o.pone || o.sube || e.id, reloj); confeti(e.x, 30, e.z, 46, 230); humo(e.x, 10, e.z, 14, 90, 34); ondas.push({ x: e.x, z: e.z, r: 110, color: C.oro, t: 0, dura: 0.5 }); temblor = 0.18; if (e.zona) { zonaNueva = { q: s.plano.zonas[e.zona], t: 0 }; temblor = 0.4; } if (o.final) feliz = 4; }
    else if (e.t === 'pedidoPaga') texto(e.n, e.x - 14, 66, e.z, C.oro, 20);
    else if (e.t === 'pedidoListo') { confeti(e.x - 20, 40, e.z, 40, 230, [C.oro, C.billete, C.blanco]); ondas.push({ x: e.x, z: e.z, r: 80, color: C.oro, t: 0, dura: 0.5 }); }
    else if (e.t === 'muere') { const j = e.e.tipo === 'jefe'; if (caidos.length < 30) caidos.push({ o: e.e, x: e.x, z: e.z, t: 0, dura: j ? 1.1 : 0.5 }); humo(e.x, 12, e.z, j ? 16 : 2, j ? 110 : 30, j ? 42 : 18); confeti(e.x, 30, e.z, j ? 70 : 6, j ? 260 : 110, j ? CONFETI : [C.billete, C.verde]); texto(e.n, e.x, j ? 90 : 56, e.z, C.billete, j ? 34 : 17); if (j) temblor = 0.5; }
    else if (e.t === 'golpe') bit(CELDA.chispa, e.x, 30, e.z, 0, 20, 0, 20, C.oro, 0.12, { crece: 0.8, suma: 0.8 });
    else if (e.t === 'golpePorton') { bit(CELDA.chispa, e.x - 8, 30, e.z, -40, 40, 0, 20, C.blanco, 0.2, { suma: 0.6 }); }
    else if (e.t === 'roto') { humo(e.x, 20, 0, 18, 110, 36); confeti(e.x, 30, 0, 26, 200, [rgb('#a9713f'), rgb('#8b979e')]); temblor = 0.45; }
    else if (e.t === 'muerde') { temblor = 0.35; ondas.push({ x: e.x, z: e.z, r: 70, color: C.rojo, t: 0, dura: 0.4 }); for (const q of e.caen) vuelos.push({ q, de: [e.x, 40, e.z], a: [e.x + random() * 120 - 60, 0, e.z + random() * 120 - 60], t: 0, dura: 0.5 }); }
    else if (e.t === 'roba') { bit(CELDA.confeti, e.x, 30, e.z, random() * 60 - 30, 90, random() * 60 - 30, 11, C.billete, 0.7, { cae: 260, gira: 9 }); }
    else if (e.t === 'humo') humo(e.x, 30, e.z, 5, 30);
    else if (e.t === 'mejora') { confeti(s.heroe.x, 50, s.heroe.z, 24, 180, [C.oro, C.cian, C.blanco]); ondas.push({ x: s.heroe.x, z: s.heroe.z, r: 60, color: C.oro, t: 0, dura: 0.4 }); }
    else if (e.t === 'hordaFin') confeti(s.heroe.x, 60, s.heroe.z, 40, 240);
  }
  function limpiar() { bits.length = ondas.length = vuelos.length = caidos.length = textos.length = 0; nacio.clear(); temblor = feliz = 0; zonaNueva = null; zonasVistas = ''; base = null; for (const l of letreros) { l.clave = ''; l.malla.visible = false; } }

  /* ---------- Cuadro ---------- */
  const pose = {};
  function P(fase = 0, marcha = 0, blanco = 0, deshace = 0, cabeceo = 0, rolido = 0) { pose.fase = fase; pose.marcha = marcha; pose.blanco = blanco; pose.deshace = deshace; pose.cabeceo = cabeceo; pose.rolido = rolido; return pose; }
  const numero = (n, x, y, z, tam, color = C.blanco, alfa = 1) => { const t = String(n), paso = tam * 0.52; for (let i = 0; i < t.length; i++) estampas.encima.poner(t.charCodeAt(i) - 48, x, y, z, tam, color, alfa, 0, 0, (i - (t.length - 1) / 2) * paso); };
  const tintes = new Map(), rgbDe = (h) => { let c = tintes.get(h); if (!c) tintes.set(h, c = rgb(h)); return c; };
  function uno(q, x, y, z, g = 0, e = 1, blanco = 0) { const a = ASPECTO[q]; de.producto(q).poner(x, y + a[4] * e, z, g, a[1] * e, P(0, 0, blanco, 0, a[3])); }
  /** Montón en una tarima de 2 × 3. */
  function pila(q, n, x, z, col = 2, fil = 2, sep = 18) { const alto = ASPECTO[q][2]; for (let i = 0; i < n; i++) { const c = i % (col * fil); uno(q, x + (c % col - (col - 1) / 2) * sep, 5 + floor(i / (col * fil)) * alto, z + (floor(c / col) - (fil - 1) / 2) * sep, (i * 2.4) % 0.3 - 0.15); } }
  const VENTA = Object.keys(PRODUCTOS).filter((q) => !PRODUCTOS[q].crudo), puestoEn = (q) => (VENTA.indexOf(q) - 2) * 25 - 6;
  const sombra = (x, z, tam) => { if (!sombras) estampas.suelo.poner(CELDA.humo, x + 3, 1.6, z, tam, C.negro, 0.45); };
  let foco = new Vector3(), zoom = 1; // dónde mira la cámara
  const visible = (x, z, m = 60) => { const u = (x - foco.x - z + foco.z) * SQRT1_2, v = -(x - foco.x + z - foco.z) * SQRT1_2, alto = H / W * ANCHO * zoom; return abs(u) < ANCHO * zoom * (0.5 + max(0, v) / LEJOS * 0.45) + m && v > -alto * 0.75 - m && v < alto * 1.25 + m; };
  const nace = (k) => { const t = nacio.get(k); return t === undefined ? 1 : rebote(min(1, (reloj - t) / 0.55)); };

  function terreno(s, dt) {
    for (const [x, z, g, l] of vallas) if (visible(x, z)) de.mueble('valla', 40).poner(x, 0, z, g, [l, 1, 1], P());
    for (const a of adornos) if (visible(a.x, a.z, 90)) {
      if (a.chico) { de.chico(a.o).poner(a.x, 0, a.z, a.g, a.e, P()); continue; }
      de.adorno(a.o).poner(a.x, 0, a.z, a.g, a.e, P(a.x)); const u = LUCES[a.o]; if (u) { const t = u[4] ? 0.85 + sin(reloj * 11 + a.x) * 0.12 : 1, c = rgbDe(u[1]); estampas.suelo.poner(CELDA.brillo, a.x, 3, a.z, u[2], c, u[3] * 0.8 * t, 0, 1); if (u[0]) estampas.mundo.poner(CELDA.brillo, a.x, u[0] * a.e, a.z, u[2] * 0.45, c, u[3] * 0.7 * t, 0, 1); }
    }
    if (zonaNueva) { const [a, b, c, d] = zonaNueva.q; zonaNueva.t += dt; for (let i = 0; i < 5; i++) { const x = a + random() * (b - a), z = c + random() * (d - c); humo(x, 8, z, 1, 40, 40); if (random() < 0.5) confeti(x, 10, z, 3, 150); } if (zonaNueva.t > 0.8) zonaNueva = null; }
    const q = s.porton, pil = de.mueble('pilar', 2); for (const l of [-1, 1]) pil.poner(q.x, 0, l * 49, 0, 0.9, P());
    if (!q.roto) { const t = q.golpe > 0 ? sin(reloj * 70) * 1.6 : 0; de.mueble('puerta', 2).poner(q.x + t, 0, 0, 0, 1, P(0, 0, q.golpe > 0 ? 0.25 : 0)); } else de.mueble('puerta', 2).poner(q.x + 34, 3, 8, 0.25, 1, P(0, 0, 0, 0, 0, -1.45));
    if (q.vida < q.total && !q.roto) barra(q.x, 84, 0, q.vida / q.total, 60, C.verde);
    s.torres.forEach((t, i) => { const k = nace('torre' + (i + 1)); de.mueble('torreBase', 2).poner(t.x, 0, t.z, 0, k, P()); const a = t.tiro > 0 ? 4 : 0; de.mueble('torreArma', 2).poner(t.x - sin(t.giro) * a, 0, t.z - cos(t.giro) * a, t.giro, k, P(0, 0, t.tiro > 0 ? 0.3 : 0)); });
  }
  const barra = (x, y, z, parte, ancho, color) => { const n = 10, w = ancho / n; for (let i = 0; i < n; i++) estampas.encima.poner(CELDA.confeti, x, y, z, w * 1.7, i < Math.ceil(parte * n) ? color : C.negro, i < parte * n ? 1 : 0.6, 0, 0, (i - (n - 1) / 2) * w); };

  function estaciones(s) {
    for (const e of Object.values(s.estaciones)) {
      const [x, z] = e.c; if (!visible(x, z, 130)) continue;
      const k = nace(e.id), late = e.marcha && e.tipo === 'maquina' ? 1 + sin(reloj * 16) * 0.014 : 1, g = s.plano.espejo < 0 && e.tipo === 'maquina' ? PI : 0;
      de.estacion(e.id).poner(x, 0, z, g, [k / late, k * late * ALTO[e.id], k / late], P(x));
      if (k > 0.5) { de.mueble('tarima', 8).poner(e.sale[0], 0, e.sale[1], 0, 1, P()); const q = e.da, chico = q === 'residuo' || q === 'calabaza' || q === 'refresco'; pila(q, e.n, e.sale[0], e.sale[1], 2, 2, chico ? 17 : 19); if (e.entra) { de.mueble('tolva', 4).poner(e.entra[0], 0, e.entra[1], 0, 1, P()); const u = e.usa; u.forEach((v, i) => { const dx = u.length > 1 ? (i - 0.5) * 20 : 0; if (e.dentro[v]) pila(v, e.dentro[v], e.entra[0] + dx, e.entra[1], u.length > 1 ? 1 : 2, 2, 17); else uno(v, e.entra[0] + dx, 12 + sin(reloj * 3 + i) * 2, e.entra[1], reloj, 0.8, 0.55); }); } }
      if (e.marcha && e.tipo === 'maquina') { if (random() < 0.12) bit(CELDA.humo, x + random() * 20 - 10, 80, z, 6, 32, 0, 14, C.blanco, 0.9, { crece: 1.6, alfa: 0.45 }); barra(x, 104, z, e.reloj / (e.cada / e.nivel), 36, C.cian); }
      if (e.id === 'corral') for (let i = 0; i < e.nivel; i++) { const t = reloj * 0.35 + i * 2.1, px = x + 14 + sin(t * 1.3 + i) * 30, pz = z + 8 + cos(t + i * 2) * 20, vx = cos(t * 1.3 + i) * 1.3 * 30, vz = -sin(t + i * 2) * 20; de.gallina().poner(px, 2, pz, atan2(vx, vz), 0.56 * k, P(reloj * 11 + i, 0.5)); }
    }
  }
  function tienda(s) {
    const T = s.plano, [mx, mz] = T.mostrador.c; de.mueble('mostrador', 1).poner(mx, 0, mz, 0, 1, P());
    for (const q of VENTA) { const n = s.mostrador[q], a = ASPECTO[q]; for (let i = 0; i < n; i++) uno(q, mx - 9 + (i % 2) * 20, 31.5 + floor(i / 2) * a[2], mz + puestoEn(q), 0, 0.98); }
    de.mueble('basurero', 1).poner(T.basurero[0], 0, T.basurero[1], 0.6, 1, P());
    vender.en(T.mostrador.vende[0] - 4, 0); cobrar.en(...T.caja);
    const n = s.p.caja ? min(48, Math.ceil(2 + s.p.caja ** 0.62 / 2.2)) : 0; for (let i = 0; i < n; i++) { const c = i % 6; de.mueble('billetes', 64).poner(T.caja[0] + (c % 2 - 0.5) * 25, floor(i / 6) * 4.6 + 1, T.caja[1] + (floor(c / 2) - 1) * 16, (i * 1.7) % 0.24 - 0.12, 1, P()); }
    if (s.p.caja) numero(corto(s.p.caja).replace(/\D.*/, ''), T.caja[0], 30 + floor(n / 6) * 4.6, T.caja[1], 20, C.billete);
  }
  function obras(s, guia) {
    const d = s.disponibles(); letreros.forEach((l, i) => {
      const id = d[i]; if (!id) { l.malla.visible = false; l.clave = ''; return; }
      const o = s.plano.obras[id], c = s.costo(id), f = c - (s.p.pagado[id] || 0), parte = 1 - f / c, si = s.p.dinero >= f, clave = [id, Math.round(parte * 40), si, f < 100 ? f : 0].join(); if (l.clave !== clave) { l.clave = clave; l.dibujar((g, w, h) => marcoObra(g, w, h, o.nombre, '$ ' + corto(f), parte, si)); }
      const [x, z] = o.en; l.en(x, z, s.pagando === id ? 1.05 + sin(reloj * 22) * 0.02 : si ? 1 + sin(reloj * 4) * 0.025 : 1);
      if (!visible(x, z)) return;
      // maqueta flotante de lo que se va a construir
      const y = 60 + sin(reloj * 2.4 + i) * 3, g = reloj * 0.9 + i, b = si ? 0.12 : 0.02; if (o.final) de.autobus().poner(x, y, z, g, 0.36, P(0, 0, b)); else if (o.ayuda) de.amigo(s.ayudantes.length).poner(x, y - 4, z, g, 0.3, P(reloj * 8, 0.4, b)); else if (o.torre) { de.mueble('torreBase', 2).poner(x, y, z, g, 0.5, P(0, 0, b)); de.mueble('torreArma', 2).poner(x, y, z, g, 0.5, P(0, 0, b)); } else if (o.zona) de.mueble('flecha', 4).poner(x, y + 10, z, atan2(s.plano.zonas[o.zona][0] < -200 ? -1 : 0, s.plano.zonas[o.zona][2] < -200 ? -1 : s.plano.zonas[o.zona][0] < -200 ? 0 : 1), 1.2, P(0, 0, b, 0, 0)); else if (o.sube === 'corral') de.gallina().poner(x, y, z, g, 0.42, P(reloj * 9, 0.3, b)); else de.estacion(o.pone || o.sube).poner(x, y, z, g, 0.27, P(0, 0, b));
    });
    if (guia) { const [x, z] = guia.en, H0 = s.heroe, dx = x - H0.x, dz = z - H0.z, l = hypot(dx, dz), y = 70 + abs(sin(reloj * 4)) * 14;
      de.mueble('flecha', 4).poner(x, y + 14, z, PI / 4, 0.9, P(0, 0, 0.1, 0, 0, PI)); if (l > 95) { const a = atan2(dx, dz), k = 46 + sin(reloj * 6) * 5; suelta(H0.x + sin(a) * k, 6, H0.z + cos(a) * k, a); } }
  }
  // flecha acostada en el suelo que apunta hacia un ángulo
  function suelta(x, y, z, a) { const m = camaraFlecha(a); flechaSuelo.vaciar(); flechaSuelo.poner(x, y, z, m, 0.95, P()); flechaSuelo.listo(); }
  const camaraFlecha = (a) => a + PI, planaGeo = MUEBLE.flecha(); planaGeo.rotateX(-PI / 2); const flechaSuelo = crearCopias(planaGeo, material, null, 1).agregar(escena);

  const andar = new WeakMap(); const fase = (o, v, dt) => { const f = (andar.get(o) ?? random() * 6) + dt * v; andar.set(o, f); return f; };
  let giroHeroe = 0.8, ax = 0, az = 0, aGiro = 0;
  function carga(l, x, z, g, y0, e = 1) { let y = y0; l.forEach((q, i) => { const col = floor(i / 8); if (i % 8 === 0) y = y0; const d = 17 + col * 19, mueve = sin(reloj * 9) * (i % 8) * 0.18; uno(q, x + sin(g) * d + mueve * cos(g), y, z + cos(g) * d - mueve * sin(g), g, 0.86 * e); y += ASPECTO[q][2] * 0.86 * e; }); return y; }
  function todos(s, dt) {
    const h = s.heroe; giroHeroe = giro(giroHeroe, h.giro, min(1, dt * 14)); const pestanea = h.gracia > 0 && sin(reloj * 40) > 0 ? 0.35 : 0;
    const fe = feliz > 0 ? abs(sin(reloj * 9)) * 16 : 0; de.heroe().poner(h.x, fe, h.z, giroHeroe, PERSONA, P(fase(h, 11 * max(0.1, h.marcha), dt), h.marcha, pestanea, 0, h.aturdido > 0 ? sin(reloj * 30) * 0.1 : 0)); sombra(h.x, h.z, 56); estampas.suelo.poner(CELDA.aro, h.x, 1.8, h.z, 62, C.cian, 0.7);
    carga(h.carga, h.x, h.z, giroHeroe, 17 + fe); if (h.carga.length >= s.capacidad && dt) estampas.encima.poner(CELDA.estrella, h.x, 76 + sin(reloj * 6) * 3, h.z, 16, C.oro, 0.9);
    if (aspecto.mascota !== 'ninguna') { const mx = h.x - sin(h.giro) * 34, mz = h.z - cos(h.giro) * 34, d = hypot(mx - ax, mz - az); if (d > 300) { ax = mx; az = mz; } if (d > 6) aGiro = giro(aGiro, atan2(mx - ax, mz - az), min(1, dt * 9)); ax += (mx - ax) * min(1, dt * 4); az += (mz - az) * min(1, dt * 4); de.mascota().poner(ax, 0, az, aGiro, 0.44, P(reloj * 13, d > 10 ? 0.9 : 0.1)); }
    for (const a of s.ayudantes) { a.gv = giro(a.gv ?? a.giro, a.giro, min(1, dt * 9)); const k = nace(a.id); de.amigo(a.n).poner(a.x, fe, a.z, a.gv, PERSONA * 0.9 * k, P(fase(a, 9.5 * max(0.1, a.marcha), dt), a.marcha)); sombra(a.x, a.z, 48); carga(a.carga, a.x, a.z, a.gv, 15, 0.9); }
    for (const c of s.clientes) {
      c.gv = giro(c.gv ?? c.giro, c.giro, min(1, dt * 8)); de.cliente(c.n).poner(c.x, c.feliz && c.marcha ? abs(sin(reloj * 10 + c.n)) * 5 : 0, c.z, c.gv, PERSONA * 0.92, P(fase(c, 9 * max(0.1, c.marcha), dt), c.marcha)); sombra(c.x, c.z, 48);
      if (c.feliz) uno(c.q, c.x + sin(c.gv) * 16, 17, c.z + cos(c.gv) * 16, c.gv, 0.85);
      if (c.estado === 'espera') { const y = 78 + (c.puesto % 2) * 25, t = c.espera > 15 ? abs(sin(reloj * 7)) * 0.12 : 0, a = ASPECTO[c.q]; de.globo().poner(c.x, y, c.z, 0, 1 + t, P()); uno(c.q, c.x + 1, y - 4 - (c.q === 'huevo' ? 2 : 0), c.z + 7, PI / 4, a[2] > 12 ? 1 : 1.1); numero(c.falta, c.x + 14, y - 5, c.z - 2, 18); }
    }
  }
  /** Cliente de un pedido especial: qué pide, cuánto falta y el tiempo que queda. */
  function pedido(s, dt) {
    const o = s.pedido; if (o && o.estado !== 'va') pedir.en(...s.plano.pedidos, 1 + sin(reloj * 5) * 0.03); else pedir.malla.visible = false;
    if (!o) return; o.gv = giro(o.gv ?? o.giro, o.giro, min(1, dt * 8));
    de.especial().poner(o.x, o.feliz ? abs(sin(reloj * 10)) * 8 : 0, o.z, o.gv, PERSONA * 1.05, P(fase(o, 10 * max(0.1, o.marcha), dt), o.marcha)); sombra(o.x, o.z, 52); estampas.suelo.poner(CELDA.aro, o.x, 1.8, o.z, 66 + sin(reloj * 5) * 4, C.oro, 0.9);
    if (o.estado === 'va') return;
    const y = 92, apura = o.queda < 12 ? abs(sin(reloj * 8)) * 0.14 : 0, a = ASPECTO[o.q]; de.globo().poner(o.x, y, o.z, 0, 1.3 + apura, P()); uno(o.q, o.x + 1, y - 4 - (o.q === 'huevo' ? 2 : 0), o.z + 9, PI / 4, a[2] > 12 ? 1.25 : 1.4); numero(o.falta, o.x + 18, y - 6, o.z - 2, 23, C.oro);
    barra(o.x, y + 27, o.z, o.queda / PEDIDO.espera, 46, o.queda < 12 ? C.rojo : C.oro);
  }
  function horda(s, dt) {
    for (const e of s.zombis) {
      const jefe = e.tipo === 'jefe', k = jefe ? 1.05 : ESCALA[e.tipo], f = fase(e, e.tipo === 'corredor' ? 13 : 8, dt), b = e.golpe > 0 ? 0.6 : 0; de.zombi(e.tipo, e.n).poner(e.x, 0, e.z, e.giro, k, P(f, 0.3 + 0.65 * e.marcha, b)); sombra(e.x, e.z, jefe ? 150 : 48);
      if (jefe) { estampas.suelo.poner(CELDA.aro, e.x, 1.6, e.z, 150 + sin(reloj * 6) * 8, C.rojo, 0.7); barra(e.x, 132, e.z, e.vida / e.total, 84, C.rojo); } else { if (sombras) silueta.poner(e.x, 0, e.z, e.giro, k, P(f, 0.95)); if (e.vida < e.total) barra(e.x, 66 * k / 0.5, e.z, e.vida / e.total, 26, C.rojo); }
    }
    vivos(caidos, dt); for (const c of caidos) { const k = c.t / c.dura; de.zombi(c.o.tipo, c.o.n).poner(c.x - k * 40, sin(k * PI) * 34, c.z, c.o.giro, c.o.tipo === 'jefe' ? 1.05 : ESCALA[c.o.tipo], P(reloj * 14, 1, max(0, 0.7 - k * 3), k * k, 0, k * 1.4)); }
    for (const b of s.balas) { de.tuerca().poner(b.x, 28, b.z, reloj * 12, b.torre ? 0.8 : 0.66, P(0, 0, 0, 0, -0.6)); estampas.mundo.poner(CELDA.brillo, b.x, 28, b.z, 28, C.brasa, 0.5, 0, 1); }
  }
  function efectos(s, dt) {
    const M = estampas.mundo; vivos(bits, dt); vivos(ondas, dt); vivos(vuelos, dt);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= b.cae * dt; b.giro += b.gira * dt; if (b.y < 2) { b.y = 2; b.vx *= 0.8; b.vz *= 0.8; } const k = b.t / b.dura; M.poner(b.celda, b.x, b.y, b.z, b.tam * max(0.05, 1 + b.crece * k), b.color, b.alfa * min(1, (1 - k) * 2.4), b.gira || b.celda === CELDA.humo ? b.giro : 0, b.suma); }
    for (const o of ondas) { const k = o.t / o.dura; estampas.suelo.poner(CELDA.aro, o.x, 2, o.z, o.r * (1 + k * 1.8), o.color, 1 - k); }
    for (const v of vuelos) { const k = v.t / v.dura, a = v.quien ? [v.quien.x + sin(v.quien.giro) * 17, 30, v.quien.z + cos(v.quien.giro) * 17] : v.a; if (!a) continue; const x = v.de[0] + (a[0] - v.de[0]) * k, y = v.de[1] + (a[1] - v.de[1]) * k + sin(k * PI) * 30, z = v.de[2] + (a[2] - v.de[2]) * k; if (v.billete) de.mueble('billetes', 64).poner(x, y, z, k * 7, 0.8, P(0, 0, 0, 0, k * 4)); else uno(v.q, x, y, z, k * 3, 0.9); }
    let n = 0; for (const t of textos) { t.t0 += dt; if (t.t0 < t.dura) { textos[n++] = t; const k = t.t0 / t.dura; numero(t.t, t.x, t.y + k * 34, t.z, t.tam * (k < 0.15 ? 0.6 + k * 2.6 : 1), t.color, min(1, (1 - k) * 2.5)); } } textos.length = n;
    const [cuantas, celda, tam, c1, c2, vx, vz, alfa] = clima(), mod = (a, b) => ((a % b) + b) % b; for (let i = 0; i < cuantas * 0.7; i++) { const u = mod(i * 97.3 + reloj * vx * 1.2, 640) - 320, y = mod(i * 53.1 - reloj * vz * 1.1, 300) + 10, v = mod(i * 211.7, 1100) - 420, raro = i % 4 === 0; M.poner(celda, foco.x + (u - v) * SQRT1_2, y, foco.z + (-u - v) * SQRT1_2, tam * (raro ? 1.6 : 1), raro ? c2 : c1, alfa * 0.7, 0, raro && celda !== CELDA.humo ? 1 : 0); }
  }
  const climas = new Map(); function clima() { let c = climas.get(tema.id); if (!c) { const t = tema.clima; climas.set(tema.id, c = [t[0], CELDA[t[1]], t[2], rgb(t[3]), rgb(t[4]), ...t.slice(5)]); } return c; }

  let entra = 0; // 0 portada, 1 partida
  function encuadrar(s, dt, enPartida, mira) {
    entra = enPartida ? min(1, entra + dt * 1.1) : 0; const k = suave(entra), h = s.heroe; zoom = 0.56 + 0.44 * k;
    const meta = mira ? [mira[0], mira[1]] : [h.x + h.marcha * sin(h.giro) * 26, h.z + h.marcha * cos(h.giro) * 26], ab = (1 - k) * 42; // en la portada, el héroe queda arriba del panel
    if (!base) { base = { x: meta[0], z: meta[1] }; } const v = dt ? 1 - Math.exp(-dt * (mira ? 2.6 : 5)) : 1; base.x += (meta[0] - base.x) * v; base.z += (meta[1] - base.z) * v;
    const t = temblor * 16, alto = 24 + 10 * (1 - k); foco.set(base.x + ab, 0, base.z + ab); const d = LEJOS * zoom * ajuste, p = CABECEO - (1 - k) * 0.24;
    camara.position.set(foco.x + cos(p) * d * SQRT1_2 + (random() - 0.5) * t, alto + sin(p) * d + (random() - 0.5) * t, foco.z + cos(p) * d * SQRT1_2); camara.lookAt(foco.x, alto, foco.z); camara.updateMatrixWorld();
    luz.target.position.set(foco.x - 50, 0, foco.z - 50); luz.position.set(foco.x - 50 - 330, 900, foco.z - 50 + 190);
  }
  /** mira: [x, z] para que la cámara muestre ese lugar en vez del héroe. */
  function dibujar(s, dt, enPartida, mira) {
    usarMundo(s.p.mundo); reloj += dt; comunes.reloj.value = reloj; temblor = max(0, temblor - dt); feliz = max(0, feliz - dt); cuadro++;
    if (espera.length && cuadro % 6 === 0) { espera.shift()(); if (!espera.length) r.compile(escena, camara); }
    for (const g of grupos.values()) g.vaciar(); silueta.vaciar(); flechaSuelo.vaciar(); flechaSuelo.listo(); estampas.mundo.vaciar(); estampas.encima.vaciar(); estampas.suelo.vaciar();
    trazar(s); encuadrar(s, dt, enPartida, mira); const guia = enPartida && !mira ? s.guia() : null;
    terreno(s, dt); estaciones(s); tienda(s); obras(s, guia); todos(s, dt); pedido(s, dt); horda(s, dt); efectos(s, dt); if (s.ganada) { const o = s.plano.obras.autobus.en; de.autobus().poner(o[0], 0, o[1], 0, nace('autobus') * 0.98, P()); }
    if (!enPartida) for (const l of [...letreros, pedir]) l.malla.visible = false;
    for (const g of grupos.values()) g.listo(); silueta.listo(); estampas.mundo.listo(); estampas.encima.listo(); estampas.suelo.listo();
    r.setClearColor(niebla.color, 1); r.render(escena, camara);
  }
  let ajuste = 1;
  function medir() { W = pantalla.ancho; H = pantalla.alto; r.setPixelRatio(pantalla.densidad); r.setSize(W, H, false); camara.aspect = W / H; camara.fov = 2 * Math.atan(ANCHO / 2 / camara.aspect / LEJOS) * 180 / PI; ajuste = 1; if (camara.fov > 50) { ajuste = tan(camara.fov * PI / 360) / tan(25 * PI / 180); camara.fov = 50; } camara.updateProjectionMatrix(); }
  /** Todos los iconos en una sola imagen, igual que en «Zombis». */
  function iconos(nombres, columnas, n = 128) {
    const l = document.createElement('canvas'), c = l.getContext('2d'); l.width = columnas * n; l.height = Math.ceil(nombres.length / columnas) * n; const lado = min(n, floor(min(lienzo.width, lienzo.height))), d = r.getPixelRatio(), a = 55;
    camaraM.left = camaraM.bottom = -a; camaraM.right = camaraM.top = a; camaraM.position.set(0, 110, 500); camaraM.lookAt(0, 0, 0); camaraM.updateProjectionMatrix(); camaraM.updateMatrixWorld();
    nombres.forEach((id, i) => { const g = crearCopias(iconoGeometria(id), material, null, 1).agregar(mini); g.poner(0, 0, 0, id === 'gato' || id === 'zombi' ? 0.3 : -0.12, 1, P(0.4, 0.08)); g.listo(); r.setClearColor('#000000', 0); r.setViewport(0, 0, lado / d, lado / d); r.setScissor(0, 0, lado / d, lado / d); r.setScissorTest(true); r.render(mini, camaraM); c.drawImage(lienzo, 0, lienzo.height - lado, lado, lado, (i % columnas) * n, floor(i / columnas) * n, n, n); g.soltar(); });
    r.setScissorTest(false); r.setViewport(0, 0, W, H); return l;
  }
  function grupoSombras(si) { if (sombras === si) return; sombras = si; luz.castShadow = silueta.malla.castShadow = si; for (const g of grupos.values()) g.malla.castShadow = si && g.sombra; }
  medir();
  return {
    medir, dibujar, evento, limpiar, iconos, usarMundo, corto, sombras: grupoSombras,
    get info() { return { ...r.info.render, programas: r.info.programs.length, geometrias: r.info.memory.geometries, porModelar: espera.length }; },
    soltar() { for (const g of grupos.values()) g.soltar(); silueta.soltar(); flechaSuelo.soltar(); oculto.dispose(); estampas.soltar(); piso.soltar(); for (const l of [...letreros, vender, cobrar, pedir]) l.soltar(); material.dispose(); sombraMat.dispose(); r.dispose(); r.forceContextLoss(); }
  };
}
export { OBRAS, TOPE };
