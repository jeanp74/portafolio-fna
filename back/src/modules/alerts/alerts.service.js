import { query } from '../../db/pool.js';
import { getPeriodBounds, getPeriodLabel } from '../../utils/period.js';

export async function getActiveAlerts(userId, frecuencia, valorMinimoPeriodo) {
  // Las alertas son informativas y se calculan siempre desde la fuente de verdad del backend.
  const { start, end } = getPeriodBounds(frecuencia);

  const [periodResult, incompleteResult] = await Promise.all([
    query(
      `SELECT COUNT(*)::int AS total_registros, COALESCE(SUM(valor), 0)::numeric AS valor_total
       FROM consignaciones
       WHERE usuario_id = $1
         AND created_at >= $2
         AND created_at < $3`,
      [userId, start.toISOString(), end.toISOString()],
    ),
    query(
      `SELECT COUNT(*)::int AS total_incompletas
       FROM consignaciones
       WHERE usuario_id = $1
         AND (
           valor IS NULL
           OR banco IS NULL
           OR banco = ''
           OR numero_comprobante IS NULL
           OR numero_comprobante = ''
           OR pdf_saliente_base64 IS NULL
           OR pdf_saliente_base64 = ''
           OR pdf_receptor_base64 IS NULL
           OR pdf_receptor_base64 = ''
         )`,
      [userId],
    ),
  ]);

  const periodData = periodResult.rows[0];
  const incompleteData = incompleteResult.rows[0];
  const alerts = [];

  if (periodData.total_registros === 0) {
    alerts.push({
      code: 'NO_CONSIGNACIONES_PERIODO',
      severity: 'warning',
      title: 'Sin consignaciones en el periodo actual',
      description: `No se ha registrado ninguna consignación en el periodo ${getPeriodLabel(
        frecuencia,
      )}.`,
    });
  }

  if (Number(periodData.valor_total) < Number(valorMinimoPeriodo || 0)) {
    alerts.push({
      code: 'MINIMO_NO_ALCANZADO',
      severity: 'warning',
      title: 'Valor mínimo no alcanzado',
      description: `El total del periodo actual es ${Number(
        periodData.valor_total,
      ).toLocaleString('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0,
      })} y está por debajo del mínimo configurado.`,
    });
  }

  if (incompleteData.total_incompletas > 0) {
    alerts.push({
      code: 'CONSIGNACIONES_INCOMPLETAS',
      severity: 'info',
      title: 'Existen consignaciones incompletas',
      description: `Se detectaron ${incompleteData.total_incompletas} consignaciones con información faltante.`,
    });
  }

  return alerts;
}
