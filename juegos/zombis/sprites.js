// Estampas que siempre miran a la cámara: números de daño, humo, confeti, brillos y estelas.
// Todas salen de una sola imagen dibujada al abrir el juego y se pintan en una sola orden.
import { InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, ShaderMaterial, Mesh, CanvasTexture, DynamicDrawUsage, CustomBlending, AddEquation, OneFactor, OneMinusSrcAlphaFactor, NoColorSpace } from '../../js/lib/three.min.js';

const LADO = 8, PX = 128;
/** Celda de cada dibujo; las cifras 0 a 9 ocupan las primeras diez. */
export const CELDA = { humo: 10, brillo: 11, confeti: 12, estrella: 13, corazon: 14, hoja: 15, nota: 16, burbuja: 17, chispa: 18, aro: 19 };

function hoja() {
  const l = document.createElement('canvas'), c = l.getContext('2d'); l.width = l.height = LADO * PX;
  const en = (n, f) => { c.save(); c.translate((n % LADO + 0.5) * PX, (Math.floor(n / LADO) + 0.5) * PX); c.scale(PX / 64, PX / 64); f(); c.restore(); };
  const radial = (n, pasos) => en(n, () => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 30); pasos.forEach(([t, a]) => g.addColorStop(t, `rgba(255,255,255,${a})`)); c.fillStyle = g; c.fillRect(-32, -32, 64, 64); });
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (let i = 0; i < 10; i++) en(i, () => { c.font = '900 50px system-ui, sans-serif'; c.lineWidth = 11; c.strokeStyle = 'rgba(26,14,30,.95)'; c.strokeText(i, 0, 2); c.fillText(i, 0, 2); });
  radial(CELDA.humo, [[0, 0.95], [0.55, 0.8], [0.85, 0.25], [1, 0]]); radial(CELDA.brillo, [[0, 1], [0.25, 0.5], [0.6, 0.13], [1, 0]]);
  en(CELDA.confeti, () => c.fillRect(-20, -13, 40, 26));
  en(CELDA.estrella, () => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 5 * Math.PI, r = i % 2 ? 13 : 28; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } c.fill(); });
  en(CELDA.corazon, () => { c.beginPath(); c.moveTo(0, 25); c.bezierCurveTo(-42, -4, -22, -34, 0, -13); c.bezierCurveTo(22, -34, 42, -4, 0, 25); c.fill(); });
  en(CELDA.hoja, () => { c.rotate(0.6); c.beginPath(); c.moveTo(0, -28); c.quadraticCurveTo(22, -4, 0, 28); c.quadraticCurveTo(-22, -4, 0, -28); c.fill(); });
  en(CELDA.nota, () => { c.beginPath(); c.ellipse(-8, 17, 11, 8, -0.4, 0, 7); c.fill(); c.fillRect(-1, -26, 5, 42); c.beginPath(); c.moveTo(2, -26); c.quadraticCurveTo(22, -16, 14, 4); c.quadraticCurveTo(14, -10, 2, -12); c.fill(); });
  en(CELDA.burbuja, () => { c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-9, -10, 6, 4, -0.7, 0, 7); c.fill(); });
  en(CELDA.chispa, () => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 4 * Math.PI, r = i % 2 ? 6 : 29; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } c.fill(); });
  en(CELDA.aro, () => { c.lineWidth = 7; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, 24, 0, 7); c.stroke(); });
  const t = new CanvasTexture(l); t.colorSpace = NoColorSpace; t.generateMipmaps = true; return t;
}

export function crearEstampas() {
  const textura = hoja();
  /** encima: se ven aunque haya algo delante (números). plana: acostadas en el suelo. */
  function capa(tope, { encima = false, plana = false } = {}) {
    const g = new InstancedBufferGeometry(); let n = 0;
    g.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const [lugar, tinte, dato] = ['lugar', 'tinte', 'dato'].map((k) => { const a = new InstancedBufferAttribute(new Float32Array(tope * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute(k, a); return a; });
    const m = new ShaderMaterial({
      uniforms: { hoja: { value: textura } }, transparent: true, depthWrite: false, depthTest: !encima, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 lugar,tinte,dato; varying vec2 vUv; varying vec4 vTinte; varying float vSuma;
        void main(){ float c=cos(dato.y),s=sin(dato.y); vec2 q=position.xy*lugar.w; q=vec2(c*q.x-s*q.y,s*q.x+c*q.y); q.x+=dato.w;
        ${plana ? 'vec4 p=viewMatrix*vec4(lugar.xyz+vec3(q.x,0.,-q.y),1.);' : 'vec4 p=viewMatrix*vec4(lugar.xyz,1.); p.xy+=q;'} gl_Position=projectionMatrix*p;
        vec2 k=vec2(mod(dato.x,${LADO}.),floor(dato.x/${LADO}.)); vUv=vec2(k.x+position.x+.5,${LADO}.-1.-k.y+position.y+.5)/${LADO}.; vTinte=tinte; vSuma=dato.z; }`,
      fragmentShader: 'uniform sampler2D hoja; varying vec2 vUv; varying vec4 vTinte; varying float vSuma; void main(){ vec4 t=texture2D(hoja,vUv); float a=t.a*vTinte.a; if(a<.004) discard; gl_FragColor=vec4(t.rgb*vTinte.rgb*a,a*(1.-vSuma)); }'
    });
    const malla = new Mesh(g, m); malla.frustumCulled = false; malla.renderOrder = encima ? 9 : plana ? 2 : 5;
    return {
      malla, vaciar() { n = 0; },
      /** color [r, g, b] de 0 a 1; suma 1 = luz que se agrega. */
      poner(celda, x, y, z, tam, color, alfa = 1, giro = 0, suma = 0, dx = 0) {
        if (n >= tope) return;
        const i = n++ * 4, a = lugar.array, b = tinte.array, c = dato.array;
        a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = tam; b[i] = color[0]; b[i + 1] = color[1]; b[i + 2] = color[2]; b[i + 3] = alfa; c[i] = celda; c[i + 1] = giro; c[i + 2] = suma; c[i + 3] = dx;
      },
      listo() { g.instanceCount = n; malla.visible = n > 0; if (n) for (const a of [lugar, tinte, dato]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; } },
      soltar() { g.dispose(); m.dispose(); }
    };
  }
  const mundo = capa(900), encima = capa(260, { encima: true }), suelo = capa(420, { plana: true });
  return { mundo, encima, suelo, soltar() { mundo.soltar(); suelo.soltar(); encima.soltar(); textura.dispose(); } };
}
/** «#rrggbb» a [r, g, b] de 0 a 1. */
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
