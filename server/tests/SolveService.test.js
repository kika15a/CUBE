import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NotFoundError } from '../src/errors/AppError.js';
import { SolveService } from '../src/services/SolveService.js';

/** Repositorio falso: demuestra que el servicio depende de la interfaz, no del JSON. */
class FakeSolveRepository {
  deleted = null;
  async create(solve) {
    return solve;
  }
  async deleteOne(userId, id) {
    this.deleted = { userId, id };
    return id === 'existe';
  }
}

test('record asigna el userId recibido (de la sesión) a la resolución', async () => {
  const svc = new SolveService({ solveRepository: new FakeSolveRepository() });
  const solve = await svc.record('ana', { cube: '3x3', ms: 9000, scramble: '' });
  assert.equal(solve.toRecord().userId, 'ana');
});

test('remove lanza NotFoundError si no existe o no es del usuario', async () => {
  const repo = new FakeSolveRepository();
  const svc = new SolveService({ solveRepository: repo });
  await assert.rejects(svc.remove('ana', 'no-existe'), NotFoundError);
  await svc.remove('ana', 'existe');
  assert.deepEqual(repo.deleted, { userId: 'ana', id: 'existe' });
});
