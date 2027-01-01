// El mundo en ruinas: suelo con calles, dónde va cada adorno y el paisaje de la portada.
import { MeshLambertMaterial, Vector3, PlaneGeometry, Mesh, CanvasTexture, RepeatWrapping, NoColorSpace, ShaderMaterial } from '../lib/three.min.js';
import { modelo, tono } from './modelar.js';
import { TEMAS } from './mundos.js';

const mod = (a, b) => ((a % b) + b) % b;
/** Azar fijo por casilla: el mundo es infinito y siempre igual. */
export const azarDe = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const CALLE = 760, MEDIA = 46;
export const CASILLA = 118, CASILLITA = 52;
const enCalle = (v, extra = 22) => Math.abs(mod(v, CALLE) - CALLE / 2) < MEDIA + extra;

let tema = TEMAS[0];
/** Cambia el reparto de adornos al de otro mundo. */
export function usarTema(t) { tema = t; guardados.clear(); }
const guardados = new Map();
/** Adorno de una casilla o null: { x, y, o, giro, e }. */
export function adornoEn(i, j) {
  const k = i * 100003 + j;
  let a = guardados.get(k);
  if (a !== undefined) return a;
  if (guardados.size > 3000) guardados.clear();
  a = null;
  if (azarDe(i, j, 4) <= 0.5 && (i || j)) {
    const x = (i + 0.15 + azarDe(i, j, 5) * 0.7) * CASILLA, y = (j + 0.15 + azarDe(i, j, 6) * 0.7) * CASILLA, pista = enCalle(x) || enCalle(y);
    if (!pista || azarDe(i, j, 8) <= 0.42) {
      const l = pista ? tema.pista : tema.campo, o = l[Math.floor(azarDe(i, j, 7) * l.length)];
      a = { x, y, o, giro: o === 'ruina' || o === 'poste' ? azarDe(i, j, 9) * 0.9 - 0.45 : azarDe(i, j, 9) * 6.28, e: 1.05 + azarDe(i, j, 10) * 0.35 };
    }
  }
  guardados.set(k, a);
  return a;
}
export function menudenciaEn(i, j) {
  if (azarDe(i, j, 21) > 0.5) return null;
  const l = tema.chicos, x = (i + azarDe(i, j, 22)) * CASILLITA, y = (j + azarDe(i, j, 23)) * CASILLITA, pista = enCalle(x, 14) || enCalle(y, 14), q = azarDe(i, j, 24);
  return { x, y, o: pista ? l[Math.floor(q * l.length)] : q < 0.7 ? tema.mata : l[Math.floor((q - 0.7) / 0.3 * l.length * 0.999)], giro: azarDe(i, j, 25) * 6.28, e: 0.8 + azarDe(i, j, 26) * 0.7 };
}

/* ---------- Suelo ---------- */
/** Textura que se repite: r manchas, g grano, b grietas. */
export function texturaSuelo() {
  const n = 256, l = document.createElement('canvas'), c = l.getContext('2d'), im = c.createImageData(n, n), d = im.data; l.width = l.height = n;
  const ruido = (x, y, p, k) => { const u = x / n * p, v = y / n * p, i = Math.floor(u), j = Math.floor(v), s = (t) => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j), h = (q, w) => azarDe(mod(q, p), mod(w, p), k); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  const celdas = Array.from({ length: 26 }, (_, i) => [azarDe(i, 1, 51) * n, azarDe(i, 2, 52) * n]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4, tx = x + (ruido(x, y, 16, 71) - 0.5) * 14, ty = y + (ruido(x, y, 16, 72) - 0.5) * 14;
    d[i] = 255 * (ruido(x, y, 4, 61) * 0.5 + ruido(x, y, 9, 62) * 0.3 + ruido(x, y, 22, 63) * 0.2); d[i + 1] = 255 * (ruido(x, y, 64, 64) * 0.6 + azarDe(x, y, 65) * 0.4);
    let a = 1e9, b = 1e9; for (const [p, q] of celdas) { let u = Math.abs(tx - p), v = Math.abs(ty - q); u = Math.min(u, Math.abs(n - u)); v = Math.min(v, Math.abs(n - v)); const w = Math.hypot(u, v); if (w < a) { b = a; a = w; } else if (w < b) b = w; }
    d[i + 2] = 255 * Math.max(0, 1 - (b - a) / 2.2) * (ruido(x, y, 7, 73) > 0.42 ? 1 : 0.15); d[i + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  const t = new CanvasTexture(l); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = NoColorSpace; t.anisotropy = 4; return t;
}
/** Plano que sigue al jugador; el dibujo depende del lugar del mundo, así que parece infinito. libre: sin calles (portada). */
export function crearSuelo() {
  const tex = { value: texturaSuelo() }, tinta = Object.fromEntries(Object.entries(TEMAS[0].suelo).map(([k, v]) => [k, { value: Array.isArray(v) ? new Vector3(...v) : v }])), m = new MeshLambertMaterial({ color: '#ffffff' });
  m.onBeforeCompile = (s) => {
    s.uniforms.tex = tex; Object.assign(s.uniforms, tinta);
    s.vertexShader = 'varying vec2 vMundo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMundo=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader = 'varying vec2 vMundo; uniform sampler2D tex; uniform vec3 tierra1,tierra2,mancha,vereda,borde,pista,raya,cebra,brasa; uniform float tapa; vec3 ardor;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      vec2 p=vMundo; vec3 a=texture2D(tex,p/610.).rgb,b=texture2D(tex,p/170.).rgb,g=texture2D(tex,p/74.).rgb;
      vec3 c=mix(tierra1,tierra2,smoothstep(.25,.75,a.r*.6+b.r*.4));
      c=mix(c,mancha,smoothstep(.54,.7,a.r+(b.r-.5)*.35)*.75);
      c*=.82+.36*g.g; c*=1.-.27*b.b; ardor=brasa*smoothstep(.35,.9,b.b)*smoothstep(.34,.6,a.g*.3+a.r*.7);
      vec2 q=abs(mod(p,${CALLE}.)-${CALLE / 2}.); float d=min(q.x,q.y), w=.9;
      float largo=q.x<q.y?p.y:p.x, ancho=q.x<q.y?p.x:p.y, otro=max(q.x,q.y);
      vec3 acera=vereda*(.8+.4*g.g)*(1.-.5*b.b); float junta=abs(mod(largo,26.)-13.); acera*=1.-.4*smoothstep(12.,12.8,junta);
      acera=mix(acera,borde,1.-smoothstep(48.6,49.6,d)); acera*=mix(.55,1.,smoothstep(46.4,47.6,d));
      c=mix(c*.72,c,smoothstep(62.,68.,d)); ardor*=smoothstep(60.,64.,d); c=mix(acera,c,smoothstep(62.-w,62.+w,d+(b.r-.5)*5.));
      vec3 tierra=mix(tierra1,tierra2,.35+.5*b.r)*(.82+.36*g.g); vec3 via=pista*(.72+.6*g.g)+.03*b.r; via*=1.-.6*b.b;
      float gasto=smoothstep(.2,.55,g.r+(b.g-.5)*.4);
      float linea=(1.-smoothstep(1.7,2.5,d))*step(mod(largo,48.),26.)*step(74.,otro);
      float paso=step(54.,otro)*step(otro,72.)*step(mod(ancho+4.,16.),8.5)*step(d,42.);
      via=mix(via,raya,linea*gasto); via=mix(via,cebra,paso*gasto);
      via=mix(via,tierra*.92,smoothstep(.66-tapa,.74-tapa,a.r*.5+b.r*.5));
      c=mix(via,c,smoothstep(47.-w,47.+w,d));
      diffuseColor.rgb=c*1.5;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=ardor;');
  };
  const malla = new Mesh(new PlaneGeometry(1, 1, 6, 10), m); malla.rotation.x = -Math.PI / 2; malla.receiveShadow = true;
  return { malla, pintar(t) { for (const [k, v] of Object.entries(t.suelo)) { if (Array.isArray(v)) tinta[k].value.set(...v); else tinta[k].value = v; } }, medir(w, h) { malla.scale.set(w, h, 1); }, soltar() { malla.geometry.dispose(); m.dispose(); tex.value.dispose(); } };
}

/* ---------- Portada ---------- */
/** Horizonte de la portada según el mundo, en una sola pieza: [figura, color lejano, medio y cercano, punta]. */
export function paisaje([figura, lejos, medio, cerca, punta]) {
  const m = modelo({ detalle: 0.5 }); let k = 0; const az = () => azarDe(++k, 7, 90);
  const cuadro = (col, x, y, z, w, h) => m.rejilla(1, 1, (u, v) => [x + (u - 0.5) * w, y + (0.5 - v) * h, z], col, { abierta: true, frente: [0, 0, 1] });
  m.acabado(0, 0.05);
  if (figura !== 'ciudad') {
    for (const [z, n, paso, alto, col] of [[-560, 11, 100, 250, lejos], [-420, 9, 92, 165, medio], [-300, 9, 84, 88, cerca]]) for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * paso + (az() - 0.5) * 30, h = alto * (0.5 + az() * 0.55) * (z === -300 && Math.abs(x) < 70 ? 0.45 : 1), w = paso * (0.55 + az() * 0.25), t = tono(col, az() * 0.12);
      if (figura === 'montes') { m.cil(t, [x, h / 2, z], 1, w, h, { nu: 9 }); m.cil(punta, [x, h * 0.83 + 1, z + 1], 0.6, w * 0.36, h * 0.36, { nu: 9 }); if (z === -300) for (const q of [-34, 30]) { m.cil('#22415a', [x + q, 20, z + 60], 0.5, 15, 46, { nu: 7 }); m.cil(punta, [x + q, 33, z + 61], 0.4, 8, 22, { nu: 7 }); } }
      else if (figura === 'mesas') { const q = h * 0.72; m.cil(t, [x, q / 2, z], w * 0.62, w * 0.82, q, { nu: 9, bisel: 5 }); m.cil(tono(t, 0.14), [x, q * 0.72, z], w * 0.69, w * 0.72, q * 0.14, { nu: 9 }); if (z === -300 && az() > 0.35) m.en({ p: [x + 42, 0, z + 70], e: 0.9 }, () => { m.tubo('#5b5a34', [[0, 0, 0], [0, 54, 0]], 8); m.tubo('#5b5a34', [[0, 24, 0], [18, 26, 0], [18, 44, 0]], 5); }); }
      else if (figura === 'carpas') { const rayas = (u) => (Math.floor(u * 11.99) % 2 ? t : tono(t, 0.3)); if (i % 3 === 1 && z < -300) { const R = h * 0.42; m.toro(tono(t, 0.25), [x, h * 0.62, z], R, 4, { nu: 30 }); for (let q = 0; q < 8; q++) { const g = q / 8 * 6.283; m.tubo(t, [[x, h * 0.62, z], [x + Math.sin(g) * R, h * 0.62 + Math.cos(g) * R, z]], 1.6, { nu: 4, n: 1 }); m.acabado(1, 0); m.elip(['#ffd23f', '#ff6fb1', '#7df3ff'][q % 3], [x + Math.sin(g) * R, h * 0.62 + Math.cos(g) * R, z + 5], [7, 7, 5]); m.acabado(0, 0.05); } for (const s of [-1, 1]) m.tubo(t, [[x, h * 0.62, z], [x + s * R * 0.7, 0, z]], 3, { nu: 5, n: 1 }); } else { m.torno(rayas, [x, 0, z], [[0, h], [w * 0.2, h * 0.66], [w * 0.75, h * 0.34], [w * 0.68, h * 0.3], [w * 0.7, 0]], { nu: 48 }); m.acabado(1, 0); for (let q = -3; q <= 3; q++) m.elip(q % 2 ? '#ffd23f' : '#ff8ad8', [x + q * w * 0.19, h * 0.33, z + w * 0.72 * Math.sqrt(1 - (q / 4) ** 2)], [3, 3, 3]); m.acabado(0, 0.05); } }
      else { m.torno([t, tono(t, -0.35)], [x, 0, z], [[w * 0.16, h], [w * 0.24, h * 1.02], [w * 0.5, h * 0.5], [w, 0]], { nu: 10 }); m.acabado(1, 0); m.elip('#ff8a1c', [x, h, z], [w * 0.17, 5, w * 0.17]); m.tubo(['#ff8a1c', '#d82406'], [[x, h, z + w * 0.2], [x + w * 0.12, h * 0.6, z + w * 0.46], [x - w * 0.06, h * 0.2, z + w * 0.84]], [3, 5, 8], { nu: 6, n: 9 }); m.acabado(0, 0.05); }
    }
    return m.cerrar({ sombra: 0 });
  }
  for (const [z, n, paso, alto, col] of [[-560, 17, 62, 250, lejos], [-420, 13, 66, 170, medio], [-300, 10, 74, 96, cerca]]) for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * paso + (az() - 0.5) * 22, w = paso * (0.6 + az() * 0.32), h = alto * (0.42 + az() * 0.62) * (z === -300 && Math.abs(x) < 70 ? 0.5 : 1), c = tono(col, az() * 0.12);
    m.caja(c, [x, h / 2, z], [w, h, 40], { canto: 1.5 });
    if (az() > 0.4) m.caja(c, [x + (az() - 0.5) * w * 0.4, h + 7, z], [w * (0.3 + az() * 0.3), 18, 30], { canto: 1 }); else m.caja(c, [x, h + 14, z], [1.6, 32, 1.6]);
    m.acabado(1, 0); for (let f = 0; f < h / 17 - 1; f++) for (let q = 0; q < 4; q++) if (az() > 0.86) cuadro(az() > 0.3 ? '#ffc76a' : '#7fe0ff', x + (q - 1.5) * w * 0.2, 12 + f * 17, z + 20.6, w * 0.1, 8); m.acabado(0, 0.05);
  }
  return m.cerrar({ sombra: 0 });
}
/** Cielo con sol o luna y nubes; los colores los pone el mundo. */
export function crearCielo() {
  const m = new ShaderMaterial({
    uniforms: { reloj: { value: 0 }, c0: { value: new Vector3() }, c1: { value: new Vector3() }, c2: { value: new Vector3() }, c3: { value: new Vector3() }, astro: { value: new Vector3() }, tam: { value: 0.15 } }, depthWrite: false, fog: false,
    vertexShader: 'varying vec2 u; void main(){ u=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float reloj,tam; uniform vec3 c0,c1,c2,c3,astro; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4373.7);} float r(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ float y=clamp(u.y+.5,0.,1.); vec3 c=mix(c0,c1,smoothstep(.0,.2,y)); c=mix(c,c2,smoothstep(.14,.42,y)); c=mix(c,c3,smoothstep(.34,.85,y));
      vec2 s=vec2(u.x*1.9,(u.y+.39)); float d=length(s); c+=c0*.5*exp(-d*7.); c=mix(c,astro,1.-smoothstep(tam-.002,tam+.001,d));
      float n=r(vec2(u.x*9.+reloj*.02,u.y*42.))*.6+r(vec2(u.x*21.-reloj*.03,u.y*90.))*.4; c=mix(c,mix(c0,vec3(1.),.25),smoothstep(.56,.8,n)*.42*(1.-smoothstep(.1,.62,y)));
      float e=step(.9965,h(floor(u*vec2(380.,240.)))); c+=e*smoothstep(.5,.9,y)*.8; gl_FragColor=vec4(c,1.); }`
  });
  const malla = new Mesh(new PlaneGeometry(1, 1), m); malla.renderOrder = -5; malla.scale.set(3000, 1500, 1); malla.position.set(0, 700, -900);
  return { malla, uniforms: m.uniforms, pintar(t) { const u = m.uniforms, [a, b, c, d, e, r] = t.cielo; u.c0.value.set(...a); u.c1.value.set(...b); u.c2.value.set(...c); u.c3.value.set(...d); u.astro.value.set(...e); u.tam.value = r; }, soltar() { malla.geometry.dispose(); m.dispose(); } };
}
