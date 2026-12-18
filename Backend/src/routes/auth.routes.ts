import { Router } from 'express';
import {
  changePassword,
  getCurrentAdmin,
  login,
  logout,
} from '../controllers/auth.controller';
import {
  authenticateAdmin,
  authLoginLimiter,
  validateBody,
} from '../middleware';
import { changePasswordSchema, loginSchema } from '../validators/auth.validator';

const router = Router();

router.post('/login', authLoginLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', authenticateAdmin, getCurrentAdmin);
router.post(
  '/change-password',
  authenticateAdmin,
  validateBody(changePasswordSchema),
  changePassword
);

export default router;
