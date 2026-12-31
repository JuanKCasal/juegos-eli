// Dibujo con figuras simples (prototipo). Perspectiva simulada: lo lejano, más pequeño y más arriba.
import { LARGO, ARMAS } from './balance.js';
import { puesto } from './simulacion.js';

const FUGA = 26;
const COLOR = { duende: '#6fbf4a', esqueleto: '#f1ead8', slime: '#3fc6b5', bola: '#ffffff', dragon: '#d8433b' };
const ROPA = ['#e2574c', '#3d8bd9', '#f0a830', '#8d5bd1', '#3aa76d', '#e06aa8'];

export function crearDibujo(pantalla) {
  const { ctx } = pantalla;
  const papeles = [], textos = [], copos = [];
  let temblor = 0, reloj = 0, avance = 0, H = 0, W = 0, suelo = 0, carril = 0, cielo = 0, lados = null;
  for (let i = 0; i < 40; i++) copos.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2, v: 0.04 + Math.random() * 0.06 });

  const esc = (z) => FUGA / (FUGA + z);
  const px = (x, z) => W / 2 + x * carril * esc(z);
  const py = (z) => cielo + (suelo - cielo) * esc(z);

  function medir() {
    W = pantalla.ancho; H = pantalla.alto;
    carril = Math.min(W * 0.315, H * 0.24); suelo = H * 0.84; cielo = -H * 0.06;
    lados = null;
  }

  function cuadrilatero(x1, x2, z1, z2, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(px(x1, z1), py(z1)); ctx.lineTo(px(x2, z1), py(z1));
    ctx.lineTo(px(x2, z2), py(z2)); ctx.lineTo(px(x1, z2), py(z2));
    ctx.fill();
  }

  function fondo() {
    if (!lados) { lados = ctx.createLinearGradient(0, 0, 0, H); lados.addColorStop(0, '#9fc3dc'); lados.addColorStop(1, '#eef6fb'); }
    ctx.fillStyle = lados; ctx.fillRect(-20, -20, W + 40, H + 40);
    const cerca = -8, lejos = LARGO + 30;
    cuadrilatero(-1.68, 1.68, cerca, lejos, '#7d8894');
    cuadrilatero(-1.55, -0.5, cerca, lejos, '#b9c6e6');
    cuadrilatero(-0.5, 0.5, cerca, lejos, '#cfd2d6');
    cuadrilatero(0.5, 1.55, cerca, lejos, '#c6e2c4');
    ctx.strokeStyle = 'rgba(60,70,85,.22)';
    for (let i = -1; i < 14; i++) {
      const z = i * 10 - (avance % 10);
      if (z < cerca) continue;
      ctx.lineWidth = Math.max(0.5, 2.5 * esc(z));
      ctx.beginPath(); ctx.moveTo(px(-1.55, z), py(z)); ctx.lineTo(px(1.55, z), py(z)); ctx.stroke();
    }
    for (const x of [-0.5, 0.5]) cuadrilatero(x - 0.018, x + 0.018, cerca, lejos, 'rgba(255,255,255,.75)');
    // almenas
    for (let i = 13; i >= -1; i--) {
      const z = i * 10 - (avance % 10);
      if (z < cerca) continue;
      const t = carril * esc(z) * 0.17;
      for (const x of [-1.62, 1.62]) papel(px(x, z), py(z) - t * 0.6, t, t * 1.3, '#a5b0bc');
    }
    // línea que hay que defender
    ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(200,50,50,.6)';
    ctx.beginPath(); ctx.moveTo(px(-0.5, 0), py(0)); ctx.lineTo(px(0.5, 0), py(0)); ctx.stroke(); ctx.setLineDash([]);
  }

  // Rectángulo redondeado con borde oscuro, como un recorte de papel
  function papel(cx, cy, an, al, color, r = 0.25) {
    ctx.fillStyle = color; ctx.strokeStyle = 'rgba(25,25,40,.75)'; ctx.lineWidth = Math.max(0.6, an * 0.05);
    ctx.beginPath(); ctx.roundRect(cx - an / 2, cy - al / 2, an, al, Math.min(an, al) * r); ctx.fill(); ctx.stroke();
  }
  function disco(cx, cy, r, color, borde = true) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    if (borde) { ctx.strokeStyle = 'rgba(25,25,40,.75)'; ctx.lineWidth = Math.max(0.6, r * 0.1); ctx.stroke(); }
  }
  function sombra(x, y, r) { ctx.fillStyle = 'rgba(30,40,60,.2)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, 7); ctx.fill(); }
  function numero(n, x, y, t, color = '#fff') {
    ctx.font = `900 ${Math.max(9, t)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, t * 0.2); ctx.strokeStyle = '#23263a';
    ctx.strokeText(n, x, y); ctx.fillStyle = color; ctx.fillText(n, x, y);
  }

  /** Persona de papel vista de espaldas. u = ancho del cuerpo en píxeles. */
  function persona(x, y, u, ropa, gorro, fase) {
    const salto = Math.abs(Math.sin(fase)) * u * 0.18, giro = Math.sin(fase) * 0.09;
    sombra(x, y, u * 0.6);
    ctx.save(); ctx.translate(x, y - salto); ctx.rotate(giro);
    papel(-u * 0.2, -u * 0.08, u * 0.3, u * 0.2, '#34364a'); papel(u * 0.2, -u * 0.08, u * 0.3, u * 0.2, '#34364a');
    papel(0, -u * 0.5, u * 0.86, u * 0.75, ropa, 0.4);
    disco(0, -u * 1.15, u * 0.52, '#f2c9a1');
    ctx.fillStyle = gorro; ctx.beginPath(); ctx.arc(0, -u * 1.2, u * 0.55, Math.PI, 0); ctx.lineTo(u * 0.5, -u * 0.95); ctx.lineTo(-u * 0.5, -u * 0.95); ctx.fill(); ctx.stroke();
    disco(0, -u * 1.76, u * 0.14, '#fff');
    ctx.restore();
  }

  function enemigo(e) {
    const k = carril * esc(e.z), u = e.radio * 2 * k, x = px(e.x, e.z), y = py(e.z), f = reloj * 9 + e.fase;
    const color = e.golpe > 0 ? '#ffffff' : COLOR[e.tipo];
    sombra(x, y, u * 0.55);
    ctx.save(); ctx.translate(x, y);
    if (e.tipo === 'bola') {
      disco(0, -u * 0.5, u * 0.5, e.golpe > 0 ? '#ffe9e9' : color);
      ctx.save(); ctx.translate(0, -u * 0.5); ctx.rotate(-reloj * 2);
      for (let i = 0; i < 3; i++) { ctx.rotate(2.1); disco(u * 0.27, 0, u * 0.06, '#c9dbe8', false); }
      ctx.restore();
    } else if (e.tipo === 'slime') {
      const a = 1 + Math.sin(f) * 0.1;
      ctx.scale(1 / a, a);
      papel(0, -u * 0.38, u, u * 0.76, color, 0.5); ojos(u, -u * 0.45);
    } else if (e.tipo === 'dragon') {
      const ala = Math.sin(f * 0.6) * u * 0.14;
      ctx.fillStyle = '#9c2b2b'; ctx.strokeStyle = 'rgba(25,25,40,.75)';
      for (const l of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(l * u * 0.25, -u * 0.55); ctx.lineTo(l * u * 0.95, -u * 0.95 + ala); ctx.lineTo(l * u * 0.8, -u * 0.35 + ala); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      papel(0, -u * 0.4, u * 0.7, u * 0.75, color, 0.4); papel(0, -u * 0.32, u * 0.4, u * 0.5, '#f4c56b', 0.4);
      papel(0, -u * 0.92, u * 0.56, u * 0.42, color, 0.4); ojos(u * 0.75, -u * 0.98);
      for (const l of [-1, 1]) { ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.moveTo(l * u * 0.12, -u * 1.1); ctx.lineTo(l * u * 0.27, -u * 1.36); ctx.lineTo(l * u * 0.26, -u * 1.08); ctx.fill(); ctx.stroke(); }
    } else {
      ctx.translate(0, -Math.abs(Math.sin(f)) * u * 0.2); ctx.rotate(Math.sin(f) * 0.1);
      papel(0, -u * 0.35, u * 0.66, u * 0.62, e.tipo === 'duende' ? '#8a5a35' : '#5b6072', 0.3);
      if (e.tipo === 'duende') for (const l of [-1, 1]) { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(l * u * 0.35, -u * 1.05); ctx.lineTo(l * u * 0.8, -u * 1.2); ctx.lineTo(l * u * 0.38, -u * 0.8); ctx.fill(); ctx.stroke(); }
      disco(0, -u * 0.95, u * 0.45, color); ojos(u * 0.9, -u * 0.97);
    }
    ctx.restore();
    if (e.tipo === 'bola' || e.tipo === 'dragon') numero(Math.ceil(e.vida), x, y - u * (e.tipo === 'bola' ? 0.5 : 0.3), u * 0.3);
    else if (e.vida < e.total) {
      const y2 = y - u * (e.tipo === 'slime' ? 1 : 1.65);
      ctx.fillStyle = '#23263a'; ctx.fillRect(x - u * 0.45, y2, u * 0.9, Math.max(2, u * 0.12));
      ctx.fillStyle = '#ff5d5d'; ctx.fillRect(x - u * 0.45, y2, u * 0.9 * e.vida / e.total, Math.max(2, u * 0.12));
    }
  }
  function ojos(u, y) {
    for (const l of [-1, 1]) { disco(l * u * 0.15, y, u * 0.15, '#fff'); disco(l * u * 0.12, y + u * 0.03, u * 0.045, '#1b1b28', false); }
  }

  function cofre(c, s) {
    const k = carril * esc(c.z), u = c.radio * 2 * k, x = px(c.x, c.z), y = py(c.z), arma = c.clase === 'arma';
    ctx.globalAlpha = 0.35; ctx.fillStyle = arma ? '#4d6bff' : '#35b35b';
    ctx.fillRect(px(c.x - 0.48, c.z), y - u * 1.25, k * 0.96, u * 1.25); ctx.globalAlpha = 1;
    sombra(x, y, u * 0.6);
    const g = c.golpe > 0 ? '#fff' : null;
    papel(x, y - u * 0.25, u * 0.95, u * 0.5, g || '#a4662f', 0.12);
    papel(x, y - u * 0.6, u, u * 0.28, g || '#c98a3f', 0.4);
    if (arma) { // rayo del color de la próxima arma
      ctx.fillStyle = (ARMAS[s.nivel + 1] || ARMAS[s.nivel]).color; ctx.strokeStyle = '#23263a'; ctx.lineWidth = Math.max(0.6, u * 0.03);
      ctx.beginPath(); [[.1, -1.3], [-.18, -.98], [-.02, -.98], [-.1, -.76], [.2, -1.08], [.03, -1.08]].forEach(([a, b]) => ctx.lineTo(x + a * u, y + b * u)); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else for (let i = 0; i < c.cuantos; i++) {
      const ox = (i - (c.cuantos - 1) / 2) * u * 0.34;
      papel(x + ox, y - u * 0.84, u * 0.28, u * 0.18, ROPA[i + 1], 0.4); disco(x + ox, y - u * 1.06, u * 0.14, '#f2c9a1');
    }
    numero(Math.ceil(c.vida), x, y - u * 0.32, u * 0.36);
  }

  function texto(t, x, z, color) { textos.push({ t, x, z, color, vida: 1.3 }); }
  function confeti(x, z, colores, n) {
    for (let i = 0; i < n && papeles.length < 220; i++) {
      const k = carril * esc(z);
      papeles.push({ x: px(x, z), y: py(z) - k * 0.2, vx: (Math.random() - 0.5) * k * 2.4, vy: -Math.random() * k * 2.4, r: Math.max(1.5, k * 0.05), g: k * 5, a: Math.random() * 6, vida: 0.7, color: colores[i % colores.length] });
    }
  }

  function evento(e) {
    if (e.t === 'muere') { confeti(e.x, e.z, [COLOR[e.tipo], '#fff', '#ffd45e'], e.tipo === 'dragon' || e.tipo === 'bola' ? 50 : 9); if (e.tipo === 'dragon') temblor = 0.4; }
    else if (e.t === 'arma') { confeti(e.x, e.z, ['#ffd45e', '#4d6bff', '#fff'], 24); texto(e.extra ? '¡Más daño!' : `¡${e.nombre}!`, -0.6, 8, '#fff3a8'); }
    else if (e.t === 'companero') { confeti(e.x, e.z, ['#35b35b', '#fff', '#ffd45e'], 24); texto(e.n ? `+${e.n} ${e.n > 1 ? 'compañeros' : 'compañero'}` : '¡Vida!', 0.6, 8, '#c9ffd2'); }
    else if (e.t === 'pierde') { temblor = 0.3; confeti(e.x, 0, ['#ff5d5d', '#fff'], 16); texto(e.heroe ? '¡Ay!' : `−${e.caen}`, 0, 3, '#ff9b9b'); }
  }

  function dibujar(s, dt) {
    reloj += dt; avance += dt * 6; temblor = Math.max(0, temblor - dt);
    ctx.save();
    if (temblor) ctx.translate((Math.random() - 0.5) * temblor * 24, (Math.random() - 0.5) * temblor * 24);
    fondo();
    if (s.tiempo < 5) {
      ctx.globalAlpha = Math.min(1, 5 - s.tiempo);
      [['ARMAS', -1], ['ENEMIGOS', 0], ['AMIGOS', 1]].forEach(([t, x]) => numero(t, px(x, 12), py(12), carril * 0.15));
      ctx.globalAlpha = 1;
    }
    const cosas = [...s.enemigos, ...s.cofres].sort((a, b) => b.z - a.z);
    for (const c of cosas) if (c.clase) cofre(c, s); else enemigo(c);
    for (const d of s.disparos) {
      const k = carril * esc(d.z), r = Math.max(1.6, k * (d.grande ? 0.06 : 0.04)), y = py(d.z) - k * 0.25;
      ctx.strokeStyle = '#23263a'; ctx.lineCap = 'round'; ctx.lineWidth = r * 2 + 2; ctx.beginPath(); ctx.moveTo(px(d.x, d.z), y); ctx.lineTo(px(d.x, d.z), y + r * 4); ctx.stroke();
      ctx.strokeStyle = d.color; ctx.lineWidth = r * 2; ctx.stroke();
    }
    const u = carril * 0.27;
    ctx.strokeStyle = 'rgba(110,230,110,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(px(s.x, 0), py(0), u * 1.1, u * 0.42, 0, 0, 7); ctx.stroke();
    const grupo = [{ x: 0, z: 0, i: -1 }];
    for (let i = 0; i < s.companeros; i++) grupo.push({ ...puesto(i), i });
    grupo.sort((a, b) => b.z - a.z);
    for (const g of grupo) {
      if (g.i < 0) persona(px(s.x, 0), py(0), u, '#7a4fd0', '#ffcc3d', reloj * 11);
      else persona(px(s.x + g.x, g.z), py(g.z), u * 0.62 * esc(g.z), ROPA[g.i % 6], ROPA[(g.i + 2) % 6], reloj * 11 + g.i);
    }
    for (let i = papeles.length - 1; i >= 0; i--) {
      const p = papeles[i]; p.vida -= dt;
      if (p.vida <= 0) { papeles[i] = papeles[papeles.length - 1]; papeles.pop(); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 9;
      ctx.fillStyle = p.color; ctx.globalAlpha = Math.min(1, p.vida * 3);
      ctx.fillRect(p.x - p.r, p.y - p.r * Math.cos(p.a), p.r * 2, p.r * 2 * Math.cos(p.a));
    }
    ctx.globalAlpha = 1;
    for (let i = textos.length - 1; i >= 0; i--) {
      const t = textos[i]; t.vida -= dt;
      if (t.vida <= 0) { textos.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, t.vida * 2);
      numero(t.t, px(t.x, t.z), py(t.z) - (1.3 - t.vida) * 50, carril * 0.17, t.color);
    }
    ctx.globalAlpha = 1; ctx.fillStyle = '#fff';
    for (const c of copos) { c.y = (c.y + c.v * dt) % 1; ctx.beginPath(); ctx.arc((c.x + Math.sin(reloj + c.r * 9) * 0.02) * W, c.y * H, c.r, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  medir();
  return { medir, dibujar, evento, get carril() { return carril; }, limpiar() { papeles.length = 0; textos.length = 0; temblor = 0; } };
}
