import { Router } from 'express';
import { login, me } from './auth.controller.js';
import { requireAuth } from '../../middlewares/authMiddleware.js';

export const authRouter = Router();

authRouter.post('/login', login);
authRouter.get('/me', requireAuth, me);
