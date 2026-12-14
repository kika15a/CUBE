/** Capa HTTP de tiempos. El userId SIEMPRE sale de la sesión, nunca del cuerpo. */
export class SolveController {
  #solves;

  /** @param {import('../services/SolveService.js').SolveService} solveService */
  constructor(solveService) {
    this.#solves = solveService;
  }

  list = async (req, res, next) => {
    try {
      const solves = await this.#solves.list(req.session.userId, req.query.cube);
      res.json({ success: true, solves: solves.map((s) => s.toPublic()) });
    } catch (err) {
      next(err);
    }
  };

  create = async (req, res, next) => {
    try {
      const solve = await this.#solves.record(req.session.userId, req.body);
      res.status(201).json({ success: true, solve: solve.toPublic() });
    } catch (err) {
      next(err);
    }
  };

  remove = async (req, res, next) => {
    try {
      await this.#solves.remove(req.session.userId, req.params.id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  };

  clear = async (req, res, next) => {
    try {
      const deleted = await this.#solves.clear(req.session.userId, req.query.cube);
      res.json({ success: true, deleted });
    } catch (err) {
      next(err);
    }
  };
}
