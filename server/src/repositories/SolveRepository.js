import { withTransaction } from '../db/pool.js';
import { AppError } from '../errors/AppError.js';
import { Solve } from '../models/Solve.js';

/** Tope por usuario: protege el almacenamiento y la Disponibilidad. */
export const MAX_SOLVES_PER_USER = 2000;

const toSolve = (row) => Solve.fromRecord({ ...row, createdAt: row.createdAt.toISOString() });

/**
 * Acceso a datos de resoluciones.
 * Seguridad (anti-IDOR): TODAS las consultas reciben el userId y filtran por él,
 * de modo que un usuario jamás puede leer ni borrar tiempos de otro.
 */
export class SolveRepository {
  #db;

  /** @param {import('pg').Pool} pool */
  constructor(pool) {
    this.#db = pool;
  }

  /** Más recientes primero. @param {string} [cube] filtra por tipo de cubo */
  async listByUser(userId, cube) {
    const { rows } = await this.#db.query(
      `SELECT id, user_id AS "userId", cube, ms, scramble, created_at AS "createdAt"
       FROM solves
       WHERE user_id = $1 AND ($2::text IS NULL OR cube = $2)
       ORDER BY created_at DESC`,
      [userId, cube ?? null],
    );
    return rows.map(toSolve);
  }

  /** @throws {AppError} 422 si el usuario alcanzó su tope */
  async create(solve) {
    await withTransaction(this.#db, async (client) => {
      // Bloquea la fila del usuario: sus guardados simultáneos hacen fila y
      // ninguno puede saltarse el tope contando a la vez que otro.
      await client.query('SELECT 1 FROM users WHERE id = $1 FOR NO KEY UPDATE', [solve.userId]);
      const { rows } = await client.query(
        'SELECT count(*)::int AS owned FROM solves WHERE user_id = $1',
        [solve.userId],
      );
      if (rows[0].owned >= MAX_SOLVES_PER_USER) {
        throw new AppError(
          `Alcanzaste el máximo de ${MAX_SOLVES_PER_USER} tiempos. Borra algunos para seguir guardando.`,
          422,
          'SOLVE_LIMIT_REACHED',
        );
      }
      await client.query(
        `INSERT INTO solves (id, user_id, cube, ms, scramble, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [solve.id, solve.userId, solve.cube, solve.ms, solve.scramble, solve.createdAt],
      );
    });
    return solve;
  }

  /** @returns {Promise<boolean>} true si existía y era del usuario */
  async deleteOne(userId, id) {
    const { rowCount } = await this.#db.query('DELETE FROM solves WHERE id = $1 AND user_id = $2', [
      id,
      userId,
    ]);
    return rowCount > 0;
  }

  /** Borra todos los tiempos del usuario (opcionalmente de un tipo de cubo). Devuelve cuántos. */
  async deleteAllByUser(userId, cube) {
    const { rowCount } = await this.#db.query(
      'DELETE FROM solves WHERE user_id = $1 AND ($2::text IS NULL OR cube = $2)',
      [userId, cube ?? null],
    );
    return rowCount;
  }
}
