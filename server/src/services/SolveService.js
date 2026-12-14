import { NotFoundError } from '../errors/AppError.js';
import { Solve } from '../models/Solve.js';

/** Lógica de negocio de tiempos. Siempre opera "en nombre de" un userId. */
export class SolveService {
  #solves;

  /** @param {{ solveRepository: import('../repositories/SolveRepository.js').SolveRepository }} deps */
  constructor({ solveRepository }) {
    this.#solves = solveRepository;
  }

  list(userId, cube) {
    return this.#solves.listByUser(userId, cube);
  }

  record(userId, { cube, ms, scramble }) {
    return this.#solves.create(Solve.create({ userId, cube, ms, scramble }));
  }

  async remove(userId, id) {
    const deleted = await this.#solves.deleteOne(userId, id);
    // 404 tanto si no existe como si es de otro usuario: no se revela cuál de los dos.
    if (!deleted) throw new NotFoundError('Tiempo no encontrado');
  }

  clear(userId, cube) {
    return this.#solves.deleteAllByUser(userId, cube);
  }
}
