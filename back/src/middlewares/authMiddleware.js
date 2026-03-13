import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { query } from '../db/pool.js';
import { AppError } from '../utils/errors.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    throw new AppError('Token no proporcionado.', 401);
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const { rows } = await query(
      `SELECT id, email, nombre, frecuencia_consignacion, valor_minimo_periodo, created_at, updated_at
       FROM users
       WHERE id = $1`,
      [payload.sub],
    );

    if (!rows[0]) {
      throw new AppError('Usuario no encontrado.', 401);
    }

    req.user = rows[0];
    next();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError('Token inválido o expirado.', 401);
  }
});
