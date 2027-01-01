// Todos los números de «El refugio». Distancias en unidades de mundo; una persona mide unas 52 de alto.
// Tras cambiar algo: `node pruebas/refugio.mjs` muestra cuánto tarda en completarse cada base.
export const HEROE = { velocidad: 150, radio: 13, carga: 4, mano: 0.1, alcance: 54, tiro: 200, cada: 0.42, dano: 1, aturde: 0.7, gracia: 2 };
export const AYUDANTE = { velocidad: 88, radio: 10, carga: 2, mano: 0.22 };
export const CLIENTE = { velocidad: 80, puestos: 5, cada: 4.2, minimo: 1.3, entrega: 0.16, maximo: 3 };
// Pedidos especiales: un cliente distinto pide varias unidades de algo y solo el héroe se las puede llevar. Pagan `paga` veces el precio.
export const PEDIDO = { desde: 'cocina', cada: [75, 100], espera: 45, minimo: 4, maximo: 6, paga: 5 };
// Con la app cerrada los ayudantes siguen vendiendo un rato, al ritmo de los últimos `memoria` segundos de juego.
export const AUSENCIA = { minimo: 60, tope: 600, memoria: 150 };
export const CAMINO = 400;    // x del camino por donde llegan los clientes
export const TOPE = { mostrador: 10, entrada: 8 };

// venta: billetes por unidad. crudo: no se vende, se lleva a una máquina.
export const PRODUCTOS = {
  huevo:    { nombre: 'huevos', venta: 5 },
  calabaza: { nombre: 'calabazas', crudo: true },
  sopa:     { nombre: 'sopa', venta: 18 },
  chatarra: { nombre: 'chatarra', crudo: true },
  tuerca:   { nombre: 'tuercas doradas', venta: 30 },
  residuo:  { nombre: 'baba tóxica', crudo: true },
  pizza:    { nombre: 'pizza', venta: 52 },
  refresco: { nombre: 'refresco cohete', venta: 86 }
};

/* ---------- El terreno: la base crece por zonas ---------- */
// caja: [x mínimo, x máximo, z mínimo, z máximo]. Los clientes llegan por +x y los zombis por -x.
const ZONAS = { patio: [-100, 300, -200, 200], huerto: [-100, 300, 200, 480], chatarral: [-100, 300, -480, -200], laboratorio: [-450, -100, -200, 200] };
// Estaciones: c, centro; d, tamaño [x, z]. sale y entra: tarimas donde se recoge y se deja.
// cada: segundos por unidad. tope: cuánto cabe en la tarima de salida.
const ESTACIONES = {
  corral:    { tipo: 'fuente', da: 'huevo', c: [-34, 146], d: [116, 88], sale: [56, 150], cada: 3.0, tope: 12 },
  huerto:    { tipo: 'fuente', da: 'calabaza', c: [-34, 300], d: [116, 110], sale: [46, 300], cada: 2.8, tope: 12 },
  cocina:    { tipo: 'maquina', da: 'sopa', usa: ['calabaza'], c: [250, 356], d: [84, 64], entra: [186, 356], sale: [250, 302], cada: 2.6, tope: 10 },
  chatarra:  { tipo: 'fuente', da: 'chatarra', c: [-34, -300], d: [116, 110], sale: [46, -300], cada: 2.6, tope: 12 },
  prensa:    { tipo: 'maquina', da: 'tuerca', usa: ['chatarra'], c: [250, -356], d: [84, 64], entra: [186, -356], sale: [250, -302], cada: 2.8, tope: 10 },
  horno:     { tipo: 'maquina', da: 'pizza', usa: ['huevo', 'calabaza'], c: [-214, 160], d: [84, 64], entra: [-214, 106], sale: [-150, 160], cada: 3.0, tope: 10 },
  residuo:   { tipo: 'fuente', da: 'residuo', c: [-397, -150], d: [90, 84], sale: [-330, -160], cada: 3.0, tope: 12 },
  embotelladora: { tipo: 'maquina', da: 'refresco', usa: ['residuo', 'chatarra'], c: [-214, -160], d: [84, 64], entra: [-214, -106], sale: [-150, -160], cada: 3.2, tope: 10 }
};
export const MOSTRADOR = { c: [304, 0], d: [48, 150], vende: [240, 0], cajero: [262, 26] };
const CAJA = [236, -122], BASURERO = [268, 130], PEDIDOS = [268, -168]; // PEDIDOS: donde se entrega un pedido especial

// Lo que se compra parándose encima, en orden. pide: qué debe existir antes. sube: nivel que gana una estación.
// ayuda: un amigo y los viajes que hace, [de, a].
export const OBRAS = {
  gallina2:  { nombre: 'Otra gallina', precio: 25, en: [-35, 42], sube: 'corral' },
  cajero:    { nombre: 'Cajero', precio: 60, en: [150, -62], pide: ['gallina2'], ayuda: 'cajero' },
  gallina3:  { nombre: 'Más gallinas', precio: 75, en: [-35, 42], pide: ['cajero'], sube: 'corral' },
  huevero:   { nombre: 'Ayudante de huevos', precio: 120, en: [70, 52], pide: ['gallina3'], ayuda: [['corral', 'mostrador']] },
  torre1:    { nombre: 'Torreta', precio: 150, en: [-52, -76], pide: ['gallina3'], torre: 1 },
  zHuerto:   { nombre: 'Zona: huerto', precio: 140, en: [165, 146], pide: ['huevero'], zona: 'huerto' },
  huerto:    { nombre: 'Huerto de calabazas', precio: 100, en: [-34, 300], pide: ['zHuerto'], pone: 'huerto' },
  cocina:    { nombre: 'Cocina de sopa', precio: 200, en: [250, 356], pide: ['huerto'], pone: 'cocina' },
  huerto2:   { nombre: 'Huerto más grande', precio: 240, en: [-34, 422], pide: ['cocina'], sube: 'huerto' },
  cocinero:  { nombre: 'Ayudante de cocina', precio: 340, en: [108, 422], pide: ['cocina'], ayuda: [['huerto', 'cocina'], ['cocina', 'mostrador']] },
  cocina2:   { nombre: 'Cocina más rápida', precio: 400, en: [240, 434], pide: ['huerto2'], sube: 'cocina' },
  zChatarra: { nombre: 'Zona: chatarral', precio: 480, en: [100, -150], pide: ['cocinero', 'torre1'], zona: 'chatarral' },
  chatarra:  { nombre: 'Montón de chatarra', precio: 280, en: [-34, -300], pide: ['zChatarra'], pone: 'chatarra' },
  prensa:    { nombre: 'Prensa de tuercas', precio: 600, en: [250, -356], pide: ['chatarra'], pone: 'prensa' },
  torre2:    { nombre: 'Segunda torreta', precio: 650, en: [-52, 20], pide: ['chatarra'], torre: 2 },
  chatarra2: { nombre: 'Más chatarra', precio: 750, en: [-34, -422], pide: ['prensa'], sube: 'chatarra' },
  chatarrero:{ nombre: 'Ayudante de prensa', precio: 950, en: [108, -422], pide: ['prensa'], ayuda: [['chatarra', 'prensa'], ['prensa', 'mostrador']] },
  prensa2:   { nombre: 'Prensa más rápida', precio: 1100, en: [240, -434], pide: ['chatarra2'], sube: 'prensa' },
  zLab:      { nombre: 'Zona: laboratorio', precio: 1300, en: [-40, -20], pide: ['chatarrero', 'torre2'], zona: 'laboratorio' },
  horno:     { nombre: 'Horno de pizza', precio: 1050, en: [-214, 150], pide: ['zLab'], pone: 'horno' },
  pizzero:   { nombre: 'Ayudante de pizza', precio: 1600, en: [-300, 60], pide: ['horno'], ayuda: [['corral', 'horno'], ['huerto', 'horno'], ['horno', 'mostrador']] },
  residuo:   { nombre: 'Pozo de baba tóxica', precio: 1200, en: [-397, -140], pide: ['horno'], pone: 'residuo' },
  embotelladora: { nombre: 'Embotelladora', precio: 2000, en: [-214, -150], pide: ['residuo'], pone: 'embotelladora' },
  quimico:   { nombre: 'Ayudante de refrescos', precio: 1750, en: [-300, -60], pide: ['embotelladora'], ayuda: [['residuo', 'embotelladora'], ['chatarra', 'embotelladora'], ['embotelladora', 'mostrador']] },
  autobus:   { nombre: 'Autobús blindado', precio: 1900, en: [-380, 126], pide: ['quimico', 'pizzero'], final: true }
};
export const LADO_OBRA = 78; // lado del cuadro donde hay que pararse

/** Terreno de una base. Las impares van en espejo, para que no se sientan iguales. */
export function plano(mundo) {
  const e = mundo % 2 ? -1 : 1, v = ([x, z]) => [x, z * e], r = { zonas: {}, estaciones: {}, obras: {}, mostrador: { ...MOSTRADOR, cajero: v(MOSTRADOR.cajero) }, caja: v(CAJA), pedidos: v(PEDIDOS), basurero: v(BASURERO), espejo: e };
  for (const k in ZONAS) { const [a, b, c, d] = ZONAS[k]; r.zonas[k] = e > 0 ? [a, b, c, d] : [a, b, -d, -c]; }
  for (const k in ESTACIONES) { const q = ESTACIONES[k]; r.estaciones[k] = { ...q, c: v(q.c), sale: v(q.sale), entra: q.entra && v(q.entra) }; }
  for (const k in OBRAS) r.obras[k] = { ...OBRAS[k], en: v(OBRAS[k].en) };
  return r;
}

/* ---------- Mejoras: se pagan en el panel y se conservan al cambiar de base ---------- */
export const MEJORAS = {
  mochila:    { nombre: 'Mochila', texto: 'Cargas 2 cosas más', precio: 40, sube: 2.1, max: 6, icono: 't_iman' },
  zapatillas: { nombre: 'Zapatillas', texto: 'Caminas 8 % más rápido', precio: 60, sube: 2.1, max: 5, icono: 'velocidad' },
  precios:    { nombre: 'Mejores precios', texto: 'Vendes 10 % más caro', precio: 120, sube: 2.2, max: 8, icono: 't_codicia' },
  cartel:     { nombre: 'Megáfono', texto: 'Llegan más clientes', precio: 90, sube: 2.3, max: 5, icono: 'area' },
  ayudantes:  { nombre: 'Café para el equipo', texto: 'Ayudantes más rápidos y con más carga', precio: 250, sube: 2.4, max: 5, icono: 't_cadencia' },
  maquinas:   { nombre: 'Aceite para máquinas', texto: 'Todo se produce 12 % más rápido', precio: 200, sube: 2.3, max: 6, icono: 'cadencia' },
  arma:       { nombre: 'Tirachinas', texto: 'Más daño contra los zombis', precio: 80, sube: 2.2, max: 6, icono: 'nieve' },
  porton:     { nombre: 'Portón', texto: 'Aguanta más golpes', precio: 80, sube: 2.2, max: 5, icono: 't_armadura' }
};

/* ---------- Hordas ---------- */
// roba: qué parte de la caja se puede llevar una horda como máximo.
export const HORDA = { primera: 45, cada: 85, aviso: 6, base: 3, crece: 0.9, maximo: 26, desde: 'cajero', jefeCada: 4, lejos: 420, roba: 0.2, botin: 0.1,
  // al terminar la horda, en ventas del momento: más con cada horda (hasta `tope`), con jefe y si el portón aguantó
  premio: { base: 2, crece: 0.15, tope: 25, jefe: 2, roto: 0.4 } };
export const PORTON = { vida: 138, nivel: 35, torres: 72 };
export const TORRE = { alcance: 215, cada: 0.6, dano: 1, bala: 420 };
// botin: billetes que suelta, en ventas del momento por `HORDA.botin`.
export const ZOMBIS = {
  comun:    { vida: 3, velocidad: 34, dano: 1, botin: 1 },
  corredor: { vida: 2, velocidad: 62, dano: 1, botin: 1.2, desde: 3 },
  blindado: { vida: 9, velocidad: 27, dano: 2, botin: 2.5, desde: 5 },
  gordo:    { vida: 14, velocidad: 23, dano: 3, botin: 3, desde: 7 },
  jefe:     { vida: 70, velocidad: 20, dano: 7, botin: 22 }
};

/* ---------- Bases: una por mundo ---------- */
export const BASES = [
  { nombre: 'Ciudad en ruinas', nombreJefe: 'El Basurón Supremo', jefe: 'basuron' },
  { nombre: 'Pueblo congelado', nombreJefe: 'El Abominable', jefe: 'nevado' },
  { nombre: 'Desierto del olvido', nombreJefe: 'El Cactus Rey', jefe: 'cactus' },
  { nombre: 'Feria embrujada', nombreJefe: 'Don Peluche', jefe: 'peluche' },
  { nombre: 'Volcán del fin', nombreJefe: 'El Dragón de Ultratumba', jefe: 'dragon' }
];
/** Cuánto sube cada base: lo que cuesta, lo que paga, lo que aguantan los zombis y lo que le pegan al portón. */
// Las bases en espejo (impares aquí) se recorren más lento, así que cuestan un poco menos que las otras.
export const subida = (mundo) => ({ costo: 1 + mundo * 0.7 + (mundo > 1 ? (mundo % 2 ? -0.08 : 0.16) : 0), venta: 1 + mundo * 0.25, zombi: 1 + mundo * 0.9, golpe: 1 + mundo });
