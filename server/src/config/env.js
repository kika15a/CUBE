import 'dotenv/config';
import { z } from 'zod';

const booleanFlag = z
  .enum(['0', '1', 'true', 'false'])
  .default('0')
  .transform((v) => v === '1' || v === 'true');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  SESSION_SECRET: z
    .string({ error: 'SESSION_SECRET es obligatorio' })
    .min(32, 'SESSION_SECRET debe tener al menos 32 caracteres (ejecuta: npm run setup:env)'),
  DATABASE_URL: z
    .string({ error: 'DATABASE_URL es obligatorio (ejecuta: npm run setup:env)' })
    .regex(/^postgres(ql)?:\/\//, 'DATABASE_URL debe empezar con postgres://'),
  // Uno o varios orígenes separados por comas
  CLIENT_ORIGIN: z
    .string()
    // Render define RENDER_EXTERNAL_URL con la URL pública del servicio
    .default(process.env.RENDER_EXTERNAL_URL ?? 'http://localhost:3000')
    .transform((v) => v.split(',').map((origin) => origin.trim()))
    .pipe(z.array(z.string().url())),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  TRUST_PROXY: booleanFlag,
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  // Fail-fast: es mejor no arrancar que arrancar inseguro.
  const problems = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
  console.error(`\n✖ Configuración de entorno inválida:\n${problems.join('\n')}\n`);
  process.exit(1);
}

/** Configuración validada e inmutable. */
export const env = Object.freeze({
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
});
