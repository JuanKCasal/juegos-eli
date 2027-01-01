// Opciones del editor de personaje y conjuntos listos. Aquí solo hay datos; las formas en 3D están en `figuras.js`.
// Personajes originales: no copiar a los de ninguna serie.
export const PIEL = ['#ffdfc4', '#f3c39b', '#d99e6e', '#a86b41', '#6f4427', '#9fd3ff', '#c9a4f0', '#ff9eb5', '#ffe9dc', '#4a2c1a', '#a8dc8a', '#f2c84b', '#b9c3cc', '#5f7fd6'];
// Los primeros 12 colores no cambian de lugar: las partidas guardadas usan su número.
export const COLORES = ['#e2473f', '#ff8a2b', '#ffd23f', '#57b85a', '#1fa3a0', '#3d7de0', '#7b4fd0', '#ee6fb1', '#ffffff', '#9aa3ad', '#6b4a32', '#2b2b36',
  '#8e1f3a', '#ffb199', '#f5e3b8', '#b7e04a', '#1f6b45', '#6fe0d2', '#8fd0ff', '#233a80', '#c9a4f0', '#ff3d8b', '#c98a2b', '#5a5f6b'];
const IGUAL = -1; // color «igual al principal»

export const GRUPOS = [
  { id: 'pandilla', nombre: 'Listos' }, { id: 'cara', nombre: 'Cara' }, { id: 'cabeza', nombre: 'Cabeza' },
  { id: 'ropa', nombre: 'Ropa' }, { id: 'extras', nombre: 'Extras' }, { id: 'cuerpo', nombre: 'Cuerpo' }
];
// Cada parte: grupo, formas para elegir, clave de su color (y del segundo) y hacia dónde mira la cámara al elegirla.
export const PARTES = [
  { id: 'ojos', grupo: 'cara', nombre: 'Ojos', color: 'colorOjos', nota: 'Color del iris', formas: ['normales', 'grandes', 'enojados', 'dormidos', 'pestañas', 'locos', 'sospecha', 'tristes', 'sorpresa', 'felices', 'guiño', 'gatunos', 'corazones', 'estrellas', 'espiral', 'robot', 'ciclope'] },
  { id: 'cejas', grupo: 'cara', nombre: 'Cejas', color: 'colorCejas', formas: ['ninguna', 'finas', 'gruesas', 'enojadas', 'tristes', 'arqueada', 'uniceja', 'cortada'] },
  { id: 'boca', grupo: 'cara', nombre: 'Boca', formas: ['sonrisa', 'seria', 'dientes', 'lengua', 'gritona', 'malvada', 'colmillos', 'triste', 'gato', 'sorpresa', 'brackets', 'chicle', 'paleta', 'silbido', 'colmillo'] },
  { id: 'marca', grupo: 'cara', nombre: 'Marcas', color: 'colorMarca', formas: ['ninguna', 'pecas', 'rubor', 'cicatriz', 'curita', 'pintura', 'rayo', 'estrella', 'corazón', 'costura', 'lunar', 'bigotes', 'lágrima', 'circuito', 'antifaz'] },
  { id: 'lentes', grupo: 'cara', nombre: 'Lentes', color: 'colorLentes', formas: ['ninguno', 'redondos', 'cuadrados', 'oscuros', 'corazones', 'estrellas', 'parche', 'monóculo', 'visor', 'cine 3D', 'buceo', 'pixel'] },
  { id: 'cubre', grupo: 'cara', nombre: 'Barba y máscara', color: 'colorCubre', formas: ['ninguna', 'bigote', 'mostacho', 'barba', 'chivo', 'pañuelo', 'antigas', 'mascarilla', 'payaso', 'cerdito', 'pico', 'hockey'] },
  { id: 'pelo', grupo: 'cabeza', nombre: 'Pelo', color: 'colorPelo', color2: 'colorPuntas', nota2: 'Puntas', formas: ['ninguno', 'corto', 'flequillo', 'largo', 'coletas', 'rizado', 'cresta', 'moño', 'puntas', 'trenzas', 'melena', 'cola', 'dos moños', 'de lado', 'rastas', 'tazón', 'rapado', 'samurái', 'llama', 'ondas', 'mechón', 'erizo', 'a cuchillo', 'alborotado'] },
  { id: 'gorro', grupo: 'cabeza', nombre: 'Gorro', color: 'colorGorro', color2: 'colorGorro2', nota2: 'Detalle', formas: ['ninguno', 'pompon', 'gorra', 'gato', 'mago', 'vikingo', 'corona', 'pirata', 'audifonos', 'antiparras', 'casco', 'olla', 'cono', 'copa', 'vaquero', 'chef', 'hongo', 'conejo', 'flores', 'tiburón', 'dinosaurio', 'astronauta', 'aureola', 'cuernos', 'pato', 'maceta', 'boina', 'hélice', 'hacha', 'unicornio', 'balde', 'lazo', 'orejeras'] },
  { id: 'orejas', grupo: 'cabeza', nombre: 'Orejas', color: 'colorOrejas', formas: ['ninguna', 'normales', 'elfo', 'argollas', 'aros', 'tornillos', 'oso', 'aletas'] },
  { id: 'ropa', grupo: 'ropa', nombre: 'Ropa', color: 'colorRopa', color2: 'colorRopa2', nota2: 'Detalle', formas: ['chaqueta', 'sudadera', 'rayas', 'overol', 'vestido', 'armadura', 'estrella', 'remendada', 'chaleco', 'llanta', 'camiseta', 'equipo', 'esqueleto', 'karate', 'elegante', 'universitaria', 'abrigo', 'hawaiana', 'púas', 'espacial', 'dinosaurio', 'robot', 'héroe', 'corazón', 'arcoíris'] },
  { id: 'piernas', grupo: 'ropa', nombre: 'Pantalón', color: 'pantalon', formas: ['largo', 'corto', 'falda', 'roto', 'cargo', 'deportivo', 'tutú', 'metal', 'bombacho', 'calzoncillos'] },
  { id: 'zapatos', grupo: 'ropa', nombre: 'Zapatos', color: 'colorZapatos', formas: ['zapatos', 'zapatillas', 'botas', 'plataforma', 'pantuflas', 'patines', 'aletas', 'sandalias', 'cohete', 'descalzo', 'garras'] },
  { id: 'manos', grupo: 'ropa', nombre: 'Manos', color: 'colorManos', formas: ['mitones', 'manos', 'guantes', 'boxeo', 'garras', 'garfio', 'robot', 'títere', 'espuma', 'pinzas'] },
  { id: 'cuello', grupo: 'ropa', nombre: 'Cuello', color: 'colorCuello', formas: ['ninguno', 'bufanda', 'corbata', 'moño', 'púas', 'cadena', 'medalla', 'flores', 'pañoleta', 'cascabel', 'gorguera'] },
  { id: 'extra', grupo: 'extras', nombre: 'Espalda', color: 'colorExtra', zona: 'espalda', formas: ['ninguno', 'capa', 'mochila', 'alas', 'cola', 'antena', 'señal', 'murciélago', 'jetpack', 'guitarra', 'espadas', 'globo', 'tentáculos', 'caparazón', 'peluche', 'bandera', 'patineta', 'hada', 'llave'] },
  { id: 'mascota', grupo: 'extras', nombre: 'Mascota', color: 'colorMascota', zona: 'mascota', formas: ['ninguna', 'perro', 'pollito', 'rata', 'gelatina', 'robotito', 'fantasma', 'cactus', 'dron', 'pez', 'cerebro', 'dragón'] },
  { id: 'efecto', grupo: 'extras', nombre: 'Efecto', color: 'colorEfecto', zona: 'cuerpo', formas: ['ninguno', 'chispas', 'corazones', 'estrellas', 'fuego', 'burbujas', 'hojas', 'notas', 'humo', 'arcoíris'] },
  { id: 'altura', grupo: 'cuerpo', nombre: 'Altura', zona: 'cuerpo', formas: ['baja', 'media', 'alta', 'gigante'] },
  { id: 'figura', grupo: 'cuerpo', nombre: 'Figura', zona: 'cuerpo', formas: ['delgada', 'media', 'ancha', 'redonda'] },
  { id: 'craneo', grupo: 'cuerpo', nombre: 'Cabeza', zona: 'cuerpo', formas: ['chica', 'media', 'cabezón', 'huevo', 'cuadrada'] }
];

// Valores neutros: completan lo que falte en personajes guardados con versiones anteriores.
const BASE = {
  v: 2, piel: 0, ojos: 'normales', colorOjos: 11, cejas: 'ninguna', colorCejas: 11, boca: 'sonrisa', marca: 'ninguna', colorMarca: 0, lentes: 'ninguno', colorLentes: 11, cubre: 'ninguna', colorCubre: 10,
  pelo: 'corto', colorPelo: 10, colorPuntas: IGUAL, gorro: 'ninguno', colorGorro: 0, colorGorro2: IGUAL, orejas: 'normales', colorOrejas: 2,
  ropa: 'chaqueta', colorRopa: 5, colorRopa2: IGUAL, piernas: 'largo', pantalon: 11, zapatos: 'zapatos', colorZapatos: 11, manos: 'mitones', colorManos: 11, cuello: 'ninguno', colorCuello: 0,
  extra: 'ninguno', colorExtra: 0, mascota: 'ninguna', colorMascota: 1, efecto: 'ninguno', colorEfecto: 2, altura: 'media', figura: 'media', craneo: 'media'
};
export const INICIAL = {
  ...BASE, pelo: 'coletas', colorPelo: 1, colorPuntas: 2, gorro: 'antiparras', colorGorro: 10, boca: 'malvada', colorOjos: 4, marca: 'pecas', colorMarca: 22,
  ropa: 'remendada', colorRopa: 4, extra: 'señal', colorExtra: 2, zapatos: 'botas', colorZapatos: 10, manos: 'guantes', colorManos: 11, colorCejas: 1, cejas: 'finas'
};
// Conjuntos listos para usar, con personajes propios. Se aplican completos y luego se cambia cualquier pieza.
const conj = (nombre, o) => ({ nombre, aspecto: { ...BASE, ...o } });
export const PANDILLA = [
  conj('Chispa', { piel: 1, pelo: 'rizado', colorPelo: 6, colorPuntas: 21, gorro: 'antiparras', colorGorro: 11, colorOjos: 6, boca: 'brackets', ropa: 'llanta', colorRopa: 2, extra: 'antena', colorExtra: 0, pantalon: 6, zapatos: 'zapatillas', colorZapatos: 0, manos: 'guantes', cejas: 'gruesas', colorCejas: 6 }),
  conj('Tornillo', { piel: 3, pelo: 'rapado', colorPelo: 11, gorro: 'cono', colorGorro: 1, colorGorro2: 8, ojos: 'sospecha', colorOjos: 10, cejas: 'uniceja', boca: 'seria', ropa: 'overol', colorRopa: 9, piernas: 'cargo', pantalon: 9, zapatos: 'botas', colorZapatos: 22, mascota: 'robotito', colorMascota: 1, figura: 'ancha' }),
  conj('Sopapa', { piel: 0, pelo: 'trenzas', colorPelo: 7, colorPuntas: 17, gorro: 'olla', colorGorro: 9, ojos: 'pestañas', colorOjos: 3, boca: 'colmillos', ropa: 'púas', colorRopa: 6, extra: 'señal', colorExtra: 0, piernas: 'tutú', pantalon: 21, zapatos: 'plataforma', cuello: 'púas', colorCuello: 9 }),
  conj('Radar', { piel: 4, pelo: 'cresta', colorPelo: 3, colorPuntas: 15, gorro: 'audifonos', colorGorro: 7, lentes: 'visor', colorLentes: 17, cubre: 'antigas', colorCubre: 23, ropa: 'chaleco', colorRopa: 11, piernas: 'deportivo', pantalon: 3, extra: 'jetpack', colorExtra: 7, manos: 'robot', colorManos: 9 }),
  conj('Mapache', { piel: 2, pelo: 'melena', colorPelo: 9, colorPuntas: 11, gorro: 'gato', colorGorro: 11, ojos: 'gatunos', colorOjos: 2, marca: 'bigotes', colorMarca: 11, boca: 'gato', ropa: 'rayas', colorRopa: 11, colorRopa2: 9, extra: 'cola', colorExtra: 9, piernas: 'corto', pantalon: 7, zapatos: 'patines', colorZapatos: 7, manos: 'garras', altura: 'baja' }),
  conj('Óxido', { piel: 5, pelo: 'puntas', colorPelo: 8, gorro: 'pirata', colorGorro: 4, lentes: 'parche', colorOjos: 0, marca: 'cicatriz', cubre: 'pañuelo', colorCubre: 0, ropa: 'remendada', colorRopa: 10, extra: 'capa', colorExtra: 4, piernas: 'roto', manos: 'garfio', colorManos: 9, altura: 'alta' }),
  conj('Glitch', { piel: 13, pelo: 'de lado', colorPelo: 17, colorPuntas: 21, gorro: 'ninguno', ojos: 'robot', colorOjos: 17, marca: 'circuito', colorMarca: 17, boca: 'malvada', ropa: 'robot', colorRopa: 23, colorRopa2: 21, piernas: 'metal', pantalon: 23, zapatos: 'cohete', colorZapatos: 21, manos: 'robot', colorManos: 23, extra: 'tentáculos', colorExtra: 9, efecto: 'chispas', colorEfecto: 17, orejas: 'tornillos', colorOrejas: 9 }),
  conj('Brócoli', { piel: 10, pelo: 'rizado', colorPelo: 16, colorPuntas: 3, ojos: 'felices', boca: 'colmillo', marca: 'rubor', colorMarca: 13, ropa: 'dinosaurio', colorRopa: 15, colorRopa2: 16, piernas: 'bombacho', pantalon: 15, zapatos: 'garras', colorZapatos: 15, extra: 'cola', colorExtra: 15, mascota: 'gelatina', colorMascota: 3, altura: 'baja', figura: 'redonda', orejas: 'elfo' }),
  conj('Capitana Pan', { piel: 9, pelo: 'dos moños', colorPelo: 11, colorPuntas: 2, gorro: 'chef', colorGorro: 8, ojos: 'estrellas', colorOjos: 2, boca: 'lengua', ropa: 'héroe', colorRopa: 0, colorRopa2: 2, piernas: 'deportivo', pantalon: 19, zapatos: 'botas', colorZapatos: 2, extra: 'capa', colorExtra: 2, manos: 'boxeo', colorManos: 0, efecto: 'estrellas' })
];

// Piezas que en versiones anteriores estaban en otra parte del editor.
const MUDANZAS = {
  ojos: { lentes: ['lentes', 'redondos'], oscuros: ['lentes', 'oscuros'], parche: ['lentes', 'parche'], cicatriz: ['marca', 'cicatriz'] },
  boca: { bigote: ['cubre', 'bigote'], 'pañuelo': ['cubre', 'pañuelo'], antigas: ['cubre', 'antigas'] },
  extra: { bufanda: ['cuello', 'bufanda'] }
};
/** Completa lo que falte, muda lo que cambió de lugar y descarta valores que ya no existan. */
export function revisar(a) {
  if (!a || typeof a !== 'object') return { ...INICIAL };
  const r = { ...BASE }, o = { ...a };
  if (!(a.v >= 2)) for (const [parte, casos] of Object.entries(MUDANZAS)) {
    const c = casos[a[parte]];
    if (!c) continue;
    o[c[0]] = c[1]; delete o[parte];
    if (c[1] === 'bigote') o.colorCubre = a.colorPelo;
    if (c[1] === 'pañuelo') o.colorCubre = 0;
    if (c[1] === 'bufanda') o.colorCuello = a.colorExtra;
  }
  for (const p of PARTES) {
    if (p.formas.includes(o[p.id])) r[p.id] = o[p.id];
    if (p.color && COLORES[o[p.color]]) r[p.color] = o[p.color];
    if (p.color2 && (o[p.color2] === IGUAL || COLORES[o[p.color2]])) r[p.color2] = o[p.color2];
  }
  if (PIEL[o.piel]) r.piel = o.piel;
  return r;
}
export function alAzar(azar = Math.random) {
  const n = (l) => Math.floor(azar() * l.length), r = { ...BASE, piel: n(PIEL) };
  // lo que tapa la cara o el cuerpo sale menos, para que el resultado se entienda
  const rara = { cubre: 0.25, lentes: 0.3, marca: 0.45, cuello: 0.4, efecto: 0.35, mascota: 0.5, craneo: 0.3, gorro: 0.75 };
  for (const p of PARTES) {
    if (azar() < (rara[p.id] ?? 1)) r[p.id] = p.formas[n(p.formas)];
    if (p.color) r[p.color] = n(COLORES);
    if (p.color2) r[p.color2] = azar() < 0.5 ? IGUAL : n(COLORES);
  }
  if (r.pelo === 'ninguno' && r.gorro === 'ninguno') r.pelo = 'corto';
  return r;
}
/** Dos aspectos son iguales si coinciden en todas las piezas y colores. */
export const iguales = (a, b) => Object.keys(BASE).every((k) => k === 'v' || a[k] === b[k]);
/** Color de una clave; los segundos colores pueden seguir al principal. */
export const color = (a, clave, respaldo) => COLORES[a[clave]] ?? respaldo;

/* ---------- Horda ---------- */
const z = (o) => ({ ...BASE, orejas: 'normales', manos: 'manos', colorOjos: 11, ...o });
export const VECINOS = [
  z({ pelo: 'ninguno', herida: 'cerebro', ropa: 'rayas', colorRopa: 0, colorRopa2: 8, pantalon: 5 }),
  z({ pelo: 'largo', colorPelo: 2, ropa: 'vestido', colorRopa: 7, adulto: true, piernas: 'falda', pantalon: 7, pielHex: '#b7c79a' }),
  z({ pelo: 'ninguno', gorro: 'gorra', colorGorro: 5, ropa: 'overol', colorRopa: 5, pantalon: 5, marca: 'costura', pielHex: '#9cb87a' }),
  z({ pelo: 'rizado', colorPelo: 9, ropa: 'chaqueta', colorRopa: 6, pantalon: 10, pielHex: '#9db58a', lentes: 'redondos' }),
  z({ pelo: 'corto', colorPelo: 10, ropa: 'elegante', colorRopa: 9, adulto: true, pantalon: 11, marca: 'costura', pielHex: '#a3b97c' }),
  z({ pelo: 'ninguno', gorro: 'pompon', colorGorro: 3, ropa: 'chaqueta', colorRopa: 10, herida: 'venda' }),
  z({ pelo: 'cola', colorPelo: 0, ropa: 'equipo', colorRopa: 4, colorRopa2: 8, piernas: 'corto', pantalon: 8, pielHex: '#b3cf8a' }),
  z({ pelo: 'ninguno', gorro: 'chef', colorGorro: 8, ropa: 'camiseta', colorRopa: 8, adulto: true, pantalon: 9, pielHex: '#93ad86', cubre: 'mostacho', colorCubre: 11 })
];
export const TIPOS = {
  corredor: z({ pelo: 'puntas', colorPelo: 1, ropa: 'rayas', colorRopa: 2, colorRopa2: 0, ojos: 'enojados', pielHex: '#cbd070', piernas: 'corto', pantalon: 0, zapatos: 'zapatillas', colorZapatos: 8 }),
  gordo: z({ pelo: 'corto', colorPelo: 12, ropa: 'overol', colorRopa: 3, pantalon: 3, ancho: 1.6, pielHex: '#8dab6b' }),
  escupe: z({ pelo: 'ninguno', ropa: 'sudadera', colorRopa: 6, pantalon: 6, pielHex: '#b795cf', baba: true, marca: 'costura' }),
  director: z({ pelo: 'tazón', colorPelo: 9, ropa: 'elegante', colorRopa: 11, colorRopa2: 0, ojos: 'enojados', ancho: 1.3, adulto: true, pantalon: 11, cubre: 'mostacho', colorCubre: 9, cejas: 'enojadas', colorCejas: 9, jefe: true }),
  blindado: z({ pelo: 'ninguno', gorro: 'olla', colorGorro: 9, ropa: 'armadura', colorRopa: 9, pantalon: 23, zapatos: 'botas', colorZapatos: 11, ojos: 'enojados', ancho: 1.15 }),
  bomba: z({ pelo: 'ninguno', gorro: 'ninguno', ropa: 'chaleco', colorRopa: 0, pantalon: 11, ojos: 'locos', figura: 'redonda', bomba: true }),
  sheriff: z({ pelo: 'cola', colorPelo: 9, gorro: 'vaquero', colorGorro: 10, colorGorro2: 2, ropa: 'chaleco', colorRopa: 10, colorRopa2: 2, cuello: 'pañoleta', colorCuello: 0, ojos: 'enojados', cejas: 'enojadas', ancho: 1.15, adulto: true, pantalon: 19, zapatos: 'botas', colorZapatos: 10, pielHex: '#c2b26a', jefe: true }),
  payaso: z({ pelo: 'rizado', colorPelo: 15, colorPuntas: 7, gorro: 'copa', colorGorro: 6, colorGorro2: 2, cubre: 'payaso', colorCubre: 0, ropa: 'rayas', colorRopa: 2, colorRopa2: 21, cuello: 'gorguera', colorCuello: 8, ojos: 'locos', ancho: 1.25, adulto: true, pantalon: 6, zapatos: 'plataforma', colorZapatos: 0, pielHex: '#e9e4ee', jefe: true }),
  chef: z({ pelo: 'ninguno', gorro: 'chef', colorGorro: 8, colorGorro2: 0, cubre: 'mostacho', colorCubre: 1, ropa: 'camiseta', colorRopa: 8, colorRopa2: 0, cuello: 'pañoleta', colorCuello: 0, ojos: 'enojados', cejas: 'enojadas', colorCejas: 1, ancho: 1.45, adulto: true, pantalon: 11, pielHex: '#d0604a', jefe: true }),
  cartero: z({ pelo: 'ninguno', gorro: 'gorra', colorGorro: 5, colorGorro2: 2, ropa: 'correo', colorRopa: 5, extra: 'mochila', colorExtra: 10, ojos: 'enojados', ancho: 1.15, adulto: true, pantalon: 5, jefe: true })
};
