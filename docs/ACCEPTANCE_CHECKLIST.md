# NJS Property Group — Final Acceptance Checklist (P18)

**Branch:** `p18-final-e2e-and-acceptance`  
**Date:** 2026-11-27

---

## 1. Baseline Comparison (`docs/BASELINE.md` vs P18)

| Flow | Baseline Status (`docs/BASELINE.md`) | P18 Status | Evidence |
| --- | --- | --- | --- |
| Flow 1: Public quote form -> CRM lead | PASS | PASS | `tests/regression.smoke.test.js`, `tests/p18.e2e_acceptance.test.js` |
| Flow 2: Login (ADMIN, SURVEYOR, CUSTOMER) | PASS | PASS | `tests/regression.smoke.test.js`, `tests/p1.auth.test.js` |
| Flow 3: Admin lists leads & issues quote | PASS | PASS | `tests/regression.smoke.test.js`, `tests/p18.e2e_acceptance.test.js` |
| Flow 4: Customer views & accepts quote | PASS | PASS | `tests/regression.smoke.test.js`, `tests/p18.e2e_acceptance.test.js` |
| Flow 5: Customer fetches & signs Terms | FAIL | PASS | `tests/regression.smoke.test.js`, `tests/p8.terms_templates.test.js`, `tests/p18.e2e_acceptance.test.js` |
| Flow 6: Customer BACS claim, Admin settle, Assign surveyor | FAIL | PASS | `tests/regression.smoke.test.js`, `tests/p9.payments.test.js`, `tests/p18.e2e_acceptance.test.js` |
| Flow 7 & 8: Visit complete, report upload, QA approve/release, Customer download | FAIL | PASS | `tests/regression.smoke.test.js`, `tests/p10.report_versions.test.js`, `tests/p18.e2e_acceptance.test.js` |
| Flow 9: Customer & Admin messaging | PASS | PASS | `tests/regression.smoke.test.js`, `tests/p15.messages.test.js`, `tests/p18.e2e_acceptance.test.js` |

> Note: `tests/regression.smoke.test.js` Flow 7 & 8 was updated in P18 to upload a real PDF (`multipart/form-data` `reportFile`) and pass `releaseNow: true`, matching the P10 secure document & `ReportVersion` release flow.

---

## 2. Client Message 4 — 12 "NOT YET VERIFIED" Items

| # | Item | Status | Evidence / Notes |
| --- | --- | --- | --- |
| 1 | Auth hardening, account takeover prevention, email verification | VERIFIED | `tests/p1.auth.test.js`, `tests/p18.e2e_acceptance.test.js` |
| 2 | Session invalidation (`tokenVersion`), logout replay, single-use password reset, Admin 2FA | VERIFIED | `tests/p2.session_reset_2fa.test.js`, `tests/p18.e2e_acceptance.test.js` |
| 3 | Auth rate limiting (per-email+IP isolation, `Retry-After`, admin unlock) | VERIFIED | `tests/p3.rate_limiter.test.js` |
| 4 | Protected document storage & authorization (no public `/uploads/`, magic-byte check, 404 isolation) | VERIFIED | `tests/p4.documents.test.js`, `tests/p18.e2e_acceptance.test.js` |
| 5 | Strict data isolation, DTO allow-lists, ID-tampering & cross-role 403 | VERIFIED | `tests/p5.isolation.test.js`, `tests/p18.e2e_acceptance.test.js` |
| 6 | Email wording & strict 5-event admin notification rules | VERIFIED (logic) / BLOCKED (live SMTP) | `tests/p6.notifications.test.js`; live delivery requires `RESEND_API_KEY` or `SMTP_*` env vars |
| 7 | Canonical 10-stage lifecycle & tracker sync | VERIFIED | `tests/p7.stage_lifecycle.test.js`, `tests/p18.e2e_acceptance.test.js` |
| 8 | Real Terms of Engagement templates & `SIGNED_TERMS` PDF generation | VERIFIED (pending client legal confirmation) | `tests/p8.terms_templates.test.js`; open wording questions in `docs/TERMS_QUESTIONS_FOR_CLIENT.md` |
| 9 | Bank-transfer-only (BACS) payments, Stripe disabled, payment proof & admin verify | VERIFIED | `tests/p9.payments.test.js`, `tests/p18.e2e_acceptance.test.js` |
| 10 | Report versioning, QA reject/revise/approve/release & rejected/draft hiding | VERIFIED | `tests/p10.report_versions.test.js`, `tests/p18.e2e_acceptance.test.js` |
| 11 | Quote soft-delete, 409 guards & restore | VERIFIED | `tests/p11.quote_soft_delete.test.js` |
| 12 | Client file aggregation & `ComplaintLog.category` | VERIFIED | `tests/p12.client_file.test.js` |

---

## 3. Recent Client Points (9 Items)

| # | Requirement | Status | Evidence / Notes |
| --- | --- | --- | --- |
| 1 | Single source of truth for company details (`siteConfig.js` + `system_settings`), no hardcoded old phones/addresses | VERIFIED (placeholders marked `TODO` for client confirmation) | `frontend/src/config/siteConfig.js`, `frontend/tests/p18.ui.spec.mjs` |
| 2 | Do not invent values (RICS number, VAT status, registered address, final phones) | VERIFIED | Marked `TODO` and listed in Section 5 below |
| 3 | Wording/layout updates (remove "zero contractor bias", emerald section reorder, coverage areas, FAQ answer, remove "Contact Form Demo") | VERIFIED | Verified in frontend build & `frontend/tests/p18.ui.spec.mjs` |
| 4 | NJS logo & accreditation logos from `public/images` | PARTIAL (EWI logo asset pending from client) | RICS/CIOB/MRPSA assets wired; EWI logo pending client asset |
| 5 | Trustpilot links point only to NJS page; remove all `e.surv` text/links | VERIFIED | `frontend/tests/p18.ui.spec.mjs` asserts zero `e.surv`/`esurv` on public pages |
| 6 | Real `/privacy-policy` page, remove public Terms link, fix duplicate CHP/breadcrumbs/titles | VERIFIED | `frontend/tests/p18.ui.spec.mjs` verifies `/privacy-policy` & footer links |
| 7 | Replace hacky `/rent` redirect with real 404 page; consistent sitemap/robots | VERIFIED | `frontend/tests/p18.ui.spec.mjs` verifies `/rent` renders 404 |
| 8 | Mobile `375px`: fix quote form input zoom bug (`font-size >= 16px`, no `maximum-scale` zoom lock) | VERIFIED | Fixed specificity override in `frontend/src/styles/components.css`; verified via `frontend/tests/p18.ui.spec.mjs` |
| 9 | Quote proposal email template cleaned (no fake RICS `084920` or `0800` number) | VERIFIED | Uses `system_settings` values |

---

## 4. Developer Feedback & Additional Modules

| Area | Status | Evidence / Notes |
| --- | --- | --- |
| Conversations, Admin Inbox, Attachments, Unread, OOH & Reminders (P15) | VERIFIED | `tests/p15.messages.test.js`, `tests/p18.e2e_acceptance.test.js` |
| LSD Ingestion (Webhook + Email/CSV Import, Normalizer & Dedupe) (P16) | VERIFIED (test payloads) / BLOCKED (live LSD) | `tests/p16.lsd_ingestion.test.js`, `docs/LSD_INTEGRATION.md` |
| Production Hardening, Seed Script & Handover Docs (P17) | VERIFIED | `tests/p17.production_and_seed.test.js`, `scripts/seed_real_users.js` |
| Negative Security Tests (bad auth, 403 roles, ID tampering, invalid stage, logout replay, reset reuse) | VERIFIED | `tests/p18.e2e_acceptance.test.js` |

---

## 5. Remaining Blockers & Third-Party / Client Dependencies

1. **Local Surveyors Direct (LSD) Live Integration — BLOCKED (Third Party):**
   - Webhook (`POST /api/v1/crm-and-leads/lsd`) and email/CSV import (`POST /api/v1/crm-and-leads/lsd/import`) are implemented and tested with sample payloads (`docs/LSD_INTEGRATION.md`).
   - Live production integration requires confirmation from LSD on supported push/email formats, consent wording, and production `LSD_WEBHOOK_SECRET`.
2. **Live Email Delivery (SMTP / Resend) — BLOCKED (Third-Party Credentials):**
   - Email provider abstraction supports Resend and SMTP via env vars, but live delivery in production requires valid `RESEND_API_KEY` or client `SMTP_*` credentials and domain DNS (SPF/DKIM) verification.
3. **Trustpilot Automated Invitations — BLOCKED (Third-Party Account):**
   - Public Trustpilot badge/links point to `https://www.trustpilot.com/review/njspropertygroup.com` and in-app review submission works, but automated Trustpilot AFS/API review invitation emails require client Trustpilot Business credentials.
4. **Client-Provided Business Details (Pending Confirmation):**
   - Confirmed RICS Firm Number (unverified `084920` removed; `TODO` in `siteConfig.js` / `system_settings`).
   - VAT registration status & VAT number.
   - Confirmed registered vs trading address (Fareham vs Mayfair).
   - Final phone numbers (main `03333052777` kept; any secondary lines to confirm).
   - EWI accreditation logo file (if separate from `public/images`).
   - Legal wording confirmations listed in `docs/TERMS_QUESTIONS_FOR_CLIENT.md`.
   - Real staff JSON file for `scripts/seed_real_users.js` and explicit confirmation before running demo-record cleanup.
