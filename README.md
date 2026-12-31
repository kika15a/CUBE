# CubeCenter

Sitio web para amantes de los cubos Rubik: tutoriales, cronómetro y cuentas de usuario.

**Demo:** https://cubecenter-nrk5.onrender.com (puede tardar un minuto en despertar)

> **Estado:** Fases 1 y 2 completadas (incluye 2.5: librería de componentes y retiro de `legacy`). Ver [Roadmap](#roadmap).

## Estructura

```
cubecenter/                      # un solo repositorio
├── server/                      # BACKEND (API REST, Express)
│   ├── data/                    # JSON antiguos, solo para importar (ignorados por Git)
│   ├── src/
│   │   ├── config/              # variables de entorno validadas
│   │   ├── routes/              # definición de rutas
│   │   ├── controllers/         # capa HTTP
│   │   ├── services/            # lógica de negocio
│   │   ├── repositories/        # acceso a datos
│   │   ├── db/                  # conexión, migraciones e importador
│   │   ├── models/              # entidades (POO)
│   │   ├── middlewares/         # seguridad, validación, errores
│   │   ├── validators/          # esquemas Zod
│   │   ├── errors/              # jerarquía de errores
│   │   ├── app.js               # configuración de Express
│   │   └── server.js            # punto de entrada
│   ├── tests/
│   ├── scripts/
│   ├── .env.example
│   └── package.json
├── client/                      # FRONTEND (Vue 3 SPA)
│   ├── src/
│   │   ├── api/                 # cliente Axios
│   │   ├── assets/
│   │   ├── components/          # layout/ (estructura) y ui/ (librería de componentes)
│   │   ├── config/              # datos de menú y redes
│   │   ├── composables/         # lógica reutilizable
│   │   ├── features/            # auth/, timer/, tutorials/
│   │   ├── router/
│   │   ├── stores/              # Pinia
│   │   └── views/               # una por página
│   └── public/
├── .vscode/
├── docker-compose.yml           # PostgreSQL para desarrollo
├── .gitignore
└── README.md
```

## Arranque rápido

Requiere Node.js >= 22 (hay un `.nvmrc`; Node 18 y 20 ya no tienen soporte). Se usan **dos terminales** (backend y frontend).

```bash
# Terminal 1 — Backend (API en http://localhost:3000)
cd server
npm install
npm run setup:env     # crea .env o le agrega lo que falte
docker compose up -d --wait   # PostgreSQL (puerto 5433)
npm run dev

# Terminal 2 — Frontend (Vue en http://localhost:5173)
cd client
npm install
npm run dev
```

> En `server/.env` debe estar `CLIENT_ORIGIN=http://localhost:5173`.

### Base de datos

PostgreSQL corre con Docker Compose; los datos persisten en un volumen. Las migraciones (`server/src/db/migrations/`) se aplican solas al arrancar el servidor, o con `npm run db:migrate`.

Si tienes datos de la versión anterior en `server/data/*.json`, impórtalos con `npm run db:import` (desde `server/`). No borra los JSON y se puede repetir.

`docker compose down` detiene la base y conserva los datos; `docker compose down -v` **los borra**.

Las pruebas del servidor necesitan la base encendida. Cada una usa un esquema temporal, así que no tocan tus datos.

Pruebas (en una tercera terminal o con el servidor detenido):

```bash
cd server && npm test   # API, modelos, repositorios, validación y servidor del frontend
cd client && npm test   # lógica pura (tiempos, estadísticas, mezclas) e integridad de los componentes
```

## Cómo previsualizar

No necesitas ninguna API externa: todo corre en tu máquina.

- **Interfaz (Vue):** http://localhost:5173 con recarga en caliente (HMR): guardas y el navegador se actualiza solo.
- **API:** http://localhost:3000/api/health, o con la extensión _Thunder Client_ de VS Code.
- **Diagnóstico (solo desarrollo):** http://localhost:5173/estado muestra si el front y la API se comunican.
- **Librería de componentes (solo desarrollo):** http://localhost:5173/componentes muestra cada pieza de `components/ui/` con todas sus variantes.
- **Build de producción:** el servidor sirve `client/dist` si existe (ver abajo).

### Probar el build de producción

Express sirve el frontend compilado (con _fallback_ a `index.html` para las rutas de Vue Router), así que todo corre en un solo puerto:

```bash
cd client && npm run build                      # genera client/dist
cd ../server && npm start                       # API + frontend en http://localhost:3000
```

> En `server/.env` pon `CLIENT_ORIGIN=http://localhost:3000` mientras pruebes así (el origen del navegador cambia de 5173 a 3000). Déjalo en `NODE_ENV=development`: con `production` la cookie de sesión exige HTTPS.

## API

| Método | Ruta                   | Acceso  | Descripción                                          |
| ------ | ---------------------- | ------- | ---------------------------------------------------- |
| GET    | `/api/health`          | público | Estado del servidor                                  |
| POST   | `/api/auth/register`   | público | Crea cuenta (`nombre`, `apodo`, `email`, `password`) |
| POST   | `/api/auth/login`      | público | Inicia sesión                                        |
| POST   | `/api/auth/logout`     | sesión  | Cierra sesión                                        |
| GET    | `/api/auth/me`         | público | `{ autenticado, usuario }`                           |
| GET    | `/api/solves?cube=3x3` | sesión  | Tiempos del usuario (más recientes primero)          |
| POST   | `/api/solves`          | sesión  | Guarda un tiempo (`cube`, `ms`, `scramble`)          |
| DELETE | `/api/solves/:id`      | sesión  | Borra un tiempo propio                               |
| DELETE | `/api/solves?cube=3x3` | sesión  | Borra todos los tiempos (opcionalmente de un cubo)   |

El `userId` de cada tiempo sale **siempre de la sesión**, nunca del cuerpo de la petición, y toda consulta filtra por él (protección contra IDOR).

## Seguridad (tríada CIA)

| Principio            | Medidas implementadas                                                                                                                                                                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Confidencialidad** | bcrypt (costo 12), hash privado en la entidad `User` y nunca serializado, cookie `httpOnly`/`secure`/`sameSite`, secretos solo en `.env`, mensajes de login idénticos + hash señuelo (anti-enumeración por tiempos), errores 500 genéricos, helmet + CSP |
| **Integridad**       | Validación y saneamiento con Zod (`.strict()` contra mass assignment), regeneración de sesión al iniciar (anti session fixation), verificación de `Origin` (CSRF), restricciones y transacciones en PostgreSQL, consultas parametrizadas, IDs UUID                          |
| **Disponibilidad**   | Rate limiting global y estricto en login/registro, límite de 10 KB al body, apagado ordenado, `/api/health`, sin caché en la API                                                                                                                         |

## Calidad y CI

GitHub Actions (`.github/workflows/ci.yml`) corre en cada _push_ a `main` y en cada _pull request_, con Node 22 y 24:

| Trabajo   | Pasos                                                               |
| --------- | ------------------------------------------------------------------- |
| Servidor  | `npm ci` → lint → `format:check` → tests (con PostgreSQL)           |
| Cliente   | `npm ci` → lint → `format:check` → tests → `build`                  |
| Auditoría | `npm audit` de dependencias de producción (informativo, no bloquea) |

Para ejecutar **lo mismo que el CI** antes de subir cambios, desde la raíz:

```bash
npm run install:all   # una sola vez
npm run check         # lint + formato + tests + build
npm run format        # si format:check falla: arregla el formato automáticamente
```

> El CI usa `npm ci`, que exige `package-lock.json`: **súbelo al repositorio** en `client/` y `server/`.
> Dependabot (`.github/dependabot.yml`) abre PR semanales con actualizaciones de dependencias.

## Convenciones

- Commits: [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`).
- Ramas: `main` estable; trabajo en `feat/...`, `fix/...`.
- Formato y lint: `npm run format` y `npm run lint`.

## Roadmap

1. ✅ **Fase 1** — Arquitectura por capas, POO, seguridad CIA del servidor, pruebas.
2. ✅ **Fase 2** — Front-end con Vue 3 + Vite + Vue Router + Pinia.
   - ✅ 2.1 Base del proyecto y proxy a la API
   - ✅ 2.2 Layout: navbar, footer y fondo de cubos flotantes
   - ✅ 2.3 Inicio con cubos 3D, login y registro conectados a la API
   - ✅ 2.4 Cronómetro con tiempos guardados por usuario, estadísticas y tutoriales
   - ✅ 2.5 Librería de componentes (`components/ui/` + galería `/componentes`), tokens de diseño y retiro de `client/legacy`
3. **Fase 3** — Backend completo e infraestructura.
   - ✅ 3.0 CI con GitHub Actions, Dependabot, lockfiles, scripts de verificación en la raíz, Node >= 22 y Zod 4
   - ✅ 3.1 Base de datos PostgreSQL con migraciones e importador de los JSON
   - ✅ 3.2 Sesiones persistentes y pruebas de integración HTTP
   - 3.3 Docker / Docker Compose
   - 3.4 Despliegue
4. **Fase 4** — Pulido del front-end: accesibilidad en detalle, pruebas de componentes (Vitest), quitar `unsafe-inline` de la CSP, paginación y récords personales.
