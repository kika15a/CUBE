import {
  faBorderAll,
  faCube,
  faGaugeHigh,
  faLayerGroup,
  faLightbulb,
  faPen,
  faPuzzlePiece,
  faStar,
  faTableCells,
  faTableCellsLarge,
} from '@fortawesome/free-solid-svg-icons';

/**
 * Contenido de los tutoriales como DATOS: agregar un método o un algoritmo
 * es añadir un objeto aquí, sin tocar ningún componente.
 *
 * step     → { title, text?, algorithms?: [{ title, moves, note? }] }
 * method   → { id, title, icon, intro?, steps: [step] }
 */

export const NOTATION = Object.freeze({
  id: 'notacion',
  icon: faPen,
  title: 'Notación Básica',
  intro: 'Para seguir los tutoriales, es esencial entender la notación estándar del cubo de Rubik:',
  items: [
    { term: 'Letras', text: 'F (Front), B (Back), R (Right), L (Left), U (Up), D (Down)' },
    { term: "Apóstrofe ( ' )", text: "Giro antihorario (ej: R')" },
    { term: 'Número 2', text: '180° (ej: U2)' },
    { term: 'Minúsculas (4x4)', text: 'Dos capas juntas (ej: u = capa superior + segunda capa)' },
  ],
  outro: 'Esta notación es universal y te permitirá seguir cualquier tutorial o algoritmo.',
});

export const GUIDES = Object.freeze([
  {
    id: '2x2',
    icon: faTableCells,
    title: 'Cubo 2x2',
    methods: [
      {
        id: '2x2-capas',
        icon: faCube,
        title: 'Método Principiantes (Capas)',
        intro: 'El cubo 2x2 es perfecto para principiantes ya que solo tiene esquinas.',
        steps: [
          {
            title: '1. Cara Blanca',
            text: 'Resuelve una cara completa intuitivamente (sin algoritmos).',
          },
          {
            title: '2. Cara Amarilla',
            algorithms: [
              {
                title: 'Algoritmo Orientación',
                moves: "R U R' U R U2 R'",
                note: 'Repite hasta que todas las piezas amarillas queden arriba.',
              },
            ],
          },
          {
            title: '3. Alinear Colores Laterales',
            algorithms: [
              {
                title: 'Algoritmo Permutación',
                moves: "U R U' L' U R' U' L",
                note: 'Gira la capa superior hasta que 1 esquina coincida, aplica según necesidad.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: '3x3',
    icon: faTableCellsLarge,
    title: 'Cubo 3x3',
    methods: [
      {
        id: '3x3-lbl',
        icon: faLayerGroup,
        title: 'Método Capas (LBL)',
        steps: [
          {
            title: '1. Cruz Blanca (Inferior)',
            text: 'Intuitivo: alinea las aristas blancas con los centros laterales.',
          },
          {
            title: '2. Esquinas Blancas',
            algorithms: [
              {
                title: 'Algoritmo',
                moves: "R U R' U'",
                note: 'Repite hasta encajar todas las esquinas.',
              },
            ],
          },
          {
            title: '3. Capa Media (Aristas)',
            algorithms: [
              { title: 'Derecha', moves: "U R U' R' U' F' U F" },
              { title: 'Izquierda', moves: "U' L' U L U F U' F'" },
            ],
          },
          {
            title: '4. Cruz Amarilla',
            algorithms: [
              {
                title: 'Punto → L → Cruz',
                moves: "F R U R' U' F'",
                note: 'Aplica 1-3 veces según el patrón.',
              },
            ],
          },
          {
            title: '5. Orientar Esquinas (OLL)',
            algorithms: [{ title: 'Clásico (Sune)', moves: "R U R' U R U2 R'" }],
          },
          {
            title: '6. Permutar Esquinas (PLL)',
            algorithms: [
              { title: 'Intercambio Horario', moves: "R' F R' B2 R F' R' B2 R2" },
              { title: 'Intercambio Antihorario', moves: "R2 B2 R F R' B2 R F' R" },
            ],
          },
          {
            title: '7. Permutar Aristas (PLL)',
            algorithms: [
              { title: 'Ciclo Horario', moves: "R U' R U R U R U' R' U' R2" },
              { title: 'Ciclo Antihorario', moves: "R2 U R U R' U' R' U' R' U R'" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: '4x4',
    icon: faBorderAll,
    title: 'Cubo 4x4',
    methods: [
      {
        id: '4x4-reduccion',
        icon: faPuzzlePiece,
        title: 'Método Principiantes (Reducción)',
        steps: [
          { title: '1. Centros (6 colores)', text: 'Intuitivo: forma bloques 2x2 en cada centro.' },
          {
            title: '2. Aristas (12 pares)',
            algorithms: [
              {
                title: 'Algoritmo Básico',
                moves: "u' R U R' F R' F' R u",
                note: 'Ubica las piezas en U y D y aplica para emparejar.',
              },
            ],
          },
          { title: '3. Resolver como 3x3', text: 'Usa el método LBL/CFOP del 3x3.' },
          {
            title: '4. Paridad OLL (Cruz imposible)',
            algorithms: [
              { title: 'Algoritmo', moves: "r U2 x r U2 r U2 r' U2 l U2 r' U2 r U2 r' U2 r'" },
            ],
          },
          {
            title: '5. Paridad PLL (2 aristas cambiadas)',
            algorithms: [{ title: 'Algoritmo', moves: 'Rw2 U2 Rw2 Uw2 Rw2 Uw2' }],
          },
        ],
      },
    ],
  },
]);

export const METHODS_SECTION = Object.freeze({
  id: 'avanzados',
  icon: faStar,
  title: 'Métodos Avanzados',
  tableTitle: 'Resumen de Métodos',
  tableIcon: faGaugeHigh,
  headers: ['Cubo', 'Nivel', 'Método', 'Algoritmos Clave'],
  groups: [
    {
      cube: '2x2',
      rows: [
        {
          level: 'Intermedio',
          method: 'Ortega',
          keys: '7 OLLs + 7 PBLs (ej: PBL: R2 U2 R2 U2 R2)',
        },
        { level: 'Avanzado', method: 'CLL/EG', keys: '42 algoritmos para última capa' },
      ],
    },
    {
      cube: '3x3',
      rows: [
        {
          level: 'Intermedio',
          method: 'CFOP',
          keys: 'F2L intuitivo + 10 OLLs 2-look + 6 PLLs 2-look',
        },
        { level: 'Avanzado', method: 'Roux/ZZ', keys: 'CMLL (42 algos) / EOLine' },
      ],
    },
    {
      cube: '4x4',
      rows: [
        {
          level: 'Intermedio',
          method: 'Yau',
          keys: 'Centros laterales → 3 aristas → centros restantes',
        },
        { level: 'Avanzado', method: 'Hoya', keys: '2 centros opuestos → aristas → bloques' },
      ],
    },
  ],
});

export const TIPS_SECTION = Object.freeze({
  id: 'consejos',
  icon: faLightbulb,
  title: 'Consejos Generales',
  reminder: {
    title: '¡Recuerda!',
    text: 'La clave es la paciencia. Empieza con el 3x3, domina el método principiante, y luego avanza a técnicas más rápidas. ¡Cada solución es un logro!',
  },
  tips: [
    { title: '1. Notación', text: "Domina F, R, U y los movimientos primos (') primero." },
    { title: '2. Finger Tricks', text: 'Usa los dedos índice y medio para los giros U y R.' },
  ],
  practiceTitle: '3. Práctica',
  practice: [
    { term: 'Principiantes', text: 'Resuelve capa por capa sin tiempos.' },
    {
      term: 'Intermedios',
      text: 'Enfócate en F2L intuitivo (3x3) o emparejamiento de aristas (4x4).',
    },
    { term: 'Avanzados', text: 'Aprende 1-2 algoritmos nuevos por sesión.' },
  ],
  resourcesTitle: '4. Recursos Recomendados',
  resources: [
    {
      title: 'CubeStation',
      text: 'Simulador y trainers para practicar algoritmos.',
      href: 'https://www.cubestation.org/',
    },
    {
      title: 'J Perm',
      text: 'Tutoriales en YouTube para todos los niveles.',
      href: 'https://www.youtube.com/c/JPerm',
    },
  ],
});
