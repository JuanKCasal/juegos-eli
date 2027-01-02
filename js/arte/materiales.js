// Materiales y copias: una figura se modela una vez y la tarjeta gráfica la repite con su posición y su pose.
import { MeshLambertMaterial, MeshDepthMaterial, InstancedMesh, InstancedBufferAttribute, DynamicDrawUsage, RGBADepthPacking, Color } from '../lib/three.min.js';

/** Uniformes comunes: el reloj mueve telas, llamas y alas. */
export const comunes = { reloj: { value: 0 }, contra: { value: new Color('#ffb48a') } };

// anim: x fase del paso, y cuánto camina (0 a 1), z destello blanco, w cuánto se deshace (0 a 1)
const VERTICE = `
attribute vec4 hueso; attribute vec2 acabado; attribute vec4 anim; uniform float reloj;
varying vec2 vAcabado; varying vec2 vEfecto;
mat3 girX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 girY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 girZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void posar(inout vec3 p, inout vec3 n){
  float f=anim.x,m=anim.y,o=sin(f),b=hueso.x,q=sin(reloj*2.2+anim.x*.15); vec3 e=hueso.yzw; mat3 g=mat3(1.);
  if(b<.5) g=mat3(1.);
  else if(b<1.5) g=girX(o*.85*m);
  else if(b<2.5) g=girX(-o*.85*m);
  else if(b<3.5) g=girX(-o*.8*m)*girZ(.05*q);
  else if(b<4.5) g=girX(o*.8*m)*girZ(-.05*q);
  else if(b<5.5) g=girZ(o*.07*m+q*.02)*girX(abs(o)*.05*m-.02*q);
  else if(b<6.5) g=girX(.12+.5*m+sin(reloj*7.+anim.x+p.y*.12)*(.05+.1*m));
  else if(b<7.5){float h=p.y-e.y; p.y+=h*(.18*sin(reloj*13.+e.x+p.x*.3+anim.x)+.1*sin(reloj*23.+anim.x)); p.x+=h*.13*sin(reloj*9.+h*.2+anim.x); p.z+=h*.1*cos(reloj*8.+h*.2+anim.x);}
  else if(b<8.5) g=girX(sin(f*.5)*.16+o*.1)*girZ(.06*o);
  else if(b<9.5) g=girX(-sin(f*.5+.8)*.16-o*.1)*girZ(.06*o);
  else if(b<10.5) g=girY(-.25-(.35+.25*m)*sin(reloj*(6.+6.*m)));
  else if(b<11.5) g=girY(.25+(.35+.25*m)*sin(reloj*(6.+6.*m)));
  else if(b<12.5) g=girY(sin(reloj*4.+anim.x*.5)*.35);
  else if(b<13.5) g=girY(reloj*14.);
  else p.y+=sin(reloj*2.6+anim.x)*3.;
  p=g*(p-e)+e; n=g*n;
  mat3 t=girZ(o*.055*m); p=t*p; n=t*n; p.y+=abs(o)*4.*m+q*.35*step(4.5,b)*step(b,5.5);
}
`;
const FRAGMENTO = `
varying vec2 vAcabado; varying vec2 vEfecto; uniform vec3 contra;
float trama(vec2 p){ivec2 i=ivec2(p)&3; int k=(i.x^i.y)&3; return float(((k&1)<<3|(i.y&1)<<2|(k&2)|(i.y&2)>>1))/16.+.03;}
`;
const DISOLVER = 'if(vEfecto.y>0.&&trama(gl_FragCoord.xy)<vEfecto.y) discard;';

function mover(s, sombra) {
  Object.assign(s.uniforms, comunes);
  s.vertexShader = VERTICE + s.vertexShader.replace('void main() {', 'void main() { vAcabado=acabado; vEfecto=anim.zw; vec3 pPose=position,nPose=normal; posar(pPose,nPose);')
    .replace('#include <beginnormal_vertex>', sombra ? '' : 'vec3 objectNormal=nPose;').replace('#include <begin_vertex>', 'vec3 transformed=pPose;');
}
/** tramas: pinturas que se repiten sobre las piezas (DataArrayTexture; 0,5 no cambia el color). Ver `trama` en modelar.js. */
export function materialFigura({ borde = 0.55, tramas = null } = {}) {
  const m = new MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    mover(s);
    if (tramas) {
      s.uniforms.tramas = { value: tramas }; s.vertexShader = 'attribute vec3 trama; varying vec3 vTrama;\n' + s.vertexShader.replace('vAcabado=acabado;', 'vAcabado=acabado; vTrama=trama;');
      s.fragmentShader = 'uniform mediump sampler2DArray tramas; varying vec3 vTrama; float lustre;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 t=texture(tramas,vec3(vTrama.xy,floor(vTrama.z+.5))).rgb; float k=step(.5,vTrama.z); diffuseColor.rgb*=mix(vec3(1.),t*2.,k); lustre=mix(1.,clamp(t.g*2.4-.3,0.,1.35),k); }`);
    }
    s.fragmentShader = FRAGMENTO + s.fragmentShader.replace('void main() {', 'void main() {' + DISOLVER).replace('#include <opaque_fragment>', `
      vec3 vista=normalize(vViewPosition);
      #if NUM_DIR_LIGHTS > 0
        float reflejo=pow(max(dot(normal,normalize(directionalLights[0].direction+vista)),0.),mix(10.,70.,vAcabado.y));
        outgoingLight+=directionalLights[0].color*reflejo*vAcabado.y*vAcabado.y*.55${tramas ? '*lustre' : ''};
      #endif
      float canto=pow(1.-max(dot(normal,vista),0.),3.);
      outgoingLight+=contra*canto*${borde.toFixed(2)}*clamp(.3+.8*normal.y,0.,1.)*(.4+diffuseColor.rgb);
      ${tramas ? 'outgoingLight*=1.-.5*canto*clamp(.5-normal.y,0.,1.);' : ''}
      outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.7,vAcabado.x);
      outgoingLight=mix(outgoingLight,vec3(1.25),clamp(vEfecto.x,0.,1.));
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'figura' + borde + (tramas ? 't' : '');
  return m;
}
export function materialSombra() {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  m.onBeforeCompile = (s) => { mover(s, true); s.fragmentShader = FRAGMENTO + s.fragmentShader.replace('void main() {', 'void main() {' + DISOLVER); };
  return m;
}

/** Copias de una geometría. Por cuadro: `vaciar`, `poner` cada una y `listo`. */
export function crearCopias(geometria, material, sombra, max = 32) {
  let tope = max, malla = null, anim, n = 0;
  const grupo = { malla: null, geometria, padre: null, vaciar() { n = 0; }, poner, listo, agregar(p) { grupo.padre = p; p.add(malla); return grupo; }, cambiar(g) { geometria.dispose(); geometria = grupo.geometria = g; armar(); }, soltar() { malla.removeFromParent(); malla.dispose(); geometria.dispose(); } };
  function armar() {
    const antes = malla;
    anim = new InstancedBufferAttribute(new Float32Array(tope * 4), 4); anim.setUsage(DynamicDrawUsage);
    geometria.setAttribute('anim', anim);
    malla = grupo.malla = new InstancedMesh(geometria, material, tope);
    malla.instanceMatrix.setUsage(DynamicDrawUsage); malla.frustumCulled = false; malla.castShadow = !!sombra; malla.count = 0;
    if (sombra) malla.customDepthMaterial = sombra; const grandes = geometria.userData.conSombra, g = geometria; if (sombra && grandes) { malla.onBeforeShadow = () => g.setDrawRange(0, grandes); malla.onAfterShadow = () => g.setDrawRange(0, Infinity); }
    if (antes) { malla.instanceMatrix.array.set(antes.instanceMatrix.array.subarray(0, malla.instanceMatrix.array.length)); malla.receiveShadow = antes.receiveShadow; malla.castShadow = antes.castShadow; antes.removeFromParent(); antes.dispose(); }
    if (grupo.padre) grupo.padre.add(malla);
  }
  /** Posición, giro (yaw), escala y pose. cabeceo inclina hacia la cámara; rolido ladea. e puede ser [x, y, z]. */
  function poner(x, y, z, giro = 0, e = 1, { fase = 0, marcha = 0, blanco = 0, deshace = 0, cabeceo = 0, rolido = 0 } = NADA) {
    if (n >= tope) { const viejo = anim.array; tope *= 2; armar(); anim.array.set(viejo); }
    const a = malla.instanceMatrix.array, i = n * 16, ex = e.length ? e[0] : e, ey = e.length ? e[1] : e, ez = e.length ? e[2] : e;
    const cy = Math.cos(giro), sy = Math.sin(giro), cx = Math.cos(cabeceo), sx = Math.sin(cabeceo), cz = Math.cos(rolido), sz = Math.sin(rolido);
    // cabeceo (mundo) · giro · rolido
    const r00 = cy * cz, r01 = -cy * sz, r02 = sy, k10 = sz, k11 = cz, k20 = -sy * cz, k21 = sy * sz, k22 = cy;
    a[i] = r00 * ex; a[i + 1] = (cx * k10 - sx * k20) * ex; a[i + 2] = (sx * k10 + cx * k20) * ex; a[i + 3] = 0;
    a[i + 4] = r01 * ey; a[i + 5] = (cx * k11 - sx * k21) * ey; a[i + 6] = (sx * k11 + cx * k21) * ey; a[i + 7] = 0;
    a[i + 8] = r02 * ez; a[i + 9] = -sx * k22 * ez; a[i + 10] = cx * k22 * ez; a[i + 11] = 0;
    a[i + 12] = x; a[i + 13] = y; a[i + 14] = z; a[i + 15] = 1;
    const b = anim.array, j = n * 4; b[j] = fase; b[j + 1] = marcha; b[j + 2] = blanco; b[j + 3] = deshace;
    n++;
  }
  function listo() {
    malla.count = n; malla.visible = n > 0;
    if (!n) return;
    malla.instanceMatrix.clearUpdateRanges(); malla.instanceMatrix.addUpdateRange(0, n * 16); malla.instanceMatrix.needsUpdate = true;
    anim.clearUpdateRanges(); anim.addUpdateRange(0, n * 4); anim.needsUpdate = true;
  }
  armar();
  return grupo;
}
const NADA = {};
