// Juego «El refugio»: une reglas, dibujo 3D, sonido y pantallas. Contrato: iniciar, pausar, reanudar, destruir.
import { crearBucle } from '../../js/nucleo/bucle.js';
import { crearPantalla } from '../../js/nucleo/pantalla.js';
import { crearFluidez } from '../../js/nucleo/fluidez.js';
import { crearGuardado } from '../../js/nucleo/guardado.js';
import { crearAzar } from '../../js/nucleo/azar.js';
import { PANDILLA, revisar, iguales } from '../../js/arte/personaje.js';
import { icono, prepararIconos, TAMANO_ICONOS } from '../../js/arte/iconos.js';
import { crearSimulacion, partidaNueva, revisarPartida } from './simulacion.js';
import { crearDibujo } from './dibujo.js';
import { MEJORAS, BASES, OBRAS, HORDA, PRODUCTOS } from './balance.js';

if (!document.getElementById('r-estilo')) {
  await new Promise((listo) => {
    const l = document.createElement('link');
    l.id = 'r-estilo'; l.rel = 'stylesheet'; l.href = new URL('./estilo.css', import.meta.url).href;
    l.onload = l.onerror = listo; document.head.append(l);
  });
}
/** El personaje y los amigos que se crearon en «Zombis». Aquí solo se leen: nunca se escribe en ese guardado. */
function reparto() {
  const z = crearGuardado('zombis'), heroe = revisar(z.leer('aspecto')), propios = z.leer('armario');
  const grupo = [...(Array.isArray(propios) ? propios.slice(0, 6).map(revisar) : []), ...PANDILLA.map((p) => p.aspecto)].filter((a, i, l) => !iguales(a, heroe) && l.findIndex((b) => iguales(a, b)) === i);
  return { heroe, grupo };
}
const S = Math.SQRT1_2, TOTAL = Object.keys(OBRAS).length;

export function crear({ lienzo, capa, entrada, audio, musica, guardado, vibrar, salir }) {
  capa.innerHTML = `
    <div id="rJuego" hidden>
      <div class="r-golpe" id="rGolpe"></div><div class="r-palanca" id="rPalanca" hidden><i></i></div>
      <div class="marcador">
        <div class="r-dinero"><i class="r-billete" aria-hidden="true"></i><b id="rDinero" aria-label="Billetes">0</b></div>
        <div class="derecha r-avance"><span id="rBase"></span><div><i id="rAvance"></i></div></div>
        <button type="button" class="redondo" id="rPausa" aria-label="Pausa">❚❚</button>
      </div>
      <div class="r-horda" id="rHorda" hidden></div>
      <div class="aviso" id="rAviso" role="status"></div>
      <div class="r-pie"><span id="rGuia" role="status"></span><button type="button" class="r-mejoras" id="rMejoras">${icono('fuerza')}<span>Mejoras</span><em id="rPuede" hidden>!</em></button></div>
    </div>
    <div class="panel" id="rPanel" hidden></div>`;
  capa.style.setProperty('--z-cuadros', TAMANO_ICONOS);
  const $ = (id) => capa.querySelector('#' + id), panel = $('rPanel');
  let dibujo, s, enPortada = true, pausado = false, tienda = false, relojAviso = 0, guardarEn = 5, dolor = 0, final = 0, mira = null;
  const pantalla = crearPantalla(lienzo, () => { if (dibujo) { dibujo.medir(); if (s) dibujo.dibujar(s, 0, !enPortada, mira?.en); } }, { plano: false });
  try { dibujo = crearDibujo(lienzo, pantalla, reparto()); } catch (e) {
    console.error(e); pantalla.destruir();
    mostrarPanel('<h2>Este navegador no puede mostrar gráficos 3D</h2><p>Prueba a actualizar Chrome o a reiniciar el teléfono.</p><button type="button" class="boton" id="rSalir">Volver al menú</button>', { rSalir: salir });
    const nada = () => {};
    return { iniciar: nada, pausar: nada, reanudar: nada, jugando: false, destruir() { capa.innerHTML = ''; } };
  }
  const cuidarFluidez = crearFluidez(guardado, dibujo, pantalla, crearGuardado('zombis').leer('fluidez', 0));
  const previa = guardado.leer('partida');
  cargar(revisarPartida(previa));
  const vendido = s.volver((Date.now() - Number(previa?.hora)) / 1000);
  if (vendido) guardar(); // anota la hora: la ausencia se cobra una sola vez
  prepararIconos(dibujo);

  function cargar(p) { s = crearSimulacion(p, crearAzar()); dibujo.limpiar(); dibujo.usarMundo(p.mundo); mira = null; final = s.ganada ? 0.1 : 0; }
  function guardar() {
    const p = s.exportar(); guardado.escribir('partida', { ...p, hora: Date.now() });
    const r = guardado.leer('record'), n = { v: 1, base: p.mundo + 1, parte: Math.floor(p.obras.length / TOTAL * 100) };
    if (!r || n.base > r.base || (n.base === r.base && n.parte > r.parte)) guardado.escribir('record', n);
  }
  const bucle = crearBucle({ paso, dibujar(dt) {
    dibujo.dibujar(s, dt, !enPortada, mira?.en);
    if (enPortada) return;
    cuidarFluidez(dt);
    if (dolor > 0) { dolor = Math.max(0, dolor - dt * 2.5); $('rGolpe').style.opacity = dolor; }
    const p = entrada.palanca, l = $('rPalanca'); l.hidden = !p.activa; if (p.activa) { l.style.transform = `translate(${p.x0}px,${p.y0}px)`; l.firstChild.style.transform = `translate(${p.dx * 34}px,${p.dy * 34}px)`; }
  } });

  const visto = {};
  function poner(id, texto) { if (visto[id] !== texto) { visto[id] = texto; $(id).textContent = texto; } }
  let dineroVisto = 0;
  function marcador() {
    dineroVisto += (s.p.dinero - dineroVisto) * 0.25; if (Math.abs(s.p.dinero - dineroVisto) < 1) dineroVisto = s.p.dinero;
    poner('rDinero', dibujo.corto(Math.round(dineroVisto))); poner('rBase', `Base ${s.p.mundo + 1} · ${s.p.obras.length}/${TOTAL}`);
    const a = Math.round(s.avance * 100); if (visto.a !== a) { visto.a = a; $('rAvance').style.width = a + '%'; }
    const g = s.guia(); poner('rGuia', g ? g.texto : ''); $('rGuia').hidden = !g;
    const h = s.horda, ver = h.activa || (s.hecha(HORDA.desde) && !s.ganada && h.falta < 20); $('rHorda').hidden = !ver; if (ver) { poner('rHorda', h.activa ? `¡Horda ${h.n}! Quedan ${h.porSalir.length + s.zombis.length}` : `Zombis en ${Math.ceil(h.falta)} s`); $('rHorda').classList.toggle('ya', h.activa); }
    const puede = Object.keys(MEJORAS).some((k) => s.nivel(k) < MEJORAS[k].max && s.precioMejora(k) <= s.p.dinero); if (visto.puede !== puede) { visto.puede = puede; $('rPuede').hidden = !puede; }
  }
  function avisar(t, largo = 1700) { clearTimeout(relojAviso); $('rAviso').textContent = t; $('rAviso').classList.add('ver'); relojAviso = setTimeout(() => $('rAviso').classList.remove('ver'), largo); }

  function paso(dt) {
    if (enPortada) return;
    if (mira) { s.mover(0, 0); if ((mira.t -= dt) <= 0) mira = null; } // la cámara muestra la zona recién abierta
    else { const [x, y] = entrada.rumbo(); s.mover((x + y) * S, (y - x) * S); }
    s.paso(dt); for (const e of s.tomarEventos()) { dibujo.evento(e, s); sonar(e); } marcador(); musica.tension(s.horda.jefe && s.horda.activa);
    if (final > 0 && panel.hidden && (final -= dt) <= 0) mostrarFinal();
    if ((guardarEn -= dt) <= 0) { guardarEn = 5; guardar(); }
  }
  const acorde = (l, o = {}) => l.forEach((f, i) => audio.tono({ f1: f, dura: 0.18, volumen: 0.08, tipo: 'triangle', espera: i * 0.08, ...o }));
  let subeTono = 0;
  function sonar(e) {
    const t = audio.tono;
    if (e.t === 'mueve' && e.quien === 'heroe') { subeTono = (subeTono + 1) % 8; t({ clave: 'm', f1: 420 + subeTono * 35, f2: 560 + subeTono * 35, dura: 0.06, volumen: 0.05, tipo: 'triangle', pausa: 0.05 }); }
    else if (e.t === 'vende') t({ clave: 'v', f1: 880, f2: 1180, dura: 0.08, volumen: 0.04, tipo: 'triangle', pausa: 0.12 });
    else if (e.t === 'cobra') t({ clave: 'c', f1: 1050, f2: 1500, dura: 0.05, volumen: 0.05, tipo: 'triangle', pausa: 0.05 });
    else if (e.t === 'paga') t({ clave: 'p', f1: 300 + 500 * ((s.p.pagado[e.id] || 0) / s.costo(e.id)), dura: 0.05, volumen: 0.05, pausa: 0.06 });
    else if (e.t === 'disparo') t({ clave: 'd', f1: 620, f2: 260, dura: 0.05, volumen: e.torre ? 0.015 : 0.025, tipo: 'triangle', pausa: 0.1 });
    else if (e.t === 'muere') t(e.e.tipo === 'jefe' ? { f1: 220, f2: 40, dura: 0.6, volumen: 0.16, tipo: 'sawtooth' } : { clave: 'z', f1: 330, f2: 110, dura: 0.09, volumen: 0.05, pausa: 0.06 });
    else if (e.t === 'obra') { const o = OBRAS[e.id]; avisar(o.zona ? '¡Zona nueva!' : o.ayuda ? '¡Nuevo ayudante!' : `¡${o.nombre}!`); acorde([523, 659, 784, 1047]); vibrar(50); guardar(); if (o.zona) { const [a, b, c, d] = s.plano.zonas[o.zona]; mira = { en: [(a + b) / 2, (c + d) / 2], t: 1.7 }; } }
    else if (e.t === 'avisoHorda') { avisar(e.jefe ? `¡Viene ${BASES[s.p.mundo % BASES.length].nombreJefe}!` : '¡Vienen zombis!'); acorde([300, 240, 300, 240], { tipo: 'square', volumen: 0.06 }); vibrar([40, 60, 40]); }
    else if (e.t === 'golpePorton') t({ clave: 'g', f1: 140, f2: 80, dura: 0.08, volumen: 0.07, pausa: 0.15 });
    else if (e.t === 'roto') { avisar('¡Rompieron el portón!'); t({ f1: 160, f2: 40, dura: 0.5, volumen: 0.15, tipo: 'sawtooth' }); vibrar(120); }
    else if (e.t === 'muerde') { dolor = 1; t({ f1: 180, f2: 60, dura: 0.25, volumen: 0.13, tipo: 'sawtooth' }); vibrar(90); }
    else if (e.t === 'roba') t({ clave: 'r', f1: 500, f2: 200, dura: 0.12, volumen: 0.06, pausa: 0.3 });
    else if (e.t === 'hordaFin') { avisar(e.intacto ? `¡Portón intacto! Premio: +${dibujo.corto(e.n)}` : `Se fueron. +${dibujo.corto(e.n)}`, 2200); acorde([392, 523, 659]); }
    else if (e.t === 'mejora') acorde([660, 880]);
    else if (e.t === 'pedido') { avisar(`¡Pedido especial! ${PRODUCTOS[e.q].nombre} ×${e.n}`, 2400); acorde([659, 784, 988]); vibrar(30); }
    else if (e.t === 'pedidoPaga') t({ f1: 988, f2: 1319, dura: 0.1, volumen: 0.06, tipo: 'triangle' });
    else if (e.t === 'pedidoListo') { avisar(`¡Pedido cumplido! +${dibujo.corto(e.n)}`, 2200); acorde([523, 659, 784, 1047]); vibrar(50); }
    else if (e.t === 'pedidoSeVa') avisar('El pedido se fue');
    else if (e.t === 'final') { final = 3; avisar('¡El autobús está listo!', 2800); acorde([523, 659, 784, 1047, 1319], { dura: 0.3 }); vibrar([80, 60, 160]); }
  }

  /* ---------- Paneles ---------- */
  function mostrarPanel(html, acciones, clase = '') {
    panel.className = 'panel ' + clase; panel.innerHTML = `<div class="tarjeta">${html}</div>`; panel.hidden = false;
    for (const [id, f] of Object.entries(acciones)) if ($(id)) $(id).onclick = f;
  }
  function seguir() { panel.hidden = true; pausado = tienda = false; entrada.tomarArrastre(); bucle.iniciar(); musica.tocar('refugio'); }
  function mostrarMejoras() {
    if (enPortada || (pausado && !tienda)) return;
    pausado = tienda = true; bucle.detener(); musica.parar(); const arriba = panel.querySelector('.r-lista')?.scrollTop || 0;
    mostrarPanel(`<div class="r-titulo"><h2>Mejoras</h2><span class="r-dinero"><i class="r-billete" aria-hidden="true"></i><b>${dibujo.corto(s.p.dinero)}</b></span></div><div class="r-lista">
      ${Object.entries(MEJORAS).map(([id, m]) => { const n = s.nivel(id), c = s.precioMejora(id), lleno = n >= m.max; return `<div class="r-fila">${icono(m.icono)}<span><b>${m.nombre}</b><small>${m.texto}</small><i aria-label="Nivel ${n} de ${m.max}">${'●'.repeat(n)}${'○'.repeat(m.max - n)}</i></span><button type="button" class="boton" data-id="${id}" ${lleno || c > s.p.dinero ? 'disabled' : ''} aria-label="Mejorar ${m.nombre}">${lleno ? 'Máx.' : dibujo.corto(c)}</button></div>`; }).join('')}
      </div><p>Se conservan al cambiar de base.</p><button type="button" class="boton" id="rSeguir">Seguir</button>`, { rSeguir: seguir }, 'r-ancho');
    panel.querySelector('.r-lista').scrollTop = arriba;
    panel.querySelectorAll('[data-id]').forEach((b) => { b.onclick = () => { if (s.comprar(b.dataset.id)) { for (const e of s.tomarEventos()) { dibujo.evento(e, s); sonar(e); } vibrar(25); guardar(); marcador(); mostrarMejoras(); } }; });
  }
  function mostrarFinal() {
    const sig = s.p.mundo + 1; guardar(); pausado = true; bucle.detener(); musica.parar();
    mostrarPanel(`<h2>¡Base completa!</h2><p class="grande">${BASES[s.p.mundo % BASES.length].nombre}</p><p>Te tomó ${Math.max(2, Math.round(s.p.tiempo / 60))} minutos. El autobús sale hacia <b>${BASES[sig % BASES.length].nombre}</b>. Te llevas todas tus mejoras.</p>
      <button type="button" class="boton" id="rViajar">Viajar a la base ${sig + 1}</button><button type="button" class="boton suave" id="rQuedar">Quedarme un rato</button>`, {
      rViajar() { cargar(partidaNueva(sig, { ...s.p.mejoras }, { ganado: s.p.ganado })); guardar(); seguir(); marcador(); avisar(BASES[sig % BASES.length].nombre, 2400); },
      rQuedar() { final = 0; seguir(); } });
  }
  let enCaja = true; // el aviso de lo vendido se da una sola vez
  function portada() {
    enPortada = true; $('rJuego').hidden = true; const p = s.p, nueva = !p.obras.length && !p.ganado;
    mostrarPanel(`<button type="button" class="redondo" id="rSalir" aria-label="Volver al menú">✕</button>
      <h1>El refugio<span>${BASES[p.mundo % BASES.length].nombre}</span></h1>
      <div class="r-abajo"><p>${nueva ? 'Junta huevos, véndelos y usa los billetes para levantar tu base. Mueve el dedo para caminar: lo demás se hace solo.' : `Base ${p.mundo + 1}: ${p.obras.length} de ${TOTAL} obras`}</p>${vendido && enCaja ? `<p class="r-vendido">Mientras no estabas, tus ayudantes vendieron. En la caja hay <b>+${dibujo.corto(vendido)}</b>.</p>` : ''}
      <button type="button" class="boton" id="rJugar">${nueva ? '¡A construir!' : 'Seguir construyendo'}</button>
      <button type="button" class="boton suave" id="rPersonaje">Cambiar personaje en Zombis</button></div>`,
    { rSalir: salir, rJugar() { enPortada = enCaja = false; $('rJuego').hidden = false; dineroVisto = s.p.dinero; cuidarFluidez.partida(); marcador(); seguir(); }, rPersonaje: () => { location.hash = '#/j/zombis'; } }, 'r-portada');
    bucle.iniciar();
  }
  function pausar() {
    if (enPortada) return; guardar(); if (pausado) return;
    pausado = true; bucle.detener(); musica.parar();
    mostrarPanel(`<h2>Pausa</h2><p>Tu base se guarda sola.</p><button type="button" class="boton" id="rSeguir">Seguir</button>
      ${s.ganada ? '<button type="button" class="boton suave" id="rFinal">Ir a la base siguiente</button>' : ''}
      <button type="button" class="boton suave" id="rBorrar">Empezar de cero</button>
      <button type="button" class="boton suave" id="rSalir">Volver al menú</button>`, { rSeguir: seguir, rSalir: salir, rFinal: mostrarFinal, rBorrar: confirmar });
  }
  function confirmar() {
    mostrarPanel(`<h2>¿Empezar de cero?</h2><p>Se borran todas tus bases y mejoras de este juego. No se puede deshacer.</p><button type="button" class="boton" id="rNo">No, seguir jugando</button><button type="button" class="boton suave" id="rSi">Sí, borrar todo</button>`, {
      rNo: seguir, rSi() { cargar(partidaNueva()); guardar(); dineroVisto = 0; seguir(); marcador(); } });
  }
  $('rPausa').onclick = pausar; $('rMejoras').onclick = mostrarMejoras;

  return {
    iniciar: portada, pausar, reanudar: () => { if (pausado) seguir(); },
    /** true si hay una partida corriendo (para que «atrás» pause en vez de salir). */
    get jugando() { return !enPortada && !pausado; },
    destruir() { if (!enPortada) guardar(); bucle.detener(); musica.parar(); clearTimeout(relojAviso); pantalla.destruir(); dibujo.soltar(); capa.innerHTML = ''; }
  };
}
