/**
 * Datos del cubo "desarmado" de la página 404: 26 piezas (un 3x3x3 sin el núcleo),
 * cada una con las caras que se ven desde afuera y un destino aleatorio para la explosión.
 * Lógica pura (sin DOM) para poder probarla; `random` es inyectable.
 */
export const SIZE = 3;

export const FACE_COLORS = Object.freeze({
  front: 'red',
  back: 'orange',
  top: 'white',
  bottom: 'yellow',
  left: 'green',
  right: 'blue',
});

/** Caras visibles de la pieza en la posición (x, y, z) del cubo. */
export function visibleFaces(x, y, z) {
  const last = SIZE - 1;
  const names = [];
  if (x === 0) names.push('left');
  if (x === last) names.push('right');
  if (y === 0) names.push('top');
  if (y === last) names.push('bottom');
  if (z === 0) names.push('front');
  if (z === last) names.push('back');
  return names.map((name) => ({ name, color: FACE_COLORS[name] }));
}

/** Destino de una pieza al explotar: desplazamiento (px), rotación (°) y escala. */
export function randomAway(random = Math.random) {
  return {
    tx: Math.round((random() - 0.5) * 800),
    ty: Math.round((random() - 0.5) * 800),
    tz: Math.round((random() - 0.5) * 800),
    rx: Math.round(random() * 360),
    ry: Math.round(random() * 360),
    rz: Math.round(random() * 360),
    scale: Number((0.8 + random() * 0.4).toFixed(2)),
  };
}

export function buildPieces(random = Math.random) {
  const center = Math.floor(SIZE / 2);
  const pieces = [];
  for (let z = 0; z < SIZE; z++) {
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        if (x === center && y === center && z === center) continue; // el núcleo no se ve
        pieces.push({
          id: `${x}${y}${z}`,
          x: x - center,
          y: y - center,
          z: z - center,
          faces: visibleFaces(x, y, z),
          away: randomAway(random),
        });
      }
    }
  }
  return pieces;
}
