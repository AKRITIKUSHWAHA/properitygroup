# SurveyBooker → NJS Cutover Runbook (T-7 to T+7)

> **CRITICAL RULE:** Do **NOT** cancel or switch off SurveyBooker until ALL 4 gates are passed:
> 1. All lead sources (Website, LSD, Phone/Email, any SB-hosted widgets) are verified reaching NJS.
> 2. At least one end-to-end real test job completes (Enquiry → Welcome → Quote → Accept → Terms Signed → BACS Verified → Booked → Report Released).
> 3. Historical SurveyBooker data counts match `verify_import.js` with zero unexplained mismatches.
> 4. Verbatim Terms (`docs/TERMS_RECONCILIATION.md`) and Email Templates are approved by Natasha.

## Timeline (Target Window: 1–3 December — Exact Date Pending Client Confirmation)
- **T-7 Days:**
  - Freeze SurveyBooker template/settings changes.
  - Export verbatim SurveyBooker Terms into `backend/src/templates/terms/from_surveybooker/` and resolve `docs/TERMS_RECONCILIATION.md`.
  - Seed real OWNER + STAFF + SURVEYOR accounts via `seed_real_users.js`; verify all admins complete 2FA setup.
- **T-3 Days:**
  - Export initial SurveyBooker CSVs into `backend/data/import/`; run `import_surveybooker.js --inspect` → `--dry-run` → `--commit`.
  - Run `node scripts/verify_import.js <csv>` and confirm counts match.
- **T-1 Day:**
  - Run `NODE_ENV=production node scripts/golive_check.js` — must exit `0` with zero failures.
  - Run `node scripts/backup_db.js` and verify backup archive.
- **T-0 (Cutover Day):**
  - Perform final delta export from SurveyBooker and run `import_surveybooker.js --commit` (idempotent).
  - Switch any SurveyBooker-hosted forms/links/DNS/webhooks (LSD) to NJS production endpoints.
  - Run 1 live end-to-end test enquiry and verify Stage 1 welcome + Stage 2 quote emails + Job File.
- **T+1 to T+7 (Parallel Run):**
  - Keep SurveyBooker in **read-only** mode for at least 3–7 days as reference.
  - On-call: Engineering lead + Natasha (Owner).
  - **Rollback Plan:** Re-point DNS/form links back to SurveyBooker; NJS DB remains intact (all SB records tagged `importBatchId`).
  - **Cancellation Gate:** Only after 7 clean days with zero missed leads may SurveyBooker subscription be cancelled.
