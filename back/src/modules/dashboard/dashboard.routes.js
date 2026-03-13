import { Router } from 'express';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import { getSummary } from './dashboard.controller.js';

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth);
dashboardRouter.get('/summary', getSummary);
