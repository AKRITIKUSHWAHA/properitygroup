# NJS Property Group — Dashboard Counter Definitions (P35)

All 6 dashboard counters in `GET /api/v1/dashboard/summary` are backed by a single explicit database query in `backend/src/utils/dashboardDefinitions.js` and reused by the filtered list endpoints (`/api/v1/crm-and-leads?dashboardFilter=...` and `/api/v1/survey-jobs?dashboardFilter=...`).

| # | Counter Label | Key | Entity | Explicit DB Condition | Target Route |
|---|---|---|---|---|---|
| 1 | **Leads not viewed** | `leadsNotViewed` | `Lead` | `viewedAt IS NULL AND status != 'LOST'` | `/admin/leads?filter=not-viewed` |
| 2 | **Quotes to submit** | `quotesToSubmit` | `Lead` | `status IN ('NEW','CONTACTED') AND NOT EXISTS (quotes WHERE deletedAt IS NULL)` | `/admin/leads?filter=quotes-to-submit` |
| 3 | **Terms to send** | `termsToSend` | `Job` | `cancelled = false AND stage IN ('QUOTE_ACCEPTED','PAID') AND NOT EXISTS (terms WHERE signed = true)` | `/admin/jobs?filter=terms-to-send` |
| 4 | **Appointments to book** | `appointmentsToBook` | `Job` | `cancelled = false AND stage IN ('PAID','TERMS_SIGNED') AND NOT EXISTS (appointments WHERE status IN ('TO_CONFIRM','CONFIRMED','SCHEDULED'))` | `/admin/jobs?filter=appointments-to-book` |
| 5 | **Appointments to confirm** | `appointmentsToConfirm` | `Job` | `cancelled = false AND EXISTS (appointments WHERE status IN ('TO_CONFIRM','PROPOSED'))` | `/admin/jobs?filter=appointments-to-confirm` |
| 6 | **Reports to submit** | `reportsToSubmit` | `Job` | `cancelled = false AND (stage IN ('INSPECTED','DRAFTING') OR (EXISTS (report_versions WHERE status = 'QA_REJECTED') AND stage != 'COMPLETE'))` | `/admin/jobs?filter=reports-to-submit` |

## Lead Viewed Tracking
- `Lead.viewedAt` and `Lead.viewedById` are set automatically when an Admin opens a Job File (`GET /api/v1/survey-jobs/:id/file`) linked to a lead, or calls `PATCH /api/v1/crm-and-leads/:id/view`.
