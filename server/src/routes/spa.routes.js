import express, { Router } from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isSpaNavigation } from './spaNavigation.js';

const DEFAULT_DIST = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../client/dist',
);

const NOT_BUILT =
  'Frontend sin compilar. En desarrollo abre http://localhost:5173; ' +
  'para servirlo desde aquí ejecuta "npm run build" en client/.';

/**
 * Sirve el frontend compilado (client/dist) con "fallback" a index.html para que
 * las rutas de Vue Router (/tiempos, /login...) funcionen al recargar la página.
 * Si no existe el build (modo desarrollo), solo responde 404 con una pista.
 * @param {{ distDir?: string }} [options]
 */
export function createSpaRouter({ distDir = DEFAULT_DIST } = {}) {
  const router = Router();
  const indexFile = path.join(distDir, 'index.html');
  const hasBuild = existsSync(indexFile);

  if (hasBuild) {
    router.use(
      express.static(distDir, {
        index: false,
        setHeaders(res, filePath) {
          // Vite nombra los archivos de /assets con un hash: se pueden cachear "para siempre".
          const hashed = filePath.includes(`${path.sep}assets${path.sep}`);
          res.setHeader(
            'Cache-Control',
            hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
          );
        },
      }),
    );
  }

  router.use((req, res) => {
    if (!isSpaNavigation(req)) return res.status(404).type('text/plain').send('No encontrado');
    if (!hasBuild) return res.status(404).type('text/plain').send(NOT_BUILT);
    res.set('Cache-Control', 'no-cache').sendFile(indexFile);
  });

  return router;
}
