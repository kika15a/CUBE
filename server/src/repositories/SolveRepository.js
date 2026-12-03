import { AppError } from '../errors/AppError.js';
import { Solve } from '../models/Solve.js';

/** Tope por usuario: protege el almacenamiento y la Disponibilidad. */
export const MAX_SOLVES_PER_USER = 2000;

/**
 * Acceso a datos de resoluciones.
 * Seguridad (anti-IDOR): TODAS las consultas reciben el userId y filtran por él,
 * de modo que un usuario jamás puede leer ni borrar tiempos de otro.
 */
export class SolveRepository {
  #storage;

  /** @param {import('./JsonFileStorage.js').JsonFileStorage} storage */
  constructor(storage) {
    this.#storage = storage;
  }

  /** Más recientes primero. @param {string} [cube] filtra por tipo de cubo */
  async listByUser(userId, cube) {
    const records = await this.#storage.readAll();
    return records
      .filter((r) => r.userId === userId && (!cube || r.cube === cube))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => Solve.fromRecord(r));
  }

  /** @throws {AppError} 422 si el usuario alcanzó su tope */
  async create(solve) {
    await this.#storage.transaction((records) => {
      const owned = records.filter((r) => r.userId === solve.userId).length;
      if (owned >= MAX_SOLVES_PER_USER) {
        throw new AppError(
          `Alcanzaste el máximo de ${MAX_SOLVES_PER_USER} tiempos. Borra algunos para seguir guardando.`,
          422,
          'SOLVE_LIMIT_REACHED',
        );
      }
      records.push(solve.toRecord());
    });
    return solve;
  }

  /** @returns {Promise<boolean>} true si existía y era del usuario */
  async deleteOne(userId, id) {
    return this.#storage.transaction((records) => {
      const index = records.findIndex((r) => r.id === id && r.userId === userId);
      if (index === -1) return false;
      records.splice(index, 1);
      return true;
    });
  }

  /** Borra todos los tiempos del usuario (opcionalmente de un tipo de cubo). Devuelve cuántos. */
  async deleteAllByUser(userId, cube) {
    return this.#storage.transaction((records) => {
      const keep = records.filter((r) => !(r.userId === userId && (!cube || r.cube === cube)));
      const removed = records.length - keep.length;
      records.splice(0, records.length, ...keep);
      return removed;
    });
  }
}
