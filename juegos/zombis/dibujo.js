// Dibuja el juego en 3D: la partida vista desde arriba, la portada con el personaje y las miniaturas del editor.
// En la simulación el suelo es (x, y); aquí es (x, z) y la altura es y.
import { WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, DirectionalLight, HemisphereLight, Vector3, NeutralToneMapping, PCFShadowMap } from '../../js/lib/three.min.js';
import { VISTA, ZOMBIS, NIVEL_ARMA, MUNDOS } from './balance.js';
import { VECINOS, TIPOS, COLORES } from '../../js/arte/personaje.js';
import { persona, siluetaPersona, gallina, basuron, gato, mascota } from '../../js/arte/figuras.js';
import { nevado, cactus, peluche, dragon } from '../../js/arte/jefes.js';
import { TEMAS, vestir as vestirHorda } from '../../js/arte/mundos.js';
import { BALAS, COSAS, ADORNOS, MENUDENCIAS, LUCES, iconoGeometria } from '../../js/arte/objetos.js';
import { comunes, materialFigura, materialSombra, crearCopias } from '../../js/arte/materiales.js';
import { crearEstampas, CELDA, rgb } from '../../js/arte/sprites.js';
import { CASILLA, CASILLITA, adornoEn, menudenciaEn, usarTema, crearSuelo, paisaje, crearCielo } from '../../js/arte/escenario.js';

const { sin, cos, abs, min, max, atan2, hypot, PI, random, floor } = Math, TAU = PI * 2;
const CONFETI = ['#e2473f', '#ffd23f', '#57b85a', '#3d7de0', '#ee6fb1', '#a9c878'].map(rgb);
const C = { blanco: [1, 1, 1], oro: rgb('#ffd23f'), fuego: rgb('#ff7a20'), brasa: rgb('#ffb347'), polvo: rgb('#d9bd9a'), negro: [0.06, 0.03, 0.07], rojo: rgb('#ff3b4e'), acido: rgb('#c6ff3d'), nube: rgb('#8fd03a'), nube2: rgb('#b45ae0'), cian: rgb('#7fe8ff') };
const EFECTOS = { chispas: CELDA.chispa, corazones: CELDA.corazon, estrellas: CELDA.estrella, fuego: CELDA.humo, burbujas: CELDA.burbuja, hojas: CELDA.hoja, notas: CELDA.nota, humo: CELDA.humo, 'arcoíris': CELDA.brillo };
/** Con qué dispara cada uno: [figura, color del brillo, escala]. */
const TIROS = { escupe: ['acido', C.acido, 1], cartero: ['carta', C.rojo, 1], basuron: ['basura', rgb('#ff7ad9'), 1], nevado: ['bola', C.cian, 1], sheriff: ['balin', C.oro, 0.9], cactus: ['espina', C.acido, 1], payaso: ['boton', rgb('#ff7ad9'), 1], peluche: ['boton', rgb('#ff7ad9'), 0.95], chef: ['llamita', C.fuego, 1], dragon: ['llamita', C.fuego, 1.15] };
const LUZ = Object.fromEntries(Object.entries(LUCES).map(([k, [y, c, t, f, q]]) => [k, { y, c: rgb(c), t, f, q }]));
const INCLINA = 66 * PI / 180, LEJOS = 1780, ANCHO = 352; // cámara de la partida
const TUMBO = -0.5, GRANDE = 1.14;                        // las figuras se echan atrás para que se les vea la cara
/** Qué mira la cámara del editor: centro y mitad de la altura, y hacia dónde gira el personaje. */
const ZONAS = { cuerpo: [57, 74, 0.35], cabeza: [82, 47, 0.3], torso: [34, 38, 0.3], pies: [18, 30, 0.45], espalda: [57, 74, PI - 0.55], mascota: [50, 70, 0.3] };
const X0 = 380, Z0 = 150; // lugar de la portada: sobre una calle

export function crearDibujo(lienzo, pantalla) {
  const r = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.autoClear = true; r.setClearColor('#2a1a2c', 1);
  let W = 1, H = 1, reloj = 0, temblor = 0, sombras = true, aspecto = null, listoSuelo = 0;
  const vista = { ancho: VISTA, alto: VISTA * 2 };
  const material = materialFigura(), sombraMat = materialSombra(), estampas = crearEstampas(), suelo = crearSuelo();

  /* ---------- Escenas y luces ---------- */
  const mundo = new Scene(), portada = new Scene(), mini = new Scene();
  const camara = new PerspectiveCamera(24, 1, 200, 3200), camaraP = new PerspectiveCamera(26, 1, 20, 4000), camaraM = new OrthographicCamera(-1, 1, 1, -1, 1, 1200);
  function sol(escena, color, fuerza, cielo, tierra, ambiente) {
    const d = new DirectionalLight(color, fuerza), a = new HemisphereLight(cielo, tierra, ambiente); escena.add(d, d.target, a); d.ambiente = a; return d;
  }
  const luz = sol(mundo, '#ffe0b8', 2.7, '#c9c4ff', '#8a5040', 1.55), luzP = sol(portada, '#ffe6cc', 2.5, '#d8b8ff', '#b0604a', 1.45), luzM = sol(mini, '#fff0dc', 2.6, '#dfe4ff', '#8a5a4a', 1.7);
  luzM.position.set(-1, 1.6, 1.8);
  function sombrear(d, lado, alto, mapa, sesgo) {
    d.castShadow = true; d.shadow.mapSize.set(mapa, mapa); d.shadow.bias = -0.0008; d.shadow.normalBias = sesgo; d.shadow.intensity = 0.78;
    const c = d.shadow.camera; c.left = -lado; c.right = lado; c.top = alto; c.bottom = -alto; c.near = 10; c.far = 1500; c.updateProjectionMatrix();
  }
  sombrear(luz, 330, 480, 1024, 1.1); sombrear(luzP, 130, 130, 1024, 0.5);
  mundo.add(suelo.malla, estampas.mundo.malla, estampas.encima.malla, estampas.suelo.malla);
  const sueloP = crearSuelo(); sueloP.malla.position.set(X0, 0, Z0 - 200); sueloP.medir(1400, 900);
  const cielo = crearCielo(); cielo.malla.position.x = X0;
  let tema = TEMAS[0], fondo = null;
  portada.add(cielo.malla, sueloP.malla);

  /* ---------- Figuras: cada una se modela la primera vez que hace falta ---------- */
  const grupos = new Map();
  function grupo(clave, crear, max = 24, sombra = true) {
    let g = grupos.get(clave);
    if (!g) { g = crearCopias(crear(), material, sombra ? sombraMat : null, max).agregar(mundo); g.sombra = sombra; g.malla.castShadow = sombra && sombras; g.malla.receiveShadow = false; grupos.set(clave, g); }
    return g;
  }
  const DET = 0.3;
  // La sombra de la horda sale de una silueta simple e invisible: la mitad de trabajo para el teléfono.
  const oculto = materialFigura({ borde: 0 }); oculto.colorWrite = oculto.depthWrite = false;
  const silueta = crearCopias(siluetaPersona(), oculto, sombraMat, 64).agregar(mundo);
  const HORDA3 = {
    nevado: () => grupo('nevado', nevado, 2), cactus: () => grupo('cactus', cactus, 2), peluche: () => grupo('peluche', peluche, 2), dragon: () => grupo('dragon', dragon, 2),
    gallina: () => grupo('gallina', gallina, 40), basuron: () => grupo('basuron', basuron, 2),
    ...Object.fromEntries(['director', 'cartero', 'sheriff', 'payaso', 'chef'].map((t) => [t, () => grupo(t, () => persona(TIPOS[t], { zombi: true, detalle: 0.85 }), 2)]))
  };
  // lo que depende del mundo lleva «@» en la clave y se descarta al cambiar de mundo
  const deZombi = (z) => { const f = HORDA3[z.tipo]; if (f) return f(); if (z.tipo === 'comun') { const i = z.n % VECINOS.length; return grupo('comun@' + i, () => persona(vestirHorda(VECINOS[i], i, tema), { zombi: true, detalle: DET }), 40, false); } return grupo('@' + z.tipo, () => persona(['blindado', 'bomba'].includes(z.tipo) ? { ...TIPOS[z.tipo], pielHex: tema.viste?.pieles[0] } : vestirHorda(TIPOS[z.tipo], 5, tema), { zombi: true, detalle: DET }), 40, false); };
  const de = { bala: (k) => grupo('b_' + k, BALAS[k], 40, false), cosa: (k) => grupo('c_' + k, COSAS[k], 60, false), adorno: (k) => grupo('a@' + k, ADORNOS[k], 10), chico: (k) => grupo('m@' + k, MENUDENCIAS[k], 60, false), gato: () => grupo('gato', gato, 1) };
  // Se adelanta el modelado de a uno: rápido en la portada y sin prisa durante la partida, para que no haya tirones.
  const espera = []; let prepara = 0;
  function modelar() { espera.shift()(); if (!espera.length) r.compile(mundo, camara); }
  function usarMundo(i) {
    const t = TEMAS[i] || TEMAS[0]; if (t === tema && fondo) return;
    tema = t; usarTema(t); suelo.pintar(t); sueloP.pintar(t); cielo.pintar(t); comunes.contra.value.set(t.contra);
    for (const d of [luz, luzP]) { const k = d === luz ? 1 : 0.95; d.color.set(t.luz[0]); d.intensity = t.luz[1] * k; d.ambiente.color.set(t.luz[2]); d.ambiente.groundColor.set(t.luz[3]); d.ambiente.intensity = t.luz[4] * k; }
    clima = [t.clima[0], CELDA[t.clima[1]], t.clima[2], rgb(t.clima[3]), rgb(t.clima[4]), ...t.clima.slice(5)];
    for (const [k, g] of grupos) if (k.includes('@')) { g.soltar(); grupos.delete(k); }
    fondo?.soltar(); fondo = crearCopias(paisaje(t.paisaje), material, null, 1).agregar(portada); fondo.poner(X0, 0, Z0 + 20); fondo.listo();
    const M = MUNDOS[TEMAS.indexOf(t)], unicos = (l) => [...new Set(l)];
    espera.length = 0; listoSuelo = 0;
    espera.push(...VECINOS.map((_, n) => () => deZombi({ tipo: 'comun', n })), ...unicos(['corredor', 'gordo', 'escupe', 'gallina', ...Object.keys(M.mas), ...M.jefes.map((j) => j.tipo)]).map((tipo) => () => deZombi({ tipo })),
      ...unicos([...t.pista, ...t.campo]).map((k) => () => de.adorno(k)), ...unicos([t.mata, ...t.chicos]).map((k) => () => de.chico(k)), ...Object.keys(BALAS).map((k) => () => de.bala(k)), ...Object.keys(COSAS).map((k) => () => de.cosa(k)), de.gato);
  }
  let clima = null;

  let heroe = null, heroeP = null, animal = null, animalP = null, giroHeroe = 0;
  function vestir(a) {
    aspecto = a;
    const geo = persona(a), otra = geo.clone();
    if (heroe) { heroe.cambiar(geo); heroeP.cambiar(otra); }
    else { heroe = crearCopias(geo, material, sombraMat, 1).agregar(mundo); heroeP = crearCopias(otra, material, sombraMat, 1).agregar(portada); }
    heroe.malla.castShadow = sombras; heroeP.malla.castShadow = true;
    if (animal) { animal.soltar(); animalP.soltar(); animal = animalP = null; }
    if (a.mascota !== 'ninguna') { const g = mascota(a.mascota, COLORES[a.colorMascota]); animal = crearCopias(g, material, sombraMat, 1).agregar(mundo); animalP = crearCopias(g.clone(), material, sombraMat, 1).agregar(portada); animal.malla.castShadow = sombras; }
  }

  /* ---------- Efectos ---------- */
  const bits = [], numeros = [], rayos = [], estallidos = [], caidos = []; // bits: partículas sueltas
  /** Partícula: celda, posición, velocidad, tamaño, color y duración. */
  function bit(celda, x, y, z, vx, vy, vz, tam, color, dura, { cae = 0, crece = 0, suma = 0, alfa = 1, gira = 0 } = {}) {
    if (bits.length < 420) bits.push({ celda, x, y, z, vx, vy, vz, tam, color, dura, t: 0, cae, crece, suma, alfa, giro: random() * 6, gira });
  }
  function confeti(x, y, z, n, v) { for (let i = 0; i < n; i++) { const a = random() * TAU, q = v * (0.3 + random() * 0.7); bit(CELDA.confeti, x, y, z, cos(a) * q, 60 + random() * v * 0.9, sin(a) * q, 5 + random() * 3, CONFETI[floor(random() * 6)], 0.5 + random() * 0.4, { cae: 420, gira: 14 }); } }
  function humo(x, y, z, n, v, color = C.polvo, tam = 13) { for (let i = 0; i < n; i++) { const a = random() * TAU; bit(CELDA.humo, x, y, z, cos(a) * v, 14 + random() * 20, sin(a) * v, tam * (0.7 + random() * 0.6), color, 0.35 + random() * 0.25, { crece: 1.1, alfa: 0.6 }); } }
  function evento(e) {
    if (e.t === 'dano') { if (numeros.length < 34) numeros.push({ x: e.x + random() * 12 - 6, z: e.y + 24, n: String(max(1, Math.round(e.n))), t: 0, c: e.critico }); if (e.critico) bit(CELDA.chispa, e.x, 24, e.y + 24, 0, 0, 0, 26, C.oro, 0.14, { crece: 1, suma: 1 }); }
    else if (e.t === 'muere') {
      const z = e.z, j = ZOMBIS[e.tipo].jefe;
      if (z && caidos.length < 46) { const a = atan2(z.x - ult.x, z.y - ult.y), v = j ? 40 : 70 + random() * 70; caidos.push({ z, x: z.x, y: z.y, vx: sin(a) * v, vz: cos(a) * v, t: 0, dura: j ? 1.1 : 0.42, lado: random() < 0.5 ? -1 : 1 }); }
      confeti(e.x, j ? 40 : 18, e.y, j ? 80 : 4, j ? 230 : 95); humo(e.x, 10, e.y, j ? 16 : 1, j ? 80 : 20, undefined, j ? 34 : 15); if (j) { temblor = 0.6; estallidos.push({ x: e.x, y: e.y, r: 90, t: 0 }); }
    } else if (e.t === 'explosion') { estallidos.push({ x: e.x, y: e.y + 10, r: e.r, t: 0 }); for (let i = 0; i < 9; i++) { const a = random() * TAU, q = e.r * (0.7 + random()); bit(CELDA.humo, e.x, 12, e.y + 10, cos(a) * q, 20 + random() * 60, sin(a) * q, e.r * 0.42, i % 3 ? C.brasa : C.fuego, 0.32 + random() * 0.2, { crece: 0.8, alfa: 0.9 }); } humo(e.x, 16, e.y + 10, 5, e.r * 0.8, rgb('#5a4650'), e.r * 0.4); temblor = max(temblor, 0.14); }
    else if (e.t === 'estallido') {
      const col = e.tipo === 'bomba' ? C.brasa : clima[3]; estallidos.push({ x: e.x, y: e.y, r: e.r, t: 0 }); temblor = max(temblor, 0.1);
      for (let i = 0; i < 8; i++) { const a = random() * TAU, q = e.r * (0.6 + random() * 0.8); bit(CELDA.humo, e.x, 8, e.y, cos(a) * q, 30 + random() * 70, sin(a) * q, e.r * 0.4, i % 3 ? col : e.tipo === 'bomba' ? C.fuego : clima[4], 0.35 + random() * 0.2, { crece: 0.7, alfa: 0.85 }); }
    } else if (e.t === 'reventon') { estallidos.push({ x: e.x, y: e.y, r: e.r, t: 0 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + random(); bit(CELDA.humo, e.x, 12, e.y, cos(a) * e.r * 1.4, 30, sin(a) * e.r * 1.4, e.r * 0.45, i % 2 ? C.acido : C.brasa, 0.32, { crece: 0.7, alfa: 0.85 }); } }
    else if (e.t === 'grito') { for (let i = 0; i < 3; i++) estallidos.push({ x: ult.x, y: ult.y, r: e.r * (1 - i * 0.27), t: 0, c: C.oro }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; bit(CELDA.nota, ult.x, 24, ult.y, cos(a) * e.r * 2, 20, sin(a) * e.r * 2, 15, C.oro, 0.45, { suma: 0.5 }); } }
    else if (e.t === 'escudo') { temblor = max(temblor, 0.12); estallidos.push({ x: ult.x, y: ult.y, r: 46, t: 0, c: C.cian }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; bit(CELDA.burbuja, ult.x, 22, ult.y, cos(a) * 120, 50, sin(a) * 120, 12, C.cian, 0.45, { cae: 160 }); } }
    else if (e.t === 'tiron') for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; bit(CELDA.estrella, ult.x + cos(a) * 120, 16, ult.y + sin(a) * 120, -cos(a) * 250, 10, -sin(a) * 250, 11, C.cian, 0.45, { suma: 0.6, gira: 6 }); }
    else if (e.t === 'pareja' || e.t === 'maximo' || e.t === 'lista') for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; bit(e.t === 'pareja' ? CELDA.corazon : CELDA.estrella, ult.x, 20, ult.y, cos(a) * 110, 70, sin(a) * 110, 12, e.t === 'pareja' ? rgb('#ff7a90') : C.oro, 0.7, { cae: 120, suma: 0.4 }); }
    else if (e.t === 'invoca') humo(e.x, 8, e.y, 12, 90, undefined, 22);
    else if (e.t === 'rayo') rayos.push({ p: e.puntos, t: 0 });
    else if (e.t === 'golpe') temblor = max(temblor, 0.22);
    else if (e.t === 'nivel' || e.t === 'evo' || e.t === 'cofre') { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; bit(CELDA.estrella, ult.x, 20, ult.y, cos(a) * 90, 60, sin(a) * 90, 11, C.oro, 0.6, { cae: 120, suma: 0.6, gira: 5 }); } }
    else if (e.t === 'cura' || e.t === 'vendaje') for (let i = 0; i < (e.t === 'vendaje' ? 18 : 6); i++) bit(CELDA.corazon, ult.x + random() * 26 - 13, 20 + random() * 20, ult.y, 0, 46, 0, 10, rgb('#ff7a90'), 0.6);
    else if (e.t === 'revive' || e.t === 'victoria') { temblor = 0.4; confeti(ult.x, 40, ult.y, 70, 260); estallidos.push({ x: ult.x, y: ult.y, r: 130, t: 0 }); }
  }
  const ult = { x: 0, y: 0 };
  function limpiar() { bits.length = numeros.length = rayos.length = estallidos.length = caidos.length = 0; temblor = 0; giroHeroe = 0; camaraX = camaraY = null; }
  function vivos(l, dt, dura) { let n = 0; for (const o of l) { o.t += dt; if (o.t < (o.dura || dura)) l[n++] = o; } l.length = n; }

  /** Estela o adorno del personaje; sirve en la partida y en la portada. */
  let relojEfecto = 0;
  function estela(x, y, z, dt, k) {
    if (!aspecto || aspecto.efecto === 'ninguno') return;
    relojEfecto -= dt; if (relojEfecto > 0) return; relojEfecto = 0.07;
    const t = aspecto.efecto, col = t === 'arcoíris' ? rgb(`#${['ff4b4b', 'ff9a2b', 'ffe03f', '57d85a', '3d9de0', '9b4fe0'][floor(reloj * 9) % 6]}`) : t === 'fuego' ? (random() < 0.5 ? C.fuego : C.brasa) : rgb(COLORES[aspecto.colorEfecto]), a = random() * TAU, d = 15 * k;
    bit(EFECTOS[t], x + cos(a) * d, y + (t === 'arcoíris' ? 16 * k : random() * 34 * k + 3), z + sin(a) * d, 0, (t === 'hojas' ? -8 : 22) * k, 0, (t === 'humo' || t === 'fuego' || t === 'arcoíris' ? 17 : 11) * k, col, 0.75, { suma: ['chispas', 'fuego', 'arcoíris'].includes(t) ? 0.75 : 0, gira: t === 'hojas' ? 3 : 0, crece: t === 'fuego' ? -0.6 : t === 'humo' ? 0.8 : 0, alfa: t === 'humo' ? 0.5 : 0.95 });
  }

  /* ---------- Partida ---------- */
  let camaraX = null, camaraY = null;
  const pose = {};
  /** Llena el objeto de pose sin crear basura en cada cuadro. */
  function P(fase, marcha, blanco = 0, deshace = 0, cabeceo = TUMBO, rolido = 0) { pose.fase = fase; pose.marcha = marcha; pose.blanco = blanco; pose.deshace = deshace; pose.cabeceo = cabeceo; pose.rolido = rolido; return pose; }

  function escenario(s) {
    const x0 = s.x - vista.ancho * 0.72, x1 = s.x + vista.ancho * 0.72, y0 = s.y - vista.alto * 0.62, y1 = s.y + vista.alto * 0.6;
    for (let i = floor(x0 / CASILLA); i * CASILLA < x1; i++) for (let j = floor(y0 / CASILLA); j * CASILLA < y1 + 30; j++) {
      const a = adornoEn(i, j); if (!a) continue;
      const tapa = a.y > s.y + 4 && a.y - s.y < 74 && abs(a.x - s.x) < 44;
      de.adorno(a.o).poner(a.x, 0, a.y, a.giro, a.e, P(a.x, 0, 0, tapa ? 0.62 : 0, 0));
      if (!sombras) estampas.suelo.poner(CELDA.humo, a.x + 6, 0.5, a.y, 70, C.negro, 0.4);
      const u = LUZ[a.o];
      if (u) { const q = 0.8 + sin(reloj * 11 + a.x) * 0.1 + sin(reloj * 17 + a.y) * 0.08, k = u.q ? q : 1; estampas.suelo.poner(CELDA.brillo, a.x, 0.7, a.y + 4, u.t, u.c, u.f * k, 0, 1); if (u.y) estampas.mundo.poner(CELDA.brillo, a.x, u.y * a.e, a.y, u.t * 0.45, u.c, u.f * 0.8 * k, 0, 1); }
    }
    for (let i = floor(x0 / CASILLITA); i * CASILLITA < x1; i++) for (let j = floor(y0 / CASILLITA); j * CASILLITA < y1; j++) { const a = menudenciaEn(i, j); if (a) de.chico(a.o).poner(a.x, 0, a.y, a.giro, a.e, P(0, 0, 0, 0, 0)); }
  }
  function figuraZombi(z, s, x, y, yaw, p) {
    const jefe = z.d.jefe, e = z.radio / (z.tipo === 'gallina' ? 18 : 22) * (jefe ? 1.05 : GRANDE);
    deZombi(z).poner(x, 0, y, yaw, e, p);
    if (sombras && !jefe && z.tipo !== 'gallina') silueta.poner(x, 0, y, yaw, z.tipo === 'gordo' ? [e * 1.4, e, e * 1.2] : e, p);
  }
  function horda(s, dt) {
    const mx = vista.ancho * 0.75, my0 = vista.alto * 0.66, my1 = vista.alto * 0.62;
    for (const z of s.zombis) {
      const a = z.x - s.x, b = z.y - s.y;
      z.edad = (z.edad || 0) + dt;
      if (abs(a) > mx || b < -my0 || b > my1) continue;
      const meta = z.d.recta ? atan2(z.vx, z.vy) : atan2(-a, -b), avisa = z.aviso > 0;
      z.giro = z.giro === undefined ? meta : z.giro + atan2(sin(meta - z.giro), cos(meta - z.giro)) * min(1, dt * 8);
      const ritmo = z.tipo === 'gallina' ? 20 : z.tipo === 'corredor' ? 13 : z.d.jefe ? 6 : 8, k = z.lento > 0 ? 0.6 : 1;
      z.andar = (z.andar ?? z.fase) + ritmo * k * (z.carga > 0 ? 2.4 : 1) * dt;
      // lo muy grande se vuelve traslúcido cuando queda delante del personaje
      const cubre = z.radio > 24 && b > 4 && b < z.radio * 4.2 && abs(a) < z.radio * 1.5 ? 0.5 : 0;
      figuraZombi(z, s, z.x + (avisa ? sin(reloj * 60) * 3 : 0), z.y, z.giro, P(z.andar, avisa ? 0.2 : 0.9, z.blanco > 0 ? (z.d.jefe ? 0.22 : 0.6) : 0, max(cubre, 1 - z.edad * 3), TUMBO + (z.carga > 0 ? 0.5 * cos(z.giro) : 0)));
      if (!sombras) estampas.suelo.poner(CELDA.humo, z.x + 3, 0.5, z.y, z.radio * 3.4, C.negro, 0.5);
      if (z.lento > 0) estampas.suelo.poner(CELDA.humo, z.x, 0.8, z.y, z.radio * 3.2, z.lento > 0.6 ? C.cian : C.acido, 0.45);
      if (z.d.estalla) { const q = 0.55 + 0.45 * sin(reloj * 9 + z.fase); estampas.suelo.poner(CELDA.brillo, z.x, 0.9, z.y, 74, C.fuego, 0.75 * q, 0, 1); }
      if (z.d.jefe) estampas.suelo.poner(CELDA.aro, z.x, 0.9, z.y, z.radio * (3.6 + (avisa ? sin(reloj * 30) * 0.5 : 0)), C.rojo, avisa ? 1 : 0.55);
      if (avisa) for (let i = 1; i < 7; i++) estampas.suelo.poner(CELDA.brillo, z.x + sin(z.giro) * i * 26, 0.9, z.y + cos(z.giro) * i * 26, z.radio * 2.4, C.rojo, 0.75 * (1 - i / 9), 0, 1);
    }
    vivos(caidos, dt);
    for (const c of caidos) { const k = c.t / c.dura; c.x += c.vx * dt; c.y += c.vz * dt; const z = c.z, e = z.radio / (z.tipo === 'gallina' ? 18 : 22) * (z.d.jefe ? 1.05 : GRANDE); deZombi(z).poner(c.x, sin(k * PI) * (z.d.jefe ? 18 : 16), c.y, z.giro || 0, [e * (1 + k * 0.1), e * (1 - k * 0.25), e * (1 + k * 0.1)], P(z.andar || 0, 0.4, max(0, 0.8 - k * 3), k * k, TUMBO - k * 1.1 * cos(z.giro || 0), c.lado * k * 0.8)); }
  }
  function jugador(s, dt) {
    const v = hypot(s.dx, s.dy), anda = v > 0.08 && !s.fin, meta = anda ? atan2(s.dx, s.dy) : giroHeroe;
    giroHeroe += atan2(sin(meta - giroHeroe), cos(meta - giroHeroe)) * min(1, dt * 12);
    s.andar = (s.andar || 0) + dt * (anda ? 9 + 4 * v : 0); s.marcha = (s.marcha || 0) + ((anda ? 1 : 0) - (s.marcha || 0)) * min(1, dt * 12);
    s.caida = s.fin ? min(1, (s.caida || 0) + dt * 3) : 0;
    const parpadea = s.gracia > 0 && !s.fin && sin(reloj * 40) > 0 ? 0.3 : 0, e = 0.5 * GRANDE * 1.08;
    heroe.poner(s.x, s.caida * 4, s.y, s.fin ? giroHeroe * (1 - s.caida) : giroHeroe, e, P(s.andar, s.marcha, parpadea, 0, TUMBO - s.caida * 1.15, 0));
    if (!sombras) estampas.suelo.poner(CELDA.humo, s.x + 3, 0.6, s.y, 44, C.negro, 0.55);
    // aro de vida: que no se pierda entre la horda y se vea cuánto queda
    const vida = max(0, s.vida / s.v.vida), col = vida > 0.5 ? rgb('#6dff7a') : vida > 0.25 ? C.oro : C.rojo, n = 30;
    if (!s.fin) for (let i = 0; i < n; i++) { const a = -PI / 2 + i / n * TAU, on = i / n < vida; estampas.suelo.poner(CELDA.humo, s.x + cos(a) * 21, 1, s.y + sin(a) * 21, on ? 6.5 : 4.5, on ? col : C.negro, on ? 0.95 : 0.5); if (on && i % 2) estampas.encima.poner(CELDA.humo, s.x + cos(a) * 21, 1, s.y + sin(a) * 21, 5.5, col, 0.7); } // los puntos tenues se ven aunque la horda lo tape
    if (anda && random() < dt * 9) humo(s.x, 3, s.y + 2, 1, 8, undefined, 9);
    if (!s.fin) estela(s.x, 0, s.y, dt, 1);
    if (animal) {
      const ax = s.x + s.mira * 25, ay = s.y + 9; s.ax = s.ax === undefined ? ax : s.ax + (ax - s.ax) * min(1, dt * 4.5); s.ay = s.ay === undefined ? ay : s.ay + (ay - s.ay) * min(1, dt * 4.5);
      const q = hypot(ax - s.ax, ay - s.ay), g = q > 3 ? atan2(ax - s.ax, ay - s.ay) : 0; s.ag = (s.ag || 0) + atan2(sin(g - (s.ag || 0)), cos(g - (s.ag || 0))) * min(1, dt * 8);
      animal.poner(s.ax, 0, s.ay, s.ag, 0.55, P(reloj * 13, min(1, q / 6), 0, 0, TUMBO));
    }
    const g = s.armas.find((a) => a.id === 'gato');
    if (g && s.gx !== undefined) { const q = hypot(s.dx, s.dy); de.gato().poner(s.gx, 0, s.gy, q > 0.08 ? giroHeroe : 0.2, 0.6, P(reloj * 14, q > 0.08 ? 1 : 0, 0, 0, TUMBO)); }
    if (s.escudo && !s.fin) estampas.encima.poner(CELDA.burbuja, s.x, 24, s.y, 74 + sin(reloj * 4) * 3, C.cian, 0.6, 0, 0.3); // coraza lista
    // nube de calcetines
    const c = s.armas.find((a) => a.id === 'calcetines');
    if (c) {
      const R = c.v.area * s.v.area, col2 = c.nivel > NIVEL_ARMA ? C.nube2 : C.nube;
      estampas.suelo.poner(CELDA.humo, s.x, 0.8, s.y, R * 2.3, col2, 0.3); estampas.suelo.poner(CELDA.aro, s.x, 0.9, s.y, R * 2.66, col2, 0.45);
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + reloj * 0.7, q = R * (0.72 + sin(reloj * 1.7 + i * 2) * 0.12); estampas.mundo.poner(CELDA.humo, s.x + cos(a) * q, 7 + sin(reloj * 2 + i) * 3, s.y + sin(a) * q, R * 0.62, col2, 0.26); }
    }
    const f = s.armas.find((a) => a.id === 'sarten');
    const par = s.stats.velocidad || 0; // con Zapatillas deja estela, más larga en cada nivel
    if (f) for (let i = 0; i < f.v.tiros; i++) { const a = s.angulo + i / f.v.tiros * TAU, R = f.v.distancia * s.v.area, evo = f.nivel > NIVEL_ARMA, x = s.x + cos(a) * R, z = s.y + sin(a) * R; de.bala(evo ? 'sarten2' : 'sarten').poner(x, 17, z, -a - PI / 2, f.v.radio * s.v.area / 9, P(0, 0, 0, 0, 0.35, 0)); if (evo) estampas.mundo.poner(CELDA.brillo, x, 17, z, 60, C.fuego, 0.6, 0, 1); for (let k = 1; k <= par; k++) estampas.mundo.poner(CELDA.brillo, s.x + cos(a - k * 0.13) * R, 17, s.y + sin(a - k * 0.13) * R, 34 - k * 3, evo ? C.brasa : C.cian, 0.55 - k * 0.07, 0, 1); }
  }
  function objetos(s) {
    const mx = vista.ancho * 0.7, my = vista.alto * 0.62;
    for (const c of s.cosas) {
      if (abs(c.x - s.x) > mx || abs(c.y - s.y) > my) continue;
      const k = c.tipo === 'xp' ? 'xp' + (c.n >= 5 ? 2 : c.n > 1 ? 1 : 0) : c.tipo, xp = c.tipo === 'xp', q = c.tipo === 'cofre';
      de.cosa(k).poner(c.x, q ? 0 : (xp ? 9 : 13) + sin(reloj * 4 + c.x) * 2, c.y, q ? 0.25 : reloj * 2.4 + c.x, xp || q ? 1 : c.tipo === 'moneda' ? 0.8 : 1.05, P(0, 0, 0, 0, q ? TUMBO : -0.5));
      if (!xp) estampas.suelo.poner(CELDA.brillo, c.x, 0.7, c.y, q ? 130 : c.tipo === 'moneda' ? 34 : 64, C.oro, 0.7, 0, 1);
      else estampas.suelo.poner(CELDA.brillo, c.x, 0.7, c.y, 26, k === 'xp0' ? C.cian : k === 'xp1' ? C.acido : rgb('#ff5fbd'), 0.26, 0, 1);
    }
    for (const b of s.balas) {
      const e = b.radio / 10, k = b.tipo === 'nieve' && b.frio ? 'nieve2' : b.tipo, z = b.y + 13;
      if (b.tipo === 'refresco') { de.bala(k).poner(b.x, 18, z, atan2(b.vx, b.vy), e * 1.15, P(0, 0, 0, 0, 0)); if (random() < 0.7) bit(CELDA.humo, b.x - b.vx * 0.05, 18, z - b.vy * 0.05, 0, 8, 0, 9, random() < 0.5 ? C.brasa : C.polvo, 0.3, { crece: 0.8, alfa: 0.7 }); }
      else de.bala(k).poner(b.x, 17, z, b.tipo === 'pizza' ? -b.ang : reloj * 9 + b.x * 0.1, e * (b.tipo === 'pizza' ? 1.05 : 1.2), P(0, 0, 0, 0, b.tipo === 'pizza' ? 0.3 : -0.9));
      if (b.tipo === 'nieve') { const l = hypot(b.vx, b.vy) || 1; for (let i = 1; i < 4; i++) estampas.mundo.poner(CELDA.brillo, b.x - b.vx / l * i * 6, 17, z - b.vy / l * i * 6, b.radio * (3.4 - i * 0.7), b.frio ? C.oro : C.cian, 0.5 - i * 0.12, 0, 1); }
    }
    for (const e of s.escupitajos) {
      const carta = e.tipo === 'cartero', z = e.y + 12, [figura, col, k] = TIROS[e.tipo] || TIROS.escupe;
      de.bala(figura).poner(e.x, 17, z, carta ? reloj * 8 : reloj * 3, e.radio / 10 * 1.35 * k, P(0, 0, 0, 0, -0.5));
      estampas.mundo.poner(CELDA.brillo, e.x, 17, z, e.radio * 7, col, 0.6, 0, 1); estampas.suelo.poner(CELDA.humo, e.x, 0.8, z, e.radio * 2.6, C.negro, 0.45);
    }
  }
  /** Círculos de peligro en el suelo y lo que cae sobre ellos. */
  function zonas(s) {
    for (const h of s.huellas) { // rastro de las Zapatillas al máximo
      const k = h.t / h.dura, a = min(1, (1 - k) * 2.5), f = 0.85 + 0.15 * sin(reloj * 22 + h.x);
      estampas.suelo.poner(CELDA.brillo, h.x, 0.9, h.y, 78, C.fuego, 0.95 * a, 0, 1); estampas.mundo.poner(CELDA.humo, h.x, 9 * f, h.y, 30 * f * (1 - k * 0.4), C.fuego, 0.9 * a, h.x); estampas.mundo.poner(CELDA.humo, h.x, 15 * f, h.y, 17 * f * (1 - k * 0.4), C.oro, 0.95 * a, h.y, 0.5);
    }
    for (const o of s.zonas) {
      const k = min(1, o.t / o.espera), bomba = o.tipo === 'bomba', late = 0.65 + 0.35 * sin(o.t * (10 + k * 22));
      estampas.suelo.poner(CELDA.aro, o.x, 1.1, o.y, o.r * 2.7, C.rojo, 0.95); estampas.suelo.poner(CELDA.humo, o.x, 1, o.y, o.r * 2.3, C.negro, 0.35); estampas.suelo.poner(CELDA.humo, o.x, 1.05, o.y, o.r * 2.25 * k, C.rojo, 0.3 + 0.25 * late);
      if (bomba) estampas.mundo.poner(CELDA.brillo, o.x, 12, o.y, 60 * late + 20, C.fuego, 0.9, 0, 1);
      else de.bala(tema.caida).poner(o.x, 8 + (1 - k) ** 1.3 * 420, o.y, reloj * 3 + o.x, o.r / 20, P(0, 0, 0, 0, 0));
    }
  }
  function efectos(s, dt) {
    const M = estampas.mundo;
    vivos(bits, dt); vivos(numeros, dt, 0.55); vivos(rayos, dt, 0.2); vivos(estallidos, dt, 0.36);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= b.cae * dt; b.giro += b.gira * dt; if (b.y < 1.5) { b.y = 1.5; b.vx *= 0.8; b.vz *= 0.8; } const k = b.t / b.dura; M.poner(b.celda, b.x, b.y, b.z, b.tam * max(0.05, 1 + b.crece * k), b.color, b.alfa * min(1, (1 - k) * 2.4), b.giro * (b.gira ? 1 : b.celda === CELDA.humo ? 1 : 0), b.suma); }
    for (const o of estallidos) { const k = o.t / 0.36, R = o.r * (0.5 + k * 0.62); estampas.suelo.poner(CELDA.aro, o.x, 1.2, o.y, R * 2.7, o.c || C.brasa, (1 - k) * 0.95); estampas.suelo.poner(CELDA.humo, o.x, 1, o.y, o.r * 2.2, C.negro, 0.4 * (1 - k)); M.poner(CELDA.brillo, o.x, 22, o.y, o.r * 3.6 * (0.7 + k * 0.4), o.c || C.brasa, (1 - k) * (o.c ? 0.45 : 1), 0, 1); if (k < 0.4) M.poner(CELDA.brillo, o.x, 24, o.y, o.r * 2, C.blanco, 1 - k * 2.5, 0, 1); }
    for (const l of rayos) {
      const al = 1 - l.t / 0.2;
      for (let i = 2; i < l.p.length; i += 2) {
        const ax = l.p[i - 2], ay = l.p[i - 1], bx = l.p[i], by = l.p[i + 1], n = max(2, min(24, floor(hypot(bx - ax, by - ay) / 6)));
        for (let q = 0; q <= n; q++) { const k = q / n, w = sin(k * PI) * 5; const x = ax + (bx - ax) * k + (random() - 0.5) * w, z = ay + (by - ay) * k + 13 + (random() - 0.5) * w; M.poner(CELDA.brillo, x, 18, z, 21, C.rojo, al, 0, 1); M.poner(CELDA.humo, x, 18.5, z, 3.6, C.blanco, al); }
        M.poner(CELDA.chispa, bx, 20, by + 13, 34 * al, C.blanco, al, reloj * 9, 0.6);
      }
    }
    // clima del mundo: ceniza, nieve, arena, luces o brasas
    const [cuantas, celda, tam, c1, c2, vx, vz, alfa] = clima, suave = celda === CELDA.humo;
    for (let i = 0; i < cuantas; i++) { const v = 0.6 + (i * 0.37 % 1), A = 420, B = vista.alto * 1.2, raro = i % 4 === 0, x = (((i * 97.3 + reloj * vx * v + sin(reloj + i) * 6 - s.x) % A) + A) % A - A / 2, z = (((i * 211.7 + reloj * vz * v - s.y) % B) + B) % B - B / 2; M.poner(celda, s.x + x, 60 + (i % 5) * 16, s.y + z, raro ? tam * 1.7 : tam * (0.8 + (i % 3) * 0.2), raro ? c2 : c1, raro ? min(1, alfa * 1.6) : alfa, 0, raro && !suave ? 1 : 0); }
    for (const n of numeros) { const t = n.t / 0.55, tam = (n.c ? 25 : 16) * (t < 0.15 ? 0.6 + t * 4 : 1.2 - t * 0.2), l = n.n.length, paso = tam * 0.46; for (let i = 0; i < l; i++) estampas.encima.poner(n.n.charCodeAt(i) - 48, n.x, 40 + t * 26, n.z, tam, n.c ? C.oro : C.blanco, min(1, (1 - t) * 3), 0, 0, (i - (l - 1) / 2) * paso); }
  }
  /** Coloca la luz por pasos de un punto del mapa de sombras, para que los bordes no tiemblen al caminar. */
  function iluminar(d, x, z, lado, mapa, dx, dy, dz) { const q = lado * 2 / mapa * 4; x = Math.round(x / q) * q; z = Math.round(z / q) * q; d.position.set(x + dx, dy, z + dz); d.target.position.set(x, 0, z); d.target.updateMatrixWorld(); }
  function partida(s, dt) {
    ult.x = s.x; ult.y = s.y;
    if (espera.length && (prepara += dt) >= 0.13) { prepara = 0; modelar(); }
    for (const g of grupos.values()) g.vaciar();
    silueta.vaciar(); heroe.vaciar(); if (animal) animal.vaciar();
    estampas.mundo.vaciar(); estampas.encima.vaciar(); estampas.suelo.vaciar();
    escenario(s); horda(s, dt); objetos(s); zonas(s); jugador(s, dt); efectos(s, dt);
    for (const g of grupos.values()) g.listo();
    silueta.listo(); heroe.listo(); if (animal) animal.listo();
    estampas.mundo.listo(); estampas.encima.listo(); estampas.suelo.listo();
    // la cámara se adelanta un poco hacia donde se camina
    const mx = s.x + s.dx * 10, my = s.y + s.dy * 14;
    if (camaraX === null) { camaraX = s.x; camaraY = s.y; }
    camaraX += (mx - camaraX) * min(1, dt * 6); camaraY += (my - camaraY) * min(1, dt * 6);
    if (abs(camaraX - s.x) > 80 || abs(camaraY - s.y) > 80) { camaraX = s.x; camaraY = s.y; }
    const t = temblor * 16, cx = camaraX + (random() - 0.5) * t, cy = camaraY + CORRE + (random() - 0.5) * t;
    camara.position.set(cx, LEJOS * sin(INCLINA), cy + LEJOS * cos(INCLINA)); camara.lookAt(cx, 0, cy); camara.updateMatrixWorld();
    suelo.malla.position.set(s.x, 0, s.y);
    iluminar(luz, camaraX, camaraY, 330, 1024, -300, 520, 210);
    r.setClearColor('#2a1a2c', 1); r.render(mundo, camara);
  }
  const CORRE = 20;

  /* ---------- Portada y editor ---------- */
  const foco = { y: 57, a: 74, giro: 0.35, cx: 0, cy: 0, alto: 1, listo: false }, meta = { ...foco };
  let mano = 0, manoV = 0, saludo = 0;
  /** El personaje se acomoda dentro de esa caja de la pantalla, mirando la zona pedida. */
  function enfocar(caja, zona = 'cuerpo', deUna = false) {
    const z = ZONAS[zona] || ZONAS.cuerpo, alto = { baja: -5, alta: 7, gigante: 14 }[aspecto.altura] || 0;
    meta.y = z[0] + (zona === 'pies' ? 0 : alto); meta.a = z[1] + (zona === 'cuerpo' || zona === 'espalda' || zona === 'mascota' ? alto * 0.7 : 0);
    if (meta.zona !== zona) { mano = 0; manoV = 0; } meta.zona = zona; meta.giro = z[2];
    meta.cx = caja.x + caja.w / 2; meta.cy = caja.y + caja.h / 2; meta.alto = max(40, caja.h);
    if (deUna || !foco.listo) { Object.assign(foco, meta); foco.listo = true; }
  }
  const girar = (px) => { mano += px * 0.012; manoV = px * 0.012 * 60; };
  const saltar = () => { saludo = 1; };
  function vitrina(dt) {
    if (listoSuelo++ > 6 && espera.length) modelar();
    const k = min(1, dt * 9);
    for (const q of ['y', 'a', 'cx', 'cy', 'alto']) foco[q] += (meta[q] - foco[q]) * k;
    foco.giro += atan2(sin(meta.giro - foco.giro), cos(meta.giro - foco.giro)) * k;
    manoV *= max(0, 1 - dt * 4); if (abs(manoV) > 0.02) mano += manoV * dt * 0.5;
    saludo = max(0, saludo - dt * 2.4);
    const balanceo = sin(reloj * 0.9) * 0.16, salto = sin(saludo * PI) * 12;
    heroeP.vaciar(); heroeP.poner(X0, salto, Z0, foco.giro + mano + balanceo, [1 - salto * 0.006, 1 + salto * 0.012, 1 - salto * 0.006], P(reloj * 3.4, 0.1 + saludo * 0.5, 0, 0, 0)); heroeP.listo();
    if (animalP) { const cerca = meta.zona === 'mascota'; animalP.vaciar(); animalP.poner(X0 + (cerca ? 40 : 46), 0, Z0 + (cerca ? 34 : 14), -0.25 + balanceo + (cerca ? mano : 0), cerca ? 1.2 : 1, P(reloj * 5, 0.25, 0, 0, 0)); animalP.listo(); }
    // partículas del efecto
    estampas.mundo.vaciar(); estela(X0, 0, Z0 + 4, dt, 2); vivos(bits, dt);
    for (const b of bits) { b.y += b.vy * dt; const q = b.t / b.dura; estampas.mundo.poner(b.celda, b.x, b.y, b.z, b.tam * max(0.05, 1 + b.crece * q), b.color, b.alfa * min(1, (1 - q) * 2.4), b.gira ? b.giro + reloj * b.gira : 0, b.suma); }
    const [cuantas, celda, tam, c1, c2, vx, vz] = clima, cae = vz > 0 ? -1 : 1;
    for (let i = 0; i < cuantas; i++) { const v = 0.5 + (i * 0.37 % 1), mod = (a, b) => ((a % b) + b) % b, x = mod(i * 61.7 + reloj * vx * 0.5 * v, 460) - 230, y = mod(i * 37.3 + cae * reloj * (8 + abs(vz) * 0.4) * v, 260); estampas.mundo.poner(celda, X0 + x, y, Z0 - 60 + (i % 5) * 28, i % 3 ? tam * 0.7 : tam * 1.2, i % 3 ? c1 : c2, 0.8, 0, i % 3 || celda === CELDA.humo ? 0 : 1); }
    estampas.mundo.listo();
    portada.add(estampas.mundo.malla);
    const f = camaraP.fov * PI / 360, D = foco.a * H / foco.alto / Math.tan(f), pic = 0.13;
    camaraP.position.set(X0, foco.y + D * sin(pic), Z0 + D * cos(pic)); camaraP.lookAt(X0, foco.y, Z0);
    camaraP.setViewOffset(W, H, W / 2 - foco.cx, H / 2 - foco.cy, W, H); camaraP.updateMatrixWorld();
    luzP.position.set(X0 - 170, 260, Z0 + 230); luzP.target.position.set(X0, 30, Z0); luzP.target.updateMatrixWorld();
    cielo.uniforms.reloj.value = reloj;
    r.setClearColor('#2a1a2c', 1); r.render(portada, camaraP); mundo.add(estampas.mundo.malla);
  }

  /* ---------- Miniaturas e iconos ---------- */
  const cola = [], hechas = new Map();
  /** Dibuja una geometría sola en un rincón del lienzo y la copia al lienzo 2D indicado. */
  function retratar(geo, giro, y, a, n, copiar) {
    const lado = min(n, floor(min(lienzo.width, lienzo.height))), g = crearCopias(geo, material, null, 1).agregar(mini), d = r.getPixelRatio();
    g.poner(0, 0, 0, giro, 1, P(0.4, 0.08, 0, 0, 0)); g.listo();
    camaraM.left = camaraM.bottom = -a; camaraM.right = camaraM.top = a; camaraM.position.set(0, y + 110, 500); camaraM.lookAt(0, y, 0); camaraM.updateProjectionMatrix(); camaraM.updateMatrixWorld();
    r.setClearColor('#000000', 0); r.setViewport(0, 0, lado / d, lado / d); r.setScissor(0, 0, lado / d, lado / d); r.setScissorTest(true); r.render(mini, camaraM);
    copiar(lienzo, 0, lienzo.height - lado, lado); r.setScissorTest(false); r.setViewport(0, 0, W, H); r.setClearColor('#2a1a2c', 1); g.soltar();
  }
  const MINI = 168;
  /** Pide la miniatura de un aspecto; se dibuja en los cuadros siguientes. */
  function miniatura(l, a, zona) {
    const clave = zona + JSON.stringify(a); l.width = l.height = MINI;
    const ya = hechas.get(clave);
    if (ya) l.getContext('2d').drawImage(ya, 0, 0); else cola.push({ l, a, zona, clave });
  }
  function atender() {
    const fin = performance.now() + 9;
    while (cola.length && performance.now() < fin) {
      const m = cola.shift(); if (!m.l.isConnected) continue;
      const [y, a, g] = ZONAS[m.zona] || ZONAS.cuerpo, geo = m.zona === 'mascota' ? (m.a.mascota === 'ninguna' ? null : mascota(m.a.mascota, COLORES[m.a.colorMascota])) : persona(m.a, { detalle: 0.62 });
      if (!geo) continue;
      const l = document.createElement('canvas'); l.width = l.height = MINI; const c = l.getContext('2d');
      retratar(geo, g, m.zona === 'mascota' ? 26 : y, m.zona === 'mascota' ? 34 : a * (m.zona === 'cuerpo' || m.zona === 'espalda' ? 1.04 : 0.96), MINI * 1, (o, x, y0, n) => c.drawImage(o, x, y0, n, n, 0, 0, MINI, MINI));
      if (hechas.size > 260) hechas.delete(hechas.keys().next().value);
      hechas.set(m.clave, l); m.l.getContext('2d').drawImage(l, 0, 0);
    }
  }
  /** Todos los iconos en una sola imagen (cuadrícula de `columnas`). */
  function iconos(nombres, columnas, n = 128) {
    const l = document.createElement('canvas'), c = l.getContext('2d'); l.width = columnas * n; l.height = Math.ceil(nombres.length / columnas) * n;
    nombres.forEach((id, i) => retratar(iconoGeometria(id), id === 'gato' || id === 'zombi' ? 0.3 : -0.12, 0, 55, n, (o, x, y, q) => c.drawImage(o, x, y, q, q, (i % columnas) * n, floor(i / columnas) * n, n, n)));
    return l;
  }

  /* ---------- Tamaño y calidad ---------- */
  function medir() {
    W = pantalla.ancho; H = pantalla.alto; r.setPixelRatio(pantalla.densidad); r.setSize(W, H, false);
    vista.alto = VISTA * H / W;
    camara.aspect = camaraP.aspect = W / H; camara.fov = 2 * Math.atan(ANCHO / 2 / (W / H) / LEJOS) * 180 / PI;
    camara.updateProjectionMatrix(); camaraP.updateProjectionMatrix();
    suelo.medir(vista.ancho * 1.9, vista.alto * 1.7);
    const lado = min(560, max(330, vista.alto * 0.56)), c = luz.shadow.camera; c.top = lado; c.bottom = -lado; c.left = -290; c.right = 290; c.updateProjectionMatrix();
  }
  function ponerSombras(si) { if (sombras === si) return; sombras = si; luz.castShadow = silueta.malla.castShadow = si; for (const g of grupos.values()) g.malla.castShadow = si && g.sombra; }
  const punto = new Vector3();
  /** Lugar del suelo en píxeles de pantalla. */
  function proyectar(x, y, alto = 14) { punto.set(x, alto, y).project(camara); return [(punto.x + 1) / 2 * W, (1 - punto.y) / 2 * H]; }

  /** s: simulación, o null para la portada. */
  function dibujar(s, dt) {
    reloj += dt; comunes.reloj.value = reloj; temblor = max(0, temblor - dt);
    if (s) partida(s, dt); else { atender(); vitrina(dt); }
  }
  medir(); usarMundo(0);
  return {
    vista, usarMundo, medir, dibujar, evento, limpiar, vestir, enfocar, girar, saltar, miniatura, iconos, proyectar, sombras: ponerSombras, olvidar() { cola.length = 0; },
    get info() { return { ...r.info.render, programas: r.info.programs.length, geometrias: r.info.memory.geometries, porModelar: espera.length, miniaturas: cola.length }; },
    soltar() { for (const g of grupos.values()) g.soltar(); fondo?.soltar(); silueta.soltar(); oculto.dispose(); heroe?.soltar(); heroeP?.soltar(); animal?.soltar(); animalP?.soltar(); estampas.soltar(); suelo.soltar(); sueloP.soltar(); cielo.soltar(); material.dispose(); sombraMat.dispose(); r.dispose(); r.forceContextLoss(); }
  };
}
