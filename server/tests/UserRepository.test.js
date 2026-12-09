import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ConflictError } from '../src/errors/AppError.js';
import { User } from '../src/models/User.js';
import { JsonFileStorage } from '../src/repositories/JsonFileStorage.js';
import { UserRepository } from '../src/repositories/UserRepository.js';

const mk = (over = {}) =>
  User.create({
    nombre: 'Ana',
    apodo: 'ana_cube',
    email: 'ana@mail.com',
    passwordHash: 'h',
    ...over,
  });

async function withRepo(fn) {
  const dir = await mkdtemp(path.join(tmpdir(), 'cc-users-'));
  try {
    await fn(new UserRepository(new JsonFileStorage(path.join(dir, 'u.json'))));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('crea y busca por email e id', async () => {
  await withRepo(async (repo) => {
    const user = await repo.create(mk());
    assert.equal((await repo.findByEmail('ana@mail.com')).id, user.id);
    assert.equal((await repo.findById(user.id)).apodo, 'ana_cube');
  });
});

test('email duplicado: ConflictError con detalle por campo', async () => {
  await withRepo(async (repo) => {
    await repo.create(mk());
    const err = await repo.create(mk({ apodo: 'otro_apodo' })).catch((e) => e);
    assert.ok(err instanceof ConflictError);
    assert.ok(err.details.email);
  });
});

test('apodo duplicado (sin distinguir mayúsculas): ConflictError', async () => {
  await withRepo(async (repo) => {
    await repo.create(mk());
    const err = await repo
      .create(mk({ email: 'otra@mail.com', apodo: 'ANA_CUBE' }))
      .catch((e) => e);
    assert.ok(err instanceof ConflictError);
    assert.ok(err.details.apodo);
  });
});

test('registros concurrentes con el mismo apodo: solo uno gana', async () => {
  await withRepo(async (repo) => {
    const results = await Promise.allSettled(
      Array.from({ length: 10 }, (_, i) => repo.create(mk({ email: `u${i}@mail.com` }))),
    );
    assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  });
});
