import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { writeLimiter } from '../middlewares/rateLimiters.js';
import { validateBody, validateParams, validateQuery } from '../middlewares/validate.js';
import {
  createSolveSchema,
  listSolvesQuerySchema,
  solveIdParamsSchema,
} from '../validators/solve.schemas.js';

/** @param {import('../controllers/SolveController.js').SolveController} controller */
export function createSolvesRouter(controller) {
  const router = Router();

  router.use(requireAuth); // todo este recurso exige sesión

  router.get('/', validateQuery(listSolvesQuerySchema), controller.list);
  router.post('/', writeLimiter, validateBody(createSolveSchema), controller.create);
  router.delete('/', writeLimiter, validateQuery(listSolvesQuerySchema), controller.clear);
  router.delete('/:id', writeLimiter, validateParams(solveIdParamsSchema), controller.remove);

  return router;
}
