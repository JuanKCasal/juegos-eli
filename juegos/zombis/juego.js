// Juego «Zombis»: une simulación, dibujo 3D, sonido y pantallas. Contrato: iniciar, pausar, reanudar, destruir.
import { crearBucle } from '../../js/nucleo/bucle.js';
import { crearPantalla } from '../../js/nucleo/pantalla.js';
import { crearFluidez } from '../../js/nucleo/fluidez.js';
import { crearCuenta } from '../../js/nucleo/cuenta.js';
import { crearAzar } from '../../js/nucleo/azar.js';
import { crearSimulacion, camino } from './simulacion.js';
import { crearDibujo } from './dibujo.js';
import { ARMAS, STATS, TALLER, NIVEL_ARMA, NIVEL_STAT, MUNDOS, ZOMBIS, BOTIN, PRECIO_NIVEL, PESADILLA, precioTaller, premio } from './balance.js';
import { GRUPOS, PARTES, PANDILLA, PIEL, COLORES, revisar, alAzar, iguales } from '../../js/arte/personaje.js';
import { icono, prepararIconos, TAMANO_ICONOS } from '../../js/arte/iconos.js';
import { TRUCOS, ACCIONES, revisarTrucos } from './trucos.js';
import { LOGROS } from './logros.js';

// La hoja de estilo viaja con el juego: se espera para que nada aparezca sin formato.
if (!document.getElementById('z-estilo')) {
  await new Promise((listo) => {
    const l = document.createElement('link');
    l.id = 'z-estilo'; l.rel = 'stylesheet'; l.href = new URL('./estilo.css', import.meta.url).href;
    l.onload = l.onerror = listo; document.head.append(l);
  });
}
const reloj = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const limpio = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const puntos = (n, max) => `<i class="z-puntos" aria-label="Nivel ${n} de ${max}">${'●'.repeat(n)}${'○'.repeat(Math.max(0, max - n))}</i>`;

const ROTULOS = { audifonos: 'audífonos', antigas: 'antigás', ciclope: 'cíclope', pompon: 'pompón' }; // las claves guardadas no llevan tilde
const EMOJI = { chispas: '✨', corazones: '💖', estrellas: '⭐', fuego: '🔥', burbujas: '🫧', hojas: '🍃', notas: '🎵', humo: '💨', 'arcoíris': '🌈' };
const MAX_ARMARIO = 6, ALTO_VIDA = 124; // altura de la barra de vida sobre el personaje

export function crear({ lienzo, capa, entrada, audio, musica, guardado, vibrar, salir }) {
  capa.innerHTML = `
    <div id="zJuego" hidden>
      <div class="z-borde"></div><div class="z-golpe" id="zGolpe"></div>
      <div class="z-palanca" id="zPalanca" hidden><i></i></div>
      <div class="z-vida" id="zVida" hidden><div id="zVidaGolpe"></div><div id="zVidaBarra"></div></div>
      <div class="z-flecha" id="zFlecha" hidden></div>
      <div class="z-xp"><div id="zXp"></div></div>
      <div class="marcador z-marcador">
        <div><b id="zTiempo">0:00</b><span id="zNivel"></span></div>
        <div class="derecha"><span>${icono('zombi')}<i id="zBajas"></i></span><span>${icono('monedas')}<i id="zMonedas"></i></span></div>
        <button type="button" class="redondo" id="zPausa" aria-label="Pausa">❚❚</button>
      </div>
      <div class="z-equipo" id="zEquipo"></div>
      <div class="z-jefe" id="zJefe" hidden><span id="zJefeNombre"></span><div><div id="zJefeVida"></div></div></div>
      <div class="aviso" id="zAviso" role="status"></div>
    </div>
    <div class="panel" id="zPanel" hidden></div>
    <div class="z-logro" id="zLogro" role="status"></div>`;
  const $ = (id) => capa.querySelector('#' + id);
  const panel = $('zPanel');
  let aspecto = revisar(guardado.leer('aspecto')), apodo = String(guardado.leer('apodo', '') || '').slice(0, 12);
  capa.style.setProperty('--z-cuadros', TAMANO_ICONOS);
  let armario = (Array.isArray(guardado.leer('armario')) ? guardado.leer('armario') : []).slice(0, MAX_ARMARIO).map(revisar);
  // Con trucos se juega sobre una copia (`progresoTrucos`): el progreso y el récord de verdad quedan como estaban.
  const trucos = revisarTrucos(guardado.leer('trucos'));
  const leerProgreso = (clave) => ({ v: 2, monedas: 0, taller: {}, armas: [], arma: 'nieve', niveles: {}, mundos: {}, mundo: 0, logros: {}, ...guardado.leer(clave) });
  let progreso = leerProgreso('progreso');
  if (!(progreso.v >= 2)) { // antes había un solo mundo: quien ya lo venció conserva la victoria y abre el segundo
    const r = guardado.leer('record'); progreso.v = 2;
    if (r) progreso.mundos.ciudad = { segundos: Number(r.segundos) || 0, victorias: Number(r.victorias) || 0 };
  }
  // `pesadilla` y `segundosPesadilla` llegaron en la v0.10.0: quien no los tiene empieza en cero
  const logro = (i) => ({ segundos: 0, victorias: 0, pesadilla: 0, segundosPesadilla: 0, ...progreso.mundos[MUNDOS[i].id] });
  const abierto = (i) => trucos.modo || i === 0 || logro(i - 1).victorias > 0;
  if (trucos.modo) progreso = leerProgreso('progresoTrucos');
  /** El modo pesadilla se elige por partida y solo en mundos ya vencidos. */
  const conPesadilla = (i) => progreso.pesadilla === true && logro(i).victorias > 0;
  const tiene = (id) => trucos.modo || !ARMAS[id].precio || progreso.armas.includes(id);
  const RICO = 99999;
  function validar() {
    if (!MUNDOS[progreso.mundo] || !abierto(progreso.mundo)) progreso.mundo = 0;
    if (!ARMAS[progreso.arma] || !tiene(progreso.arma)) progreso.arma = 'nieve';
    if (trucos.modo) progreso.monedas = RICO;
  }
  validar();
  if (!progreso.logros || typeof progreso.logros !== 'object') progreso.logros = {};
  const guardar = () => { if (trucos.modo) progreso.monedas = RICO; guardado.escribir(trucos.modo ? 'progresoTrucos' : 'progreso', progreso); };
  const bolsa = () => `<b class="z-bolsa">${icono('monedas')} ${trucos.modo ? '∞' : progreso.monedas}</b>`;

  /* ---------- Logros ---------- */
  const porAvisar = []; let avisando = 0, sinVer = 0, intacto = false, relojLogros = 0;
  /** Da un logro y su premio, una sola vez. Con trucos no cuenta. */
  function lograr(id, callado) {
    if (trucos.modo || progreso.logros[id]) return;
    const l = LOGROS[id]; progreso.logros[id] = 1; progreso.monedas += l.premio; sinVer++; guardar();
    if (!callado) { porAvisar.push(l); if (!avisando) anunciar(); }
  }
  function anunciar() {
    const l = porAvisar.shift(), e = $('zLogro');
    if (!l) { avisando = 0; e.classList.remove('ver'); return; }
    e.innerHTML = `<span class="z-icono">${icono(l.icono)}</span><span><small>¡Logro!</small><b>${l.nombre}</b></span><b>${icono('monedas')} +${l.premio}</b>`;
    e.classList.add('ver'); acorde([784, 988, 1175]); avisando = setTimeout(anunciar, 2800);
  }
  function mirarLogros() { if (s && !trucos.modo) for (const id in LOGROS) if (!progreso.logros[id] && LOGROS[id].listo?.(s)) lograr(id); }
  const tallerLleno = () => Object.entries(TALLER).some(([id, t]) => (progreso.taller[id] || 0) >= t.max);
  // lo conseguido antes de que existieran los logros también cuenta
  MUNDOS.forEach((m, i) => { if (!trucos.modo && logro(i).victorias > 0) lograr(m.id, true); });
  if (!trucos.modo && tallerLleno()) lograr('taller', true);

  let mirando = progreso.mundo; // mundo que se ve en la portada; puede estar cerrado
  let dibujo, s = null, pausado = false, finPendiente = 0, victoriaPendiente = 0, relojAviso = 0, cobradas = 0, recordAntes = null, logroAntes = null, guardadoHasta = 0;
  const visto = {};
  const pantalla = crearPantalla(lienzo, () => { if (dibujo) { dibujo.medir(); encuadrar(true); if (s) dibujo.dibujar(s, 0); } }, { plano: false });
  try { dibujo = crearDibujo(lienzo, pantalla); } catch (e) {
    console.error(e); pantalla.destruir();
    panel.innerHTML = '<div class="tarjeta"><h2>Este navegador no puede mostrar gráficos 3D</h2><p>Prueba a actualizar Chrome o a reiniciar el teléfono.</p><button type="button" class="boton" id="zSalir">Volver al menú</button></div>';
    panel.hidden = false; $('zSalir').onclick = salir;
    const nada = () => {};
    return { iniciar: nada, pausar: nada, reanudar: nada, jugando: false, destruir() { capa.innerHTML = ''; } };
  }
  dibujo.usarMundo(mirando); dibujo.vestir(aspecto);
  prepararIconos(dibujo);
  const bucle = crearBucle({ paso, dibujar });
  let dolor = 0;
  const cuenta = crearCuenta(avisar, (n) => audio.tono({ f1: 392 + (3 - n) * 65, dura: 0.12, volumen: 0.06, tipo: 'triangle' }));
  function dibujar(dt) {
    if (congelado()) return; // la última imagen queda en pantalla y el teléfono descansa
    dibujo.dibujar(s, s && cuenta.activa ? 0 : dt);
    if (!s) return;
    cuidarFluidez(dt); encima(dt);
  }
  /** Lo que va sobre la imagen 3D: palanca, golpe y flecha hacia el jefe. */
  function encima(dt) {
    const p = entrada.palanca, l = $('zPalanca');
    if (l.hidden === p.activa) l.hidden = !p.activa;
    if (p.activa) { l.style.transform = `translate(${p.x0}px, ${p.y0}px)`; l.firstChild.style.transform = `translate(${p.dx * p.radio}px, ${p.dy * p.radio}px)`; }
    if (dolor > 0) { dolor = Math.max(0, dolor - dt * 3); $('zGolpe').style.opacity = dolor; }
    const b = $('zVida'); if (b.hidden !== s.fin) b.hidden = s.fin;
    if (!s.fin) { const [x, y] = dibujo.proyectar(s.x, s.y, ALTO_VIDA); b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
    const f = $('zFlecha'); let ver = false;
    if (s.jefe) {
      const [x, y] = dibujo.proyectar(s.jefe.x, s.jefe.y), w = pantalla.ancho, h = pantalla.alto, a = x - w / 2, b = y - h / 2, k = Math.min((w / 2 - 30) / Math.max(1, Math.abs(a)), (h / 2 - 110) / Math.max(1, Math.abs(b)));
      ver = k < 1;
      if (ver) f.style.transform = `translate(${w / 2 + a * k}px, ${h / 2 + b * k}px) rotate(${Math.atan2(b, a)}rad)`;
    }
    if (f.hidden === ver) f.hidden = !ver;
  }
  const cuidarFluidez = crearFluidez(guardado, dibujo, pantalla);
  const congelado = () => !!s && (!!s.opciones || pausado);

  /* ---------- Partida ---------- */
  function paso(dt) {
    if (!s || pausado) return;
    if (s.fin) { finPendiente -= dt; if (finPendiente <= 0 && panel.hidden) mostrarFin(); return; }
    if (s.opciones || cuenta.espera(dt)) return;
    s.mover(...entrada.rumbo());
    s.paso(dt);
    for (const e of s.tomarEventos()) { dibujo.evento(e); suceso(e); }
    marcador(); musica.tension(s.jefe);
    if ((relojLogros -= dt) <= 0) { relojLogros = 0.5; mirarLogros(); }
    if (s.tiempo - guardadoHasta > 20) asentar();
    if (s.opciones && !s.fin) return mostrarNivel();
    if (victoriaPendiente > 0 && (victoriaPendiente -= dt) <= 0 && !s.fin) mostrarVictoria();
  }
  function poner(id, texto) { if (visto[id] !== texto) { visto[id] = texto; $(id).textContent = texto; } }
  function barra(id, k) { const v = `scaleX(${Math.max(0, Math.min(1, k)).toFixed(3)})`; if (visto[id] !== v) { visto[id] = v; $(id).style.transform = v; } }
  function marcador() {
    poner('zTiempo', reloj(s.tiempo)); poner('zNivel', `Nivel ${s.nivel}`);
    poner('zBajas', String(s.bajas)); poner('zMonedas', String(s.monedas));
    barra('zXp', s.xp / s.xpMeta);
    const vida = Math.max(0, s.vida / s.v.vida), tono = trucos.inmortal && trucos.modo ? 'oro' : vida > 0.5 ? '' : vida > 0.25 ? 'media' : 'baja';
    barra('zVidaBarra', vida); barra('zVidaGolpe', vida);
    if (visto.tono !== tono) { visto.tono = tono; $('zVida').className = 'z-vida ' + tono; }
    if ($('zJefe').hidden !== !s.jefe) $('zJefe').hidden = !s.jefe;
    if (s.jefe) { poner('zJefeNombre', s.jefe.d.jefe); barra('zJefeVida', s.jefe.vida / s.jefe.total); }
  }
  /** Arma en pantalla: cinco marcas de nivel y su pareja, apagada mientras falte. Con todo listo, brilla. */
  function ficha(a) {
    const c = camino(a, s.stats);
    if (c.hecha) return `<span class="z-arma evo">${icono(a.id)}<small>★</small></span>`;
    return `<span class="z-arma ${c.lista ? 'lista' : ''}" role="img" aria-label="${ARMAS[a.id].nombre}: ${falta(c)}">${icono(a.id)}<i class="z-par ${c.par ? 'si' : ''}">${icono(c.con)}</i><i class="z-pasos">${Array.from({ length: NIVEL_ARMA }, (_, i) => `<i class="${i < a.nivel ? 'si' : ''}"></i>`).join('')}</i></span>`;
  }
  /** Lo que falta para evolucionar, en palabras. */
  function falta(c) {
    if (c.lista) return '¡lista! Elige su evolución al subir de nivel';
    const l = []; if (c.faltan) l.push(c.faltan === 1 ? '1 nivel' : `${c.faltan} niveles`); if (!c.par) l.push(STATS[c.con].nombre);
    return `falta${c.faltan > 1 || l.length > 1 ? 'n' : ''} ${l.join(' y ')}`;
  }
  /** Lista de la pausa: cada arma, lo que le hace su pareja y lo que falta para su forma final. */
  function evoluciones() {
    return `<div class="z-evos">${s.armas.map((a) => {
      const c = camino(a, s.stats), d = ARMAS[a.id];
      return `<div class="${c.hecha ? 'hecha' : c.lista ? 'lista' : ''}"><span>${icono(a.id)}<b>+</b><i class="z-par ${c.par ? 'si' : ''}">${icono(c.con)}</i></span><span><b>${c.hecha ? d.evo.nombre : d.nombre}</b><span>${c.hecha ? 'Evolucionada' : falta(c).replace(/^¡?./, (q) => q.toUpperCase())}</span><small>${STATS[c.con].nombre}${c.par ? ` ${c.par}/${NIVEL_STAT}` : ''}: ${d.par.txt}</small></span></div>`;
    }).join('')}</div>`;
  }
  function equipo() {
    $('zEquipo').innerHTML = (s.pesadilla ? '<b class="z-marca z-roja">Pesadilla</b>' : '') + (trucos.modo ? '<b class="z-marca">Con trucos</b>' : '') + `<div>${s.armas.map(ficha).join('')}</div>`
      + '<div>' + Object.entries(s.stats).map(([id, n]) => `<span class="stat ${n >= NIVEL_STAT ? 'tope' : ''}">${icono(id)}<small>${n >= NIVEL_STAT ? '★' : n}</small></span>`).join('') + '</div>';
  }
  function avisar(t) {
    clearTimeout(relojAviso);
    $('zAviso').textContent = t; $('zAviso').classList.add('ver');
    relojAviso = setTimeout(() => $('zAviso').classList.remove('ver'), 1800);
  }
  const acorde = (notas, op) => notas.forEach((f, i) => audio.tono({ f1: f, dura: 0.16, volumen: 0.07, tipo: 'triangle', espera: i * 0.075, ...op }));
  const DISPAROS = {
    nieve: { f1: 700, f2: 380, dura: 0.05, tipo: 'triangle', volumen: 0.02 }, palomitas: { f1: 300, f2: 90, dura: 0.1, volumen: 0.035 },
    refresco: { f1: 180, f2: 520, dura: 0.2, tipo: 'sawtooth', volumen: 0.025 }, pizza: { f1: 420, f2: 640, dura: 0.12, tipo: 'triangle', volumen: 0.03 },
    gato: { f1: 1500, f2: 300, dura: 0.12, tipo: 'sawtooth', volumen: 0.025 }
  };
  function suceso(e) {
    const t = audio.tono;
    if (e.t === 'jefe') intacto = !e.final && !s.victoria; else if (e.t === 'golpe') intacto = false; else if (e.t === 'premio' && intacto) { intacto = false; lograr('intacto'); }
    if (e.t === 'disparo') { if (DISPAROS[e.id]) t({ clave: e.id, pausa: 0.1, ...DISPAROS[e.id] }); }
    else if (e.t === 'muere') t({ clave: 'm', f1: 240, f2: 80, dura: 0.09, volumen: 0.04, pausa: 0.07 });
    else if (e.t === 'sarten') t({ clave: 's', f1: 950, f2: 700, dura: 0.07, volumen: 0.02, tipo: 'triangle', pausa: 0.12 });
    else if (e.t === 'explosion') t({ clave: 'x', f1: 130, f2: 30, dura: 0.3, volumen: 0.1, tipo: 'sawtooth', pausa: 0.1 });
    else if (e.t === 'xp') t({ clave: 'xp', f1: 880, f2: 1180, dura: 0.05, volumen: 0.018, tipo: 'sine', pausa: 0.06 });
    else if (e.t === 'moneda') t({ clave: 'c', f1: 1250, f2: 1700, dura: 0.09, volumen: 0.035, tipo: 'triangle' });
    else if (e.t === 'cura') acorde([520, 660]);
    else if (e.t === 'golpe') { t({ f1: 170, f2: 60, dura: 0.18, volumen: 0.12, tipo: 'sawtooth' }); vibrar(45); dolor = 1; }
    else if (e.t === 'nivel') { acorde([523, 659, 784]); vibrar(20); }
    else if (e.t === 'cofre') { acorde([392, 523, 659, 784, 1046]); vibrar(60); }
    else if (e.t === 'premio') { acorde([523, 659, 784, 1046]); avisar(`${e.final ? '¡Jefe vencido!' : '¡Minijefe vencido!'} +${Math.round(e.monedas * s.v.codicia)} monedas`); vibrar([60, 40, 90]); }
    else if (e.t === 'escudo') { t({ f1: 620, f2: 240, dura: 0.2, volumen: 0.09, tipo: 'triangle' }); vibrar(25); }
    else if (e.t === 'escudoListo') t({ f1: 420, f2: 840, dura: 0.16, volumen: 0.035, tipo: 'sine' });
    else if (e.t === 'grito') t({ f1: 260, f2: 130, dura: 0.3, volumen: 0.08, tipo: 'sawtooth' });
    else if (e.t === 'tiron') t({ f1: 300, f2: 900, dura: 0.3, volumen: 0.04, tipo: 'sine' });
    else if (e.t === 'vendaje') { avisar('¡Vendaje de emergencia!'); acorde([392, 523, 659]); vibrar(60); }
    else if (e.t === 'reventon') t({ clave: 'rv', f1: 190, f2: 50, dura: 0.14, volumen: 0.05, tipo: 'square', pausa: 0.09 });
    else if (e.t === 'estallido') t({ clave: 'x', f1: 150, f2: 35, dura: 0.25, volumen: 0.08, tipo: 'sawtooth', pausa: 0.08 });
    else if (e.t === 'silba') t({ clave: 'si', f1: 1100, f2: 300, dura: 0.7, volumen: 0.025, tipo: 'sine', pausa: 0.5 });
    else if (e.t === 'invoca') t({ f1: 200, f2: 420, dura: 0.35, volumen: 0.07, tipo: 'sawtooth' });
    else if (e.t === 'aviso') { avisar(e.texto); t({ f1: 330, f2: 250, dura: 0.35, volumen: 0.07 }); }
    else if (e.t === 'jefe') { avisar(`¡Viene ${e.nombre.replace(/^(El|La) /, (t) => t.toLowerCase())}!`); [0, 0.3].forEach((w) => t({ f1: 110, f2: 70, dura: 0.28, volumen: 0.14, tipo: 'sawtooth', espera: w })); vibrar([80, 60, 80]); }
    else if (e.t === 'revive') { avisar('¡Segunda oportunidad!'); acorde([330, 440, 554, 659]); vibrar(150); }
    else if (e.t === 'victoria') { acorde([523, 659, 784, 1046, 1318]); vibrar([60, 40, 60, 40, 200]); victoriaPendiente = 2.6; if (!logroAntes.victorias) s.monedas += primera(); }
    else if (e.t === 'fin') { musica.parar(); finPendiente = 1.1; acorde([400, 300, 200], { dura: 0.28, volumen: 0.1, tipo: 'square' }); vibrar([80, 60, 160]); }
  }
  const primera = () => premio(BOTIN.primera, s.mundo);
  /** Guarda monedas y récord de lo jugado hasta ahora; se puede llamar las veces que haga falta. */
  function asentar() {
    if (!s) return;
    guardadoHasta = s.tiempo; mirarLogros();
    if (s.monedas > cobradas) { progreso.monedas += s.monedas - cobradas; cobradas = s.monedas; guardar(); }
    const [marca, gana] = s.pesadilla ? ['segundosPesadilla', 'pesadilla'] : ['segundos', 'victorias']; // cada modo lleva su cuenta
    progreso.mundos[MUNDOS[s.mundo].id] = { ...logroAntes, [marca]: Math.max(logroAntes[marca], Math.floor(s.tiempo)), [gana]: logroAntes[gana] + (s.victoria ? 1 : 0) }; guardar();
    if (trucos.modo) return; // el récord es solo de partidas sin trucos
    const r = recordAntes || { segundos: 0, bajas: 0, victorias: 0 };
    guardado.escribir('record', { v: 1, segundos: Math.max(r.segundos, Math.floor(s.tiempo)), bajas: Math.max(r.bajas, s.bajas), victorias: r.victorias + (s.victoria ? 1 : 0) });
  }

  /* ---------- Paneles de la partida ---------- */
  function mostrar(html, acciones, clase = 'tarjeta') {
    panel.innerHTML = `<div class="${clase}">${html}</div>`;
    panel.hidden = false; panel.scrollTop = 0;
    for (const [id, f] of Object.entries(acciones)) $(id).onclick = f;
  }
  function anunciarMejora(e) {
    if (e.t === 'evo') { avisar(`¡${ARMAS[e.id].evo.nombre}!`); acorde([440, 554, 659, 880]); vibrar(80); }
    else if (e.t === 'pareja') { avisar(`¡Combinación! ${ARMAS[e.id].par.txt.replace(/^./, (q) => q.toUpperCase())}`); acorde([494, 622, 740]); vibrar(40); }
    else if (e.t === 'maximo') { avisar(`¡${STATS[e.id].premio.nombre}!`); acorde([440, 587, 740, 988]); vibrar(60); }
    else if (e.t === 'lista') { avisar(`${ARMAS[e.id].nombre}: ¡lista para evolucionar!`); acorde([523, 659, 880]); vibrar(60); }
  }
  const dado = () => trucos.modo && trucos.cambios;
  function mostrarNivel() {
    equipo();
    const desde = performance.now(), nuevo = '<em>¡Nuevo!</em>';
    const carta = (o, i) => {
      const d = o.tipo === 'stat' ? STATS[o.id] : ARMAS[o.id] || { nombre: o.tipo === 'sopa' ? 'Sopa de lata' : 'Monedas' };
      const evo = o.tipo === 'evo', marca = evo ? '<em class="oro">¡Evolución!</em>' : !o.nivel ? '' : (o.nueva || (o.tipo === 'stat' && o.nivel === 1) ? nuevo : '') + (o.nivel > 1 ? puntos(o.nivel, o.tipo === 'stat' ? NIVEL_STAT : NIVEL_ARMA) : '');
      // cómo se combina: lo que le hace la estadística a su arma, y lo que falta para evolucionar
      let par = '';
      if (o.tipo === 'arma') {
        const con = ARMAS[o.id].evo.con, n = s.stats[con];
        par = n ? `<small class="si">${icono(con)} Ya la potencia: ${d.par.txt}</small>` : `<small>Combina con ${icono(con)} ${STATS[con].nombre}</small>`;
        if (n && o.nivel === NIVEL_ARMA) par += '<small class="si">★ Quedará lista para evolucionar</small>';
      } else if (o.tipo === 'stat') {
        par = s.armas.filter((a) => ARMAS[a.id].evo.con === o.id).map((a) => `<small class="si">${icono(a.id)} ${ARMAS[a.id].par.txt.replace(/^./, (q) => q.toUpperCase())}</small>${o.nivel === 1 && a.nivel === NIVEL_ARMA ? '<small class="si">★ Quedará lista para evolucionar</small>' : ''}`).join('');
        if (o.nivel === NIVEL_STAT) par += `<small class="si">★ ${d.premio.nombre}: ${d.premio.texto}</small>`;
      }
      return `<button type="button" class="z-carta ${o.tipo}" data-i="${i}"><span class="z-icono">${icono(o.id || o.tipo)}</span><span><b>${evo ? d.evo.nombre : d.nombre}</b>${marca}<span>${o.texto}</span>${par}</span></button>`;
    };
    mostrar(`<h2>¡Nivel ${s.nivel}!</h2><p>${s.pendientes > 1 ? `Te quedan ${s.pendientes} mejoras. ` : ''}Elige una</p>${s.opciones.map(carta).join('')}
      <button type="button" class="boton suave z-chico" id="zCambiar" ${s.cambios || dado() ? '' : 'disabled'}>🎲 Cambiar opciones (${dado() ? '∞' : s.cambios})</button>`, {
      zCambiar: () => { s.cambiar(); mostrarNivel(); }
    }, 'tarjeta z-nivel');
    panel.querySelectorAll('.z-carta').forEach((b) => {
      b.onclick = () => {
        if (performance.now() - desde < 280) return; // evita elegir sin querer al tocar para moverse
        s.elegir(Number(b.dataset.i));
        for (const e of s.tomarEventos()) { dibujo.evento(e); anunciarMejora(e); }
        equipo(); marcador();
        if (s.opciones) mostrarNivel(); else panel.hidden = true;
      };
    });
  }
  function resumen() {
    return `<div class="z-resumen"><span>${icono('t_velocidad')}<b>${reloj(s.tiempo)}</b></span><span>${icono('zombi')}<b>${s.bajas}</b></span><span>${icono('suerte')}<b>${s.nivel}</b></span><span>${icono('monedas')}<b>+${s.monedas}</b></span></div>`;
  }
  const sinContar = () => (trucos.modo ? '<p class="z-premio">Con trucos: no cuenta para tu récord ni tus monedas</p>' : '');
  function mostrarFin() {
    asentar();
    const antes = s.pesadilla ? logroAntes.segundosPesadilla : logroAntes.segundos, nuevo = !trucos.modo && Math.floor(s.tiempo) > antes;
    mostrar(`<h2>${s.victoria ? s.pesadilla ? '¡Pesadilla superada!' : '¡Mundo superado!' : nuevo && antes ? '¡Nuevo récord!' : 'Te comieron el cerebro'}</h2>
      <p>${apodo ? limpio(apodo) + ' aguantó' : 'Aguantaste'} ${reloj(s.tiempo)}${nuevo || trucos.modo ? '' : ` · Récord: ${reloj(antes)}`}<br>${MUNDOS[s.mundo].nombre}${s.pesadilla ? ' · Pesadilla' : ''}</p>${sinContar()}${resumen()}
      ${botonSiguiente()}<button type="button" class="boton ${s.victoria && MUNDOS[s.mundo + 1] ? 'suave' : ''}" id="zOtra">Otra vez</button>
      <button type="button" class="boton suave" id="zInicio">Mundos, personaje y taller</button>`, { ...siguiente(), zOtra: nueva, zInicio: inicio });
  }
  function mostrarVictoria() {
    pausado = true; bucle.detener(); musica.parar(); asentar();
    const M = MUNDOS[s.mundo], otro = MUNDOS[s.mundo + 1], estreno = !trucos.modo && !logroAntes.victorias, jefe = ZOMBIS[M.jefes.at(-1).tipo].jefe;
    mostrar(`<h2>${s.pesadilla ? '¡Pesadilla superada!' : otro ? '¡Mundo superado!' : '¡Salvaste lo que quedaba!'}</h2><p>Venciste ${/^El /.test(jefe) ? 'al ' + jefe.slice(3) : 'a ' + jefe}.</p>${sinContar()}
      ${estreno ? `<p class="z-premio">${icono('monedas')} +${primera()} por vencerlo por primera vez</p>${otro ? `<p class="z-premio">Mundo nuevo: ${otro.nombre}</p>` : ''}` : ''}${resumen()}
      ${botonSiguiente()}<button type="button" class="boton ${otro ? 'suave' : ''}" id="zSeguir">Seguir sin fin</button>
      <button type="button" class="boton suave" id="zInicio">Terminar</button>`, { ...siguiente(), zSeguir: reanudar, zInicio: inicio });
  }
  const botonSiguiente = () => (s.victoria && MUNDOS[s.mundo + 1] ? `<button type="button" class="boton" id="zSiguiente">Ir a ${MUNDOS[s.mundo + 1].nombre}</button>` : '');
  /** Pasa a la portada del mundo que sigue, para poder gastar las monedas antes de jugarlo. */
  const siguiente = () => (s.victoria && MUNDOS[s.mundo + 1] ? { zSiguiente: () => { progreso.mundo = s.mundo + 1; inicio(); } } : {});
  function nueva() {
    asentar();
    recordAntes = guardado.leer('record'); logroAntes = { ...logro(progreso.mundo) }; cobradas = 0; guardadoHasta = 0; victoriaPendiente = 0; intacto = false; cuidarFluidez.partida();
    s = crearSimulacion(crearAzar(), { arma: progreso.arma, taller: progreso.taller, niveles: progreso.niveles, mundo: progreso.mundo, pesadilla: conPesadilla(progreso.mundo), trucos: trucos.modo ? trucos : {}, vista: dibujo.vista });
    dibujo.usarMundo(progreso.mundo);
    dibujo.limpiar(); pausado = false; cuenta.cortar();
    panel.hidden = true; panel.classList.remove('z-lleno', 'z-portada', 'z-editor'); dibujo.olvidar(); $('zJuego').hidden = false;
    equipo(); marcador(); bucle.iniciar(); musica.tension(false); musica.tocar('zombis');
    avisar(recordAntes ? MUNDOS[progreso.mundo].nombre : '¡Arrastra el dedo para moverte!');
  }
  function pausar() {
    if (!s || pausado || s.fin) return;
    asentar();
    if (s.opciones) return; // elegir mejora ya detiene la partida
    pausado = true; bucle.detener(); musica.parar(); mostrarPausa();
  }
  function mostrarPausa() {
    panel.classList.remove('z-lleno');
    mostrar(`<h2>Pausa</h2>${resumen()}
      <button type="button" class="boton" id="zSeguir">Seguir</button>${evoluciones()}
      <button type="button" class="boton suave" id="zOtra">Empezar de nuevo</button>
      <button type="button" class="boton suave" id="zTrucos">Trucos</button>
      <button type="button" class="boton suave" id="zInicio">Terminar partida</button>`, { zTrucos: () => menuTrucos(mostrarPausa), zSeguir: reanudar, zOtra: nueva, zInicio: inicio });
  }
  function reanudar() {
    if (!s || !pausado) return;
    pausado = false; panel.hidden = true; cuenta.iniciar(); bucle.iniciar(); musica.tocar('zombis');
  }
  $('zPausa').onclick = pausar;

  /* ---------- Fuera de la partida ---------- */
  let zona = 'cuerpo';
  /** Coloca al personaje 3D dentro del elemento .z-escena de la pantalla abierta. */
  function encuadrar(deUna = false) {
    const e = panel.querySelector('.z-escena'); if (!e || s) return;
    const q = e.getBoundingClientRect(), l = lienzo.getBoundingClientRect();
    dibujo.enfocar({ x: q.left - l.left, y: q.top - l.top, w: q.width, h: q.height }, zona, deUna);
  }
  /** Girar con el dedo; un toque sin arrastrar hace saltar al personaje (o llama a `toque`). */
  function escena(toque) {
    const e = panel.querySelector('.z-escena'); let antes = null, total = 0;
    e.onpointerdown = (v) => { antes = v.clientX; total = 0; e.setPointerCapture(v.pointerId); };
    e.onpointermove = (v) => { if (antes === null) return; const d = v.clientX - antes; antes = v.clientX; total += Math.abs(d); dibujo.girar(d); };
    e.onpointerup = e.onpointercancel = (v) => { if (antes !== null && total < 6 && v.type === 'pointerup') { dibujo.saltar(); toque?.(); } antes = null; };
    encuadrar();
  }
  function lleno(html, acciones, clase = '') { mostrar(html, acciones, 'z-hoja'); panel.classList.add('z-lleno'); panel.classList.toggle('z-portada', clase === 'portada'); panel.classList.toggle('z-editor', clase === 'editor'); }
  function inicio() {
    asentar(); musica.parar(); s = null; pausado = false; dibujo.limpiar(); dibujo.olvidar();
    $('zJuego').hidden = true; zona = 'cuerpo'; mirando = progreso.mundo; dibujo.usarMundo(mirando);
    const d = ARMAS[progreso.arma];
    lleno(`<div class="z-arriba"><button type="button" class="redondo" id="zSalir" aria-label="Volver al menú">✕</button><button type="button" class="z-llave ${trucos.modo ? 'si' : ''}" id="zTrucos">${trucos.modo ? 'Con trucos' : 'Trucos'}</button><button type="button" class="z-llave ${sinVer ? 'si' : ''}" id="zLogros" aria-label="Logros: ${cuantos()} de ${Object.keys(LOGROS).length}">🏆 ${cuantos()}/${Object.keys(LOGROS).length}</button>${bolsa()}</div>
      <h1 class="z-titulo"><b>Zombis</b><span>Último recreo</span></h1>
      <div class="z-escena"></div>
      <button type="button" class="z-nombre" id="zEditar">${apodo ? limpio(apodo) : 'Tu personaje'}<em>Personalizar</em></button>
      <div class="z-base">
      <div class="z-mundo" role="group" aria-label="Mundo"><button type="button" class="redondo" id="zAntes" aria-label="Mundo anterior">‹</button><div><div id="zMundo" role="status"></div><button type="button" class="z-pesadilla" id="zPesadilla" role="switch" hidden>☠ Pesadilla<i class="z-palo" aria-hidden="true"></i></button></div><button type="button" class="redondo" id="zDespues" aria-label="Mundo siguiente">›</button></div>
      <div class="z-armas" role="group" aria-label="Arma inicial">${Object.entries(ARMAS).map(([id, a]) => `<button type="button" data-arma="${id}" aria-label="${a.nombre}" aria-pressed="${id === progreso.arma}" class="${tiene(id) ? '' : 'cerrada'}">${icono(id)}<small>${tiene(id) ? '' : a.precio}</small></button>`).join('')}</div>
      <p class="z-detalle" id="zDetalle"><b>${d.nombre}.</b> ${d.texto}</p>
      <div class="z-dos"><button type="button" class="boton suave" id="zTaller">Taller</button><button type="button" class="boton z-jugar" id="zJugar">¡A jugar!</button></div></div>`,
    { zSalir: salir, zEditar: () => editor(), zJugar: nueva, zTaller: taller, zLogros: verLogros, zTrucos: () => menuTrucos(inicio) }, 'portada');
    escena(); bucle.iniciar(); pintarMundo();
    $('zAntes').onclick = () => verMundo(-1); $('zDespues').onclick = () => verMundo(1);
    $('zPesadilla').onclick = () => { progreso.pesadilla = !progreso.pesadilla; guardar(); acorde(progreso.pesadilla ? [392, 311, 233] : [392, 523]); pintarMundo(); };
    panel.querySelectorAll('[data-arma]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.arma, a = ARMAS[id];
        if (tiene(id)) {
          progreso.arma = id; guardar(); $('zDetalle').innerHTML = `<b>${a.nombre}.</b> ${a.texto}`;
          panel.querySelectorAll('[data-arma]').forEach((o) => o.setAttribute('aria-pressed', o === b)); return;
        }
        const falta = a.precio - progreso.monedas;
        $('zDetalle').innerHTML = `<b>${a.nombre}.</b> ${a.texto} ${falta > 0 ? `Te faltan ${falta} monedas para empezar con ella; también puede salirte al subir de nivel.` : ''}`;
        if (falta <= 0) {
          const c = document.createElement('button');
          c.type = 'button'; c.className = 'boton z-chico'; c.id = 'zComprar'; c.innerHTML = `Desbloquear por ${icono('monedas')} ${a.precio}`;
          c.onclick = () => { progreso.monedas -= a.precio; progreso.armas.push(id); progreso.arma = id; guardar(); acorde([523, 659, 784]); inicio(); };
          $('zDetalle').append(c);
        }
        encuadrar();
      };
    });
  }
  /** Ficha del mundo que se está mirando en la portada. */
  function pintarMundo() {
    const M = MUNDOS[mirando], l = logro(mirando), si = abierto(mirando), previo = MUNDOS[mirando - 1];
    $('zMundo').innerHTML = `<b>${si ? '' : '🔒 '}${mirando + 1}. ${M.nombre}</b><span>${!si ? `Vence a ${ZOMBIS[previo.jefes.at(-1).tipo].jefe.replace(/^El /, 'el ')}`.replace('a el ', 'al ') : l.segundos && !trucos.modo ? (conPesadilla(mirando) ? `${l.segundosPesadilla ? `Récord ${reloj(l.segundosPesadilla)}` : 'Mucho más difícil'} · monedas ×${String(PESADILLA.monedas).replace('.', ',')}` : `Récord ${reloj(l.segundos)} · 🏆 ${l.victorias}`.replace(' · 🏆 0', '')) + (l.pesadilla ? ` · ☠ ${l.pesadilla}` : '') : `Jefe: ${ZOMBIS[M.jefes.at(-1).tipo].jefe}`}</span>`;
    const q = $('zPesadilla'); q.hidden = !l.victorias; q.setAttribute('aria-checked', conPesadilla(mirando));
    $('zAntes').disabled = mirando === 0; $('zDespues').disabled = mirando === MUNDOS.length - 1;
    $('zJugar').disabled = !si; $('zJugar').textContent = si ? '¡A jugar!' : 'Cerrado';
  }
  function verMundo(d) {
    mirando = Math.max(0, Math.min(MUNDOS.length - 1, mirando + d));
    if (abierto(mirando)) { progreso.mundo = mirando; guardar(); }
    dibujo.usarMundo(mirando); pintarMundo();
  }
  const cuantos = () => Object.keys(LOGROS).filter((id) => progreso.logros?.[id]).length;
  function verLogros() {
    sinVer = 0;
    lleno(`<div class="z-arriba"><button type="button" class="redondo" id="zVolver" aria-label="Volver">←</button>${bolsa()}</div>
      <h1>Logros</h1><p class="z-record">${trucos.modo ? 'Con trucos no se ganan logros.' : `Tienes ${cuantos()} de ${Object.keys(LOGROS).length}. Cada uno paga una vez.`}</p>
      ${Object.entries(LOGROS).map(([id, l]) => { const si = progreso.logros?.[id]; return `<div class="z-fila z-hecho ${si ? 'si' : ''}" data-logro="${id}"><span class="z-icono">${icono(l.icono)}</span><span><b>${l.nombre}</b><span>${l.texto}</span></span><b>${si ? '🏆' : `${icono('monedas')} ${l.premio}`}</b></div>`; }).join('')}`, { zVolver: inicio });
  }
  function taller() {
    const fila = ([id, t]) => {
      const n = progreso.taller[id] || 0, p = precioTaller(id, n), todo = n >= t.max;
      return `<div class="z-fila"><span class="z-icono">${icono('t_' + id)}</span><span><b>${t.nombre}</b>${puntos(n, t.max)}<span>${t.texto}</span></span>
        <button type="button" class="boton z-chico" data-id="${id}" ${todo || p > progreso.monedas ? 'disabled' : ''}>${todo ? 'Listo' : `${icono('monedas')} ${p}`}</button></div>`;
    };
    const filaArma = ([id, a]) => {
      const n = progreso.niveles[id] || 0, p = PRECIO_NIVEL[n], todo = n >= PRECIO_NIVEL.length;
      return `<div class="z-fila"><span class="z-icono">${icono(id)}</span><span><b>${a.nombre}</b>${puntos(n + 1, NIVEL_ARMA)}<span>${todo ? `Aparece en nivel ${n + 1}, el máximo` : `Aparece en nivel ${n + 1}. Siguiente: nivel ${n + 2}`}</span></span>
        <button type="button" class="boton z-chico" data-nivel="${id}" aria-label="Mejorar ${a.nombre}" ${todo || p > progreso.monedas ? 'disabled' : ''}>${todo ? 'Listo' : `${icono('monedas')} ${p}`}</button></div>`;
    };
    lleno(`<div class="z-arriba"><button type="button" class="redondo" id="zVolver" aria-label="Volver">←</button>${bolsa()}</div>
      <h1>Taller</h1><p class="z-record">Mejoras para siempre. Los jefes son los que más monedas dan.</p><h3>Armas</h3>${Object.entries(ARMAS).map(filaArma).join('')}<h3>Tu personaje</h3>${Object.entries(TALLER).map(fila).join('')}`, { zVolver: inicio });
    panel.querySelectorAll('[data-nivel]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.nivel, n = progreso.niveles[id] || 0, y = panel.scrollTop;
        progreso.monedas -= PRECIO_NIVEL[n]; progreso.niveles[id] = n + 1; guardar(); acorde([523, 784]); taller(); panel.scrollTop = y;
      };
    });
    panel.querySelectorAll('[data-id]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.id, n = progreso.taller[id] || 0, y = panel.scrollTop;
        progreso.monedas -= precioTaller(id, n); progreso.taller[id] = n + 1; guardar(); if (tallerLleno()) lograr('taller'); acorde([523, 784]); taller(); panel.scrollTop = y;
      };
    });
  }
  /* ---------- Trucos ---------- */
  /** Enciende o apaga el modo. Encender en plena partida guarda antes lo ganado; apagar solo se puede fuera de ella. */
  function cambiarModo(si) {
    asentar(); // todavía en el progreso de antes
    if (si) { const copia = structuredClone(progreso); trucos.modo = true; progreso = copia; } else { trucos.modo = false; progreso = leerProgreso('progreso'); }
    guardado.escribir('trucos', trucos); validar(); if (si) guardar();
  }
  function menuTrucos(volver) {
    const llave = (id, si, nombre, texto, ico, quieto) => `<button type="button" class="z-fila z-truco" role="switch" aria-checked="${si}" data-truco="${id}" ${quieto ? 'disabled' : ''}>${ico ? `<span class="z-icono">${icono(ico)}</span>` : ''}<span><b>${nombre}</b><span>${texto}</span></span><i class="z-palo" aria-hidden="true"></i></button>`;
    const y = panel.querySelector('[data-truco]') ? panel.scrollTop : 0;
    lleno(`<div class="z-arriba"><button type="button" class="redondo" id="zVolver" aria-label="Volver">←</button></div>
      <h1>Trucos</h1>
      ${llave('modo', trucos.modo, 'Modo trucos', s && trucos.modo ? 'Para apagarlo, termina esta partida' : 'Monedas infinitas y todos los mundos y armas abiertos. Juegas con una copia: tu récord, tus monedas y tu taller quedan guardados aparte.', '', s && trucos.modo)}
      ${s ? `<h3>Ahora mismo</h3><div class="z-acciones">${Object.entries(ACCIONES).map(([id, t]) => `<button type="button" class="boton z-chico" data-accion="${id}" ${!trucos.modo || (id === 'jefe' && s.jefe) ? 'disabled' : ''}>${t}</button>`).join('')}</div>` : ''}
      <h3>Elige los que quieras</h3>${Object.entries(TRUCOS).map(([id, t]) => llave(id, trucos.modo && trucos[id], t.nombre, t.texto, t.icono, !trucos.modo)).join('')}
      <button type="button" class="boton" id="zListo">Listo</button>`, { zVolver: volver, zListo: volver });
    panel.scrollTop = y;
    panel.querySelectorAll('[data-truco]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.truco;
        if (id === 'modo') { cambiarModo(!trucos.modo); if (s) s.usarTrucos(trucos); } else { trucos[id] = !trucos[id]; guardado.escribir('trucos', trucos); }
        if (s) { s.ajustar(); equipo(); marcador(); }
        acorde(b.getAttribute('aria-checked') === 'true' ? [523, 392] : [523, 784]); menuTrucos(volver);
        panel.querySelector(`[data-truco="${id}"]`).focus({ preventScroll: true });
      };
    });
    panel.querySelectorAll('[data-accion]').forEach((b) => { b.onclick = () => { s.truco(b.dataset.accion); panel.classList.remove('z-lleno'); reanudar(); }; });
  }
  /* ---------- Editor ---------- */
  const zonaDe = (p) => p.zona || (p.grupo === 'ropa' ? (['piernas', 'zapatos'].includes(p.id) ? 'pies' : 'torso') : 'cabeza');
  const partesDe = (g) => (g === 'cuerpo' ? [{ id: 'piel', nombre: 'Piel', zona: 'cuerpo' }] : []).concat(PARTES.filter((p) => p.grupo === g));
  function editor(grupo = 'pandilla') {
    let parte = null;
    lleno(`<div class="z-arriba"><button type="button" class="redondo" id="zVolver" aria-label="Volver">←</button><input id="zApodo" maxlength="12" placeholder="Apodo" aria-label="Apodo" autocomplete="off" value="${limpio(apodo)}"><button type="button" class="redondo" id="zDado" aria-label="Al azar">🎲</button></div>
      <div class="z-escena"><small>Arrastra para girar</small></div>
      <div class="z-cajon"><div class="z-pestanas" role="tablist">${GRUPOS.map((g) => `<button type="button" role="tab" data-grupo="${g.id}">${g.nombre}</button>`).join('')}</div>
      <div class="z-partes" id="zPartes"></div><div class="z-opciones" id="zOpciones"></div></div>
      <button type="button" class="boton" id="zListo">Listo</button>`, { zVolver: inicio, zListo: inicio, zDado: () => { poner(alAzar()); opciones(); } }, 'editor');
    $('zApodo').oninput = (e) => { apodo = e.target.value.trim(); guardado.escribir('apodo', apodo); };
    escena();
    function poner(c) { aspecto = { ...aspecto, ...c }; guardado.escribir('aspecto', aspecto); dibujo.vestir(aspecto); dibujo.saltar(); }
    function abrir(g) {
      grupo = g; const l = partesDe(g); parte = l[0] || null;
      panel.querySelectorAll('[data-grupo]').forEach((b) => b.setAttribute('aria-selected', b.dataset.grupo === g));
      $('zPartes').hidden = !l.length;
      $('zPartes').innerHTML = l.map((p) => `<button type="button" data-parte="${p.id}">${p.nombre}</button>`).join('');
      $('zPartes').scrollLeft = 0;
      $('zPartes').querySelectorAll('button').forEach((b) => { b.onclick = () => { parte = l.find((p) => p.id === b.dataset.parte); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); opciones(); }; });
      opciones();
    }
    function colores(lista, clave, titulo, igual) {
      return `<div class="z-tira" aria-label="${titulo}"><span>${titulo}</span><div>${igual ? `<button type="button" class="z-igual" data-clave="${clave}" data-v="-1" aria-label="Automático" aria-pressed="${aspecto[clave] === -1}">A</button>` : ''}${lista.map((c, i) => `<button type="button" data-clave="${clave}" data-v="${i}" style="background:${c}" aria-label="Color ${i + 1}" aria-pressed="${aspecto[clave] === i}"></button>`).join('')}</div></div>`;
    }
    /** quieto: conserva el desplazamiento y no vuelve a pedir lo que no cambió. */
    function opciones(quieto = false) {
      const o = $('zOpciones'), y = o.scrollTop, tiras = [...o.querySelectorAll('.z-tira > div')].map((t) => t.scrollLeft);
      dibujo.olvidar();
      $('zPartes').querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', !!parte && b.dataset.parte === parte.id));
      zona = parte ? zonaDe(parte) : 'cuerpo'; encuadrar();
      const minis = [], mini = (a, z) => { minis.push([a, z]); return '<canvas></canvas>'; };
      if (!parte) {
        o.innerHTML = `<h3>Mis personajes</h3><div class="z-formas z-pandilla">${armario.map((a, i) => `<div class="z-propio"><button type="button" data-propio="${i}" aria-label="Personaje guardado ${i + 1}" aria-pressed="${iguales(aspecto, a)}">${mini(a, 'cuerpo')}</button><button type="button" class="z-quitar" data-quitar="${i}" aria-label="Borrar personaje guardado ${i + 1}">✕</button></div>`).join('')}
          ${armario.length < MAX_ARMARIO ? '<button type="button" class="z-mas" id="zGuardar"><b>+</b><span>Guardar este</span></button>' : ''}</div>
          <h3>Listos para usar</h3><div class="z-formas z-pandilla">${PANDILLA.map((q, i) => `<button type="button" data-conjunto="${i}" aria-pressed="${iguales(aspecto, q.aspecto)}">${mini(q.aspecto, 'cuerpo')}<span>${q.nombre}</span></button>`).join('')}</div>`;
      } else if (parte.id === 'piel') o.innerHTML = `<div class="z-colores">${PIEL.map((c, i) => `<button type="button" data-clave="piel" data-v="${i}" style="background:${c}" aria-label="Piel ${i + 1}" aria-pressed="${aspecto.piel === i}"></button>`).join('')}</div>`;
      else {
        const p = parte, vacia = (f) => /^ningun[oa]$/.test(f);
        o.innerHTML = `${p.color && !vacia(aspecto[p.id]) ? colores(COLORES, p.color, p.nota || 'Color') : ''}${p.color2 && !vacia(aspecto[p.id]) ? colores(COLORES, p.color2, p.nota2, true) : ''}
          <div class="z-formas">${p.formas.map((f) => `<button type="button" data-forma="${f}" aria-pressed="${aspecto[p.id] === f}">${vacia(f) ? '<b class="z-nada">✕</b>' : p.id === 'efecto' ? `<b class="z-nada">${EMOJI[f]}</b>` : mini({ ...aspecto, [p.id]: f }, zonaDe(p))}<span>${ROTULOS[f] || f}</span></button>`).join('')}</div>`;
      }
      const ls = o.querySelectorAll('canvas'); minis.forEach(([a, z], i) => dibujo.miniatura(ls[i], a, z));
      o.querySelectorAll('.z-tira > div').forEach((t, i) => { if (quieto && tiras[i] !== undefined) t.scrollLeft = tiras[i]; else t.querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); });
      o.scrollTop = quieto ? y : 0;
      const al = (sel, f) => o.querySelectorAll(sel).forEach((b) => { b.onclick = () => { f(b.dataset); opciones(true); }; });
      al('[data-clave]', (d) => poner({ [d.clave]: Number(d.v) }));
      al('[data-forma]', (d) => poner({ [parte.id]: d.forma }));
      al('[data-conjunto]', (d) => poner(PANDILLA[d.conjunto].aspecto));
      al('[data-propio]', (d) => poner(armario[d.propio]));
      al('#zGuardar', () => { armario.push({ ...aspecto }); guardado.escribir('armario', armario); acorde([523, 784]); });
      o.querySelectorAll('[data-quitar]').forEach((b) => {
        b.onclick = () => { // el segundo toque confirma
          if (!b.classList.contains('seguro')) { b.classList.add('seguro'); b.textContent = '¿Borrar?'; return; }
          armario.splice(Number(b.dataset.quitar), 1); guardado.escribir('armario', armario); opciones(true);
        };
      });
    }
    panel.querySelectorAll('[data-grupo]').forEach((b) => { b.onclick = () => abrir(b.dataset.grupo); });
    abrir(grupo);
  }

  return {
    iniciar: inicio, pausar, reanudar,
    /** true si hay una partida corriendo (para que «atrás» pause en vez de salir). */
    get jugando() { return !!s && !s.fin && !pausado; },
    /** Solo para las pruebas. */
    get simulacion() { return s; },
    get dibujo() { return dibujo; },
    destruir() { asentar(); musica.parar(); s = null; bucle.detener(); clearTimeout(relojAviso); clearTimeout(avisando); pantalla.destruir(); dibujo.soltar(); capa.innerHTML = ''; }
  };
}
