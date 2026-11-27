import { Router } from 'express';
import multer from 'multer';
import { getSettings, updateSettings, purgeTestData, getEmailStatus } from '../controllers/settingsController.js';
import {
  listEmailLogs,
  resendEmailLog,
  listEmailTemplates,
  testSendEmailTemplate,
} from '../controllers/emailLogController.js';
import {
  listStageTemplates,
  updateStageTemplate,
  testSendStageTemplate,
  listStageAttachments,
  uploadStageAttachment,
} from '../controllers/stageEmailController.js';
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
const uploadPdf = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });

router.get('/email-templates', listEmailTemplates);
router.post('/email-templates/test-send', testSendEmailTemplate);
router.get('/stage-templates', listStageTemplates);
router.patch('/stage-templates/:stageKey', updateStageTemplate);
router.post('/stage-templates/:stageKey/test-send', testSendStageTemplate);
router.get('/stage-attachments', listStageAttachments);
router.post('/stage-attachments/:serviceSlug', uploadPdf.single('file'), uploadStageAttachment);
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

