import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_SOLVES_PER_USER, SolveRepository } from '../src/repositories/SolveRepository.js';
import { Solve } from '../src/models/Solve.js';
import { User } from '../src/models/User.js';
import { UserRepository } from '../src/repositories/UserRepository.js';
import { withTestDb } from './helpers/testDb.js';

const mkUser = (apodo) =>
  User.create({ nombre: apodo, apodo, email: `${apodo}@mail.com`, passwordHash: 'h' });
const [ANA, BETO, NADIE] = ['ana', 'beto', 'nadie'].map(mkUser);
const ids = { ana: ANA.id, beto: BETO.id, nadie: NADIE.id };

const withRepo = (fn) =>
  withTestDb(async (pool) => {
    const users = new UserRepository(pool);
    await users.create(ANA);
    await users.create(BETO);
    await fn(new SolveRepository(pool), pool);
  });

const solve = (userId, cube = '3x3', ms = 10000) => Solve.create({ userId, cube, ms });

test('cada usuario solo ve sus propios tiempos (aislamiento)', async () => {
  await withRepo(async (repo) => {
    await repo.create(solve(ids.ana));
    await repo.create(solve(ids.ana));
    await repo.create(solve(ids.beto));
    assert.equal((await repo.listByUser(ids.ana)).length, 2);
    assert.equal((await repo.listByUser(ids.beto)).length, 1);
    assert.equal((await repo.listByUser(ids.nadie)).length, 0);
  });
});

test('filtra por tipo de cubo', async () => {
  await withRepo(async (repo) => {
    await repo.create(solve(ids.ana, '3x3'));
    await repo.create(solve(ids.ana, '2x2'));
    assert.equal((await repo.listByUser(ids.ana, '2x2')).length, 1);
  });
});

test('anti-IDOR: no se puede borrar el tiempo de otro usuario', async () => {
  await withRepo(async (repo) => {
    const ajeno = await repo.create(solve(ids.beto));
    assert.equal(await repo.deleteOne(ids.ana, ajeno.id), false);
    assert.equal((await repo.listByUser(ids.beto)).length, 1); // sigue ahí
    assert.equal(await repo.deleteOne(ids.beto, ajeno.id), true);
  });
});

test('deleteAllByUser solo borra los del usuario (y del cubo indicado)', async () => {
  await withRepo(async (repo) => {
    await repo.create(solve(ids.ana, '3x3'));
    await repo.create(solve(ids.ana, '2x2'));
    await repo.create(solve(ids.beto, '3x3'));
    assert.equal(await repo.deleteAllByUser(ids.ana, '3x3'), 1);
    assert.equal((await repo.listByUser(ids.ana)).length, 1);
    assert.equal(await repo.deleteAllByUser(ids.ana), 1);
    assert.equal((await repo.listByUser(ids.beto)).length, 1);
  });
});

const fill = (pool, userId, total) =>
  pool.query(
    `INSERT INTO solves (id, user_id, cube, ms)
     SELECT gen_random_uuid(), $1, '3x3', 1000 FROM generate_series(1, $2::int)`,
    [userId, total],
  );

test('respeta el tope de tiempos por usuario', async () => {
  await withRepo(async (repo, pool) => {
    await fill(pool, ids.ana, MAX_SOLVES_PER_USER);
    await assert.rejects(repo.create(solve(ids.ana)), { code: 'SOLVE_LIMIT_REACHED' });
    await repo.create(solve(ids.beto)); // otro usuario no se ve afectado
  });
});

test('el tope aguanta guardados simultáneos', async () => {
  await withRepo(async (repo, pool) => {
    await fill(pool, ids.ana, MAX_SOLVES_PER_USER - 1);
    const results = await Promise.allSettled(
      Array.from({ length: 10 }, () => repo.create(solve(ids.ana))),
    );
    assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
    assert.equal((await repo.listByUser(ids.ana)).length, MAX_SOLVES_PER_USER);
  });
});
