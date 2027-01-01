// Reglas del juego, sin pantalla ni sonido: así se pueden probar con Node.
// x: -1 izquierda (armas), 0 centro (enemigos), 1 derecha (compañeros). z: 0 = línea del héroe, LARGO = fondo.
import { LARGO, HEROE, COMPANEROS, ARMAS, ARMA_EXTRA, DISPARO, ENEMIGOS, OLEADAS, COFRES, PELIGRO, MUNDOS, ELECCION } from './balance.js';

/** Lugar de cada compañero respecto del héroe; todos caben en un carril. */
export function puesto(i) {
  const fila = Math.floor(i / 4), col = i % 4;
  return { x: [-0.24, 0.24, -0.41, 0.41][col], z: [-1.3, -1.3, -0.4, -0.4][col] + fila * 2.3 };
}

export function crearSimulacion(azar) {
  const s = {
    x: 0, meta: 0, tiempo: 0, vidas: HEROE.vidas, companeros: COMPANEROS.inicio,
    nivel: 0, extra: 0, oleada: 0, mundo: 0, cruzados: 0, bajas: 0, puntos: 0, fin: false,
    enemigos: [], cofres: [], zonas: [], disparos: [], eventos: [],
    eleccion: null, // puertas que se cruzan: { z, izquierda, derecha }
    premios: Object.fromEntries(Object.keys(ELECCION.premios).map((k) => [k, 0])), elegidos: [], escudo: false
  };
  const libres = []; // disparos ya usados, para no crear objetos en cada tiro
  const cola = [];   // enemigos por salir: { t, tipo, x }
  let conArmas = false; // ya salió la primera puerta de armas
  let cuenta = 0, sigCaida = 0, sigOleada = OLEADAS.primera, gracia = 0, recargaHeroe = 0, recargaGrupo = 0;
  const sigCofre = { arma: COFRES.arma.primera, companeros: COFRES.companeros.primera };

  const evento = (t, datos) => s.eventos.push({ ...datos, t });
  const arma = () => ARMAS[s.nivel];
  const danoArma = () => arma().dano * ARMA_EXTRA ** s.extra;

  const premio = (id) => s.premios[id] * ELECCION.premios[id].suma;
  const cadencia = () => arma().cadencia * (1 + premio('cadencia'));
  const sirve = (id) => (id === 'escudo' ? !s.escudo : id === 'vida' ? s.vidas < HEROE.vidas || s.companeros < COMPANEROS.maximo : s.premios[id] < ELECCION.premios[id].max);

  /** Dos puertas con premios distintos; las normales esperan a que pasen. */
  function ofrecer() {
    const l = Object.keys(ELECCION.premios).filter(sirve); if (l.length < 2) return;
    const izquierda = l.splice(Math.floor(azar.n() * l.length), 1)[0], derecha = l[Math.floor(azar.n() * l.length)];
    // detrás de las puertas que ya estén en el puente
    s.eleccion = { z: s.cofres.reduce((m, c) => Math.max(m, c.z + 12), LARGO), izquierda, derecha };
    evento('ofrece');
  }
  function cruzar() {
    const o = s.eleccion; s.eleccion = null;
    if (Math.abs(Math.abs(s.x) - 1) > ELECCION.ancho) return; // por el centro: no eligió
    const id = s.x < 0 ? o.izquierda : o.derecha;
    s.premios[id]++; s.elegidos.push(id);
    let amigo = 0;
    if (id === 'escudo') s.escudo = true;
    else if (id === 'vida') { if (s.vidas < HEROE.vidas) s.vidas++; else if (s.companeros < COMPANEROS.maximo) { s.companeros++; amigo = 1; } }
    evento('elige', { id, x: s.x < 0 ? -1 : 1, z: 0, n: amigo });
  }

  function nuevaOleada() {
    s.oleada++;
    const n = s.oleada, total = Math.min(OLEADAS.cantidadMaxima, Math.round(OLEADAS.cantidad + OLEADAS.cantidadMas * (n - 1)));
    const paso = Math.min(0.75, (OLEADAS.duracion - 4) / total);
    for (let i = 0; i < total; i++) {
      const r = azar.n();
      const tipo = n >= 4 && r < 0.16 ? 'gordo' : n >= 2 && r < 0.45 ? 'blindado' : n >= OLEADAS.corredoresDesde && r > 0.78 ? 'corredor' : 'comun';
      cola.push({ t: s.tiempo + i * paso, tipo, x: azar.entre(-0.33, 0.33) });
    }
    if (n % OLEADAS.jefeCada === 0) cola.push({ t: s.tiempo + 2, tipo: 'jefe', x: 0 });
    else if (n % OLEADAS.bolaCada === 0) cola.push({ t: s.tiempo + 3, tipo: 'bola', x: 0 });
    evento('oleada', { n, jefe: n % OLEADAS.jefeCada === 0 });
  }

  function sacarEnemigo({ tipo, x }) {
    const e = ENEMIGOS[tipo], vida = Math.ceil(e.vida * OLEADAS.crecimiento ** (s.oleada - 1));
    s.enemigos.push({ tipo, n: cuenta++, mundo: s.mundo, x, x0: x, edad: 0, llama: OLEADAS.jefeLlama, z: LARGO, vida, total: vida, radio: e.radio, golpe: 0, fase: azar.n() * 6 });
  }

  function sacarCofre(clase) {
    const c = COFRES[clase], n = Math.max(1, s.oleada);
    const cuantos = clase === 'companeros' && n >= c.dobleDesde ? 2 : 1;
    const vida = Math.ceil(c.vida * cuantos ** 0.6 * c.crecimiento ** (n - 1));
    s.cofres.push({ clase, cuantos, x: clase === 'arma' ? -1 : 1, z: LARGO, vida, total: vida, radio: COFRES.radio, golpe: 0, primera: clase === 'arma' && !conArmas });
    if (clase === 'arma') conArmas = true;
    sigCofre[clase] = s.tiempo + c.cada;
  }

  function disparar(x, z, dano, deHeroe) {
    const a = arma(), tiros = a.tiros + premio('tiro'), mas = premio('atraviesa');
    for (let i = 0; i < tiros; i++) {
      const d = libres.pop() || { tocados: [] };
      d.x = x + (i - (tiros - 1) / 2) * 0.13; d.z = z; d.dano = dano; d.quedan = a.atraviesa + mas;
      d.grande = deHeroe; d.nivel = s.nivel; d.tocados.length = 0;
      s.disparos.push(d);
    }
  }

  function abrir(c) {
    if (c.clase === 'arma') {
      if (s.nivel < ARMAS.length - 1) s.nivel++; else s.extra++;
      evento('arma', { x: c.x, z: c.z, nombre: arma().nombre, extra: s.extra });
    } else {
      const antes = s.companeros;
      s.companeros = Math.min(COMPANEROS.maximo, s.companeros + c.cuantos);
      evento('companero', { x: c.x, z: c.z, n: s.companeros - antes });
      if (s.companeros === antes) s.vidas = Math.min(HEROE.vidas, s.vidas + 1); // grupo lleno: cura
    }
    s.puntos += 30;
  }

  /** Devuelve true si el disparo tocó y se gastó. */
  function tocar(d, zAntes, lista, alCaer) {
    for (let i = lista.length - 1; i >= 0; i--) {
      const o = lista[i];
      if (o.vida <= 0 || o.z < zAntes - 1.5 || o.z > d.z + 0.5 || Math.abs(o.x - d.x) > o.radio + DISPARO.radio) continue;
      if (d.tocados.includes(o)) continue;
      o.vida -= d.dano; o.golpe = 0.1;
      evento('golpe', { x: d.x, z: o.z, n: d.dano });
      if (o.vida <= 0) { lista.splice(i, 1); alCaer(o); }
      if (d.quedan-- <= 0) return true;
      d.tocados.push(o);
    }
    return false;
  }

  function vencer(e) {
    s.puntos += ENEMIGOS[e.tipo].puntos; s.bajas++;
    evento('muere', { x: e.x, z: e.z, tipo: e.tipo, e });
    if (e.tipo === 'jefe') avanzar();
  }
  /** Se fue el jefe: empieza el mundo siguiente. */
  function avanzar() { s.cruzados++; s.mundo = (s.mundo + 1) % MUNDOS.length; evento('mundo', { n: s.mundo }); ofrecer(); }

  function recibir(e) {
    if (gracia > 0 && e.tipo !== 'jefe' && e.tipo !== 'bola') return;
    herir(ENEMIGOS[e.tipo].golpe, e.x, e);
    if (!s.fin && e.tipo === 'jefe') avanzar();
  }
  function herir(g, x, e) {
    gracia = HEROE.gracia;
    if (s.escudo) { s.escudo = false; evento('escudo', { x, e }); return; }
    const caen = Math.min(g, s.companeros);
    s.companeros -= caen; g -= caen;
    // al héroe le llega como mucho un golpe por enemigo
    if (g > 0) s.vidas--;
    evento('pierde', { x, caen, heroe: g > 0, e });
    if (s.vidas <= 0) { s.vidas = 0; s.fin = true; evento('fin'); }
  }

  /** Segundos de aviso en la oleada n. */
  const avisoDe = (n) => Math.max(PELIGRO.avisoMinimo, PELIGRO.aviso - PELIGRO.avisoMenos * (n - PELIGRO.desde));
  /** Cosas que caen sobre el carril del héroe. */
  function caidas(dt) {
    const P = PELIGRO, n = s.oleada;
    if (n >= P.desde && s.tiempo >= sigCaida) {
      if (sigCaida) {
        const aviso = avisoDe(n);
        s.zonas.push({ x: s.x, t: 0, aviso, mundo: s.mundo });
        if (n >= P.dobleDesde) s.zonas.push({ x: azar.entre(-1, 1), t: 0, aviso, mundo: s.mundo });
        evento('aviso');
      }
      sigCaida = s.tiempo + Math.max(P.cadaMinimo, P.cada - P.cadaMenos * (n - P.desde)) * azar.entre(0.8, 1.2);
    }
    for (let i = s.zonas.length - 1; i >= 0; i--) {
      const o = s.zonas[i];
      if ((o.t += dt) < o.aviso) continue;
      s.zonas.splice(i, 1); evento('cae', { x: o.x, mundo: o.mundo });
      if (Math.abs(s.x - o.x) < P.radio && gracia <= 0) { herir(P.golpe + Math.floor((n - P.desde) / P.golpeMasCada), o.x, null); if (s.fin) return; }
    }
  }

  s.mover = (dx) => { s.meta = Math.max(-HEROE.limite, Math.min(HEROE.limite, s.meta + dx)); };

  s.paso = (dt) => {
    if (s.fin) return;
    s.tiempo += dt; gracia -= dt;
    s.x += (s.meta - s.x) * Math.min(1, HEROE.rapidez * dt);

    if (s.tiempo >= sigOleada) { nuevaOleada(); sigOleada = s.tiempo + OLEADAS.duracion; }
    for (let i = cola.length - 1; i >= 0; i--) if (s.tiempo >= cola[i].t) sacarEnemigo(cola.splice(i, 1)[0]);
    if (s.eleccion) { for (const k in sigCofre) sigCofre[k] = Math.max(sigCofre[k], s.tiempo + 0.5); if ((s.eleccion.z -= COFRES.velocidad * dt) <= 0) cruzar(); }
    if (s.tiempo >= sigCofre.arma) sacarCofre('arma');
    if (s.tiempo >= sigCofre.companeros) sacarCofre('companeros');

    recargaHeroe -= dt; recargaGrupo -= dt;
    if (recargaHeroe <= 0) {
      recargaHeroe += 1 / cadencia();
      disparar(s.x, 1, danoArma(), true);
      evento('disparo');
    }
    if (recargaGrupo <= 0) {
      recargaGrupo += 1 / (cadencia() * COMPANEROS.cadencia);
      for (let i = 0; i < s.companeros; i++) { const p = puesto(i); disparar(s.x + p.x, p.z + 1, danoArma() * COMPANEROS.dano * (1 + premio('amigos')), false); }
    }

    for (let i = s.disparos.length - 1; i >= 0; i--) {
      const d = s.disparos[i], z = d.z;
      d.z += DISPARO.velocidad * dt;
      if (tocar(d, z, s.enemigos, vencer) || tocar(d, z, s.cofres, abrir) || d.z > DISPARO.alcance) {
        s.disparos[i] = s.disparos[s.disparos.length - 1]; s.disparos.pop(); libres.push(d);
      }
    }

    caidas(dt); if (s.fin) return;
    const rapidez = 1 + OLEADAS.acelera * (s.oleada - 1);
    for (let i = s.enemigos.length - 1; i >= 0; i--) {
      const e = s.enemigos[i];
      e.golpe -= dt; e.z -= ENEMIGOS[e.tipo].velocidad * rapidez * dt;
      e.edad += dt;
      const zig = ENEMIGOS[e.tipo].zigzag;
      if (zig) e.x = Math.max(-0.42, Math.min(0.42, e.x0 * 0.5 + Math.sin(e.edad * 3.4 + e.fase) * zig));
      if (e.tipo === 'jefe' && (e.llama -= dt) <= 0) { e.llama = OLEADAS.jefeLlama; cola.push({ t: s.tiempo, tipo: 'corredor', x: azar.entre(-0.33, 0.33) }); }
      if (e.z <= 0) { s.enemigos.splice(i, 1); recibir(e); if (s.fin) return; }
    }
    for (let i = s.cofres.length - 1; i >= 0; i--) {
      const c = s.cofres[i];
      c.golpe -= dt; c.z -= COFRES.velocidad * dt;
      if (c.z <= -4) s.cofres.splice(i, 1);
    }
  };

  /** Entrega los eventos del último paso y vacía la lista. */
  s.tomarEventos = () => s.eventos.splice(0);
  return s;
}
