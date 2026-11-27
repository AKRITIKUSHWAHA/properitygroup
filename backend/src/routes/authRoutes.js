import { Router } from 'express';
import {
  register,
  login,
  getMe,
  logout,
  changePassword,
  activatePortal,
  forgotPassword,
  resetPassword,
  setupAdmin2fa,
  verifyAdmin2fa,
  disableAdmin2fa,
} from '../controllers/authController.js';
import { verifyJWT, authorizeRoles } from '../middlewares/authMiddleware.js';
import { authRateLimiter, forgotPasswordRateLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/logout', logout);
router.post('/activate', authRateLimiter, activatePortal);
router.post('/forgot-password', forgotPasswordRateLimiter, forgotPassword);
router.post('/reset-password', authRateLimiter, resetPassword);
router.get('/me', verifyJWT, getMe);
router.post('/change-password', verifyJWT, changePassword);
router.post('/2fa/setup', verifyJWT, authorizeRoles('ADMIN'), setupAdmin2fa);
router.post('/2fa/verify', verifyJWT, authorizeRoles('ADMIN'), verifyAdmin2fa);
router.post('/2fa/disable', verifyJWT, authorizeRoles('ADMIN'), disableAdmin2fa);

export default router;
