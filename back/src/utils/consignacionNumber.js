import { query } from '../db/pool.js';

export async function generateConsignacionNumber() {
  const currentYear = new Date().getUTCFullYear();

  // El consecutivo se reinicia por año para mantener un identificador legible.
  const { rows } = await query(
    `SELECT numero_consignacion
     FROM consignaciones
     WHERE numero_consignacion LIKE $1
     ORDER BY numero_consignacion DESC
     LIMIT 1`,
    [`CONS-${currentYear}-%`],
  );

  const lastNumber = rows[0]?.numero_consignacion?.split('-')?.[2];
  const nextSequence = String((Number(lastNumber || 0) + 1)).padStart(4, '0');

  return `CONS-${currentYear}-${nextSequence}`;
}
