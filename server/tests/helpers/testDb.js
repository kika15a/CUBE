import { randomUUID } from 'node:crypto';
import { runMigrations } from '../../src/db/migrate.js';
import { createPool } from '../../src/db/pool.js';

// Credenciales de desarrollo del docker-compose.yml (solo accesibles desde tu equipo).
const url =
  process.env.TEST_DATABASE_URL ?? 'postgres://cubecenter:cubecenter@127.0.0.1:5433/cubecenter';

/**
 * Cada prueba usa un esquema propio y desechable: no toca tus datos
 * y los archivos de prueba pueden correr en paralelo.
 */
export async function withTestDb(fn) {
  const schema = `test_${randomUUID().replaceAll('-', '')}`;
  const admin = createPool(url);
  try {
    await admin.query(`CREATE SCHEMA ${schema}`);
  } catch (err) {
    await admin.end();
    throw new Error('Sin conexión a PostgreSQL. Ejecuta: docker compose up -d --wait', {
      cause: err,
    });
  }
  const pool = createPool(url, { options: `-c search_path=${schema}` });
  try {
    await runMigrations(pool);
    await fn(pool);
  } finally {
    await pool.end();
    await admin.query(`DROP SCHEMA ${schema} CASCADE`);
    await admin.end();
  }
}
