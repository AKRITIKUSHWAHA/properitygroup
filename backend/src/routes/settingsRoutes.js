import { Router } from 'express';
import { getSettings, updateSettings, purgeTestData, getEmailStatus } from '../controllers/settingsController.js';
import {
  listEmailLogs,
  resendEmailLog,
  listEmailTemplates,
  testSendEmailTemplate,
} from '../controllers/emailLogController.js';
import {
  listRateCards,
  createRateCard,
  updateRateCard,
  deleteRateCard,
  createPricingRule,
  updatePricingRule,
  deletePricingRule,
} from '../controllers/rateCardController.js';
import { verifyJWT, authorizeRoles } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(verifyJWT);
router.use(authorizeRoles('ADMIN'));

// Menu 11: Settings Endpoints
router.get('/', getSettings);
router.patch('/', updateSettings);
router.get('/email-status', getEmailStatus);
router.get('/email-logs', listEmailLogs);
router.post('/email-logs/:id/resend', resendEmailLog);
router.get('/email-templates', listEmailTemplates);
router.post('/email-templates/test-send', testSendEmailTemplate);
router.post('/purge-test-data', purgeTestData);

// Rate Cards & Pricing Rules CRUD
router.get('/rate-cards', listRateCards);
router.post('/rate-cards', createRateCard);
router.patch('/rate-cards/:id', updateRateCard);
router.delete('/rate-cards/:id', deleteRateCard);
router.post('/pricing-rules', createPricingRule);
router.patch('/pricing-rules/:id', updatePricingRule);
router.delete('/pricing-rules/:id', deletePricingRule);

export default router;

