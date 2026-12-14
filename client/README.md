# CubeCenter — Cliente (Vue 3)

Vue 3 + Vite + Vue Router + Pinia + Axios. Fase 2 completa: base y proxy, layout, inicio/login/registro, cronómetro y tutoriales, y librería de componentes (2.5).

| Carpeta                  | Propósito                                                          |
| ------------------------ | ------------------------------------------------------------------ |
| `src/api/`               | Cliente HTTP (Axios) y funciones que llaman a la API               |
| `src/assets/`            | Imágenes, fuentes y estilos globales                               |
| `src/components/layout/` | Estructura de página: `AppLayout`, `AppNavbar`, `AppFooter`        |
| `src/components/ui/`     | Librería de componentes (ver abajo)                                |
| `src/config/`            | Datos de configuración: enlaces del menú y redes sociales          |
| `src/composables/`       | Lógica reutilizable con la Composition API (`useTimer`, `useAuth`) |
| `src/features/`          | Módulos por dominio: `auth/`, `timer/`, `tutorials/`               |
| `src/router/`            | Rutas (Vue Router) y guardias de navegación                        |
| `src/stores/`            | Estado global (Pinia)                                              |
| `src/views/`             | Una vista por página, delgadas: ensamblan componentes y features   |
| `public/`                | Archivos estáticos que se copian tal cual                          |

## Librería de componentes (`src/components/ui/`)

Regla: si un patrón visual se repite en dos lugares, es un componente de `ui/`. Las vistas y las _features_ solo los ensamblan.

| Componente                   | Para qué sirve                                                                |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `AppButton`                  | Botón o enlace (`primary` / `secondary` / `danger`), con estado `loading`     |
| `IconButton`                 | Botón de solo ícono; `label` obligatorio (nombre accesible), admite `pressed` |
| `BaseInput`                  | Campo con etiqueta, ícono, error accesible y ojo para contraseñas             |
| `SegmentedControl`           | Opciones excluyentes en "pastillas" (radios accesibles, `v-model`)            |
| `AppAlert`                   | Resultado de una acción: `error` / `success` / `info`, con título opcional    |
| `StateMessage`               | Estado de una región de datos: vacío, cargando o con error                    |
| `PageHeader`                 | Título de página con degradado y contenido opcional debajo                    |
| `SectionHeading`             | Encabezado de sección: nivel semántico y tamaño visual independientes         |
| `GlassCard`                  | Tarjeta de cristal                                                            |
| `ConfirmDialog`              | Confirmación modal sobre `<dialog>` nativo (`v-model:open`)                   |
| `StatusBadge`                | Indicador de estado de conexión                                               |
| `RubikCube`, `FloatingCubes` | Ilustraciones del cubo y fondo animado                                        |

Los colores, el degradado de los títulos y las superficies viven como variables CSS en `assets/styles/main.css` (`--color-danger-text`, `--color-inset`, `--gradient-title`…). No se escriben valores sueltos en los componentes.

**Galería:** con `npm run dev`, abre `/componentes` para ver todas las piezas y sus variantes. Una prueba comprueba que cada componente de `ui/` aparezca en ella.

## Comandos

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
npm run lint
npm test         # lógica pura (node:test) + integridad de los componentes
```
