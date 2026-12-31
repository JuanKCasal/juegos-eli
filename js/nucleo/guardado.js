// Guardado en localStorage. El origen se comparte con otras apps de juankcasal.github.io:
// toda clave lleva el prefijo «je:» y aquí nunca se usa localStorage.clear().
const PREFIJO = 'je:';

export function crearGuardado(espacio) {
  const clave = (k) => `${PREFIJO}${espacio}:${k}`;
  return {
    leer(k, porDefecto = null) {
      try {
        const v = localStorage.getItem(clave(k));
        return v === null ? porDefecto : JSON.parse(v);
      } catch { return porDefecto; }
    },
    escribir(k, valor) {
      try { localStorage.setItem(clave(k), JSON.stringify(valor)); } catch { /* sin espacio o modo privado */ }
    }
  };
}
