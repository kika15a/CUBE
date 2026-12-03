import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSpaNavigation } from '../src/routes/spaNavigation.js';

const nav = (method, path) => isSpaNavigation({ method, path });

test('las rutas de Vue Router reciben index.html', () => {
  for (const route of ['/', '/tiempos', '/tutoriales', '/login', '/registro', '/no-existe']) {
    assert.equal(nav('GET', route), true, route);
  }
  assert.equal(nav('HEAD', '/tiempos'), true);
});

test('la API nunca cae en el fallback de la SPA', () => {
  for (const route of ['/api', '/api/', '/api/health', '/api/solves/abc']) {
    assert.equal(nav('GET', route), false, route);
  }
  // pero una ruta que solo EMPIEZA parecido a /api sí es de la SPA
  assert.equal(nav('GET', '/apiary'), true);
});

test('archivos con extensión inexistentes dan 404 en vez de HTML', () => {
  for (const file of ['/assets/app-123.js', '/favicon.svg', '/robots.txt']) {
    assert.equal(nav('GET', file), false, file);
  }
});

test('solo GET y HEAD son navegaciones', () => {
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']) {
    assert.equal(nav(method, '/tiempos'), false, method);
  }
});
