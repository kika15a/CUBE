import pg from 'pg';

/** Crea el pool de conexiones. La aplicación comparte uno solo. */
export function createPool(connectionString, options = {}) {
  const pool = new pg.Pool({ connectionString, connectionTimeoutMillis: 5000, ...options });
  // Sin este manejador, un corte de la base en una conexión inactiva tumba el proceso.
  pool.on('error', (err) =>
    console.error('Error en conexión inactiva de PostgreSQL:', err.message),
  );
  return pool;
}

/**
 * Ejecuta `work(client)` dentro de una transacción: o se guarda todo o nada.
 * @template T
 * @param {pg.Pool} pool
 * @param {(client: pg.PoolClient) => Promise<T>} work
 * @returns {Promise<T>}
 */
export async function withTransaction(pool, work) {
  const client = await pool.connect();
  let broken = false;
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {
      broken = true; // conexión inservible: no vuelve al pool
    });
    throw err;
  } finally {
    client.release(broken);
  }
}
