// Partidas simuladas de «Bastión»: node pruebas/bastion.mjs [campañas] [bueno|normal|novato]
// Cada campaña juega los niveles en orden, gasta los puntos que gana y repite hasta tres veces un nivel perdido.
import { crearBatalla } from '../juegos/bastion/simulacion.js';
import { NIVELES } from '../juegos/bastion/mapas.js';
import { TORRES, TALENTOS, TALENTO, NIVEL_RAMA, NIVEL_MAX, HEROES, datosTorre } from '../juegos/bastion/balance.js';
import { ANCHO } from '../juegos/bastion/hex.js';
import { crearAzar } from '../js/nucleo/azar.js';
const N = Number(process.argv[2]) || 4, FILTRO = process.argv[3];
const ESTILOS = { bueno: { ruido: 0.1, habil: 1, mejora: true }, normal: { ruido: 0.55, habil: 0.45, mejora: true }, novato: { ruido: 1.1, habil: 0.12, mejora: 0.5 } };

function jugar(nivel, talentos, heroe, est, az) {
  const s = crearBatalla({ nivel, talentos, heroe, semilla: Math.floor(az.n() * 1e9) }), cob = new Map(), ruido = () => 1 + (az.n() - 0.5) * 2 * est.ruido * 0.8;
  const cubre = (q, r) => { const k = q.c + ',' + q.f + ',' + r.toFixed(1); let v = cob.get(k); if (v === undefined) { v = 0; for (const c of s.caminos) for (const p of c.pts) if (Math.hypot(p.x - q.x, p.z - q.z) < r * ANCHO) v++; cob.set(k, v / s.caminos.length); } return v; };
  const MUL = { arqueros: 1, catapulta: 1.7, magos: 1.35, ballesta: 1.15 }; let meta = null;
  const vale = (tipo, nv, rama, q) => { const d = datosTorre(tipo, nv, rama, { mods: s.mods, alta: q.tipo === 'colina' || q.alta }); return d.dano * d.cad * MUL[tipo] * (rama ? 1.5 : 1) * cubre(q, d.alcance); };
  function decidir() {
    let mejor = null, v = 0; const n = s.torres.length, cuantas = (t) => s.torres.filter((x) => x.tipo === t).length;
    for (const tipo of Object.keys(MUL)) for (const q of s.tablero.casillas.values()) if (s.puedeConstruir(q.c, q.f)) { const k = vale(tipo, 1, null, q) / s.costo(tipo) * 1.15 * 0.55 ** Math.max(0, cuantas(tipo) * (tipo === 'arqueros' ? 2.4 : 4) - n) * ruido(); if (k > v) { v = k; mejor = { tipo, q, costo: s.costo(tipo) }; } }
    if (n >= 3 + s.oleada * 0.8 && est.mejora && az.n() < (est.mejora === true ? 1 : est.mejora)) for (const t of s.torres) if (t.nivel < NIVEL_MAX && TORRES[t.tipo].aura !== true) { const ramas = Object.keys(TORRES[t.tipo].ramas), r = t.rama || (t.nivel === NIVEL_RAMA ? ramas[Math.floor(az.n() * 3)] : null), c = s.costo(t.tipo, t.nivel + 1), k = (vale(t.tipo, t.nivel + 1, r, t) - vale(t.tipo, t.nivel, t.rama, t)) / c * 1.1 * ruido(); if (k > v) { v = k; mejor = { t, rama: r, costo: c }; } }
    return mejor;
  }
  let reloj = 0; const H = HEROES[heroe];
  while (s.estado !== 'ganada' && s.estado !== 'perdida' && s.tiempo < 3000) {
    if ((reloj -= 1 / 60) <= 0) {
      reloj = 0.5; meta ||= decidir();
      while (meta && s.oro >= meta.costo) { if (meta.t) s.mejorar(meta.t, meta.rama); else s.construir(meta.tipo, meta.q.c, meta.q.f); meta = decidir(); }
      if (s.estado === 'preparando') s.lanzarOleada(); else if (s.cuenta !== null && est.habil > 0.9 && s.cuenta < 14) s.lanzarOleada();
      if (s.enemigos.length && !s.heroe.caido) for (let i = 0; i < 3; i++) if (!s.heroe.cds[i] && az.n() < est.habil * 0.35) { const q = H.habilidades[i], cerca = s.enemigos.filter((e) => Math.hypot(e.x - s.heroe.x, e.z - s.heroe.z) < (q.radio || 9) * ANCHO).length; if (q.apunta || cerca >= 2 || q.id === 'tormenta') s.habilidad(i); }
    }
    s.paso(1 / 60); s.eventos.length = 0;
  }
  return s;
}
for (const [nombre, est] of Object.entries(ESTILOS)) {
  if (FILTRO && FILTRO !== nombre) continue;
  const filas = NIVELES.map((n) => ({ id: n.id, gana: 0, intentos: 0, est: 0, min: 0, n: 0, torres: 0, tope: 0, llegan: 0 }));
  for (let c = 0; c < N; c++) {
    const az = crearAzar(100 + c * 17), tal = {}, gan = NIVELES.map(() => 0); let libres = 0;
    for (let i = 0; i < NIVELES.length; i++) {
      const f = filas[i]; f.llegan++; let ok = false;
      for (let k = 0; k < 3 && !ok; k++) {
        const hs = Object.keys(HEROES).filter((h) => i >= HEROES[h].pide), s = jugar(i, tal, hs[(c + i) % hs.length], est, az); f.n++; f.min += s.tiempo / 60; f.torres += s.torres.length; f.tope += Math.max(0, ...s.torres.map((t) => t.nivel));
        if (s.estado === 'ganada') { ok = true; if (k === 0) f.intentos++; f.est += s.estrellas; libres += Math.max(0, s.estrellas - gan[i]); gan[i] = s.estrellas; }
        while (libres > 0) { const g = (r) => TALENTOS[r].lista.reduce((a, t) => a + (tal[t.id] || 0), 0), l = Object.values(TALENTO).filter((t) => (tal[t.id] || 0) < t.max && g(t.rama) >= t.tras); if (!l.length) break; const t = l[Math.floor(az.n() * l.length)]; tal[t.id] = (tal[t.id] || 0) + 1; libres--; }
      }
      if (!ok) break; f.gana++;
    }
  }
  console.log(`\n${nombre}: nivel | llegan | gana al 1er intento | termina ganando | estrellas | min | torres | nivel máx.`);
  for (const f of filas) if (f.llegan) console.log(f.id, '|', f.llegan, '|', Math.round(f.intentos / f.llegan * 100) + '%', '|', Math.round(f.gana / f.llegan * 100) + '%', '|', (f.est / Math.max(1, f.gana)).toFixed(1), '|', (f.min / f.n).toFixed(1), '|', (f.torres / f.n).toFixed(0), '|', (f.tope / f.n).toFixed(1));
}
