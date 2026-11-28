import { Router } from 'express';
import {
  getTermsAndDocuments,
  getTermsMetrics,
  getTermsTemplates,
  approveTermsTemplate,
  downloadOriginalTermsTemplate,
  saveTermsConfig,
  previewTermsAgreement,
  issueTermsAgreement,
  resendTermsAgreement,
  getAuditCertificate,
  markTermSigned,
} from '../controllers/termsAndDocumentsController.js';
import { verifyJWT, authorizeRoles, authorizeOwner } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(verifyJWT);
router.use(authorizeRoles('ADMIN'));

// Menu 9: Terms & Documents Endpoints
router.get('/', getTermsAndDocuments);
router.get('/metrics', getTermsMetrics);
router.get('/templates', getTermsTemplates);
router.post('/templates/:templateId/approve', authorizeOwner, approveTermsTemplate);
router.get('/templates/:templateId/download', downloadOriginalTermsTemplate);
router.patch('/config', authorizeOwner, saveTermsConfig);
router.post('/preview', previewTermsAgreement);
router.post('/', issueTermsAgreement);
router.post('/:id/resend', resendTermsAgreement);
router.patch('/:id/sign', markTermSigned);
router.get('/:id/audit-certificate', getAuditCertificate);

export default router;

