// Jugador simulado de «Bastión»: lo usan bastion.mjs (campañas) y bastion-ramas.mjs (comparación de torres).
import { crearBatalla } from '../juegos/bastion/simulacion.js';
import { TORRES, NIVEL_RAMA, NIVEL_MAX, HEROES, datosTorre } from '../juegos/bastion/balance.js';
import { ANCHO } from '../juegos/bastion/hex.js';

/* ruido: cuánto se equivoca al valorar. habil: con qué frecuencia usa habilidades. mejora: si mejora torres o solo construye.
   adelanta: llama la oleada antes. mueve: lleva al héroe donde se escapan. */
export const ESTILOS = {
  bueno: { ruido: 0.1, habil: 1, mejora: 1, adelanta: true, mueve: true },
  normal: { ruido: 0.55, habil: 0.45, mejora: 1 },
  novato: { ruido: 1.1, habil: 0.12, mejora: 0.5 }
};
const VALOR = { arqueros: 1, catapulta: 1.7, magos: 1.35, ballesta: 1.15 };

/** Cuánto camino ve una casilla con ese alcance (media de los caminos). */
export function crearCobertura(s) {
  const guardado = new Map();
  return (q, r) => { const k = q.c + ',' + q.f + ',' + r.toFixed(1); let v = guardado.get(k); if (v === undefined) { v = 0; for (const c of s.caminos) for (const p of c.pts) if (Math.hypot(p.x - q.x, p.z - q.z) < r * ANCHO) v++; guardado.set(k, v /= s.caminos.length); } return v; };
}

/** Juega un nivel entero. `op`: opciones de crearBatalla además de nivel, talentos y héroe; `sinHeroe` lo deja fuera. */
export function jugar(nivel, talentos, heroe, est, az, op = {}) {
  const s = crearBatalla({ nivel, talentos, heroe, semilla: Math.floor(az.n() * 1e9), ...op }), cubre = crearCobertura(s), ruido = () => 1 + (az.n() - 0.5) * 1.6 * est.ruido;
  const dps = (tipo, nv, rama, q, aura) => { const d = datosTorre(tipo, nv, rama, { mods: s.mods, aura, alta: q.tipo === 'colina' || q.alta }); return d.dano * d.cad * VALOR[tipo] * (rama ? 1.5 : 1) * cubre(q, d.alcance); };
  const cerca = (a, b, r) => Math.hypot(a.x - b.x, a.z - b.z) < (r + 0.3) * ANCHO;
  const auras = (q, r, nv, rama) => { const d = datosTorre('santuario', nv, rama); let v = (d.oro || 0) * 3; for (const t of s.torres) if (t.tipo !== 'santuario' && !t.aura && cerca(t, q, r)) v += dps(t.tipo, t.nivel, t.rama, t) * (d.dano + d.cad + d.alcance * 1.3); return v; };
  let meta = null, reloj = 0, vigila = 0; const m = { oro: s.oro, rama: null, cerca: [], total: 0 };
  function decidir() {
    let mejor = null, v = 0; const n = s.torres.length, cuantas = (t) => s.torres.filter((x) => x.tipo === t).length, prueba = (k, o) => { if (k > v) { v = k; mejor = o; } };
    for (const q of s.tablero.casillas.values()) if (s.puedeConstruir(q.c, q.f)) {
      for (const tipo of Object.keys(VALOR)) prueba(dps(tipo, 1, null, q) / s.costo(tipo) * 0.63 * 0.55 ** Math.max(0, cuantas(tipo) * (tipo === 'arqueros' ? 2.4 : 4) - n) * ruido(), { tipo, q, costo: s.costo(tipo) });
      if (n >= 5 && !op.sinSantuario) prueba(auras(q, 1, 1, null) / s.costo('santuario') * ruido(), { tipo: 'santuario', q, costo: s.costo('santuario') });
    }
    if (n >= 3 + s.oleada * 0.45 && az.n() < est.mejora) for (const t of s.torres) if (t.nivel < NIVEL_MAX) {
      const ramas = Object.keys(TORRES[t.tipo].ramas), r = t.rama || (t.nivel === NIVEL_RAMA ? ramas[Math.floor(az.n() * 3)] : null), c = s.costo(t.tipo, t.nivel + 1);
      if (t.tipo === 'santuario') { let suma = 0; for (const o of s.torres) if (o.aura && cerca(o, t, t.datos.radio)) suma += dps(o.tipo, o.nivel, o.rama, o); prueba(suma * (r ? 0.1 : 0.04) / c * ruido(), { t, rama: r, costo: c }); continue; }
      prueba((dps(t.tipo, t.nivel + 1, r, t, t.aura || {}) - dps(t.tipo, t.nivel, t.rama, t, t.aura || {})) / c * 1.1 * ruido(), { t, rama: r, costo: c });
    }
    return mejor;
  }
  const H = HEROES[heroe];
  while (s.estado !== 'ganada' && s.estado !== 'perdida' && s.tiempo < 3000) {
    if ((reloj -= 1 / 60) <= 0) {
      reloj = 0.5; meta ||= decidir();
      while (meta && s.oro >= meta.costo) { if (meta.t) s.mejorar(meta.t, meta.rama); else s.construir(meta.tipo, meta.q.c, meta.q.f); if (meta.t?.rama && !m.rama) m.rama = s.oleada; meta = decidir(); }
      if (s.estado === 'preparando') s.lanzarOleada(); else if (s.cuenta !== null && est.adelanta && s.cuenta < 14) s.lanzarOleada(); else if (est.adelanta && s.puedeLlamar() && s.enemigos.length < 9 && !s.enemigos.some((e) => e.def.jefe || e.falta < s.caminos[e.camino].largo * 0.55)) s.lanzarOleada();
      if (s.enemigos.length && !s.heroe.caido) {
        for (let i = 0; i < 3; i++) if (!s.heroe.cds[i] && az.n() < est.habil * 0.35) { const q = H.habilidades[i], n = s.enemigos.filter((e) => cerca(e, s.heroe, (q.radio || 9) - 0.3)).length; if (q.apunta || n >= 2 || q.id === 'tormenta') s.habilidad(i); }
        if (est.mueve && (vigila -= 0.5) <= 0) { vigila = 3; const e = s.enemigos.reduce((a, b) => (!b.def.vuela && !b.def.jefe && (!a || b.falta < a.falta) ? b : a), null); if (e && e.falta < 320 && !cerca(e, s.heroe, 1)) s.moverHeroe(e.x, e.z); }
      }
    }
    s.paso(1 / 60); s.eventos.length = 0;
    for (const e of s.enemigos) { const k = 1 - e.falta / s.caminos[e.camino].largo; if (k > (m.cerca[s.oleada] || 0)) m.cerca[s.oleada] = k; }
  }
  m.gastado = s.torres.reduce((a, t) => a + t.gastado, 0); m.sobra = s.oro; m.tope = Math.max(0, ...s.torres.map((t) => t.nivel));
  return Object.assign(s, { medidas: m });
}
