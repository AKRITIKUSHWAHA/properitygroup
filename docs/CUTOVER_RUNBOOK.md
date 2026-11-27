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

## Go-Live Day Runbook (Extends P43)

1. **Freeze**: Freeze SurveyBooker edits and non-essential code merges 2 hours before cutover.
2. **Final Backup**: Run `node backend/scripts/backup_and_restore.js --backup` and verify the archive with `--verify`.
3. **Deploy**: Merge `staging` -> `main`, approve the GitHub Actions `production` environment gate (`scripts/golive_check.js` + `npx prisma migrate deploy` + Railway/Netlify deploy).
4. **Smoke Test with Real Mailbox**: Submit 1 real enquiry using a real mailbox; confirm Stage 1 Welcome email arrives (no price), admin issues quote, Stage 2 Quote email arrives (with price + portal link), customer accepts -> signs terms -> claims BACS -> admin verifies payment -> appointment booked -> report released.
5. **Switch Lead Sources**: Update LSD webhook URL/secret and any external form embeds to production NJS endpoints.
6. **48-Hour Monitoring**: Watch `/api/v1/health`, Railway logs, `EmailLog` (`FAILED`/`BOUNCED`), and owner alert emails continuously for 48 hours.
7. **Rollback Criteria**: Trigger immediate rollback (Railway/Netlify deploy rollback + `backup_and_restore.js` DB restore + DNS/LSD revert to SurveyBooker) if:
   - `/api/v1/health` fails for > 2 minutes, OR
   - Lead ingestion/LSD webhook drops any enquiry, OR
   - Any cross-customer data leak or auth bypass is observed, OR
   - Payment/terms stage transitions fail on live instructions.

## Post-Launch Week Checklist (Daily T+1 to T+7)

- [ ] Review **Email Logs** (`Admin > Settings > Email Logs`) for any `FAILED` or `BOUNCED` emails; resend or correct client email.
- [ ] Review **Webhook / LSD Logs** for any failed or rejected webhook payloads.
- [ ] Review **Server Error Logs** (Railway) for any `HTTP_5XX` alerts.
- [ ] Review **Messages Inbox** for any unanswered customer messages (`AWAITING_STAFF` / unread > 24h).
- [ ] Confirm **Daily Automated Backup** (`backup_and_restore.js --backup`) completed cleanly.
