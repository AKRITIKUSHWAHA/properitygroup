import { Router } from 'express';
import { submitPublicEnquiry } from '../controllers/publicEnquiryController.js';
import { postQuoteEstimate, postQuoteAccept } from '../controllers/publicQuoteController.js';
import { getPublicTrustpilotConfig } from '../controllers/trustpilotController.js';
import { publicEnquiryRateLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

// Public Website Quote & Contact Enquiry Endpoint (no authentication required)
router.post('/enquiries', publicEnquiryRateLimiter, submitPublicEnquiry);
router.post('/enquiry', publicEnquiryRateLimiter, submitPublicEnquiry);
router.post('/quote-estimate', publicEnquiryRateLimiter, postQuoteEstimate);
router.post('/quote-accept', publicEnquiryRateLimiter, postQuoteAccept);
router.get('/trustpilot', getPublicTrustpilotConfig);

export default router;

