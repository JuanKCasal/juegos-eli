// Juego «Carriles»: une simulación, dibujo 3D, sonido y paneles. Contrato: iniciar, pausar, reanudar, destruir.
import { crearBucle } from '../../js/nucleo/bucle.js';
import { crearPantalla } from '../../js/nucleo/pantalla.js';
import { crearFluidez } from '../../js/nucleo/fluidez.js';
import { crearGuardado } from '../../js/nucleo/guardado.js';
import { crearCuenta } from '../../js/nucleo/cuenta.js';
import { crearAzar } from '../../js/nucleo/azar.js';
import { PANDILLA, revisar, iguales } from '../../js/arte/personaje.js';
import { crearSimulacion } from './simulacion.js';
import { crearDibujo } from './dibujo.js';
import { ARMAS, HEROE, MUNDOS, ELECCION } from './balance.js';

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

export function crear({ lienzo, capa, entrada, audio, musica, guardado, vibrar, salir }) {
  capa.innerHTML = `
    <div id="cJuego" hidden>
      <div class="c-golpe" id="cGolpe"></div>
      <div class="marcador">
        <div><b id="cPuntos">0</b><span id="cOleada"></span></div>
        <div class="derecha"><span id="cVidas"></span><span id="cArma"></span></div>
        <button type="button" class="redondo" id="cPausa" aria-label="Pausa">❚❚</button>
      </div>
      <div class="c-guia" id="cGuia" aria-hidden="true"><b>ARMAS</b><b>ZOMBIS</b><b>AMIGOS</b></div>
      <div class="c-rotulo c-pista" id="cPista" hidden>Rompe la puerta a tiros<i></i></div>
      <div class="c-rotulo c-azul" id="cIzquierda" hidden></div><div class="c-rotulo c-roja" id="cDerecha" hidden></div>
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
    dibujo.dibujar(s, cuenta.activa ? 0 : dt, !enPortada);
    if (enPortada) return;
    rotulos();
    cuidarFluidez(dt);
    if (dolor > 0) { dolor = Math.max(0, dolor - dt * 2.5); $('cGolpe').style.opacity = dolor; }
  } });
  let pausado = false, finPendiente = 0, relojAviso = 0;
  const visto = {}, cuenta = crearCuenta(avisar, (n) => audio.tono({ f1: 392 + (3 - n) * 65, dura: 0.12, volumen: 0.06, tipo: 'triangle' }));

  function poner(id, texto) { if (visto[id] !== texto) { visto[id] = texto; $(id).textContent = texto; } }
  function marcador() {
    poner('cPuntos', String(s.puntos));
    poner('cOleada', s.oleada ? `Oleada ${s.oleada}` : 'Prepárate');
    poner('cVidas', '❤'.repeat(s.vidas) + '♡'.repeat(HEROE.vidas - s.vidas) + (s.escudo ? ' 🛡' : '') + (s.companeros ? `  +${s.companeros}` : ''));
    poner('cArma', ARMAS[s.nivel].nombre + (s.extra ? ` +${s.extra}` : ''));
  }
  /** Texto que va pegado a una puerta del puente. */
  function rotulo(id, x, z, alto, texto) {
    const e = $(id), ver = texto !== null; if (e.hidden === ver) e.hidden = !ver; if (!ver) return;
    if (id !== 'cPista') poner(id, texto);
    const [a, b] = dibujo.proyectar(x, z, alto), m = e.offsetWidth / 2 + 6;
    e.style.transform = `translate(${Math.max(m, Math.min(pantalla.ancho - m, a)).toFixed(1)}px, ${Math.max(150, b).toFixed(1)}px) translate(-50%, -100%)`;
  }
  const nombrePremio = (id) => (id === 'vida' && s.vidas >= HEROE.vidas ? 'Un amigo' : ELECCION.premios[id].nombre);
  let anunciada = null;
  function rotulos() {
    const p = s.nivel || s.fin ? null : s.cofres.find((c) => c.primera), o = s.fin ? null : s.eleccion;
    rotulo('cPista', -1, p?.z, 128, p && p.z > 0 ? '' : null);
    rotulo('cIzquierda', -1, o?.z, 108, o ? nombrePremio(o.izquierda) : null); rotulo('cDerecha', 1, o?.z, 108, o ? nombrePremio(o.derecha) : null);
    if (o && o !== anunciada && o.z < 78) { anunciada = o; avisar('Elige una puerta'); }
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
    if (cuenta.espera(dt)) { entrada.tomarArrastre(); return; }
    s.mover(entrada.tomarArrastre() / dibujo.carril * HEROE.arrastre + entrada.direccion() * HEROE.teclado * dt);
    s.paso(dt);
    for (const e of s.tomarEventos()) { dibujo.evento(e, s); sonar(e); }
    $('cGuia').hidden = s.tiempo > 5;
    marcador(); musica.tension(s.enemigos.some((e) => e.tipo === 'jefe'));
  }

  function sonar(e) {
    const t = audio.tono;
    if (e.t === 'arma') avisar(e.extra ? '¡Más daño!' : `¡${e.nombre}!`);
    else if (e.t === 'elige') avisar(`¡${e.id === 'vida' && e.n ? 'Un amigo' : ELECCION.premios[e.id].nombre}!`);
    else if (e.t === 'escudo') avisar('¡El escudo aguantó!');
    else if (e.t === 'companero') avisar(e.n > 1 ? `¡+${e.n} amigos!` : e.n ? '¡Nuevo amigo!' : '¡Vida!');
    if (e.t === 'disparo') t({ clave: 'd', f1: 620, f2: 260, dura: 0.05, volumen: 0.022, tipo: 'triangle', pausa: 0.1 });
    else if (e.t === 'aviso') t({ clave: 'a', f1: 900, f2: 380, dura: 0.5, volumen: 0.045, tipo: 'sine' });
    else if (e.t === 'cae') t({ clave: 'c', f1: 150, f2: 45, dura: 0.3, volumen: 0.12, tipo: 'sawtooth' });
    else if (e.t === 'muere') e.tipo === 'jefe' || e.tipo === 'bola'
      ? t({ f1: 220, f2: 40, dura: 0.5, volumen: 0.16, tipo: 'sawtooth' })
      : t({ clave: 'm', f1: 330, f2: 110, dura: 0.09, volumen: 0.05, pausa: 0.06 });
    else if (e.t === 'escudo') { t({ f1: 900, f2: 420, dura: 0.22, volumen: 0.1, tipo: 'triangle' }); vibrar(40); }
    else if (e.t === 'arma' || e.t === 'companero' || e.t === 'elige') {
      const b = e.t === 'arma' ? 520 : e.t === 'elige' ? 587 : 440;
      [1, 1.25, 1.5].forEach((m, i) => t({ f1: b * m, dura: 0.14, volumen: 0.07, tipo: 'triangle', espera: i * 0.07 }));
      vibrar(25);
    } else if (e.t === 'pierde') { t({ f1: 180, f2: 60, dura: 0.25, volumen: 0.13, tipo: 'sawtooth' }); vibrar(90); dolor = 1; }
    else if (e.t === 'oleada') avisar(e.jefe ? `¡Viene ${MUNDOS[s.mundo].nombreJefe}!` : `Oleada ${e.n}`);
    else if (e.t === 'mundo') { avisar(MUNDOS[e.n].nombre); [523, 659, 784, 1047].forEach((f, i) => t({ f1: f, dura: 0.2, volumen: 0.08, tipo: 'triangle', espera: 0.25 + i * 0.1 })); vibrar(60); }
    else if (e.t === 'fin') { musica.parar(); finPendiente = 0.9; [400, 300, 200].forEach((f, i) => t({ f1: f, dura: 0.25, volumen: 0.1, espera: i * 0.18 })); vibrar([80, 60, 160]); }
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
    // quien cae pronto sin haber mejorado el arma necesita saber por qué
    const consejo = s.tiempo < 60 && !s.nivel ? '<p class="c-consejo">Ve por las puertas azules apenas aparezcan: sin arma nueva el centro no se sostiene.</p>' : '';
    const elegidos = [...new Set(s.elegidos)].map((id) => ELECCION.premios[id].nombre + (s.premios[id] > 1 ? ` ×${s.premios[id]}` : '')).join(', ');
    mostrarPanel(`<h2>${nuevo ? '¡Nuevo récord!' : 'Cayó el puente'}</h2>
      <p class="grande">${s.puntos}</p><p>Llegaste a la oleada ${s.oleada}${nuevo ? '' : ` · Récord: ${antes.puntos}`}</p>${consejo}
      <ul class="c-datos"><li><b>${s.bajas}</b>zombis vencidos</li><li><b>${s.cruzados}</b>${s.cruzados === 1 ? 'mundo cruzado' : 'mundos cruzados'}</li><li class="c-ancho">${lejos ? '¡Nunca habías llegado tan lejos! ' : 'Llegaste a: '}<strong>${mundoDe(s.cruzados)}</strong></li><li class="c-ancho">Arma: <strong>${ARMAS[s.nivel].nombre}${s.extra ? ` +${s.extra}` : ''}</strong></li>${elegidos ? `<li class="c-ancho">Premios: <strong>${elegidos}</strong></li>` : ''}</ul>
      <button type="button" class="boton" id="cOtra">Otra vez</button>
      <button type="button" class="boton suave" id="cSalir">Volver al menú</button>`, { cOtra: nueva, cSalir: salir });
  }
  function portada() {
    enPortada = true; s = crearSimulacion(crearAzar()); dibujo.limpiar();
    const r = guardado.leer('record'); $('cJuego').hidden = true;
    mostrarPanel(`<button type="button" class="redondo" id="cSalir" aria-label="Volver al menú">✕</button>
      <h1>Carriles<span>Defiende el puente</span></h1>
      <div class="c-abajo"><p>Las puertas se rompen a tiros: ponte delante. Azul, un arma; verde, amigos. Vuelve al centro antes de que lleguen los zombis.</p>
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
    panel.hidden = true; pausado = false; cuenta.cortar(); anunciada = null;
    marcador(); bucle.iniciar(); musica.tension(false); musica.parar(); musica.tocar('carriles');
  }
  function pausar() {
    if (enPortada || pausado || s.fin) return;
    pausado = true; bucle.detener(); musica.parar();
    mostrarPanel(`<h2>Pausa</h2>
      <button type="button" class="boton" id="cSeguir">Seguir</button>
      <button type="button" class="boton suave" id="cOtra">Empezar de nuevo</button>
      <button type="button" class="boton suave" id="cSalir">Volver al menú</button>`, { cSeguir: reanudar, cOtra: nueva, cSalir: salir });
  }
  function reanudar() {
    if (!pausado) return;
    pausado = false; panel.hidden = true; entrada.tomarArrastre(); cuenta.iniciar(); bucle.iniciar(); musica.tocar('carriles');
  }
  $('cPausa').onclick = pausar;

  return {
    iniciar: portada, pausar, reanudar,
    /** true si hay una partida corriendo (para que «atrás» pause en vez de salir). */
    get jugando() { return !!s && !enPortada && !s.fin && !pausado; },
    destruir() { bucle.detener(); musica.parar(); clearTimeout(relojAviso); pantalla.destruir(); dibujo.soltar(); capa.innerHTML = ''; }
  };
}
