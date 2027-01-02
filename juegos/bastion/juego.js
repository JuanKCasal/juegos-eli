// «Bastión»: pantallas, toques y marcador. Las reglas están en simulacion.js y el dibujo en dibujo.js.
import { crearBucle } from '../../js/nucleo/bucle.js';
import { crearPantalla } from '../../js/nucleo/pantalla.js';
import { crearFluidez, CALIDADES } from '../../js/nucleo/fluidez.js';
import { crearBatalla, oleadasDe } from './simulacion.js';
import { crearDibujo, TEMAS } from './dibujo.js';
import { MUNDOS, NIVELES, crearTablero } from './mapas.js';
import { TORRES, ENEMIGOS, HEROES, TALENTOS, TALENTO, PRIORIDADES, NIVEL_RAMA, NIVEL_MAX, HEROICO, puntosHeroico, datosTorre } from './balance.js';
import { ANCHO, FILA, LADO, COLS, FILAS, centro } from './hex.js';
import { icono } from './iconos.js';

const VELOCIDADES = [1, 2, 3], PUNTOS_PRUEBA = 45, TEMA_DE = ['valle', 'cienaga', 'cumbres'];
const mil = (v) => Math.round(v).toLocaleString('es-CL');
const n1 = (v) => (Math.round(v * 10) / 10).toString().replace('.', ','), pct = (v) => Math.round(v * 100) + ' %';
const estrellas = (n, t = 3) => `<span class="estrellas" aria-label="${n} de ${t} estrellas">${Array.from({ length: t }, (_, i) => icono('round-star', i < n ? 'si' : '')).join('')}</span>`;
const hexa = (x, y, r) => Array.from({ length: 6 }, (_, i) => `${(x + Math.sin(i / 6 * 2 * Math.PI) * r).toFixed(1)},${(y + Math.cos(i / 6 * 2 * Math.PI) * r).toFixed(1)}`).join(' ');

/** Pone la hoja de estilo del juego y apaga las demás mientras está abierto: usan los mismos nombres y se pisarían. */
function vestir() {
  const l = document.createElement('link'), otras = [...document.styleSheets]; l.rel = 'stylesheet'; l.href = new URL('./estilo.css', import.meta.url).href;
  let puesta = true; const lista = new Promise((ya) => { l.onload = l.onerror = () => { if (puesta) for (const h of otras) h.disabled = true; ya(); }; });
  document.head.append(l);
  return { lista, quitar() { puesta = false; l.remove(); for (const h of otras) h.disabled = false; } };
}

export function crear({ lienzo, capa, audio, musica, vibrar, guardado, ajustes, opciones, cambiar, salir }) {
  const ropa = vestir(); let cerrado = false;
  let dibujo = null; const pantalla = crearPantalla(lienzo, () => dibujo?.medir(), { plano: false }); dibujo = crearDibujo(lienzo, pantalla);
  let fluidez = null; const medirFluidez = () => { document.getElementById('cuadros')?.remove(); fluidez = crearFluidez(guardado, dibujo, pantalla, 0, ajustes); }; medirFluidez();
  const p = { v: 1, estrellas: {}, heroico: {}, vistos: {}, talentos: {}, talentosPrueba: {}, heroe: 'leonor', prueba: false, velocidad: 1, ...guardado.leer('progreso', {}) };
  const guardar = () => guardado.escribir('progreso', p);
  let s = null, modo = 'mapa', pausa = false, menu = false, panel = null, apunta = -1, mover = false, elegido = null, guia = null, heroico = false;

  /* ---------- Cuenta ---------- */
  const tal = () => (p.prueba ? p.talentosPrueba : p.talentos), ganadas = () => Object.values(p.estrellas).reduce((a, b) => a + b, 0), coronas = () => NIVELES.reduce((a, n) => a + (p.heroico[n.id] ? puntosHeroico(n.orden) : 0), 0);
  const gastados = (rama) => Object.entries(tal()).reduce((a, [k, n]) => a + (TALENTO[k] && (!rama || TALENTO[k].rama === rama) ? n : 0), 0);
  const libres = () => (p.prueba ? PUNTOS_PRUEBA : ganadas() + coronas()) - gastados();
  const abierto = (i) => p.prueba || i === 0 || p.estrellas[NIVELES[i - 1].id] > 0;
  const heroicoListo = (i) => p.prueba || p.estrellas[NIVELES[i].id] > 0;
  const heroeListo = (h) => p.prueba || !HEROES[h].pide || p.estrellas[NIVELES[HEROES[h].pide - 1].id] > 0;
  if (!HEROES[p.heroe] || !heroeListo(p.heroe)) p.heroe = 'leonor';

  const suena = (f1, f2, dura, volumen = 0.06, tipo = 'triangle', clave, pausa = 0.06, espera = 0) => audio.tono({ f1, f2, dura, volumen, tipo, clave, pausa, espera });
  const SON = {
    toque: () => suena(520, 620, 0.05, 0.04), construye: () => { suena(190, 90, 0.14, 0.12, 'square'); suena(420, 640, 0.12, 0.05, 'triangle', null, 0, 0.08); }, mejora: () => [392, 523, 659].forEach((f, i) => suena(f, f, 0.12, 0.06, 'triangle', null, 0, i * 0.07)),
    flecha: () => suena(900, 380, 0.06, 0.018, 'triangle', 'fl', 0.09), roca: () => suena(150, 70, 0.16, 0.05, 'square', 'ro', 0.15), virote: () => suena(300, 110, 0.1, 0.04, 'sawtooth', 'vi', 0.12), magia: () => suena(620, 980, 0.1, 0.022, 'sine', 'ma', 0.1), rayo: () => suena(1400, 200, 0.12, 0.025, 'sawtooth', 'ra', 0.12),
    estalla: () => suena(120, 42, 0.26, 0.09, 'square', 'es', 0.12), muere: () => suena(340, 120, 0.09, 0.03, 'square', 'mu', 0.07), moneda: () => suena(980, 1310, 0.07, 0.022, 'sine', 'mo', 0.09), cuerno: () => { suena(196, 196, 0.4, 0.09, 'sawtooth'); suena(294, 294, 0.6, 0.08, 'sawtooth', null, 0, 0.32); }, jefe: () => { suena(98, 92, 0.7, 0.13, 'sawtooth'); suena(104, 73, 1, 0.12, 'sawtooth', null, 0, 0.5); },
    castillo: () => suena(110, 50, 0.35, 0.16, 'square', 'ca', 0.15), habilidad: () => { suena(330, 880, 0.16, 0.08, 'sawtooth'); suena(660, 990, 0.2, 0.05, 'sine', null, 0, 0.08); }, lista: () => suena(780, 1170, 0.09, 0.035, 'sine'), cae: () => suena(300, 60, 0.6, 0.1, 'sawtooth'), no: () => suena(170, 140, 0.1, 0.06, 'square'),
    gana: () => [392, 523, 659, 784, 1046].forEach((f, i) => suena(f, f, 0.3, 0.09, 'triangle', null, 0, i * 0.13)), pierde: () => [330, 277, 220, 165].forEach((f, i) => suena(f, f, 0.35, 0.09, 'triangle', null, 0, i * 0.2))
  };

  capa.innerHTML = '<div id="mapa"></div><div id="hud" hidden></div><div id="hoja" hidden></div>';
  const $ = (q) => capa.querySelector(q), elMapa = $('#mapa'), elHud = $('#hud'), elHoja = $('#hoja');

  /* ---------- Mapa de mundos ---------- */
  const NODOS = [[62, 152], [134, 74], [206, 148], [278, 70], [342, 146]];
  function mundoSvg(m, i) {
    const t = TEMAS[TEMA_DE[i]], R = 21, w = Math.sqrt(3) * R, puntos = NODOS, hx = []; let k = i * 31 + 7; const az = () => (k = (k * 1103515245 + 12345) % 2147483648) / 2147483648;
    const cerca = (x, y) => { let d = 999; for (let a = 0; a < 4; a++) for (let j = 0; j <= 8; j++) { const q = j / 8; d = Math.min(d, Math.hypot(puntos[a][0] + (puntos[a + 1][0] - puntos[a][0]) * q - x, puntos[a][1] + (puntos[a + 1][1] - puntos[a][1]) * q - y)); } return d; };
    for (let f = -1; f < 8; f++) for (let c = -1; c < 13; c++) { const x = w * (c + (f & 1) * 0.5), y = f * R * 1.5, d = cerca(x, y), cam = d < 15, col = cam ? t.camino[Math.floor(az() * 3)] : d > 46 && az() < 0.4 ? t.fuera : t.suelo[Math.floor(az() * 3)]; hx.push(`<polygon points="${hexa(x, y, R - 0.8)}" fill="${az() < 0.05 && d > 40 ? t.agua : col}"/>`); }
    const nodos = m.niveles.map((n, j) => { const g = NIVELES.findIndex((q) => q.mundo === i && q.orden === j), [x, y] = puntos[j], si = abierto(g), e = p.estrellas[NIVELES[g].id] || 0, jefe = Object.values(n.jefes).some((q) => ENEMIGOS[q].jefe), r = jefe ? 31 : 26, sig = si && !e && (g === 0 || p.estrellas[NIVELES[g - 1].id] > 0);
      return `<g class="nodo ${si ? 'si' : 'no'} ${e ? 'hecho' : ''} ${sig ? 'sigue' : ''} ${jefe ? 'jefe' : ''}" ${si ? `data-a="nivel" data-i="${g}" role="button" tabindex="0"` : ''} aria-label="Nivel ${NIVELES[g].id}, ${n.nombre}${si ? '' : ', cerrado'}"><polygon class="sombra" points="${hexa(x, y + 5, r)}"/><polygon class="cara" points="${hexa(x, y, r)}"/>${si ? (jefe ? `<g transform="translate(${x - 12} ${y - 21}) scale(.047)">${icono('crown').replace(/<\/?svg[^>]*>/g, '')}</g><text x="${x}" y="${y + 17}">${NIVELES[g].id}</text>` : `<text x="${x}" y="${y + 7}">${NIVELES[g].id}</text>`) : `<g transform="translate(${x - 11} ${y - 11}) scale(.043)">${icono('padlock').replace(/<\/?svg[^>]*>/g, '')}</g>`}${e ? [0, 1, 2].map((q) => `<g class="est ${q < e ? 'si' : ''}" transform="translate(${x - 23 + q * 16} ${y + r - 3}) scale(.029)">${icono('round-star').replace(/<\/?svg[^>]*>/g, '')}</g>`).join('') : ''}${p.heroico[NIVELES[g].id] ? `<g class="corona" transform="translate(${x + r - 15} ${y - r - 4}) scale(.042)">${icono('crown').replace(/<\/?svg[^>]*>/g, '')}</g>` : ''}</g>`; }).join('');
    return `<svg viewBox="8 6 388 206" preserveAspectRatio="xMidYMid slice">${hx.join('')}${nodos}</svg>`;
  }
  function verMapa() {
    modo = 'mapa'; s = null; cerrarPanel(); elHud.hidden = true; elHoja.hidden = true; elMapa.hidden = false; menu = pausa = false; musica.parar(); bucle.detener();
    const q = libres();
    elMapa.innerHTML = `<header><button class="volver" data-a="salir" aria-label="Volver al menú de juegos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h1>Bastión</h1><div class="cuenta">${icono('round-star', 'si')}<b>${ganadas()}</b><small>/ ${NIVELES.length * 3}</small>${p.estrellas['1-1'] ? `${icono('crown', 'si')}<b>${Object.keys(p.heroico).length}</b><small>/ ${NIVELES.length}</small>` : ''}</div></header>
      <main>${aMedias()}${MUNDOS.map((m, i) => { const g = NIVELES.findIndex((n) => n.mundo === i), si = abierto(g), e = NIVELES.filter((n) => n.mundo === i).reduce((a, n) => a + (p.estrellas[n.id] || 0), 0); return `<section class="mundo ${si ? '' : 'cerrado'}"><h2><small>Mundo ${i + 1}</small>${m.nombre}<span>${si ? `${e}/15` : 'Vence al jefe anterior'}</span></h2>${mundoSvg(m, i)}</section>`; }).join('')}
      <label class="prueba"><input type="checkbox" data-a="prueba" ${p.prueba ? 'checked' : ''}><span><b>Modo de prueba</b> Abre todos los niveles y héroes y da ${PUNTOS_PRUEBA} puntos de talento. Tu avance real no cambia.</span></label></main>
      <nav><button data-a="talentos">${icono('family-tree')}<span>Talentos</span>${q > 0 ? `<em>${q}</em>` : ''}</button><button data-a="heroes">${icono('helmet')}<span>Héroes</span></button><button data-a="opciones">${icono('gears')}<span>Ajustes</span></button></nav>`;
    elMapa.querySelector('.sigue')?.closest('section').scrollIntoView({ block: 'center' });
  }
  /* Batalla guardada: se anota sola entre oleadas y se puede seguir otro día. */
  const guardada = () => { const b = guardado.leer('batalla'); return b?.v === 1 && NIVELES[b.nivel] && HEROES[b.heroe] ? b : null; };
  const anotar = () => { const f = s?.foto(); if (f && (f.oleada || f.torres.length)) guardado.escribir('batalla', { ...f, prueba: s.prueba }); };
  const olvidar = () => guardado.escribir('batalla', null);
  const nombreDe = (b) => `${NIVELES[b.nivel].id} ${NIVELES[b.nivel].nombre}${b.heroico ? ', heroico' : ''}`;
  function aMedias() { const b = guardada(); return b ? `<div class="medias"><p><small>Batalla a medias</small><b>${nombreDe(b)}</b><small>${b.oleada} de ${oleadasDe(b.nivel, b.heroico).length} oleadas vencidas · ${b.vidas} vidas</small></p><button class="principal" data-a="continuar">Continuar</button></div>` : ''; }
  const hoja = (html, clase = '') => { elHoja.className = clase; elHoja.innerHTML = `<div class="tarjeta">${html}</div>`; elHoja.hidden = false; };
  const cerrarHoja = () => { elHoja.hidden = true; elHoja.innerHTML = ''; };
  const X = `<button class="x" data-a="cerrar" aria-label="Cerrar">${icono('cancel')}</button>`;

  function plano(i) {
    const t = crearTablero(i), c = TEMAS[TEMA_DE[t.nivel.mundo]], col = { libre: c.suelo[0], camino: c.camino[0], castillo: '#2f5fb3', colina: c.colina, agua: c.agua, bosque: c.fuera };
    return `<svg class="plano" viewBox="-40 -46 ${ANCHO * (COLS + 0.5) + 10} ${FILA * FILAS + 36}">${[...t.casillas.values()].map((q) => `<polygon points="${hexa(q.x, q.z, LADO - 2)}" fill="${col[q.tipo]}" ${q.tipo === 'colina' ? 'stroke="#fff8" stroke-width="5"' : ''}/>`).join('')}${t.caminos.map((r) => { const q = centro(...r[0]); return `<circle cx="${q.x}" cy="${q.z}" r="20" fill="#b3283c"/>`; }).join('')}</svg>`;
  }
  function verNivel(i, her = false) {
    elegido = i; heroico = her && heroicoListo(i); const n = NIVELES[i], R = HEROICO.reglas[n.orden], listo = heroicoListo(i), pts = puntosHeroico(n.orden), b = guardada(), tipos = [...new Set(oleadasDe(i, heroico).flat().map((g) => g.tipo))];
    hoja(`${X}<h2><small>${MUNDOS[n.mundo].nombre} · ${n.id}</small>${n.nombre}</h2><div class="ficha">${plano(i)}<div><p>${estrellas(p.estrellas[n.id] || 0)}</p><p><b>${n.oleadas}</b> oleadas</p><p><b>${['Un camino', 'Dos caminos', 'Tres caminos'][n.caminos.length - 1]}</b></p><p class="tenue">${heroico ? `Vencerlo da ${pts === 1 ? 'un punto' : `${pts} puntos`} de talento, una sola vez.` : 'Cada estrella nueva da un punto de talento. Tres estrellas: conserva 9 de cada 10 vidas.'}</p></div></div>
      <div class="modos"><button data-a="modo" data-m="" class="${heroico ? '' : 'es'}">Normal</button><button data-a="modo" data-m="1" class="${heroico ? 'es' : ''}" ${listo ? '' : 'disabled'}>${icono(listo ? 'crown' : 'padlock')}Heroico${p.heroico[n.id] ? ', vencido' : ''}</button></div>
      ${heroico ? `<div class="hab def"><i>${icono(R.icono)}</i><p><b>${R.nombre}</b><br>${R.texto} Además: más vida enemiga y solo ${HEROICO.vidas} vidas.</p></div>` : listo ? '' : '<p class="tenue">Vence el nivel para abrir su desafío heroico.</p>'}
      <h3>Enemigos</h3><div class="bichos">${tipos.map((t) => `<button data-a="bicho" data-t="${t}" class="${ENEMIGOS[t].jefe ? 'jefe' : ENEMIGOS[t].campeon ? 'campeon' : ''}"><img src="${dibujo.retratos.enemigo(t)}" alt="${ENEMIGOS[t].nombre}"></button>`).join('')}</div><p class="dato" id="bicho">Toca un enemigo para ver cómo es.</p>
      <h3>Héroe</h3><div class="elige">${Object.entries(HEROES).map(([h, d]) => botonHeroe(h, d)).join('')}</div>${b ? `<p class="tenue aparte">Al comenzar se pierde la batalla a medias de ${nombreDe(b)}.</p>` : ''}<button class="principal" data-a="jugar">Comenzar batalla</button>`);
  }
  const botonHeroe = (h, d) => `<button data-a="heroe" data-h="${h}" class="${p.heroe === h ? 'es' : ''}" ${heroeListo(h) ? '' : 'disabled'}><img src="${dibujo.retratos.heroe(h)}" alt=""><b>${d.nombre}</b><small>${heroeListo(h) ? d.titulo : `Gana ${NIVELES[d.pide - 1].id}`}</small></button>`;
  let heroeVisto = null;
  function verHeroes(h = heroeVisto || p.heroe) {
    heroeVisto = h; const d = HEROES[h];
    hoja(`${X}<h2>Héroes</h2><div class="elige">${Object.entries(HEROES).map(([k, q]) => `<button data-a="mirar" data-h="${k}" class="${k === h ? 'es' : ''} ${heroeListo(k) ? '' : 'falta'}"><img src="${dibujo.retratos.heroe(k)}" alt=""><b>${q.nombre}</b><small>${heroeListo(k) ? q.titulo : `Gana ${NIVELES[q.pide - 1].id}`}</small></button>`).join('')}</div>
      <div class="ficha alta"><img class="cuerpo" src="${dibujo.retratos.cuerpo(h)}" alt=""><div><p>${d.texto}</p><dl><dt>Vida</dt><dd>${d.vida}</dd><dt>Daño</dt><dd>${d.dano} ${d.tipo}</dd><dt>Ataques</dt><dd>${n1(d.cad)} por segundo</dd><dt>Detiene</dt><dd>${d.frena} enemigo${d.frena > 1 ? 's' : ''}</dd></dl></div></div>
      ${d.habilidades.map((q) => `<div class="hab ${q.definitiva ? 'def' : ''}"><i>${icono(q.icono)}</i><p><b>${q.nombre}</b> <small>${q.cd} s</small><br>${q.texto}</p></div>`).join('')}
      <button class="principal" data-a="elegirHeroe" data-h="${h}" ${heroeListo(h) && p.heroe !== h ? '' : 'disabled'}>${!heroeListo(h) ? `Se une al ganar ${NIVELES[d.pide - 1].id}` : p.heroe === h ? 'Va contigo' : `Llevar a ${d.nombre}`}</button>`);
  }
  let talento = null;
  function verTalentos() {
    const t = tal(), q = libres(), sel = talento && TALENTO[talento];
    const dice = (d, n) => d.texto.replace('{}', d.entero ? d.da * n : Math.round(d.da * n * 100));
    hoja(`${X}<h2><small>Mejoras permanentes</small>Talentos</h2><p class="puntos">${icono('round-star', 'si')}<b>${q}</b> ${q === 1 ? 'punto' : 'puntos'} por gastar</p>
      <div class="arbol">${Object.entries(TALENTOS).map(([r, d]) => `<section><h3>${d.nombre}<small>${gastados(r)}</small></h3>${d.lista.map((x) => { const n = t[x.id] || 0, ok = gastados(r) >= x.tras; return `<button data-a="talento" data-k="${x.id}" class="tal ${n ? 'con' : ''} ${n >= x.max ? 'lleno' : ''} ${ok ? '' : 'falta'} ${talento === x.id ? 'es' : ''}"><i>${icono(ok ? x.icono : 'padlock')}</i><b>${x.nombre}</b><small>${ok ? `${n}/${x.max}` : `${x.tras} en la rama`}</small></button>`; }).join('')}</section>`).join('')}</div>
      <div class="detalle">${sel ? `<p><b>${sel.nombre}</b> ${dice(sel, Math.max(1, t[sel.id] || 0))}.${(t[sel.id] || 0) > 0 && t[sel.id] < sel.max ? `<br><span class="sube">Siguiente: ${dice(sel, t[sel.id] + 1)}</span>` : ''}</p><button class="principal" data-a="comprar" ${q > 0 && (t[sel.id] || 0) < sel.max && gastados(sel.rama) >= sel.tras ? '' : 'disabled'}>${(t[sel.id] || 0) >= sel.max ? 'Completo' : gastados(sel.rama) < sel.tras ? 'Cerrado' : 'Aprender'}</button>` : '<p>Toca un talento para ver qué hace.</p>'}</div>
      <button class="suave" data-a="reiniciarTalentos" ${gastados() ? '' : 'disabled'}>Recuperar todos los puntos</button>`, 'grande');
  }
  function verOpciones() {
    const en = modo === 'batalla';
    hoja(`${en ? '' : X}<h2>${en ? 'Pausa' : 'Ajustes'}</h2>${Object.entries({ sonido: 'Sonido', musica: 'Música', vibracion: 'Vibración' }).map(([k, n]) => `<label class="fila"><span>${n}</span><input type="checkbox" data-a="op" data-k="${k}" ${opciones[k] ? 'checked' : ''}></label>`).join('')}
      ${en ? '' : `<label class="fila"><span>Mostrar cuadros por segundo</span><input type="checkbox" data-a="fps" ${ajustes.leer('fps', false) ? 'checked' : ''}></label><div class="fila"><span>Calidad gráfica</span><button class="chico" data-a="calidad">${CALIDADES[ajustes.leer('calidad', 'auto')]}</button></div>`}
      ${en ? '<button class="principal" data-a="seguir">Seguir</button><button class="suave" data-a="repetir">Empezar el nivel de nuevo</button><button class="suave" data-a="mapa">Salir al mapa</button><p class="tenue aparte">Si sales, podrás continuar desde el final de la última oleada vencida.</p>' : ''}`);
  }

  /* ---------- Batalla ---------- */
  function jugar(i, her = false, desde = null) {
    elegido = i; cerrarHoja(); cerrarPanel(); elMapa.hidden = true; modo = 'batalla'; pausa = menu = false; apunta = -1; mover = false; fin = 0;
    if (!desde) olvidar(); heroico = her;
    s = crearBatalla({ nivel: i, talentos: desde ? desde.talentos : { ...tal() }, heroe: desde ? desde.heroe : p.heroe, heroico: her, desde }); s.prueba = desde ? !!desde.prueba : p.prueba; guia = i === 0 && !her && !desde && !p.estrellas[NIVELES[0].id] ? 0 : null;
    dibujo.preparar(s); armarHud(); elHud.hidden = false; encuadrar(); fluidez.partida(); musica.tension(false); musica.tocar('bastion'); bucle.iniciar(); aviso(NIVELES[i].nombre, desde ? `Sigue la oleada ${s.oleada + 1} de ${s.oleadas.length}` : her ? s.regla.nombre : `${s.oleadas.length} oleadas`);
  }
  function encuadrar() { const a = $('#arriba')?.getBoundingClientRect(), b = $('#abajo')?.getBoundingClientRect(), r = lienzo.getBoundingClientRect(); if (a && b && b.height) dibujo.encuadrar({ arriba: a.bottom - r.top + 6, abajo: r.bottom - b.top + 4 }); }
  const ui = {};
  function armarHud() {
    const H = s.heroe.def;
    elHud.innerHTML = `<div id="arriba"><div class="chapa vida">${icono('castle')}<b id="uVida"></b></div><div class="chapa oro">${icono('two-coins')}<b id="uOro"></b></div><div class="chapa ola"><small>Oleada</small><b id="uOla"></b></div><span></span><button id="uVel" data-a="vel" aria-label="Velocidad"></button><button id="uPausa" data-a="pausa" aria-label="Pausar o seguir"></button><button data-a="menu" aria-label="Menú">${icono('gears')}</button></div>
      <div id="jefe" hidden><b></b><i></i></div><div id="aviso" aria-live="polite"></div><div id="banda" hidden></div><div id="consejo" hidden></div>
      <div id="abajo"><button id="uHeroe" data-a="irHeroe" aria-label="Mover a ${H.nombre}"><img src="${dibujo.retratos.heroe(s.heroe.id)}" alt=""><i></i><b></b><em></em></button>
      ${H.habilidades.map((q, i) => `<button class="hb ${q.definitiva ? 'def' : ''}" data-a="hab" data-i="${i}" aria-label="${q.nombre}: ${q.texto}"><span>${icono(q.icono)}</span><i></i><b></b></button>`).join('')}
      <div id="uOleada"><button id="uSigue" data-a="verOla" aria-label="Qué viene en la próxima oleada"></button><button id="uLlama" data-a="oleada"><span></span><small></small></button></div></div><div id="panel" hidden></div>`;
    Object.assign(ui, { vida: $('#uVida'), oro: $('#uOro'), ola: $('#uOla'), vel: $('#uVel'), pausa: $('#uPausa'), heroe: $('#uHeroe'), habs: [...elHud.querySelectorAll('.hb')], sigue: $('#uSigue'), llama: $('#uLlama'), jefe: $('#jefe'), banda: $('#banda'), consejo: $('#consejo'), panel: $('#panel'), aviso: $('#aviso') }); visto = {};
  }
  let visto = {};
  const pon = (k, v, f) => { if (visto[k] !== v) { visto[k] = v; f(v); } };
  function marcador() {
    const h = s.heroe; pon('vida', s.vidas, (v) => { ui.vida.textContent = v; }); pon('oro', s.oro, (v) => { ui.oro.textContent = v; tasar(); }); pon('ola', `${s.oleada}/${s.oleadas.length}`, (v) => { ui.ola.textContent = v; });
    pon('vel', p.velocidad, (v) => { ui.vel.textContent = `×${v}`; }); pon('pausa', pausa, (v) => { ui.pausa.innerHTML = v ? '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>'; ui.pausa.classList.toggle('es', v); });
    pon('hv', Math.round(h.vida / h.total * 50), (v) => ui.heroe.style.setProperty('--v', v / 50)); pon('hn', h.nivel, (v) => { ui.heroe.querySelector('b').textContent = v; }); pon('hc', h.caido > 0 ? Math.ceil(h.caido) : 0, (v) => { ui.heroe.classList.toggle('caido', v > 0); ui.heroe.querySelector('em').textContent = v || ''; }); pon('hm', mover, (v) => ui.heroe.classList.toggle('es', v));
    ui.habs.forEach((b, i) => { const q = h.def.habilidades[i], total = q.cd * (1 - s.mods.foco), c = h.cds[i]; pon('k' + i, Math.ceil(c / total * 60), (v) => b.style.setProperty('--k', v / 60)); pon('t' + i, c > 0 ? Math.ceil(c) : 0, (v) => { b.querySelector('b').textContent = v || ''; b.classList.toggle('lista', !v); }); pon('a' + i, apunta === i, (v) => b.classList.toggle('es', v)); pon('o' + i, h.caido > 0, (v) => b.classList.toggle('no', v)); });
    const falta = s.oleada < s.oleadas.length; pon('llama', s.estado === 'preparando' ? 'i' : s.cuenta !== null ? 'c' : falta ? (s.puedeLlamar() ? 'a' : 'e') : 'u', (v) => { ui.llama.disabled = v === 'e' || v === 'u'; ui.llama.className = v; ui.llama.firstChild.textContent = v === 'i' ? '¡A las armas!' : v === 'c' ? 'Llamar ya' : v === 'a' ? 'Llamar otra' : v === 'e' ? 'En combate' : 'Última oleada'; });
    pon('cuenta', s.cuenta !== null ? `c${Math.ceil(s.cuenta)}` : s.puedeLlamar() && s.oleada ? `a${s.premioAdelanto()}` : s.estado === 'oleada' ? `q${s.enemigos.length + s.salidas.reduce((a, g) => a + g.n - g.i, 0)}` : 'n', (v) => { const n = Number(v.slice(1)); ui.llama.lastChild.textContent = v[0] === 'c' ? `${n} s · +${s.premioAdelanto()} oro` : v[0] === 'a' ? `+${n} oro` : v[0] === 'q' ? `quedan ${n}` : 'primera oleada'; });
    pon('sigue', falta ? s.oleada : -1, (v) => { const g = v < 0 ? [] : s.oleadas[v], m = new Map(); for (const q of g) m.set(q.tipo, (m.get(q.tipo) || 0) + q.n); ui.sigue.innerHTML = [...m].map(([t, n]) => `<span class="${ENEMIGOS[t].jefe || ENEMIGOS[t].campeon ? 'jefe' : ''}"><img src="${dibujo.retratos.enemigo(t)}" alt="${ENEMIGOS[t].nombre}"><b>${n}</b></span>`).join(''); ui.sigue.hidden = v < 0; });
    const j = s.enemigos.reduce((a, e) => ((e.def.jefe || e.def.campeon) && (!a || e.total > a.total) ? e : a), null); pon('jefe', j ? j.def.nombre : '', (v) => { ui.jefe.hidden = !v; ui.jefe.firstChild.textContent = v; ui.jefe.classList.toggle('campeon', !!j && !j.def.jefe); }); pon('jv', j ? Math.ceil(j.vida / j.total * 100) : 0, (v) => ui.jefe.style.setProperty('--v', v / 100));
    const b = mover ? `Toca a dónde va ${h.def.nombre}` : apunta >= 0 ? `${h.def.habilidades[apunta].nombre}: toca dónde lanzarla` : pausa && !menu ? 'En pausa: puedes construir y mejorar' : ''; pon('banda', b, (v) => { ui.banda.hidden = !v; ui.banda.textContent = v; });
    if (guia !== null) {
      if (guia === 0 && s.torres.length) guia = 1; if (guia === 1 && s.oleada) guia = 2; if (guia === 2 && visto.movio) guia = 3; if (guia === 3 && h.cds.some((c) => c > 0)) guia = null;
      const g = guia === 0 ? 'Toca una casilla libre junto al camino para construir una torre.' : guia === 1 ? 'Construye otra si te alcanza el oro. Cuando estés listo, llama a la oleada.' : guia === 2 ? `Toca el camino para mover a ${h.def.nombre}: detiene a los enemigos y pelea sola.` : guia === 3 ? 'Usa sus habilidades con los botones de abajo.' : ''; pon('guia', g, (v) => { ui.consejo.hidden = !v; ui.consejo.textContent = v; });
    } else {
      // consejos de una sola vez, cuando toca cada cosa
      const k = !p.vistos.rama && s.torres.some((t) => t.nivel === NIVEL_RAMA) ? 'rama' : !p.vistos.otra && s.oleada > 1 && s.estado === 'oleada' && s.puedeLlamar() ? 'otra' : '';
      if (p.vistos.rama === undefined && s.torres.some((t) => t.nivel > NIVEL_RAMA)) { p.vistos.rama = true; guardar(); } if (k === 'otra' && !otraT) otraT = setTimeout(() => { otraT = 0; p.vistos.otra = true; guardar(); }, 9000);
      pon('guia', k, (v) => { ui.consejo.hidden = !v; ui.consejo.textContent = v === 'rama' ? 'Una torre llegó al nivel 5: tócala para elegir su especialidad.' : 'Ya salieron todos: puedes llamar otra oleada sin esperar, por más oro.'; });
    }
  }
  let avisoT = 0, otraT = 0;
  function aviso(t, sub = '', clase = '') { const e = ui.aviso; if (!e) return; e.className = ''; void e.offsetWidth; e.innerHTML = `<b>${t}</b>${sub ? `<span>${sub}</span>` : ''}`; e.className = 'va ' + clase; clearTimeout(avisoT); avisoT = setTimeout(() => { e.className = ''; }, 2300); }

  /* ---------- Panel de construir y de torre ---------- */
  function cerrarPanel() { panel = null; if (ui.panel) ui.panel.hidden = true; elHud.classList.remove('conPanel'); }
  function mostrarPanel(html, q) {
    ui.panel.innerHTML = html; ui.panel.hidden = false; elHud.classList.add('conPanel'); const r = lienzo.getBoundingClientRect(), y = dibujo.aPantalla(q.x, 0, q.z)[1]; ui.panel.className = y > r.height - ui.panel.offsetHeight - 26 ? 'alto' : ''; tasar();
  }
  function tasar() { if (ui.panel && !ui.panel.hidden) for (const b of ui.panel.querySelectorAll('[data-costo]')) b.classList.toggle('caro', s.oro < Number(b.dataset.costo)); }
  const moneda = (n) => `<span class="precio">${icono('two-coins')}${n}</span>`;
  function datos(d, sig) {
    if (TORRES[d.tipo].aura) { const f = [['Daño vecino', d.dano, sig?.dano], ['Alcance vecino', d.alcance, sig?.alcance], ['Cadencia vecina', d.cad, sig?.cad]].filter((x) => x[1] || x[2]).map(([n, a, b]) => `<span>${n} <b>+${pct(a)}</b>${b > a ? `<u>+${pct(b)}</u>` : ''}</span>`); if (d.oro || sig?.oro) f.push(`<span>Oro por oleada <b>${d.oro}</b>${sig?.oro > d.oro ? `<u>${sig.oro}</u>` : ''}</span>`); f.push(`<span>Llega a <b>${d.radio} casilla${d.radio > 1 ? 's' : ''}</b>${sig?.radio > d.radio ? `<u>${sig.radio}</u>` : ''}</span>`); return f.join(''); }
    return [['Daño', Math.round(d.dano), sig && Math.round(sig.dano)], ['Por segundo', n1(d.cad), sig && n1(sig.cad)], ['Alcance', n1(d.alcance), sig && n1(sig.alcance)]].map(([n, a, b]) => `<span>${n} <b>${a}</b>${b && b !== a ? `<u>${b}</u>` : ''}</span>`).join('');
  }
  function panelConstruir(q, tipo = null) {
    panel = { clase: 'construir', q, tipo }; const d = tipo && TORRES[tipo];
    mostrarPanel(`<div class="cartas">${Object.entries(TORRES).map(([k, t]) => `<button data-a="carta" data-t="${k}" data-costo="${s.costo(k)}" class="${k === tipo ? 'es' : ''}"><img src="${dibujo.retratos.torre(k)}" alt=""><b>${t.nombre}</b>${moneda(s.costo(k))}</button>`).join('')}</div>
      ${d ? `<div class="pie"><p>${d.texto}<span class="nums">${datos(datosTorre(tipo, 1, null, { mods: s.mods, alta: q.tipo === 'colina' }))}</span></p><button class="principal" data-a="construir" data-costo="${s.costo(tipo)}">Construir</button></div>` : `<p class="pie tenue">${q.tipo === 'colina' ? 'Colina: la torre tendrá 20 % más de alcance. ' : ''}Elige una torre para esta casilla.</p>`}`, q);
  }
  function panelTorre(t, rama = null) {
    panel = { clase: 'torre', t, rama }; const d = TORRES[t.tipo], r = t.rama && d.ramas[t.rama], tope = t.nivel >= NIVEL_MAX, elige = t.nivel === NIVEL_RAMA, op = { mods: s.mods, aura: t.aura || {}, alta: t.alta }, c = tope ? 0 : s.costo(t.tipo, t.nivel + 1), sig = tope || (elige && !rama) ? null : datosTorre(t.tipo, t.nivel + 1, rama || t.rama, op);
    const deshace = t.fresco > 0 && t.fresco === t.gastado, pips = Array.from({ length: NIVEL_MAX }, (_, i) => `<i class="${i < t.nivel ? 'si' : ''} ${i >= NIVEL_RAMA ? 'r' : ''}"></i>`).join('');
    mostrarPanel(`<div class="torre"><img src="${dibujo.retratos.torre(t.tipo, t.nivel, t.rama)}" alt=""><div><h3 ${r ? `style="color:${r.color}"` : ''}>${r ? r.nombre : d.nombre}</h3><div class="pips">${pips}<small>nivel ${t.nivel}</small></div><div class="nums">${datos(t.datos, sig)}</div>${t.hecho ? `<div class="nums"><span>Hizo <b>${mil(t.hecho)}</b> de daño y <b>${t.bajas}</b> bajas</span></div>` : ''}</div><div class="lado">${d.aura ? '' : `<button data-a="prioridad" class="chico">${icono('bullseye')}<span>${{ primero: 'Al primero', fuerte: 'Al más fuerte', débil: 'Al más débil' }[t.prioridad]}</span></button>`}<button data-a="vender" class="chico">${icono('trade')}<span>${deshace ? 'Deshacer' : 'Vender'}</span> +${s.valorVenta(t)}</button></div></div>
      ${elige ? `<div class="ramas">${Object.entries(d.ramas).map(([k, q]) => `<button data-a="rama" data-r="${k}" data-costo="${c}" class="${rama === k ? 'es' : ''}" style="--c:${q.color}"><i>${icono(q.icono)}</i><b>${q.nombre}</b></button>`).join('')}</div>` : ''}
      ${!elige && !t.rama ? `<div class="luego"><span>Al pasar del nivel 5</span>${Object.values(d.ramas).map((q) => `<i style="color:${q.color}">${icono(q.icono)}</i>`).join('')}</div>` : ''}<div class="pie">${elige ? (rama ? `<p>${d.ramas[rama].texto} <span class="tenue">Nivel 8: ${d.ramas[rama].maestria}</span></p>` : '<p>Elige su especialidad. Seguirá ese camino hasta el nivel 8.</p>') : `<p>${r ? `${r.texto} <span class="${tope ? '' : 'tenue'}">Nivel 8: ${r.maestria}</span>` : d.texto}</p>`}${tope ? '<button class="principal" disabled>Al máximo</button>' : `<button class="principal" data-a="mejorar" data-costo="${c}" ${elige && !rama ? 'disabled' : ''}>${elige ? 'Especializar' : 'Mejorar'} ${moneda(c)}</button>`}</div>`, t);
  }

  /* ---------- Toques en el tablero ---------- */
  /** Qué trae la próxima oleada y con qué se enfrenta. */
  function panelOla() {
    const m = new Map(); for (const g of s.oleadas[s.oleada] || []) m.set(g.tipo, (m.get(g.tipo) || 0) + g.n); if (!m.size) return;
    panel = { clase: 'ola' }; mostrarPanel(`<h3 class="titulo">Oleada ${s.oleada + 1}<button class="x" data-a="cierraPanel" aria-label="Cerrar">${icono('cancel')}</button></h3><div class="viene">${[...m].map(([t, n]) => `<div><img src="${dibujo.retratos.enemigo(t)}" alt=""><p><b>${n} × ${ENEMIGOS[t].nombre}</b> ${ENEMIGOS[t].texto}</p></div>`).join('')}</div>`, { x: 0, z: 0 });
  }
  let dedo = null;
  const sitio = (e) => { const r = lienzo.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  lienzo.addEventListener('pointerdown', (e) => {
    if (modo !== 'batalla' || dedo || fin) return; const [x, y] = sitio(e), h = s.heroe, [hx, hy] = dibujo.aPantalla(h.x, 24, h.z);
    dedo = { id: e.pointerId, x0: x, y0: y, x, y, heroe: h.caido <= 0 && Math.hypot(hx - x, hy - y) < 26, tira: false }; try { lienzo.setPointerCapture(e.pointerId); } catch { /* ya no está */ }
  });
  lienzo.addEventListener('pointermove', (e) => { if (dedo?.id !== e.pointerId) return; [dedo.x, dedo.y] = sitio(e); if (dedo.heroe && Math.hypot(dedo.x - dedo.x0, dedo.y - dedo.y0) > 16) dedo.tira = true; });
  lienzo.addEventListener('pointercancel', () => { dedo = null; });
  lienzo.addEventListener('pointerup', (e) => { if (dedo?.id !== e.pointerId) return; const d = dedo; dedo = null; tocar(d.x, d.y, d); });
  function irA(g) { mover = false; if (s.moverHeroe(g.x, g.z)) { visto.movio = true; SON.toque(); vibrar(8); } else SON.no(); }
  function tocar(x, y, d) {
    const g = dibujo.alSuelo(x, y), q = dibujo.casillaBajo(x, y);
    if (apunta >= 0) { if (s.habilidad(apunta, g.x, g.z)) vibrar(15); apunta = -1; return; }
    if (mover || d.tira) { cerrarPanel(); irA(g); return; }
    if (!q) { cerrarPanel(); return; }
    if (q.torre) { SON.toque(); panelTorre(q.torre); return; }
    if (q.tipo === 'camino' || q.tipo === 'castillo') { cerrarPanel(); irA(g); return; }
    if (s.puedeConstruir(q.c, q.f)) { SON.toque(); panelConstruir(q, panel?.clase === 'construir' ? panel.tipo : null); return; }
    cerrarPanel();
  }

  const ACCION = {
    nivel: (b) => verNivel(Number(b.dataset.i)), modo: (b) => { const t = elHoja.firstChild.scrollTop; verNivel(elegido, !!b.dataset.m); elHoja.firstChild.scrollTop = t; }, continuar: () => { const b = guardada(); if (b) jugar(b.nivel, b.heroico, b); }, verOla: () => { if (panel?.clase === 'ola') cerrarPanel(); else { SON.toque(); panelOla(); } }, cierraPanel: () => cerrarPanel(),
    salir, fps: (b) => { ajustes.escribir('fps', b.checked); medirFluidez(); }, calidad: (b) => { const l = Object.keys(CALIDADES), k = l[(l.indexOf(ajustes.leer('calidad', 'auto')) + 1) % l.length]; ajustes.escribir('calidad', k); b.textContent = CALIDADES[k]; medirFluidez(); }, cerrar: () => { cerrarHoja(); if (modo === 'mapa') verMapa(); }, jugar: () => jugar(elegido, heroico), talentos: verTalentos, heroes: () => verHeroes(), opciones: verOpciones,
    bicho: (b) => { const e = ENEMIGOS[b.dataset.t]; $('#bicho').innerHTML = `<b>${e.nombre}.</b> ${e.texto}`; },
    heroe: (b) => { p.heroe = b.dataset.h; guardar(); for (const o of elHoja.querySelectorAll('.elige button')) o.classList.toggle('es', o === b); }, mirar: (b) => verHeroes(b.dataset.h), elegirHeroe: (b) => { p.heroe = b.dataset.h; guardar(); verHeroes(); },
    talento: (b) => { talento = b.dataset.k; const y = elHoja.querySelector('.arbol').scrollTop; verTalentos(); elHoja.querySelector('.arbol').scrollTop = y; }, comprar: () => { const t = tal(); if (libres() <= 0) return; t[talento] = (t[talento] || 0) + 1; guardar(); SON.mejora(); verTalentos(); },
    reiniciarTalentos: () => { p[p.prueba ? 'talentosPrueba' : 'talentos'] = {}; guardar(); verTalentos(); },
    prueba: (b) => { p.prueba = b.checked; if (!heroeListo(p.heroe)) p.heroe = 'leonor'; guardar(); const y = elMapa.querySelector('main').scrollTop; verMapa(); elMapa.querySelector('main').scrollTop = y; },
    op: (b) => cambiar(b.dataset.k), vel: () => { p.velocidad = VELOCIDADES[(VELOCIDADES.indexOf(p.velocidad) + 1) % VELOCIDADES.length]; guardar(); }, pausa: () => { pausa = !pausa; }, menu: () => pausar(), seguir: () => { cerrarHoja(); menu = pausa = false; musica.tocar('bastion'); }, repetir: () => jugar(elegido, heroico), mapa: () => verMapa(),
    irHeroe: () => { if (s.heroe.caido > 0) return SON.no(); apunta = -1; mover = !mover; cerrarPanel(); },
    hab: (b) => { const i = Number(b.dataset.i), h = s.heroe; mover = false; if (h.caido > 0 || h.cds[i] > 0) return SON.no(); cerrarPanel(); if (s.apuntada(i)) { if (apunta === i) { apunta = -1; if (!s.habilidad(i)) SON.no(); } else apunta = i; } else { apunta = -1; if (s.habilidad(i)) vibrar(15); else SON.no(); } },
    oleada: () => { s.lanzarOleada(); if (pausa) pausa = false; },
    carta: (b) => { const t = b.dataset.t; if (panel.tipo === t && s.oro >= s.costo(t)) return ACCION.construir(); SON.toque(); panelConstruir(panel.q, t); }, construir: () => { const { q, tipo } = panel; if (s.construir(tipo, q.c, q.f)) { vibrar(20); cerrarPanel(); } else SON.no(); },
    rama: (b) => { SON.toque(); panelTorre(panel.t, b.dataset.r); }, mejorar: () => { const { t, rama } = panel; if (s.mejorar(t, rama)) { vibrar(20); panelTorre(t); } else SON.no(); }, prioridad: () => { const t = panel.t; t.prioridad = PRIORIDADES[(PRIORIDADES.indexOf(t.prioridad) + 1) % 3]; panelTorre(t, panel.rama); }, vender: () => { s.vender(panel.t); SON.moneda(); cerrarPanel(); }
  };
  const alTocar = (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (b.tagName === 'INPUT' && e.type !== 'change') return; ACCION[b.dataset.a]?.(b); };
  capa.addEventListener('click', alTocar); capa.addEventListener('change', (e) => { if (e.target.tagName === 'INPUT') alTocar(e); });
  const tecla = (e) => { if (e.key === 'Enter' && e.target.matches?.('g[data-a]')) return ACCION[e.target.dataset.a](e.target); if (modo !== 'batalla' || menu || fin) return; const k = e.key.toLowerCase(); if ('123'.includes(k)) ACCION.hab({ dataset: { i: Number(k) - 1 } }); else if (k === ' ') { e.preventDefault(); pausa = !pausa; } else if (k === 'n' && !ui.llama.disabled) ACCION.oleada(); else if (k === 'escape') { if (panel || apunta >= 0 || mover) { cerrarPanel(); apunta = -1; mover = false; } else pausar(); } };
  addEventListener('keydown', tecla);

  /* ---------- Lo que pasa en la batalla ---------- */
  let fin = 0;
  function eventos() {
    for (const e of s.eventos) {
      dibujo.evento(e);
      switch (e.t) {
        case 'construye': SON.construye(); break; case 'mejora': SON.mejora(); break; case 'dispara': ({ arqueros: SON.flecha, catapulta: SON.roca, ballesta: SON.virote, magos: SON.magia })[e.torre.tipo]?.(); break;
        case 'estalla': if (e.clase !== 'trozo') SON.estalla(); break; case 'rayo': SON.rayo(); break; case 'muere': SON.muere(); if (e.oro) SON.moneda(); if (e.e.def.jefe) { musica.tension(false); vibrar([40, 40, 80]); } if (panel?.clase === 'torre' && e.e.def.grande) panelTorre(panel.t, panel.rama); break;
        case 'oleada': { const j = e.jefe && ENEMIGOS[e.jefe]; if (j) { SON.jefe(); aviso(j.nombre, j.jefe ? '¡Llegó el jefe!' : 'Oleada con campeón', 'rojo'); musica.tension(j.jefe); } else { SON.cuerno(); aviso(`Oleada ${e.n}`, e.premio ? `+${e.premio} de oro por adelantarla` : ''); } break; }
        case 'finOleada': if (s.estado !== 'ganada') aviso('Oleada vencida', `+${e.oro} de oro · ${s.heroe.def.nombre} sube a nivel ${s.heroe.nivel}`); break;
        case 'golpeCastillo': SON.castillo(); vibrar(40); elHud.classList.remove('golpe'); void elHud.offsetWidth; elHud.classList.add('golpe'); break;
        case 'habilidad': SON.habilidad(); break; case 'lista': SON.lista(); break; case 'cae': SON.cae(); aviso(`${s.heroe.def.nombre} cayó`, `Vuelve en ${Math.ceil(s.heroe.caido)} s`, 'rojo'); vibrar(60); break; case 'aliento': SON.estalla(); break;
        case 'ganada': case 'perdida': olvidar(); fin = 1.7; cerrarPanel(); apunta = -1; mover = false; break;
      }
    }
    if (!fin && s.eventos.some((e) => ['construye', 'mejora', 'vende', 'finOleada', 'orden'].includes(e.t))) anotar();
    s.eventos.length = 0;
  }
  function terminar() {
    const gana = s.estado === 'ganada', n = NIVELES[s.nivel], her = s.heroico, antes = her ? 3 : p.estrellas[n.id] || 0, e = s.estrellas || 0, corona = gana && her && !p.heroico[n.id] && !s.prueba, nuevos = Math.max(0, e - antes); bucle.detener(); musica.parar(); menu = true;
    if (corona) { p.heroico[n.id] = true; guardar(); }
    const unido = gana && !antes && !s.prueba ? Object.values(HEROES).find((h) => h.pide && h.pide - 1 === s.nivel) : null; if (gana && nuevos && !s.prueba) { p.estrellas[n.id] = e; guardar(); } (gana ? SON.gana : SON.pierde)();
    const mejores = s.torres.filter((t) => t.hecho).sort((a, b) => b.hecho - a.hecho).slice(0, 3), pp = puntosHeroico(n.orden), resumen = mejores.length ? `<div class="tabla">${mejores.map((t) => `<div><img src="${dibujo.retratos.torre(t.tipo, t.nivel, t.rama)}" alt=""><p><b>${t.rama ? TORRES[t.tipo].ramas[t.rama].nombre : TORRES[t.tipo].nombre}</b> <small>nivel ${t.nivel}</small><u style="width:${Math.round(t.hecho / mejores[0].hecho * 100)}%"></u></p><span>${mil(t.hecho)}</span></div>`).join('')}<small>Daño de tus mejores torres, de ${s.bajas} enemigos vencidos</small></div>` : '';
    hoja(gana ? `<h2><small>${n.nombre}</small>¡Victoria!</h2><p class="granEstrellas">${her ? `<span class="estrellas">${icono('crown', 'si')}</span>` : estrellas(e)}</p><p>${s.prueba ? 'En modo de prueba no se guardan estrellas.' : her ? (corona ? `Desafío heroico vencido: <b>${pp} ${pp > 1 ? 'puntos' : 'punto'} de talento</b>.` : 'Ya habías vencido este desafío.') : nuevos ? `Ganaste <b>${nuevos} ${nuevos > 1 ? 'puntos' : 'punto'} de talento</b>.` : 'Ya tenías estas estrellas.'}${unido ? ` <b>${unido.nombre}</b> se une a tus héroes.` : ''}</p>${!her && !antes && gana && !s.prueba ? '<p class="tenue">Se abrió su desafío heroico.</p>' : ''}${resumen}<button class="principal" data-a="mapa">Volver al mapa</button><button class="suave" data-a="repetir">Jugar otra vez</button>`
      : `<h2><small>${n.nombre}</small>El castillo cayó</h2><p>Llegaste a la oleada ${s.oleada} de ${s.oleadas.length}.</p><p class="tenue">${!s.prueba && libres() > 0 ? 'Te quedan puntos de talento por gastar.' : s.torres.every((t) => t.nivel < 4) ? 'Concentra oro en mejorar las torres que cubren más camino: las curvas rinden el doble.' : 'Mira qué enemigo pasa: los acorazados piden magia o ballestas, y los que vuelan, arqueros.'}</p>${resumen}<button class="principal" data-a="repetir">Intentar de nuevo</button><button class="suave" data-a="mapa">Volver al mapa</button>`, 'final');
  }

  const bucle = crearBucle({
    paso(dt) { if (!s || pausa || menu) return; const n = fin ? 1 : p.velocidad; for (let i = 0; i < n; i++) s.paso(dt); if (s.eventos.length) eventos(); },
    dibujar(dt) {
      if (!s) return; if (!pausa && !menu) fluidez(dt); if (s.eventos.length) eventos(); if (fin && !menu && (fin -= dt) <= 0) { terminar(); return; }
      const ver = {}, h = s.heroe;
      if (panel?.clase === 'construir') { const { q, tipo } = panel; ver.casilla = [q.c, q.f]; if (tipo) { ver.fantasma = { tipo, c: q.c, f: q.f }; const d = datosTorre(tipo, 1, null, { mods: s.mods, alta: q.tipo === 'colina' }); ver.alcance = [q.x, q.z, d.alcance || d.radio + 0.5, q.y + 2, s.oro < s.costo(tipo) ? '#ff6a5a' : '#ffe2a0']; } }
      else if (panel?.clase === 'torre') { const t = panel.t; ver.casilla = [t.c, t.f]; ver.alcance = [t.x, t.z, t.datos.cad && !TORRES[t.tipo].aura ? t.datos.alcance : t.datos.radio + 0.5, 2, '#ffe2a0']; }
      if (apunta >= 0) { const q = h.def.habilidades[apunta]; if (dedo) { const g = dibujo.alSuelo(dedo.x, dedo.y); ver.apunta = [g.x, g.z, q.radio]; } else { const m = s.mejorZona(q.radio); if (m) ver.apunta = [m.x, m.z, q.radio]; } }
      if (dedo?.tira) { const g = dibujo.alSuelo(dedo.x, dedo.y); ver.tira = [g.x, g.z]; }
      dibujo.dibujar(s, pausa || menu ? 0 : dt * (fin ? 1 : p.velocidad), ver); marcador();
    }
  });
  function pausar() { if (modo !== 'batalla' || fin || menu) return; menu = true; dedo = null; musica.parar(); verOpciones(); }
  const alMedir = new ResizeObserver(() => { if (modo === 'batalla') { encuadrar(); if (s) dibujo.dibujar(s, 0, {}); } }); alMedir.observe(lienzo);
  return {
    iniciar() { ropa.lista.then(() => { if (!cerrado) verMapa(); }); },
    /** Gesto «atrás»: cierra lo que esté abierto o pausa. Devuelve false si no había nada que cerrar. */
    atras() {
      if (modo === 'batalla') { if (elHoja.classList.contains('final') && !elHoja.hidden) verMapa(); else if (!menu && (panel || apunta >= 0 || mover)) { cerrarPanel(); apunta = -1; mover = false; } else pausar(); return true; }
      if (!elHoja.hidden) { cerrarHoja(); verMapa(); return true; } return false;
    },
    pausar, reanudar() { /* se sigue con el botón */ }, get jugando() { return modo === 'batalla' && !menu; },
    destruir() { cerrado = true; bucle.detener(); alMedir.disconnect(); removeEventListener('keydown', tecla); pantalla.destruir(); dibujo.soltar(); capa.innerHTML = ''; ropa.quitar(); }
  };
}
