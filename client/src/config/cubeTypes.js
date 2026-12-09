/**
 * Tipos de cubo soportados: única fuente de verdad del cliente.
 * Los ids deben coincidir con server/src/models/cubeTypes.js.
 * Cada cara es un color (toda la cara) o un arreglo con un color por pegatina.
 */
export const CUBE_TYPES = Object.freeze([
  {
    id: '2x2',
    grid: 2,
    faces: {
      front: ['red', 'blue', 'green', 'yellow'],
      back: ['blue', 'green', 'yellow', 'red'],
      top: ['white', 'orange', 'white', 'orange'],
      bottom: ['orange', 'white', 'orange', 'white'],
      left: ['green', 'yellow', 'red', 'blue'],
      right: ['yellow', 'red', 'blue', 'green'],
    },
  },
  {
    id: '3x3',
    grid: 3,
    faces: {
      front: 'red',
      back: 'orange',
      top: 'white',
      bottom: 'yellow',
      left: 'green',
      right: 'blue',
    },
  },
  {
    id: '4x4',
    grid: 4,
    faces: {
      front: 'yellow',
      back: 'white',
      top: 'red',
      bottom: 'orange',
      left: 'blue',
      right: 'green',
    },
  },
]);

export const CUBE_IDS = Object.freeze(CUBE_TYPES.map((c) => c.id));

export const getCubeType = (id) => CUBE_TYPES.find((c) => c.id === id) ?? CUBE_TYPES[1];
