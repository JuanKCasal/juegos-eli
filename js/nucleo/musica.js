// Música original hecha por código: bajo, melodía, acompañamiento y golpes suaves. No hay archivos de sonido.
// Un reloj revisa cada tanto y programa las notas con un poco de adelanto sobre el tiempo del audio, así no se atrasan.
const ADELANTO = 0.3, REVISA = 90;   // segundos programados por delante; milisegundos entre revisiones
const MENOR = [0, 3, 5, 7, 10], MAYOR = [0, 2, 4, 7, 9]; // escalas de cinco notas

/* Cada tema: ocho compases de ocho pasos; suenan A y luego B, que es A con otro final, y se repite.
   Melodía: un número es un grado de la escala (5 es el primero, una octava arriba), «.» es silencio y «-» alarga la nota.
   bajo: grado de cada compás. ritmo: pasos en que toca el bajo. golpe: «b» grave, «c» agudo. */
const TEMAS = {
  zombis: {
    pulso: 134, raiz: 110, escala: MENOR, ritmo: 'x..x..x.', golpe: 'b.c.b.cc', tipo: 'triangle', bajo: [0, 0, 2, 2, 1, -1, -2, 0],
    a: '0.2.3.2. 4-3.2--. 0.2.3.5. 4---2--. 5.4.3.4. 3-2.0--. 2.3.2.0. 0----...',
    b: '0.2.3.2. 4-3.2--. 0.2.3.5. 4---2--. 5.7.5.4. 5-4.3--. 2.4.3.2. 0---5--.'
  },
  carriles: {
    pulso: 152, raiz: 146.83, escala: MAYOR, ritmo: 'x.xx.xx.', golpe: 'b.cbb.c.', tipo: 'triangle', bajo: [0, 0, -1, -1, -2, -2, 1, 0],
    a: '0.0.1.2. 4---2--. 4.3.2.1. 2-----.. 3.3.4.5. 6---5--. 4.2.1.2. 0-----..',
    b: '0.0.1.2. 4---2--. 4.3.2.1. 2-----.. 5.5.6.7. 8---7--. 5.4.2.1. 0---5--.'
  },
  bastion: {
    pulso: 104, raiz: 98, escala: [0, 2, 3, 7, 9], ritmo: 'x..x.x..', golpe: 'b..cb.c.', tipo: 'triangle', bajo: [0, 0, -1, -1, 1, -1, 3, 0],
    a: '0--2.3-. 2-1-0--. 3--4.5-. 4-3-2--. 5--4.3-. 2-3-1--. 3-2-1.2. 0-----..',
    b: '0--2.3-. 2-1-0--. 3--4.5-. 7-5-4--. 5--7.5-. 4-3-2--. 3-2-1.2. 0---5--.'
  },
  refugio: {
    pulso: 88, raiz: 98, escala: MAYOR, ritmo: 'x...x...', golpe: '....c...', tipo: 'sine', bajo: [0, -1, -2, 1, 0, -1, 1, 0],
    a: '4---2--1 0-----.. 2---1-0. 1-----.. 4---5--4 2-----.. 1---2-1. 0-----..',
    b: '4---2--1 0-----.. 2---1-0. 1-----.. 5---7--5 4-----.. 2---1-2. 0-----..'
  }
};
for (const t of Object.values(TEMAS)) for (const k of ['a', 'b']) t[k] = t[k].replaceAll(' ', ''); // los espacios solo separan compases
const VOLUMEN = { melodia: 0.034, bajo: 0.036, acorde: 0.011, grave: 0.038, agudo: 0.009 }; // por debajo de los efectos

/** audio: el de `crearAudio`, para usar su contexto y su limitador. activa: si la música está encendida en el menú. */
export function crearMusica(audio, activa) {
  let tema = null, tensa = false, bus = null, ruido = null, paso = 0, cuando = 0, reloj = 0;
  const nota = (g, octava) => { const t = tema, n = t.escala.length, o = Math.floor(g / n); return t.raiz * 2 ** (octava + o + (t.escala[g - o * n] + (tensa ? 2 : 0)) / 12); };
  function tono(ac, f, t, dura, volumen, tipo) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t);
    g.gain.value = 0.0001; // sin esto, la primera muestra puede salir a todo volumen: se oye un chasquido
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(volumen, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    o.connect(g).connect(bus); o.start(t); o.stop(t + dura + 0.02);
  }
  function golpe(ac, t, grave) {
    if (!ruido) { ruido = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.12), ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido;
    q.type = grave ? 'lowpass' : 'highpass'; q.frequency.value = grave ? 190 : 5200;
    g.gain.value = 0.0001; g.gain.setValueAtTime(grave ? VOLUMEN.grave : VOLUMEN.agudo, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (grave ? 0.11 : 0.045));
    s.connect(q).connect(g).connect(bus); s.start(t);
  }
  function programar(ac, t, largo) {
    const q = tema, n = paso % 64, compas = n >> 3, i = n & 7, letras = paso % 128 < 64 ? q.a : q.b, c = letras[n], base = q.bajo[compas];
    if (c >= '0' && c <= '9') { let k = 1; while (letras[n + k] === '-' && n + k < 64) k++; tono(ac, nota(Number(c), 2), t, largo * (k + 0.35), VOLUMEN.melodia, q.tipo); }
    if (q.ritmo[i] === 'x') tono(ac, nota(base, i === 6 ? 1 : 0), t, largo * 1.5, VOLUMEN.bajo, 'triangle');
    if (i % 2) tono(ac, nota(base + [0, 2, 3, 2][i >> 1], 1), t, largo * 1.2, VOLUMEN.acorde, 'sine');
    const p = q.golpe[i]; if (p === 'b' || (tensa && i % 4 === 0)) golpe(ac, t, true); if (p === 'c' || (tensa && i % 2)) golpe(ac, t, false);
  }
  function revisar() {
    const ac = audio.contexto;
    if (!tema || document.hidden || !activa() || !ac || ac.state !== 'running') { callar(); return; }
    if (!bus) { bus = ac.createGain(); bus.connect(audio.salida); cuando = ac.currentTime + 0.06; }
    if (cuando < ac.currentTime) cuando = ac.currentTime + 0.03; // el teléfono se durmió un rato: no intenta recuperar
    while (cuando < ac.currentTime + ADELANTO) { const largo = 30 / (tema.pulso * (tensa ? 1.14 : 1)); programar(ac, cuando, largo); cuando += largo; paso++; }
  }
  /** Baja lo ya programado en vez de cortarlo de golpe; la próxima vez empieza con otro canal. */
  function callar() {
    if (!bus) return;
    const ac = audio.contexto, b = bus; bus = null;
    b.gain.setValueAtTime(1, ac.currentTime); b.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.12); setTimeout(() => b.disconnect(), 900);
  }
  function parar() { clearInterval(reloj); reloj = 0; callar(); }
  return {
    /** Empieza (o sigue, si ya era ese) el tema de un juego. */
    tocar(id) {
      if (tema !== TEMAS[id]) { tema = TEMAS[id]; paso = 0; }
      if (!reloj) { reloj = setInterval(revisar, REVISA); revisar(); }
    },
    /** Con un jefe en pantalla va más rápido y más alto. */
    tension(si) { tensa = !!si; },
    /** Calla y recuerda por dónde iba. */
    parar,
    /** Calla y olvida el tema: se usa al salir de un juego. */
    soltar() { parar(); tema = null; tensa = false; paso = 0; }
  };
}
