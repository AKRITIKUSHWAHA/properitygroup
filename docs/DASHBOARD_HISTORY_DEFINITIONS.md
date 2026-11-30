# Dashboard History and Statistics — Metric Definitions

Single shared query layer: `backend/src/services/dashboardHistoryService.js`
Endpoints:
- `GET /api/v1/dashboard/history?range=&from=&to=&includeHistorical=&includeTestDuplicates=&refresh=`
- `GET /api/v1/dashboard/sent-log?range=&from=&to=&type=&status=&search=&page=&pageSize=`
- `GET /api/v1/dashboard/sent-log/export?...` (CSV export, `ADMIN` only, writes `AuditLog`)

All date boundaries and display timestamps use **Europe/London**.

---

## Global Filters
- **Soft-deleted quotes:** `quotes.deletedAt IS NULL` (always excluded).
- **Historical imports (P38):** `isHistorical = false` by default (`Lead`, `Quote`, `Job`). Included only when `includeHistorical=true`. Never included in the 6 work-queue counters at the top of the dashboard.
- **Test / duplicate leads:** `source` / `externalSource` in `('LSD_TEST_MODE', 'LSD_DUPLICATE', 'LSD_DUFF')` excluded by default. Included only when `includeTestDuplicates=true`.
- **Money visibility:** `paymentsVerifiedTotal`, `outstandingInvoicesTotal`, `lsdFeeTotal`, `costPerPaidJob`, and `byAdmin` are returned only to `OWNER` admins (or `STAFF` when `system_settings.dashboard_show_money_to_staff === 'true'`).

---

## Funnel Steps (11 Steps)
| Step | Label | Table & Event Filter |
|---|---|---|
| 1 | Enquiries received | `leads` (`createdAt` in range) |
| 2 | Welcome email sent | `email_logs` (`templateKey` contains `WELCOME`, `ENQUIRY`, or `ACTIVATION`, `sentAt` in range) |
| 3 | Quote sent | `quotes` (`status IN ('SENT','ACCEPTED','DECLINED','EXPIRED','SUPERSEDED')`, `createdAt` in range, `deletedAt IS NULL`) |
| 4 | Quote viewed | `activity_events` (`type = 'QUOTE_VIEWED'`, `createdAt` in range, distinct job/lead) |
| 5 | Quote accepted | `quotes` (`status = 'ACCEPTED'` or `acceptedAt IS NOT NULL`, in range) |
| 6 | Terms signed | `terms` (`signed = true`, `signedAt` in range) |
| 7 | Payment claimed | `invoices` (`status IN ('CLAIMED','PAID')`, `updatedAt` in range) |
| 8 | Payment verified (paid) | `invoices` (`status = 'PAID'`, `paidAt` in range) |
| 9 | Appointment booked | `appointments` (`status != 'CANCELLED'`, `createdAt` in range) |
| 10 | Inspection done | `jobs` (`stage IN ('INSPECTED','DRAFTING','QA_REVIEW','COMPLETE')`, `updatedAt` in range) |
| 11 | Report released | `report_versions` (`releasedAt IS NOT NULL`, `releasedAt` in range) |

---

## Caching
Each `(from, to, includeHistorical, includeTestDuplicates, showMoney, isOwner)` tuple is cached in memory for **60 seconds**. Passing `refresh=1` bypasses the cache.
