import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../../db/pool.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { AppError } from '../../utils/errors.js';
import { env } from '../../config/env.js';
import { sanitizeUser } from '../../utils/serializers.js';

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email y contraseña son obligatorios.', 400, {
      email: !email ? 'Requerido' : undefined,
      password: !password ? 'Requerido' : undefined,
    });
  }

  const { rows } = await query(
    `SELECT id, email, password_hash, nombre, frecuencia_consignacion, valor_minimo_periodo, created_at, updated_at
     FROM users
     WHERE lower(email) = lower($1)`,
    [email],
  );

  const user = rows[0];

  if (!user) {
    throw new AppError('Credenciales inválidas.', 401);
  }

  const isValid = await bcrypt.compare(password, user.password_hash);

  if (!isValid) {
    throw new AppError('Credenciales inválidas.', 401);
  }

  const token = jwt.sign({ sub: user.id, email: user.email }, env.jwtSecret, {
    expiresIn: '7d',
  });

  res.json({
    success: true,
    message: 'Inicio de sesión exitoso.',
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: sanitizeUser(req.user),
    },
  });
});
