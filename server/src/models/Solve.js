import { randomUUID } from 'node:crypto';

/**
 * Entidad Solve: una resolución cronometrada que pertenece a un usuario.
 * `userId` NUNCA viene del cliente: siempre se toma de la sesión autenticada.
 */
export class Solve {
  constructor({ id, userId, cube, ms, scramble = '', createdAt = new Date().toISOString() }) {
    this.id = id;
    this.userId = userId;
    this.cube = cube;
    this.ms = ms;
    this.scramble = scramble;
    this.createdAt = createdAt;
  }

  static create({ userId, cube, ms, scramble }) {
    return new Solve({ id: randomUUID(), userId, cube, ms, scramble });
  }

  static fromRecord(record) {
    return new Solve(record);
  }

  toRecord() {
    return { ...this };
  }

  /** Lo que ve el cliente (no expone el userId). */
  toPublic() {
    return {
      id: this.id,
      cube: this.cube,
      ms: this.ms,
      scramble: this.scramble,
      createdAt: this.createdAt,
    };
  }

  toJSON() {
    return this.toPublic();
  }
}
