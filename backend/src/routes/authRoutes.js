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
  unlockLoginForEmail,
  logoutOtherSessions,
} from '../controllers/authController.js';
import { verifyJWT, authorizeRoles } from '../middlewares/authMiddleware.js';
import {
  loginRateLimiter,
  registerRateLimiter,
  forgotPasswordRateLimiter,
  tokenActionRateLimiter,
} from '../middlewares/rateLimiter.js';

const router = Router();

router.post('/register', registerRateLimiter, register);
router.post('/login', loginRateLimiter, login);
router.post('/logout', logout);
router.post('/activate', tokenActionRateLimiter, activatePortal);
router.post('/forgot-password', forgotPasswordRateLimiter, forgotPassword);
router.post('/reset-password', tokenActionRateLimiter, resetPassword);
router.get('/me', verifyJWT, getMe);
router.post('/change-password', verifyJWT, changePassword);
router.post('/2fa/setup', verifyJWT, authorizeRoles('ADMIN'), setupAdmin2fa);
router.post('/2fa/verify', verifyJWT, authorizeRoles('ADMIN'), verifyAdmin2fa);
router.post('/2fa/disable', verifyJWT, authorizeRoles('ADMIN'), disableAdmin2fa);
router.post('/unlock-account', verifyJWT, authorizeRoles('ADMIN'), unlockLoginForEmail);
router.post('/logout-others', verifyJWT, logoutOtherSessions);

export default router;
