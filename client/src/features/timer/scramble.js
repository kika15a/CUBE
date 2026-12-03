/**
 * Generador de mezclas (scramble) en notación estándar.
 * Caracteres usados: letras, dígitos y apóstrofe (los acepta la validación del servidor).
 */
const AXIS = { U: 0, D: 0, L: 1, R: 1, F: 2, B: 2 };
const SUFFIXES = ['', "'", '2'];

const CONFIG = {
  '2x2': { length: 9, faces: ['U', 'R', 'F'], wide: false },
  '3x3': { length: 20, faces: ['U', 'D', 'L', 'R', 'F', 'B'], wide: false },
  '4x4': { length: 40, faces: ['U', 'D', 'L', 'R', 'F', 'B'], wide: true },
};

/**
 * @param {string} cube '2x2' | '3x3' | '4x4'
 * @param {() => number} [random] inyectable para pruebas deterministas
 * @returns {string} p. ej. "R U' F2 D L' ..."
 */
export function generateScramble(cube, random = Math.random) {
  const config = CONFIG[cube];
  if (!config) throw new RangeError(`Tipo de cubo no soportado: ${cube}`);

  const moves = [];
  let last = null;
  let beforeLast = null;

  while (moves.length < config.length) {
    const face = config.faces[Math.floor(random() * config.faces.length)];
    if (face === last) continue; // nunca la misma cara dos veces seguidas
    // evita "R L R": mismo eje alternando la misma cara (movimientos redundantes)
    if (last && AXIS[face] === AXIS[last] && face === beforeLast) continue;

    const wide = config.wide && 'URF'.includes(face) && random() < 0.35;
    const suffix = SUFFIXES[Math.floor(random() * SUFFIXES.length)];
    moves.push(`${face}${wide ? 'w' : ''}${suffix}`);
    beforeLast = last;
    last = face;
  }
  return moves.join(' ');
}
