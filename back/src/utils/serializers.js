export function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    nombre: user.nombre,
    frecuenciaConsignacion: user.frecuencia_consignacion,
    valorMinimoPeriodo: Number(user.valor_minimo_periodo),
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}
