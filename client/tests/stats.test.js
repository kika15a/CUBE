import { test } from 'node:test';
import assert from 'node:assert/strict';
import { averageOfN, computeStats, mean } from '../src/features/timer/stats.js';

test('mean: vacío → null, redondea', () => {
  assert.equal(mean([]), null);
  assert.equal(mean([1000, 2000, 2001]), 1667);
});

test('ao5 descarta el mejor y el peor de los últimos 5', () => {
  // más reciente primero
  assert.equal(averageOfN([10, 12, 11, 100, 1], 5), 11); // (10+12+11)/3 = 11
});

test('ao5 solo usa los 5 más recientes', () => {
  assert.equal(averageOfN([10, 12, 11, 13, 14, 9999], 5), 12); // 10..14 → (11+12+13)/3
});

test('ao5/ao12 devuelven null si no hay suficientes intentos', () => {
  assert.equal(averageOfN([1, 2, 3, 4], 5), null);
  assert.equal(averageOfN(Array(11).fill(1000), 12), null);
});

test('computeStats con lista vacía y con datos', () => {
  assert.deepEqual(computeStats([]), {
    count: 0,
    best: null,
    worst: null,
    mean: null,
    ao5: null,
    ao12: null,
  });
  const s = computeStats([3000, 1000, 2000]);
  assert.equal(s.count, 3);
  assert.equal(s.best, 1000);
  assert.equal(s.worst, 3000);
  assert.equal(s.mean, 2000);
  assert.equal(s.ao5, null);
});
