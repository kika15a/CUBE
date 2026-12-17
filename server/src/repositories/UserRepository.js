import { ConflictError } from '../errors/AppError.js';
import { User } from '../models/User.js';

const COLUMNS = `id, nombre, apodo, email, rol,
  password_hash AS "passwordHash", created_at AS "createdAt"`;

const toUser = (row) =>
  row ? User.fromRecord({ ...row, createdAt: row.createdAt.toISOString() }) : null;

/**
 * Repositorio de usuarios: único punto que conoce cómo se guardan.
 * Los valores viajan como parámetros ($1, $2...), nunca concatenados (anti inyección SQL).
 */
export class UserRepository {
  #db;

  /** @param {import('pg').Pool} pool */
  constructor(pool) {
    this.#db = pool;
  }

  async findByEmail(email) {
    const { rows } = await this.#db.query(`SELECT ${COLUMNS} FROM users WHERE email = $1`, [email]);
    return toUser(rows[0]);
  }

  async findById(id) {
    const { rows } = await this.#db.query(`SELECT ${COLUMNS} FROM users WHERE id = $1`, [id]);
    return toUser(rows[0]);
  }

  /**
   * La unicidad la garantiza la base (restricciones UNIQUE), incluso con registros simultáneos.
   * @param {User} user
   * @throws {ConflictError} si el email o el apodo ya existen
   */
  async create(user) {
    const r = user.toRecord();
    try {
      await this.#db.query(
        `INSERT INTO users (id, nombre, apodo, email, password_hash, rol, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [r.id, r.nombre, r.apodo, r.email, r.passwordHash, r.rol, r.createdAt],
      );
    } catch (err) {
      if (err.constraint === 'users_email_key') {
        throw new ConflictError('El correo electrónico ya está registrado', {
          email: 'Este correo ya está registrado',
        });
      }
      if (err.constraint === 'users_apodo_lower_key') {
        throw new ConflictError('El apodo ya está en uso', { apodo: 'Este apodo ya está en uso' });
      }
      throw err;
    }
    return user;
  }
}
