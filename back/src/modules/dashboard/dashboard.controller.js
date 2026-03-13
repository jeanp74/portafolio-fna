import { query } from '../../db/pool.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { mapConsignacionRow } from '../consignaciones/consignaciones.helpers.js';
import { getActiveAlerts } from '../alerts/alerts.service.js';

export const getSummary = asyncHandler(async (req, res) => {
  const [statsResult, recentResult, alerts] = await Promise.all([
    query(
      `SELECT COUNT(*)::int AS total_consignaciones,
        COALESCE(SUM(valor), 0)::numeric AS valor_total_acumulado
       FROM consignaciones
       WHERE usuario_id = $1`,
      [req.user.id],
    ),
    query(
      `SELECT id, numero_consignacion, valor, banco, numero_comprobante, usuario_id, created_at, updated_at,
        pdf_saliente_nombre, pdf_saliente_mime, pdf_receptor_nombre, pdf_receptor_mime
       FROM consignaciones
       WHERE usuario_id = $1
       ORDER BY created_at DESC
       LIMIT 5`,
      [req.user.id],
    ),
    getActiveAlerts(
      req.user.id,
      req.user.frecuencia_consignacion,
      req.user.valor_minimo_periodo,
    ),
  ]);

  res.json({
    success: true,
    data: {
      totalConsignaciones: statsResult.rows[0].total_consignaciones,
      valorTotalAcumulado: Number(statsResult.rows[0].valor_total_acumulado),
      ultimasConsignaciones: recentResult.rows.map(mapConsignacionRow),
      alertasActivas: alerts,
    },
  });
});
