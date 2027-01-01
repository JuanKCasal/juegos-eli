// El puente y el terreno que lo rodea. Van pintados por la tarjeta gráfica y corren hacia la cámara con `avance`.
import { MeshLambertMaterial, Vector3, PlaneGeometry, Mesh } from '../../js/lib/three.min.js';
import { texturaSuelo } from '../../js/arte/escenario.js';

export const HONDO = -46; // altura del terreno; el puente está en 0
const AZUL = 'vec3(.05,.2,1.)', VERDE = 'vec3(.05,.72,.16)';
const COLORES = ['tierra1', 'tierra2', 'mancha', 'vereda', 'borde', 'brasa'];

const TERRENO = `
  vec3 c=mix(tierra1,tierra2,smoothstep(.25,.75,a.r*.6+b.r*.4)); c=mix(c,mancha,smoothstep(.54,.7,a.r+(b.r-.5)*.35)*.75);
  c*=.82+.36*g.g; c*=1.-.27*b.b; ardor=brasa*smoothstep(.35,.9,b.b)*smoothstep(.34,.6,a.g*.3+a.r*.7);
  c*=mix(.45,1.,smoothstep(160.,260.,abs(vMundo.x)));`;
const PUENTE = `
  float fila=floor(p.y/66.), px=p.x+25.+mod(fila,2.)*25., id=fract(sin(dot(vec2(floor(px/50.),fila),vec2(12.98,78.23)))*4375.85);
  vec2 f=abs(vec2(mod(px,50.)-25.,mod(p.y,66.)-33.)), w=max(fwidth(p),vec2(.4));
  float junta=max(smoothstep(24.-w.x,24.+w.x,f.x),smoothstep(32.-w.y,32.+w.y,f.y))/max(1.,w.y*.35);
  float gris=dot(vereda,vec3(.3,.5,.2)); vec3 piedra=mix(vereda,vec3(gris),.35)*1.25+.05;
  vec3 c=piedra*(.84+.3*id)*(.78+.44*g.g)*(.86+.28*b.r); c*=1.-.4*b.b*(1.-smoothstep(1.,5.,w.y)); c*=1.-.55*junta;
  float lado=abs(vMundo.x), luz=dot(c,vec3(.33));
  c=mix(c,(vMundo.x<0.?${AZUL}:${VERDE})*(luz*1.5+.1),smoothstep(49.5,50.5,lado)*.62);
  float u=max(.5,fwidth(vMundo.x)); c=mix(c,vec3(.95),(1.-smoothstep(1.3-u*.5,1.3+u,abs(lado-50.)))*.75);
  // línea que hay que defender
  float linea=(1.-smoothstep(2.6,3.6,abs(vMundo.y+8.)))*step(lado,46.)*step(mod(vMundo.x+46.,15.3),9.5); c=mix(c,vec3(1.,.1,.12),linea*.85);
  c*=mix(.5,1.,smoothstep(156.,140.,lado)); ardor=brasa*junta*.35*smoothstep(.45,.7,a.r);`;

export function crearPiso() {
  const tex = { value: texturaSuelo() }, avance = { value: 0 }, tinta = Object.fromEntries(COLORES.map((k) => [k, { value: new Vector3() }])), meta = Object.fromEntries(COLORES.map((k) => [k, new Vector3()]));
  function plano(codigo, ancho, largo, z, y) {
    const m = new MeshLambertMaterial({ color: '#ffffff' });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, tinta, { tex, avance });
      s.vertexShader = 'varying vec2 vMundo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMundo=(modelMatrix*vec4(position,1.)).xz;');
      s.fragmentShader = 'varying vec2 vMundo; uniform sampler2D tex; uniform float avance; uniform vec3 tierra1,tierra2,mancha,vereda,borde,brasa; vec3 ardor;\n' + s.fragmentShader
        .replace('#include <color_fragment>', `vec2 p=vec2(vMundo.x,vMundo.y-avance); vec3 a=texture2D(tex,p/610.).rgb,b=texture2D(tex,p/170.).rgb,g=texture2D(tex,p/74.).rgb; ${codigo} diffuseColor.rgb=c*1.5;`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=ardor;');
    };
    m.customProgramCacheKey = () => 'piso' + ancho;
    const malla = new Mesh(new PlaneGeometry(ancho, largo, 1, 24), m); malla.rotation.x = -Math.PI / 2; malla.position.set(0, y, z); malla.receiveShadow = true; return malla;
  }
  const mallas = [plano(PUENTE, 324, 5200, -1700, 0), plano(TERRENO, 6000, 6400, -2000, HONDO)];
  return {
    mallas,
    /** `ya`: sin transición. */
    pintar(tema, ya) { for (const k of COLORES) { meta[k].set(...tema.suelo[k]); if (ya) tinta[k].value.copy(meta[k]); } },
    /** k: cuánto se acerca a los colores pedidos en este cuadro (0 a 1). */
    mover(metros, k) { avance.value = metros; for (const q of COLORES) tinta[q].value.lerp(meta[q], k); },
    soltar() { for (const m of mallas) { m.geometry.dispose(); m.material.dispose(); } tex.value.dispose(); }
  };
}
