import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import {
  createConsignacion,
  getConsignacionById,
  getConsignacionPdf,
  importConsignaciones,
  listConsignaciones,
  updateConsignacion,
} from './consignaciones.controller.js';

const upload = multer({
  storage: multer.memoryStorage(),
});

export const consignacionesRouter = Router();

consignacionesRouter.use(requireAuth);
consignacionesRouter.get('/', listConsignaciones);
consignacionesRouter.post('/import', importConsignaciones);
consignacionesRouter.get('/:id', getConsignacionById);
consignacionesRouter.get('/:id/pdf/:tipo', getConsignacionPdf);
consignacionesRouter.patch(
  '/:id',
  upload.fields([
    { name: 'pdfSaliente', maxCount: 1 },
    { name: 'pdfReceptor', maxCount: 1 },
  ]),
  updateConsignacion,
);
consignacionesRouter.post(
  '/',
  upload.fields([
    { name: 'pdfSaliente', maxCount: 1 },
    { name: 'pdfReceptor', maxCount: 1 },
  ]),
  createConsignacion,
);
