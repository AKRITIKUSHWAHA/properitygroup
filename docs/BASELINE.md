# NJS Property Group — Baseline Snapshot (`baseline-2026-11-27`)

- **Branch / Tag:** `baseline-2026-11-27`
- **Purpose:** Safety-net record of all currently working flows, exact API routes, UI pages, and test/build status before any P1–P18 changes.

---

## 1. Currently Working Flows (Routes & UI Pages)

| # | Flow | Backend API Routes | Frontend UI Pages / Components |
|---|---|---|---|
| 1 | **Public Quote Form -> Lead** | `POST /api/v1/public/enquiries` (alias `POST /api/v1/public/enquiry`) | `frontend/src/pages/public/RequestQuotePage.jsx`, `frontend/src/components/forms/QuoteRequestForm.jsx` |
| 2 | **Login per Role (`ADMIN`, `SURVEYOR`, `CUSTOMER`)** | `POST /api/v1/auth/login`, `POST /api/v1/auth/register`, `GET /api/v1/auth/me` | `frontend/src/pages/auth/LoginPage.jsx` (`/login`, `/login/admin`, `/login/surveyor`, `/customer/login`), `RegisterPage.jsx`, `ActivatePage.jsx` |
| 3 | **Admin Lead -> Quote -> Job** | `GET /api/v1/crm-and-leads`, `POST /api/v1/crm-and-leads`, `POST /api/v1/quotations-and-payments/quotes`, `GET /api/v1/survey-jobs` | `frontend/src/pages/admin/AdminLeadsPage.jsx`, `SendQuoteModal.jsx`, `AdminQuotesPage.jsx`, `AdminJobsPage.jsx` |
| 4 | **Customer Quote Accept** | `GET /api/v1/customer/quotations`, `POST /api/v1/customer/quotations/:id/accept` | `frontend/src/pages/customer/CustomerModules.jsx` (`CustomerQuotationsPage` at `/customer/quotations`) |
| 5 | **Terms Sign** | `GET /api/v1/customer/terms-to-sign`, `POST /api/v1/customer/terms-to-sign/:id/sign` | `frontend/src/pages/customer/CustomerModules.jsx` (`CustomerTermsPage` at `/customer/terms-to-sign`) |
| 6 | **BACS Payment Claim & Admin Settle + Surveyor Assign** | Customer: `GET /api/v1/customer/invoices-and-payments`, `POST /api/v1/customer/invoices-and-payments/:id/pay`<br>Admin: `POST /api/v1/quotations-and-payments/invoices/:id/settle-bacs`, `PATCH /api/v1/survey-jobs/:id/assign-surveyor` | `CustomerModules.jsx` (`CustomerInvoicesPage` at `/customer/invoices-and-payments`), `AdminQuotesPage.jsx`, `RecordBacsPaymentModal.jsx`, `AdminJobsPage.jsx`, `RescheduleModal.jsx` |
| 7 | **Surveyor Site Visit & Draft Report Upload + Admin QA** | `POST /api/v1/surveyor/site-visits/:id/check-in`, `POST /api/v1/surveyor/site-visits/:id/complete`, `POST /api/v1/surveyor/upload-reports/:id`, `PATCH /api/v1/reports-and-analytics/:id/qa-approve` | `frontend/src/pages/surveyor/SurveyorModules.jsx` (`SurveyorSiteVisitsPage`, `SurveyorUploadReportsPage`), `frontend/src/pages/admin/AdminReportsPage.jsx` |
| 8 | **Customer Report List** | `GET /api/v1/customer/reports` | `frontend/src/pages/customer/CustomerModules.jsx` (`CustomerReportsPage` at `/customer/reports`) |
| 9 | **Messages (Customer / Surveyor <-> Admin)** | `GET /api/v1/messages/contacts`, `GET /api/v1/messages`, `POST /api/v1/messages` (plus `/api/v1/customer/messages/*` and `/api/v1/surveyor/messages/*`) | `AdminMessagesPage.jsx`, `CustomerModules.jsx` (`CustomerMessagesPage`), `SurveyorModules.jsx` |

---

## 2. How to Run Smoke Tests (Isolated Test DB Only)

`backend/tests/setup.js` enforces an isolated test database (`DATABASE_URL_TEST` or `mysql://root:@127.0.0.1:3306/njs_db_test`) and refuses to run if the database name does not contain `test`.

```bash
# Backend full test suite (includes tests/api.test.js and tests/regression.smoke.test.js)
cd backend
npm test

# Run only the P0 regression smoke tests
npx vitest run tests/regression.smoke.test.js

# Frontend lint & production build
cd ../frontend
npm run lint
npm run build
```

---

## 3. Baseline Test & Build Results (Recorded at `baseline-2026-11-27`)

- **Backend (`npm test` -> `vitest run`):** Exit code `1` (`2 failed` test files; `5 passed | 3 failed | 13 skipped (21 total)`)
  - `tests/api.test.js`: `13 skipped` (failed in `beforeAll`: `Can't reach database server at 127.0.0.1:3306` during that run).
  - `tests/regression.smoke.test.js`: `5 passed | 3 failed`:
    - **PASS:** Flow 1 (Public enquiry), Flow 2 (Login ADMIN/SURVEYOR/CUSTOMER), Flow 3 (Admin lead->quote), Flow 4 (Customer quote accept), Flow 9 (Customer & Admin messages).
    - **FAIL:** Flow 5 (`GET /api/v1/customer/terms-to-sign?quoteId=...` returned 500: `Unknown field 'serviceType' for select statement on model 'Quote'` at `customerTermsToSignController.js:63`), which cascaded to Flow 6 (BACS settle blocked because Terms not signed) and Flow 7 & 8 (Surveyor upload / QA blocked).
- **Frontend (`npm run lint`):** Exit code `0` (PASS)
- **Frontend (`npm run build`):** Exit code `0` (PASS, `vite build` completed in `3.44s`)

---

## 4. Production Proxy & Rate Limiting Notes (Railway)
- `backend/src/app.js` sets `app.set('trust proxy', 1)` for Railway's single reverse-proxy hop so `req.ip` resolves to the real client IP rather than the internal proxy IP.
- Auth rate limiters are split (`loginRateLimiter` keyed by `IP + email` with `skipSuccessfulRequests: true`, `registerRateLimiter` per IP, `forgotPasswordRateLimiter` per IP, `tokenActionRateLimiter` per `IP + token`), returning `Retry-After` headers. Emergency admin unlock: `POST /api/v1/auth/unlock-account`.
