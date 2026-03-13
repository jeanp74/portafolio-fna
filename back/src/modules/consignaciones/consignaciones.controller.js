import { query } from '../../db/pool.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { AppError } from '../../utils/errors.js';
import { buildConsignacionFilters, mapConsignacionRow } from './consignaciones.helpers.js';
import { env } from '../../config/env.js';
import { generateConsignacionNumber } from '../../utils/consignacionNumber.js';
import {
  fileToBase64Payload,
  validatePdfFile,
  validateRequiredPdfFile,
} from '../../utils/files.js';

function normalizeImportDate(value) {
  if (!value) {
    return new Date().toISOString();
  }

  const rawValue = String(value).trim();
  const match = rawValue.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/,
  );
  if (match) {
    const [, day, month, year, hours = '12', minutes = '00', seconds = '00'] = match;
    const parsed = new Date(
      `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${hours.padStart(2, '0')}:${minutes}:${seconds}Z`,
    );
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }

  const direct = new Date(rawValue);
  if (!Number.isNaN(direct.getTime())) {
    return direct.toISOString();
  }

  throw new AppError(`Fecha invalida en importacion: ${value}`, 400);
}

function normalizeOptionalDate(value, fallback = null) {
  if (!value) {
    return fallback;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('La fecha indicada no es valida.', 400, {
      createdAt: 'La fecha indicada no es valida.',
    });
  }

  return parsed.toISOString();
}

function normalizeCurrencyValue(value) {
  if (value === null || value === undefined || value === '') {
    return NaN;
  }

  const rawValue = String(value).trim();
  const sanitized = rawValue.replace(/[^\d,.-]/g, '');

  if (!sanitized) {
    return NaN;
  }

  // Soporta formatos como 400000, 400.000,00, 1.000.000,00 y 1000.50
  const hasComma = sanitized.includes(',');
  const hasDot = sanitized.includes('.');

  if (hasComma && hasDot) {
    return Number(sanitized.replace(/\./g, '').replace(',', '.'));
  }

  if (hasComma) {
    return Number(sanitized.replace(',', '.'));
  }

  return Number(sanitized);
}

function buildImportedConsignacionNumber(createdAt, externalSequence) {
  const digits = String(externalSequence || '')
    .trim()
    .replace(/[^\d]/g, '');
  const parsedSequence = Number(digits);

  if (!Number.isInteger(parsedSequence) || parsedSequence <= 0) {
    throw new AppError('El consecutivo importado no es valido.', 400, {
      numeroExterno: 'El consecutivo importado debe ser un numero entero positivo.',
    });
  }

  const year = new Date(createdAt).getUTCFullYear();
  return `CONS-${year}-${String(parsedSequence).padStart(4, '0')}`;
}

async function findConsignacionById(id, userId) {
  const { rows } = await query(
    `SELECT c.id, c.numero_consignacion, c.valor, c.banco, c.numero_comprobante, c.usuario_id, c.created_at, c.updated_at,
      c.pdf_saliente_nombre, c.pdf_saliente_mime, c.pdf_saliente_base64,
      c.pdf_receptor_nombre, c.pdf_receptor_mime, c.pdf_receptor_base64,
      u.nombre AS usuario_nombre, u.email AS usuario_email
     FROM consignaciones c
     INNER JOIN users u ON u.id = c.usuario_id
     WHERE c.id = $1
       AND c.usuario_id = $2`,
    [id, userId],
  );

  return rows[0] || null;
}

export const createConsignacion = asyncHandler(async (req, res) => {
  const { valor, banco, numeroComprobante, createdAt } = req.body;
  const pdfSaliente = req.files?.pdfSaliente?.[0];
  const pdfReceptor = req.files?.pdfReceptor?.[0];
  const errors = {};

  if (!valor || Number(valor) <= 0) {
    errors.valor = 'Ingresa un valor valido.';
  }

  if (!banco?.trim()) {
    errors.banco = 'Ingresa el banco.';
  }

  if (!numeroComprobante?.trim()) {
    errors.numeroComprobante = 'Ingresa el numero de comprobante.';
  }

  if (!pdfSaliente) {
    errors.pdfSaliente = 'Adjunta el PDF del banco saliente.';
  }

  if (!pdfReceptor) {
    errors.pdfReceptor = 'Adjunta el PDF del banco receptor.';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Hay errores en el formulario.', 400, errors);
  }

  validateRequiredPdfFile(pdfSaliente, env.maxPdfBytes, 'pdfSaliente');
  validateRequiredPdfFile(pdfReceptor, env.maxPdfBytes, 'pdfReceptor');

  const numeroConsignacion = await generateConsignacionNumber();
  const salientePayload = fileToBase64Payload(pdfSaliente);
  const receptorPayload = fileToBase64Payload(pdfReceptor);
  const normalizedCreatedAt = normalizeOptionalDate(createdAt, new Date().toISOString());

  const { rows } = await query(
    `INSERT INTO consignaciones (
      numero_consignacion,
      valor,
      banco,
      numero_comprobante,
      pdf_saliente_nombre,
      pdf_saliente_mime,
      pdf_saliente_base64,
      pdf_receptor_nombre,
      pdf_receptor_mime,
      pdf_receptor_base64,
      usuario_id,
      created_at,
      updated_at
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
    RETURNING id, numero_consignacion, valor, banco, numero_comprobante, usuario_id, created_at, updated_at,
      pdf_saliente_nombre, pdf_saliente_mime, pdf_saliente_base64, pdf_receptor_nombre, pdf_receptor_mime, pdf_receptor_base64`,
    [
      numeroConsignacion,
      Number(valor),
      banco.trim(),
      numeroComprobante.trim(),
      salientePayload.fileName,
      salientePayload.mimeType,
      salientePayload.base64,
      receptorPayload.fileName,
      receptorPayload.mimeType,
      receptorPayload.base64,
      req.user.id,
      normalizedCreatedAt,
      normalizedCreatedAt,
    ],
  );

  res.status(201).json({
    success: true,
    message: 'Consignacion registrada correctamente.',
    data: {
      consignacion: mapConsignacionRow(rows[0]),
    },
  });
});

export const importConsignaciones = asyncHandler(async (req, res) => {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];

  if (!rows.length) {
    throw new AppError('No se recibieron filas para importar.', 400);
  }

  const imported = [];

  for (const [index, row] of rows.entries()) {
    const valor = normalizeCurrencyValue(row.valor);
    const banco = String(row.mediante ?? row.banco ?? '').trim();
    const referencia = String(row.referencia ?? row.numeroComprobante ?? '').trim();
    const createdAt = normalizeImportDate(row.fecha);
    const numeroConsignacion = buildImportedConsignacionNumber(
      createdAt,
      row.numeroExterno ?? row.noConsignacion ?? row.consignacion,
    );

    if (!valor || valor <= 0) {
      throw new AppError(`La fila ${index + 1} tiene un valor invalido.`, 400);
    }

    if (!banco) {
      throw new AppError(`La fila ${index + 1} no tiene banco en la columna "Mediante".`, 400);
    }

    if (!referencia) {
      throw new AppError(`La fila ${index + 1} no tiene referencia.`, 400);
    }

    const duplicateCheck = await query(
      `SELECT id
       FROM consignaciones
       WHERE numero_consignacion = $1`,
      [numeroConsignacion],
    );

    if (duplicateCheck.rows[0]) {
      throw new AppError(
        `Ya existe una consignacion con el consecutivo ${numeroConsignacion}.`,
        409,
      );
    }

    const { rows: inserted } = await query(
      `INSERT INTO consignaciones (
        numero_consignacion,
        valor,
        banco,
        numero_comprobante,
        pdf_saliente_nombre,
        pdf_saliente_mime,
        pdf_saliente_base64,
        pdf_receptor_nombre,
        pdf_receptor_mime,
        pdf_receptor_base64,
        usuario_id,
        created_at,
        updated_at
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      RETURNING id, numero_consignacion, valor, banco, numero_comprobante, usuario_id, created_at, updated_at,
        pdf_saliente_nombre, pdf_saliente_mime, pdf_saliente_base64,
        pdf_receptor_nombre, pdf_receptor_mime, pdf_receptor_base64`,
      [
        numeroConsignacion,
        valor,
        banco,
        referencia,
        null,
        null,
        null,
        null,
        null,
        null,
        req.user.id,
        createdAt,
        createdAt,
      ],
    );

    imported.push(mapConsignacionRow(inserted[0]));
  }

  res.status(201).json({
    success: true,
    message: `${imported.length} consignaciones importadas correctamente.`,
    data: {
      imported,
      total: imported.length,
    },
  });
});

export const updateConsignacion = asyncHandler(async (req, res) => {
  const existing = await findConsignacionById(req.params.id, req.user.id);

  if (!existing) {
    throw new AppError('Consignacion no encontrada.', 404);
  }

  const pdfSaliente = req.files?.pdfSaliente?.[0] || null;
  const pdfReceptor = req.files?.pdfReceptor?.[0] || null;

  if (pdfSaliente) {
    validatePdfFile(pdfSaliente, env.maxPdfBytes, 'pdfSaliente');
  }

  if (pdfReceptor) {
    validatePdfFile(pdfReceptor, env.maxPdfBytes, 'pdfReceptor');
  }

  const salientePayload = pdfSaliente ? fileToBase64Payload(pdfSaliente) : null;
  const receptorPayload = pdfReceptor ? fileToBase64Payload(pdfReceptor) : null;

  const valor = req.body.valor !== undefined ? Number(req.body.valor) : Number(existing.valor);
  const banco = req.body.banco?.trim() || existing.banco;
  const numeroComprobante =
    req.body.numeroComprobante?.trim() || existing.numero_comprobante;
  const normalizedCreatedAt = normalizeOptionalDate(req.body.createdAt, existing.created_at);

  if (!valor || valor <= 0) {
    throw new AppError('Ingresa un valor valido.', 400, {
      valor: 'Ingresa un valor valido.',
    });
  }

  const { rows } = await query(
    `UPDATE consignaciones
     SET valor = $1,
         banco = $2,
         numero_comprobante = $3,
         pdf_saliente_nombre = COALESCE($4, pdf_saliente_nombre),
         pdf_saliente_mime = COALESCE($5, pdf_saliente_mime),
         pdf_saliente_base64 = COALESCE($6, pdf_saliente_base64),
         pdf_receptor_nombre = COALESCE($7, pdf_receptor_nombre),
         pdf_receptor_mime = COALESCE($8, pdf_receptor_mime),
         pdf_receptor_base64 = COALESCE($9, pdf_receptor_base64),
         created_at = $10,
         updated_at = NOW()
     WHERE id = $11
       AND usuario_id = $12
     RETURNING id, numero_consignacion, valor, banco, numero_comprobante, usuario_id, created_at, updated_at,
       pdf_saliente_nombre, pdf_saliente_mime, pdf_saliente_base64,
       pdf_receptor_nombre, pdf_receptor_mime, pdf_receptor_base64`,
    [
      valor,
      banco,
      numeroComprobante,
      salientePayload?.fileName || null,
      salientePayload?.mimeType || null,
      salientePayload?.base64 || null,
      receptorPayload?.fileName || null,
      receptorPayload?.mimeType || null,
      receptorPayload?.base64 || null,
      normalizedCreatedAt,
      req.params.id,
      req.user.id,
    ],
  );

  res.json({
    success: true,
    message: 'Consignacion actualizada correctamente.',
    data: {
      consignacion: mapConsignacionRow(rows[0]),
    },
  });
});

export const listConsignaciones = asyncHandler(async (req, res) => {
  const { whereClause, orderByClause, values, page, pageSize, filtersApplied } =
    buildConsignacionFilters(req.query, req.user.id);

  const countResult = await query(
    `SELECT COUNT(*)::int AS total
     FROM consignaciones
     ${whereClause}`,
    values,
  );

  const listValues = [...values, pageSize, (page - 1) * pageSize];

  const result = await query(
    `SELECT id, numero_consignacion, valor, banco, numero_comprobante, usuario_id, created_at, updated_at,
      pdf_saliente_nombre, pdf_saliente_mime, pdf_saliente_base64, pdf_receptor_nombre, pdf_receptor_mime, pdf_receptor_base64
     FROM consignaciones
     ${whereClause}
     ${orderByClause}
     LIMIT $${values.length + 1}
     OFFSET $${values.length + 2}`,
    listValues,
  );

  const items = result.rows.map(mapConsignacionRow);
  const total = countResult.rows[0].total;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  res.json({
    success: true,
    data: {
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages,
      },
      filtersApplied,
    },
  });
});

export const getConsignacionById = asyncHandler(async (req, res) => {
  const consignacion = await findConsignacionById(req.params.id, req.user.id);

  if (!consignacion) {
    throw new AppError('Consignacion no encontrada.', 404);
  }

  res.json({
    success: true,
    data: {
      consignacion: {
        ...mapConsignacionRow(consignacion),
        usuario: {
          nombre: consignacion.usuario_nombre,
          email: consignacion.usuario_email,
        },
      },
    },
  });
});

export const getConsignacionPdf = asyncHandler(async (req, res) => {
  const tipo =
    req.params.tipo === 'saliente'
      ? 'saliente'
      : req.params.tipo === 'receptor'
        ? 'receptor'
        : null;

  if (!tipo) {
    throw new AppError('Tipo de PDF no valido.', 400);
  }

  const { rows } = await query(
    `SELECT numero_consignacion,
      pdf_saliente_nombre, pdf_saliente_mime, pdf_saliente_base64,
      pdf_receptor_nombre, pdf_receptor_mime, pdf_receptor_base64
     FROM consignaciones
     WHERE id = $1
       AND usuario_id = $2`,
    [req.params.id, req.user.id],
  );

  const row = rows[0];

  if (!row) {
    throw new AppError('Consignacion no encontrada.', 404);
  }

  const fileName = tipo === 'saliente' ? row.pdf_saliente_nombre : row.pdf_receptor_nombre;
  const mimeType = tipo === 'saliente' ? row.pdf_saliente_mime : row.pdf_receptor_mime;
  const base64 = tipo === 'saliente' ? row.pdf_saliente_base64 : row.pdf_receptor_base64;

  if (!base64 || !mimeType) {
    throw new AppError('Esta consignacion todavia no tiene ese PDF adjunto.', 404);
  }

  const buffer = Buffer.from(base64, 'base64');
  res.setHeader('Content-Type', mimeType);
  res.setHeader(
    'Content-Disposition',
    `inline; filename="${row.numero_consignacion}-${tipo}-${fileName || 'soporte.pdf'}"`,
  );
  res.send(buffer);
});
