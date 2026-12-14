import { http } from './http';

/** GET /api/solves?cube=3x3 → { solves: [{ id, cube, ms, scramble, createdAt }] } (más recientes primero) */
export const fetchSolves = (cube) =>
  http.get('/solves', { params: cube ? { cube } : undefined }).then((r) => r.data);

/** POST /api/solves { cube, ms, scramble } → { solve } */
export const createSolve = (payload) => http.post('/solves', payload).then((r) => r.data);

/** DELETE /api/solves/:id → 204 */
export const deleteSolve = (id) => http.delete(`/solves/${encodeURIComponent(id)}`);

/** DELETE /api/solves?cube=3x3 → { deleted } */
export const clearSolves = (cube) =>
  http.delete('/solves', { params: cube ? { cube } : undefined }).then((r) => r.data);
