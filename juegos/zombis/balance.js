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
export const NIVEL_ARMA = 5;
export const ARMAS = {
  nieve: {
    nombre: 'Lanzanieves', icono: '❄️', texto: 'Bolas de nieve al zombi más cercano.', precio: 0,
    base: { dano: 7, cada: 0.62, tiros: 1, atraviesa: 0, velocidad: 270, radio: 6 },
    niveles: [{ txt: '+1 bola', tiros: 1 }, { txt: 'Más daño', dano: 4 }, { txt: '+1 bola', tiros: 1 }, { txt: 'Atraviesan a un zombi y pegan más', atraviesa: 1, dano: 3 }],
    evo: { con: 'cadencia', nombre: 'Avalancha', txt: 'Cinco bolas gigantes que congelan', tiros: 2, atraviesa: 2, radio: 4, dano: 5, frio: 1 }
  },
  palomitas: {
    nombre: 'Escopeta de palomitas', icono: '🍿', texto: 'Ráfaga corta y ancha. Mejor de cerca.', precio: 0,
    base: { dano: 5, cada: 1.05, tiros: 5, atraviesa: 0, velocidad: 300, radio: 5 },
    niveles: [{ txt: '+2 palomitas', tiros: 2 }, { txt: 'Más daño', dano: 3 }, { txt: 'Atraviesan a un zombi', atraviesa: 1 }, { txt: '+2 palomitas y recarga más rápido', tiros: 2, cada: -0.2 }],
    evo: { con: 'fuerza', nombre: 'Función de medianoche', txt: 'Palomitas hacia todos lados', tiros: 9, dano: 4, atraviesa: 1, todo: 1 }
  },
  sarten: {
    nombre: 'Sartén giratoria', icono: '🍳', texto: 'Da vueltas a tu alrededor y empuja.', precio: 0,
    base: { dano: 9, tiros: 2, distancia: 52, giro: 3.1, radio: 13 },
    niveles: [{ txt: 'Más daño', dano: 5 }, { txt: '+1 sartén', tiros: 1 }, { txt: 'Gira más rápido y más lejos', giro: 0.7, distancia: 10 }, { txt: '+1 sartén y más daño', tiros: 1, dano: 5 }],
    evo: { con: 'velocidad', nombre: 'Cocina infernal', txt: 'Seis sartenes al rojo vivo', tiros: 2, dano: 12, giro: 0.8, distancia: 8 }
  },
  calcetines: {
    nombre: 'Calcetines apestosos', icono: '🧦', texto: 'Una nube que daña y frena a los que se acercan.', precio: 80,
    base: { dano: 3.2, cada: 0.45, area: 50 },
    niveles: [{ txt: 'Nube más grande', area: 10 }, { txt: 'Más daño', dano: 2 }, { txt: 'Nube más grande', area: 12 }, { txt: 'Mucho más daño', dano: 3 }],
    evo: { con: 'curitas', nombre: 'Arma biológica', txt: 'Nube enorme que también te cura', area: 24, dano: 5, cura: 0.12 }
  },
  refresco: {
    nombre: 'Cohete de refresco', icono: '🥤', texto: 'Vuela hacia la horda y explota.', precio: 120,
    base: { dano: 17, cada: 1.9, tiros: 1, velocidad: 210, area: 46, radio: 7 },
    niveles: [{ txt: 'Más daño', dano: 9 }, { txt: '+1 cohete', tiros: 1 }, { txt: 'Explosión más grande', area: 14 }, { txt: '+1 cohete y más daño', tiros: 1, dano: 9 }],
    evo: { con: 'area', nombre: 'Refresco nuclear', txt: 'Explosiones gigantes', area: 34, dano: 22 }
  },
  pizza: {
    nombre: 'Pizza bumerán', icono: '🍕', texto: 'Atraviesa todo, y vuelve.', precio: 160,
    base: { dano: 8, cada: 1.5, tiros: 1, velocidad: 250, radio: 12 },
    niveles: [{ txt: 'Más daño', dano: 5 }, { txt: '+1 pizza', tiros: 1 }, { txt: 'Más grande', radio: 4 }, { txt: '+1 pizza y más daño', tiros: 1, dano: 5 }],
    evo: { con: 'vida', nombre: 'Familiar con todo', txt: 'Pizzas enormes en seis direcciones', tiros: 3, radio: 7, dano: 8, todo: 1 }
  },
  gato: {
    nombre: 'Gato con láser', icono: '🐱', texto: 'Dispara por los ojos. El rayo salta entre zombis.', precio: 220,
    base: { dano: 10, cada: 1.15, tiros: 1, saltos: 2 },
    niveles: [{ txt: '+1 salto', saltos: 1 }, { txt: 'Más daño', dano: 6 }, { txt: '+1 rayo', tiros: 1 }, { txt: '+2 saltos y más daño', saltos: 2, dano: 6 }],
    evo: { con: 'suerte', nombre: 'Gato del apocalipsis', txt: 'Rayos sin control', tiros: 2, saltos: 3, dano: 10, cada: -0.3 }
  }
};

export const NIVEL_STAT = 5;
export const STATS = {
  fuerza:    { nombre: 'Proteína vencida', icono: '💪', texto: '+12 % de daño', suma: 0.12 },
  cadencia:  { nombre: 'Soda triple azúcar', icono: '⚡', texto: 'Armas 9 % más rápidas', suma: 0.09 },
  vida:      { nombre: 'Panza llena', icono: '❤️', texto: '+20 de vida máxima', suma: 20 },
  velocidad: { nombre: 'Zapatillas turbo', icono: '👟', texto: '+8 % de velocidad', suma: 0.08 },
  iman:      { nombre: 'Imán de nevera', icono: '🧲', texto: 'Recoges desde 35 % más lejos', suma: 0.35 },
  area:      { nombre: 'Megáfono', icono: '📣', texto: '+10 % de alcance y tamaño', suma: 0.1 },
  suerte:    { nombre: 'Moneda trucada', icono: '🍀', texto: '+7 % de golpes dobles', suma: 0.07 },
  curitas:   { nombre: 'Curitas usadas', icono: '🩹', texto: 'Recuperas 0,5 de vida por segundo', suma: 0.5 }
};

// Mejoras permanentes que se compran con monedas entre partidas.
export const TALLER = {
  vida:      { nombre: 'Desayuno', icono: '🥞', texto: '+8 de vida máxima', suma: 8, precio: 25, max: 5 },
  fuerza:    { nombre: 'Gimnasio', icono: '🏋️', texto: '+5 % de daño', suma: 0.05, precio: 35, max: 5 },
  velocidad: { nombre: 'Trotar', icono: '🏃', texto: '+3 % de velocidad', suma: 0.03, precio: 25, max: 5 },
  iman:      { nombre: 'Bolsillos', icono: '🧲', texto: 'Recoges desde 12 % más lejos', suma: 0.12, precio: 20, max: 5 },
  codicia:   { nombre: 'Alcancía', icono: '🐷', texto: '+10 % de monedas', suma: 0.1, precio: 30, max: 5 },
  revivir:   { nombre: 'Segunda oportunidad', icono: '👻', texto: 'Revives una vez por partida', suma: 1, precio: 300, max: 1 }
};
export const precioTaller = (id, nivel) => TALLER[id].precio * (nivel + 1);

// desde: segundo en que empieza a aparecer. peso: qué tan seguido sale frente a los demás.
export const ZOMBIS = {
  comun:    { vida: 7,  velocidad: 36, golpe: 9,  radio: 11, xp: 1, desde: 0,   peso: 10 },
  corredor: { vida: 5,  velocidad: 68, golpe: 7,  radio: 10, xp: 1, desde: 45,  peso: 4 },
  gordo:    { vida: 42, velocidad: 27, golpe: 18, radio: 18, xp: 5, desde: 95,  peso: 2, firme: 0.35 },
  escupe:   { vida: 18, velocidad: 32, golpe: 8,  radio: 11, xp: 2, desde: 150, peso: 2, dispara: 3.2, dano: 10 },
  gallina:  { vida: 3,  velocidad: 125, golpe: 6, radio: 8,  xp: 1, recta: true },
  director: { vida: 420,  velocidad: 40, golpe: 22, radio: 28, xp: 0, jefe: 'El Director', firme: 0.05, embiste: 4 },
  cartero:  { vida: 950, velocidad: 38, golpe: 24, radio: 28, xp: 0, jefe: 'El Cartero Eterno', firme: 0.05, abanico: 2.6, dano: 13 },
  muneco:   { vida: 1900, velocidad: 34, golpe: 30, radio: 38, xp: 0, jefe: 'El Muñeco Abominable', firme: 0, embiste: 5.5, abanico: 3.4, ronda: true, dano: 15 }
};

export const HORDA = {
  maximo: 240,          // zombis a la vez
  minimo: 7,            // si hay menos, llegan de inmediato
  minimoPorMinuto: 9,
  cada: 1.05,           // segundos entre grupos al empezar
  cadaMin: 0.5,
  grupo: 1.4, grupoPorMinuto: 0.36,
  vidaPorMinuto: 0.22,  // la vida se multiplica por 1 + a·min + b·min²
  vidaPorMinuto2: 0.045,
  golpePorMinuto: 0.07,
  cerco: { primero: 70, cada: 75, cantidad: 16, porMinuto: 4 },
  estampida: { primero: 105, cada: 60, cantidad: 12, porMinuto: 2 }
};
export const JEFES = [{ t: 150, tipo: 'director' }, { t: 300, tipo: 'cartero' }, { t: 450, tipo: 'muneco', final: true }];
export const SIN_FIN = { jefeCada: 90, dureza: 1.35 }; // después de ganar

export const BOTIN = {
  moneda: 0.035, sopa: 0.006, iman: 0.0018, // probabilidad por zombi
  cura: 25, monedasJefe: 20, nivelesJefe: 2, monedasPorMinuto: 4, premioFinal: 80,
  maximo: 150           // cosas en el suelo; de ahí en más la experiencia se junta en las que ya están
};
