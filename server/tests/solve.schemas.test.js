import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSolveSchema, solveIdParamsSchema } from '../src/validators/solve.schemas.js';

const ok = { cube: '3x3', ms: 12345, scramble: "R U R' U2" };

test('acepta una resolución válida y completa scramble vacío por defecto', () => {
  assert.equal(createSolveSchema.safeParse(ok).success, true);
  assert.equal(createSolveSchema.parse({ cube: '2x2', ms: 900 }).scramble, '');
});

test('rechaza tiempos inválidos (0, negativos, decimales, > 1 h, texto)', () => {
  for (const ms of [0, -5, 12.5, 3_600_001, '123', NaN]) {
    assert.equal(createSolveSchema.safeParse({ ...ok, ms }).success, false, String(ms));
  }
});

test('rechaza cubos desconocidos y campos extra (no se acepta userId del cliente)', () => {
  assert.equal(createSolveSchema.safeParse({ ...ok, cube: '5x5' }).success, false);
  assert.equal(createSolveSchema.safeParse({ ...ok, userId: 'otro' }).success, false);
});

test('rechaza mezclas con caracteres no válidos', () => {
  assert.equal(createSolveSchema.safeParse({ ...ok, scramble: '<script>' }).success, false);
});

test('el id de la URL debe ser UUID', () => {
  assert.equal(solveIdParamsSchema.safeParse({ id: '../../etc' }).success, false);
  assert.equal(
    solveIdParamsSchema.safeParse({ id: 'c1b4e5a0-1f2d-4c3b-9a8e-7d6f5a4b3c2d' }).success,
    true,
  );
});
