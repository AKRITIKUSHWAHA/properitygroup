# Local Surveyors Direct (LSD) Webhook v0.2 — Go-Live Runbook

## 1. Pre-Switch Configuration (Railway Backend)
Set the following environment variables in Railway:
- `LSD_API_KEY=<exact key provided by client/LSD>` (never commit or hardcode)
- `LSD_TEST_MODE=true` (stores incoming test leads in the **Test** list without sending customer emails or creating portal accounts)
- `LSD_ACCOUNT_IDS=<optional comma-separated account IDs>` (leads from unlisted accounts are stored and flagged `needsReview`)

## 2. Deploy & Verify Test Leads
1. Deploy the backend with the `20261201_p77_lsd_webhook_v02` migration applied (`npx prisma migrate deploy`).
2. Confirm to Local Surveyors Direct that the webhook endpoint is ready:
   - **URL**: `POST https://<railway-backend-domain>/api/v1/crm-and-leads/lsd`
   - **Auth Header**: `X-LSD-API-KEY: <LSD_API_KEY>`
   - **Content-Type**: `application/json`
3. Ask LSD to send test leads.
4. Verify in **Admin → CRM & Leads**:
   - Check **LSD Webhook Logs** for raw JSON payload, headers (key stripped), and `PROCESSED` / `FLAGGED` status.
   - Check the **Test** tab/chip to confirm test leads are stored with `needsPropertyDetails`, `lsdEstimate`, `lsdFee`, and mapped `serviceType`, and that no customer emails were sent.

## 3. Switchover Date
- Agree an explicit switch date/time with Local Surveyors Direct.
- **Important**: Switching to the LSD Webhook **REPLACES** the SurveyBooker connection.
- At the agreed switch time, set in Railway:
  ```env
  LSD_TEST_MODE=false
  ```
- Watch the first live leads arrive in **LSD Webhook Logs** and **Admin → CRM & Leads** (and confirm Stage 1 welcome emails dispatch only for valid, non-duff, non-duplicate leads).

## 4. Rollback Plan
- If any issue occurs during or after switchover:
  - LSD's own email and SMS notifications continue working independently.
  - Failed webhook deliveries are preserved in `lead_webhook_logs` (`FAILED`) and can be reprocessed from **Admin → CRM & Leads → LSD Webhook Logs → Reprocess**.
  - The emergency **Import from LSD Email / CSV** modal in **Admin → CRM & Leads** remains available as a manual fallback.
