// Dibuja el mundo visto desde arriba. Las figuras se dibujan una vez en lienzos aparte y luego solo se copian.
import { VISTA, ZOMBIS, NIVEL_ARMA } from './balance.js';
import { dibujarPersonaje, dibujarGallina, dibujarBasuron, dibujarGato, VECINOS, TIPOS } from './personaje.js';
import { TAU, TINTA, papel, mancha, ovalo, poli, caja, trazo, acabado } from './papel.js';
import { ADORNOS, CASILLA, BALDOSA, COLUMNAS, HILERAS, adornoEn, pintarBaldosa, pintarPortada, llama } from './escenario.js';
import { DIBUJOS } from './iconos.js';

const MARCO = { ancho: 120, alto: 160, pies: 144 }; // espacio de una figura, en sus propias medidas
const CONFETI = ['#e2473f', '#ffd23f', '#57b85a', '#3d7de0', '#ee6fb1', '#a9c878'];

export function crearDibujo(pantalla) {
  const { ctx } = pantalla;
  let W = 0, H = 0, E = 1, reloj = 0, temblor = 0, figuras = {}, aspecto = null, golpe = 0, portada = null, ambiente = null;
  const vista = { ancho: VISTA, alto: VISTA * 2 };
  const papeles = [], numeros = [], rayos = [], ondas = [], orden = [], polvo = [], ceniza = [];

  /** Lienzo con una figura ya dibujada. `u` es su escala en unidades de mundo. */
  function lamina(clave, w, h, ox, oy, u, pinta, blanca) {
    if (figuras[clave]) return figuras[clave];
    const k = E * pantalla.densidad * u, l = document.createElement('canvas');
    l.width = Math.ceil(w * k); l.height = Math.ceil(h * k);
    const c = l.getContext('2d');
    c.scale(k, k); c.translate(ox, oy); pinta(c); acabado(c, { luz: h > 40 });
    if (blanca) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-ox, -oy, w, h); }
    return (figuras[clave] = { l, x: -ox * u, y: -oy * u, w: w * u, h: h * u });
  }
  const persona = (clave, u, pinta, blanca) => lamina(clave + (blanca ? '*' : ''), MARCO.ancho, MARCO.alto, MARCO.ancho / 2, MARCO.pies, u, pinta, blanca);
  const cuadrada = (clave, r, pinta) => lamina(clave, r * 2 + 6, r * 2 + 6, r + 3, r + 3, 1, pinta);
  const copiar = (f, x, y) => ctx.drawImage(f.l, x + f.x, y + f.y, f.w, f.h);

  function figuraZombi(z, blanca) {
    const t = z.tipo, u = z.radio / (t === 'gallina' ? 18 : 22), p = Math.sin(z.fase + reloj * (t === 'corredor' ? 14 : 8)) > 0 ? 1 : -1;
    if (t === 'gallina') return persona('gallina', u, dibujarGallina, blanca);
    if (t === 'basuron') return persona('basuron', u, dibujarBasuron, blanca);
    const a = t === 'comun' ? VECINOS[z.aspecto] : TIPOS[t];
    return persona(t + (t === 'comun' ? z.aspecto : '') + p, u, (c) => dibujarPersonaje(c, a, { zombi: true, paso: p }), blanca);
  }

  /* ---------- Suelo y adornos ---------- */
  /** Lienzo grande pintado una sola vez (suelo, portada, ambiente). */
  function fijo(w, h, k, pinta) {
    const l = document.createElement('canvas'), c = l.getContext('2d');
    l.width = Math.ceil(w * k); l.height = Math.ceil(h * k); c.scale(k, k); pinta(c); return l;
  }
  function baldosa(i, j) {
    const a = ((i % COLUMNAS) + COLUMNAS) % COLUMNAS, b = ((j % HILERAS) + HILERAS) % HILERAS, clave = 's' + a + '_' + b;
    // un punto de más por lado para que no se vea la unión
    return figuras[clave] ||= fijo(BALDOSA + 1, BALDOSA + 1, E * pantalla.densidad, (c) => pintarBaldosa(c, a, b));
  }
  /** Con el inicio abierto adelanta el suelo, una baldosa por vez, para que no haya tirones al jugar. */
  let espera = 0;
  function adelantar(n = 0) { clearTimeout(espera); espera = setTimeout(() => { baldosa(n % COLUMNAS, Math.floor(n / COLUMNAS)); if (n + 1 < COLUMNAS * HILERAS) adelantar(n + 1); }, 40); }
  function suelo(cx, cy) {
    const x0 = cx - vista.ancho / 2 - 14, x1 = cx + vista.ancho / 2 + 14, y0 = cy - vista.alto / 2 - 14, y1 = cy + vista.alto / 2 + 14, k = E * pantalla.densidad;
    for (let i = Math.floor(x0 / BALDOSA); i * BALDOSA < x1; i++) for (let j = Math.floor(y0 / BALDOSA); j * BALDOSA < y1; j++) { const l = baldosa(i, j); ctx.drawImage(l, i * BALDOSA, j * BALDOSA, l.width / k, l.height / k); }
    // adornos: entran en el orden por altura para que se pueda pasar por detrás
    for (let i = Math.floor((x0 - 60) / CASILLA); i <= (x1 + 60) / CASILLA; i++) for (let j = Math.floor(y0 / CASILLA); j <= (y1 + 100) / CASILLA; j++) {
      const a = adornoEn(i, j);
      if (a) orden.push({ y: a.y, x: a.x, q: 'adorno', o: a.o });
    }
  }
  const sombra = (x, y, r) => { ctx.moveTo(x + r, y); ctx.ellipse(x, y, r, r * 0.38, 0, 0, TAU); };

  /* ---------- Cosas ---------- */
  /** Un icono del menú en el tamaño del mundo. */
  const deIcono = (id, r) => cuadrada('i' + id + r, r, (c) => { c.scale(r / 50, r / 50); DIBUJOS[id](c); });
  const XP = [['#3fc4e8', '#c8f6ff', 5.5], ['#7be05a', '#e2ffc9', 7], ['#ff6fc0', '#ffd6ee', 8.5]];
  const COSAS = {
    // cristales de energía: el color dice cuánto valen
    xp(n) { const t = n >= 5 ? 2 : n > 1 ? 1 : 0, [col, luz, r] = XP[t]; return cuadrada('xp' + t, 12, (c) => { mancha(c, col + '40', ovalo(0, 0, r * 1.5)); papel(c, col, poli(0, -r, r * 0.7, -r * 0.25, r * 0.45, r, -r * 0.45, r, -r * 0.7, -r * 0.25), { borde: 0.9, alza: 0.5 }); mancha(c, luz, poli(0, -r * 0.8, r * 0.12, -r * 0.1, -r * 0.15, r * 0.75, -r * 0.5, -r * 0.2)); }); },
    moneda: () => deIcono('monedas', 9), sopa: () => deIcono('sopa', 15), iman: () => deIcono('iman', 13),
    cofre: () => cuadrada('cofre', 24, (c) => { papel(c, '#6d7a45', caja(-20, -6, 40, 22, 2)); papel(c, '#8a9857', caja(-22, -16, 44, 12, 2)); papel(c, '#d8443a', poli(-4, -13, 4, -13, 4, -10, 7, -10, 7, -6, -7, -6, -7, -10, -4, -10), { alza: 0, borde: 0.8 }); papel(c, '#ffd23f', caja(-5, -7, 10, 9, 2)); trazo(c, '#4b5430', 2, (k) => { k.moveTo(-13, 0); k.lineTo(-13, 12); k.moveTo(13, 0); k.lineTo(13, 12); }); })
  };
  const tuerca = (r) => (k) => { for (let i = 0; i < 6; i++) k[i ? 'lineTo' : 'moveTo'](Math.cos(i / 6 * TAU) * r, Math.sin(i / 6 * TAU) * r); k.closePath(); };
  const BALAS = {
    nieve: (r, frio) => cuadrada('bn' + r + frio, r + 2, (c) => { papel(c, frio ? '#f2b63a' : '#dfe6e6', tuerca(r * 1.12)); papel(c, frio ? '#7a4a16' : '#5a5653', ovalo(0, 0, r * 0.42), { alza: 0, borde: 0.8 }); }),
    palomita: (r) => cuadrada('bp' + r, r + 3, (c) => { for (const [x, y] of [[-0.45, 0], [0.45, -0.1], [0, -0.5], [0, 0.45]]) papel(c, '#fff3c0', ovalo(x * r, y * r, r * 0.62), { alza: 0, borde: 0.9 }); mancha(c, '#f0a83a', ovalo(0, 0, r * 0.34)); }),
    pizza: (r) => cuadrada('bz' + r, r + 3, (c) => { papel(c, '#c97f35', ovalo(0, 0, r)); papel(c, '#ffcf52', ovalo(0, 0, r * 0.8), { alza: 0, borde: 0.8 }); for (let i = 0; i < 5; i++) papel(c, '#c8392f', ovalo(Math.cos(i * 1.26) * r * 0.46, Math.sin(i * 1.26) * r * 0.46, r * 0.18), { alza: 0, borde: 0.7 }); trazo(c, '#a8652c', 0.8, (k) => { for (let i = 0; i < 3; i++) { const g = i / 3 * Math.PI; k.moveTo(Math.cos(g) * r, Math.sin(g) * r); k.lineTo(-Math.cos(g) * r, -Math.sin(g) * r); } }); }),
    refresco: (r) => cuadrada('br' + r, r * 2.4, (c) => { papel(c, '#ffb52e', poli(-r * 1.2, -r * 0.5, -r * 2.3, 0, -r * 1.2, r * 0.5), { alza: 0, borde: 0.8 }); papel(c, '#d8443a', poli(-r * 1.3, -r * 0.55, r * 1.1, -r * 0.8, r * 1.1, r * 0.8, -r * 1.3, r * 0.55)); papel(c, '#fff3e0', caja(r * 0.9, -r * 0.9, r * 0.45, r * 1.8, 1.5), { alza: 0 }); papel(c, '#ffd23f', ovalo(-r * 0.1, 0, r * 0.38), { alza: 0, borde: 0.8 }); })
  };
  const sarten = (r, evo) => cuadrada('sa' + r + evo, r * 2, (c) => { papel(c, '#6b4a32', caja(r * 0.6, -r * 0.18, r * 1.25, r * 0.36, 2)); papel(c, evo ? '#e8502a' : '#3b3a40', ovalo(0, 0, r)); papel(c, evo ? '#ffab35' : '#5b5a62', ovalo(0, 0, r * 0.76), { alza: 0, borde: 0.8 }); if (!evo) { papel(c, '#fff8ea', ovalo(0, 0, r * 0.54, r * 0.48), { alza: 0, borde: 0.8 }); papel(c, '#ffbe2e', ovalo(0, 0, r * 0.25), { alza: 0, borde: 0.8 }); } });

  /* ---------- Eventos ---------- */
  function evento(e) {
    if (e.t === 'dano') { if (numeros.length < 30) numeros.push({ x: e.x + Math.random() * 12 - 6, y: e.y, n: String(Math.max(1, Math.round(e.n))), t: 0, c: e.critico }); }
    else if (e.t === 'muere') { const j = ZOMBIS[e.tipo].jefe; confeti(e.x, e.y - 14, j ? 60 : 6, j ? 260 : 120); humear(e.x, e.y - 8, j ? 14 : 2, j ? 90 : 26); if (j) temblor = 0.6; }
    else if (e.t === 'explosion') { ondas.push({ x: e.x, y: e.y, r: e.r, t: 0 }); humear(e.x, e.y, 5, e.r * 1.4); temblor = Math.max(temblor, 0.12); }
    else if (e.t === 'rayo') rayos.push({ p: e.puntos, t: 0 });
    else if (e.t === 'golpe') { temblor = Math.max(temblor, 0.22); golpe = 0.25; }
    else if (e.t === 'evo' || e.t === 'revive' || e.t === 'victoria') e.t !== 'evo' && (temblor = 0.4);
  }
  function confeti(x, y, n, v) {
    for (let i = 0; i < n && papeles.length < 260; i++) { const a = Math.random() * TAU, q = v * (0.3 + Math.random() * 0.7); papeles.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, t: 0, g: Math.random() * 6, c: CONFETI[Math.floor(Math.random() * CONFETI.length)] }); }
  }
  function humear(x, y, n, v) { for (let i = 0; i < n && polvo.length < 60; i++) { const a = Math.random() * TAU; polvo.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 14, r: 5 + Math.random() * 6, t: 0 }); } }
  function limpiar() { polvo.length = papeles.length = numeros.length = rayos.length = ondas.length = 0; temblor = golpe = 0; }
  function vivos(l, dt, dura) { let n = 0; for (const o of l) { o.t += dt; if (o.t < dura) l[n++] = o; } l.length = n; }

  function medir() {
    W = pantalla.ancho; H = pantalla.alto; E = W / VISTA; figuras = {};
    vista.alto = H / E;
    portada = null;
    // luz de atardecer: cálida al centro y oscura en los bordes; se estira a toda la pantalla
    ambiente = fijo(96, 160, 1, (c) => { c.scale(1, 160 / 96); const g = c.createRadialGradient(48, 46, 20, 48, 48, 70); g.addColorStop(0, 'rgba(255,190,110,.07)'); g.addColorStop(0.55, 'rgba(190,80,50,.08)'); g.addColorStop(1, 'rgba(40,12,34,.62)'); c.fillStyle = g; c.fillRect(0, 0, 96, 96); });
    ceniza.length = 0; for (let i = 0; i < 26; i++) ceniza.push({ x: Math.random(), y: Math.random(), v: 0.5 + Math.random(), r: 1 + Math.random() * 1.8, c: i % 4 ? 'rgba(235,220,200,.55)' : '#ffa23d' });
  }

  /** s: simulación o null (portada, para el fondo del inicio). palanca: dedo en pantalla. */
  function dibujar(s, dt, palanca) {
    reloj += dt; temblor = Math.max(0, temblor - dt); golpe = Math.max(0, golpe - dt);
    if (!s) { portada ||= fijo(W, H, pantalla.densidad, (c) => pintarPortada(c, W, H)); ctx.drawImage(portada, 0, 0, W, H); adelantar(); return; }
    const cx = s.x, cy = s.y - 10;
    const mx = temblor ? (Math.random() - 0.5) * temblor * 22 : 0, my = temblor ? (Math.random() - 0.5) * temblor * 22 : 0;
    ctx.save(); ctx.scale(E, E); ctx.translate(vista.ancho / 2 - cx + mx, vista.alto / 2 - cy + my);
    orden.length = 0; suelo(cx, cy);
    mundo(s, dt);
    ctx.restore();
    clima(s, dt);
    if (golpe > 0) { ctx.fillStyle = `rgba(214,40,50,${golpe * 0.9})`; ctx.fillRect(0, 0, W, H); }
    if (s.jefe) flechaJefe(s);
    if (palanca && palanca.activa) {
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.fillStyle = 'rgba(28,14,12,.22)';
      ctx.beginPath(); ctx.arc(palanca.x0, palanca.y0, palanca.radio, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(palanca.x0 + palanca.dx * palanca.radio, palanca.y0 + palanca.dy * palanca.radio, 20, 0, TAU); ctx.fill();
    }
  }
  function clima(s, dt) {
    ctx.drawImage(ambiente, 0, 0, W, H);
    for (const c of ceniza) { // brasas y ceniza al viento
      c.y -= dt * 0.035 * c.v; c.x += dt * (0.03 + Math.sin(reloj + c.v * 9) * 0.02) * c.v;
      const x = (((c.x - s.x * E / W * 0.6) % 1) + 1) % 1 * W, y = (((c.y - s.y * E / H * 0.6) % 1) + 1) % 1 * H;
      ctx.fillStyle = c.c; ctx.fillRect(x, y, c.r * 1.4, c.r);
    }
  }
  /** Se vuelve translúcido si tapa al héroe. */
  function adorno(o, s) {
    const f = lamina('a' + o.o, 136, 118, 62, 104, 1, ADORNOS[o.o]), tapa = o.o !== 'matas' && o.y > s.y && o.y - s.y < 74 && Math.abs(o.x - s.x) < 46;
    if (tapa) ctx.globalAlpha = 0.45;
    copiar(f, o.x, o.y);
    if (o.o === 'fuego') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.8 + Math.sin(reloj * 11 + o.x) * 0.15; copiar(brillo('#ff7a20', 70), o.x, o.y - 24); ctx.restore();
      copiar(lamina('llama' + Math.floor(reloj * 9 + Math.abs(o.x)) % 3, 40, 48, 20, 44, 1, llama(Math.floor(reloj * 9 + Math.abs(o.x)) % 3)), o.x, o.y - 31);
    }
    ctx.globalAlpha = 1;
  }
  const brillo = (color, r) => figuras['luz' + color] ||= { l: fijo(64, 64, 1, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, color + '66'); g.addColorStop(0.5, color + '22'); g.addColorStop(1, color + '00'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), x: -r, y: -r, w: r * 2, h: r * 2 };

  function mundo(s, dt) {
    const mitad = vista.ancho / 2 + 60, alta = vista.alto / 2 + 90, dentro = (o) => Math.abs(o.x - s.x) < mitad && Math.abs(o.y - s.y) < alta;
    // nube de calcetines, en el suelo
    for (const a of s.armas) if (a.id === 'calcetines') {
      const r = a.v.area * s.v.area;
      ctx.fillStyle = a.nivel > NIVEL_ARMA ? 'rgba(170,80,200,.26)' : 'rgba(130,190,60,.28)'; ctx.beginPath();
      for (let i = 0; i < 9; i++) { const g = i / 9 * TAU + reloj * 0.6, q = r * 0.72, k = r * (0.34 + Math.sin(reloj * 3 + i * 2) * 0.03), x = s.x + Math.cos(g) * q, y = s.y - 8 + Math.sin(g) * q; ctx.moveTo(x + k, y); ctx.arc(x, y, k, 0, TAU); }
      ctx.moveTo(s.x + r * 0.8, s.y - 8); ctx.arc(s.x, s.y - 8, r * 0.8, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(40,18,22,.32)'; ctx.beginPath(); sombra(s.x + 3, s.y, 15);
    for (const z of s.zombis) if (dentro(z)) { orden.push({ y: z.y, x: z.x, q: 'zombi', o: z }); sombra(z.x + 3, z.y, z.radio * 1.2); }
    ctx.fill();
    // aro para no perder al héroe entre la horda
    ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,214,80,.9)'; ctx.beginPath(); ctx.ellipse(s.x, s.y, 17, 7, 0, 0, TAU); ctx.stroke();
    for (const c of s.cosas) if (Math.abs(c.x - s.x) < mitad - 45 && Math.abs(c.y - s.y) < alta - 75) copiar(COSAS[c.tipo](c.n), c.x, c.y - 5 + (c.tipo === 'xp' ? 0 : Math.sin(reloj * 4 + c.x) * 2.5));
    orden.push({ y: s.y, x: s.x, q: 'heroe' });
    const gato = s.armas.find((a) => a.id === 'gato');
    if (gato && s.gx !== undefined) orden.push({ y: s.gy, x: s.gx, q: 'gato' });
    orden.sort((a, b) => a.y - b.y);
    for (const o of orden) {
      if (o.q === 'adorno') adorno(o, s);
      else if (o.q === 'zombi') {
        const z = o.o, salto = Math.abs(Math.sin(z.fase + reloj * 8)) * 3, avisa = z.aviso > 0 ? Math.sin(reloj * 60) * 3 : 0;
        parado(figuraZombi(z, z.blanco > 0), z.x + avisa, z.y - salto, z.dir || (z.vx < 0 ? -1 : 1), Math.sin(z.fase + reloj * 8) * 0.07);
        if (z.lento > 0.6) { ctx.fillStyle = 'rgba(120,170,50,.5)'; ctx.beginPath(); ctx.ellipse(z.x, z.y - 2, z.radio * 1.1, z.radio * 0.5, 0, 0, TAU); ctx.fill(); }
      } else if (o.q === 'gato') parado(lamina('gato', 80, 66, 40, 60, 0.5, dibujarGato), s.gx, s.gy, s.mira, 0);
      else heroe(s);
    }
    // sartenes, balas y escupitajos
    for (const a of s.armas) if (a.id === 'sarten') for (let i = 0; i < a.v.tiros; i++) {
      const g = s.angulo + i / a.v.tiros * TAU, r = a.v.distancia * s.v.area;
      girado(sarten(Math.round(a.v.radio * s.v.area), a.nivel > NIVEL_ARMA), s.x + Math.cos(g) * r, s.y - 12 + Math.sin(g) * r, g);
    }
    for (const b of s.balas) girado(BALAS[b.tipo](Math.round(b.radio), !!b.frio), b.x, b.y, b.ang);
    for (const e of s.escupitajos) copiar(e.tipo === 'cartero' ? cuadrada('carta', 11, (c) => { papel(c, '#fff', caja(-10, -7, 20, 14, 2)); trazo(c, '#d5372f', 1.8, (k) => { k.moveTo(-9, -6); k.lineTo(0, 1); k.lineTo(9, -6); }); }) : cuadrada('esc' + e.radio + e.tipo, e.radio + 3, (c) => { papel(c, e.tipo === 'basuron' ? '#ff7ad9' : '#c6ff3d', ovalo(0, 0, e.radio + 1)); mancha(c, '#fff', ovalo(-2, -2, 2)); }), e.x, e.y);
    // efectos
    vivos(ondas, dt, 0.35); vivos(rayos, dt, 0.18); vivos(papeles, dt, 0.6); vivos(numeros, dt, 0.55); vivos(polvo, dt, 0.5);
    ctx.fillStyle = '#d9c3a0';
    for (const p of polvo) { const k = p.t / 0.5; p.x += p.vx * dt; p.y += p.vy * dt; ctx.globalAlpha = 0.55 * (1 - k); ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.7 + k), 0, TAU); ctx.fill(); }
    for (const o of ondas) { // estallido dentado, como recorte
      const k = o.t / 0.35, r = o.r * (0.6 + k * 0.4);
      ctx.globalAlpha = 1 - k * k;
      for (const [q, col] of [[1, '#e8502a'], [0.74, '#ffab35'], [0.42, '#fff3c0']]) { ctx.beginPath(); for (let i = 0; i < 22; i++) { const g = i / 22 * TAU + o.x, w = r * q * (i % 2 ? 0.76 : 1); ctx[i ? 'lineTo' : 'moveTo'](o.x + Math.cos(g) * w, o.y + Math.sin(g) * w); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); if (q === 1) { ctx.lineWidth = 1.5; ctx.strokeStyle = TINTA; ctx.stroke(); } }
    }
    ctx.lineJoin = 'round';
    for (const r of rayos) { ctx.globalAlpha = 1 - r.t / 0.18; ctx.beginPath(); for (let i = 0; i < r.p.length; i += 2) ctx[i ? 'lineTo' : 'moveTo'](r.p[i], r.p[i + 1]); ctx.lineWidth = 6; ctx.strokeStyle = '#ff3b4e'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); }
    for (const p of papeles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= 0.96; ctx.globalAlpha = Math.min(1, (0.6 - p.t) * 4); ctx.fillStyle = p.c; const k = Math.abs(Math.sin(p.g + p.t * 12)); ctx.fillRect(p.x - 2.5, p.y - 2.5 * k, 5, 1 + 4 * k); }
    ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(28,14,12,.9)';
    for (const n of numeros) { ctx.globalAlpha = Math.min(1, (0.55 - n.t) * 5); ctx.font = `800 ${n.c ? 16 : 11}px system-ui, sans-serif`; ctx.fillStyle = n.c ? '#ffd23f' : '#fff'; const y = n.y - n.t * 34; ctx.strokeText(n.n, n.x, y); ctx.fillText(n.n, n.x, y); }
    ctx.globalAlpha = 1;
  }
  function parado(f, x, y, lado, giro) { ctx.save(); ctx.translate(x, y); ctx.scale(lado, 1); if (giro) ctx.rotate(giro); ctx.drawImage(f.l, f.x, f.y, f.w, f.h); ctx.restore(); }
  function girado(f, x, y, g) { ctx.save(); ctx.translate(x, y); ctx.rotate(g); ctx.drawImage(f.l, f.x, f.y, f.w, f.h); ctx.restore(); }
  function heroe(s) {
    const anda = Math.hypot(s.dx, s.dy) > 0.08 && !s.fin, f = Math.sin(reloj * 13), p = anda ? (f > 0 ? 1 : -1) : 0;
    const parpadea = s.gracia > 0 && !s.fin && Math.sin(reloj * 45) > 0;
    const fig = persona('heroe' + p, 0.5, (c) => dibujarPersonaje(c, aspecto, { paso: p }), parpadea);
    if (s.fin) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(-1.45); ctx.drawImage(fig.l, fig.x, fig.y, fig.w, fig.h); ctx.restore(); return; }
    parado(fig, s.x, s.y - (anda ? Math.abs(f) * 4 : 0), s.mira, anda ? f * 0.07 : 0);
    // vida
    const k = Math.max(0, s.vida / s.v.vida);
    ctx.fillStyle = 'rgba(28,14,12,.85)'; ctx.beginPath(); ctx.roundRect(s.x - 19, s.y + 6, 38, 6, 3); ctx.fill();
    ctx.fillStyle = k > 0.5 ? '#5fd35f' : k > 0.25 ? '#ffc23d' : '#ff4b4b'; if (k > 0.03) { ctx.beginPath(); ctx.roundRect(s.x - 18, s.y + 7, 36 * k, 4, 2); ctx.fill(); }
  }
  function flechaJefe(s) {
    const x = (s.jefe.x - s.x) * E, y = (s.jefe.y - s.y) * E, a = W / 2 - 26, b = H / 2 - 96;
    if (Math.abs(x) < a && Math.abs(y) < b) return;
    const k = Math.min(a / Math.max(1, Math.abs(x)), b / Math.max(1, Math.abs(y)));
    ctx.save(); ctx.translate(W / 2 + x * k, H / 2 + y * k); ctx.rotate(Math.atan2(y, x)); papel(ctx, '#e2473f', poli(16, 0, -10, -12, -4, 0, -10, 12)); ctx.restore();
  }
  medir();
  return { medir, dibujar, evento, limpiar, vista, vestir(a) { aspecto = a; for (const k of Object.keys(figuras)) if (k.startsWith('heroe')) delete figuras[k]; } };
}
