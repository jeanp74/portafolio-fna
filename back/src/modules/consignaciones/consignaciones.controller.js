import { query } from '../../db/pool.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { AppError } from '../../utils/errors.js';
import { buildConsignacionFilters, getConsignacionState, mapConsignacionRow } from './consignaciones.helpers.js';
import { env } from '../../config/env.js';
import { generateConsignacionNumber } from '../../utils/consignacionNumber.js';
import { fileToBase64Payload, validatePdfFile } from '../../utils/files.js';

export const createConsignacion = asyncHandler(async (req, res) => {
  const { valor, banco, numeroComprobante } = req.body;
  const pdfSaliente = req.files?.pdfSaliente?.[0];
  const pdfReceptor = req.files?.pdfReceptor?.[0];
  const errors = {};

  if (!valor || Number(valor) <= 0) {
    errors.valor = 'Ingresa un valor válido.';
  }

  if (!banco?.trim()) {
    errors.banco = 'Ingresa el banco.';
  }

  if (!numeroComprobante?.trim()) {
    errors.numeroComprobante = 'Ingresa el número de comprobante.';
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

  validatePdfFile(pdfSaliente, env.maxPdfBytes, 'pdfSaliente');
  validatePdfFile(pdfReceptor, env.maxPdfBytes, 'pdfReceptor');

  const numeroConsignacion = await generateConsignacionNumber();
  const salientePayload = fileToBase64Payload(pdfSaliente);
  const receptorPayload = fileToBase64Payload(pdfReceptor);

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
      usuario_id
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
    RETURNING id, numero_consignacion, valor, banco, numero_comprobante, usuario_id, created_at, updated_at,
      pdf_saliente_nombre, pdf_saliente_mime, pdf_receptor_nombre, pdf_receptor_mime`,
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
    ],
  );

  res.status(201).json({
    success: true,
    message: 'Consignación registrada correctamente.',
    data: {
      consignacion: mapConsignacionRow(rows[0]),
    },
  });
});

export const listConsignaciones = asyncHandler(async (req, res) => {
  const { whereClause, values, page, pageSize, filtersApplied } = buildConsignacionFilters(
    req.query,
    req.user.id,
  );

  const countResult = await query(
    `SELECT COUNT(*)::int AS total
     FROM consignaciones
     ${whereClause}`,
    values,
  );

  const listValues = [...values, pageSize, (page - 1) * pageSize];

  const result = await query(
    `SELECT id, numero_consignacion, valor, banco, numero_comprobante, usuario_id, created_at, updated_at,
      pdf_saliente_nombre, pdf_saliente_mime, pdf_receptor_nombre, pdf_receptor_mime
     FROM consignaciones
     ${whereClause}
     ORDER BY created_at DESC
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
  const { rows } = await query(
    `SELECT c.id, c.numero_consignacion, c.valor, c.banco, c.numero_comprobante, c.usuario_id, c.created_at, c.updated_at,
      c.pdf_saliente_nombre, c.pdf_saliente_mime, c.pdf_receptor_nombre, c.pdf_receptor_mime,
      u.nombre AS usuario_nombre, u.email AS usuario_email
     FROM consignaciones c
     INNER JOIN users u ON u.id = c.usuario_id
     WHERE c.id = $1
       AND c.usuario_id = $2`,
    [req.params.id, req.user.id],
  );

  const consignacion = rows[0];

  if (!consignacion) {
    throw new AppError('Consignación no encontrada.', 404);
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
  const tipo = req.params.tipo === 'saliente' ? 'saliente' : req.params.tipo === 'receptor' ? 'receptor' : null;

  if (!tipo) {
    throw new AppError('Tipo de PDF no válido.', 400);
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
    throw new AppError('Consignación no encontrada.', 404);
  }

  const fileName = tipo === 'saliente' ? row.pdf_saliente_nombre : row.pdf_receptor_nombre;
  const mimeType = tipo === 'saliente' ? row.pdf_saliente_mime : row.pdf_receptor_mime;
  const base64 = tipo === 'saliente' ? row.pdf_saliente_base64 : row.pdf_receptor_base64;

  const buffer = Buffer.from(base64, 'base64');
  res.setHeader('Content-Type', mimeType);
  res.setHeader(
    'Content-Disposition',
    `inline; filename="${row.numero_consignacion}-${tipo}-${fileName}"`,
  );
  res.send(buffer);
});
