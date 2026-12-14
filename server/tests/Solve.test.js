import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Solve } from '../src/models/Solve.js';

test('Solve.create genera id UUID y fecha ISO', () => {
  const s = Solve.create({ userId: 'u1', cube: '3x3', ms: 12345, scramble: "R U R'" });
  assert.match(s.id, /^[0-9a-f-]{36}$/);
  assert.ok(!Number.isNaN(Date.parse(s.createdAt)));
});

test('toPublic y JSON NO exponen el userId', () => {
  const s = Solve.create({ userId: 'secreto-user', cube: '3x3', ms: 1000 });
  assert.equal('userId' in s.toPublic(), false);
  assert.equal(JSON.stringify(s).includes('secreto-user'), false);
  assert.equal(s.toRecord().userId, 'secreto-user');
});
