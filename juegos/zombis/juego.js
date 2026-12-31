// Juego «Zombis»: une simulación, dibujo, sonido y pantallas. Contrato: iniciar, pausar, reanudar, destruir.
import { crearBucle } from '../../js/nucleo/bucle.js';
import { crearPantalla } from '../../js/nucleo/pantalla.js';
import { crearAzar } from '../../js/nucleo/azar.js';
import { crearSimulacion } from './simulacion.js';
import { crearDibujo } from './dibujo.js';
import { ARMAS, STATS, TALLER, NIVEL_ARMA, NIVEL_STAT, precioTaller } from './balance.js';
import { PARTES, PANDILLA, PIEL, COLORES, revisar, alAzar, dibujarPersonaje } from './personaje.js';
import { acabado } from './papel.js';
import { icono } from './iconos.js';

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

// Título con letras recortadas de distintos papeles.
const titulo = (t) => `<h1 class="z-titulo" aria-label="${t}">${t.split(' ').map((p) => `<span aria-hidden="true">${[...p].map((l) => `<i>${l}</i>`).join('')}</span>`).join(' ')}</h1>`;

export function crear({ lienzo, capa, entrada, audio, guardado, vibrar, salir }) {
  capa.innerHTML = `
    <div id="zJuego" hidden>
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
    <div class="panel" id="zPanel" hidden></div>`;
  const $ = (id) => capa.querySelector('#' + id);
  const panel = $('zPanel');
  let aspecto = revisar(guardado.leer('aspecto')), apodo = String(guardado.leer('apodo', '') || '').slice(0, 12);
  const progreso = { v: 1, monedas: 0, taller: {}, armas: [], arma: 'nieve', ...guardado.leer('progreso') };
  const tiene = (id) => !ARMAS[id].precio || progreso.armas.includes(id);
  if (!ARMAS[progreso.arma] || !tiene(progreso.arma)) progreso.arma = 'nieve';
  const guardar = () => guardado.escribir('progreso', progreso);

  let dibujo, s = null, pausado = false, finPendiente = 0, victoriaPendiente = 0, relojAviso = 0, cobradas = 0, recordAntes = null, guardadoHasta = 0;
  const visto = {};
  const pantalla = crearPantalla(lienzo, () => { if (dibujo) { dibujo.medir(); dibujo.dibujar(s, 0); } });
  dibujo = crearDibujo(pantalla);
  dibujo.vestir(aspecto);
  const bucle = crearBucle({ paso, dibujar });
  function dibujar(dt) {
    const quieto = congelado();
    if (!quieto) cuidarFluidez(dt);
    dibujo.dibujar(s, quieto ? 0 : dt, quieto ? null : entrada.palanca);
  }
  // Si el teléfono no llega a unos 42 cuadros por segundo, baja la nitidez; si eso no ayuda, la devuelve.
  const ritmo = { media: 1 / 60, espera: 4, antes: 0, lista: false };
  function cuidarFluidez(dt) {
    const r = ritmo;
    r.media += (dt - r.media) * 0.03;
    if (r.lista || (r.espera -= dt) > 0) return;
    if (r.antes && r.media > r.antes * 0.9) { r.lista = true; pantalla.limitar(r.previa); return; }
    if (r.media < 0.024) return;
    if (pantalla.densidad <= 1) { r.lista = true; return; }
    r.antes = r.media; r.previa = pantalla.densidad; r.espera = 4;
    pantalla.limitar(Math.max(1, pantalla.densidad - 0.5));
  }
  const congelado = () => !!s && (!!s.opciones || pausado);

  /* ---------- Partida ---------- */
  function paso(dt) {
    if (!s || pausado) return;
    if (s.fin) { finPendiente -= dt; if (finPendiente <= 0 && panel.hidden) mostrarFin(); return; }
    if (s.opciones) return;
    s.mover(...entrada.rumbo());
    s.paso(dt);
    for (const e of s.tomarEventos()) { dibujo.evento(e); suceso(e); }
    marcador();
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
    if ($('zJefe').hidden !== !s.jefe) $('zJefe').hidden = !s.jefe;
    if (s.jefe) { poner('zJefeNombre', s.jefe.d.jefe); barra('zJefeVida', s.jefe.vida / s.jefe.total); }
  }
  function equipo() {
    $('zEquipo').innerHTML = s.armas.map((a) => `<span class="${a.nivel > NIVEL_ARMA ? 'evo' : ''}">${icono(a.id)}<small>${a.nivel > NIVEL_ARMA ? '★' : a.nivel}</small></span>`).join('')
      + Object.entries(s.stats).map(([id, n]) => `<span class="stat">${icono(id)}<small>${n}</small></span>`).join('');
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
    if (e.t === 'disparo') { if (DISPAROS[e.id]) t({ clave: e.id, pausa: 0.1, ...DISPAROS[e.id] }); }
    else if (e.t === 'muere') t({ clave: 'm', f1: 240, f2: 80, dura: 0.09, volumen: 0.04, pausa: 0.07 });
    else if (e.t === 'sarten') t({ clave: 's', f1: 950, f2: 700, dura: 0.07, volumen: 0.02, tipo: 'triangle', pausa: 0.12 });
    else if (e.t === 'explosion') t({ clave: 'x', f1: 130, f2: 30, dura: 0.3, volumen: 0.1, tipo: 'sawtooth', pausa: 0.1 });
    else if (e.t === 'xp') t({ clave: 'xp', f1: 880, f2: 1180, dura: 0.05, volumen: 0.018, tipo: 'sine', pausa: 0.06 });
    else if (e.t === 'moneda') t({ clave: 'c', f1: 1250, f2: 1700, dura: 0.09, volumen: 0.035, tipo: 'triangle' });
    else if (e.t === 'cura') acorde([520, 660]);
    else if (e.t === 'golpe') { t({ f1: 170, f2: 60, dura: 0.18, volumen: 0.12, tipo: 'sawtooth' }); vibrar(45); }
    else if (e.t === 'nivel') { acorde([523, 659, 784]); vibrar(20); }
    else if (e.t === 'cofre') { acorde([392, 523, 659, 784, 1046]); avisar('¡Botín de jefe!'); vibrar(60); }
    else if (e.t === 'aviso') { avisar(e.texto); t({ f1: 330, f2: 250, dura: 0.35, volumen: 0.07 }); }
    else if (e.t === 'jefe') { avisar(`¡Viene ${e.nombre.replace(/^El/, 'el')}!`); [0, 0.3].forEach((w) => t({ f1: 110, f2: 70, dura: 0.28, volumen: 0.14, tipo: 'sawtooth', espera: w })); vibrar([80, 60, 80]); }
    else if (e.t === 'revive') { avisar('¡Segunda oportunidad!'); acorde([330, 440, 554, 659]); vibrar(150); }
    else if (e.t === 'victoria') { acorde([523, 659, 784, 1046, 1318]); vibrar([60, 40, 60, 40, 200]); victoriaPendiente = 1.6; }
    else if (e.t === 'fin') { finPendiente = 1.1; acorde([400, 300, 200], { dura: 0.28, volumen: 0.1, tipo: 'square' }); vibrar([80, 60, 160]); }
  }
  /** Guarda monedas y récord de lo jugado hasta ahora; se puede llamar las veces que haga falta. */
  function asentar() {
    if (!s) return;
    guardadoHasta = s.tiempo;
    if (s.monedas > cobradas) { progreso.monedas += s.monedas - cobradas; cobradas = s.monedas; guardar(); }
    const r = recordAntes || { segundos: 0, bajas: 0, victorias: 0 };
    guardado.escribir('record', { v: 1, segundos: Math.max(r.segundos, Math.floor(s.tiempo)), bajas: Math.max(r.bajas, s.bajas), victorias: r.victorias + (s.victoria ? 1 : 0) });
  }

  /* ---------- Paneles de la partida ---------- */
  function mostrar(html, acciones, clase = 'tarjeta') {
    panel.innerHTML = `<div class="${clase}">${html}</div>`;
    panel.hidden = false; panel.scrollTop = 0;
    for (const [id, f] of Object.entries(acciones)) $(id).onclick = f;
  }
  function mostrarNivel() {
    equipo();
    const desde = performance.now(), nuevo = '<em>¡Nuevo!</em>';
    const carta = (o, i) => {
      const d = o.tipo === 'stat' ? STATS[o.id] : ARMAS[o.id] || { nombre: o.tipo === 'sopa' ? 'Sopa de lata' : 'Monedas' };
      const evo = o.tipo === 'evo', marca = evo ? '<em class="oro">¡Evolución!</em>' : !o.nivel ? '' : o.nivel === 1 ? nuevo : puntos(o.nivel, o.tipo === 'stat' ? NIVEL_STAT : NIVEL_ARMA);
      // pista: qué estadística evoluciona el arma, y al revés
      const par = o.tipo === 'arma' ? `Evoluciona con ${icono(ARMAS[o.id].evo.con)}` : o.tipo === 'stat' ? s.armas.filter((a) => ARMAS[a.id].evo.con === o.id && a.nivel <= NIVEL_ARMA).map((a) => `Evoluciona ${icono(a.id)}`).join('') : '';
      return `<button type="button" class="z-carta ${o.tipo}" data-i="${i}"><span class="z-icono">${icono(o.id || o.tipo)}</span><span><b>${evo ? d.evo.nombre : d.nombre}</b>${marca}<span>${o.texto}</span>${par ? `<small>${par}</small>` : ''}</span></button>`;
    };
    mostrar(`<h2>¡Nivel ${s.nivel}!</h2><p>${s.pendientes > 1 ? `Te quedan ${s.pendientes} mejoras. ` : ''}Elige una</p>${s.opciones.map(carta).join('')}
      <button type="button" class="boton suave z-chico" id="zCambiar" ${s.cambios ? '' : 'disabled'}>🎲 Cambiar opciones (${s.cambios})</button>`, {
      zCambiar: () => { s.cambiar(); mostrarNivel(); }
    }, 'tarjeta z-nivel');
    panel.querySelectorAll('.z-carta').forEach((b) => {
      b.onclick = () => {
        if (performance.now() - desde < 280) return; // evita elegir sin querer al tocar para moverse
        s.elegir(Number(b.dataset.i));
        for (const e of s.tomarEventos()) { dibujo.evento(e); if (e.t === 'evo') { avisar(`¡${ARMAS[e.id].evo.nombre}!`); acorde([440, 554, 659, 880]); vibrar(80); } }
        equipo(); marcador();
        if (s.opciones) mostrarNivel(); else panel.hidden = true;
      };
    });
  }
  function resumen() {
    return `<div class="z-resumen"><span>${icono('t_velocidad')}<b>${reloj(s.tiempo)}</b></span><span>${icono('zombi')}<b>${s.bajas}</b></span><span>${icono('suerte')}<b>${s.nivel}</b></span><span>${icono('monedas')}<b>+${s.monedas}</b></span></div>`;
  }
  function mostrarFin() {
    asentar();
    const antes = recordAntes ? recordAntes.segundos : 0, nuevo = Math.floor(s.tiempo) > antes;
    mostrar(`<h2>${s.victoria ? '¡Salvaste lo que quedaba!' : nuevo && antes ? '¡Nuevo récord!' : 'Te comieron el cerebro'}</h2>
      <p>${apodo ? limpio(apodo) + ' aguantó' : 'Aguantaste'} ${reloj(s.tiempo)}${nuevo ? '' : ` · Récord: ${reloj(antes)}`}</p>${resumen()}
      <button type="button" class="boton" id="zOtra">Otra vez</button>
      <button type="button" class="boton suave" id="zInicio">Personaje y taller</button>`, { zOtra: nueva, zInicio: inicio });
  }
  function mostrarVictoria() {
    pausado = true; bucle.detener(); asentar();
    mostrar(`<h2>¡Salvaste lo que quedaba!</h2><p>Venciste al Basurón Supremo.</p>${resumen()}
      <button type="button" class="boton" id="zSeguir">Seguir sin fin</button>
      <button type="button" class="boton suave" id="zInicio">Terminar</button>`, { zSeguir: reanudar, zInicio: inicio });
  }
  function nueva() {
    asentar();
    recordAntes = guardado.leer('record'); cobradas = 0; guardadoHasta = 0; victoriaPendiente = 0;
    s = crearSimulacion(crearAzar(), { arma: progreso.arma, taller: progreso.taller, vista: dibujo.vista });
    dibujo.limpiar(); pausado = false;
    panel.hidden = true; panel.classList.remove('z-lleno', 'z-portada'); $('zJuego').hidden = false;
    equipo(); marcador(); bucle.iniciar();
    avisar('¡Arrastra el dedo para moverte!');
  }
  function pausar() {
    if (!s || pausado || s.fin) return;
    asentar();
    if (s.opciones) return; // elegir mejora ya detiene la partida
    pausado = true; bucle.detener();
    mostrar(`<h2>Pausa</h2>${resumen()}
      <button type="button" class="boton" id="zSeguir">Seguir</button>
      <button type="button" class="boton suave" id="zOtra">Empezar de nuevo</button>
      <button type="button" class="boton suave" id="zInicio">Terminar partida</button>`, { zSeguir: reanudar, zOtra: nueva, zInicio: inicio });
  }
  function reanudar() {
    if (!s || !pausado) return;
    pausado = false; panel.hidden = true; bucle.iniciar();
  }
  $('zPausa').onclick = pausar;

  /* ---------- Fuera de la partida ---------- */
  function retrato(l, a, { cabeza = false } = {}) {
    const d = Math.min(2, window.devicePixelRatio || 1), w = l.clientWidth || 60, h = l.clientHeight || 60;
    l.width = w * d; l.height = h * d;
    const c = l.getContext('2d'), k = cabeza ? Math.min(w / 100, h / 100) : Math.min(w / 110, h / 152);
    c.scale(d * k, d * k); c.translate(w / k / 2, cabeza ? h / k / 2 + 78 : h / k - 9);
    if (!cabeza) { c.fillStyle = 'rgba(28,14,12,.35)'; c.beginPath(); c.ellipse(0, 0, 30, 7, 0, 0, 7); c.fill(); }
    dibujarPersonaje(c, a); acabado(c);
  }
  function lleno(html, acciones, portada = false) { mostrar(html, acciones, 'z-hoja'); panel.classList.add('z-lleno'); panel.classList.toggle('z-portada', portada); }
  function inicio() {
    asentar(); s = null; pausado = false; bucle.detener();
    $('zJuego').hidden = true; dibujo.dibujar(null, 0);
    const r = guardado.leer('record'), d = ARMAS[progreso.arma];
    lleno(`<div class="z-arriba"><button type="button" class="redondo" id="zSalir" aria-label="Volver al menú">✕</button><b class="z-bolsa">${icono('monedas')} ${progreso.monedas}</b></div>
      ${titulo('Zombis: último recreo')}
      <button type="button" class="z-heroe" id="zEditar" aria-label="Editar personaje"><canvas id="zRetrato"></canvas><span>${apodo ? limpio(apodo) : 'Tu personaje'} ✏️</span></button>
      ${r ? `<p class="z-record">Récord: ${reloj(Number(r.segundos))} · ${Number(r.bajas)} zombis${r.victorias ? ` · 🏆 ${Number(r.victorias)}` : ''}</p>` : '<p class="z-record">Aguanta hasta vencer al jefe final</p>'}
      <h3>Arma inicial</h3>
      <div class="z-armas">${Object.entries(ARMAS).map(([id, a]) => `<button type="button" data-arma="${id}" aria-label="${a.nombre}" aria-pressed="${id === progreso.arma}" class="${tiene(id) ? '' : 'cerrada'}"><span>${icono(id)}</span><small>${tiene(id) ? '' : a.precio}</small></button>`).join('')}</div>
      <p class="z-detalle" id="zDetalle"><b>${d.nombre}.</b> ${d.texto}</p>
      <button type="button" class="boton z-jugar" id="zJugar">¡A jugar!</button>
      <button type="button" class="boton suave" id="zTaller">Taller de mejoras</button>`,
    { zSalir: salir, zEditar: () => editor(), zJugar: nueva, zTaller: taller }, true);
    retrato($('zRetrato'), aspecto);
    panel.querySelectorAll('[data-arma]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.arma, a = ARMAS[id];
        if (tiene(id)) { progreso.arma = id; guardar(); return inicio(); }
        const falta = a.precio - progreso.monedas;
        $('zDetalle').innerHTML = `<b>${a.nombre}.</b> ${a.texto} ${falta > 0 ? `Te faltan ${falta} monedas para empezar con ella; también puede salirte al subir de nivel.` : ''}`;
        if (falta > 0) return;
        const c = document.createElement('button');
        c.type = 'button'; c.className = 'boton z-chico'; c.id = 'zComprar'; c.innerHTML = `Desbloquear por ${icono('monedas')} ${a.precio}`;
        c.onclick = () => { progreso.monedas -= a.precio; progreso.armas.push(id); progreso.arma = id; guardar(); acorde([523, 659, 784]); inicio(); };
        $('zDetalle').append(c);
      };
    });
  }
  function taller() {
    const fila = ([id, t]) => {
      const n = progreso.taller[id] || 0, p = precioTaller(id, n), todo = n >= t.max;
      return `<div class="z-fila"><span class="z-icono">${icono('t_' + id)}</span><span><b>${t.nombre}</b>${puntos(n, t.max)}<span>${t.texto}</span></span>
        <button type="button" class="boton z-chico" data-id="${id}" ${todo || p > progreso.monedas ? 'disabled' : ''}>${todo ? 'Listo' : `${icono('monedas')} ${p}`}</button></div>`;
    };
    lleno(`<div class="z-arriba"><button type="button" class="redondo" id="zVolver" aria-label="Volver">←</button><b class="z-bolsa">${icono('monedas')} ${progreso.monedas}</b></div>
      <h1>Taller</h1><p class="z-record">Mejoras para siempre. Las monedas salen de los zombis y los jefes.</p>${Object.entries(TALLER).map(fila).join('')}`, { zVolver: inicio });
    panel.querySelectorAll('[data-id]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.id, n = progreso.taller[id] || 0, y = panel.scrollTop;
        progreso.monedas -= precioTaller(id, n); progreso.taller[id] = n + 1; guardar(); acorde([523, 784]); taller(); panel.scrollTop = y;
      };
    });
  }
  function editor(parte = 'pandilla') {
    const cambiar = (c) => { aspecto = { ...aspecto, ...c }; guardado.escribir('aspecto', aspecto); dibujo.vestir(aspecto); editor(parte); };
    const colores = (lista, clave) => `<div class="z-colores">${lista.map((c, i) => `<button type="button" data-clave="${clave}" data-v="${i}" style="background:${c}" aria-label="Color ${i + 1}" aria-pressed="${aspecto[clave] === i}"></button>`).join('')}</div>`;
    const p = PARTES.find((o) => o.id === parte);
    const cuerpo = parte === 'pandilla' ? `<div class="z-formas z-pandilla">${PANDILLA.map((o, i) => `<button type="button" data-conjunto="${i}" aria-pressed="${PARTES.every((q) => aspecto[q.id] === o.aspecto[q.id])}"><canvas></canvas><span>${o.nombre}</span></button>`).join('')}</div>`
      : p ? `${p.color ? colores(COLORES, p.color) : ''}<div class="z-formas">${p.formas.map((f) => `<button type="button" data-forma="${f}" aria-label="${f}" aria-pressed="${aspecto[p.id] === f}"><canvas></canvas></button>`).join('')}</div>`
      : `<h3>Piel</h3>${colores(PIEL, 'piel')}<h3>Pantalón</h3>${colores(COLORES, 'pantalon')}`;
    const lado = panel.querySelector('.z-pestanas')?.scrollLeft || 0;
    lleno(`<div class="z-arriba"><button type="button" class="redondo" id="zVolver" aria-label="Volver">←</button><input id="zApodo" maxlength="12" placeholder="Apodo" aria-label="Apodo" autocomplete="off" value="${limpio(apodo)}"><button type="button" class="redondo" id="zDado" aria-label="Al azar">🎲</button></div>
      <canvas id="zRetrato" class="z-grande"></canvas>
      <div class="z-pestanas" role="tablist">${[{ id: 'pandilla', nombre: 'Pandilla' }, ...PARTES, { id: 'piel', nombre: 'Piel' }].map((o) => `<button type="button" role="tab" data-parte="${o.id}" aria-selected="${o.id === parte}">${o.nombre}</button>`).join('')}</div>
      <div class="z-opciones">${cuerpo}</div><button type="button" class="boton" id="zListo">Listo</button>`, { zVolver: inicio, zListo: inicio, zDado: () => cambiar(alAzar()) });
    panel.querySelector('.z-pestanas').scrollLeft = lado;
    $('zApodo').oninput = (e) => { apodo = e.target.value.trim(); guardado.escribir('apodo', apodo); };
    retrato($('zRetrato'), aspecto);
    panel.querySelectorAll('[data-parte]').forEach((b) => { b.onclick = () => editor(b.dataset.parte); });
    panel.querySelectorAll('[data-clave]').forEach((b) => { b.onclick = () => cambiar({ [b.dataset.clave]: Number(b.dataset.v) }); });
    panel.querySelectorAll('[data-conjunto]').forEach((b) => {
      const o = PANDILLA[b.dataset.conjunto].aspecto;
      retrato(b.firstChild, o); b.onclick = () => cambiar(o);
    });
    panel.querySelectorAll('[data-forma]').forEach((b) => {
      retrato(b.firstChild, { ...aspecto, [p.id]: b.dataset.forma }, { cabeza: !['ropa', 'extra'].includes(p.id) });
      b.onclick = () => cambiar({ [p.id]: b.dataset.forma });
    });
  }

  return {
    iniciar: inicio, pausar, reanudar,
    /** true si hay una partida corriendo (para que «atrás» pause en vez de salir). */
    get jugando() { return !!s && !s.fin && !pausado; },
    /** Solo para las pruebas. */
    get simulacion() { return s; },
    destruir() { asentar(); s = null; bucle.detener(); clearTimeout(relojAviso); pantalla.destruir(); capa.innerHTML = ''; }
  };
}
