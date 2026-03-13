export function getConsignacionState(row) {
  const isComplete = Boolean(
    row.valor &&
      row.banco &&
      row.numero_comprobante &&
      row.pdf_saliente_nombre &&
      row.pdf_saliente_mime &&
      row.pdf_receptor_nombre &&
      row.pdf_receptor_mime,
  );

  return isComplete ? 'completa' : 'incompleta';
}

export function mapConsignacionRow(row) {
  return {
    id: row.id,
    numeroConsignacion: row.numero_consignacion,
    valor: Number(row.valor),
    banco: row.banco,
    numeroComprobante: row.numero_comprobante,
    usuarioId: row.usuario_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    estado: getConsignacionState(row),
    pdfs: {
      saliente: {
        nombre: row.pdf_saliente_nombre,
        mime: row.pdf_saliente_mime,
        disponible: Boolean(row.pdf_saliente_base64 || row.pdf_saliente_nombre),
        url: `/api/consignaciones/${row.id}/pdf/saliente`,
      },
      receptor: {
        nombre: row.pdf_receptor_nombre,
        mime: row.pdf_receptor_mime,
        disponible: Boolean(row.pdf_receptor_base64 || row.pdf_receptor_nombre),
        url: `/api/consignaciones/${row.id}/pdf/receptor`,
      },
    },
  };
}

export function buildConsignacionFilters(queryParams, userId) {
  const values = [userId];
  const filters = ['usuario_id = $1'];
  const page = Math.max(1, Number(queryParams.page || 1));
  const pageSize = Math.min(20, Math.max(1, Number(queryParams.pageSize || 8)));
  const sortByMap = {
    fecha: 'created_at',
    valor: 'valor',
    banco: 'banco',
    consecutivo: 'numero_consignacion',
  };
  const sortDirection =
    String(queryParams.sortDirection || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const sortByKey = sortByMap[queryParams.sortBy] ? queryParams.sortBy : 'fecha';
  const filtersApplied = {
    banco: queryParams.banco || '',
    fechaDesde: queryParams.fechaDesde || '',
    fechaHasta: queryParams.fechaHasta || '',
    estado: queryParams.estado || '',
    sortBy: sortByKey,
    sortDirection: sortDirection.toLowerCase(),
  };

  if (filtersApplied.banco) {
    values.push(`%${filtersApplied.banco.trim()}%`);
    filters.push(`banco ILIKE $${values.length}`);
  }

  if (filtersApplied.fechaDesde) {
    values.push(`${filtersApplied.fechaDesde}T00:00:00.000Z`);
    filters.push(`created_at >= $${values.length}`);
  }

  if (filtersApplied.fechaHasta) {
    values.push(`${filtersApplied.fechaHasta}T23:59:59.999Z`);
    filters.push(`created_at <= $${values.length}`);
  }

  if (filtersApplied.estado === 'completa') {
    filters.push(`valor IS NOT NULL`);
    filters.push(`banco IS NOT NULL AND banco <> ''`);
    filters.push(`numero_comprobante IS NOT NULL AND numero_comprobante <> ''`);
    filters.push(`pdf_saliente_base64 IS NOT NULL AND pdf_saliente_base64 <> ''`);
    filters.push(`pdf_receptor_base64 IS NOT NULL AND pdf_receptor_base64 <> ''`);
  }

  if (filtersApplied.estado === 'incompleta') {
    filters.push(`(
      valor IS NULL
      OR banco IS NULL
      OR banco = ''
      OR numero_comprobante IS NULL
      OR numero_comprobante = ''
      OR pdf_saliente_base64 IS NULL
      OR pdf_saliente_base64 = ''
      OR pdf_receptor_base64 IS NULL
      OR pdf_receptor_base64 = ''
    )`);
  }

  return {
    whereClause: filters.length ? `WHERE ${filters.join(' AND ')}` : '',
    orderByClause: `ORDER BY ${sortByMap[sortByKey]} ${sortDirection}, created_at DESC`,
    values,
    page,
    pageSize,
    filtersApplied,
  };
}
