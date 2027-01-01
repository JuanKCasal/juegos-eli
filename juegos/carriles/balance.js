// Todos los números del juego. Distancias: el ancho de un carril es 1; el largo del puente, LARGO.
// Tras cambiar algo: `node pruebas/balance.mjs` muestra cuánto duran distintos estilos de juego.
export const LARGO = 100;

export const HEROE = {
  vidas: 3,             // golpes que aguanta cuando ya no quedan compañeros
  gracia: 0.45,         // segundos sin recibir otro golpe
  rapidez: 14,          // qué tan rápido sigue al dedo
  teclado: 3.6,         // carriles por segundo con flechas
  arrastre: 1.35,       // cuánto se mueve por cada carril de dedo
  limite: 1.12          // hasta dónde llega a los lados
};

export const COMPANEROS = {
  inicio: 0,
  maximo: 12,
  dano: 0.32,            // parte del daño del arma que hace cada uno
  cadencia: 0.6         // parte de la cadencia del arma
};

// atraviesa: a cuántos objetivos más llega el mismo disparo. bala e icono: figuras de `js/arte/objetos.js`.
export const ARMAS = [
  { nombre: 'Tirachinas de chatarra', dano: 1, cadencia: 4, tiros: 1, atraviesa: 0, color: '#8be9ff', bala: 'nieve', icono: 'nieve' },
  { nombre: 'Escopeta de palomitas', dano: 1.35, cadencia: 5, tiros: 1, atraviesa: 0, color: '#fff3c4', bala: 'palomita', icono: 'palomitas' },
  { nombre: 'Calcetines apestosos', dano: 1.3, cadencia: 5, tiros: 2, atraviesa: 0, color: '#b6ff5e', bala: 'calcetin', icono: 'calcetines' },
  { nombre: 'Pizza bumerán', dano: 2.3, cadencia: 4.4, tiros: 2, atraviesa: 1, color: '#ffc27a', bala: 'pizza', icono: 'pizza' },
  { nombre: 'Cohetes de refresco', dano: 3, cadencia: 5.2, tiros: 2, atraviesa: 2, color: '#ff8a4a', bala: 'refresco', icono: 'refresco' }
];
export const ARMA_EXTRA = 1.12; // con la última arma, cada mejora multiplica el daño

export const DISPARO = { velocidad: 85, alcance: 80, radio: 0.12 };

export const ENEMIGOS = {
  comun:     { vida: 3,   velocidad: 13,  radio: 0.17, golpe: 1, puntos: 10 },
  blindado:  { vida: 8,   velocidad: 10,  radio: 0.19, golpe: 1, puntos: 20 },
  corredor:  { vida: 3,   velocidad: 21,  radio: 0.17, golpe: 1, puntos: 25, zigzag: 0.3 }, // zigzag: cuánto se mueve a los lados
  gordo:     { vida: 18,  velocidad: 7.5, radio: 0.26, golpe: 2, puntos: 40 },
  bola:      { vida: 90,  velocidad: 7,   radio: 0.42, golpe: 3, puntos: 150 },
  jefe:      { vida: 195, velocidad: 5.2, radio: 0.48, golpe: 6, puntos: 500 }
};

export const OLEADAS = {
  primera: 5,           // segundo en que sale la primera: deja tiempo para abrir antes una puerta de armas
  duracion: 12,         // segundos entre oleadas
  crecimiento: 1.22,    // la vida de los enemigos se multiplica por esto en cada oleada
  cantidad: 5.5,          // enemigos de la primera
  cantidadMas: 1.4,     // enemigos que se agregan en cada una
  cantidadMaxima: 40,
  corredoresDesde: 3,   // oleada en que aparecen los corredores
  jefeLlama: 3.2,       // segundos entre los corredores que llama el jefe
  bolaCada: 3,
  jefeCada: 4,
  acelera: 0.04         // velocidad extra por oleada
};

// Lo que cae del cielo sobre el carril del héroe; un círculo rojo avisa. Se esquiva cambiando de lugar.
export const PELIGRO = {
  desde: 3,             // primera oleada con caídas
  cada: 5,              // segundos entre caídas al empezar
  cadaMenos: 0.4,       // segundos que se acortan en cada oleada
  cadaMinimo: 2.5,
  aviso: 1,             // segundos para apartarse en la primera; se acortan en cada oleada, así la habilidad decide el final
  avisoMenos: 0.03, avisoMinimo: 0.68,
  radio: 0.46,
  golpe: 1,             // compañeros que caen
  golpeMasCada: 3,      // cada cuántas oleadas cae uno más
  dobleDesde: 6         // desde esta oleada cae otra al mismo tiempo en un lugar al azar
};

export const COFRES = {
  velocidad: 9,
  radio: 0.36,
  arma:       { vida: 6, crecimiento: 1.2, cada: 13, primera: 0.5 },
  companeros: { vida: 6, crecimiento: 1.22, cada: 11, primera: 6, dobleDesde: 7 }
};

// Al cruzar de mundo salen dos puertas, una a cada lado, con premios distintos. No se rompen: gana la que el héroe cruza.
// max: cuántas veces sirve cada premio en una partida (sin max, mientras haga falta). icono: figura de `js/arte/objetos.js`.
export const ELECCION = {
  ancho: 0.5,           // qué tan cerca del centro de su carril hay que estar
  premios: {
    tiro:      { nombre: 'Un tiro más', icono: 'palomitas', suma: 1, max: 2 },
    cadencia:  { nombre: 'Disparo veloz', icono: 'cadencia', suma: 0.3, max: 3 },
    amigos:    { nombre: 'Amigos fuertes', icono: 't_fuerza', suma: 0.5, max: 3 },
    atraviesa: { nombre: 'Atraviesa más', icono: 'refresco', suma: 1, max: 2 },
    escudo:    { nombre: 'Escudo', icono: 't_armadura' },   // absorbe el próximo golpe; no se junta más de uno
    vida:      { nombre: 'Corazón', icono: 'vida' }         // con los corazones llenos, un amigo
  }
};

// Al irse el jefe, el puente entra al mundo siguiente; tras el último vuelve el primero. Mismo orden que `TEMAS` (js/arte/mundos.js).
// empuja: quién empuja la bola gigante.
export const MUNDOS = [
  { nombre: 'Ciudad en ruinas', jefe: 'basuron', nombreJefe: 'El Basurón Supremo', empuja: 'director' },
  { nombre: 'Pueblo congelado', jefe: 'nevado', nombreJefe: 'El Abominable', empuja: 'cartero' },
  { nombre: 'Desierto del olvido', jefe: 'cactus', nombreJefe: 'El Cactus Rey', empuja: 'sheriff' },
  { nombre: 'Feria embrujada', jefe: 'peluche', nombreJefe: 'Don Peluche', empuja: 'payaso' },
  { nombre: 'Volcán del fin', jefe: 'dragon', nombreJefe: 'El Dragón de Ultratumba', empuja: 'chef' }
];
