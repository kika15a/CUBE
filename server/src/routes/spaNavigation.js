import path from 'node:path';

/**
 * ¿Es esta petición una navegación de la SPA (debe recibir index.html)?
 * - Solo GET/HEAD.
 * - Nunca bajo /api (la API responde con su propio 404 en JSON).
 * - Nunca rutas con extensión (/assets/app.js inexistente debe dar 404, no HTML).
 * Función pura para poder probarla sin Express.
 */
export function isSpaNavigation({ method, path: urlPath }) {
  if (method !== 'GET' && method !== 'HEAD') return false;
  if (urlPath === '/api' || urlPath.startsWith('/api/')) return false;
  return path.extname(urlPath) === '';
}
