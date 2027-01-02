// Dibuja «Bastión» en 3D: un paisaje de casillas hexagonales visto desde arriba en diagonal.
import { WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, DirectionalLight, HemisphereLight, Fog, Vector3, Mesh, BufferGeometry, BufferAttribute, MeshLambertMaterial, ShaderMaterial, InstancedBufferGeometry, InstancedBufferAttribute, PlaneGeometry, NeutralToneMapping, PCFShadowMap, Color, DynamicDrawUsage } from '../../js/lib/three.min.js';
import { comunes, materialFigura, materialSombra, crearCopias } from '../../js/arte/materiales.js';
import { crearEstampas, CELDA, rgb } from '../../js/arte/sprites.js';
import { crearAzar } from '../../js/nucleo/azar.js';
import { LADO, ANCHO, FILA, COLS, FILAS, centro, clave, casillaEn, distancia } from './hex.js';
import { TORRES, NIVEL_MAX } from './balance.js';
import { crearSuelo, NIVEL_AGUA } from './terreno.js';
import { crearTramas } from './tramas.js';
import { ENEMIGO, HEROE, TORRE, BALA, PAISAJE, brazo, etapa, altoCabeza, marcaHex } from './modelos.js';

const { sin, cos, min, max, floor, hypot, atan2, random, PI, abs } = Math, TAU = PI * 2, CABECEO = 1.02, LEJOS = 2600;
export const TEMAS = {
  valle: { suelo: ['#8fbf55', '#84b54c', '#9ac95f'], lado: '#7a5a3c', camino: ['#d9b27c', '#d0a871', '#e0bb88'], losa: '#c39a66', colina: '#a9cf68', roca: '#9c958a', agua: '#4fa8d8', fuera: '#6f9f46', cielo: '#a9cfd8', luz: ['#fff0d0', 2.7], amb: ['#dff0ff', '#7d8a58', 1.5], contra: '#ffe2b0', bosque: ['roble', 'haya', 'arbusto', 'roca', 'tocon'], lejos: ['roble', 'roble', 'haya', 'roble', 'arbusto', 'monte'], chico: ['mata', 'flor', 'mata'], clima: null },
  cienaga: { suelo: ['#6f8563', '#677d5d', '#788e69'], lado: '#4a4348', camino: ['#a8937c', '#9d8972', '#b19c85'], losa: '#8a7765', colina: '#869a6c', roca: '#7d7a80', agua: '#3f7f7a', fuera: '#55694f', cielo: '#7f8f96', luz: ['#ffe3c0', 2.2], amb: ['#c9d9e8', '#5a5a60', 1.6], contra: '#b9e0d0', bosque: ['seco', 'sauce', 'hongo', 'lapida', 'seco2'], lejos: ['sauce', 'seco', 'sauce', 'seco2', 'hongo', 'sauce'], chico: ['matagris', 'juncos', 'matagris'], clima: 'niebla' },
  cumbres: { suelo: ['#e3ecf4', '#d8e3ee', '#edf3f9'], lado: '#6f7c94', camino: ['#a99f9c', '#9f9592', '#b3a9a5'], losa: '#8c8280', colina: '#f6fafd', roca: '#8590a5', agua: '#7cc4e6', fuera: '#c3d2e2', cielo: '#a8bfd8', luz: ['#fff3e0', 2.4], amb: ['#cfe2ff', '#8d98b0', 1.45], contra: '#cfe6ff', bosque: ['pino', 'abeto', 'nevada', 'hielo', 'hito'], lejos: ['pino', 'abeto', 'pino', 'pino', 'nevada', 'montenevado'], chico: ['hierbafria', 'hierbafria'], clima: 'nieve' }
};
const ALTO = { libre: 0, camino: -5, castillo: 0, colina: 15, agua: -9, bosque: 0 };
const C = { blanco: [1, 1, 1], negro: [0.05, 0.04, 0.08], oro: rgb('#ffd257'), fuego: rgb('#ff7a2e'), brasa: rgb('#ffc05a'), hielo: rgb('#8fe0ff'), veneno: rgb('#9be34a'), magia: rgb('#b58cff'), rojo: rgb('#ff4a48'), verde: rgb('#6fe06a'), polvo: rgb('#cbb694'), rayo: rgb('#bfe3ff'), rosa: rgb('#ff6bb0'), cian: rgb('#6fd6ff') };
const rebote = (k) => (k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2), giro = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;
const ALTURA = { trasgo: 42, lobo: 44, orco: 56, murcielago: 72, chaman: 58, esqueleto: 54, espectro: 56, caballero: 58, gargola: 96, troll: 84, ogro: 92, negro: 90, rey: 98, liche: 104, dragon: 120 };
const TAM = { troll: 0.9, ogro: 1, negro: 1, rey: 1.1, liche: 1.05, dragon: 1, lobo: 0.95 };

/** Barras de vida: todas en una sola orden de dibujo. */
function crearBarras(tope = 160) {
  const g = new InstancedBufferGeometry(); let n = 0; g.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const [lugar, dato] = ['lugar', 'dato'].map((k) => { const a = new InstancedBufferAttribute(new Float32Array(tope * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute(k, a); return a; });
  const m = new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'attribute vec4 lugar,dato; varying vec2 v; varying vec4 d; varying float w; void main(){ v=position.xy+.5; d=dato; w=lugar.w; vec4 p=viewMatrix*vec4(lugar.xyz,1.); p.xy+=position.xy*vec2(lugar.w,w>50.?9.:6.5); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec2 v; varying vec4 d; varying float w; void main(){ float h=w>50.?9.:6.5; vec2 q=v*vec2(w,h); float b=min(min(q.x,w-q.x),min(q.y,h-q.y)); vec3 c=b<1.4?vec3(.06,.05,.09):(q.x-1.4)/(w-2.8)<d.w?d.rgb*(.8+.35*v.y):vec3(.2,.17,.24); gl_FragColor=vec4(c,.95); }' });
  const malla = new Mesh(g, m); malla.frustumCulled = false; malla.renderOrder = 8;
  return { malla, vaciar() { n = 0; }, poner(x, y, z, ancho, parte, color) { if (n >= tope) return; lugar.array.set([x, y, z, ancho], n * 4); dato.array.set([...color, parte], n * 4); n++; }, listo() { g.instanceCount = n; malla.visible = n > 0; lugar.needsUpdate = dato.needsUpdate = true; }, soltar() { g.dispose(); m.dispose(); } };
}
function crearDisco() {
  const u = { color: { value: new Color('#fff') }, radio: { value: 100 }, lleno: { value: 0.14 } };
  const m = new ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; uniform float radio; void main(){ v=position.xy*2.*(radio+4.); gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,0.,-v.y,1.); }',
    fragmentShader: 'varying vec2 v; uniform vec3 color; uniform float radio,lleno; void main(){ float d=length(v); float b=smoothstep(2.6,1.2,abs(d-radio)); float a=d<radio?lleno*(.55+.6*pow(d/radio,3.)):0.; a=max(a,b*.9); if(a<.01) discard; gl_FragColor=vec4(color,a); }' });
  const malla = new Mesh(new PlaneGeometry(1, 1), m); malla.frustumCulled = false; malla.renderOrder = 3; malla.visible = false;
  return { malla, mostrar(x, y, z, radio, color = '#ffffff', lleno = 0.14) { malla.visible = true; malla.position.set(x, y, z); u.radio.value = radio; u.color.value.set(color).convertLinearToSRGB(); u.lleno.value = lleno; }, ocultar() { malla.visible = false; }, soltar() { malla.geometry.dispose(); m.dispose(); } };
}

export function crearDibujo(lienzo, pantalla) {
  const r = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  const escena = new Scene(), mini = new Scene(), camara = new PerspectiveCamera(20, 1, 400, 6000), camaraM = new OrthographicCamera(-1, 1, 1, -1, 1, 2000), niebla = new Fog('#fff', LEJOS + 250, LEJOS + 1500); escena.fog = niebla;
  const tramas = crearTramas(), material = materialFigura({ borde: 0.35, tramas }), sombraMat = materialSombra(), matSuelo = new MeshLambertMaterial({ vertexColors: true }), estampas = crearEstampas(), barras = crearBarras(), disco = crearDisco(), disco2 = crearDisco(), discosZona = [0, 1, 2].map(crearDisco);
  const luz = new DirectionalLight('#fff', 2.5), ambiente = new HemisphereLight('#fff', '#888', 1.5), luzM = new DirectionalLight('#fff2dc', 2.7); luzM.position.set(-0.6, 1, 1); mini.add(luzM, new HemisphereLight('#fff', '#8a8a9a', 1.7));
  luz.castShadow = true; luz.shadow.mapSize.set(1536, 1536); luz.shadow.bias = -0.0008; luz.shadow.normalBias = 1.4; luz.shadow.intensity = 0.62; Object.assign(luz.shadow.camera, { left: -480, right: 480, top: 620, bottom: -620, near: 10, far: 2400 }); luz.shadow.camera.updateProjectionMatrix();
  const medio = { x: ANCHO * (COLS - 0.5) / 2, z: FILA * (FILAS - 1) / 2 }; luz.target.position.set(medio.x, 0, medio.z); luz.position.set(medio.x - 420, 1000, medio.z + 260);
  escena.add(luz, luz.target, ambiente, disco.malla, disco2.malla, ...discosZona.map((d) => d.malla), barras.malla, estampas.mundo.malla, estampas.encima.malla, estampas.suelo.malla);
  let W = 1, H = 1, reloj = 0, temblor = 0, sombras = true, tema = null, terreno = null, tablero = null, batalla = null, suelo3 = null, margen = { arriba: 90, abajo: 150 };

  const grupos = new Map(), fijos = [];
  function grupo(k, crear, n = 8, sombra = false) { let g = grupos.get(k); if (!g) { g = crearCopias(crear(), material, sombra ? sombraMat : null, n).agregar(escena); g.sombra = sombra; g.malla.castShadow = sombra && sombras; g.malla.receiveShadow = false; grupos.set(k, g); } return g; }
  const de = {
    enemigo: (t) => grupo('e_' + t, ENEMIGO[t], 16), heroe: (h) => grupo('h_' + h, HEROE[h], 1, true),
    base: (t) => { const e = etapa(t.nivel); return grupo(`b_${t.tipo}${e}${t.rama || ''}`, () => TORRE.base(t.tipo, e, t.rama), 4, true); },
    cabeza: (t) => { const e = etapa(t.nivel); return grupo(`c_${t.tipo}${e}${t.rama || ''}`, () => TORRE.cabeza(t.tipo, e, t.rama), 4, true); },
    brazo: (t) => grupo(`z_${t.rama === 'brea'}`, () => brazo(1, t.rama), 4, true),
    bala: (k, c, l) => grupo(`q_${k}${c || ''}`, () => BALA[k](c, l), 24), cosa: (k, n = 4) => grupo('k_' + k, PAISAJE[k], n, true), marca: () => grupo('marca', marcaHex, 8)
  };
  const CHICOS = new Set(['mata', 'matagris', 'hierbafria', 'juncos', 'flor', 'nenufar']);
  const P = (fase = 0, marcha = 0, blanco = 0, deshace = 0, cabeceo = 0, rolido = 0) => ({ fase, marcha, blanco, deshace, cabeceo, rolido });

  /* ---------- Paisaje ---------- */
  function preparar(s) {
    batalla = s; tablero = s.tablero; const id = ['valle', 'cienaga', 'cumbres'][s.def.mundo]; tema = TEMAS[id]; const az = crearAzar(90 + s.nivel), uno = (l) => l[floor(az.n() * l.length)];
    for (const g of fijos) g.soltar(); fijos.length = 0; for (const [k, g] of grupos) { g.soltar(); grupos.delete(k); } limpiar();
    if (suelo3) { escena.remove(...suelo3.mallas); suelo3.soltar(); }
    const fino = pantalla.densidad >= 1.5 && (navigator.deviceMemory || 4) >= 4 ? 2 : 1.25, su = crearSuelo(s, id, crearAzar(400 + s.nivel), { fino, anis: min(4, r.capabilities.getMaxAnisotropy()) });
    const cosas = new Map(), asiento = [], RADIO = { roble: 24, haya: 20, arbusto: 13, roca: 20, tocon: 14, seco: 16, seco2: 16, sauce: 24, lapida: 14, hongo: 12, pino: 21, abeto: 21, nevada: 20, hielo: 16, hito: 14, monte: 52, montenevado: 52 };
    const pon = (k, x, y, z, g, e) => { if (!cosas.has(k)) cosas.set(k, []); cosas.get(k).push([x, y, z, g, e]); if (RADIO[k]) asiento.push([x, z, RADIO[k] * e, 0.34]); };
    for (let f = -7; f < FILAS + 7; f++) for (let c = -7; c < COLS + 7; c++) {
      const q = tablero.de(c, f), { x, z } = centro(c, f);
      if (q) {
        const y = ALTO[q.tipo]; q.y = y;
        if (q.tipo === 'camino') { if (az.n() < 0.5) { const a = az.n() * TAU, d = 24 + az.n() * 10; pon('piedrita', x + sin(a) * d, y, z + cos(a) * d, az.n() * 6, 0.7 + az.n() * 0.7); } }
        else if (q.tipo === 'agua') { if (id === 'cumbres') { if (az.n() < 0.3) pon('hielo', x + az.entre(-30, 30), -3, z + (az.n() < 0.5 ? -34 : 34), az.n() * 6, 0.5); } else { if (az.n() < 0.6) pon('nenufar', x - 6, NIVEL_AGUA - 0.4, z, az.n() * 6, 1); const a = az.n() * TAU; pon('juncos', x + sin(a) * 31, -2, z + cos(a) * 31, az.n() * 6, 0.75); } }
        else if (q.tipo === 'colina') { for (let i = 0; i < 2; i++) { const a = (i * 2.6 + az.n() * 2), d = 43 + az.n() * 4; pon('piedrita', x + sin(a) * d, -1, z + cos(a) * d, az.n() * 6, 1.6 + az.n() * 1.4); } }
        else if (q.tipo === 'bosque') { pon(uno(tema.bosque), x, y, z, az.n() * 6, 0.9 + az.n() * 0.2); if (az.n() < 0.6) { const a = az.n() * TAU; pon(tema.bosque[2], x + sin(a) * 20, y, z + cos(a) * 20, az.n() * 6, 0.55); } }
        else if (q.tipo === 'libre' && tema.chico.length && az.n() < 0.3) { const a = az.n() * TAU, d = 14 + az.n() * 14; pon(uno(tema.chico), x + sin(a) * d, y, z + cos(a) * d, az.n() * 6, 0.9); }
      } else {
        const lejos = max(-c, c - COLS + 1, (-f) * 0.9, (f - FILAS + 1) * 0.9), salida = s.caminos.some((p) => hypot(p.pts[0].x - x, p.pts[0].z - z) < 45); if (salida) continue;
        const k = lejos >= 3 && az.n() < 0.45 ? tema.lejos[5] : uno(tema.lejos.slice(0, 5)), al = (dx, dz) => [x + dx, su.altura(x + dx, z + dz) - 1, z + dz];
        if (az.n() < 0.88) pon(k, ...al((az.n() - 0.5) * 18, (az.n() - 0.5) * 18), az.n() * 6, (k.startsWith('monte') ? 0.8 : 0.95) + az.n() * 0.4);
        if (az.n() < 0.6 && !k.startsWith('monte')) pon(tema.lejos[0], ...al((az.n() - 0.5) * 50, (az.n() - 0.5) * 50), az.n() * 6, 0.6 + az.n() * 0.35);
      }
    }
    su.asentar(asiento); const ms = su.cerrar(matSuelo); suelo3 = { ...su, mallas: [ms.malla, ms.agua, ms.risco].filter(Boolean) }; escena.add(...suelo3.mallas); terreno = ms.malla;
    for (const [k, l] of cosas) { const g = crearCopias(k === 'piedrita' ? piedrita() : PAISAJE[k](), material, sombraMat, l.length).agregar(escena); g.sombra = k !== 'piedrita' && !CHICOS.has(k); g.malla.castShadow = g.sombra && sombras; g.malla.receiveShadow = false; g.lista = l; fijos.push(g); }
    const fin = tablero.caminos[0].at(-1), q = centro(...fin), cas = crearCopias(PAISAJE.castillo(), material, sombraMat, 1).agregar(escena); cas.sombra = true; cas.malla.castShadow = sombras; const prev = s.caminos[0].pts.at(-14); castillo = { x: q.x, z: q.z, giro: atan2(prev.x - q.x, prev.z - q.z) * 0.35, g: cas }; fijos.push(cas);
    const cue = crearCopias(PAISAJE.cueva(), material, sombraMat, s.caminos.length).agregar(escena); cue.sombra = true; cue.malla.castShadow = sombras; for (const p of s.caminos) cue.poner(p.pts[3].x, -4, p.pts[3].z - 6, 0, 0.95); cue.listo(); fijos.push(cue);
    luz.color.set(tema.luz[0]); luz.intensity = tema.luz[1]; ambiente.color.set(tema.amb[0]); ambiente.groundColor.set(tema.amb[1]); ambiente.intensity = tema.amb[2]; comunes.contra.value.set(tema.contra); niebla.color.set(tema.cielo);
    for (const o of new Set(s.oleadas.flat().map((g) => g.tipo))) de.enemigo(o); de.heroe(s.heroe.id); encuadrar(); r.compile(escena, camara);
  }
  function piedrita() { const g = PAISAJE.roca().clone(); g.scale(0.17, 0.13, 0.17); return g; }
  let castillo = null;
  const suelo = (x, z) => { const q = tablero.de(...casillaEn(x, z)); return q ? q.y : 0; };

  /* ---------- Efectos ---------- */
  const bits = [], ondas = [], rayos = [], textos = [], caidos = [];
  function limpiar() { for (const l of [bits, ondas, rayos, textos, caidos]) l.length = 0; temblor = 0; }
  function bit(celda, x, y, z, vx, vy, vz, tam, color, dura, { cae = 0, crece = 0, suma = 0, alfa = 1, gira = 0 } = {}) { if (bits.length < 420) bits.push({ celda, x, y, z, vx, vy, vz, tam, color, dura, t: 0, cae, crece, suma, alfa, giro: random() * 6, gira }); }
  function rocio(celda, x, y, z, n, v, tam, color, dura, op = {}) { for (let i = 0; i < n; i++) { const a = random() * TAU, q = v * (0.3 + random() * 0.7); bit(celda, x, y, z, cos(a) * q, (op.sube ?? 40) + random() * v * 0.6, sin(a) * q, tam * (0.6 + random() * 0.7), color, dura * (0.6 + random() * 0.6), op); } }
  const onda = (x, z, radio, color, dura = 0.45, y = 3) => ondas.push({ x, y, z, r: radio * ANCHO, color, dura, t: 0 });
  const numero = (n, x, y, z, tam, color, alfa = 1) => { const t = String(n), p = tam * 0.5; for (let i = 0; i < t.length; i++) { const d = t.charCodeAt(i) - 48; if (d >= 0 && d < 10) estampas.encima.poner(d, x, y, z, tam, color, alfa, 0, 0, (i - (t.length - 1) / 2) * p); } };
  function evento(e) {
    const { x, z } = e;
    switch (e.t) {
      case 'construye': case 'mejora': { const y = suelo(x, z); e.torre.nace = e.t === 'construye' ? 0 : 0.45; rocio(CELDA.humo, x, y + 6, z, 14, 90, 22, C.polvo, 0.5, { crece: 1.1, alfa: 0.7, sube: 10 }); if (e.t === 'mejora') { rocio(CELDA.estrella, x, y + 50, z, 12, 90, 12, C.oro, 0.8, { cae: 160, gira: 5 }); onda(x, z, 0.8, C.oro, 0.5, y + 3); } break; }
      case 'vende': rocio(CELDA.humo, x, 14, z, 16, 80, 24, C.polvo, 0.6, { crece: 1.2, alfa: 0.7 }); textos.push({ n: e.oro, x, y: 60, z, t: 0, color: C.oro }); break;
      case 'muere': { const o = e.e, y = o.def.vuela ? 40 : 16; caidos.push({ tipo: o.tipo, x: o.x, z: o.z, giro: o.giro, t: 0, vuela: o.def.vuela }); rocio(CELDA.humo, o.x, y, o.z, o.def.grande ? 16 : 5, o.def.grande ? 120 : 50, o.def.grande ? 30 : 16, [0.85, 0.82, 0.9], 0.45, { crece: 1, alfa: 0.7, sube: 20 }); if (e.oro) { textos.push({ n: e.oro, x: o.x, y: 54, z: o.z, t: 0, color: C.oro }); if (textos.length > 24) textos.shift(); } if (o.def.grande) { temblor = max(temblor, o.def.jefe ? 1 : 0.5); rocio(CELDA.estrella, o.x, 50, o.z, 22, 160, 15, C.oro, 1, { cae: 200, gira: 6 }); } break; }
      case 'estalla': { const c = e.rama === 'brea' || e.clase === 'bola' || e.clase === 'fuego' ? C.fuego : C.polvo, n = e.clase === 'trozo' ? 4 : 12; onda(x, z, e.radio * 0.55, c === C.fuego ? C.brasa : C.blanco, 0.35, -2); rocio(CELDA.humo, x, 6, z, n, 110 * e.radio, 24 * e.radio + 8, C.polvo, 0.45, { crece: 1, alfa: 0.75, sube: 24 }); if (c === C.fuego) { rocio(CELDA.brillo, x, 14, z, 12, 120, 34, C.fuego, 0.4, { suma: 1, sube: 60 }); bit(CELDA.brillo, x, 16, z, 0, 0, 0, 150 * e.radio, C.brasa, 0.22, { suma: 1 }); } if (e.rama === 'sismica') onda(x, z, e.radio, C.polvo, 0.55, -2); if (e.clase !== 'trozo') temblor = max(temblor, e.clase === 'bola' ? 0.35 : 0.12); break; }
      case 'hechizo': onda(x, z, e.radio * 0.6, C.rosa, 0.4, -2); rocio(CELDA.chispa, x, 22, z, 5, 60, 12, C.rosa, 0.5, { suma: 0.6 }); break;
      case 'rayo': rayos.push({ pts: e.pts, t: 0, semilla: random() * 99 }); { const p = e.pts.at(-1); bit(CELDA.brillo, p.x, p.alto + 8, p.z, 0, 0, 0, 70, C.rayo, 0.2, { suma: 1 }); } break;
      case 'tajo': bit(CELDA.chispa, x, 24, z, 0, 20, 0, 30, C.blanco, 0.16, { suma: 0.5, gira: 9 }); break;
      case 'remata': rocio(CELDA.chispa, x, 30, z, 8, 110, 18, C.rojo, 0.4, { suma: 0.6 }); break;
      case 'cura': onda(x, z, e.radio * 0.6, C.verde, 0.6, -2); break;
      case 'invoca': onda(x, z, 1, C.magia, 0.6, -2); rocio(CELDA.humo, x, 10, z, 14, 110, 26, C.magia, 0.6, { crece: 1, alfa: 0.6 }); break;
      case 'aliento': for (const o of e.a) for (let i = 0; i < 16; i++) { const k = i / 16; bit(CELDA.brillo, x + (o.x - x) * k, 66 - 20 * k, z + (o.z - z) * k, (random() - 0.5) * 30, 20, (random() - 0.5) * 30, 40 + k * 34, k < 0.4 ? C.brasa : C.fuego, 0.35 + k * 0.35, { suma: 1 }); } temblor = 0.5; break;
      case 'golpeCastillo': temblor = 0.7; rocio(CELDA.humo, castillo.x, 20, castillo.z, 12, 130, 28, C.polvo, 0.6, { crece: 1, alfa: 0.8 }); rocio(CELDA.chispa, castillo.x, 30, castillo.z, 8, 130, 18, C.rojo, 0.5); castillo.dano = 1; break;
      case 'orden': onda(x, z, 0.3, C.cian, 0.4, suelo(x, z) + 3); break;
      case 'revive': onda(x, z, 0.9, C.oro, 0.7); rocio(CELDA.estrella, x, 20, z, 14, 90, 13, C.oro, 0.9, { sube: 120, cae: 140 }); break;
      case 'cae': rocio(CELDA.humo, x, 16, z, 14, 90, 24, C.blanco, 0.7, { crece: 1, alfa: 0.7 }); temblor = 0.4; break;
      case 'finOleada': rocio(CELDA.estrella, castillo.x, 80, castillo.z, 16, 130, 14, C.oro, 1, { cae: 160, gira: 5 }); break;
      case 'habilidad': { const y = suelo(x, z) + 3; if (e.id === 'torbellino') { onda(x, z, e.radio * 0.62, C.blanco, 0.35, y); onda(x, z, e.radio * 0.4, C.cian, 0.3, y + 14); batalla.heroe.gira = 0.5; } if (e.id === 'muralla') { onda(x, z, e.radio * 0.6, C.oro, 0.5, y); temblor = 0.35; } if (e.id === 'nova') { onda(x, z, e.radio * 0.62, C.hielo, 0.5, y); rocio(CELDA.chispa, x, 20, z, 26, 260, 20, C.hielo, 0.6, { suma: 0.5, sube: 10 }); bit(CELDA.brillo, x, 20, z, 0, 0, 0, 330, C.hielo, 0.3, { suma: 1 }); } if (e.id === 'estandarte') { onda(x, z, e.radio * 0.6, C.oro, 0.8, y); temblor = 0.3; } break; }
    }
  }
  const vivos = (l, dt) => { let n = 0; for (const o of l) { o.t += dt; if (o.t < (o.dura ?? 0.9)) l[n++] = o; } l.length = n; };
  function efectos(s, dt) {
    const M = estampas.mundo, S = estampas.suelo; vivos(bits, dt); vivos(ondas, dt); for (const o of rayos) o.dura = 0.2; vivos(rayos, dt); for (const o of textos) o.dura = 0.8; vivos(textos, dt); for (const o of caidos) o.dura = 0.45; vivos(caidos, dt);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= b.cae * dt; b.vx *= 1 - dt * 2; b.vz *= 1 - dt * 2; b.giro += b.gira * dt; const k = b.t / b.dura; M.poner(b.celda, b.x, b.y, b.z, b.tam * (1 + b.crece * k), b.color, b.alfa * (1 - k * k), b.giro, b.suma); }
    for (const o of ondas) { const k = o.t / o.dura, q = 1 - (1 - k) ** 2; S.poner(CELDA.aro, o.x, o.y, o.z, o.r * (0.5 + q * 2.1), o.color, 1 - k); }
    for (const o of textos) { numero(o.n, o.x, o.y + 34 * (1 - (1 - o.t / 0.8) ** 2), o.z, 17, o.color, min(1, (0.8 - o.t) * 5)); }
    for (const o of caidos) { const k = o.t / 0.45; de.enemigo(o.tipo).poner(o.x, (o.vuela ? 26 * (1 - k * k) : -4), o.z, o.giro, (TAM[o.tipo] || 1) * 1.12, P(0, 0, 0.5 * (1 - k), k, -k * 1.1)); }
    for (const o of rayos) { const A = 1 - o.t / 0.2; for (let i = 1; i < o.pts.length; i++) { const a = o.pts[i - 1], b = o.pts[i], l = hypot(b.x - a.x, b.z - a.z, b.alto - a.alto), n = max(3, Math.ceil(l / 7)); for (let j = 0; j <= n; j++) { const k = j / n, w = sin(k * PI) * 11, ra = sin(o.semilla + floor(j / 2) * 7.3 + i) * w, rb = cos(o.semilla * 1.7 + floor(j / 2) * 5.1 + i) * w; M.poner(CELDA.brillo, a.x + (b.x - a.x) * k + ra, a.alto + (b.alto - a.alto) * k + rb * 0.5, a.z + (b.z - a.z) * k + rb, 17, C.rayo, A, 0, 1); } } }
    let nz = 0; const cerco = (z, y, color) => { const d = discosZona[nz++]; if (d) d.mostrar(z.x, y, z.z, z.radio * ANCHO, color, 0.16); }; for (const d of discosZona) d.ocultar();
    for (const z of s.zonas) {
      const k = min(1, z.t * 2, (z.dura - z.t) * 4), R = z.radio * ANCHO;
      if (z.id === 'brea') { S.poner(CELDA.humo, z.x, -2.5, z.z, R * 2.3, [0.1, 0.05, 0.05], 0.6 * k); S.poner(CELDA.brillo, z.x, -2, z.z, R * 2.6, C.fuego, 0.7 * k, 0, 1); for (let i = 0; i < 7; i++) { const a = i * 2.4, q = R * (0.2 + (i * 0.31) % 0.7), f = (reloj * 1.7 + i * 0.37) % 1; M.poner(CELDA.humo, z.x + sin(a) * q, 2 + f * 24, z.z + cos(a) * q, 20 * (1 - f * 0.7), f < 0.45 ? C.brasa : C.fuego, k * (1 - f), 0, 0.7); } }
      if (z.id === 'zarzas') { S.poner(CELDA.humo, z.x, -2, z.z, R * 2.4, [0.15, 0.25, 0.1], 0.5 * k); for (let i = 0; i < 10; i++) { const a = i * 2.4, q = R * (0.15 + (i * 0.29) % 0.8); de.cosa('zarza', 12).poner(z.x + sin(a) * q, suelo(z.x + sin(a) * q, z.z + cos(a) * q) + 1, z.z + cos(a) * q, i, k * 0.9); } }
      if (z.id === 'lluvia') { cerco(z, 2, '#c4ff8a'); for (let i = 0; i < 26; i++) { const c = (reloj * 2.6 + i * 0.137) % 1, v = floor(reloj * 2.6 + i * 0.137), a = (i * 2.4 + v * 1.3), q = R * Math.sqrt((i * 0.377 + v * 0.21) % 1), x = z.x + sin(a) * q, zz = z.z + cos(a) * q; if (z.t > 0.3) de.bala('flecha', '#b8ff8a').poner(x, 230 * (1 - c), zz, 0, 1.1, P(0, 0, 0, 0, PI / 2)); } }
      if (z.id === 'estandarte') { const y = suelo(z.x, z.z); de.cosa('estandarte').poner(z.x, y + (1 - min(1, (z.dura - z.t) * 5)) * 120, z.z, 0, 1); cerco(z, y + 2, '#ffd257'); }
    }
  }

  /* ---------- Lo que se mueve ---------- */
  function torres(s, dt) {
    for (const t of s.torres) {
      const y = tablero.de(t.c, t.f).y, e = etapa(t.nivel); t.nace = min(1, (t.nace ?? 1) + dt * 2.6); const k = rebote(t.nace), esc = [k, k * (2 - min(1, k)), k], alto = y + altoCabeza(t.tipo, e) * k, off = t.apagada > 0;
      t.gv = giro(t.gv ?? 0, t.giro, 1 - Math.exp(-dt * 12)); const px = P(reloj * 2 + t.id, 0, 0, 0);
      de.base(t).poner(t.x, y, t.z, 0, esc, px);
      if (t.tipo !== 'santuario') {
        const at = t.disparo; if (t.tipo === 'arqueros') de.cabeza(t).poner(t.x, alto, t.z, t.gv, 0.86 * k, P(reloj * 2 + t.id, at * 0.25)); else if (t.tipo === 'magos') de.cabeza(t).poner(t.x, alto - 4 + at * 5, t.z, reloj * 1.2 + t.id, k * (1 + at * 0.25), px);
        else de.cabeza(t).poner(t.x - (t.tipo === 'ballesta' ? sin(t.gv) * at * 6 : 0), alto, t.z - (t.tipo === 'ballesta' ? cos(t.gv) * at * 6 : 0), t.gv, k * (t.tipo === 'catapulta' ? 0.95 : 0.9), px);
        if (t.tipo === 'catapulta') brazoEn(t, alto, at, k);
        if (t.tipo === 'magos') estampas.mundo.poner(CELDA.brillo, t.x, alto + 8, t.z, 46 + at * 50, t.rama ? rgb(TORRES.magos.ramas[t.rama].color) : C.magia, 0.5 + at * 0.4, 0, 1);
      } else estampas.mundo.poner(CELDA.brillo, t.x, y + 24, t.z, 56 + sin(reloj * 2 + t.id) * 6, t.rama ? rgb(TORRES.santuario.ramas[t.rama].color) : C.brasa, 0.55, 0, 1);
      if (off) for (let i = 0; i < 3; i++) { const f = (reloj * 0.8 + i / 3) % 1; estampas.mundo.poner(CELDA.humo, t.x + sin(i * 2.1) * 10, alto + f * 40, t.z + cos(i * 2.1) * 10, 26 + f * 20, [0.15, 0.13, 0.16], 0.8 * (1 - f)); }
      // el nivel, al pie de cada torre: dorado si alcanza el oro para subirla
      numero(t.nivel, t.x + 22, y + 12, t.z + 24, 27, t.nivel >= NIVEL_MAX ? C.cian : s.oro >= s.costo(t.tipo, t.nivel + 1) ? C.oro : C.blanco, t.nace);
      if (!sombras) estampas.suelo.poner(CELDA.humo, t.x + 8, y + 1.5, t.z - 4, 84, C.negro, 0.4);
    }
  }
  /** El brazo gira en vertical según hacia dónde apunta la catapulta: se arma la matriz a mano. */
  function brazoEn(t, y, at, k) {
    const g = de.brazo(t); g.poner(t.x, y + 22 * k, t.z, 0, 1); const o = contar(g) * 16, m = g.malla.instanceMatrix.array, q = at > 0 ? 0.3 - 2 * (1 - at) : -1.7, e = 0.95 * k, c = cos(q) * e, s = sin(q) * e, cy = cos(t.gv), sy = sin(t.gv);
    m[o] = cy * e; m[o + 1] = 0; m[o + 2] = -sy * e; m[o + 4] = sy * s; m[o + 5] = c; m[o + 6] = cy * s; m[o + 8] = sy * c; m[o + 9] = -s; m[o + 10] = cy * c;
  }
  const cuenta = new Map(), contar = (g) => { const n = cuenta.get(g) || 0; cuenta.set(g, n + 1); return n; };
  function enemigos(s, dt) {
    for (const e of s.enemigos) {
      const D = e.def, k = (TAM[e.tipo] || 1) * 1.12, v = D.vuela ? 30 + sin(reloj * 3 + e.fase) * 5 : 0, quieto = e.quieto > 0, anda = !quieto && !e.freno; if (anda) e.fase += dt * D.vel * (1 - (e.lentoT > 0 ? e.lento : 0)) * 13 / (k > 0.95 && D.grande ? 1.7 : 1) ; else if (e.freno) e.fase += dt * 9;
      e.gv = giro(e.gv ?? e.giro, e.giro, 1 - Math.exp(-dt * 9)); const y = -4 + v, blanco = min(0.75, e.blanco * 0.35);
      de.enemigo(e.tipo).poner(e.x, y, e.z, e.gv, k, P(e.fase, anda ? 0.8 : e.freno ? 0.35 : 0, blanco, 0, e.freno ? (e.ataca || 0) * 0.25 : 0)); estampas.suelo.poner(CELDA.humo, e.x + 3, -2.6, e.z - 1, (D.grande ? 92 : 44) * (e.tipo === 'dragon' ? 1.7 : 1), C.negro, D.vuela ? 0.3 : 0.45);
      const alto = ALTURA[e.tipo] * 1.1 + v * (D.vuela ? 0 : 1) + (D.vuela ? 0 : 0);
      if (e.vida < e.total || D.grande) barras.poner(e.x, alto, e.z, D.jefe ? 96 : D.grande ? 58 : 30, max(0, e.vida / e.total), D.jefe ? C.rojo : D.campeon ? C.fuego : e.maldito && e.malditoT > 0 ? C.rosa : C.verde);
      if (D.jefe || D.campeon) estampas.suelo.poner(CELDA.aro, e.x, -2, e.z, (D.jefe ? 130 : 96) + sin(reloj * 5) * 5, D.jefe ? C.rojo : C.fuego, 0.55);
      const M = estampas.mundo, f = (reloj * 1.6 + e.id * 0.31) % 1, my = y + 16;
      if (e.quemaT > 0) { M.poner(CELDA.humo, e.x + sin(e.id + floor(reloj * 1.6)) * 7, my + f * 26, e.z + 4, 19 * (1 - f * 0.6), f < 0.4 ? C.brasa : C.fuego, 1 - f, 0, 0.7); M.poner(CELDA.brillo, e.x, my, e.z, 46, C.fuego, 0.5, 0, 1); }
      if (e.venenoT > 0) M.poner(CELDA.burbuja, e.x + sin(e.id * 3 + floor(reloj * 1.6)) * 9, my + 8 + f * 26, e.z + 3, 11 + e.venenoN, C.veneno, 1 - f);
      if (e.lentoT > 0 && e.lento > 0.1) estampas.suelo.poner(CELDA.brillo, e.x, -2, e.z, 62, C.hielo, 0.75, 0, 0.5);
      if (e.malditoT > 0) M.poner(CELDA.chispa, e.x, alto - 2, e.z, 15, C.rosa, 0.9, reloj * 2, 0.4);
      if (quieto) { if (e.hielo) { M.poner(CELDA.brillo, e.x, my + 4, e.z, D.grande ? 130 : 66, C.hielo, 0.9, 0, 0.6); } else for (let i = 0; i < 2; i++) { const a = reloj * 6 + i * PI; M.poner(CELDA.estrella, e.x + sin(a) * 11, alto - 6, e.z + cos(a) * 7, 10, C.oro, 1, a); } }
    }
  }
  function heroe(s, dt) {
    const h = s.heroe; h.yv = (h.yv ?? 0) + (suelo(h.x, h.z) - (h.yv ?? 0)) * min(1, dt * 12); h.fase = (h.fase || 0) + dt * (h.marcha * 11 + 0.1); h.gira = max(0, (h.gira || 0) - dt); h.gv = giro(h.gv ?? 0, h.giro, 1 - Math.exp(-dt * 12)); const y = h.yv + 0.5;
    if (h.caido > 0) { de.heroe(h.id).poner(h.x, y, h.z, h.gv, 0.95, P(0, 0, 0, 0.55, -1.35)); return; }
    const at = h.golpe; de.heroe(h.id).poner(h.x, y, h.z, h.gv + (h.gira > 0 ? h.gira * 25 : 0), 1.12, P(h.fase, h.marcha, 0, 0, 0.18 * at * cos(h.gv), h.def.cuerpo ? -0.25 * at : 0)); if (!sombras) estampas.suelo.poner(CELDA.humo, h.x + 4, y + 1, h.z, 54, C.negro, 0.45);
    estampas.suelo.poner(CELDA.aro, h.x, y + 2, h.z, 58 + sin(reloj * 4) * 2, C.cian, 0.95); estampas.suelo.poner(CELDA.brillo, h.x, y + 1.6, h.z, 76, C.cian, 0.35, 0, 1);
    barras.poner(h.x, 73 + y, h.z, 44, h.vida / h.total, C.cian);
    if (h.invulnerable > 0) { estampas.mundo.poner(CELDA.burbuja, h.x, y + 26, h.z, 84 + sin(reloj * 8) * 3, C.oro, min(0.8, h.invulnerable)); }
    if (h.ruta.length) { const p = h.ruta.at(-1); estampas.suelo.poner(CELDA.aro, p.x, suelo(p.x, p.z) + 3, p.z, 34 + sin(reloj * 10) * 4, C.cian, 0.9); }
  }
  const TINTE = { fuego: ['#ffb04a', C.fuego], hielo: ['#bfeaff', C.hielo], veneno: ['#b6ff6a', C.veneno] };
  function balas(s) {
    const M = estampas.mundo;
    for (const b of s.balas) {
      if (b.retraso > 0) continue; const ra = b.datos?.rama;
      if (b.clase === 'flecha') { const t = TINTE[ra]; de.bala('flecha', t ? t[0] : b.color || '#dfe7ef', t || b.color ? 0.8 : 0).poner(b.px, b.py, b.pz, b.giro, 1.1); if (t) M.poner(CELDA.brillo, b.px, b.py, b.pz, 30, t[1], 0.9, 0, 1); }
      else if (b.clase === 'virote') { de.bala('virote').poner(b.px, b.py, b.pz, b.giro, 1.1); M.poner(CELDA.brillo, b.px, b.py, b.pz, 26, ra ? rgb(TORRES.ballesta.ramas[ra].color) : C.blanco, 0.45, 0, 1); }
      else if (b.clase === 'roca') { de.bala('roca').poner(b.px, b.py, b.pz, b.t * 9, 1, P(0, 0, 0, 0, b.t * 7)); if (ra === 'brea') { M.poner(CELDA.brillo, b.px, b.py, b.pz, 56, C.fuego, 1, 0, 1); M.poner(CELDA.humo, b.px, b.py + 5, b.pz, 20, C.brasa, 0.8, 0, 0.8); } }
      else if (b.clase === 'trozo') de.bala('trozo').poner(b.px, b.py, b.pz, b.t * 12, 1);
      else if (b.clase === 'bola') { M.poner(CELDA.brillo, b.px, b.py, b.pz, 90, C.fuego, 1, 0, 1); M.poner(CELDA.humo, b.px, b.py, b.pz, 30, C.brasa, 1, 0, 0.6); bit(CELDA.humo, b.px, b.py, b.pz, 0, 10, 0, 20, C.fuego, 0.3, { suma: 0.7 }); }
      else { const c = ra ? rgb(TORRES.magos.ramas[ra].color) : b.color ? rgb(b.color) : C.magia, k = 1 + ((b.fuerza || 1) - 1) * 0.35; M.poner(CELDA.brillo, b.px, b.py, b.pz, 50 * k, c, 1, 0, 1); M.poner(CELDA.humo, b.px, b.py, b.pz, 13 * k, C.blanco, 1); if (random() < 0.5) bit(CELDA.brillo, b.px, b.py, b.pz, 0, 0, 0, 24 * k, c, 0.25, { suma: 1 }); }
    }
  }
  const LUCIERNAGA = rgb('#e8ff8a'), copos = Array.from({ length: 70 }, (_, i) => ({ x: (i * 137.5) % 760 - 100, z: (i * 91.3) % 1100 - 120, f: (i * 0.618) % 1, v: 0.05 + (i % 7) * 0.008 }));
  function clima() {
    if (tema.clima === 'nieve') for (const c of copos) { const k = (reloj * c.v + c.f) % 1; estampas.mundo.poner(CELDA.humo, c.x + sin(reloj + c.f * 9) * 16 + k * 60, 260 * (1 - k), c.z, 6, C.blanco, 0.9 * min(1, k * 6)); }
    if (tema.clima === 'niebla') for (let i = 0; i < 26; i++) { const c = copos[i], k = sin(reloj * (0.5 + c.v) * 2 + c.f * 40); if (k > 0) estampas.mundo.poner(CELDA.brillo, c.x + sin(reloj * 0.4 + i) * 26, 22 + sin(reloj * 0.7 + i * 2) * 12, c.z + cos(reloj * 0.3 + i * 1.7) * 22, 17, LUCIERNAGA, k, 0, 1); }
    if (tema.clima === 'niebla') for (let i = 0; i < 9; i++) { const c = copos[i * 3], x = ((c.x + reloj * 9 + 300) % 1100) - 250; estampas.encima.poner(CELDA.humo, x, 30, c.z, 330, [0.8, 0.9, 0.88], 0.11); }
  }

  /** ver: lo que marca la pantalla de juego: { casilla, alcance: [x, z, radio, color], fantasma: { tipo, c, f }, apunta: [x, z, radio], tira: [x, z] } */
  /** Entre oleadas, puntos que avanzan por cada camino: se ve por dónde vendrán. */
  function rutas(s) {
    s.caminos.forEach((c, i) => { const n = c.pts.length, sep = 15, color = [C.rojo, C.fuego, C.rosa][i]; for (let k = max(0, reloj * 16) % sep; k < n; k += sep) { const p = c.pts[floor(k)]; estampas.suelo.poner(CELDA.humo, p.x, -2.5, p.z, 19, color, 0.85 * min(1, k / 20, (n - k) / 12)); } });
  }
  function dibujar(s, dt, ver = {}) {
    if (!tema) return; reloj += dt; comunes.reloj.value = reloj; suelo3.reloj.value = reloj; temblor = max(0, temblor - dt * 1.6); castillo.dano = max(0, (castillo.dano || 0) - dt * 3);
    for (const g of grupos.values()) g.vaciar(); cuenta.clear(); estampas.mundo.vaciar(); estampas.encima.vaciar(); estampas.suelo.vaciar(); barras.vaciar();
    castillo.g.vaciar(); castillo.g.poner(castillo.x, 0, castillo.z, castillo.giro, 0.98, P(0, 0, castillo.dano * 0.4)); castillo.g.listo();
    if (s) { torres(s, dt); enemigos(s, dt); heroe(s, dt); balas(s); efectos(s, dt); clima(); }
    if (s && (s.estado === 'preparando' || s.estado === 'pausa')) rutas(s);
    disco.ocultar(); disco2.ocultar();
    if (ver.casilla) { const q = tablero.de(...ver.casilla); if (q) { const k = 1 + sin(performance.now() / 160) * 0.02; de.marca().poner(q.x, q.y + 2.2, q.z, 0, [k, 1, k]); } }
    if (ver.fantasma) { const { tipo, c, f } = ver.fantasma, q = tablero.de(c, f), t = { tipo, nivel: 1, rama: null }; de.base(t).poner(q.x, q.y, q.z, 0, 1, P(0, 0, 0.1, 0.26)); if (tipo !== 'santuario') de.cabeza(t).poner(q.x, q.y + altoCabeza(tipo, 1) * 1, q.z, 0.4, 0.88, P(0, 0, 0.1, 0.26)); }
    if (ver.alcance) disco.mostrar(ver.alcance[0], ver.alcance[3] ?? 1, ver.alcance[1], ver.alcance[2] * ANCHO, ver.alcance[4] || '#ffffff');
    if (ver.apunta) disco2.mostrar(ver.apunta[0], 1, ver.apunta[1], ver.apunta[2] * ANCHO, '#6fd6ff', 0.3);
    if (ver.tira && s) { const h = s.heroe, n = 12; for (let i = 1; i < n; i++) { const k = (i + (reloj * 3) % 1) / n; estampas.suelo.poner(CELDA.humo, h.x + (ver.tira[0] - h.x) * k, 17, h.z + (ver.tira[1] - h.z) * k, 11, C.cian, 0.9); } disco2.mostrar(ver.tira[0], 1, ver.tira[1], 22, '#6fd6ff', 0.4); }
    for (const g of grupos.values()) g.listo(); estampas.mundo.listo(); estampas.encima.listo(); estampas.suelo.listo(); barras.listo();
    const t = temblor * temblor * 9; camara.position.set(pos.x + (random() - 0.5) * t, pos.y + (random() - 0.5) * t, pos.z); r.setClearColor(niebla.color, 1); r.render(escena, camara);
  }

  /* ---------- Cámara ---------- */
  const pos = new Vector3(), v = new Vector3();
  /** Aleja la cámara lo justo para que el tablero quepa entre el marcador de arriba y los botones de abajo. */
  function encuadrar(m) {
    if (m) margen = m; camara.aspect = W / H; const alto = max(80, H - margen.arriba - margen.abajo), esquinas = [[-ANCHO * 0.48, -LADO * 1.5], [ANCHO * (COLS - 0.02), -LADO * 1.5], [-ANCHO * 0.48, FILA * (FILAS - 1) + LADO * 0.8], [ANCHO * (COLS - 0.02), FILA * (FILAS - 1) + LADO * 0.8]];
    camara.clearViewOffset(); let a = 4, b = 60, caja;
    const medir = (fov) => { camara.fov = fov; camara.updateProjectionMatrix(); camara.position.set(medio.x, sin(CABECEO) * LEJOS, medio.z + cos(CABECEO) * LEJOS); camara.lookAt(medio.x, 0, medio.z); camara.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const [x, z] of esquinas) { v.set(x, 0, z).project(camara); x0 = min(x0, v.x); x1 = max(x1, v.x); y0 = min(y0, v.y); y1 = max(y1, v.y); } return caja = [(x1 - x0) / 2 * W, (y1 - y0) / 2 * H, (y0 + y1) / 2]; };
    for (let i = 0; i < 24; i++) { const f = (a + b) / 2, [w, h] = medir(f); if (w > W - 4 || h > alto) a = f; else b = f; } medir(b);
    const cy = H / 2 - caja[2] * H / 2, meta = margen.arriba + alto / 2; camara.setViewOffset(W, H, 0, cy - meta, W, H); camara.updateProjectionMatrix(); pos.copy(camara.position); llenarFijos();
  }
  function medir() { W = pantalla.ancho; H = pantalla.alto; r.setPixelRatio(pantalla.densidad); r.setSize(W, H, false); encuadrar(); }
  /** Adornos: solo los que caben en la pantalla; afuera hay cientos de árboles que nadie ve. */
  function llenarFijos() {
    camara.position.copy(pos); camara.updateMatrixWorld(); for (const g of fijos) if (g.lista) { g.vaciar(); for (const o of g.lista) { const m = 70 * o[4]; v.set(o[0] + (o[0] < medio.x ? m : -m), o[1], o[2]).project(camara); if (abs(v.x) > 1) continue; v.set(o[0], o[1], o[2] - 20).project(camara); if (v.y > 1.02) continue; v.set(o[0], o[1] + 1.4 * m, o[2]).project(camara); if (v.y < -1) continue; g.poner(...o); } g.listo(); }
  }
  /** Punto del suelo bajo un píxel del lienzo. */
  function alSuelo(px, py, y = 0) { camara.position.copy(pos); camara.updateMatrixWorld(); v.set(px / W * 2 - 1, 1 - py / H * 2, 0.5).unproject(camara).sub(pos); const k = (y - pos.y) / v.y; return { x: pos.x + v.x * k, z: pos.z + v.z * k }; }
  /** Casilla bajo un píxel; tiene en cuenta que las colinas son más altas. */
  function casillaBajo(px, py) { const a = alSuelo(px, py, ALTO.colina), q = tablero.de(...casillaEn(a.x, a.z)); if (q?.tipo === 'colina') return q; const b = alSuelo(px, py, 0); return tablero.de(...casillaEn(b.x, b.z)); }
  function aPantalla(x, y, z) { v.set(x, y, z).project(camara); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

  /** Retratos de torres, héroes y enemigos para el HTML. */
  function retrato(partes, n = 160, { giro: g0 = 0.35, sube = 0.42, cerca = 1 } = {}) {
    const l = document.createElement('canvas'), c = l.getContext('2d'); l.width = l.height = n; const d = r.getPixelRatio(), lado = min(n, floor(min(lienzo.width, lienzo.height))), gs = []; let y1 = 0, rad = 0;
    for (const [geo, y = 0, e = 1] of partes) { const g = crearCopias(geo, material, null, 1).agregar(mini); g.poner(0, y, 0, g0, e, P(0.6, 0.12)); g.listo(); gs.push(g); const b = geo.boundingBox; y1 = max(y1, y + b.max.y * e); rad = max(rad, min(b.max.x - b.min.x, 110) * e / 2, 0); }
    const a = max(y1 * 0.56, rad * 1.04) / cerca, cy = cerca > 1 ? y1 - a * 0.86 : y1 / 2; camaraM.left = camaraM.bottom = -a; camaraM.right = camaraM.top = a; camaraM.position.set(0, cy + sin(sube) * 700, cos(sube) * 700); camaraM.lookAt(0, cy, 0); camaraM.updateProjectionMatrix(); camaraM.updateMatrixWorld();
    r.setClearColor('#000000', 0); r.setViewport(0, 0, lado / d, lado / d); r.setScissor(0, 0, lado / d, lado / d); r.setScissorTest(true); r.clear(); r.render(mini, camaraM); c.drawImage(lienzo, 0, lienzo.height - lado, lado, lado, 0, 0, n, n); for (const g of gs) g.soltar(); r.setScissorTest(false); r.setViewport(0, 0, W, H); return l.toDataURL();
  }
  const fotos = new Map(), foto = (k, f) => { if (!fotos.has(k)) fotos.set(k, f()); return fotos.get(k); };
  const retratos = {
    torre: (tipo, nivel = 1, rama = null) => { const e = etapa(nivel); return foto(`t${tipo}${e}${rama}`, () => { const p = [[TORRE.base(tipo, e, rama)]]; if (tipo !== 'santuario') p.push([TORRE.cabeza(tipo, e, rama), altoCabeza(tipo, e), 0.88]); if (tipo === 'catapulta') p.push([brazo(e, rama), altoCabeza(tipo, e) + 22, 0.9]); return retrato(p); }); },
    heroe: (h) => foto('h' + h, () => retrato([[HEROE[h]()]], 200, { cerca: 1.75, sube: 0.12 })), cuerpo: (h) => foto('hc' + h, () => retrato([[HEROE[h]()]], 320, { sube: 0.15 })), enemigo: (e) => foto('e' + e, () => retrato([[ENEMIGO[e]()]], 120, { sube: 0.2 }))
  };
  function ponerSombras(si) { if (sombras === si) return; sombras = si; luz.castShadow = si; for (const g of [...grupos.values(), ...fijos]) g.malla.castShadow = si && g.sombra; }
  medir();
  return { medir, preparar, dibujar, evento, limpiar, encuadrar, alSuelo, casillaBajo, aPantalla, retratos, sombras: ponerSombras, get info() { return { ...r.info.render, programas: r.info.programs.length, geometrias: r.info.memory.geometries }; },
    soltar() { for (const g of [...grupos.values(), ...fijos]) g.soltar(); suelo3?.soltar(); matSuelo.dispose(); estampas.soltar(); barras.soltar(); disco.soltar(); disco2.soltar(); for (const d of discosZona) d.soltar(); material.dispose(); tramas.dispose(); sombraMat.dispose(); r.dispose(); r.forceContextLoss(); } };
}
