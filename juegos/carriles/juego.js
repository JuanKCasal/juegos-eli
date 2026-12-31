// Juego «Carriles»: une simulación, dibujo, sonido y paneles. Contrato: iniciar, pausar, reanudar, destruir.
import { crearBucle } from '../../js/nucleo/bucle.js';
import { crearPantalla } from '../../js/nucleo/pantalla.js';
import { crearAzar } from '../../js/nucleo/azar.js';
import { crearSimulacion } from './simulacion.js';
import { crearDibujo } from './dibujo.js';
import { ARMAS, HEROE } from './balance.js';

export function crear({ lienzo, capa, entrada, audio, guardado, vibrar, salir }) {
  capa.innerHTML = `
    <div class="marcador">
      <div><b id="cPuntos">0</b><span id="cOleada"></span></div>
      <div class="derecha"><span id="cVidas"></span><span id="cArma"></span></div>
      <button type="button" class="redondo" id="cPausa" aria-label="Pausa">❚❚</button>
    </div>
    <div class="aviso" id="cAviso" role="status"></div>
    <div class="panel" id="cPanel" hidden></div>`;
  const $ = (id) => capa.querySelector('#' + id);
  const panel = $('cPanel');
  let dibujo, s;
  // cambiar el tamaño borra el lienzo: se redibuja también en pausa
  const pantalla = crearPantalla(lienzo, () => { if (dibujo) { dibujo.medir(); if (s) dibujo.dibujar(s, 0); } });
  dibujo = crearDibujo(pantalla);
  const bucle = crearBucle({ paso, dibujar: (dt) => dibujo.dibujar(s, dt) });
  let pausado = false, finPendiente = 0, relojAviso = 0;
  const visto = {};

  function poner(id, texto) { if (visto[id] !== texto) { visto[id] = texto; $(id).textContent = texto; } }
  function marcador() {
    poner('cPuntos', String(s.puntos));
    poner('cOleada', s.oleada ? `Oleada ${s.oleada}` : 'Prepárate');
    poner('cVidas', '❤'.repeat(s.vidas) + '♡'.repeat(HEROE.vidas - s.vidas) + (s.companeros ? `  +${s.companeros}` : ''));
    poner('cArma', ARMAS[s.nivel].nombre + (s.extra ? ` +${s.extra}` : ''));
  }
  function avisar(t) {
    clearTimeout(relojAviso);
    $('cAviso').textContent = t; $('cAviso').classList.add('ver');
    relojAviso = setTimeout(() => $('cAviso').classList.remove('ver'), 1500);
  }

  function paso(dt) {
    if (s.fin) {
      finPendiente -= dt;
      if (finPendiente <= 0 && panel.hidden) mostrarFin();
      return;
    }
    s.mover(entrada.tomarArrastre() / dibujo.carril * HEROE.arrastre + entrada.direccion() * HEROE.teclado * dt);
    s.paso(dt);
    for (const e of s.tomarEventos()) { dibujo.evento(e); sonar(e); }
    marcador();
  }

  function sonar(e) {
    const t = audio.tono;
    if (e.t === 'disparo') t({ clave: 'd', f1: 620, f2: 260, dura: 0.05, volumen: 0.022, tipo: 'triangle', pausa: 0.1 });
    else if (e.t === 'muere') e.tipo === 'dragon' || e.tipo === 'bola'
      ? t({ f1: 220, f2: 40, dura: 0.5, volumen: 0.16, tipo: 'sawtooth' })
      : t({ clave: 'm', f1: 330, f2: 110, dura: 0.09, volumen: 0.05, pausa: 0.06 });
    else if (e.t === 'arma' || e.t === 'companero') {
      const b = e.t === 'arma' ? 520 : 440;
      [1, 1.25, 1.5].forEach((m, i) => t({ f1: b * m, dura: 0.14, volumen: 0.07, tipo: 'triangle', espera: i * 0.07 }));
      vibrar(25);
    } else if (e.t === 'pierde') { t({ f1: 180, f2: 60, dura: 0.25, volumen: 0.13, tipo: 'sawtooth' }); vibrar(90); }
    else if (e.t === 'oleada') avisar(e.jefe ? '¡Viene el dragón!' : `Oleada ${e.n}`);
    else if (e.t === 'fin') { finPendiente = 0.9; [400, 300, 200].forEach((f, i) => t({ f1: f, dura: 0.25, volumen: 0.1, espera: i * 0.18 })); vibrar([80, 60, 160]); }
  }

  function mostrarPanel(html, acciones) {
    panel.innerHTML = `<div class="tarjeta">${html}</div>`;
    panel.hidden = false;
    for (const [id, f] of Object.entries(acciones)) $(id).onclick = f;
  }
  function mostrarFin() {
    const antes = guardado.leer('record', { v: 1, puntos: 0, oleada: 0 });
    const nuevo = s.puntos > antes.puntos;
    if (nuevo) guardado.escribir('record', { v: 1, puntos: s.puntos, oleada: s.oleada });
    mostrarPanel(`<h2>${nuevo ? '¡Nuevo récord!' : 'Cayó el puente'}</h2>
      <p class="grande">${s.puntos}</p><p>Llegaste a la oleada ${s.oleada}${nuevo ? '' : ` · Récord: ${antes.puntos}`}</p>
      <button type="button" class="boton" id="cOtra">Otra vez</button>
      <button type="button" class="boton suave" id="cSalir">Volver al menú</button>`, { cOtra: nueva, cSalir: salir });
  }
  function nueva() {
    s = crearSimulacion(crearAzar());
    dibujo.limpiar(); entrada.tomarArrastre();
    panel.hidden = true; pausado = false;
    marcador(); bucle.iniciar();
  }
  function pausar() {
    if (pausado || s.fin) return;
    pausado = true; bucle.detener();
    mostrarPanel(`<h2>Pausa</h2>
      <button type="button" class="boton" id="cSeguir">Seguir</button>
      <button type="button" class="boton suave" id="cOtra">Empezar de nuevo</button>
      <button type="button" class="boton suave" id="cSalir">Volver al menú</button>`, { cSeguir: reanudar, cOtra: nueva, cSalir: salir });
  }
  function reanudar() {
    if (!pausado) return;
    pausado = false; panel.hidden = true; entrada.tomarArrastre(); bucle.iniciar();
  }
  $('cPausa').onclick = pausar;

  return {
    iniciar: nueva, pausar, reanudar,
    /** true si hay una partida corriendo (para que «atrás» pause en vez de salir). */
    get jugando() { return !!s && !s.fin && !pausado; },
    destruir() { bucle.detener(); clearTimeout(relojAviso); pantalla.destruir(); capa.innerHTML = ''; }
  };
}
