import rateLimit from 'express-rate-limit';

const tooMany = (message) => ({
  success: false,
  error: { code: 'RATE_LIMITED', message },
});

/** Límite general: protege la Disponibilidad frente a abuso/scraping. */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  skip: (req) => req.path === '/health', // el hosting la consulta todo el tiempo
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooMany('Demasiadas solicitudes, intenta más tarde'),
});

/** Límite estricto para login/registro: frena fuerza bruta y credential stuffing. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: tooMany('Demasiados intentos, espera unos minutos'),
});

/** Escrituras de tiempos: más que suficiente para uso real, frena scripts abusivos. */
export const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooMany('Estás guardando demasiado rápido, espera un momento'),
});
