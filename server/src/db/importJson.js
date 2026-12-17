import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { withTransaction } from './pool.js';

async function readRecords(file) {
  try {
    const raw = await readFile(file, 'utf8');
    return raw.trim() === '' ? [] : JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

/**
 * Copia users.json y solves.json a PostgreSQL. No modifica los JSON.
 * Es repetible: los registros cuyo id ya existe se omiten.
 * Si algo falla (p. ej. un correo repetido), no se importa nada.
 */
export async function importJson(pool, dataDir) {
  const users = await readRecords(path.join(dataDir, 'users.json'));
  const solves = await readRecords(path.join(dataDir, 'solves.json'));
  const userIds = new Set(users.map((u) => u.id));

  return withTransaction(pool, async (client) => {
    const summary = { users: 0, solves: 0, orphans: 0 };

    for (const u of users) {
      const { rowCount } = await client.query(
        `INSERT INTO users (id, nombre, apodo, email, password_hash, rol, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING`,
        [u.id, u.nombre, u.apodo, u.email, u.passwordHash, u.rol ?? 'usuario', u.createdAt],
      );
      summary.users += rowCount;
    }

    for (const s of solves) {
      // Tiempos sin usuario: no se pueden asignar a nadie.
      if (!userIds.has(s.userId)) {
        summary.orphans += 1;
        continue;
      }
      const { rowCount } = await client.query(
        `INSERT INTO solves (id, user_id, cube, ms, scramble, created_at)
         VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
        [s.id, s.userId, s.cube, s.ms, s.scramble ?? '', s.createdAt],
      );
      summary.solves += rowCount;
    }
    return summary;
  });
}
