import { Router } from 'express';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import { getProfile, updateProfile } from './users.controller.js';

export const usersRouter = Router();

usersRouter.use(requireAuth);
usersRouter.get('/profile', getProfile);
usersRouter.patch('/profile', updateProfile);
