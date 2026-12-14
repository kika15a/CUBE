import { faDiagramProject, faStopwatch, faUsers } from '@fortawesome/free-solid-svg-icons';

import { CUBE_TYPES } from '@/config/cubeTypes';

const DESCRIPTIONS = {
  '2x2':
    'El cubo 2x2 es perfecto para principiantes. Aunque parece simple, requiere estrategias únicas para resolverlo.',
  '3x3':
    'El clásico cubo de Rubik 3x3, el rompecabezas más famoso del mundo. Perfecto para todos los niveles.',
  '4x4':
    'Para los que buscan un desafío mayor. El cubo 4x4 introduce nuevas complejidades con sus centros y aristas.',
};

/** Contenido de la página de inicio como datos (los colores salen de config/cubeTypes). */
export const CUBES = Object.freeze(
  CUBE_TYPES.map((cube) => ({ ...cube, title: cube.id, description: DESCRIPTIONS[cube.id] })),
);

export const FEATURES = Object.freeze([
  {
    id: 'accesible',
    icon: faUsers,
    title: 'Accesible a todo público',
    description:
      'Nuestros recursos y tutoriales están diseñados para ser comprendidos por personas de todas las edades y niveles.',
  },
  {
    id: 'algoritmos',
    icon: faDiagramProject,
    title: 'Algoritmos avanzados',
    description:
      'Aprende métodos de resolución eficientes con algoritmos probados por campeones mundiales.',
  },
  {
    id: 'tiempos',
    icon: faStopwatch,
    title: 'Registro de tiempos',
    description:
      'Registra y compara tus tiempos de resolución para mejorar y competir con otros cubers.',
  },
]);
