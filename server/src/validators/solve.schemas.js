import { z } from 'zod';
import { CUBE_TYPES } from '../models/cubeTypes.js';

const cube = z.enum(CUBE_TYPES, { errorMap: () => ({ message: 'Tipo de cubo no válido' }) });

/** Una resolución dura entre 1 ms y 1 hora; entero para evitar valores raros. */
export const createSolveSchema = z
  .object({
    cube,
    ms: z
      .number({ invalid_type_error: 'El tiempo debe ser un número' })
      .int('El tiempo debe ser un entero (milisegundos)')
      .min(1, 'Tiempo inválido')
      .max(3_600_000, 'El tiempo no puede exceder 1 hora'),
    // Solo notación de cubo: letras, dígitos, apóstrofe y espacios
    scramble: z
      .string()
      .max(400, 'Mezcla demasiado larga')
      .regex(/^[A-Za-z0-9'\s]*$/, 'Mezcla con caracteres no válidos')
      .optional()
      .default(''),
  })
  .strict();

export const listSolvesQuerySchema = z.object({ cube: cube.optional() }).strict();

export const solveIdParamsSchema = z
  .object({ id: z.string().uuid('Identificador inválido') })
  .strict();
