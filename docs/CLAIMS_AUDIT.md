# Claims, Accreditations & Legal Wording Audit (P32)

Status key:
- **VERIFIED BY CLIENT**: Confirmed factual company details or previously approved.
- **NEEDS CONFIRMATION**: Requires Natasha / legal / RICS adviser confirmation before publishing as fact.
- **REMOVE**: Unsupported or contradictory claim to be removed or replaced.

| Category | Statement / Reference | File & Line | Status | Action Taken / Required |
| --- | --- | --- | --- | --- |
| **Company Identity** | `NJS Property Group Ltd`, Company No. `14367377`, England & Wales | `frontend/src/config/siteConfig.js:12-16` | VERIFIED BY CLIENT | Retained |
| **Trustpilot URL** | `https://www.trustpilot.com/review/njspropertygroup.com` | `frontend/src/config/siteConfig.js:20` | VERIFIED BY CLIENT | Retained |
| **RICS Firm Registration** | `ricsFirmNumber: ""` (pending client doc) | `frontend/src/config/siteConfig.js:23,111` | NEEDS CONFIRMATION | Kept blank; do not assert firm number until confirmed |
| **RICS Regulated Badge** | `"Regulated by RICS"` / `"RICS Regulated Practice"` | `frontend/src/components/home/ReviewsSection.jsx:76`, `backend/src/services/emailService.js:148,163` | NEEDS CONFIRMATION | Soften public UI badge to `"RICS Home Survey Standard Aligned"` until firm registration is confirmed |
| **Accreditations (CIOB, RPSA, RICS Valuer)** | Logos & references (`ciob-logo.png`, `rpsa-logo.png`, `rics-valuer-logo.png`, `EWI` / `MRPSA`) | `frontend/src/pages/public/HomePage.jsx`, `frontend/src/config/siteConfig.js:112` | NEEDS CONFIRMATION | Listed for Natasha to confirm which firm/surveyor accreditations NJS currently holds |
| **Independence / Zero Bias** | `"Independent property surveying"` / `"without contractor sales bias"` | `frontend/src/components/layout/Footer.jsx:22`, `frontend/src/components/common/CredentialsBanner.jsx:32,55` | NEEDS CONFIRMATION | `"Zero contractor bias"` removed in P27; remaining `"independent"` wording flagged for legal/client sign-off alongside NJS construction services |
| **Insurance / PII** | `"full Professional Indemnity Insurance"` / `"backed by RSA"` | `frontend/src/components/layout/Footer.jsx:92`, `frontend/src/pages/customer/CustomerModules.jsx:1178` | NEEDS CONFIRMATION | Flagged for Natasha to confirm current PII insurer and cover limit |
| **Turnaround Times** | `"48 Hours post-visit"`, `"48 business hours"`, `"default_turnaround_days: 5"` | `frontend/src/pages/customer/CustomerModules.jsx:1136`, `frontend/src/components/crm/SendTermsModal.jsx:100`, `backend/src/controllers/settingsController.js:13` | NEEDS CONFIRMATION | Public turnaround promises removed in P27; internal SLA defaults flagged for confirmation |
| **VAT Status** | `vatStatus.registered: null`, `vatNumber: ""`, hardcoded `20%` in modals/terms | `frontend/src/config/siteConfig.js:25-29`, `frontend/src/components/crm/SendQuoteModal.jsx:125`, `frontend/src/components/crm/SendTermsModal.jsx:152` | NEEDS CONFIRMATION | Confirm VAT registration status & VAT number |
| **Complaints & Redress (CEDR)** | Complaints Procedure (CHP) & CEDR redress scheme | `frontend/src/components/layout/Footer.jsx:126`, `frontend/src/pages/public/ProfessionalStandardsPage.jsx:23` | NEEDS CONFIRMATION | Draft Complaints Procedure page created (`/complaints-procedure`) marked for client review; confirm ADR provider (CEDR vs Property Redress Scheme) |
| **Cooling-off & Cancellation** | 14-day Consumer Contracts Regulations 2013 & abortive visit fee | `frontend/src/pages/customer/CustomerModules.jsx:1172`, `docs/TERMS_QUESTIONS_FOR_CLIENT.md` | NEEDS CONFIRMATION | Flagged in `CLAIMS_QUESTIONS_FOR_CLIENT.md` |
| **Old `e.surv` / unverified numbers** | Any `e.surv` or `#084920` / `#048291` references | `frontend/src/config/siteConfig.js:22` | REMOVE | Already removed from live UI |
