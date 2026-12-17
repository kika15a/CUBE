import { env } from './config/env.js';
import { createApp } from './app.js';
import { runMigrations } from './db/migrate.js';
import { createPool } from './db/pool.js';

const pool = createPool(env.DATABASE_URL);

try {
  await runMigrations(pool);
} catch (err) {
  console.error(`✖ No se pudo preparar la base de datos: ${err.message || err.code}`);
  console.error('  ¿Está corriendo? Desde la raíz: docker compose up -d --wait');
  process.exit(1);
}

const app = createApp({ pool });

const server = app.listen(env.PORT, () => {
  console.log(`✔ CubeCenter (${env.NODE_ENV}) → http://localhost:${env.PORT}`);
});

// Apagado ordenado: termina las peticiones en curso antes de salir (Disponibilidad).
function shutdown(signal) {
  console.log(`\n${signal} recibido, cerrando servidor...`);
  server.close(() => pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
