import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { importJson } from '../src/db/importJson.js';
import { Solve } from '../src/models/Solve.js';
import { User } from '../src/models/User.js';
import { SolveRepository } from '../src/repositories/SolveRepository.js';
import { UserRepository } from '../src/repositories/UserRepository.js';
import { withTestDb } from './helpers/testDb.js';

test('importa los JSON, omite huérfanos y se puede repetir', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'cc-import-'));
  const user = User.create({
    nombre: 'Ana',
    apodo: 'ana',
    email: 'ana@mail.com',
    passwordHash: 'h',
  });
  const own = Solve.create({ userId: user.id, cube: '3x3', ms: 9000 });
  const orphan = Solve.create({ userId: randomUUID(), cube: '3x3', ms: 9000 });
  try {
    await writeFile(path.join(dir, 'users.json'), JSON.stringify([user.toRecord()]));
    await writeFile(
      path.join(dir, 'solves.json'),
      JSON.stringify([own, orphan].map((s) => s.toRecord())),
    );

    await withTestDb(async (pool) => {
      assert.deepEqual(await importJson(pool, dir), { users: 1, solves: 1, orphans: 1 });
      assert.deepEqual(await importJson(pool, dir), { users: 0, solves: 0, orphans: 1 });

      const saved = await new UserRepository(pool).findByEmail('ana@mail.com');
      assert.equal(saved.passwordHash, 'h');
      assert.equal(saved.createdAt, user.createdAt);
      const [solve] = await new SolveRepository(pool).listByUser(user.id);
      assert.deepEqual(solve.toRecord(), own.toRecord());
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
