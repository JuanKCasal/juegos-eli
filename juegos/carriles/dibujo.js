// Dibuja «Carriles» en 3D. En la simulación un carril mide 1 y el puente LARGO; aquí un carril mide CARRIL
// y cada unidad de largo, PASO. El puente se aleja hacia -z y la altura es y.
import { WebGLRenderer, Scene, PerspectiveCamera, DirectionalLight, HemisphereLight, Fog, Color, Vector3, NeutralToneMapping, PCFShadowMap, PlaneGeometry, ShaderMaterial, Mesh, DoubleSide } from '../../js/lib/three.min.js';
import { VECINOS, TIPOS, COLORES } from '../../js/arte/personaje.js';
import { persona, siluetaPersona, basuron, mascota } from '../../js/arte/figuras.js';
import { nevado, cactus, peluche, dragon } from '../../js/arte/jefes.js';
import { TEMAS, vestir } from '../../js/arte/mundos.js';
import { BALAS, COSAS, ADORNOS, LUCES, iconoGeometria } from '../../js/arte/objetos.js';
import { comunes, materialFigura, materialSombra, crearCopias } from '../../js/arte/materiales.js';
import { crearEstampas, CELDA, rgb } from '../../js/arte/sprites.js';
import { azarDe, paisaje, crearCielo } from '../../js/arte/escenario.js';
import { LARGO, ARMAS, COFRES, COMPANEROS, PELIGRO, MUNDOS, ELECCION, HEROE } from './balance.js';
import { puesto } from './simulacion.js';
import { crearPiso, HONDO } from './piso.js';
import { muro, poste, bola } from './modelos.js';

const { sin, cos, abs, min, max, floor, hypot, atan2, random, PI, tan } = Math, TAU = PI * 2;
const CARRIL = 100, PASO = 14, ANCHO = 352; // ANCHO: cuánto puente se ve a lo ancho, a la altura del héroe
const TUMBO = -0.2;                         // las figuras se echan un poco atrás para que se les vea la cara
const C = { blanco: [1, 1, 1], negro: [0.05, 0.03, 0.08], oro: rgb('#ffd23f'), rojo: rgb('#ff3b4e'), fuego: rgb('#ff7a20'), brasa: rgb('#ffb347'), azul: rgb('#4d86ff'), verde: rgb('#3fe06a'), polvo: rgb('#d9bd9a'), cura: rgb('#ff7a90'), cian: rgb('#35dff2') };
const CONFETI = ['#e2473f', '#ffd23f', '#57b85a', '#3d7de0', '#ee6fb1', '#a9c878'].map(rgb), TIRO = ARMAS.map((a) => rgb(a.color));
const ESCALA = { comun: 0.54, corredor: 0.52, blindado: 0.57, gordo: 0.64 }, JEFES = { basuron, nevado, cactus, peluche, dragon };
const ESCALA_JEFE = { basuron: 1.35, nevado: 1.35, cactus: 1.3, peluche: 1.3, dragon: 1.3 };
const HILERAS = [[236, 150, 0.62], [392, 215, 0.75]]; // adornos a cada lado: distancia, separación y cuántos salen
const MURO = 100, ATRAS = 300, ATRAS_PORTADA = 900, FONDO = 2900;
const X = (x) => x * CARRIL, Z = (z) => -z * PASO, suave = (k) => k * k * (3 - 2 * k), giro = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;

/** heroe: aspecto del personaje; grupo: aspectos de los compañeros, en el orden en que se suman. */
export function crearDibujo(lienzo, pantalla, { heroe: aspecto, grupo: elenco }) {
  const r = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  let W = 1, H = 1, reloj = 0, temblor = 0, sombras = true, avance = 0, distancia = 1100, mundoVisto = 0, tema = TEMAS[0], cuadro = 0;
  const escena = new Scene(), camara = new PerspectiveCamera(38, 1, 40, 7000), niebla = new Fog('#ffffff', 1900, 4300); escena.fog = niebla;
  const material = materialFigura(), sombraMat = materialSombra(), estampas = crearEstampas(), piso = crearPiso(), cielo = crearCielo();
  cielo.malla.position.set(0, 1250, -3600); cielo.malla.scale.set(7000, 3000, 1);
  const luz = new DirectionalLight('#fff', 2.5), ambiente = new HemisphereLight('#fff', '#888', 1.5);
  luz.castShadow = true; luz.shadow.mapSize.set(1024, 2048); luz.shadow.bias = -0.0008; luz.shadow.normalBias = 1.4; luz.shadow.intensity = 0.75;
  Object.assign(luz.shadow.camera, { left: -260, right: 260, top: 900, bottom: -420, near: 10, far: 2600 }); luz.shadow.camera.updateProjectionMatrix();
  luz.position.set(-420, 900, -40); luz.target.position.set(0, 0, -430);
  escena.add(luz, luz.target, ambiente, cielo.malla, ...piso.mallas, estampas.mundo.malla, estampas.encima.malla, estampas.suelo.malla);

  /* ---------- Figuras: se modelan la primera vez que hacen falta ---------- */
  const grupos = new Map(); // lo que es de un mundo lleva «@número» al final de la clave
  function grupo(clave, crear, max = 16, sombra = true) {
    let g = grupos.get(clave);
    if (!g) { g = crearCopias(crear(), material, sombra ? sombraMat : null, max).agregar(escena); g.sombra = sombra; g.malla.castShadow = sombra && sombras; grupos.set(clave, g); }
    return g;
  }
  // La sombra de la horda sale de una silueta simple e invisible, como en «Zombis».
  const oculto = materialFigura({ borde: 0 }); oculto.colorWrite = oculto.depthWrite = false;
  const silueta = crearCopias(siluetaPersona(), oculto, sombraMat, 64).agregar(escena);
  const zombi = (a) => persona(a, { zombi: true, detalle: 0.34 });
  const de = {
    heroe: () => grupo('heroe', () => persona(aspecto), 1),
    mascota: () => grupo('mascota', () => mascota(aspecto.mascota, COLORES[aspecto.colorMascota]), 1),
    amigo: (i) => grupo('amigo' + i % elenco.length, () => persona(elenco[i % elenco.length], { detalle: 0.5 }), 3),
    zombi(tipo, n, w) {
      if (tipo === 'comun') { const i = n % VECINOS.length; return grupo(`comun${i}@${w}`, () => zombi(vestir(VECINOS[i], i, TEMAS[w])), 12, false); }
      return grupo(`${tipo}@${w}`, () => zombi(tipo === 'blindado' ? { ...TIPOS.blindado, pielHex: TEMAS[w].viste?.pieles[0] } : vestir(TIPOS[tipo], 5, TEMAS[w])), 24, false);
    },
    jefe: (w) => grupo('jefe@' + w, JEFES[MUNDOS[w].jefe], 2), empuja: (w) => grupo('empuja@' + w, () => persona(TIPOS[MUNDOS[w].empuja], { zombi: true, detalle: 0.7 }), 2), bola: (w) => grupo('bola@' + w, () => bola(w), 2),
    adorno: (o, w) => grupo(`a_${o}@${w}`, ADORNOS[o], 8, false), muro: (w) => grupo('muro@' + w, () => muro(TEMAS[w]), 64, false),
    caida: (w) => grupo('caida@' + w, BALAS[TEMAS[w].caida], 4, false), bala: (n) => grupo('bala' + n, BALAS[ARMAS[n].bala], 120, false), icono: (id) => grupo('i_' + id, () => iconoGeometria(id), 3), sopa: () => grupo('sopa', COSAS.sopa, 2),
    poste: (clase) => grupo('poste_' + clase, poste({ arma: '#5f97ff', izquierda: '#5f97ff', derecha: '#ff4a5c' }[clase] || '#4dff7c'), 8)
  };
  // Se adelanta el modelado de a una figura, para que no haya tirones al jugar.
  const espera = [], deMundo = (w) => [() => de.muro(w), () => de.caida(w), ...VECINOS.map((_, n) => () => de.zombi('comun', n, w)), () => de.zombi('blindado', 0, w), () => de.zombi('corredor', 0, w), () => de.zombi('gordo', 0, w), () => de.bola(w), () => de.empuja(w), () => de.jefe(w), ...new Set([...TEMAS[w].campo, ...TEMAS[w].pista])].map((f) => (typeof f === 'string' ? () => de.adorno(f, w) : f));
  let clima = null, fondo = null, mezclando = 0;
  const metaLuz = { sol: new Color(), cielo: new Color(), tierra: new Color(), contra: new Color(), niebla: new Color() };
  function usarMundo(w, ya) {
    mundoVisto = w; tema = TEMAS[w]; piso.pintar(tema, ya);
    const c = tema.cielo[0], c1 = tema.cielo[1]; metaLuz.sol.set(tema.luz[0]); metaLuz.cielo.set(tema.luz[2]); metaLuz.tierra.set(tema.luz[3]); metaLuz.contra.set(tema.contra);
    metaLuz.niebla.set('#' + c.map((v, i) => Math.round(255 * min(1, max(0, v * 0.6 + c1[i] * 0.4))).toString(16).padStart(2, '0')).join(''));
    clima = [tema.clima[0], CELDA[tema.clima[1]], tema.clima[2], rgb(tema.clima[3]), rgb(tema.clima[4]), ...tema.clima.slice(5)];
    fondo?.soltar(); fondo = crearCopias(paisaje(tema.paisaje), material, null, 1).agregar(escena); fondo.poner(0, HONDO, -1500, 0, [3, 2.2, 2.2]); fondo.listo();
    mezclando = ya ? 1 : 2.5; ambientar(ya ? 1 : 0);
    const n = MUNDOS.length, cerca = [w, (w + 1) % n, (w + n - 1) % n];
    for (const [k, g] of grupos) { const q = k.indexOf('@'); if (q > 0 && !cerca.includes(Number(k.slice(q + 1)))) { g.soltar(); grupos.delete(k); } }
    espera.push(...deMundo(w)); if (!ya) espera.push(...deMundo(cerca[1]));
  }
  /** Acerca luces, cielo y niebla al mundo actual. */
  function ambientar(k) {
    luz.color.lerp(metaLuz.sol, k); luz.intensity += (tema.luz[1] - luz.intensity) * k; ambiente.color.lerp(metaLuz.cielo, k); ambiente.groundColor.lerp(metaLuz.tierra, k); ambiente.intensity += (tema.luz[4] - ambiente.intensity) * k;
    comunes.contra.value.lerp(metaLuz.contra, k); niebla.color.lerp(metaLuz.niebla, k);
    const u = cielo.uniforms; ['c0', 'c1', 'c2', 'c3', 'astro'].forEach((q, i) => { const v = u[q].value, t = tema.cielo[i]; v.set(v.x + (t[0] - v.x) * k, v.y + (t[1] - v.y) * k, v.z + (t[2] - v.z) * k); }); u.tam.value += (tema.cielo[5] - u.tam.value) * k;
  }

  /* ---------- Cortinas de luz de las puertas ---------- */
  const cortinaGeo = new PlaneGeometry(1, 1);
  const cortinas = Object.fromEntries([['arma', '#2f62ff', 3, 1], ['companeros', '#1fc552', 3, 1], ['izquierda', '#2f62ff', 1, 0.62], ['derecha', '#ff2f45', 1, 0.62]].map(([clase, color, cuantas, alfa]) => [clase, Array.from({ length: cuantas }, () => {
    const m = new Mesh(cortinaGeo, new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { color: { value: new Vector3(...rgb(color)) }, golpe: { value: 0 }, alfa: { value: alfa }, reloj: comunes.reloj },
      vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 u; uniform vec3 color; uniform float golpe,alfa,reloj; void main(){ float o=.5+.5*sin(u.y*26.-reloj*5.); float a=mix(.88,.3,u.y)+.06*o; a=max(a,smoothstep(.95,1.,u.y)*.95); gl_FragColor=vec4(mix(color*(1.+.25*o),vec3(1.),golpe),a*alfa); }' }));
    m.renderOrder = 3; m.visible = false; escena.add(m); return m;
  })]));

  /* ---------- Efectos ---------- */
  const bits = [], textos = [], caidos = [], premios = [], ondas = [], amigos = [];
  function bit(celda, x, y, z, vx, vy, vz, tam, color, dura, { cae = 0, crece = 0, suma = 0, alfa = 1, gira = 0 } = {}) { if (bits.length < 360) bits.push({ celda, x, y, z, vx, vy, vz, tam, color, dura, t: 0, cae, crece, suma, alfa, giro: random() * 6, gira }); }
  function confeti(x, y, z, n, v, colores = CONFETI) { for (let i = 0; i < n; i++) { const a = random() * TAU, q = v * (0.3 + random() * 0.7); bit(CELDA.confeti, x, y, z, cos(a) * q, 80 + random() * v, sin(a) * q, 7 + random() * 5, colores[floor(random() * colores.length)], 0.6 + random() * 0.5, { cae: 480, gira: 14 }); } }
  function humo(x, y, z, n, v, color = C.polvo, tam = 18) { for (let i = 0; i < n; i++) { const a = random() * TAU; bit(CELDA.humo, x, y, z, cos(a) * v, 16 + random() * 26, sin(a) * v, tam * (0.7 + random() * 0.6), color, 0.35 + random() * 0.3, { crece: 1.2, alfa: 0.6 }); } }
  function onda(x, z, r, color) { ondas.push({ x, z, r, color, t: 0, dura: 0.45 }); }
  const vivos = (l, dt) => { let n = 0; for (const o of l) { o.t += dt; if (o.t < o.dura) l[n++] = o; } l.length = n; };

  function evento(e, s) {
    const x = X(e.x), z = Z(e.z ?? 0);
    if (e.t === 'golpe') { if (bits.length < 220) bit(CELDA.chispa, x, 34, z + 12, 0, 20, 0, 24, TIRO[s.nivel], 0.12, { crece: 0.8, suma: 0.8 }); }
    else if (e.t === 'cae') { temblor = max(temblor, 0.22); onda(x, 0, 90, C.brasa); humo(x, 14, 0, 9, 130, undefined, 30); confeti(x, 20, 0, 12, 190, [C.brasa, C.fuego, C.polvo]); }
    else if (e.t === 'muere') {
      const gran = e.tipo === 'jefe' || e.tipo === 'bola', o = e.e;
      if (caidos.length < 40 && e.tipo !== 'bola') caidos.push({ o, x, z, vx: (random() - 0.5) * 160, vz: gran ? -60 : -150 - random() * 120, t: 0, dura: gran ? 1.1 : 0.5, lado: random() < 0.5 ? -1 : 1 });
      if (e.tipo === 'bola') caidos.push({ o: { ...o, tipo: 'empuja' }, x, z: z - 46, vx: 90, vz: -240, t: 0, dura: 0.8, lado: 1 });
      confeti(x, gran ? 60 : 30, z, gran ? 90 : 6, gran ? 320 : 130); humo(x, 14, z, gran ? 16 : 1, gran ? 110 : 24, undefined, gran ? 46 : 20);
      if (gran) { temblor = 0.5; onda(x, z, 130, C.brasa); }
    } else if (e.t === 'arma') { confeti(x, 60, z, 26, 200, [C.azul, C.oro, C.blanco]); onda(x, z, 90, C.azul); premios.push({ id: ARMAS[s.nivel].icono, x, z, t: 0, dura: 0.45 }); }
    else if (e.t === 'companero') {
      confeti(x, 60, z, 26, 200, [C.verde, C.oro, C.blanco]); onda(x, z, 90, C.verde);
      for (let i = 0; i < e.n; i++) amigos[s.companeros - e.n + i] = { x: x + (i - (e.n - 1) / 2) * 40, z, giro: 0 };
      if (!e.n) for (let i = 0; i < 9; i++) bit(CELDA.corazon, X(s.x) + random() * 50 - 25, 30 + random() * 40, 0, 0, 70, 0, 18, C.cura, 0.8);
    } else if (e.t === 'pierde') {
      temblor = max(temblor, 0.35); onda(x, 0, 80, C.rojo); humo(x, 20, 0, 8, 90);
      if (e.e && e.e.tipo !== 'bola') caidos.push({ o: e.e, x, z: 0, vx: 0, vz: 220, t: 0, dura: 0.5, lado: 1 });
      for (let i = 0; i < e.caen; i++) { const k = s.companeros + i, a = amigos[k]; if (a) caidos.push({ amigo: k, o: { mundo: 0 }, x: a.x, z: a.z, vx: (random() - 0.5) * 360, vz: 180 + random() * 120, t: 0, dura: 0.8, lado: random() < 0.5 ? -1 : 1 }); }
    } else if (e.t === 'elige') {
      const c = e.x < 0 ? C.azul : C.rojo; confeti(x, 60, 0, 30, 220, [c, C.oro, C.blanco]); onda(x, 0, 90, c); premios.push({ id: ELECCION.premios[e.id].icono, x, z: -60, t: 0, dura: 0.45 });
      if (e.n) amigos[s.companeros - 1] = { x, z: -60, giro: 0 };
    } else if (e.t === 'escudo') {
      temblor = max(temblor, 0.2); onda(X(s.x), 0, 90, C.cian); confeti(X(s.x), 50, 0, 20, 220, [C.cian, C.blanco]); if (e.e && e.e.tipo !== 'bola') caidos.push({ o: e.e, x, z: 0, vx: 0, vz: -260, t: 0, dura: 0.5, lado: 1 });
    } else if (e.t === 'mundo') usarMundo(e.n, false);
  }
  function limpiar() {
    bits.length = textos.length = caidos.length = premios.length = ondas.length = amigos.length = 0; temblor = 0; ranuras.clear();
    if (mundoVisto) usarMundo(0, true);
  }

  /* ---------- Cuadro ---------- */
  const pose = {};
  function P(fase = 0, marcha = 0, blanco = 0, deshace = 0, cabeceo = TUMBO, rolido = 0) { pose.fase = fase; pose.marcha = marcha; pose.blanco = blanco; pose.deshace = deshace; pose.cabeceo = cabeceo; pose.rolido = rolido; return pose; }
  const numero = (n, x, y, z, tam, color = C.blanco) => { const t = String(n), paso = tam * 0.52; for (let i = 0; i < t.length; i++) estampas.encima.poner(t.charCodeAt(i) - 48, x, y, z, tam, color, 1, 0, 0, (i - (t.length - 1) / 2) * paso); };

  // Lo que pasa a los lados se reparte en ranuras; cada una recuerda el mundo en que apareció, y así el cambio llega caminando.
  const ranuras = new Map();
  function ranura(tipo, k) { const q = tipo * 1e7 + k; let w = ranuras.get(q); if (w === undefined) { ranuras.set(q, w = mundoVisto); if (ranuras.size > 400) for (const v of ranuras.keys()) { ranuras.delete(v); if (ranuras.size < 300) break; } } return w; }
  function lados() {
    for (let k = floor((avance - (entra < 1 ? ATRAS_PORTADA : ATRAS)) / MURO), z; (z = avance - k * MURO) > -FONDO; k++) { const w = ranura(0, k); for (const l of [-1, 1]) de.muro(w).poner(l * 168, 0, z, 0, 1, P(0, 0, 0, 0, 0)); }
    HILERAS.forEach(([x0, paso, cuantos], h) => {
      for (let k = floor((avance - ATRAS * 0.4) / paso), z; (z = avance - k * paso) > -FONDO; k++) {
        const w = ranura(h + 1, k);
        for (const l of [-1, 1]) {
          const q = l * (h + 1) + 7, az = (n) => azarDe(k, q, n); if (az(1) > cuantos) continue;
          const lista = h ? TEMAS[w].campo : [...TEMAS[w].campo, ...TEMAS[w].pista], o = lista[floor(az(2) * lista.length)], e = 1.15 + az(3) * 0.4 + h * 0.25, x = l * (x0 + az(4) * 70), zz = z + (az(5) - 0.5) * 60;
          de.adorno(o, w).poner(x, HONDO, zz, ['cartel', 'ruina', 'taquilla', 'algodon', 'poste'].includes(o) ? -l * 0.35 : az(6) * TAU, e, P(x, 0, 0, 0, 0));
          const u = LUCES[o]; if (u) { const c = rgbDe(u[1]), t = u[4] ? 0.85 + sin(reloj * 11 + x) * 0.12 : 1; estampas.suelo.poner(CELDA.brillo, x, HONDO + 3, zz, u[2] * 1.3, c, u[3] * t, 0, 1); if (u[0]) estampas.mundo.poner(CELDA.brillo, x, HONDO + u[0] * e, zz, u[2] * 0.5, c, u[3] * 0.8 * t, 0, 1); }
        }
      }
    });
  }
  const tintes = new Map(), rgbDe = (h) => { let c = tintes.get(h); if (!c) tintes.set(h, c = rgb(h)); return c; };

  function mancha(x, z, tam) { if (!sombras) estampas.suelo.poner(CELDA.humo, x + 4, 1.4, z, tam, C.negro, 0.5); }
  function enemigos(s, dt) {
    for (const e of s.enemigos) {
      const x = X(e.x), z = Z(e.z), w = e.mundo, aparece = max(0, 1 - (LARGO - e.z) / 5), blanco = e.golpe > 0 ? 0.6 : 0;
      if (e.tipo === 'bola') {
        de.empuja(w).poner(x, 0, z - 52, 0, 0.95, P(reloj * 9, 1, 0, aparece, 0.15)); de.bola(w).poner(x, 41, z, 0, 1, P(0, 0, blanco * 0.5, aparece, reloj * 2.4));
        mancha(x, z, 150); numero(Math.ceil(e.vida), x, 52, z + 44, 40);
      } else if (e.tipo === 'jefe') {
        const k = ESCALA_JEFE[MUNDOS[w].jefe]; de.jefe(w).poner(x + sin(reloj * 2) * 4, 0, z, sin(reloj * 1.3) * 0.14, k, P(reloj * 7, 0.8, blanco * 0.4, aparece, TUMBO * 0.6));
        mancha(x, z, 190); estampas.suelo.poner(CELDA.aro, x, 1.6, z, 190 + sin(reloj * 6) * 8, C.rojo, 0.7); numero(Math.ceil(e.vida), x, 30, z + 60, 42);
      } else {
        const k = ESCALA[e.tipo]; e.andar = (e.andar ?? e.fase) + dt * (e.tipo === 'gordo' ? 7 : e.tipo === 'corredor' ? 17 : 10); const g = (s.x - e.x) * 0.25 + sin(e.fase) * 0.12;
        de.zombi(e.tipo, e.n, w).poner(x, 0, z, g, k, P(e.andar, 0.95, blanco, aparece)); if (sombras) silueta.poner(x, 0, z, g, e.tipo === 'gordo' ? [k * 1.4, k, k * 1.2] : k, P(e.andar, 0.95)); else mancha(x, z, 60);
        if (e.vida < e.total) { const y = 70 * k / 0.54, n = Math.ceil(e.vida / e.total * 5); for (let i = 0; i < 5; i++) estampas.encima.poner(CELDA.confeti, x, y, z + 8, 12, i < n ? C.rojo : C.negro, i < n ? 1 : 0.55, 0, 0, (i - 2) * 7.4); }
      }
    }
    vivos(caidos, dt);
    for (const c of caidos) {
      const k = c.t / c.dura, o = c.o; c.x += c.vx * dt; c.z += c.vz * dt;
      const [g, e, mira] = c.amigo !== undefined ? [de.amigo(c.amigo), 0.46, PI] : o.tipo === 'jefe' ? [de.jefe(o.mundo), ESCALA_JEFE[MUNDOS[o.mundo].jefe], 0] : o.tipo === 'empuja' ? [de.empuja(o.mundo), 0.95, 0] : [de.zombi(o.tipo, o.n, o.mundo), ESCALA[o.tipo], 0];
      g.poner(c.x, sin(k * PI) * 46, c.z, mira, e, P(reloj * 14, 1, max(0, 0.7 - k * 3), k * k, TUMBO - k * 1.5 * (c.vz < 0 ? 1 : -1), c.lado * k));
    }
  }
  function puertas(s) {
    const usadas = { arma: 0, companeros: 0, izquierda: 0, derecha: 0 };
    for (const c of s.cofres) {
      const arma = c.clase === 'arma', x = X(c.x), z = Z(c.z), golpe = c.golpe > 0 ? 1 : 0, sale = c.z < 0 ? max(0, 1 + c.z / 4) : 1, late = 1 + golpe * 0.12, tinte = arma ? C.azul : C.verde;
      const m = cortinas[c.clase][usadas[c.clase]++]; if (m) { m.visible = true; m.position.set(x, 40, z); m.scale.set(92, 78 * sale, 1); m.material.uniforms.golpe.value = golpe * 0.35; }
      for (const l of [-1, 1]) { de.poste(c.clase).poner(x + l * 46, 0, z, 0, [1, sale, 1], P(0, 0, 0, 0, 0)); estampas.mundo.poner(CELDA.brillo, x + l * 46, 89 * sale, z + 2, 44, tinte, 0.7, 0, 1); }
      estampas.suelo.poner(CELDA.brillo, x, 1.5, z + 10, 170, tinte, 0.55, 0, 1);
      if (arma) de.icono((ARMAS[s.nivel + 1] || ARMAS[s.nivel]).icono).poner(x, 42 + sin(reloj * 3) * 3, z + 12, sin(reloj * 1.6) * 0.6, 0.66 * late, P(0, 0, golpe * 0.3, 0, -0.25));
      else {
        const lugar = COMPANEROS.maximo - s.companeros;
        if (lugar > 0) for (let i = 0; i < min(c.cuantos, lugar); i++) { const n = min(c.cuantos, lugar); de.amigo(s.companeros + i).poner(x + (i - (n - 1) / 2) * 42, 2, z + 14, sin(reloj * 2 + i) * 0.25, 0.5 * late, P(reloj * 9, 0.35, golpe * 0.3, 0)); }
        else de.sopa().poner(x, 42 + sin(reloj * 3) * 3, z + 12, reloj * 1.5, 2 * late, P(0, 0, golpe * 0.3, 0, -0.2));
      }
      numero(Math.ceil(c.vida), x, 104, z + 8, 36 * late, golpe ? C.oro : C.blanco);
    }
    // puertas de elección: más claras que las otras y sin número, porque no se rompen
    if (s.eleccion) for (const [lado, q, tinte] of [['izquierda', -1, C.azul], ['derecha', 1, C.rojo]]) {
      const x = X(q), z = Z(s.eleccion.z), m = cortinas[lado][0]; usadas[lado] = 1; m.visible = true; m.position.set(x, 46, z); m.scale.set(92, 90, 1);
      for (const l of [-1, 1]) { de.poste(lado).poner(x + l * 46, 0, z, 0, [1, 1.15, 1], P(0, 0, 0, 0, 0)); estampas.mundo.poner(CELDA.brillo, x + l * 46, 102, z + 2, 44, tinte, 0.7, 0, 1); }
      estampas.suelo.poner(CELDA.brillo, x, 1.5, z + 10, 170, tinte, 0.55, 0, 1);
      de.icono(ELECCION.premios[s.eleccion[lado]].icono).poner(x, 46 + sin(reloj * 3 + q) * 3, z + 12, sin(reloj * 1.6) * 0.5, 0.6, P(0, 0, 0, 0, -0.25));
    }
    for (const k in cortinas) cortinas[k].forEach((m, i) => { if (i >= usadas[k]) m.visible = false; });
  }
  function disparos(s) {
    for (const d of s.disparos) {
      const x = X(d.x), z = Z(d.z), k = d.grande ? 1 : 0.66, b = ARMAS[d.nivel].bala, y = 27, g = reloj * 11 + d.x * 9;
      if (b === 'refresco') de.bala(d.nivel).poner(x, y, z, PI, 0.72 * k, P(0, 0, 0, 0, 0)); else if (b === 'pizza') de.bala(d.nivel).poner(x, y, z, g, 1.1 * k, P(0, 0, 0, 0, 0.5)); else de.bala(d.nivel).poner(x, y, z, g, (b === 'nieve' ? 0.85 : 0.95) * k, P(0, 0, 0, 0, -0.6));
      const c = TIRO[d.nivel]; for (let i = 0; i < (d.grande ? 3 : 2); i++) estampas.mundo.poner(CELDA.brillo, x, y, z + 6 + i * 13, (34 - i * 8) * k, c, 0.6 - i * 0.16, 0, 1);
    }
  }
  /** Círculo que se llena en el suelo y lo que cae sobre él. */
  function caidas(s) {
    for (const o of s.zonas) {
      const x = X(o.x), k = min(1, o.t / o.aviso), r = PELIGRO.radio * CARRIL;
      estampas.suelo.poner(CELDA.aro, x, 2.2, 0, r * 2.66, C.rojo, 1); estampas.suelo.poner(CELDA.humo, x, 2, 0, r * 2.3, C.negro, 0.35); estampas.suelo.poner(CELDA.humo, x, 2.1, 0, r * 2.25 * k, C.rojo, 0.45 + 0.2 * sin(o.t * 24));
      const alto = (1 - k) ** 1.3 * 620; de.caida(o.mundo).poner(x, 16 + alto, 0, reloj * 3 + o.x * 9, 2.3, P(0, 0, 0, 0, 0)); estampas.mundo.poner(CELDA.brillo, x, 16 + alto, 0, 130, C.fuego, 0.5, 0, 1);
    }
  }
  let entra = 0, giroHeroe = 0, xAntes = 0, inclina = 0, caida = 0; // entra: 0 portada, 1 partida
  function nosotros(s, dt) {
    const k = suave(entra), x = X(s.x), vel = dt ? (x - xAntes) / dt : 0; xAntes = x; inclina += (max(-1, min(1, vel / 420)) - inclina) * min(1, dt * 12);
    caida = s.fin ? min(1, caida + dt * 2.2) : 0;
    const m = jugando ? 1 : 0.06, frente = giro(0.18 + sin(reloj * 0.9) * 0.14, PI, k); giroHeroe = frente - inclina * 0.7 * k;
    const parpadea = s.gracia > 0 && !s.fin && sin(reloj * 40) > 0 ? 0.35 : 0;
    de.heroe().poner(x, caida * 6, 0, giroHeroe, 0.58, P(reloj * 11, m, parpadea, 0, TUMBO * k - caida * 1.3, 0)); mancha(x, 0, 60);
    if (!s.fin && k > 0.5) { estampas.suelo.poner(CELDA.aro, x, 1.7, 0, 104, s.vidas > 1 ? C.verde : C.rojo, 0.95 * k); estampas.suelo.poner(CELDA.humo, x, 1.5, 0, 84, s.vidas > 1 ? C.verde : C.rojo, 0.16 * k); }
    if (s.escudo && !s.fin) { estampas.suelo.poner(CELDA.aro, x, 2, 0, 132 + sin(reloj * 4) * 5, C.cian, 0.95); estampas.mundo.poner(CELDA.brillo, x, 34, 6, 150, C.cian, 0.3 + 0.08 * sin(reloj * 5), 0, 1); }
    const arma = ARMAS[s.nivel].icono, toma = premios.length ? 0.75 : 1; if (!s.fin) de.icono(arma).poner(x + (26 - 2 * k), 31 + sin(reloj * 5) * 1.5, -14 * k + 14 * (1 - k), giro(0.2, PI + 0.5, k), 0.25 * toma, P(0, 0, 0, 0, TUMBO * k));
    if (aspecto.mascota !== 'ninguna' && !s.fin) { const a = s.ax = s.ax === undefined ? x : s.ax + (x - s.ax) * min(1, dt * 5); de.mascota().poner(a - 46 * (1 - k), 0, 26 - 6 * (1 - k) + 14 * k, giro(0.3, PI, k), 0.46, P(reloj * 13, jugando ? 0.9 : 0.15)); }
    // compañeros: corren desde la puerta hasta su lugar; en la portada posan con el héroe
    const posan = jugando ? 0 : 4, n = jugando ? s.companeros : posan; amigos.length = min(amigos.length, n);
    for (let i = 0; i < n; i++) {
      const p = puesto(i), mx = jugando ? x + X(p.x) * 1.15 : [-46, 46, -84, 84][i], mz = jugando ? Z(p.z < 0 ? p.z * 1.6 : p.z) : [-22, -22, -62, -62][i], a = amigos[i] ||= { x: mx, z: mz, giro: 0 };
      const dx = mx - a.x, dz = mz - a.z, l = hypot(dx, dz), v = min(l, (jugando ? 900 : 300) * dt); if (l > 0.01) { a.x += dx / l * v; a.z += dz / l * v; }
      if (l < 30) a.x += (mx - a.x) * min(1, dt * 14);
      a.giro = giro(a.giro, !jugando ? 0 : l > 60 ? atan2(dx, dz) : PI, min(1, dt * 10)); de.amigo(i).poner(a.x, 0, a.z, a.giro + (jugando ? 0 : sin(reloj + i * 2) * 0.15), 0.46, P(reloj * 12 + i * 1.7, jugando ? 1 : 0.06, 0, 0, TUMBO * k)); mancha(a.x, a.z, 46);
    }
    vivos(premios, dt); for (const p of premios) { const q = suave(p.t / p.dura); de.icono(p.id).poner(p.x + (x - p.x) * q, 42 + sin(q * PI) * 70, p.z * (1 - q), reloj * 9, 0.66 - q * 0.38, P(0, 0, 0, 0, -0.2)); }
  }
  function efectos(s, dt) {
    const M = estampas.mundo; vivos(bits, dt); vivos(ondas, dt);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= b.cae * dt; b.giro += b.gira * dt; if (b.y < 2) { b.y = 2; b.vx *= 0.8; b.vz *= 0.8; } const k = b.t / b.dura; M.poner(b.celda, b.x, b.y, b.z, b.tam * max(0.05, 1 + b.crece * k), b.color, b.alfa * min(1, (1 - k) * 2.4), b.gira || b.celda === CELDA.humo ? b.giro : 0, b.suma); }
    for (const o of ondas) { const k = o.t / o.dura; estampas.suelo.poner(CELDA.aro, o.x, 2, o.z, o.r * (1 + k * 1.8), o.color, 1 - k); M.poner(CELDA.brillo, o.x, 40, o.z, o.r * 3, o.color, (1 - k) * 0.9, 0, 1); }
    const [cuantas, celda, tam, c1, c2, vx, vz, alfa] = clima, mod = (a, b) => ((a % b) + b) % b;
    for (let i = 0; i < cuantas; i++) { const v = 0.6 + (i * 0.37 % 1), raro = i % 4 === 0, x = mod(i * 97.3 + reloj * vx * v * 1.5 + sin(reloj + i) * 8, 760) - 380, y = mod(i * 53.1 - reloj * vz * v * 1.3, 380), z = mod(i * 211.7 + avance * 1.1, 1700) - 1450; M.poner(celda, x, y, z, raro ? tam * 2 : tam * 1.2, raro ? c2 : c1, min(1, alfa * (raro ? 1.5 : 1)), 0, raro && celda !== CELDA.humo ? 1 : 0); }
  }

  const ojo = new Vector3(), mira = new Vector3(), a1 = new Vector3(), a2 = new Vector3();
  function encuadrar(s) {
    const k = suave(entra), t = temblor * 22, x = X(s.x) * 0.22 * k;
    // portada: de frente y abajo. partida: atrás y arriba, con el héroe cerca del borde de abajo.
    const lejos = max(330, 132 / (tan(camara.fov * PI / 360) * camara.aspect)); a1.set(0, 74, lejos); a2.set(0, 30, 0);
    const bajo = 0.245, cabeceo = 0.575; ojo.set(x, distancia * sin(cabeceo + bajo), distancia * cos(cabeceo + bajo)); mira.set(x, ojo.y - sin(cabeceo) * 1000, ojo.z - cos(cabeceo) * 1000);
    ojo.lerpVectors(a1, ojo, k); mira.lerpVectors(a2, mira, k);
    camara.position.set(ojo.x + (random() - 0.5) * t, ojo.y + (random() - 0.5) * t, ojo.z); camara.lookAt(mira); camara.updateMatrixWorld();
  }
  const punto = new Vector3();
  /** Lugar de la pantalla, en píxeles, de un punto del puente a cierta altura. */
  function proyectar(x, z, alto) { punto.set(X(x), alto, Z(z)).project(camara); return [(punto.x + 1) / 2 * W, (1 - punto.y) / 2 * H]; }
  let jugando = false;
  function dibujar(s, dt, enPartida) {
    jugando = enPartida; reloj += dt; comunes.reloj.value = cielo.uniforms.reloj.value = reloj; temblor = max(0, temblor - dt); cuadro++;
    entra = jugando ? min(1, entra + dt * 0.95) : 0;
    // rápido en la portada; durante la partida, sin prisa
    if (espera.length && (!jugando || cuadro % 8 === 0)) { espera.shift()(); if (!espera.length) r.compile(escena, camara); }
    if (jugando && !s.fin) avance += dt * COFRES.velocidad * PASO;
    if (mezclando > 0) { mezclando -= dt; ambientar(min(1, dt * 2.6)); } piso.mover(avance, min(1, dt * 2.6));
    for (const g of grupos.values()) g.vaciar(); silueta.vaciar(); estampas.mundo.vaciar(); estampas.encima.vaciar(); estampas.suelo.vaciar();
    lados(); nosotros(s, dt); enemigos(s, dt); puertas(s); disparos(s); caidas(s); efectos(s, dt);
    for (const g of grupos.values()) g.listo(); silueta.listo(); estampas.mundo.listo(); estampas.encima.listo(); estampas.suelo.listo();
    encuadrar(s); r.setClearColor(niebla.color, 1); r.render(escena, camara);
  }

  function medir() {
    W = pantalla.ancho; H = pantalla.alto; r.setPixelRatio(pantalla.densidad); r.setSize(W, H, false);
    camara.aspect = W / H; camara.updateProjectionMatrix(); distancia = max(900, ANCHO / 2 / (tan(camara.fov * PI / 360) * camara.aspect));
  }
  const grupoSombras = (si) => { if (sombras === si) return; sombras = si; luz.castShadow = silueta.malla.castShadow = si; for (const g of grupos.values()) g.malla.castShadow = si && g.sombra; };
  medir(); usarMundo(0, true); espera.unshift(de.heroe, ...elenco.slice(0, 4).map((_, i) => () => de.amigo(i))); while (espera.length > deMundo(0).length) espera.shift()();
  espera.push(...ARMAS.flatMap((a, i) => [() => de.bala(i), () => de.icono(a.icono)]), () => de.poste('arma'), () => de.poste('companeros'), () => de.poste('izquierda'), () => de.poste('derecha'), ...Object.values(ELECCION.premios).map((o) => () => de.icono(o.icono)), de.sopa, ...elenco.slice(4).map((_, i) => () => de.amigo(i + 4)), ...deMundo(1));
  return {
    medir, dibujar, evento, limpiar, proyectar, sombras: grupoSombras,
    /** Píxeles que mide un carril a la altura del héroe. */
    get carril() { return W * CARRIL / ANCHO * min(1, ANCHO / 2 / (tan(camara.fov * PI / 360) * camara.aspect) / distancia); },
    get info() { return { ...r.info.render, programas: r.info.programs.length, geometrias: r.info.memory.geometries, porModelar: espera.length }; },
    soltar() {
      for (const g of grupos.values()) g.soltar(); fondo?.soltar(); silueta.soltar(); oculto.dispose(); estampas.soltar(); piso.soltar(); cielo.soltar(); cortinaGeo.dispose();
      for (const k in cortinas) for (const m of cortinas[k]) m.material.dispose(); material.dispose(); sombraMat.dispose(); r.dispose(); r.forceContextLoss();
    }
  };
}
