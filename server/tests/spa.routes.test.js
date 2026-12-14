import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createSpaRouter } from '../src/routes/spa.routes.js';

/** Levanta una app mínima con solo el router de la SPA, en un puerto libre. */
async function listen(router) {
  const app = express();
  app.use(router);
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}
const close = (server) => new Promise((resolve) => server.close(resolve));

describe('createSpaRouter con build', () => {
  let tmp;
  let ctx;

  before(async () => {
    tmp = await mkdtemp(path.join(os.tmpdir(), 'cc-dist-'));
    await mkdir(path.join(tmp, 'assets'));
    await writeFile(path.join(tmp, 'index.html'), '<!doctype html><div id="app">CC-INDEX</div>');
    await writeFile(path.join(tmp, 'assets', 'app-abc123.js'), 'console.log("ok")');
    ctx = await listen(createSpaRouter({ distDir: tmp }));
  });

  after(async () => {
    await close(ctx.server);
    await rm(tmp, { recursive: true, force: true });
  });

  test('la raíz y las rutas de la SPA devuelven index.html sin caché', async () => {
    for (const route of ['/', '/tiempos', '/ruta/profunda']) {
      const res = await fetch(ctx.url + route);
      assert.equal(res.status, 200, route);
      assert.match(await res.text(), /CC-INDEX/);
      assert.equal(res.headers.get('cache-control'), 'no-cache');
    }
  });

  test('los assets con hash se sirven con caché inmutable', async () => {
    const res = await fetch(`${ctx.url}/assets/app-abc123.js`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('cache-control'), /immutable/);
  });

  test('un asset inexistente es 404, no HTML', async () => {
    const res = await fetch(`${ctx.url}/assets/no-existe.js`);
    assert.equal(res.status, 404);
    assert.doesNotMatch(await res.text(), /CC-INDEX/);
  });

  test('/api y los métodos que escriben no reciben el fallback', async () => {
    assert.equal((await fetch(`${ctx.url}/api/loquesea`)).status, 404);
    assert.equal((await fetch(`${ctx.url}/tiempos`, { method: 'POST' })).status, 404);
  });
});

describe('createSpaRouter sin build (modo desarrollo)', () => {
  let ctx;
  before(async () => {
    ctx = await listen(createSpaRouter({ distDir: path.join(os.tmpdir(), 'cc-no-existe') }));
  });
  after(() => close(ctx.server));

  test('responde 404 con la pista para compilar', async () => {
    const res = await fetch(`${ctx.url}/tiempos`);
    assert.equal(res.status, 404);
    assert.match(await res.text(), /npm run build/);
  });
});
