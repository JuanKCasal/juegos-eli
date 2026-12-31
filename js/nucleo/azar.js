// Azar con semilla (mulberry32): la misma semilla repite la misma partida, útil para las pruebas.
export function crearAzar(semilla = (Math.random() * 2 ** 32) >>> 0) {
  let a = semilla >>> 0;
  const n = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { n, entre: (min, max) => min + (max - min) * n() };
}
