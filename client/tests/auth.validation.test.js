import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateLogin, validateRegister } from '../src/features/auth/validation.js';
import { safeRedirect } from '../src/features/auth/redirect.js';

const valid = {
  nombre: 'Ana',
  apodo: 'ana_cube',
  email: 'ana@mail.com',
  password: 'Cubo1234',
  confirmPassword: 'Cubo1234',
  terms: true,
};

test('registro válido no produce errores', () => {
  assert.deepEqual(validateRegister(valid), {});
});

test('apodo: misma regla que el servidor (3-20, letras, números y _)', () => {
  for (const apodo of ['', 'ab', 'a'.repeat(21), 'con espacio', 'ñandú', 'a-b', '<b>']) {
    assert.ok(validateRegister({ ...valid, apodo }).apodo, `debería rechazar "${apodo}"`);
  }
  for (const apodo of ['abc', 'Ana_99', 'A'.repeat(20)]) {
    assert.equal(validateRegister({ ...valid, apodo }).apodo, undefined, apodo);
  }
});

test('registro: contraseñas distintas, débiles y términos sin aceptar', () => {
  assert.ok(validateRegister({ ...valid, confirmPassword: 'otra' }).confirmPassword);
  assert.ok(
    validateRegister({ ...valid, password: 'solo letras', confirmPassword: 'solo letras' })
      .password,
  );
  assert.ok(validateRegister({ ...valid, terms: false }).terms);
});

test('login: exige correo válido y contraseña', () => {
  assert.deepEqual(validateLogin({ email: 'a@b.co', password: 'x' }), {});
  assert.ok(validateLogin({ email: 'nope', password: '' }).email);
  assert.ok(validateLogin({ email: 'a@b.co', password: '' }).password);
});

test('safeRedirect solo permite rutas internas (anti open-redirect)', () => {
  assert.equal(safeRedirect('/tiempos'), '/tiempos');
  for (const bad of ['//evil.com', 'https://evil.com', 'javascript:alert(1)', undefined, 42]) {
    assert.equal(safeRedirect(bad), '/');
  }
});
