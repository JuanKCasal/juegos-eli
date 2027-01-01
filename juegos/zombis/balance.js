// Todos los números del juego. Distancias en unidades de mundo: la pantalla muestra VISTA de ancho.
// Tras cambiar algo: `node pruebas/zombis.mjs` muestra cuánto duran distintos estilos de juego.
export const VISTA = 380;

export const JUGADOR = {
  vida: 100, velocidad: 92, radio: 11, iman: 48,
  gracia: 0.4,          // segundos sin recibir otro golpe
  critico: 0.05,        // probabilidad de golpe doble
  maxArmas: 4, maxStats: 4, cambios: 2
};

/** Experiencia para pasar del nivel n al siguiente. */
export const xpPara = (n) => Math.round(4 + n * 2.6 + n * n * 0.3);

// base: valores del nivel 1. niveles: lo que suma cada nivel siguiente. evo: forma final, pide tener la estadística `con`.
// par: lo que suma al arma cada nivel de esa misma estadística, desde el primero y también ya evolucionada.
export const NIVEL_ARMA = 5;
export const ARMAS = {
  nieve: {
    nombre: 'Tirachinas de chatarra', texto: 'Tuercas al zombi más cercano.', precio: 0,
    base: { dano: 7, cada: 0.62, tiros: 1, atraviesa: 0, velocidad: 270, radio: 6 },
    niveles: [{ txt: '+1 tuerca', tiros: 1 }, { txt: 'Más daño', dano: 4 }, { txt: '+1 tuerca', tiros: 1 }, { txt: 'Atraviesan a un zombi y pegan más', atraviesa: 1, dano: 3 }],
    par: { txt: 'las tuercas rebotan a otro zombi', rebote: 1 },
    evo: { con: 'cadencia', nombre: 'Lluvia de chatarra', txt: 'Cinco tuercas gigantes que aturden', tiros: 2, atraviesa: 2, radio: 4, dano: 5, frio: 1 }
  },
  palomitas: {
    nombre: 'Escopeta de palomitas', texto: 'Ráfaga corta y ancha. Mejor de cerca.', precio: 0,
    base: { dano: 5, cada: 1.05, tiros: 5, atraviesa: 0, velocidad: 300, radio: 5 },
    niveles: [{ txt: '+2 palomitas', tiros: 2 }, { txt: 'Más daño', dano: 3 }, { txt: 'Atraviesan a un zombi', atraviesa: 1 }, { txt: '+2 palomitas y recarga más rápido', tiros: 2, cada: -0.2 }],
    par: { txt: '+1 palomita por disparo', tiros: 1 },
    evo: { con: 'fuerza', nombre: 'Función de medianoche', txt: 'Palomitas hacia todos lados', tiros: 9, dano: 4, atraviesa: 1, todo: 1 }
  },
  sarten: {
    nombre: 'Sartén giratoria', texto: 'Da vueltas a tu alrededor y empuja.', precio: 0,
    base: { dano: 9, tiros: 2, distancia: 52, giro: 3.1, radio: 13 },
    niveles: [{ txt: 'Más daño', dano: 5 }, { txt: '+1 sartén', tiros: 1 }, { txt: 'Gira más rápido y más lejos', giro: 0.7, distancia: 10 }, { txt: '+1 sartén y más daño', tiros: 1, dano: 5 }],
    par: { txt: 'gira más rápido, más lejos y crece', giro: 0.35, distancia: 3, radio: 1 },
    evo: { con: 'velocidad', nombre: 'Cocina infernal', txt: 'Seis sartenes al rojo vivo', tiros: 2, dano: 12, giro: 0.8, distancia: 8 }
  },
  calcetines: {
    nombre: 'Calcetines apestosos', texto: 'Una nube que daña y frena a los que se acercan.', precio: 80,
    base: { dano: 4.2, cada: 0.45, area: 60 },
    niveles: [{ txt: 'Nube más grande', area: 10 }, { txt: 'Más daño', dano: 2 }, { txt: 'Nube más grande', area: 12 }, { txt: 'Mucho más daño', dano: 3 }],
    par: { txt: 'la nube pega más y te cura', dano: 0.5, cura: 0.015 },
    evo: { con: 'curitas', nombre: 'Arma biológica', txt: 'Nube enorme que también te cura', area: 24, dano: 5, cura: 0.12 }
  },
  refresco: {
    nombre: 'Cohete de refresco', texto: 'Vuela hacia la horda y explota.', precio: 120,
    base: { dano: 17, cada: 1.9, tiros: 1, velocidad: 210, area: 46, radio: 7 },
    niveles: [{ txt: 'Más daño', dano: 9 }, { txt: '+1 cohete', tiros: 1 }, { txt: 'Explosión más grande', area: 14 }, { txt: '+1 cohete y más daño', tiros: 1, dano: 9 }],
    par: { txt: 'explosión más grande y fuerte', area: 3, dano: 1 },
    evo: { con: 'area', nombre: 'Refresco nuclear', txt: 'Explosiones gigantes', area: 34, dano: 22 }
  },
  pizza: {
    nombre: 'Pizza bumerán', texto: 'Atraviesa todo, y vuelve.', precio: 160,
    base: { dano: 8, cada: 1.5, tiros: 1, velocidad: 250, radio: 12 },
    niveles: [{ txt: 'Más daño', dano: 5 }, { txt: '+1 pizza', tiros: 1 }, { txt: 'Más grande', radio: 4 }, { txt: '+1 pizza y más daño', tiros: 1, dano: 5 }],
    par: { txt: 'pizza más grande y fuerte', radio: 1.5, dano: 1 },
    evo: { con: 'vida', nombre: 'Familiar con todo', txt: 'Pizzas enormes en seis direcciones', tiros: 3, radio: 7, dano: 8, todo: 1 }
  },
  gato: {
    nombre: 'Gato con láser', texto: 'Dispara por los ojos. El rayo salta entre zombis.', precio: 220,
    base: { dano: 10, cada: 1.15, tiros: 1, saltos: 2 },
    niveles: [{ txt: '+1 salto', saltos: 1 }, { txt: 'Más daño', dano: 6 }, { txt: '+1 rayo', tiros: 1 }, { txt: '+2 saltos y más daño', saltos: 2, dano: 6 }],
    par: { txt: 'el rayo salta a otro zombi más', saltos: 1 },
    evo: { con: 'suerte', nombre: 'Gato del apocalipsis', txt: 'Rayos sin control', tiros: 2, saltos: 3, dano: 10, cada: -0.3 }
  }
};

export const NIVEL_STAT = 5; // al llegar aquí cada una da además su `premio`; los números, en PREMIOS
export const STATS = {
  fuerza:    { nombre: 'Proteína vencida', texto: '+12 % de daño', suma: 0.12,
    premio: { nombre: 'Reventón', texto: '1 de cada 4 zombis que caen revienta y golpea a los de al lado' } },
  cadencia:  { nombre: 'Soda triple azúcar', texto: 'Armas 9 % más rápidas', suma: 0.09,
    premio: { nombre: 'Doble burbuja', texto: '1 de cada 5 disparos sale doble' } },
  vida:      { nombre: 'Panza llena', texto: '+20 de vida máxima', suma: 20,
    premio: { nombre: 'Coraza de grasa', texto: 'cada 15 segundos bloqueas un golpe' } },
  velocidad: { nombre: 'Zapatillas turbo', texto: '+8 % de velocidad', suma: 0.08,
    premio: { nombre: 'Suelas ardientes', texto: 'al correr dejas un rastro de fuego' } },
  iman:      { nombre: 'Imán de nevera', texto: 'Recoges desde 35 % más lejos', suma: 0.35,
    premio: { nombre: 'Tirón', texto: 'cada 15 segundos atraes todo lo que se ve' } },
  area:      { nombre: 'Megáfono', texto: '+10 % de alcance y tamaño', suma: 0.1,
    premio: { nombre: 'Grito', texto: 'cada 7 segundos empujas a los que te rodean' } },
  suerte:    { nombre: 'Moneda trucada', texto: '+7 % de golpes dobles', suma: 0.07,
    premio: { nombre: 'Golpe triple', texto: 'los golpes dobles ahora son triples' } },
  curitas:   { nombre: 'Curitas usadas', texto: 'Recuperas 0,5 de vida por segundo', suma: 0.5,
    premio: { nombre: 'Vendaje de emergencia', texto: 'si te queda poca vida recuperas 35 %, cada 45 segundos' } }
};

// Premios del nivel máximo. parte: fracción de la vida del zombi que revienta. cada, espera: segundos.
export const PREMIOS = {
  fuerza: { prob: 0.25, radio: 42, parte: 0.5 },
  cadencia: { prob: 0.2, espera: 0.13 },
  vida: { cada: 15 },
  velocidad: { cada: 0.17, dura: 1.5, radio: 15, dano: 6, pulso: 0.4 },
  iman: { cada: 15 },
  area: { cada: 7, radio: 92, dano: 10, empuje: 420 },
  suerte: { golpe: 3 },
  curitas: { bajo: 0.3, parte: 0.35, cada: 45 }
};

// Mejoras permanentes que se compran con monedas entre partidas.
export const TALLER = {
  vida:      { nombre: 'Desayuno', texto: '+8 de vida máxima', suma: 8, precio: 25, max: 5 },
  fuerza:    { nombre: 'Gimnasio', texto: '+5 % de daño', suma: 0.05, precio: 35, max: 5 },
  velocidad: { nombre: 'Trotar', texto: '+3 % de velocidad', suma: 0.03, precio: 25, max: 5 },
  iman:      { nombre: 'Bolsillos', texto: 'Recoges desde 12 % más lejos', suma: 0.12, precio: 20, max: 5 },
  codicia:   { nombre: 'Alcancía', texto: '+10 % de monedas', suma: 0.1, precio: 30, max: 5 },
  cadencia:  { nombre: 'Café recalentado', texto: 'Armas 4 % más rápidas', suma: 0.04, precio: 45, max: 5 },
  armadura:  { nombre: 'Casco de cartón', texto: 'Recibes 4 % menos de daño', suma: 0.04, precio: 45, max: 5 },
  suerte:    { nombre: 'Trébol mutante', texto: '+2 % de golpes dobles', suma: 0.02, precio: 30, max: 5 },
  curitas:   { nombre: 'Botiquín', texto: 'Recuperas 0,15 de vida por segundo', suma: 0.15, precio: 35, max: 5 },
  saber:     { nombre: 'Apuntes prestados', texto: '+4 % de experiencia', suma: 0.04, precio: 40, max: 5 },
  cambios:   { nombre: 'Dado extra', texto: '+1 cambio de opciones por partida', suma: 1, precio: 60, max: 3 },
  madrugar:  { nombre: 'Madrugar', texto: 'Empiezas la partida con una mejora más para elegir', suma: 1, precio: 150, max: 2 },
  revivir:   { nombre: 'Segunda oportunidad', texto: 'Revives una vez por partida', suma: 1, precio: 300, max: 1 }
};
// Nivel inicial de cada arma: cada compra hace que aparezca un nivel más arriba, sea la inicial o una que salga en la partida.
export const PRECIO_NIVEL = [70, 180, 400];
export const precioTaller = (id, nivel) => TALLER[id].precio * (nivel + 1);

// desde: segundo en que empieza a aparecer. peso: qué tan seguido sale frente a los demás.
export const ZOMBIS = {
  comun:    { vida: 7,  velocidad: 36, golpe: 9,  radio: 11, xp: 1, desde: 0,   peso: 10 },
  corredor: { vida: 5,  velocidad: 68, golpe: 7,  radio: 10, xp: 1, desde: 45,  peso: 4 },
  gordo:    { vida: 42, velocidad: 27, golpe: 18, radio: 18, xp: 5, desde: 95,  peso: 2, firme: 0.35 },
  escupe:   { vida: 18, velocidad: 32, golpe: 8,  radio: 11, xp: 2, desde: 150, peso: 2, dispara: 3.2, dano: 10 },
  gallina:  { vida: 3,  velocidad: 125, golpe: 6, radio: 8,  xp: 1, recta: true },
  blindado: { vida: 26, velocidad: 31, golpe: 13, radio: 12, xp: 3, firme: 0.12 },
  bomba:    { vida: 12, velocidad: 46, golpe: 10, radio: 12, xp: 2, estalla: { radio: 44, dano: 15, espera: 0.75 } },
  // Jefes. embiste, abanico, lluvia, invoca: segundos entre un ataque y otro. tiros: proyectiles por abanico (ronda: hacia todos lados).
  director: { vida: 420,  velocidad: 40, golpe: 22, radio: 28, xp: 0, jefe: 'El Director', firme: 0.05, embiste: 4 },
  basuron:  { vida: 1250, velocidad: 34, golpe: 28, radio: 38, xp: 0, jefe: 'El Basurón Supremo', firme: 0, embiste: 5.5, abanico: 3.4, tiros: 12, ronda: true, dano: 14 },
  cartero:  { vida: 620, velocidad: 38, golpe: 22, radio: 28, xp: 0, jefe: 'El Cartero Eterno', firme: 0.05, abanico: 2.6, tiros: 5, dano: 12 },
  nevado:   { vida: 1900, velocidad: 33, golpe: 28, radio: 38, xp: 0, jefe: 'El Abominable', firme: 0, embiste: 6, lluvia: 3.6, piedras: 5, radioLluvia: 38, dano: 15 },
  sheriff:  { vida: 1100, velocidad: 42, golpe: 22, radio: 28, xp: 0, jefe: 'La Sheriff Podrida', firme: 0.05, abanico: 1.7, tiros: 3, rapido: 165, invoca: 9, llama: 'gallina', cuantos: 9, dano: 14 },
  cactus:   { vida: 3000, velocidad: 28, golpe: 30, radio: 38, xp: 0, jefe: 'El Cactus Rey', firme: 0, abanico: 2.5, tiros: 16, ronda: true, lluvia: 5, piedras: 4, radioLluvia: 36, invoca: 11, llama: 'comun', cuantos: 7, dano: 16 },
  payaso:   { vida: 1700, velocidad: 46, golpe: 23, radio: 28, xp: 0, jefe: 'El Payaso Sin Gracia', firme: 0.05, embiste: 3.6, lluvia: 3.2, piedras: 4, radioLluvia: 38, dano: 18 },
  peluche:  { vida: 4200, velocidad: 36, golpe: 32, radio: 38, xp: 0, jefe: 'Don Peluche', firme: 0, embiste: 4.2, abanico: 4, tiros: 14, ronda: true, invoca: 9, llama: 'corredor', cuantos: 8, dano: 19 },
  chef:     { vida: 2400, velocidad: 42, golpe: 24, radio: 28, xp: 0, jefe: 'El Chef Infernal', firme: 0.05, abanico: 2.1, tiros: 7, lluvia: 4, piedras: 5, radioLluvia: 38, dano: 20 },
  dragon:   { vida: 6500, velocidad: 38, golpe: 34, radio: 40, xp: 0, jefe: 'El Dragón de Ultratumba', firme: 0, embiste: 5, abanico: 2.6, tiros: 9, rapido: 140, lluvia: 3.8, piedras: 7, radioLluvia: 40, dano: 22 }
};

export const HORDA = {
  maximo: 240,          // zombis a la vez
  minimo: 7,            // si hay menos, llegan de inmediato
  minimoPorMinuto: 9,
  cada: 1.05,           // segundos entre grupos al empezar
  cadaMin: 0.5,
  grupo: 1.4, grupoPorMinuto: 0.36,
  vidaPorMinuto: 0.3,   // la vida se multiplica por 1 + a·min + b·min²
  vidaPorMinuto2: 0.07,
  golpePorMinuto: 0.07,
  cerco: { primero: 70, cada: 75, cantidad: 16, porMinuto: 4 },
  estampida: { primero: 105, cada: 60, cantidad: 12, porMinuto: 2 }
};
/* Mundos, en orden. Cada uno se abre al vencer al jefe del anterior. El primero conserva la dificultad original.
   vida, golpe, velocidad, grupo: multiplican a la horda. crece: cuánto más rápido se endurece con los minutos. mas: enemigos propios (desde qué segundo y qué tan seguido).
   peligro: caen cosas del cielo cada tantos segundos. Su aspecto está en `mundos.js`. */
const MINI = 150, JEFE = 300; // segundos en que llegan el minijefe y el jefe
const jefes = (mini, jefe) => [{ t: MINI, tipo: mini }, { t: JEFE, tipo: jefe, final: true }];
export const MUNDOS = [
  { id: 'ciudad', nombre: 'Ciudad en ruinas', jefes: jefes('director', 'basuron'), vida: 1, crece: 1, golpe: 1, velocidad: 1, grupo: 1, mas: {} },
  { id: 'nieve', nombre: 'Pueblo congelado', jefes: jefes('cartero', 'nevado'), vida: 1.45, crece: 1.2, golpe: 1.15, velocidad: 1.02, grupo: 1.08, mas: { blindado: { desde: 60, peso: 2 } } },
  { id: 'desierto', nombre: 'Desierto del olvido', jefes: jefes('sheriff', 'cactus'), vida: 1.9, crece: 1.8, golpe: 1.5, velocidad: 1.06, grupo: 1.2, mas: { bomba: { desde: 40, peso: 2.5 } } },
  { id: 'feria', nombre: 'Feria embrujada', jefes: jefes('payaso', 'peluche'), vida: 2.5, crece: 2.5, golpe: 1.9, velocidad: 1.1, grupo: 1.3, mas: { bomba: { desde: 30, peso: 2.5 }, blindado: { desde: 60, peso: 2 } } },
  { id: 'volcan', nombre: 'Volcán del fin', jefes: jefes('chef', 'dragon'), vida: 3.2, crece: 3.3, golpe: 2.4, velocidad: 1.14, grupo: 1.4, mas: { bomba: { desde: 20, peso: 3 }, blindado: { desde: 40, peso: 3 } }, peligro: { desde: 50, cada: 7, piedras: 4, radio: 36, dano: 14 } }
];
// Modo pesadilla: opcional, en mundos ya vencidos. Un juego de multiplicadores por mundo, sobre los de MUNDOS:
// vida, golpe, velocidad y grupo de la horda, y vida de los jefes. Pensado para quien ya tiene el taller completo.
export const PESADILLA = {
  monedas: 1.5,
  mundos: [
    { vida: 16, golpe: 6, velocidad: 1.25, grupo: 1.5, jefe: 14 },
    { vida: 10.5, golpe: 4, velocidad: 1.2, grupo: 1.5, jefe: 7.5 },
    { vida: 6, golpe: 2.8, velocidad: 1.15, grupo: 1.3, jefe: 4.6 },
    { vida: 4.7, golpe: 2.4, velocidad: 1.15, grupo: 1.3, jefe: 3.5 },
    { vida: 1.75, golpe: 1.35, velocidad: 1.1, grupo: 1.2, jefe: 1.6 }
  ]
};
export const SIN_FIN = { jefeCada: 90, dureza: 1.35 }; // después de ganar

export const BOTIN = {
  moneda: 0.035, sopa: 0.006, iman: 0.0018, // probabilidad por zombi
  cura: 25, monedasPorMinuto: 4, // por cada minuto jugado, se gane, se pierda o se termine antes
  // vale para los premios, las monedas sueltas y las que da el tiempo: por mundo se suma otra vez `porMundo` de la cantidad. primera: solo la primera vez que se vence al jefe de ese mundo.
  mini: { monedas: 30, niveles: 2 }, jefe: { monedas: 120, niveles: 3 }, primera: 150, porMundo: 0.5,
  maximo: 150           // cosas en el suelo; de ahí en más la experiencia se junta en las que ya están
};
/** Monedas de un premio según el mundo (0 es el primero). */
export const premio = (base, mundo) => Math.round(base * (1 + BOTIN.porMundo * mundo));
