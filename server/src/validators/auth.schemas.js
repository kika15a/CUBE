import { z } from 'zod';

const email = z
  .string({ error: 'El correo es obligatorio' })
  .trim()
  .toLowerCase()
  .max(254, 'Correo demasiado largo')
  .email('Correo electrónico inválido');

/**
 * `.strict()` rechaza campos desconocidos: evita "mass assignment"
 * (p. ej. que alguien envíe `rol: "admin"` en el registro).
 * bcrypt solo procesa 72 bytes, por eso el máximo es 72.
 */
export const registerSchema = z
  .object({
    nombre: z
      .string({ error: 'El nombre es obligatorio' })
      .trim()
      .min(2, 'El nombre debe tener al menos 2 caracteres')
      .max(60, 'El nombre es demasiado largo')
      // PostgreSQL no admite el carácter nulo en texto: sin esto daría un error 500.
      .refine((v) => !v.includes('\0'), 'El nombre contiene caracteres no válidos'),
    apodo: z
      .string({ error: 'El apodo es obligatorio' })
      .trim()
      .min(3, 'El apodo debe tener al menos 3 caracteres')
      .max(20, 'El apodo no puede exceder 20 caracteres')
      .regex(/^[A-Za-z0-9_]+$/, 'Solo letras, números y guion bajo (_)'),
    email,
    password: z
      .string({ error: 'La contraseña es obligatoria' })
      .min(8, 'La contraseña debe tener al menos 8 caracteres')
      .max(72, 'La contraseña no puede exceder 72 caracteres')
      .regex(/[A-Za-z]/, 'La contraseña debe incluir al menos una letra')
      .regex(/\d/, 'La contraseña debe incluir al menos un número'),
  })
  .strict();

export const loginSchema = z
  .object({
    email,
    password: z.string({ error: 'La contraseña es obligatoria' }).min(1).max(72),
  })
  .strict();
