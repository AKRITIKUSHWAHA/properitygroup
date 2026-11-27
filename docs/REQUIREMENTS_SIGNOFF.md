# NJS Property Group — Requirements Sign-Off Sheet

| # | Requirement Area | Source | Status | Evidence / Implementation | UAT Script | Client Tick & Date |
|---|---|---|---|---|---|---|
| 1 | Public Enquiry & Stage 1 Welcome Email (no price/portal link) | Meeting notes / P39 | **Done** | `backend/src/services/twoStageEmailService.js`, `tests/p39.two_stage_emails.test.js` | UAT-01 | `[ ]` `________` |
| 2 | Stage 2 Quote Issued Email (with price & portal link) | Meeting notes / P39 | **Done** | `backend/src/services/quoteService.js`, `tests/p39.two_stage_emails.test.js` | UAT-02 | `[ ]` `________` |
| 3 | Example Report PDFs & Survey Descriptions per Service | Meeting notes / P39 | **Needs client data** | Upload PDFs to `backend/data/email_attachments/<slug>/` | UAT-01 | `[ ]` `________` |
| 4 | Customer Quote Acceptance & Immediate Terms Signed Visibility | Meeting notes / P41 | **Done** | `customerQuotationsController.js`, `customerTermsToSignController.js` | UAT-03, UAT-04 | `[ ]` `________` |
| 5 | Client Source `.docx` Terms Templates, Merge Fields & Signed PDF | `client_requirements/` / P8 / P46 | **Done** | `docs/TERMS_FIELD_MAP.md`, `tests/p46.terms_templates_and_signing.test.js` | UAT-04 | `[ ]` `________` |
| 6 | Terms Decisions (07 vs L2+Val, `07387607729` phone, CMP wording) | `client_requirements/` / P46 | **Needs client data** | `docs/TERMS_QUESTIONS_FOR_CLIENT.md` | UAT-04 | `[ ]` `________` |
| 7 | Bank Transfer (BACS) Only Payment & Admin Verify/Mark Paid | Developer Feedback PDF / P9 / P41 | **Done** | `tests/p9.payments.test.js`, `tests/p41*` | UAT-05, UAT-06 | `[ ]` `________` |
| 8 | Live Bank Account Details (`bank_account_name`, sort code, account no) | 12 Not Verified / P43 | **Needs client data** | Configure in `system_settings` via Admin Settings | UAT-05 | `[ ]` `________` |
| 9 | Appointment Booking & Access Details Hidden from Customer | `client.md` / P5 / P44 | **Done** | `tests/p5.isolation.test.js`, `tests/p44.day_in_the_office.test.js` | UAT-07 | `[ ]` `________` |
| 10 | Surveyor Visit, Report Upload, QA Reject/Revise & Release | `client.md` / P4 / P44 | **Done** | `tests/p4.documents.test.js`, `tests/p44.day_in_the_office.test.js` | UAT-08..UAT-10 | `[ ]` `________` |
| 11 | Two-Way Messaging & Attachments | `client.md` / P15 | **Done** | `tests/p15.messages.test.js` | UAT-11 | `[ ]` `________` |
| 12 | Admin Team RBAC (`OWNER` vs `STAFF`) & Mandatory TOTP 2FA | Meeting notes / P42 | **Done** | `tests/p42*`, `AdminSecurityPanel.jsx` | UAT-12 | `[ ]` `________` |
| 13 | Real Admin & Surveyor Accounts List | Cutover / P43 | **Needs client data** | Populate `backend/scripts/real_users.local.json` & run `seed_real_users.js` | UAT-12 | `[ ]` `________` |
| 14 | SurveyBooker Quotes Table (columns, filters, saved views, Client File, CSV) | SB Parity / P12 / P37 | **Done** | `docs/PARITY_MATRIX.md`, `tests/p37.quotes_pagination_and_perf.test.js` | UAT-13 | `[ ]` `________` |
| 15 | Simple Dashboard (6 counters, 5 tiles) | SB Parity / P35 | **Done** | `docs/DASHBOARD_DEFINITIONS.md`, `tests/p35.dashboard_summary.test.js` | UAT-14 | `[ ]` `________` |
| 16 | Contacts, Properties & Companies (with duplicate merge) | SB Parity / P36 | **Done** | `AdminCrmEntitiesPage.jsx`, `tests/p36*` | UAT-13 | `[ ]` `________` |
| 17 | LSD Webhook Lead Ingestion | Meeting notes / P16 | **Done** | `docs/LSD_INTEGRATION.md` | UAT-15 | `[ ]` `________` |
| 18 | SurveyBooker Historical Data Importer (zero customer emails) | Meeting notes / P38 | **Needs client data** | Awaiting real CSV exports in `backend/data/import/` (`docs/QUESTIONS_FOR_CLIENT.md`) | UAT-16 | `[ ]` `________` |
| 19 | Email Delivery & Open/Bounce Tracking (`EmailLog` + Webhook) | Meeting notes / P40 | **Done** | `EmailLogsPanel.jsx`, `POST /api/v1/webhooks/email` | UAT-17 | `[ ]` `________` |
| 20 | Resend Live Domain DNS & Webhook Secret | 12 Not Verified / P43 | **Needs client data** | `docs/EMAIL_DNS.md` | UAT-17 | `[ ]` `________` |
| 21 | Trustpilot Automated Invitation & Complaint Suppression | `client.md` / P24 | **Done** | `tests/p24.trustpilot.test.js` | UAT-18 | `[ ]` `________` |
| 22 | Company Details Single Source of Truth & VAT Guard | 9 Latest Points / P45 | **Done** | `docs/COMPANY_DETAILS.md`, `tests/p45.company_details_and_forbidden.test.js` | UAT-02 | `[ ]` `________` |
| 23 | RICS Firm Number, VAT Status/Number & Uxbridge Address Confirmation | 9 Latest Points / P45 | **Needs client data** | `docs/COMPANY_DETAILS.md`, `docs/CLAIMS_QUESTIONS_FOR_CLIENT.md` | UAT-02, UAT-04 | `[ ]` `________` |
| 24 | CI/CD, Automated Backups, DB Health Check & Monitoring Alerts | Release / P47 | **Done** | `.github/workflows/ci-and-release.yml`, `docs/ENVIRONMENTS.md`, `tests/p47*` | N/A (Ops) | `[ ]` `________` |
| 25 | External Error Tracking (Sentry/Better Stack) & Accounting Sync (Xero) | Post-Launch | **Phase 2** | Flag `ENABLE_ERROR_TRACKING=false` ready (`docs/ENVIRONMENTS.md`) | N/A | `[ ]` `________` |
