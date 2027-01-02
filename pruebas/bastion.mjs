// Partidas simuladas de «Bastión»: node pruebas/bastion.mjs [campañas] [bueno|normal|novato] [semilla]
// Cada campaña juega los niveles en orden, gasta los puntos que gana y repite hasta tres veces un nivel perdido.
// Sin filtro, corre los tres estilos a la vez.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { NIVELES } from '../juegos/bastion/mapas.js';
import { TALENTOS, TALENTO, HEROES } from '../juegos/bastion/balance.js';
import { crearAzar } from '../js/nucleo/azar.js';
import { ESTILOS, jugar } from './bastion-jugador.mjs';
const N = Number(process.argv[2]) || 4, FILTRO = process.argv[3], SEMILLA = Number(process.argv[4]) || 100;

if (!FILTRO || FILTRO === 'todos') {
  const salidas = await Promise.all(Object.keys(ESTILOS).map((e) => new Promise((ok) => { let t = ''; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), N, e, SEMILLA]); p.stdout.on('data', (d) => { t += d; }); p.stderr.on('data', (d) => { t += d; }); p.on('close', (c) => { if (c) process.exitCode = 1; ok(t); }); })));
  console.log(salidas.join('\n'));
} else {
  const est = ESTILOS[FILTRO], filas = NIVELES.map((n) => ({ id: n.id, gana: 0, primera: 0, est: 0, min: 0, n: 0, torres: 0, tope: 0, llegan: 0, rama: 0, oro: 0, sobra: 0, cerca: 0, tiempos: [] }));
  for (let c = 0; c < N; c++) {
    const az = crearAzar(SEMILLA + c * 17), tal = {}, gan = NIVELES.map(() => 0); let libres = 0;
    for (let i = 0; i < NIVELES.length; i++) {
      const f = filas[i]; f.llegan++; let ok = false;
      for (let k = 0; k < 3 && !ok; k++) {
        const hs = Object.keys(HEROES).filter((h) => i >= HEROES[h].pide), s = jugar(i, tal, hs[(c + i) % hs.length], est, az), m = s.medidas;
        f.n++; f.min += s.tiempo / 60; f.torres += s.torres.length; f.tope += m.tope; f.rama += m.rama !== null; f.oro += m.gastado + m.sobra; f.sobra += m.sobra;
        const cs = m.cerca.filter((v) => v); f.cerca += cs.reduce((a, b) => a + b, 0) / cs.length;
        if (s.estado === 'ganada') { ok = true; if (k === 0) f.primera++; f.est += s.estrellas; libres += Math.max(0, s.estrellas - gan[i]); gan[i] = s.estrellas; }
        while (libres > 0) { const g = (r) => TALENTOS[r].lista.reduce((a, t) => a + (tal[t.id] || 0), 0), l = Object.values(TALENTO).filter((t) => (tal[t.id] || 0) < t.max && g(t.rama) >= t.tras); if (!l.length) break; const t = l[Math.floor(az.n() * l.length)]; tal[t.id] = (tal[t.id] || 0) + 1; libres--; }
      }
      if (!ok) break; f.gana++;
    }
  }
  const pct = (a, b) => `${Math.round(a / b * 100)}%`.padStart(4);
  console.log(`\n${FILTRO}, ${N} campañas\nnivel | llegan | 1er intento | al final | estrellas | min | torres | nivel máx. | con rama | oro | sin gastar | avance medio del que más llega`);
  for (const f of filas) if (f.llegan) console.log(f.id, '|', String(f.llegan).padStart(2), '|', pct(f.primera, f.llegan), '|', pct(f.gana, f.llegan), '|', (f.est / Math.max(1, f.gana)).toFixed(1), '|', (f.min / f.n).toFixed(1).padStart(4), '|', (f.torres / f.n).toFixed(0).padStart(2), '|', (f.tope / f.n).toFixed(1), '|', pct(f.rama, f.n), '|', Math.round(f.oro / f.n), '|', Math.round(f.sobra / f.n), '|', pct(f.cerca, f.n));
}
