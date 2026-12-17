// Aplica las migraciones pendientes. Uso: npm run db:migrate
import { env } from '../src/config/env.js';
import { runMigrations } from '../src/db/migrate.js';
import { createPool } from '../src/db/pool.js';

const pool = createPool(env.DATABASE_URL);
try {
  const applied = await runMigrations(pool);
  console.log(applied.length ? `✔ Migraciones aplicadas: ${applied.join(', ')}` : '✔ Base al día.');
} finally {
  await pool.end();
}
