// Importación única de server/data/*.json a PostgreSQL. Uso: npm run db:import
import { fileURLToPath } from 'node:url';
import { env } from '../src/config/env.js';
import { importJson } from '../src/db/importJson.js';
import { runMigrations } from '../src/db/migrate.js';
import { createPool } from '../src/db/pool.js';

const pool = createPool(env.DATABASE_URL);
try {
  await runMigrations(pool);
  const r = await importJson(pool, fileURLToPath(new URL('../data/', import.meta.url)));
  console.log(`✔ Importados: ${r.users} usuarios, ${r.solves} tiempos.`);
  if (r.orphans) console.log(`  Omitidos ${r.orphans} tiempos sin usuario.`);
} finally {
  await pool.end();
}
