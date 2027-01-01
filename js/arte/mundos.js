// Aspecto de cada mundo: luz, suelo, cielo, clima, adornos y vestuario de la horda. Sus números están en `MUNDOS` (balance.js).
// suelo: colores en luz lineal (0 a 1). nieva: cuánto tapa el terreno a la calle (0 a 1). brasa: luz propia de las grietas.
// clima: [cantidad, estampa, tamaño, color, color raro, viento x, viento y, alfa]. cielo: horizonte, bajo, medio y alto; sol, su color y su tamaño.
const c = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });

export const TEMAS = [
  {
    id: 'ciudad', luz: ['#ffe0b8', 2.7, '#c9c4ff', '#8a5040', 1.55], contra: '#ffb48a',
    suelo: { tierra1: [0.2, 0.105, 0.062], tierra2: [0.42, 0.25, 0.13], mancha: [0.19, 0.19, 0.055], vereda: [0.36, 0.31, 0.28], borde: [0.56, 0.5, 0.44], pista: [0.062, 0.06, 0.075], raya: [0.62, 0.42, 0.1], cebra: [0.5, 0.47, 0.42], brasa: [0, 0, 0], tapa: 0 },
    clima: [26, 'brillo', 5, '#d9bd9a', '#ff7a20', 26, -17, 0.55],
    cielo: ['#ff9e54', '#ed595c', '#803378', '#21174d', '#ffedb3', 0.15], paisaje: ['ciudad', '#b0607c', '#7a3f6c', '#4e2c58'],
    pista: ['auto', 'camioneta', 'volcado', 'cono', 'llantas', 'rocas', 'carrito', 'cono'],
    campo: ['barril', 'fuego', 'arbol', 'ruina', 'llantas', 'tele', 'rocas', 'poste', 'arbol', 'auto', 'semaforo', 'buzon', 'ruina', 'rocas', 'barril'],
    mata: 'mata', chicos: ['piedra', 'papel', 'hueso', 'lata'], caida: 'basura'
  },
  {
    id: 'nieve', luz: ['#d5e4ff', 2.5, '#a9c6ff', '#6a78b0', 1.6], contra: '#a8d4ff',
    suelo: { tierra1: [0.36, 0.45, 0.62], tierra2: [0.62, 0.7, 0.82], mancha: [0.27, 0.42, 0.62], vereda: [0.44, 0.5, 0.62], borde: [0.68, 0.74, 0.84], pista: [0.13, 0.17, 0.26], raya: [0.55, 0.5, 0.36], cebra: [0.5, 0.55, 0.62], brasa: [0, 0, 0], tapa: 0.16 },
    clima: [64, 'humo', 5, '#ffffff', '#cfe6ff', 14, 46, 0.85],
    cielo: ['#9fd0e8', '#5b8fc4', '#2f4f92', '#101c45', '#f4fbff', 0.1], paisaje: ['montes', '#6f93c4', '#48659c', '#2c3f72', '#eef6ff'],
    pista: ['autoNevado', 'trineo', 'cono', 'monton', 'llantas', 'autoNevado', 'monton'],
    campo: ['pino', 'pino', 'muneco', 'hielo', 'pino', 'fuego', 'monton', 'poste', 'hielo', 'pino', 'farol', 'pino', 'buzon'],
    mata: 'copo', chicos: ['piedra', 'hueso', 'copo', 'lata'], caida: 'bola',
    viste: { pieles: ['#a9cfdc', '#94bcd2', '#b9d6d2'], gorros: ['pompon', 'orejeras', null, 'orejeras'], cuello: 'bufanda' }
  },
  {
    id: 'desierto', luz: ['#fff0c8', 3.1, '#ffe2b0', '#b06a3a', 1.6], contra: '#ffe09a',
    suelo: { tierra1: [0.5, 0.3, 0.13], tierra2: [0.78, 0.55, 0.28], mancha: [0.6, 0.33, 0.14], vereda: [0.6, 0.42, 0.24], borde: [0.68, 0.5, 0.3], pista: [0.15, 0.115, 0.1], raya: [0.75, 0.55, 0.16], cebra: [0.6, 0.5, 0.36], brasa: [0, 0, 0], tapa: 0.2 },
    clima: [44, 'brillo', 7, '#ffe3ae', '#fff6dc', 190, 12, 0.5],
    cielo: ['#ffe2a0', '#ffc070', '#f09a62', '#6aa6c4', '#fffbe6', 0.11], paisaje: ['mesas', '#e0905a', '#bd6340', '#8e4436'],
    pista: ['auto', 'volcado', 'llantas', 'calavera', 'rocas', 'surtidor', 'cartel'],
    campo: ['saguaro', 'saguaro', 'mesa', 'calavera', 'rodadora', 'saguaro', 'cartel', 'mesa', 'surtidor', 'poste', 'rodadora', 'arbol', 'saguaro', 'rocas'],
    mata: 'mata', chicos: ['piedra', 'hueso', 'hueso', 'lata'], caida: 'rocaCae',
    viste: { pieles: ['#c9b06e', '#b89a5c', '#a9b06c'], gorros: ['vaquero', null, 'vaquero', null], cubre: 'pañuelo' }
  },
  {
    id: 'feria', luz: ['#d9b8ff', 2.3, '#9a7dff', '#7a2f78', 1.75], contra: '#ff8ad8',
    suelo: { tierra1: [0.085, 0.07, 0.17], tierra2: [0.17, 0.15, 0.3], mancha: [0.06, 0.17, 0.15], vereda: [0.42, 0.2, 0.36], borde: [0.62, 0.42, 0.2], pista: [0.19, 0.1, 0.2], raya: [0.75, 0.5, 0.15], cebra: [0.6, 0.35, 0.55], brasa: [0, 0, 0], tapa: 0 },
    clima: [30, 'brillo', 8, '#8affd6', '#ff8ad8', 8, -14, 0.9],
    cielo: ['#b04aa8', '#6a2f9a', '#33206e', '#0d0a2c', '#f2ecff', 0.13], paisaje: ['carpas', '#6a3a9c', '#47277a', '#2d1858'],
    pista: ['caballito', 'farol', 'algodon', 'globos', 'calabaza', 'farol'],
    campo: ['carpa', 'farol', 'calabaza', 'globos', 'caballito', 'farol', 'arbol', 'taquilla', 'calabaza', 'algodon', 'farol', 'carpa'],
    mata: 'mata', chicos: ['papel', 'papel', 'lata', 'hueso'], caida: 'globoCae',
    viste: { pieles: ['#b7a3dc', '#9fb893', '#c8a0cc'], gorros: ['copa', null, 'hélice', null], cubre: 'payaso', pelo: ['rizado', 21] }
  },
  {
    id: 'volcan', luz: ['#ffb98a', 2.5, '#ff9a7a', '#a02a18', 1.5], contra: '#ff6a2a',
    suelo: { tierra1: [0.05, 0.035, 0.04], tierra2: [0.14, 0.09, 0.09], mancha: [0.09, 0.03, 0.025], vereda: [0.16, 0.12, 0.13], borde: [0.26, 0.19, 0.18], pista: [0.045, 0.035, 0.045], raya: [0.3, 0.12, 0.05], cebra: [0.24, 0.16, 0.14], brasa: [2.6, 0.5, 0.05], tapa: 0.05 },
    clima: [46, 'brillo', 6, '#ffb347', '#ff5a20', 10, -52, 0.95],
    cielo: ['#ff8a30', '#d8321c', '#6a1420', '#1c0810', '#ffd27a', 0.0], paisaje: ['volcanes', '#8a2a24', '#5a1a20', '#331018'],
    pista: ['rocaLava', 'volcado', 'columna', 'crater', 'rocaLava', 'costillas'],
    campo: ['rocaLava', 'crater', 'costillas', 'columna', 'rocaLava', 'rubi', 'arbol', 'crater', 'rocaLava', 'rubi', 'costillas', 'columna'],
    mata: 'carbon', chicos: ['carbon', 'hueso', 'hueso', 'piedra'], caida: 'meteoro',
    viste: { pieles: ['#b0675a', '#8f5a5c', '#c07a55'], gorros: ['cuernos', null, null, 'cuernos'] }
  }
];
for (const t of TEMAS) t.cielo = t.cielo.map((v) => (typeof v === 'string' ? c(v).map((x) => x ** (1 / 2.2)) : v));

/** Ropa de la horda según el mundo; `i` decide la variante. */
export function vestir(aspecto, i, tema) {
  const v = tema.viste; if (!v) return aspecto;
  const a = { ...aspecto, pielHex: v.pieles[i % v.pieles.length] }, g = v.gorros[i % v.gorros.length];
  if (g) { a.gorro = g; a.herida = undefined; a.colorGorro = [0, 5, 10, 3, 6, 11][i % 6]; if (g !== 'cuernos') a.pelo = a.pelo === 'rizado' || a.pelo === 'largo' ? a.pelo : 'ninguno'; if (g === 'vaquero') a.colorGorro = [10, 22, 11][i % 3]; }
  if (v.cuello && i % 2 === 0) { a.cuello = v.cuello; a.colorCuello = [0, 2, 7][i % 3]; }
  if (v.cubre && i % 3 === 1) { a.cubre = v.cubre; a.colorCubre = 0; }
  if (v.pelo && !g) { a.pelo = v.pelo[0]; a.colorPelo = [21, 15, 1][i % 3]; }
  return a;
}
