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
  dano: 0.4,            // parte del daño del arma que hace cada uno
  cadencia: 0.6         // parte de la cadencia del arma
};

// atraviesa: a cuántos objetivos más llega el mismo disparo
export const ARMAS = [
  { nombre: 'Ballesta', dano: 1, cadencia: 4, tiros: 1, atraviesa: 0, color: '#fff3c4' },
  { nombre: 'Varita de chispas', dano: 1.35, cadencia: 5, tiros: 1, atraviesa: 0, color: '#8be9ff' },
  { nombre: 'Arco doble', dano: 1.3, cadencia: 5, tiros: 2, atraviesa: 0, color: '#b6ff9e' },
  { nombre: 'Hacha giratoria', dano: 2.3, cadencia: 4.4, tiros: 2, atraviesa: 1, color: '#ffc27a' },
  { nombre: 'Bastón de rayos', dano: 3, cadencia: 5.2, tiros: 2, atraviesa: 2, color: '#d9a6ff' }
];
export const ARMA_EXTRA = 1.12; // con la última arma, cada mejora multiplica el daño

export const DISPARO = { velocidad: 85, alcance: 80, radio: 0.12 };

export const ENEMIGOS = {
  duende:    { vida: 3,   velocidad: 13,  radio: 0.17, golpe: 1, puntos: 10 },
  esqueleto: { vida: 8,   velocidad: 10,  radio: 0.19, golpe: 1, puntos: 20 },
  slime:     { vida: 18,  velocidad: 7.5, radio: 0.26, golpe: 2, puntos: 40 },
  bola:      { vida: 90,  velocidad: 7,   radio: 0.42, golpe: 3, puntos: 150 },
  dragon:    { vida: 195, velocidad: 5.2, radio: 0.48, golpe: 6, puntos: 500 }
};

export const OLEADAS = {
  duracion: 12,         // segundos entre oleadas
  crecimiento: 1.3,     // la vida de los enemigos se multiplica por esto en cada oleada
  cantidad: 6,          // enemigos de la primera
  cantidadMas: 1.5,     // enemigos que se agregan en cada una
  cantidadMaxima: 24,
  bolaCada: 3,
  jefeCada: 5,
  acelera: 0.02         // velocidad extra por oleada
};

export const COFRES = {
  velocidad: 9,
  radio: 0.36,
  arma:       { vida: 9, crecimiento: 1.35, cada: 9, primera: 3 },
  companeros: { vida: 7, crecimiento: 1.35, cada: 7.5, primera: 6, dobleDesde: 4 }
};
