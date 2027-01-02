// Todos los números de «Bastión». Alcances y radios en casillas; velocidades en casillas por segundo.
export const NIVEL_RAMA = 5, NIVEL_MAX = 8;

/* ---------- Torres ----------
   Del nivel 1 al 5 todas crecen igual; al pasar del 5 se elige una de tres ramas, que sigue hasta el 8.
   El nivel 8 agrega la maestría de la rama. */
export const TORRES = {
  arqueros: {
    nombre: 'Arqueros', costo: 70, dano: 10, cad: 1.25, alcance: 2.4, tipo: 'físico', aire: true, icono: 'bow-arrow',
    texto: 'Disparo rápido a un enemigo. Alcanza a los que vuelan.',
    ramas: {
      fuego: { nombre: 'Flechas de fuego', icono: 'flaming-arrow', color: '#ff7a2e', texto: 'Queman durante 3 s.', maestria: 'Quien muere ardiendo explota.' },
      hielo: { nombre: 'Flechas de hielo', icono: 'frozen-arrow', color: '#7fd8ff', texto: 'Cada impacto frena al blanco y a los que tiene al lado.', maestria: 'Uno de cada seis impactos congela.' },
      veneno: { nombre: 'Flechas de veneno', icono: 'poison-bottle', color: '#9be34a', texto: 'El veneno se acumula hasta 6 veces e ignora la armadura.', maestria: 'Al morir, contagia a los cercanos.' }
    }
  },
  catapulta: {
    nombre: 'Catapulta', costo: 120, dano: 27, cad: 0.42, alcance: 2.9, radio: 0.8, tipo: 'físico', aire: false, icono: 'catapult',
    texto: 'Roca que daña a todo un grupo. No alcanza a los que vuelan.',
    ramas: {
      brea: { nombre: 'Brea ardiente', icono: 'small-fire', color: '#ff7a2e', texto: 'Deja el suelo en llamas 4 s.', maestria: 'La brea también frena.' },
      metralla: { nombre: 'Metralla', icono: 'fragmented-meteor', color: '#ffcf4a', texto: 'La roca se parte en trozos que golpean alrededor.', maestria: 'El doble de trozos.' },
      sismica: { nombre: 'Roca sísmica', icono: 'earth-crack', color: '#c79a63', texto: 'El impacto aturde.', maestria: 'También quiebra la armadura.' }
    }
  },
  magos: {
    nombre: 'Magos', costo: 110, dano: 25, cad: 0.66, alcance: 2.2, tipo: 'mágico', aire: true, icono: 'wizard-staff',
    texto: 'Daño mágico: atraviesa las armaduras.',
    ramas: {
      rayo: { nombre: 'Tormenta', icono: 'lightning-arc', color: '#8fd0ff', texto: 'El rayo salta entre enemigos.', maestria: 'Cada salto aturde un instante.' },
      arcano: { nombre: 'Foco arcano', icono: 'laser-blast', color: '#d58cff', texto: 'Contra el mismo blanco pega cada vez más fuerte.', maestria: 'Conserva la fuerza al cambiar de blanco.' },
      maldicion: { nombre: 'Maldición', icono: 'cursed-star', color: '#ff6bb0', texto: 'Los malditos reciben más daño de todas las fuentes.', maestria: 'Los malditos dan 50 % más oro.' }
    }
  },
  ballesta: {
    nombre: 'Ballesta', costo: 140, dano: 52, cad: 0.4, alcance: 3.7, tipo: 'físico', aire: true, perfora: 0.5, icono: 'crossbow',
    texto: 'Virote pesado de largo alcance. Ignora media armadura.',
    ramas: {
      lanza: { nombre: 'Virote perforante', icono: 'spears', color: '#dfe7ef', texto: 'Atraviesa a todos los que estén en línea.', maestria: 'Cada enemigo atravesado suma 20 % de daño.' },
      gigantes: { nombre: 'Cazagigantes', icono: 'daemon-skull', color: '#ff5a4a', texto: 'Mucho más daño a jefes, campeones y trolls.', maestria: 'Remata a quien quede bajo 15 % de vida, salvo jefes.' },
      rafaga: { nombre: 'Ráfaga', icono: 'arrow-cluster', color: '#ffcf4a', texto: 'Dispara a tres enemigos a la vez.', maestria: 'Dispara a cinco.' }
    }
  },
  santuario: {
    nombre: 'Santuario', costo: 110, aura: true, icono: 'church',
    texto: 'No ataca: refuerza a las torres de las casillas vecinas.',
    ramas: {
      guerra: { nombre: 'Estandarte de guerra', icono: 'crossed-swords', color: '#ff5a4a', texto: 'Mucho más daño para las torres cercanas.', maestria: '15 % de golpes críticos, con daño doble.' },
      vigia: { nombre: 'Torre vigía', icono: 'eyeball', color: '#7fd8ff', texto: 'Más alcance y cadencia para las torres cercanas.', maestria: 'El héroe cercano recarga habilidades un 60 % más rápido.' },
      tesoro: { nombre: 'Diezmo', icono: 'two-coins', color: '#ffcf4a', texto: 'Da oro al terminar cada oleada.', maestria: 'Las bajas cercanas dan 30 % más oro.' }
    }
  }
};
export const PRIORIDADES = ['primero', 'fuerte', 'débil'];
const COSTO = [1.15, 0.7, 0.95, 1.3, 1.75, 2.2, 3.6, 5.6]; // por nivel, sobre el costo base
export const costoNivel = (tipo, nivel, mods = {}) => Math.round(TORRES[tipo].costo * COSTO[nivel - 1] * (1 - (mods.obra || 0)) * (nivel > NIVEL_RAMA ? 1 - (mods.maestria || 0) : 1) / 5) * 5;

/** Números de una torre. `aura`: lo que recibe de los santuarios. `alta`: está sobre una colina. */
export function datosTorre(tipo, nivel, rama, { mods = {}, aura = {}, alta = false } = {}) {
  const b = TORRES[tipo], n = Math.min(nivel, NIVEL_RAMA) - 1, k = Math.max(0, nivel - NIVEL_RAMA), m = nivel >= NIVEL_MAX, d = { tipo, nivel, rama, maestria: m };
  if (b.aura) {
    d.radio = nivel >= 4 ? 2 : 1; d.dano = 0.16 + n * 0.05; d.cad = 0; d.alcance = 0; d.oro = 0;
    if (rama === 'guerra') { d.dano += 0.14 + k * 0.12; d.critico = m ? 0.15 : 0; }
    if (rama === 'vigia') { d.alcance = 0.1 + k * 0.06; d.cad = 0.12 + k * 0.12; d.recarga = m ? 0.6 : 0; }
    if (rama === 'tesoro') { d.oro = 45 + k * 45; d.botin = m ? 0.3 : 0; }
    return d;
  }
  d.dano = b.dano * 1.5 ** n * 1.34 ** k * (1 + (mods[tipo] || 0) + (aura.dano || 0));
  d.cad = b.cad * (1 + n * 0.05) * (1 + (aura.cad || 0)); d.critico = aura.critico || 0;
  d.alcance = (b.alcance + n * 0.1 + k * 0.08) * (1 + (mods.alcance || 0) + (aura.alcance || 0) + (alta ? 0.2 : 0)); d.perfora = b.perfora || 0;
  if (b.radio) d.radio = b.radio + n * 0.05;
  switch (rama) {
    case 'fuego': d.quema = d.dano * (0.5 + k * 0.12); break;
    case 'hielo': d.frena = 0.3 + k * 0.08; d.congela = m ? 1 / 6 : 0; break;
    case 'veneno': d.veneno = d.dano * (0.13 + k * 0.03); d.dano *= 0.8; break;
    case 'brea': d.suelo = d.dano * (0.3 + k * 0.05); break;
    case 'metralla': d.trozos = (2 + k) * (m ? 2 : 1); break;
    case 'sismica': d.aturde = 0.45 + k * 0.15; d.quiebra = m ? 0.15 : 0; break;
    case 'rayo': d.saltos = 2 + k; d.dano *= 0.85; break;
    case 'arcano': d.crece = 0.22 + k * 0.05; d.tope = 2.2 + k * 0.3; break;
    case 'maldicion': d.maldice = 0.16 + k * 0.05; d.radio = 0.7; break;
    case 'lanza': d.atraviesa = true; break;
    case 'gigantes': d.grande = 1.7 + k * 0.25; break;
    case 'rafaga': d.blancos = m ? 5 : 3; d.dano *= 0.62; break;
  }
  return d;
}

/* ---------- Enemigos ---------- */
export const ENEMIGOS = {
  trasgo: { nombre: 'Trasgo', vida: 42, vel: 0.8, oro: 5, peso: 1, golpe: 5, texto: 'Débil, pero viene en grupo.' },
  lobo: { nombre: 'Lobo', vida: 36, vel: 1.35, oro: 5, peso: 1.1, golpe: 7, texto: 'Muy rápido.' },
  orco: { nombre: 'Orco', vida: 115, vel: 0.58, arm: 0.15, oro: 11, peso: 2.5, golpe: 13, texto: 'Resistente y fuerte.' },
  murcielago: { nombre: 'Murciélago', vida: 38, vel: 1, vuela: true, oro: 6, peso: 1.3, texto: 'Vuela: las catapultas no lo alcanzan y el héroe no lo frena.' },
  chaman: { nombre: 'Chamán', vida: 100, vel: 0.55, res: 0.3, oro: 15, peso: 3.2, golpe: 8, cura: 0.07, texto: 'Cura a los que lo rodean.' },
  esqueleto: { nombre: 'Esqueleto', vida: 66, vel: 0.68, arm: 0.1, res: 0.15, oro: 7, peso: 1.6, golpe: 9, texto: 'El nigromante los levanta del suelo.' },
  espectro: { nombre: 'Espectro', vida: 85, vel: 0.78, arm: 0.65, oro: 11, peso: 2.6, golpe: 11, texto: 'Las armas casi no lo tocan: usa magia.' },
  caballero: { nombre: 'Caballero caído', vida: 195, vel: 0.5, arm: 0.55, oro: 19, peso: 4.8, golpe: 20, texto: 'Armadura pesada: magia, ballestas o veneno.' },
  gargola: { nombre: 'Gárgola', vida: 140, vel: 0.72, vuela: true, arm: 0.35, oro: 16, peso: 3.8, texto: 'Vuela y tiene piel de piedra.' },
  troll: { nombre: 'Troll', vida: 540, vel: 0.42, arm: 0.1, oro: 36, peso: 10, golpe: 34, cuesta: 2, grande: true, regenera: 0.012, texto: 'Enorme. Se regenera si no lo rematas.' },
  ogro: { nombre: 'Ogro campeón', vida: 1250, vel: 0.38, arm: 0.2, oro: 90, peso: 22, golpe: 42, cuesta: 5, grande: true, campeon: true, texto: 'Campeón: mucha vida y golpes brutales.' },
  negro: { nombre: 'Caballero negro', vida: 1350, vel: 0.44, arm: 0.6, res: 0.1, oro: 110, peso: 26, golpe: 46, cuesta: 5, grande: true, campeon: true, firme: true, texto: 'Campeón acorazado. No se lo puede frenar.' },
  rey: { nombre: 'Rey Trasgo', vida: 3000, vel: 0.4, arm: 0.15, oro: 250, peso: 60, golpe: 40, cuesta: 20, grande: true, jefe: true, poder: 9, texto: 'Jefe: llama a su guardia mientras avanza.' },
  liche: { nombre: 'Nigromante', vida: 3300, vel: 0.4, arm: 0.2, res: 0.35, oro: 320, peso: 70, golpe: 48, cuesta: 20, grande: true, jefe: true, poder: 8, texto: 'Jefe: levanta esqueletos y cura a los suyos.' },
  dragon: { nombre: 'Dragón anciano', vida: 4700, vel: 0.4, arm: 0.3, res: 0.2, oro: 400, peso: 80, golpe: 65, cuesta: 20, grande: true, jefe: true, poder: 7, texto: 'Jefe: su aliento deja fuera de combate a las torres cercanas.' }
};

/* ---------- Héroes ---------- */
export const HEROES = {
  leonor: {
    nombre: 'Leonor', titulo: 'Escudo del reino', texto: 'Se planta en el camino, detiene hasta cuatro enemigos y sus golpes alcanzan a todos los que detiene. Frena a los jefes.', pide: 0,
    vida: 480, dano: 30, cad: 1, alcance: 0.85, vel: 1.9, frena: 4, arm: 0.35, barre: 0.6, tipo: 'físico', cuerpo: true,
    habilidades: [
      { id: 'torbellino', nombre: 'Torbellino', icono: 'spinning-sword', cd: 8, texto: 'Golpea a todos los que la rodean.', dano: 105, radio: 1.35 },
      { id: 'muralla', nombre: 'Muro de escudos', icono: 'shield-echoes', cd: 18, texto: 'Aturde alrededor y es invulnerable 4 s; detiene al doble de enemigos.', dano: 45, radio: 1.5, dura: 4 },
      { id: 'estandarte', nombre: 'Estandarte real', icono: 'rally-the-troops', cd: 36, texto: 'Planta un estandarte: las torres cercanas disparan 60 % más rápido por 12 s.', radio: 3.2, dura: 12, definitiva: true }
    ]
  },
  vega: {
    nombre: 'Vega', titulo: 'Arquera del bosque', texto: 'Dispara de lejos, también a los que vuelan. Aguanta poco.', pide: 3,
    vida: 250, dano: 26, cad: 1.35, alcance: 2.5, vel: 1.9, frena: 1, arm: 0, tipo: 'físico', aire: true,
    habilidades: [
      { id: 'salva', nombre: 'Salva', icono: 'striking-arrows', cd: 9, texto: 'Ocho flechas a los enemigos cercanos.', dano: 40, radio: 3.2 },
      { id: 'zarzas', nombre: 'Zarzas', icono: 'thorny-vine', cd: 16, texto: 'Campo de espinas que frena y daña. Toca dónde.', dano: 20, radio: 1.15, dura: 6, apunta: true },
      { id: 'lluvia', nombre: 'Lluvia de flechas', icono: 'arrows-shield', cd: 38, texto: 'Cubre de flechas una zona grande por 4 s. Toca dónde.', dano: 62, radio: 1.7, dura: 4, apunta: true, definitiva: true }
    ]
  },
  aldric: {
    nombre: 'Aldric', titulo: 'Mago de la corte', texto: 'Magia a distancia que ignora armaduras.', pide: 5,
    vida: 230, dano: 30, cad: 0.9, alcance: 2.3, vel: 1.6, frena: 1, arm: 0, tipo: 'mágico', aire: true,
    habilidades: [
      { id: 'bola', nombre: 'Bola de fuego', icono: 'fireball', cd: 9, texto: 'Explota donde la lances. Toca dónde.', dano: 80, radio: 1.1, apunta: true },
      { id: 'nova', nombre: 'Nova de hielo', icono: 'frozen-orb', cd: 19, texto: 'Congela 2,5 s a los que lo rodean.', dano: 26, radio: 1.9, dura: 2.5 },
      { id: 'tormenta', nombre: 'Tormenta', icono: 'lightning-storm', cd: 42, texto: 'Catorce rayos caen sobre los enemigos de todo el mapa.', dano: 68, golpes: 14, definitiva: true }
    ]
  }
};
export const REVIVE = 14, MEJORA_HEROE = 0.1; // segundos caído; lo que gana por nivel (sube uno por oleada)

/* ---------- Talentos: mejoras permanentes de la cuenta ----------
   Cada estrella ganada da un punto. `tras`: puntos que hay que llevar gastados en esa rama. */
export const TALENTOS = {
  torres: { nombre: 'Torres', lista: [
    { id: 'punteria', nombre: 'Puntería', icono: 'bullseye', max: 5, tras: 0, da: 0.06, texto: 'Arqueros y ballestas: +{} % de daño' },
    { id: 'piedra', nombre: 'Piedra labrada', icono: 'stone-block', max: 5, tras: 0, da: 0.06, texto: 'Catapultas: +{} % de daño' },
    { id: 'saber', nombre: 'Saber arcano', icono: 'spell-book', max: 5, tras: 0, da: 0.06, texto: 'Magos: +{} % de daño' },
    { id: 'canteros', nombre: 'Canteros', icono: 'stone-crafting', max: 4, tras: 4, da: 0.03, texto: 'Construir y mejorar cuesta {} % menos' },
    { id: 'halcon', nombre: 'Ojo de halcón', icono: 'hawk-emblem', max: 3, tras: 7, da: 0.04, texto: 'Todas las torres: +{} % de alcance' },
    { id: 'maestros', nombre: 'Maestros', icono: 'laurel-crown', max: 3, tras: 10, da: 0.08, texto: 'Los niveles 6 a 8 cuestan {} % menos' }
  ] },
  heroe: { nombre: 'Héroe', lista: [
    { id: 'filo', nombre: 'Filo', icono: 'broadsword', max: 5, tras: 0, da: 0.1, texto: '+{} % de daño y de habilidades' },
    { id: 'temple', nombre: 'Temple', icono: 'breastplate', max: 4, tras: 0, da: 0.12, texto: '+{} % de vida' },
    { id: 'botas', nombre: 'Botas ligeras', icono: 'leather-boot', max: 2, tras: 2, da: 0.12, texto: 'Camina {} % más rápido' },
    { id: 'foco', nombre: 'Concentración', icono: 'hourglass', max: 4, tras: 4, da: 0.06, texto: 'Las habilidades recargan {} % antes' },
    { id: 'fenix', nombre: 'Fénix', icono: 'burning-embers', max: 2, tras: 6, da: 0.25, texto: 'Vuelve al combate {} % antes' },
    { id: 'veterano', nombre: 'Veterano', icono: 'rank-3', max: 2, tras: 9, da: 2, entero: true, texto: 'Empieza cada batalla {} niveles más arriba' }
  ] },
  reino: { nombre: 'Reino', lista: [
    { id: 'arcas', nombre: 'Arcas reales', icono: 'open-treasure-chest', max: 5, tras: 0, da: 20, entero: true, texto: 'Empiezas con {} de oro más' },
    { id: 'murallas', nombre: 'Murallas', icono: 'castle', max: 3, tras: 0, da: 2, entero: true, texto: 'El castillo resiste {} golpes más' },
    { id: 'botin', nombre: 'Botín', icono: 'two-coins', max: 4, tras: 3, da: 0.05, texto: 'Cada baja da {} % más oro' },
    { id: 'tributo', nombre: 'Tributo', icono: 'receive-money', max: 3, tras: 5, da: 8, entero: true, texto: '+{} de oro al terminar cada oleada' },
    { id: 'rebajas', nombre: 'Buen trato', icono: 'trade', max: 2, tras: 6, da: 0.15, texto: 'Recuperas {} % más al vender' },
    { id: 'heraldo', nombre: 'Heraldo', icono: 'hunting-horn', max: 2, tras: 8, da: 0.5, texto: '+{} % de oro por adelantar la oleada' }
  ] }
};
export const TALENTO = Object.fromEntries(Object.entries(TALENTOS).flatMap(([rama, r]) => r.lista.map((t) => [t.id, { ...t, rama }])));
/** Talentos comprados ({ id: nivel }) a los números que usa la partida. */
export function mods(tal = {}) {
  const v = (id) => Math.min(TALENTO[id].max, tal[id] || 0) * TALENTO[id].da;
  return {
    arqueros: v('punteria'), ballesta: v('punteria'), catapulta: v('piedra'), magos: v('saber'), obra: v('canteros'), alcance: v('halcon'), maestria: v('maestros'),
    filo: v('filo'), temple: v('temple'), botas: v('botas'), foco: v('foco'), fenix: v('fenix'), veterano: v('veterano'),
    oro: v('arcas'), vidas: v('murallas'), botin: v('botin'), tributo: v('tributo'), venta: 0.7 + v('rebajas'), heraldo: v('heraldo')
  };
}
/* ---------- Desafío heroico ----------
   Se abre al vencer un nivel. Cada nivel del mundo tiene su regla, además de más vida enemiga y la mitad de vidas.
   Da un punto, y dos el del jefe de mundo: con las 45 estrellas suman los 63 puntos que cuestan todos los talentos. */
export const HEROICO = { vida: [1.9, 1.5, 1.25], vidas: 10, reglas: [
  { id: 'marcha', nombre: 'Marcha forzada', icono: 'boot-prints', texto: 'Los enemigos avanzan 20 % más rápido.', vel: 1.2 },
  { id: 'alas', nombre: 'Cielo negro', icono: 'hawk-emblem', texto: 'Cada oleada trae además una bandada que vuela.', bandada: true },
  { id: 'acero', nombre: 'Acero enano', icono: 'breastplate', texto: 'Todos los enemigos llevan armadura.', arm: 0.2 },
  { id: 'ruina', nombre: 'Arcas saqueadas', icono: 'two-coins', texto: 'Empiezas con la mitad del oro.', oro: 0.5 },
  { id: 'gemelos', nombre: 'Dos coronas', icono: 'crown', texto: 'El jefe no viene solo: son dos.', doble: true }
] };
export const puntosHeroico = (orden) => (orden === 4 ? 2 : 1);
export const VIDAS = 20, ENTRE_OLEADAS = 22, ORO_ADELANTO = 2, TRIBUTO = 18; // ORO_ADELANTO: por segundo que se adelanta
export const estrellas = (vidas, total) => (vidas <= 0 ? 0 : vidas >= total * 0.9 ? 3 : vidas >= total * 0.5 ? 2 : 1);
