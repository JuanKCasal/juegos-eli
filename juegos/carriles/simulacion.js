// Reglas del juego, sin pantalla ni sonido: así se pueden probar con Node.
// x: -1 izquierda (armas), 0 centro (enemigos), 1 derecha (compañeros). z: 0 = línea del héroe, LARGO = fondo.
import { LARGO, HEROE, COMPANEROS, ARMAS, ARMA_EXTRA, DISPARO, ENEMIGOS, OLEADAS, COFRES, MUNDOS } from './balance.js';

/** Lugar de cada compañero respecto del héroe; todos caben en un carril. */
export function puesto(i) {
  const fila = Math.floor(i / 4), col = i % 4;
  return { x: [-0.24, 0.24, -0.41, 0.41][col], z: [-1.3, -1.3, -0.4, -0.4][col] + fila * 2.3 };
}

export function crearSimulacion(azar) {
  const s = {
    x: 0, meta: 0, tiempo: 0, vidas: HEROE.vidas, companeros: COMPANEROS.inicio,
    nivel: 0, extra: 0, oleada: 0, mundo: 0, puntos: 0, fin: false,
    enemigos: [], cofres: [], disparos: [], eventos: []
  };
  const libres = []; // disparos ya usados, para no crear objetos en cada tiro
  const cola = [];   // enemigos por salir: { t, tipo, x }
  let cuenta = 0, sigOleada = 1.2, gracia = 0, recargaHeroe = 0, recargaGrupo = 0;
  const sigCofre = { arma: COFRES.arma.primera, companeros: COFRES.companeros.primera };

  const evento = (t, datos) => s.eventos.push({ ...datos, t });
  const arma = () => ARMAS[s.nivel];
  const danoArma = () => arma().dano * ARMA_EXTRA ** s.extra;

  function nuevaOleada() {
    s.oleada++;
    const n = s.oleada, total = Math.min(OLEADAS.cantidadMaxima, Math.round(OLEADAS.cantidad + OLEADAS.cantidadMas * (n - 1)));
    const paso = Math.min(0.75, (OLEADAS.duracion - 4) / total);
    for (let i = 0; i < total; i++) {
      const r = azar.n();
      const tipo = n >= 4 && r < 0.16 ? 'gordo' : n >= 2 && r < 0.5 ? 'blindado' : 'comun';
      cola.push({ t: s.tiempo + i * paso, tipo, x: azar.entre(-0.33, 0.33) });
    }
    if (n % OLEADAS.jefeCada === 0) cola.push({ t: s.tiempo + 2, tipo: 'jefe', x: 0 });
    else if (n % OLEADAS.bolaCada === 0) cola.push({ t: s.tiempo + 3, tipo: 'bola', x: 0 });
    evento('oleada', { n, jefe: n % OLEADAS.jefeCada === 0 });
  }

  function sacarEnemigo({ tipo, x }) {
    const e = ENEMIGOS[tipo], vida = Math.ceil(e.vida * OLEADAS.crecimiento ** (s.oleada - 1));
    s.enemigos.push({ tipo, n: cuenta++, mundo: s.mundo, x, z: LARGO, vida, total: vida, radio: e.radio, golpe: 0, fase: azar.n() * 6 });
  }

  function sacarCofre(clase) {
    const c = COFRES[clase], n = Math.max(1, s.oleada);
    const cuantos = clase === 'companeros' && n >= c.dobleDesde ? 2 : 1;
    const vida = Math.ceil(c.vida * cuantos ** 0.6 * c.crecimiento ** (n - 1));
    s.cofres.push({ clase, cuantos, x: clase === 'arma' ? -1 : 1, z: LARGO, vida, total: vida, radio: COFRES.radio, golpe: 0 });
    sigCofre[clase] = s.tiempo + c.cada;
  }

  function disparar(x, z, dano, deHeroe) {
    const a = arma();
    for (let i = 0; i < a.tiros; i++) {
      const d = libres.pop() || { tocados: [] };
      d.x = x + (i - (a.tiros - 1) / 2) * 0.13; d.z = z; d.dano = dano; d.quedan = a.atraviesa;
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
    s.puntos += ENEMIGOS[e.tipo].puntos;
    evento('muere', { x: e.x, z: e.z, tipo: e.tipo, e });
    if (e.tipo === 'jefe') avanzar();
  }
  /** Se fue el jefe: empieza el mundo siguiente. */
  function avanzar() { s.mundo = (s.mundo + 1) % MUNDOS.length; evento('mundo', { n: s.mundo }); }

  function recibir(e) {
    if (gracia > 0 && e.tipo !== 'jefe' && e.tipo !== 'bola') return;
    gracia = HEROE.gracia;
    let g = ENEMIGOS[e.tipo].golpe;
    const caen = Math.min(g, s.companeros);
    s.companeros -= caen; g -= caen;
    // al héroe le llega como mucho un golpe por enemigo
    if (g > 0) s.vidas--;
    evento('pierde', { x: e.x, caen, heroe: g > 0, e });
    if (s.vidas <= 0) { s.vidas = 0; s.fin = true; evento('fin'); } else if (e.tipo === 'jefe') avanzar();
  }

  s.mover = (dx) => { s.meta = Math.max(-HEROE.limite, Math.min(HEROE.limite, s.meta + dx)); };

  s.paso = (dt) => {
    if (s.fin) return;
    s.tiempo += dt; gracia -= dt;
    s.x += (s.meta - s.x) * Math.min(1, HEROE.rapidez * dt);

    if (s.tiempo >= sigOleada) { nuevaOleada(); sigOleada = s.tiempo + OLEADAS.duracion; }
    for (let i = cola.length - 1; i >= 0; i--) if (s.tiempo >= cola[i].t) sacarEnemigo(cola.splice(i, 1)[0]);
    if (s.tiempo >= sigCofre.arma) sacarCofre('arma');
    if (s.tiempo >= sigCofre.companeros) sacarCofre('companeros');

    recargaHeroe -= dt; recargaGrupo -= dt;
    if (recargaHeroe <= 0) {
      recargaHeroe += 1 / arma().cadencia;
      disparar(s.x, 1, danoArma(), true);
      evento('disparo');
    }
    if (recargaGrupo <= 0) {
      recargaGrupo += 1 / (arma().cadencia * COMPANEROS.cadencia);
      for (let i = 0; i < s.companeros; i++) { const p = puesto(i); disparar(s.x + p.x, p.z + 1, danoArma() * COMPANEROS.dano, false); }
    }

    for (let i = s.disparos.length - 1; i >= 0; i--) {
      const d = s.disparos[i], z = d.z;
      d.z += DISPARO.velocidad * dt;
      if (tocar(d, z, s.enemigos, vencer) || tocar(d, z, s.cofres, abrir) || d.z > DISPARO.alcance) {
        s.disparos[i] = s.disparos[s.disparos.length - 1]; s.disparos.pop(); libres.push(d);
      }
    }

    const rapidez = 1 + OLEADAS.acelera * (s.oleada - 1);
    for (let i = s.enemigos.length - 1; i >= 0; i--) {
      const e = s.enemigos[i];
      e.golpe -= dt; e.z -= ENEMIGOS[e.tipo].velocidad * rapidez * dt;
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
