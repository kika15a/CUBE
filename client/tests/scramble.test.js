import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateScramble } from '../src/features/timer/scramble.js';

const SERVER_RULE = /^[A-Za-z0-9'\s]*$/; // validación de server/src/validators/solve.schemas.js

test('longitud según el cubo', () => {
  assert.equal(generateScramble('2x2').split(' ').length, 9);
  assert.equal(generateScramble('3x3').split(' ').length, 20);
  assert.equal(generateScramble('4x4').split(' ').length, 40);
});

test('nunca repite la misma cara seguida ni usa caracteres que el servidor rechaza', () => {
  for (const cube of ['2x2', '3x3', '4x4']) {
    for (let i = 0; i < 200; i++) {
      const scramble = generateScramble(cube);
      assert.match(scramble, SERVER_RULE);
      assert.ok(scramble.length <= 400);
      const faces = scramble.split(' ').map((m) => m[0]);
      for (let j = 1; j < faces.length; j++) assert.notEqual(faces[j], faces[j - 1]);
    }
  }
});

test('2x2 solo usa las caras U, R, F; 3x3 nunca usa movimientos anchos', () => {
  for (let i = 0; i < 100; i++) {
    assert.match(generateScramble('2x2'), /^[URF'2 ]+$/);
    assert.doesNotMatch(generateScramble('3x3'), /w/);
  }
});

test('es determinista si se inyecta el generador aleatorio', () => {
  const seq = () => {
    let n = 0;
    return () => (n = ((n * 9301 + 49297) % 233280) + 1) / 233280;
  };
  assert.equal(generateScramble('3x3', seq()), generateScramble('3x3', seq()));
});

test('rechaza cubos no soportados', () => {
  assert.throws(() => generateScramble('5x5'), RangeError);
});
