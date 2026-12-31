// Personaje de recortes de papel: opciones del editor y dibujo. Sirve para el héroe, los zombis y los jefes.
// Medidas propias: los pies están en (0, 0), mide unos 95 de alto y la cabeza va de -94 a -38.
const TAU = Math.PI * 2;
export const PIEL = ['#ffdfc4', '#f3c39b', '#d99e6e', '#a86b41', '#6f4427', '#9fd3ff', '#c9a4f0', '#ff9eb5'];
export const COLORES = ['#e2473f', '#ff8a2b', '#ffd23f', '#57b85a', '#1fa3a0', '#3d7de0', '#7b4fd0', '#ee6fb1', '#ffffff', '#9aa3ad', '#6b4a32', '#2b2b36'];

// Cada parte: nombre de la pestaña, formas para elegir y, si lleva color, su clave.
export const PARTES = [
  { id: 'pelo', nombre: 'Pelo', color: 'colorPelo', formas: ['ninguno', 'corto', 'flequillo', 'largo', 'coletas', 'rizado', 'cresta', 'moño', 'puntas'] },
  { id: 'gorro', nombre: 'Gorro', color: 'colorGorro', formas: ['ninguno', 'pompon', 'gorra', 'gato', 'mago', 'vikingo', 'corona', 'pirata', 'audifonos'] },
  { id: 'ojos', nombre: 'Ojos', formas: ['normales', 'enojados', 'dormidos', 'pestañas', 'locos', 'lentes', 'oscuros', 'parche'] },
  { id: 'boca', nombre: 'Boca', formas: ['sonrisa', 'seria', 'dientes', 'lengua', 'gritona', 'malvada', 'colmillos', 'bigote'] },
  { id: 'ropa', nombre: 'Ropa', color: 'colorRopa', formas: ['chaqueta', 'sudadera', 'rayas', 'overol', 'vestido', 'armadura', 'estrella'] },
  { id: 'extra', nombre: 'Extra', color: 'colorExtra', formas: ['ninguno', 'bufanda', 'capa', 'mochila', 'alas', 'cola'] }
];
export const INICIAL = {
  v: 1, piel: 0, pelo: 'coletas', colorPelo: 1, gorro: 'gato', colorGorro: 6, ojos: 'normales', boca: 'malvada',
  ropa: 'estrella', colorRopa: 4, extra: 'bufanda', colorExtra: 2, pantalon: 11
};
/** Completa lo que falte y descarta valores que ya no existan. */
export function revisar(a) {
  const r = { ...INICIAL };
  if (!a || typeof a !== 'object') return r;
  for (const p of PARTES) {
    if (p.formas.includes(a[p.id])) r[p.id] = a[p.id];
    if (p.color && COLORES[a[p.color]]) r[p.color] = a[p.color];
  }
  if (PIEL[a.piel]) r.piel = a.piel;
  if (COLORES[a.pantalon]) r.pantalon = a.pantalon;
  return r;
}
export function alAzar() {
  const n = (l) => Math.floor(Math.random() * l.length), r = { v: 1, piel: n(PIEL), pantalon: n(COLORES) };
  for (const p of PARTES) { r[p.id] = p.formas[n(p.formas)]; if (p.color) r[p.color] = n(COLORES); }
  return r;
}

export function tono(hex, k) { // k < 0 oscurece, k > 0 aclara
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** Recorte de papel: la forma con su canto oscuro debajo. */
function papel(c, color, traza) {
  c.beginPath(); traza(c);
  c.save(); c.translate(0, 1.8); c.fillStyle = 'rgba(20,18,40,.28)'; c.fill(); c.restore();
  c.fillStyle = color; c.fill();
  c.strokeStyle = 'rgba(20,18,40,.38)'; c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke();
}
const ovalo = (x, y, a, b = a, g = 0) => (c) => c.ellipse(x, y, a, b, g, 0, TAU);
const poli = (...p) => (c) => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
const caja = (x, y, w, h, r) => (c) => c.roundRect(x, y, w, h, r);
const trazo = (c, color, ancho, f) => { c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = 'round'; c.beginPath(); f(c); c.stroke(); };
function estrella(x, y, r, n = 5, k = 0.45) {
  return (c) => { for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU - Math.PI / 2, q = i % 2 ? r * k : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
}

/** zombi: piel verdosa, brazos al frente y ropa rota. paso: -1 a 1, levanta un pie. */
export function dibujarPersonaje(c, a, { zombi = false, paso = 0, brazos = zombi } = {}) {
  const piel = a.pielHex || (zombi ? '#a9c878' : PIEL[a.piel]);
  const pelo = COLORES[a.colorPelo], gorro = COLORES[a.colorGorro], ropa = COLORES[a.colorRopa], extra = COLORES[a.colorExtra];
  const pant = COLORES[a.pantalon], ancho = a.ancho || 1;
  c.save();

  // detrás del cuerpo
  if (a.extra === 'capa') papel(c, extra, (k) => { k.moveTo(-14, -40); k.lineTo(14, -40); k.quadraticCurveTo(30, -18, 33, -5); k.lineTo(18, -9); k.lineTo(6, -4); k.lineTo(-8, -9); k.lineTo(-20, -4); k.lineTo(-33, -6); k.quadraticCurveTo(-28, -22, -14, -40); });
  if (a.extra === 'alas') for (const s of [-1, 1]) papel(c, extra, (k) => { k.moveTo(s * 10, -34); k.quadraticCurveTo(s * 34, -56, s * 47, -44); k.lineTo(s * 41, -34); k.lineTo(s * 44, -25); k.lineTo(s * 34, -23); k.lineTo(s * 32, -14); k.quadraticCurveTo(s * 18, -14, s * 10, -22); k.closePath(); });
  if (a.extra === 'mochila') papel(c, extra, caja(-27, -41, 54, 32, 10));
  if (a.extra === 'cola') papel(c, extra, (k) => { k.moveTo(8, -16); k.quadraticCurveTo(36, -6, 40, -30); k.quadraticCurveTo(42, -40, 35, -40); k.quadraticCurveTo(34, -20, 12, -26); k.closePath(); });
  if (a.pelo === 'largo') papel(c, pelo, (k) => { k.moveTo(-30, -70); k.quadraticCurveTo(-38, -36, -29, -26); k.lineTo(29, -26); k.quadraticCurveTo(38, -36, 30, -70); k.closePath(); });
  if (a.pelo === 'coletas') for (const s of [-1, 1]) papel(c, pelo, (k) => { k.moveTo(s * 25, -74); k.quadraticCurveTo(s * 50, -80, s * 47, -44); k.quadraticCurveTo(s * 38, -48, s * 26, -60); k.closePath(); });
  if (a.pelo === 'rizado') for (const [x, y] of [[-27, -56], [-31, -70], [-24, -85], [-9, -95], [9, -95], [24, -85], [31, -70], [27, -56]]) papel(c, pelo, ovalo(x, y, 12));

  // piernas y zapatos
  for (const s of [-1, 1]) {
    const alza = Math.max(0, s * paso) * 5;
    papel(c, pant, caja(s * 9 * ancho - 8, -16 - alza, 16, 13, 3));
    papel(c, zombi ? piel : '#26232f', ovalo(s * 10 * ancho, -3 - alza, 10, 4.4));
  }
  // brazos caídos
  if (!brazos) for (const s of [-1, 1]) { papel(c, a.ropa === 'overol' ? '#f4f1ea' : ropa, ovalo(s * 22 * ancho, -27, 7, 13, s * -0.35)); papel(c, a.guantes || tono(ropa, -0.35), ovalo(s * 26 * ancho, -17, 6)); }
  // cuerpo
  const base = a.ropa === 'vestido' ? 29 : 23 * ancho, sup = 17 * ancho;
  const cuerpo = (k) => { k.moveTo(-sup, -43); k.lineTo(sup, -43); k.quadraticCurveTo(base + 1, -30, base, -12); k.quadraticCurveTo(0, -7, -base, -12); k.quadraticCurveTo(-base - 1, -30, -sup, -43); };
  papel(c, a.ropa === 'overol' ? '#f4f1ea' : ropa, cuerpo);
  c.save(); c.beginPath(); cuerpo(c); c.clip();
  const osc = tono(ropa, -0.3), cla = tono(ropa, 0.55);
  if (a.ropa === 'chaqueta') { trazo(c, osc, 2, (k) => { k.moveTo(0, -43); k.lineTo(0, -8); }); c.fillStyle = osc; for (const y of [-32, -24, -16]) { c.beginPath(); c.arc(4.5, y, 1.8, 0, TAU); c.fill(); } }
  if (a.ropa === 'sudadera') { papel(c, osc, caja(-12, -22, 24, 12, 5)); trazo(c, cla, 1.6, (k) => { k.moveTo(-5, -38); k.lineTo(-6, -27); k.moveTo(5, -38); k.lineTo(6, -27); }); }
  if (a.ropa === 'rayas') { c.fillStyle = cla; for (const y of [-35, -25, -15]) c.fillRect(-40, y, 80, 5); }
  if (a.ropa === 'overol') { c.fillStyle = ropa; c.fillRect(-40, -24, 80, 20); c.fillRect(-12, -35, 24, 14); c.fillRect(-13, -45, 5, 14); c.fillRect(8, -45, 5, 14); c.fillStyle = '#ffd23f'; for (const x of [-10, 10]) { c.beginPath(); c.arc(x, -32, 2, 0, TAU); c.fill(); } }
  if (a.ropa === 'vestido') { c.fillStyle = cla; for (const [x, y] of [[-9, -34], [8, -31], [-17, -20], [0, -22], [16, -17], [-8, -13], [9, -12]]) { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); } }
  if (a.ropa === 'armadura') { c.fillStyle = cla; c.fillRect(-2, -44, 4, 36); trazo(c, osc, 2, (k) => { k.moveTo(-30, -28); k.quadraticCurveTo(0, -20, 30, -28); }); c.fillStyle = osc; for (const x of [-12, 12]) { c.beginPath(); c.arc(x, -34, 2, 0, TAU); c.fill(); } }
  if (a.ropa === 'estrella') { c.fillStyle = '#ffe27a'; c.beginPath(); estrella(0, -25, 10)(c); c.fill(); }
  if (a.ropa === 'traje') { c.fillStyle = '#f4f1ea'; c.beginPath(); poli(-9, -44, 9, -44, 0, -20)(c); c.fill(); c.fillStyle = '#e2473f'; c.beginPath(); poli(-3, -40, 3, -40, 4, -24, 0, -19, -4, -24)(c); c.fill(); }
  if (zombi) { c.fillStyle = piel; c.beginPath(); poli(-24, -13, -18, -21, -13, -14, -8, -19, -4, -8, -24, -6)(c); c.fill(); c.fillStyle = 'rgba(60,70,30,.45)'; c.beginPath(); c.ellipse(9, -30, 4, 3, 0.4, 0, TAU); c.fill(); }
  c.restore();
  if (a.extra === 'mochila') trazo(c, extra, 4, (k) => { k.moveTo(-12, -42); k.lineTo(-14, -22); k.moveTo(12, -42); k.lineTo(14, -22); });

  // cabeza
  papel(c, piel, ovalo(0, -66, 32, 28));
  if (a.extra === 'bufanda') { papel(c, extra, caja(-21, -44, 42, 9, 4.5)); papel(c, tono(extra, -0.15), (k) => { k.moveTo(9, -38); k.lineTo(19, -38); k.lineTo(22, -20); k.lineTo(11, -19); k.closePath(); }); }
  c.save(); c.beginPath(); ovalo(0, -66, 32, 28)(c); c.clip();
  if (zombi) { c.fillStyle = 'rgba(70,90,35,.35)'; c.beginPath(); c.ellipse(20, -78, 7, 5, 0.5, 0, TAU); c.ellipse(-22, -55, 5, 4, 0, 0, TAU); c.fill(); }
  else { c.fillStyle = 'rgba(255,90,90,.2)'; c.beginPath(); c.ellipse(-20, -54, 5.5, 3.5, 0, 0, TAU); c.ellipse(20, -54, 5.5, 3.5, 0, 0, TAU); c.fill(); }
  c.restore();
  // pelo de adelante
  const casco = (k) => { k.moveTo(-32, -66); k.bezierCurveTo(-32, -104, 32, -104, 32, -66); };
  if (a.pelo === 'corto' || a.pelo === 'coletas') papel(c, pelo, (k) => { casco(k); k.quadraticCurveTo(24, -82, 4, -83); k.quadraticCurveTo(-22, -84, -32, -66); });
  if (a.pelo === 'flequillo' || a.pelo === 'largo') papel(c, pelo, (k) => { casco(k); k.lineTo(25, -77); k.lineTo(17, -73); k.lineTo(9, -78); k.lineTo(0, -74); k.lineTo(-9, -78); k.lineTo(-17, -73); k.lineTo(-25, -77); k.closePath(); });
  if (a.pelo === 'rizado') for (const [x, y] of [[-20, -84], [-7, -89], [7, -89], [20, -84]]) papel(c, pelo, ovalo(x, y, 8.5));
  if (a.pelo === 'cresta') papel(c, pelo, poli(-7, -84, -14, -100, -5, -97, -4, -111, 3, -100, 10, -108, 9, -95, 16, -95, 8, -84));
  if (a.pelo === 'moño') { papel(c, pelo, ovalo(0, -100, 11, 10)); papel(c, pelo, (k) => { casco(k); k.quadraticCurveTo(16, -88, 0, -87); k.quadraticCurveTo(-16, -88, -32, -66); }); }
  if (a.pelo === 'puntas') papel(c, pelo, poli(-32, -68, -40, -86, -26, -86, -26, -102, -12, -94, -3, -110, 6, -95, 20, -104, 22, -89, 39, -90, 32, -68, 20, -80, 6, -78, -10, -81, -22, -77));

  caraOjos(c, a.ojos, zombi, piel);
  caraBoca(c, a.boca, zombi, pelo);
  poner(c, a.gorro, gorro);
  // brazos al frente, encima de todo
  if (brazos) for (const [x, y] of [[-14, -33], [15, -29]]) { papel(c, ropa, (k) => { k.moveTo(x, y - 6); k.lineTo(x + 20, y - 5); k.lineTo(x + 20, y + 5); k.lineTo(x, y + 7); k.closePath(); }); papel(c, piel, ovalo(x + 25, y, 6.5, 5.5)); }
  c.restore();
}

function caraOjos(c, tipo, zombi, piel) {
  if (zombi && tipo !== 'lentes') {
    papel(c, '#fffbe0', ovalo(-10, -68, 10.5, 11)); papel(c, '#fffbe0', ovalo(11, -67, 8.5, 9));
    c.fillStyle = '#d5372f'; c.beginPath(); c.arc(-7, -66, 2.3, 0, TAU); c.fill(); c.beginPath(); c.arc(8, -69, 2, 0, TAU); c.fill();
    if (tipo === 'enojados') trazo(c, '#33402a', 3.4, (k) => { k.moveTo(-21, -84); k.lineTo(-4, -76); k.moveTo(22, -83); k.lineTo(5, -75); });
    return;
  }
  if (tipo === 'oscuros') { papel(c, '#22202b', caja(-23, -76, 21, 15, 6)); papel(c, '#22202b', caja(2, -76, 21, 15, 6)); trazo(c, '#22202b', 3, (k) => { k.moveTo(-31, -71); k.lineTo(31, -71); }); trazo(c, '#fff', 2, (k) => { k.moveTo(-18, -72); k.lineTo(-14, -72); k.moveTo(7, -72); k.lineTo(11, -72); }); return; }
  for (const s of [-1, 1]) papel(c, '#ffffff', ovalo(s * 10.5, -68, 10, 11.5, s * 0.18));
  c.fillStyle = '#1d1a26';
  const pupila = (x, y, r = 2.6) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  if (tipo === 'locos') { pupila(-14, -72, 1.8); pupila(8, -63, 4); } else { pupila(-6.5, -67); pupila(6.5, -67); }
  if (tipo === 'enojados') trazo(c, '#1d1a26', 3.2, (k) => { k.moveTo(-21, -83); k.lineTo(-4, -76); k.moveTo(21, -83); k.lineTo(4, -76); });
  if (tipo === 'dormidos') for (const s of [-1, 1]) { c.save(); c.beginPath(); c.rect(s * 10.5 - 12, -81, 24, 12); c.clip(); papel(c, tono(piel, -0.12), ovalo(s * 10.5, -68, 10.4, 11.9, s * 0.18)); c.restore(); trazo(c, '#1d1a26', 1.6, (k) => { k.moveTo(s * 10.5 - 10, -69); k.lineTo(s * 10.5 + 10, -69); }); }
  if (tipo === 'pestañas') for (const s of [-1, 1]) trazo(c, '#1d1a26', 2, (k) => { for (const [x, y, p, q] of [[17, -77, 22, -82], [20, -72, 26, -75], [12, -79, 14, -86]]) { k.moveTo(s * x, y); k.lineTo(s * p, q); } });
  if (tipo === 'lentes') { for (const s of [-1, 1]) trazo(c, '#22202b', 2.6, (k) => k.ellipse(s * 11.5, -68, 12.5, 12.5, 0, 0, TAU)); trazo(c, '#22202b', 2.6, (k) => { k.moveTo(-24, -69); k.lineTo(-31, -71); k.moveTo(24, -69); k.lineTo(31, -71); }); }
  if (tipo === 'parche') { trazo(c, '#22202b', 2.4, (k) => { k.moveTo(-28, -80); k.lineTo(29, -58); }); papel(c, '#22202b', ovalo(10.5, -67, 11, 11.5)); }
}

function caraBoca(c, tipo, zombi, pelo) {
  const n = '#1d1a26', abierta = (f) => { c.fillStyle = '#5a1626'; c.beginPath(); f(c); c.fill(); };
  if (zombi) {
    abierta((k) => { k.moveTo(-11, -52); k.lineTo(12, -53); k.quadraticCurveTo(10, -42, 0, -42); k.quadraticCurveTo(-10, -42, -11, -52); });
    c.fillStyle = '#fffbe0'; for (const [x, y] of [[-7, -52], [1, -52.5], [7, -53]]) c.fillRect(x, y, 4, 4); c.fillRect(-3, -46, 4, 4);
    return;
  }
  if (tipo === 'sonrisa') trazo(c, n, 2.2, (k) => k.arc(0, -56, 9, 0.35, Math.PI - 0.35));
  if (tipo === 'seria') trazo(c, n, 2.2, (k) => { k.moveTo(-6, -49); k.lineTo(6, -49); });
  if (tipo === 'malvada') trazo(c, n, 2.2, (k) => { k.moveTo(-8, -49); k.quadraticCurveTo(3, -44, 11, -53); });
  if (tipo === 'dientes') { papel(c, '#fff', (k) => { k.moveTo(-12, -53); k.lineTo(12, -53); k.quadraticCurveTo(9, -42, 0, -42); k.quadraticCurveTo(-9, -42, -12, -53); }); trazo(c, n, 1.1, (k) => { for (const x of [-6, 0, 6]) { k.moveTo(x, -53); k.lineTo(x, -43.5); } }); }
  if (tipo === 'lengua' || tipo === 'gritona') { abierta(tipo === 'gritona' ? ovalo(0, -47, 7.5, 6.5) : (k) => { k.moveTo(-10, -52); k.lineTo(10, -52); k.arc(0, -52, 10, 0, Math.PI); }); papel(c, '#ff7d94', tipo === 'gritona' ? ovalo(0, -43.5, 4.5, 2.4) : ovalo(3, -43, 4.5, 6)); }
  if (tipo === 'colmillos') { trazo(c, n, 2.2, (k) => { k.moveTo(-10, -52); k.quadraticCurveTo(0, -46, 10, -52); }); for (const x of [-6, 6]) papel(c, '#fff', poli(x - 3, -50, x + 3, -50, x, -42)); }
  if (tipo === 'bigote') { papel(c, pelo, (k) => { k.moveTo(0, -54); k.quadraticCurveTo(12, -58, 18, -48); k.quadraticCurveTo(8, -46, 0, -50); k.quadraticCurveTo(-8, -46, -18, -48); k.quadraticCurveTo(-12, -58, 0, -54); }); trazo(c, n, 1.8, (k) => { k.moveTo(-4, -44); k.lineTo(4, -44); }); }
}

function poner(c, tipo, color) {
  const osc = tono(color, -0.25), cla = tono(color, 0.4);
  const tapa = (alto = -106) => (k) => { k.moveTo(-32, -76); k.bezierCurveTo(-30, alto, 30, alto, 32, -76); k.quadraticCurveTo(0, -86, -32, -76); };
  if (tipo === 'pompon') { papel(c, color, tapa(-110)); papel(c, osc, (k) => { k.moveTo(-34, -74); k.quadraticCurveTo(0, -85, 34, -74); k.lineTo(33, -83); k.quadraticCurveTo(0, -94, -33, -83); k.closePath(); }); papel(c, cla, estrella(0, -105, 10, 9, 0.72)); }
  if (tipo === 'gorra') { papel(c, color, tapa(-108)); papel(c, osc, (k) => { k.moveTo(2, -82); k.quadraticCurveTo(34, -88, 48, -74); k.quadraticCurveTo(28, -75, 4, -76); k.closePath(); }); papel(c, cla, ovalo(0, -100, 3.5, 2)); }
  if (tipo === 'gato') { for (const s of [-1, 1]) { papel(c, color, poli(s * 8, -92, s * 31, -78, s * 28, -106)); papel(c, '#ffb3c7', poli(s * 15, -91, s * 27, -83, s * 25.5, -98)); } trazo(c, osc, 3, (k) => k.arc(0, -66, 29.5, -2.5, -0.64)); }
  if (tipo === 'mago') { papel(c, color, (k) => { k.moveTo(-26, -84); k.quadraticCurveTo(-10, -112, 10, -136); k.quadraticCurveTo(12, -106, 27, -84); k.closePath(); }); papel(c, osc, ovalo(0, -83, 40, 7)); c.fillStyle = '#ffe27a'; for (const [x, y, r] of [[-6, -96, 5], [9, -101, 3.5], [6, -118, 3]]) { c.beginPath(); estrella(x, y, r)(c); c.fill(); } }
  if (tipo === 'vikingo') { for (const s of [-1, 1]) papel(c, '#f6ecd2', (k) => { k.moveTo(s * 26, -88); k.quadraticCurveTo(s * 46, -88, s * 42, -112); k.quadraticCurveTo(s * 34, -98, s * 24, -98); k.closePath(); }); papel(c, color, tapa(-112)); papel(c, osc, (k) => { k.moveTo(-34, -75); k.quadraticCurveTo(0, -86, 34, -75); k.lineTo(33, -82); k.quadraticCurveTo(0, -93, -33, -82); k.closePath(); }); papel(c, osc, caja(-4, -104, 8, 20, 3)); }
  if (tipo === 'corona') { papel(c, color, poli(-23, -84, -27, -108, -14, -97, 0, -113, 14, -97, 27, -108, 23, -84)); c.fillStyle = '#e2473f'; for (const x of [-13, 0, 13]) { c.beginPath(); c.arc(x, -90, 2.6, 0, TAU); c.fill(); } }
  if (tipo === 'pirata') { papel(c, color, (k) => { k.moveTo(-42, -80); k.quadraticCurveTo(-26, -88, -20, -102); k.quadraticCurveTo(0, -118, 20, -102); k.quadraticCurveTo(26, -88, 42, -80); k.quadraticCurveTo(0, -92, -42, -80); }); papel(c, '#fff', ovalo(0, -100, 6, 5.5)); c.fillStyle = '#1d1a26'; c.beginPath(); c.arc(-2.3, -100, 1.4, 0, TAU); c.arc(2.3, -100, 1.4, 0, TAU); c.fill(); }
  if (tipo === 'audifonos') { trazo(c, osc, 5, (k) => k.arc(0, -68, 33, Math.PI * 1.02, -0.06)); for (const s of [-1, 1]) papel(c, color, caja(s * 33 - 6, -77, 12, 21, 6)); }
  if (tipo === 'banda') papel(c, color, (k) => { k.moveTo(-32, -74); k.quadraticCurveTo(0, -84, 32, -74); k.lineTo(30, -82); k.quadraticCurveTo(0, -93, -30, -82); k.closePath(); });
}

/* ---------- Zombis ---------- */
const z = (o) => ({ ...INICIAL, extra: 'ninguno', gorro: 'ninguno', ojos: 'normales', pantalon: 9, ...o });
export const VECINOS = [
  z({ pelo: 'corto', colorPelo: 10, ropa: 'rayas', colorRopa: 0 }),
  z({ pelo: 'largo', colorPelo: 2, ropa: 'vestido', colorRopa: 7 }),
  z({ pelo: 'ninguno', gorro: 'gorra', colorGorro: 5, ropa: 'overol', colorRopa: 5 }),
  z({ pelo: 'rizado', colorPelo: 9, ropa: 'chaqueta', colorRopa: 6 }),
  z({ pelo: 'puntas', colorPelo: 11, ropa: 'sudadera', colorRopa: 9 }),
  z({ pelo: 'ninguno', gorro: 'pompon', colorGorro: 3, ropa: 'chaqueta', colorRopa: 10 })
];
export const TIPOS = {
  corredor: z({ pelo: 'puntas', colorPelo: 1, gorro: 'banda', colorGorro: 0, ropa: 'rayas', colorRopa: 2, ojos: 'enojados', pielHex: '#c8d56a' }),
  gordo: z({ pelo: 'corto', colorPelo: 11, ropa: 'overol', colorRopa: 3, ancho: 1.5, pielHex: '#8fb56a' }),
  escupe: z({ pelo: 'ninguno', ropa: 'sudadera', colorRopa: 6, pielHex: '#b48fd0' }),
  director: z({ pelo: 'corto', colorPelo: 9, ropa: 'traje', colorRopa: 11, ojos: 'enojados', ancho: 1.25 }),
  cartero: z({ pelo: 'ninguno', gorro: 'gorra', colorGorro: 5, ropa: 'chaqueta', colorRopa: 5, extra: 'mochila', colorExtra: 10, ojos: 'enojados', ancho: 1.1 })
};
export function dibujarGallina(c) {
  for (const s of [-1, 1]) trazo(c, '#d98a2b', 3, (k) => { k.moveTo(s * 6, -10); k.lineTo(s * 7, -1); k.lineTo(s * 7 + 7, -1); });
  papel(c, '#e9efd9', (k) => { k.moveTo(-34, -40); k.quadraticCurveTo(-24, -26, -6, -30); k.quadraticCurveTo(6, -50, 18, -54); k.quadraticCurveTo(34, -40, 24, -20); k.quadraticCurveTo(0, 0, -20, -12); k.quadraticCurveTo(-32, -20, -34, -40); });
  papel(c, '#c9d6b0', ovalo(-4, -22, 11, 7, 0.3));
  papel(c, '#d5372f', poli(10, -52, 10, -63, 16, -57, 20, -65, 24, -56, 27, -50));
  papel(c, '#fffbe0', ovalo(21, -46, 6)); c.fillStyle = '#d5372f'; c.beginPath(); c.arc(23, -46, 2, 0, TAU); c.fill();
  papel(c, '#f0a02b', poli(27, -44, 40, -40, 27, -36));
}
export function dibujarMuneco(c) {
  papel(c, '#dfeaf2', ovalo(0, -20, 34, 22)); papel(c, '#eaf3f9', ovalo(0, -48, 26, 19)); papel(c, '#f6fbff', ovalo(0, -78, 25, 22));
  for (const s of [-1, 1]) trazo(c, '#5d412c', 4, (k) => { k.moveTo(s * 22, -50); k.lineTo(s * 42, -66); k.lineTo(s * 50, -64); k.moveTo(s * 42, -66); k.lineTo(s * 45, -76); });
  c.fillStyle = '#2b2b36'; for (const y of [-54, -46, -26]) { c.beginPath(); c.arc(0, y, 3, 0, TAU); c.fill(); }
  papel(c, '#c9fb6e', ovalo(-9, -82, 6, 7)); papel(c, '#c9fb6e', ovalo(9, -82, 6, 7)); c.fillStyle = '#d5372f'; for (const x of [-8, 8]) { c.beginPath(); c.arc(x, -81, 2.4, 0, TAU); c.fill(); }
  trazo(c, '#2b2b36', 3.4, (k) => { k.moveTo(-19, -95); k.lineTo(-4, -89); k.moveTo(19, -95); k.lineTo(4, -89); });
  papel(c, '#ff8a2b', poli(-2, -78, 24, -72, -2, -71));
  c.fillStyle = '#2b2b36'; c.beginPath(); poli(-14, -68, -8, -64, -3, -68, 2, -63, 7, -68, 14, -65, 10, -58, -10, -58)(c); c.fill();
  papel(c, '#2b2b36', caja(-24, -101, 48, 6, 3)); papel(c, '#2b2b36', caja(-16, -124, 32, 24, 3)); c.fillStyle = '#d5372f'; c.fillRect(-16, -108, 32, 6);
}
export function dibujarGato(c) {
  trazo(c, '#ff9d3c', 6, (k) => { k.moveTo(-16, -14); k.quadraticCurveTo(-34, -16, -30, -36); });
  papel(c, '#ff9d3c', ovalo(-2, -13, 18, 12));
  for (const s of [-1, 1]) papel(c, '#ff9d3c', poli(6 + s * 4, -42, 6 + s * 17, -34, 6 + s * 15, -52));
  papel(c, '#ff9d3c', ovalo(6, -30, 18, 15));
  for (const s of [-1, 1]) { papel(c, '#eaffc9', ovalo(6 + s * 7, -32, 5.5, 6)); c.fillStyle = '#d5372f'; c.beginPath(); c.arc(7 + s * 6, -32, 2.6, 0, TAU); c.fill(); }
  trazo(c, '#7a3d12', 1.6, (k) => { k.moveTo(1, -22); k.lineTo(6, -24); k.lineTo(11, -22); });
}
export { papel, ovalo, poli, caja, trazo };
