import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPieces, randomAway, visibleFaces } from '../src/features/not-found/explodedCube.js';

describe('cubo desarmado de la página 404', () => {
  test('tiene 26 piezas: un 3x3x3 sin el núcleo', () => {
    const pieces = buildPieces();
    assert.equal(pieces.length, 26);
    assert.equal(new Set(pieces.map((p) => p.id)).size, 26);
    assert.ok(
      !pieces.some((p) => p.x === 0 && p.y === 0 && p.z === 0),
      'no debe existir el núcleo',
    );
  });

  test('esquinas con 3 caras, aristas con 2, centros con 1', () => {
    assert.equal(visibleFaces(0, 0, 0).length, 3);
    assert.equal(visibleFaces(1, 0, 0).length, 2);
    assert.equal(visibleFaces(1, 1, 0).length, 1);
    assert.equal(visibleFaces(1, 1, 1).length, 0);
  });

  test('en total se ven 54 caras (6 caras x 9 piezas) y cada color aparece 9 veces', () => {
    const faces = buildPieces().flatMap((p) => p.faces);
    assert.equal(faces.length, 54);
    for (const color of ['red', 'orange', 'white', 'yellow', 'green', 'blue']) {
      assert.equal(faces.filter((f) => f.color === color).length, 9, color);
    }
  });

  test('el destino de la explosión respeta los rangos (aleatoriedad inyectable)', () => {
    const lo = randomAway(() => 0);
    const hi = randomAway(() => 0.999999);
    assert.deepEqual([lo.tx, lo.rx, lo.scale], [-400, 0, 0.8]);
    assert.deepEqual([hi.tx, hi.rx, hi.scale], [400, 360, 1.2]);
  });
});
