import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { JsonFileStorage } from '../src/repositories/JsonFileStorage.js';
import { MAX_SOLVES_PER_USER, SolveRepository } from '../src/repositories/SolveRepository.js';
import { Solve } from '../src/models/Solve.js';

async function withRepo(fn) {
  const dir = await mkdtemp(path.join(tmpdir(), 'cc-solves-'));
  try {
    const storage = new JsonFileStorage(path.join(dir, 'solves.json'));
    await fn(new SolveRepository(storage), storage);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const solve = (userId, cube = '3x3', ms = 10000) => Solve.create({ userId, cube, ms });

test('cada usuario solo ve sus propios tiempos (aislamiento)', async () => {
  await withRepo(async (repo) => {
    await repo.create(solve('ana'));
    await repo.create(solve('ana'));
    await repo.create(solve('beto'));
    assert.equal((await repo.listByUser('ana')).length, 2);
    assert.equal((await repo.listByUser('beto')).length, 1);
    assert.equal((await repo.listByUser('nadie')).length, 0);
  });
});

test('filtra por tipo de cubo', async () => {
  await withRepo(async (repo) => {
    await repo.create(solve('ana', '3x3'));
    await repo.create(solve('ana', '2x2'));
    assert.equal((await repo.listByUser('ana', '2x2')).length, 1);
  });
});

test('anti-IDOR: no se puede borrar el tiempo de otro usuario', async () => {
  await withRepo(async (repo) => {
    const ajeno = await repo.create(solve('beto'));
    assert.equal(await repo.deleteOne('ana', ajeno.id), false);
    assert.equal((await repo.listByUser('beto')).length, 1); // sigue ahí
    assert.equal(await repo.deleteOne('beto', ajeno.id), true);
  });
});

test('deleteAllByUser solo borra los del usuario (y del cubo indicado)', async () => {
  await withRepo(async (repo) => {
    await repo.create(solve('ana', '3x3'));
    await repo.create(solve('ana', '2x2'));
    await repo.create(solve('beto', '3x3'));
    assert.equal(await repo.deleteAllByUser('ana', '3x3'), 1);
    assert.equal((await repo.listByUser('ana')).length, 1);
    assert.equal(await repo.deleteAllByUser('ana'), 1);
    assert.equal((await repo.listByUser('beto')).length, 1);
  });
});

test('respeta el tope de tiempos por usuario', async () => {
  await withRepo(async (repo, storage) => {
    await storage.transaction((records) => {
      for (let i = 0; i < MAX_SOLVES_PER_USER; i++) records.push(solve('ana').toRecord());
    });
    await assert.rejects(repo.create(solve('ana')), { code: 'SOLVE_LIMIT_REACHED' });
    await repo.create(solve('beto')); // otro usuario no se ve afectado
  });
});
