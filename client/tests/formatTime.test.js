import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatTime } from '../src/features/timer/formatTime.js';

test('formatea ms como MM:SS.cc', () => {
  assert.equal(formatTime(0), '00:00.00');
  assert.equal(formatTime(1230), '00:01.23');
  assert.equal(formatTime(75_430), '01:15.43');
  assert.equal(formatTime(3_599_990), '59:59.99');
});

test('trunca (no redondea) las centésimas y tolera valores inválidos', () => {
  assert.equal(formatTime(1999), '00:01.99');
  assert.equal(formatTime(-50), '00:00.00');
  assert.equal(formatTime(NaN), '00:00.00');
  assert.equal(formatTime(undefined), '00:00.00');
});
