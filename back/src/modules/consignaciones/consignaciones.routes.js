import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import {
  createConsignacion,
  getConsignacionById,
  getConsignacionPdf,
  listConsignaciones,
} from './consignaciones.controller.js';

const upload = multer({
  storage: multer.memoryStorage(),
});

export const consignacionesRouter = Router();

consignacionesRouter.use(requireAuth);
consignacionesRouter.get('/', listConsignaciones);
consignacionesRouter.get('/:id', getConsignacionById);
consignacionesRouter.get('/:id/pdf/:tipo', getConsignacionPdf);
consignacionesRouter.post(
  '/',
  upload.fields([
    { name: 'pdfSaliente', maxCount: 1 },
    { name: 'pdfReceptor', maxCount: 1 },
  ]),
  createConsignacion,
);
