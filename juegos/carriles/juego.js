// Juego «Carriles»: une simulación, dibujo 3D, sonido y paneles. Contrato: iniciar, pausar, reanudar, destruir.
import { crearBucle } from '../../js/nucleo/bucle.js';
import { crearPantalla } from '../../js/nucleo/pantalla.js';
import { crearFluidez } from '../../js/nucleo/fluidez.js';
import { crearGuardado } from '../../js/nucleo/guardado.js';
import { crearAzar } from '../../js/nucleo/azar.js';
import { PANDILLA, revisar, iguales } from '../../js/arte/personaje.js';
import { crearSimulacion } from './simulacion.js';
import { crearDibujo } from './dibujo.js';
import { ARMAS, HEROE, MUNDOS } from './balance.js';

// La hoja de estilo viaja con el juego: se espera para que nada aparezca sin formato.
if (!document.getElementById('c-estilo')) {
  await new Promise((listo) => {
    const l = document.createElement('link');
    l.id = 'c-estilo'; l.rel = 'stylesheet'; l.href = new URL('./estilo.css', import.meta.url).href;
    l.onload = l.onerror = listo; document.head.append(l);
  });
}

/** El personaje y los amigos que se crearon en «Zombis». Aquí solo se leen: nunca se escribe en ese guardado. */
function reparto() {
  const z = crearGuardado('zombis'), heroe = revisar(z.leer('aspecto')), propios = z.leer('armario');
  const grupo = [...(Array.isArray(propios) ? propios.slice(0, 6).map(revisar) : []), ...PANDILLA.map((p) => p.aspecto)].filter((a, i, l) => !iguales(a, heroe) && l.findIndex((b) => iguales(a, b)) === i);
  return { heroe, grupo };
}

export function crear({ lienzo, capa, entrada, audio, guardado, vibrar, salir }) {
  capa.innerHTML = `
    <div id="cJuego" hidden>
      <div class="c-golpe" id="cGolpe"></div>
      <div class="marcador">
        <div><b id="cPuntos">0</b><span id="cOleada"></span></div>
        <div class="derecha"><span id="cVidas"></span><span id="cArma"></span></div>
        <button type="button" class="redondo" id="cPausa" aria-label="Pausa">❚❚</button>
      </div>
      <div class="c-guia" id="cGuia" aria-hidden="true"><b>ARMAS</b><b>ZOMBIS</b><b>AMIGOS</b></div>
      <div class="aviso" id="cAviso" role="status"></div>
    </div>
    <div class="panel" id="cPanel" hidden></div>`;
  const $ = (id) => capa.querySelector('#' + id);
  const panel = $('cPanel');
  let dibujo, s, enPortada = true;
  // cambiar el tamaño borra el lienzo: se redibuja también en pausa
  const pantalla = crearPantalla(lienzo, () => { if (dibujo) { dibujo.medir(); if (s) dibujo.dibujar(s, 0, !enPortada); } }, { plano: false });
  try { dibujo = crearDibujo(lienzo, pantalla, reparto()); } catch (e) {
    console.error(e); pantalla.destruir();
    mostrarPanel('<h2>Este navegador no puede mostrar gráficos 3D</h2><p>Prueba a actualizar Chrome o a reiniciar el teléfono.</p><button type="button" class="boton" id="cSalir">Volver al menú</button>', { cSalir: salir });
    const nada = () => {};
    return { iniciar: nada, pausar: nada, reanudar: nada, jugando: false, destruir() { capa.innerHTML = ''; } };
  }
  const cuidarFluidez = crearFluidez(guardado, dibujo, pantalla, crearGuardado('zombis').leer('fluidez', 0));
  let dolor = 0;
  const bucle = crearBucle({ paso, dibujar(dt) {
    dibujo.dibujar(s, dt, !enPortada);
    if (enPortada) return;
    cuidarFluidez(dt);
    if (dolor > 0) { dolor = Math.max(0, dolor - dt * 2.5); $('cGolpe').style.opacity = dolor; }
  } });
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
    if (enPortada) return;
    if (s.fin) {
      finPendiente -= dt;
      if (finPendiente <= 0 && panel.hidden) mostrarFin();
      return;
    }
    s.mover(entrada.tomarArrastre() / dibujo.carril * HEROE.arrastre + entrada.direccion() * HEROE.teclado * dt);
    s.paso(dt);
    for (const e of s.tomarEventos()) { dibujo.evento(e, s); sonar(e); }
    $('cGuia').hidden = s.tiempo > 5;
    marcador();
  }

  function sonar(e) {
    const t = audio.tono;
    if (e.t === 'arma') avisar(e.extra ? '¡Más daño!' : `¡${e.nombre}!`);
    else if (e.t === 'companero') avisar(e.n > 1 ? `¡+${e.n} amigos!` : e.n ? '¡Nuevo amigo!' : '¡Vida!');
    if (e.t === 'disparo') t({ clave: 'd', f1: 620, f2: 260, dura: 0.05, volumen: 0.022, tipo: 'triangle', pausa: 0.1 });
    else if (e.t === 'aviso') t({ clave: 'a', f1: 900, f2: 380, dura: 0.5, volumen: 0.045, tipo: 'sine' });
    else if (e.t === 'cae') t({ clave: 'c', f1: 150, f2: 45, dura: 0.3, volumen: 0.12, tipo: 'sawtooth' });
    else if (e.t === 'muere') e.tipo === 'jefe' || e.tipo === 'bola'
      ? t({ f1: 220, f2: 40, dura: 0.5, volumen: 0.16, tipo: 'sawtooth' })
      : t({ clave: 'm', f1: 330, f2: 110, dura: 0.09, volumen: 0.05, pausa: 0.06 });
    else if (e.t === 'arma' || e.t === 'companero') {
      const b = e.t === 'arma' ? 520 : 440;
      [1, 1.25, 1.5].forEach((m, i) => t({ f1: b * m, dura: 0.14, volumen: 0.07, tipo: 'triangle', espera: i * 0.07 }));
      vibrar(25);
    } else if (e.t === 'pierde') { t({ f1: 180, f2: 60, dura: 0.25, volumen: 0.13, tipo: 'sawtooth' }); vibrar(90); dolor = 1; }
    else if (e.t === 'oleada') avisar(e.jefe ? `¡Viene ${MUNDOS[s.mundo].nombreJefe}!` : `Oleada ${e.n}`);
    else if (e.t === 'mundo') { avisar(MUNDOS[e.n].nombre); [523, 659, 784, 1047].forEach((f, i) => t({ f1: f, dura: 0.2, volumen: 0.08, tipo: 'triangle', espera: 0.25 + i * 0.1 })); vibrar(60); }
    else if (e.t === 'fin') { finPendiente = 0.9; [400, 300, 200].forEach((f, i) => t({ f1: f, dura: 0.25, volumen: 0.1, espera: i * 0.18 })); vibrar([80, 60, 160]); }
  }

  function mostrarPanel(html, acciones) {
    panel.classList.remove('c-portada'); panel.innerHTML = `<div class="tarjeta">${html}</div>`;
    panel.hidden = false;
    for (const [id, f] of Object.entries(acciones)) $(id).onclick = f;
  }
  /** Nombre del mundo al que se llega tras cruzar n; al dar la vuelta se cuenta. */
  const mundoDe = (n) => MUNDOS[n % MUNDOS.length].nombre + (n >= MUNDOS.length ? ` (vuelta ${Math.floor(n / MUNDOS.length) + 1})` : '');
  function mostrarFin() {
    const antes = { puntos: 0, oleada: 0, ...guardado.leer('record') }, mejor = (k) => Math.max(Number(antes[k]) || 0, s[k]);
    const nuevo = s.puntos > antes.puntos;
    // el récord es el de puntos; los mundos y los zombis guardan su propia mejor marca
    guardado.escribir('record', { ...antes, v: 1, ...(nuevo ? { puntos: s.puntos, oleada: s.oleada } : {}), cruzados: mejor('cruzados'), bajas: mejor('bajas') });
    const lejos = s.cruzados > (Number(antes.cruzados) || 0);
    mostrarPanel(`<h2>${nuevo ? '¡Nuevo récord!' : 'Cayó el puente'}</h2>
      <p class="grande">${s.puntos}</p><p>Llegaste a la oleada ${s.oleada}${nuevo ? '' : ` · Récord: ${antes.puntos}`}</p>
      <ul class="c-datos"><li><b>${s.bajas}</b>zombis vencidos</li><li><b>${s.cruzados}</b>${s.cruzados === 1 ? 'mundo cruzado' : 'mundos cruzados'}</li><li class="c-ancho">${lejos ? '¡Nunca habías llegado tan lejos! ' : 'Llegaste a: '}<strong>${mundoDe(s.cruzados)}</strong></li><li class="c-ancho">Arma: <strong>${ARMAS[s.nivel].nombre}${s.extra ? ` +${s.extra}` : ''}</strong></li></ul>
      <button type="button" class="boton" id="cOtra">Otra vez</button>
      <button type="button" class="boton suave" id="cSalir">Volver al menú</button>`, { cOtra: nueva, cSalir: salir });
  }
  function portada() {
    enPortada = true; s = crearSimulacion(crearAzar()); dibujo.limpiar();
    const r = guardado.leer('record'); $('cJuego').hidden = true;
    mostrarPanel(`<button type="button" class="redondo" id="cSalir" aria-label="Volver al menú">✕</button>
      <h1>Carriles<span>Defiende el puente</span></h1>
      <div class="c-abajo"><p>Arrastra el dedo: a la izquierda, armas; al centro, zombis; a la derecha, amigos.</p>
      ${r ? `<p class="c-record">Récord: ${Number(r.puntos)} · oleada ${Number(r.oleada)}${r.cruzados ? `<br>Más lejos: ${mundoDe(Number(r.cruzados))}` : ''}</p>` : ''}
      <button type="button" class="boton" id="cJugar">¡A jugar!</button>
      <button type="button" class="boton suave" id="cPersonaje">Cambiar personaje en Zombis</button></div>`,
    { cSalir: salir, cJugar: nueva, cPersonaje: () => { location.hash = '#/j/zombis'; } });
    panel.classList.add('c-portada'); bucle.iniciar();
  }
  function nueva() {
    enPortada = false; $('cJuego').hidden = false; $('cGuia').hidden = false; dolor = 0; $('cGolpe').style.opacity = 0;
    s = crearSimulacion(crearAzar());
    dibujo.limpiar(); entrada.tomarArrastre(); cuidarFluidez.partida();
    panel.hidden = true; pausado = false;
    marcador(); bucle.iniciar();
  }
  function pausar() {
    if (enPortada || pausado || s.fin) return;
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
    iniciar: portada, pausar, reanudar,
    /** true si hay una partida corriendo (para que «atrás» pause en vez de salir). */
    get jugando() { return !!s && !enPortada && !s.fin && !pausado; },
    destruir() { bucle.detener(); clearTimeout(relojAviso); pantalla.destruir(); dibujo.soltar(); capa.innerHTML = ''; }
  };
}
