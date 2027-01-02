// Busca la vida enemiga de cada nivel de «Bastión» para que el jugador simulado «normal» conserve la parte de vidas que se pide.
// node pruebas/bastion-calibrar.mjs [partidas por medida] [heroico]. Reparte el trabajo en cuatro procesos y solo imprime: los números se pasan a mapas.js a mano.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { NIVELES } from '../juegos/bastion/mapas.js';
import { TALENTOS, TALENTO, HEROES, HEROICO } from '../juegos/bastion/balance.js';
import { crearAzar } from '../js/nucleo/azar.js';
import { ESTILOS, jugar } from './bastion-jugador.mjs';
const META = [0.97, 0.93, 0.88, 0.82, 0.72, 0.88, 0.82, 0.76, 0.7, 0.6, 0.78, 0.72, 0.66, 0.6, 0.5], N = Number(process.argv[2]) || 12, HERO = process.argv[3] === 'heroico', PARTE = process.argv[4];
function talentos(puntos, az) { const t = {}; for (let k = 0; k < puntos; k++) { const g = (r) => TALENTOS[r].lista.reduce((a, x) => a + (t[x.id] || 0), 0), l = Object.values(TALENTO).filter((x) => (t[x.id] || 0) < x.max && g(x.rama) >= x.tras); if (!l.length) break; const x = l[Math.floor(az.n() * l.length)]; t[x.id] = (t[x.id] || 0) + 1; } return t; }
function medir(i, k) {
  const w = NIVELES[i].mundo, antes = HERO ? HEROICO.vida[w] : NIVELES[i].vida; if (HERO) HEROICO.vida[w] = k; else NIVELES[i].vida = k; let v = 0, g = 0, min = 0, tope = 0;
  for (let q = 0; q < N; q++) { const az = crearAzar(50 + q * 13 + i), hs = Object.keys(HEROES).filter((h) => HERO || i >= HEROES[h].pide), s = jugar(i, talentos(HERO ? 36 + i : Math.round(i * 2.5), az), hs[q % hs.length], HERO ? ESTILOS.bueno : ESTILOS.normal, az, { heroico: HERO }); v += s.vidas / s.vidasTotal; g += s.estado === 'ganada'; min += s.tiempo / 60; tope += s.medidas.tope; }
  if (HERO) HEROICO.vida[w] = antes; else NIVELES[i].vida = antes; return { v: v / N, g: g / N, min: min / N, tope: tope / N };
}
if (PARTE === undefined) { const l = await Promise.all([0, 1, 2, 3].map((n) => new Promise((ok) => { let t = ''; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), N, HERO ? 'heroico' : 'base', n]); p.stdout.on('data', (d) => { t += d; }); p.stderr.pipe(process.stderr); p.on('close', () => ok(t)); }))); console.log(l.join('').trim().split('\n').sort().join('\n')); }
else for (let i = Number(PARTE); i < NIVELES.length; i += 4) {
  const meta = HERO ? 0.5 : META[i], c = HERO ? HEROICO.vida[NIVELES[i].mundo] : NIVELES[i].vida; let a = c * 0.6, b = c * 2.6, r;
  for (let n = 0; n < 6; n++) { const k = Math.sqrt(a * b); r = medir(i, k); if (r.v > meta) a = k; else b = k; } const k = Math.sqrt(a * b); r = medir(i, k);
  console.log(NIVELES[i].id, '| vida', c, '→', k.toFixed(2), '| vidas', r.v.toFixed(2), 'meta', meta, '| gana', Math.round(r.g * 100) + '%', '|', r.min.toFixed(1), 'min | nivel máx.', r.tope.toFixed(1));
}
