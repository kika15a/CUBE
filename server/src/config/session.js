import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';

import { env } from './env.js';

const PgStore = connectPgSimple(session);

/** Las sesiones se guardan en PostgreSQL: sobreviven a reinicios del servidor. */
export function createSessionStore(pool) {
  // En pruebas se desactiva la limpieza periódica para no dejar temporizadores abiertos.
  return new PgStore({ pool, ...(env.isTest && { pruneSessionInterval: false }) });
}

export function createSessionMiddleware(store) {
  return session({
    name: 'cc.sid',
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false, // no crea sesión hasta que haya login
    rolling: true,
    store,
    cookie: {
      httpOnly: true, // JS del navegador no puede leer la cookie (mitiga XSS)
      secure: env.isProduction, // solo HTTPS en producción
      sameSite: 'lax', // mitiga CSRF
      maxAge: 2 * 60 * 60 * 1000, // 2 horas de inactividad
    },
  });
}
