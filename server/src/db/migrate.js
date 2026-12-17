import { readdir, readFile } from 'node:fs/promises';
import { withTransaction } from './pool.js';

const migrationsDir = new URL('./migrations/', import.meta.url);

/**
 * Aplica en orden los archivos .sql pendientes y los registra en schema_migrations.
 * @returns {Promise<string[]>} nombres de las migraciones aplicadas ahora
 */
export async function runMigrations(pool) {
  const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();

  return withTransaction(pool, async (client) => {
    // Candado: si dos procesos arrancan a la vez, el segundo espera al primero.
    await client.query('SELECT pg_advisory_xact_lock(727001)');
    await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);
    const { rows } = await client.query('SELECT name FROM schema_migrations');
    const done = new Set(rows.map((r) => r.name));
    const pending = files.filter((f) => !done.has(f));

    for (const file of pending) {
      await client.query(await readFile(new URL(file, migrationsDir), 'utf8'));
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
    }
    return pending;
  });
}
