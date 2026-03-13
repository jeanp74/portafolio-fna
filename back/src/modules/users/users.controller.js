import bcrypt from 'bcryptjs';
import { query } from '../../db/pool.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { AppError } from '../../utils/errors.js';
import { sanitizeUser } from '../../utils/serializers.js';

const frecuenciasPermitidas = ['semanal', 'quincenal', 'mensual'];

export const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: sanitizeUser(req.user),
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const {
    nombre,
    email,
    frecuenciaConsignacion,
    valorMinimoPeriodo,
    currentPassword,
    newPassword,
  } = req.body;

  const errors = {};

  if (!nombre?.trim()) {
    errors.nombre = 'El nombre es obligatorio.';
  }

  if (!email?.trim()) {
    errors.email = 'El email es obligatorio.';
  }

  if (!frecuenciasPermitidas.includes(frecuenciaConsignacion)) {
    errors.frecuenciaConsignacion = 'Selecciona una frecuencia válida.';
  }

  if (valorMinimoPeriodo === undefined || Number(valorMinimoPeriodo) < 0) {
    errors.valorMinimoPeriodo = 'Ingresa un valor mínimo válido.';
  }

  if ((currentPassword && !newPassword) || (!currentPassword && newPassword)) {
    errors.password = 'Para cambiar la contraseña debes ingresar la actual y la nueva.';
  }

  if (newPassword && String(newPassword).length < 6) {
    errors.newPassword = 'La nueva contraseña debe tener al menos 6 caracteres.';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Hay errores en el perfil.', 400, errors);
  }

  const emailCheck = await query(
    `SELECT id
     FROM users
     WHERE lower(email) = lower($1)
       AND id <> $2`,
    [email.trim(), req.user.id],
  );

  if (emailCheck.rows[0]) {
    throw new AppError('El email ya está en uso.', 409, {
      email: 'Este correo ya pertenece a otra cuenta.',
    });
  }

  let passwordHash = null;

  if (currentPassword && newPassword) {
    const passwordResult = await query(
      `SELECT password_hash FROM users WHERE id = $1`,
      [req.user.id],
    );

    const matches = await bcrypt.compare(
      currentPassword,
      passwordResult.rows[0].password_hash,
    );

    if (!matches) {
      throw new AppError('La contraseña actual no coincide.', 400, {
        currentPassword: 'La contraseña actual no es correcta.',
      });
    }

    passwordHash = await bcrypt.hash(newPassword, 10);
  }

  const { rows } = await query(
    `UPDATE users
     SET nombre = $1,
         email = $2,
         frecuencia_consignacion = $3,
         valor_minimo_periodo = $4,
         password_hash = COALESCE($5, password_hash),
         updated_at = NOW()
     WHERE id = $6
     RETURNING id, email, nombre, frecuencia_consignacion, valor_minimo_periodo, created_at, updated_at`,
    [
      nombre.trim(),
      email.trim().toLowerCase(),
      frecuenciaConsignacion,
      Number(valorMinimoPeriodo),
      passwordHash,
      req.user.id,
    ],
  );

  res.json({
    success: true,
    message: 'Perfil actualizado correctamente.',
    data: {
      user: sanitizeUser(rows[0]),
    },
  });
});
