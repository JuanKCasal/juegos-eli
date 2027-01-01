// El terreno: desierto afuera y suelo recuperado adentro. Las zonas abiertas y los senderos se pintan en una máscara.
import { MeshLambertMaterial, Vector3, PlaneGeometry, Mesh, CanvasTexture, NoColorSpace, SRGBColorSpace } from '../../js/lib/three.min.js';
import { texturaSuelo } from '../../js/arte/escenario.js';
import { CAMINO, LADO_OBRA } from './balance.js';

const lineal = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
// pasto claro, pasto oscuro y sendero de cada mundo
const PATIO = { ciudad: ['#9fc24e', '#7da53c', '#e0a262'], nieve: ['#c4d9ea', '#a3c0da', '#a98a6c'], desierto: ['#a9b552', '#8a9a42', '#e6bd7c'], feria: ['#74b98c', '#58996f', '#c79aa8'], volcan: ['#6f7448', '#555a3a', '#a07258'] };
const COLORES = ['tierra1', 'tierra2', 'mancha', 'pista'], LADO = 1000, PX = 512;

export function crearPiso() {
  const tex = { value: texturaSuelo() }, tinta = Object.fromEntries([...COLORES, 'pasto1', 'pasto2', 'sendero', 'brasa'].map((k) => [k, { value: new Vector3() }]));
  const lienzo = document.createElement('canvas'), c = lienzo.getContext('2d'); lienzo.width = lienzo.height = PX;
  const mascara = new CanvasTexture(lienzo); mascara.colorSpace = NoColorSpace; mascara.flipY = false;
  const m = new MeshLambertMaterial({ color: '#ffffff' });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, tinta, { tex, mascara: { value: mascara } });
    s.vertexShader = 'varying vec2 vMundo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMundo=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader = 'varying vec2 vMundo; uniform sampler2D tex,mascara; uniform vec3 tierra1,tierra2,mancha,pista,pasto1,pasto2,sendero,brasa; vec3 ardor;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      vec2 p=vMundo; vec3 a=texture2D(tex,p/610.).rgb,b=texture2D(tex,p/170.).rgb,g=texture2D(tex,p/74.).rgb;
      vec3 d=mix(tierra1,tierra2,smoothstep(.25,.75,a.r*.6+b.r*.4)); d=mix(d,mancha,smoothstep(.54,.7,a.r+(b.r-.5)*.35)*.75); d*=.82+.36*g.g; d*=1.-.27*b.b;
      ardor=brasa*smoothstep(.35,.9,b.b)*smoothstep(.34,.6,a.g*.3+a.r*.7);
      float via=1.-smoothstep(38.,44.,abs(p.x-${CAMINO}.)+(b.r-.5)*10.); vec3 v=mix(tierra2,sendero,.55)*(.86+.24*g.g); d=mix(d,v,via); ardor*=1.-via;
      vec2 u=p/${LADO}.+.5; vec2 w=step(abs(u-.5),vec2(.5)); vec3 k=texture2D(mascara,clamp(u,0.,1.)).rgb*w.x*w.y; float borde=(b.r-.5)*.3+(g.r-.5)*.12;
      vec3 h=mix(pasto1,pasto2,smoothstep(.42,.58,b.r*.6+a.r*.4)); h*=.93+.14*g.g; float s2=smoothstep(.42,.56,k.g+borde*.8);
      h=mix(h,sendero*(.9+.2*g.g),s2); h=mix(h,h*.82,smoothstep(.3,.45,k.g+borde*.8)*(1.-s2));
      float dentro=smoothstep(.4,.6,k.r); d=mix(d,h,dentro); ardor*=1.-dentro; diffuseColor.rgb=d*1.5;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=ardor;');
  };
  const malla = new Mesh(new PlaneGeometry(6000, 6000, 1, 1), m); malla.rotation.x = -Math.PI / 2; malla.receiveShadow = true;
  const X = (x) => (x / LADO + 0.5) * PX;
  return {
    malla,
    pintar(tema) { for (const k of COLORES) tinta[k].value.set(...tema.suelo[k]); tinta.brasa.value.set(...tema.suelo.brasa); const q = PATIO[tema.id]; ['pasto1', 'pasto2', 'sendero'].forEach((k, i) => tinta[k].value.set(...lineal(q[i]))); },
    /** zonas abiertas [x0, x1, z0, z1] y senderos [[x, z], ...]. Rojo: zona; verde: sendero. */
    trazar(zonas, senderos) {
      c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, PX, PX); c.globalCompositeOperation = 'lighter'; c.fillStyle = '#f00';
      for (const [a, b, e, f] of zonas) c.fillRect(X(a) - 1, X(e) - 1, X(b) - X(a) + 2, X(f) - X(e) + 2);
      c.globalCompositeOperation = 'lighten'; c.strokeStyle = '#0f0'; c.lineCap = c.lineJoin = 'round'; c.filter = 'blur(5px)'; c.lineWidth = 30;
      for (const s of senderos) { c.beginPath(); s.forEach(([x, z]) => c.lineTo(X(x), X(z))); c.stroke(); } c.filter = 'none'; mascara.needsUpdate = true;
    },
    soltar() { malla.geometry.dispose(); m.dispose(); tex.value.dispose(); mascara.dispose(); }
  };
}

/** Letrero pintado en el suelo: se lee de abajo a la izquierda hacia arriba a la derecha. */
export function crearLetrero(ancho, alto, px = 2.4) {
  const l = document.createElement('canvas'), c = l.getContext('2d'); l.width = Math.round(ancho * px); l.height = Math.round(alto * px);
  const t = new CanvasTexture(l); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true;
  const g = new PlaneGeometry(ancho, alto), m = new MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), malla = new Mesh(g, m);
  malla.rotation.set(-Math.PI / 2, 0, Math.PI / 2); malla.receiveShadow = true; malla.renderOrder = 1; malla.visible = false;
  return {
    malla, px,
    /** f(c, ancho, alto) dibuja en medidas del mundo. */
    dibujar(f) { c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, ancho, alto); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; f(c, ancho, alto); t.needsUpdate = true; },
    en(x, z, e = 1) { malla.position.set(x, 0.8, z); malla.scale.setScalar(e); malla.visible = true; },
    soltar() { g.dispose(); m.dispose(); t.dispose(); }
  };
}
/** Marco redondeado de las obras; `parte` (0 a 1) es lo ya pagado. */
export function marcoObra(c, w, h, nombre, falta, parte, alcanza) {
  const r = 14, q = 3; c.beginPath(); c.roundRect(q, q, w - q * 2, h - q * 2, r); c.fillStyle = 'rgba(20,30,40,.42)'; c.fill();
  c.save(); c.clip(); c.fillStyle = 'rgba(80,230,140,.75)'; c.fillRect(0, h * (1 - parte), w, h * parte); c.restore(); c.lineWidth = 3.4; c.strokeStyle = alcanza ? '#7dffb0' : '#ffffff'; c.stroke();
  const texto = (t, y, tam, col) => { c.font = `900 ${tam}px system-ui, sans-serif`; while (c.measureText(t).width > w - 12 && tam > 6) c.font = `900 ${tam -= 0.5}px system-ui, sans-serif`; c.lineWidth = 3; c.strokeStyle = '#1d2b3a'; c.strokeText(t, w / 2, y); c.fillStyle = col; c.fillText(t, w / 2, y); };
  const p = nombre.split(' '); let a = '', b = ''; for (const t of p) (a + t).length < 12 && !b ? a += t + ' ' : b += t + ' ';
  if (b) { texto(a.trim(), h * 0.24, 12, '#fff'); texto(b.trim(), h * 0.41, 12, '#fff'); } else texto(a.trim(), h * 0.33, 13, '#fff');
  texto(falta, h * 0.74, 22, alcanza ? '#c9ffd9' : '#fff3b0');
}
export { LADO_OBRA };
