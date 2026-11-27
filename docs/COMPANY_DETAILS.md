# NJS Property Group — Company Details & Single Source of Truth

This document records the single source of truth for NJS Property Group company, contact, RICS, and VAT details across the frontend and backend.

## 1. Confirmed Values

| Field | Key (`system_settings` / `siteConfig`) | Confirmed Value |
|---|---|---|
| Legal name | `company_legal_name` / `siteConfig.legalName` | `NJS Property Group Ltd` |
| Company number | `company_number` / `siteConfig.companyNumber` | `14367377` |
| Registered office | `registered_office_address` / `siteConfig.registeredOfficeAddress` | `203 West Street, Fareham, PO16 0EN (England)` |
| Trading / website address | `trading_address` / `siteConfig.tradingAddress` | `Belmont House, Uxbridge, UB8 1QS` |
| Main phone | `phone_main` / `siteConfig.contact.telephoneDisplay` | `0333 305 2777` (`tel:03333052777`) |
| Mobile (terms docs) | `phone_mobile` / `siteConfig.contact.mobileDisplay` | `07444 918809` |
| Info email | `email_info` / `siteConfig.contact.email` | `info@njspropertygroup.com` |
| Opening hours | `opening_hours` / `siteConfig.contact.openingHours` | `Monday-Friday 08:30-18:00, Saturday by appointment` |

## 2. Unconfirmed Values (Left Empty — Do Not Invent)

| Field | Key | Current Default | Rule |
|---|---|---|---|
| RICS firm registration number | `rics_firm_number` | `""` (empty) | When empty, no firm number line is rendered anywhere. |
| VAT registration status | `vat_status` | `""` (empty) | Allowed: `""`, `"REGISTERED"`, `"NOT_REGISTERED"`. When empty, no VAT is added, quote screens show `"VAT status not confirmed"`, and sending quotes is **blocked**. |
| VAT number | `vat_number` | `""` (empty) | Required when `vat_status === "REGISTERED"`. |

## 3. Which Address Goes Where

| Context | Address Used | Rationale |
|---|---|---|
| Terms of Engagement (templates, `SendTermsModal`, `pdfGenerator`) | **Registered Office** (`203 West Street, Fareham, PO16 0EN (England)`) | Legal contracting entity & statutory cancellation notices. |
| Invoices, Payment Receipts & Complaints | **Registered Office** (`203 West Street, Fareham, PO16 0EN (England)`) | Statutory UK company & tax/redress identification. |
| Website Footer & Contact Page | **Trading Address** (`Belmont House, Uxbridge, UB8 1QS`) if set, else Registered Office | Client-facing correspondence & local office presence. |

## 4. Single Source of Truth Architecture

- **Backend**: `backend/src/config/companyConfig.js` reads `system_settings` via `getCompanyConfig()` and exposes `GET /api/v1/public/company-settings` (read-only).
- **Admin UI (OWNER only)**: `AdminSettingsPage.jsx` lets `OWNER` admins update these keys via `PATCH /api/v1/settings` (audited in `audit_logs`).
- **Frontend**: `frontend/src/config/siteConfig.js` provides fallback defaults, hydrated at runtime by `frontend/src/context/CompanySettingsContext.jsx` from `/api/v1/public/company-settings`.
- **Emails & PDFs**: `backend/src/services/emailService.js`, `backend/src/services/quoteService.js`, `backend/src/controllers/quoteController.js`, `backend/src/controllers/quotationsAndPaymentsController.js`, `frontend/src/utils/pdfGenerator.js`.

## 5. Open Questions for Client

1. **RICS Firm Registration Number**: What is the official RICS firm registration number for `NJS Property Group Ltd`?
2. **VAT Status & Number**: Is `NJS Property Group Ltd` VAT-registered? If yes, please provide the VAT number; if not, confirm `NOT_REGISTERED`. (Sending quotes is blocked until confirmed.)
3. **Uxbridge Trading Address**: Confirm whether `Belmont House, Uxbridge, UB8 1QS` is an active trading address or if all public pages should show `203 West Street, Fareham, PO16 0EN`.
4. **Second Mobile Number**: A second mobile (`07387607729`) appeared in one valuation terms document — should this be removed in favour of `07444 918809` / `0333 305 2777`?
