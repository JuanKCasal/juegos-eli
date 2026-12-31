// Dibuja el mundo visto desde arriba. Las figuras se dibujan una vez en lienzos aparte y luego solo se copian.
import { VISTA, ZOMBIS, NIVEL_ARMA } from './balance.js';
import { dibujarPersonaje, dibujarGallina, dibujarMuneco, dibujarGato, VECINOS, TIPOS, papel, ovalo, poli, caja, trazo } from './personaje.js';

const TAU = Math.PI * 2;
const MARCO = { ancho: 120, alto: 160, pies: 144 }; // espacio de una figura, en sus propias medidas
const CONFETI = ['#e2473f', '#ffd23f', '#57b85a', '#3d7de0', '#ee6fb1', '#a9c878'];
const azarDe = (x, y, k) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

export function crearDibujo(pantalla) {
  const { ctx } = pantalla;
  let W = 0, H = 0, E = 1, reloj = 0, temblor = 0, figuras = {}, aspecto = null, golpe = 0;
  const vista = { ancho: VISTA, alto: VISTA * 2 };
  const papeles = [], numeros = [], rayos = [], ondas = [], orden = [];

  /** Lienzo con una figura ya dibujada. `u` es su escala en unidades de mundo. */
  function lamina(clave, w, h, ox, oy, u, pinta, blanca) {
    if (figuras[clave]) return figuras[clave];
    const k = E * pantalla.densidad * u, l = document.createElement('canvas');
    l.width = Math.ceil(w * k); l.height = Math.ceil(h * k);
    const c = l.getContext('2d');
    c.scale(k, k); c.translate(ox, oy); pinta(c);
    if (blanca) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-ox, -oy, w, h); }
    return (figuras[clave] = { l, x: -ox * u, y: -oy * u, w: w * u, h: h * u });
  }
  const persona = (clave, u, pinta, blanca) => lamina(clave + (blanca ? '*' : ''), MARCO.ancho, MARCO.alto, MARCO.ancho / 2, MARCO.pies, u, pinta, blanca);
  const cuadrada = (clave, r, pinta) => lamina(clave, r * 2 + 6, r * 2 + 6, r + 3, r + 3, 1, pinta);
  const copiar = (f, x, y) => ctx.drawImage(f.l, x + f.x, y + f.y, f.w, f.h);

  function figuraZombi(z, blanca) {
    const t = z.tipo, u = z.radio / (t === 'gallina' ? 18 : 22), p = Math.sin(z.fase + reloj * (t === 'corredor' ? 14 : 8)) > 0 ? 1 : -1;
    if (t === 'gallina') return persona('gallina', u, dibujarGallina, blanca);
    if (t === 'muneco') return persona('muneco', u, dibujarMuneco, blanca);
    const a = t === 'comun' ? VECINOS[z.aspecto] : TIPOS[t];
    return persona(t + (t === 'comun' ? z.aspecto : '') + p, u, (c) => dibujarPersonaje(c, a, { zombi: true, paso: p }), blanca);
  }

  /* ---------- Pueblo nevado ---------- */
  const ADORNOS = {
    pino(c) { papel(c, '#6b4a32', caja(-4, -14, 8, 14, 2)); for (const [y, a] of [[-10, 26], [-28, 21], [-45, 15]]) { papel(c, '#2f7a57', poli(-a, y, a, y, 0, y - 30)); papel(c, '#f4faff', poli(-a * 0.42, y - 17, 0, y - 30, a * 0.42, y - 17, a * 0.15, y - 14, 0, y - 18, -a * 0.18, y - 13)); } },
    farol(c) { papel(c, '#3c4256', caja(-2.5, -78, 5, 78, 2)); papel(c, '#3c4256', caja(-7, -4, 14, 5, 2)); papel(c, '#ffe58a', ovalo(0, -82, 9, 10)); papel(c, '#f4faff', caja(-10, -95, 20, 6, 3)); },
    letrero(c) { papel(c, '#8b96a5', caja(-2, -34, 4, 34, 1)); papel(c, '#ffd23f', poli(0, -62, 17, -45, 0, -28, -17, -45)); trazo(c, '#2b2b36', 3, (k) => { k.moveTo(0, -54); k.lineTo(0, -43); k.moveTo(0, -37); k.lineTo(0, -36.5); }); },
    tumba(c) { papel(c, '#98a3b3', (k) => { k.moveTo(-14, 0); k.lineTo(-14, -20); k.arc(0, -20, 14, Math.PI, 0); k.lineTo(14, 0); k.closePath(); }); trazo(c, '#66707f', 2.4, (k) => { k.moveTo(0, -27); k.lineTo(0, -11); k.moveTo(-6, -21); k.lineTo(6, -21); }); papel(c, '#f4faff', ovalo(0, 0, 19, 5)); },
    grifo(c) { papel(c, '#e2473f', caja(-7, -20, 14, 20, 3)); papel(c, '#e2473f', ovalo(0, -21, 8, 6)); papel(c, '#c23a33', caja(-12, -16, 24, 6, 3)); papel(c, '#f4faff', ovalo(0, -27, 6, 3)); },
    muneco(c) { papel(c, '#f4faff', ovalo(0, -12, 17, 13)); papel(c, '#fff', ovalo(0, -33, 12, 11)); c.fillStyle = '#2b2b36'; for (const [x, y] of [[-4, -35], [4, -35], [0, -14], [0, -8]]) { c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); } papel(c, '#ff8a2b', poli(0, -33, 12, -31, 0, -29)); },
    arbusto(c) { for (const [x, y, r] of [[-11, -8, 10], [10, -8, 11], [0, -14, 12]]) papel(c, '#4b8f6a', ovalo(x, y, r, r * 0.85)); papel(c, '#f4faff', ovalo(0, -22, 10, 4)); }
  };
  const NOMBRES = ['pino', 'pino', 'pino', 'arbusto', 'farol', 'muneco', 'tumba', 'letrero', 'grifo'];
  const CASILLA = 118, CALLE = 760, ANCHO_CALLE = 92;
  const enCalle = (v) => Math.abs(((v % CALLE) + CALLE) % CALLE - CALLE / 2) < ANCHO_CALLE / 2 + 22;

  function suelo(cx, cy) {
    ctx.fillStyle = '#cfddec'; ctx.fillRect(cx - vista.ancho / 2 - 12, cy - vista.alto / 2 - 12, vista.ancho + 24, vista.alto + 24);
    const x0 = cx - vista.ancho / 2 - 14, x1 = cx + vista.ancho / 2 + 14, y0 = cy - vista.alto / 2 - 14, y1 = cy + vista.alto / 2 + 14;
    // manchas de nieve
    ctx.fillStyle = '#e3edf6'; ctx.beginPath();
    for (let i = Math.floor((x0 - 60) / 150); i <= (x1 + 60) / 150; i++) for (let j = Math.floor((y0 - 40) / 150); j <= (y1 + 40) / 150; j++) {
      const x = (i + azarDe(i, j, 1)) * 150, y = (j + azarDe(i, j, 2)) * 150, r = 26 + azarDe(i, j, 3) * 34;
      ctx.moveTo(x + r, y); ctx.ellipse(x, y, r, r * 0.42, 0, 0, TAU);
    }
    ctx.fill();
    // calles
    const calles = (a, b) => { const l = []; for (let k = Math.floor((a - CALLE) / CALLE); k <= b / CALLE + 1; k++) { const v = (k + 0.5) * CALLE; if (v > a - ANCHO_CALLE && v < b + ANCHO_CALLE) l.push(v); } return l; };
    const vs = calles(x0, x1), hs = calles(y0, y1), m = ANCHO_CALLE / 2;
    ctx.fillStyle = '#f4f9fd'; for (const v of vs) ctx.fillRect(v - m - 7, y0, ANCHO_CALLE + 14, y1 - y0); for (const v of hs) ctx.fillRect(x0, v - m - 7, x1 - x0, ANCHO_CALLE + 14);
    ctx.fillStyle = '#8b95a8'; for (const v of vs) ctx.fillRect(v - m, y0, ANCHO_CALLE, y1 - y0); for (const v of hs) ctx.fillRect(x0, v - m, x1 - x0, ANCHO_CALLE);
    ctx.fillStyle = '#ffe08a';
    for (const v of vs) for (let y = Math.floor(y0 / 46) * 46; y < y1; y += 46) if (!enCalle(y + 11)) ctx.fillRect(v - 2, y, 4, 22);
    for (const v of hs) for (let x = Math.floor(x0 / 46) * 46; x < x1; x += 46) if (!enCalle(x + 11)) ctx.fillRect(x, v - 2, 22, 4);
    // adornos: entran en el orden por altura para que se pueda pasar por detrás
    for (let i = Math.floor((x0 - 30) / CASILLA); i <= (x1 + 30) / CASILLA; i++) for (let j = Math.floor(y0 / CASILLA); j <= (y1 + 95) / CASILLA; j++) {
      if (azarDe(i, j, 4) > 0.5 || (!i && !j)) continue;
      const x = (i + 0.15 + azarDe(i, j, 5) * 0.7) * CASILLA, y = (j + 0.15 + azarDe(i, j, 6) * 0.7) * CASILLA;
      if (enCalle(x) || enCalle(y)) continue;
      orden.push({ y, x, q: 'adorno', o: NOMBRES[Math.floor(azarDe(i, j, 7) * NOMBRES.length)] });
    }
  }
  const sombra = (x, y, r) => { ctx.moveTo(x + r, y); ctx.ellipse(x, y, r, r * 0.38, 0, 0, TAU); };

  /* ---------- Cosas ---------- */
  const COSAS = {
    xp: (n) => cuadrada(n >= 5 ? 'xpG' : n > 1 ? 'xpM' : 'xpP', 8, (c) => papel(c, n >= 5 ? '#ff6fb0' : n > 1 ? '#57d07a' : '#4fb4ff', poli(0, -7, 5, 0, 0, 7, -5, 0))),
    moneda: () => cuadrada('moneda', 9, (c) => { papel(c, '#ffc928', ovalo(0, 0, 7, 8)); trazo(c, '#c98a10', 1.6, (k) => k.ellipse(0, 0, 3.6, 4.6, 0, 0, TAU)); }),
    sopa: () => cuadrada('sopa', 14, (c) => { papel(c, '#fff', (k) => { k.moveTo(-12, -2); k.lineTo(12, -2); k.quadraticCurveTo(10, 11, 0, 11); k.quadraticCurveTo(-10, 11, -12, -2); }); papel(c, '#ff8a2b', ovalo(0, -2, 12, 4)); trazo(c, '#fff', 2, (k) => { k.moveTo(-4, -7); k.quadraticCurveTo(-1, -10, -4, -13); k.moveTo(4, -7); k.quadraticCurveTo(7, -10, 4, -13); }); }),
    iman: () => cuadrada('iman', 13, (c) => { trazo(c, '#e2473f', 7, (k) => { k.arc(0, 0, 7, 0, Math.PI, false); }); c.fillStyle = '#eef'; c.fillRect(-10.5, -6, 7, 5); c.fillRect(3.5, -6, 7, 5); }),
    cofre: () => cuadrada('cofre', 20, (c) => { papel(c, '#a8652c', caja(-17, -4, 34, 18, 3)); papel(c, '#c47a36', (k) => { k.moveTo(-17, -4); k.quadraticCurveTo(-16, -17, 0, -17); k.quadraticCurveTo(16, -17, 17, -4); k.closePath(); }); papel(c, '#ffd23f', caja(-4, -8, 8, 10, 2)); })
  };
  const BALAS = {
    nieve: (r, frio) => cuadrada('bn' + r + frio, r + 2, (c) => { papel(c, frio ? '#8fdcff' : '#ffffff', ovalo(0, 0, r)); c.fillStyle = 'rgba(90,140,200,.35)'; c.beginPath(); c.arc(r * 0.25, r * 0.25, r * 0.5, 0, TAU); c.fill(); }),
    palomita: (r) => cuadrada('bp' + r, r + 3, (c) => { for (const [x, y] of [[-0.45, 0], [0.45, -0.1], [0, -0.5], [0, 0.45]]) papel(c, '#fff3c0', ovalo(x * r, y * r, r * 0.62)); c.fillStyle = '#f0a83a'; c.beginPath(); c.arc(0, 0, r * 0.3, 0, TAU); c.fill(); }),
    pizza: (r) => cuadrada('bz' + r, r + 3, (c) => { papel(c, '#d98a3a', ovalo(0, 0, r)); papel(c, '#ffd65c', ovalo(0, 0, r * 0.8)); c.fillStyle = '#d5372f'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.cos(i * 1.26) * r * 0.46, Math.sin(i * 1.26) * r * 0.46, r * 0.17, 0, TAU); c.fill(); } }),
    refresco: (r) => cuadrada('br' + r, r * 2, (c) => { papel(c, '#7a3a20', caja(-r * 1.3, -r * 0.6, r * 2, r * 1.2, r * 0.4)); papel(c, '#fff', caja(-r * 0.8, -r * 0.6, r * 0.9, r * 1.2, 1)); papel(c, '#e2473f', caja(r * 0.6, -r * 0.35, r * 0.7, r * 0.7, 2)); })
  };
  const sarten = (r, evo) => cuadrada('sa' + r + evo, r * 2, (c) => { papel(c, '#6b4a32', caja(r * 0.6, -r * 0.18, r * 1.25, r * 0.36, 2)); papel(c, evo ? '#ff6a2b' : '#3b3f4e', ovalo(0, 0, r)); c.fillStyle = evo ? '#ffb03a' : '#575d70'; c.beginPath(); c.arc(0, 0, r * 0.74, 0, TAU); c.fill(); if (!evo) { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r * 0.5, 0, TAU); c.fill(); c.fillStyle = '#ffc928'; c.beginPath(); c.arc(0, 0, r * 0.24, 0, TAU); c.fill(); } });

  /* ---------- Eventos ---------- */
  function evento(e) {
    if (e.t === 'dano') { if (numeros.length < 30) numeros.push({ x: e.x + Math.random() * 12 - 6, y: e.y, n: String(Math.max(1, Math.round(e.n))), t: 0, c: e.critico }); }
    else if (e.t === 'muere') { const j = ZOMBIS[e.tipo].jefe; confeti(e.x, e.y - 14, j ? 60 : 6, j ? 260 : 120); if (j) temblor = 0.6; }
    else if (e.t === 'explosion') { ondas.push({ x: e.x, y: e.y, r: e.r, t: 0 }); temblor = Math.max(temblor, 0.12); }
    else if (e.t === 'rayo') rayos.push({ p: e.puntos, t: 0 });
    else if (e.t === 'golpe') { temblor = Math.max(temblor, 0.22); golpe = 0.25; }
    else if (e.t === 'evo' || e.t === 'revive' || e.t === 'victoria') e.t !== 'evo' && (temblor = 0.4);
  }
  function confeti(x, y, n, v) {
    for (let i = 0; i < n && papeles.length < 260; i++) { const a = Math.random() * TAU, q = v * (0.3 + Math.random() * 0.7); papeles.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, t: 0, g: Math.random() * 6, c: CONFETI[Math.floor(Math.random() * CONFETI.length)] }); }
  }
  function limpiar() { papeles.length = numeros.length = rayos.length = ondas.length = 0; temblor = golpe = 0; }
  function vivos(l, dt, dura) { let n = 0; for (const o of l) { o.t += dt; if (o.t < dura) l[n++] = o; } l.length = n; }

  function medir() {
    W = pantalla.ancho; H = pantalla.alto; E = W / VISTA; figuras = {};
    vista.alto = H / E;
  }

  /** s: simulación o null (solo el pueblo, para el fondo del inicio). palanca: dedo en pantalla. */
  function dibujar(s, dt, palanca) {
    reloj += dt; temblor = Math.max(0, temblor - dt); golpe = Math.max(0, golpe - dt);
    const cx = s ? s.x : 380, cy = s ? s.y - 10 : 360 + reloj * 8;
    const mx = temblor ? (Math.random() - 0.5) * temblor * 22 : 0, my = temblor ? (Math.random() - 0.5) * temblor * 22 : 0;
    ctx.save(); ctx.scale(E, E); ctx.translate(vista.ancho / 2 - cx + mx, vista.alto / 2 - cy + my);
    orden.length = 0; suelo(cx, cy);
    if (s) mundo(s, dt); else { orden.sort((a, b) => a.y - b.y); for (const o of orden) adorno(o); }
    ctx.restore();
    if (golpe > 0) { ctx.fillStyle = `rgba(214,40,50,${golpe * 0.9})`; ctx.fillRect(0, 0, W, H); }
    if (s && s.jefe) flechaJefe(s);
    if (palanca && palanca.activa) {
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.fillStyle = 'rgba(30,25,60,.2)';
      ctx.beginPath(); ctx.arc(palanca.x0, palanca.y0, palanca.radio, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(palanca.x0 + palanca.dx * palanca.radio, palanca.y0 + palanca.dy * palanca.radio, 20, 0, TAU); ctx.fill();
    }
  }
  const adorno = (o) => copiar(lamina('a' + o.o, 70, 108, 35, 100, 1, ADORNOS[o.o]), o.x, o.y);

  function mundo(s, dt) {
    const mitad = vista.ancho / 2 + 60, alta = vista.alto / 2 + 90, dentro = (o) => Math.abs(o.x - s.x) < mitad && Math.abs(o.y - s.y) < alta;
    // nube de calcetines, en el suelo
    for (const a of s.armas) if (a.id === 'calcetines') {
      const r = a.v.area * s.v.area;
      ctx.fillStyle = a.nivel > NIVEL_ARMA ? 'rgba(170,80,200,.26)' : 'rgba(130,190,60,.28)'; ctx.beginPath();
      for (let i = 0; i < 9; i++) { const g = i / 9 * TAU + reloj * 0.6, q = r * 0.72, k = r * (0.34 + Math.sin(reloj * 3 + i * 2) * 0.03), x = s.x + Math.cos(g) * q, y = s.y - 8 + Math.sin(g) * q; ctx.moveTo(x + k, y); ctx.arc(x, y, k, 0, TAU); }
      ctx.moveTo(s.x + r * 0.8, s.y - 8); ctx.arc(s.x, s.y - 8, r * 0.8, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(40,50,90,.2)'; ctx.beginPath(); sombra(s.x, s.y, 13);
    for (const z of s.zombis) if (dentro(z)) { orden.push({ y: z.y, x: z.x, q: 'zombi', o: z }); sombra(z.x, z.y, z.radio * 1.05); }
    ctx.fill();
    for (const c of s.cosas) if (Math.abs(c.x - s.x) < mitad - 45 && Math.abs(c.y - s.y) < alta - 75) copiar(COSAS[c.tipo](c.n), c.x, c.y - 5 + (c.tipo === 'xp' ? 0 : Math.sin(reloj * 4 + c.x) * 2.5));
    orden.push({ y: s.y, x: s.x, q: 'heroe' });
    const gato = s.armas.find((a) => a.id === 'gato');
    if (gato && s.gx !== undefined) orden.push({ y: s.gy, x: s.gx, q: 'gato' });
    orden.sort((a, b) => a.y - b.y);
    for (const o of orden) {
      if (o.q === 'adorno') adorno(o);
      else if (o.q === 'zombi') {
        const z = o.o, salto = Math.abs(Math.sin(z.fase + reloj * 8)) * 3, avisa = z.aviso > 0 ? Math.sin(reloj * 60) * 3 : 0;
        parado(figuraZombi(z, z.blanco > 0), z.x + avisa, z.y - salto, z.dir || (z.vx < 0 ? -1 : 1), Math.sin(z.fase + reloj * 8) * 0.07);
        if (z.lento > 0.6) { ctx.fillStyle = 'rgba(120,210,255,.4)'; ctx.beginPath(); ctx.ellipse(z.x, z.y - 2, z.radio * 1.1, z.radio * 0.5, 0, 0, TAU); ctx.fill(); }
      } else if (o.q === 'gato') parado(lamina('gato', 80, 66, 40, 60, 0.5, dibujarGato), s.gx, s.gy, s.mira, 0);
      else heroe(s);
    }
    // sartenes, balas y escupitajos
    for (const a of s.armas) if (a.id === 'sarten') for (let i = 0; i < a.v.tiros; i++) {
      const g = s.angulo + i / a.v.tiros * TAU, r = a.v.distancia * s.v.area;
      girado(sarten(Math.round(a.v.radio * s.v.area), a.nivel > NIVEL_ARMA), s.x + Math.cos(g) * r, s.y - 12 + Math.sin(g) * r, g);
    }
    for (const b of s.balas) girado(BALAS[b.tipo](Math.round(b.radio), !!b.frio), b.x, b.y, b.ang);
    for (const e of s.escupitajos) copiar(e.tipo === 'cartero' ? cuadrada('carta', 11, (c) => { papel(c, '#fff', caja(-10, -7, 20, 14, 2)); trazo(c, '#d5372f', 1.8, (k) => { k.moveTo(-9, -6); k.lineTo(0, 1); k.lineTo(9, -6); }); }) : cuadrada('esc' + e.radio + e.tipo, e.radio + 3, (c) => { papel(c, e.tipo === 'muneco' ? '#7fd4ff' : '#b8f23a', ovalo(0, 0, e.radio + 1)); c.fillStyle = '#fff'; c.beginPath(); c.arc(-2, -2, 2, 0, TAU); c.fill(); }), e.x, e.y);
    // efectos
    vivos(ondas, dt, 0.35); vivos(rayos, dt, 0.18); vivos(papeles, dt, 0.6); vivos(numeros, dt, 0.55);
    for (const o of ondas) { const k = o.t / 0.35; ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (0.5 + k * 0.5), 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#a2542b'; ctx.stroke(); }
    ctx.lineJoin = 'round';
    for (const r of rayos) { ctx.globalAlpha = 1 - r.t / 0.18; ctx.beginPath(); for (let i = 0; i < r.p.length; i += 2) ctx[i ? 'lineTo' : 'moveTo'](r.p[i], r.p[i + 1]); ctx.lineWidth = 6; ctx.strokeStyle = '#ff3b4e'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); }
    for (const p of papeles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= 0.96; ctx.globalAlpha = Math.min(1, (0.6 - p.t) * 4); ctx.fillStyle = p.c; const k = Math.abs(Math.sin(p.g + p.t * 12)); ctx.fillRect(p.x - 2.5, p.y - 2.5 * k, 5, 1 + 4 * k); }
    ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,25,60,.85)';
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
    ctx.fillStyle = 'rgba(30,25,60,.75)'; ctx.beginPath(); ctx.roundRect(s.x - 19, s.y + 6, 38, 6, 3); ctx.fill();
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
