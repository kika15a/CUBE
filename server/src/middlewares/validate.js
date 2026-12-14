import { ValidationError } from '../errors/AppError.js';

/**
 * Valida y SANEA una parte de la petición con un esquema Zod y la reemplaza
 * por la versión limpia (trim, tipos, sin campos extra).
 * @param {'body'|'query'|'params'} source
 */
const validate = (source) => (schema) => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const fields = Object.fromEntries(
      result.error.issues.map((i) => [i.path.join('.') || '_', i.message]),
    );
    return next(new ValidationError(fields));
  }
  req[source] = result.data;
  next();
};

export const validateBody = validate('body');
export const validateQuery = validate('query');
export const validateParams = validate('params');
