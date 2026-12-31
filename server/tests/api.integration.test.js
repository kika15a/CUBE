import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withTestDb } from './helpers/testDb.js';

// Valores de prueba: en CI no existe server/.env
process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET ??= 'secreto-solo-para-pruebas-0123456789abcdef';
process.env.DATABASE_URL ??= 'postgres://cubecenter:cubecenter@127.0.0.1:5433/cubecenter';
process.env.BCRYPT_ROUNDS = '10';

const { createApp } = await import('../src/app.js');

async function start(pool) {
  const app = createApp({ pool });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const url = `http://127.0.0.1:${server.address().port}/api`;
  const stop = async () => {
    await new Promise((resolve) => server.close(resolve));
    app.locals.sessionStore.close();
  };
  return { url, stop };
}

const post = (url, body, cookie = '') =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify(body),
  });

test('registro, login, guardar un tiempo y conservar la sesión tras reiniciar', async () => {
  await withTestDb(async (pool) => {
    const user = { email: 'ana@example.com', password: 'clave1234' };
    let api = await start(pool);
    try {
      const registro = await post(`${api.url}/auth/register`, {
        ...user,
        nombre: 'Ana',
        apodo: 'ana_cubo',
      });
      assert.equal(registro.status, 201);

      const login = await post(`${api.url}/auth/login`, user);
      assert.equal(login.status, 200);
      const cookie = login.headers.get('set-cookie').split(';')[0];

      const solve = await post(`${api.url}/solves`, { cube: '3x3', ms: 12345 }, cookie);
      assert.equal(solve.status, 201);

      // Simula un reinicio del servidor
      await api.stop();
      api = await start(pool);

      const me = await fetch(`${api.url}/auth/me`, { headers: { Cookie: cookie } });
      assert.equal((await me.json()).autenticado, true);

      await post(`${api.url}/auth/logout`, {}, cookie);
      const after = await fetch(`${api.url}/solves`, { headers: { Cookie: cookie } });
      assert.equal(after.status, 401);
    } finally {
      await api.stop();
    }
  });
});
