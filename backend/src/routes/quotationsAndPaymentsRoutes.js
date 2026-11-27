import { Router } from 'express';
import {
  getQuotesList,
  getInvoicesList,
  getOutstandingInvoices,
  sendOutstandingReminders,
  getQuotationsAndPaymentsMetrics,
  createQuote,
  updateQuote,
  updateQuoteStatus,
  settleBacsPayment,
  recordUnmatchedPayment,
  softDeleteQuote,
  restoreQuote,
} from '../controllers/quotationsAndPaymentsController.js';
import {
  getQuotesPaginated,
  exportQuotesCsv,
  listSavedViews,
  saveTableView,
  deleteTableView,
} from '../controllers/quotesQueryController.js';
import { verifyJWT, authorizeRoles, authorizeOwner } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(verifyJWT);

// Customer or Admin can update quote status (e.g. ACCEPTED when customer signs or accepts)
router.patch('/quotes/:id/status', authorizeRoles('ADMIN', 'SUPER_ADMIN', 'CUSTOMER'), updateQuoteStatus);

// All other Quotations & Payments Endpoints restricted to ADMIN and SUPER_ADMIN
router.use(authorizeRoles('ADMIN', 'SUPER_ADMIN'));

// Menu 8: Quotations & Payments Endpoints
router.get('/quotes', getQuotesPaginated);
router.get('/quotes/export', authorizeOwner, exportQuotesCsv);
router.get('/views', listSavedViews);
router.post('/views', saveTableView);
router.delete('/views/:id', deleteTableView);
router.get('/invoices', getInvoicesList);
router.get('/invoices/outstanding', getOutstandingInvoices);
router.post('/invoices/send-reminders', sendOutstandingReminders);
router.get('/metrics', getQuotationsAndPaymentsMetrics);
router.post('/quotes', createQuote);
router.post('/quote', createQuote);
router.put('/quotes/:id', updateQuote);
router.patch('/quotes/:id', updateQuote);
router.delete('/quotes/:id', authorizeOwner, softDeleteQuote);
router.post('/quotes/:id/restore', restoreQuote);
router.post('/invoices/:id/settle-bacs', settleBacsPayment);
router.post('/payments/unmatched', recordUnmatchedPayment);

export default router;

