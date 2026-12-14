import helmet from 'helmet';
import { env } from '../config/env.js';

/**
 * Cabeceras de seguridad (helmet + CSP estricta).
 * Ya no hay CDN externos: Vue/Vite empaqueta todo (incluidos los íconos SVG).
 * TODO: 'unsafe-inline' sigue en style-src porque Font Awesome inyecta su CSS con JS.
 * Para quitarlo: importar '@fortawesome/fontawesome-svg-core/styles.css' y poner
 * config.autoAddCss = false; luego verificar el build bajo esta CSP.
 */
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      fontSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      mediaSrc: ["'self'"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: env.isProduction ? [] : null,
    },
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  crossOriginEmbedderPolicy: false,
});

/** Las respuestas de la API nunca deben guardarse en caché (datos de sesión). */
export const noStore = (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
};
