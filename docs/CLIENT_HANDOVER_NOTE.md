# NJS Property Group — Client Handover Note (SurveyBooker Replacement)

## 1. What Changed & What Is Simpler vs SurveyBooker
- **One Job File Instead of Jumping Between Screens:** Clicking any row in **My Quotes**, **Leads**, or **Jobs** opens `/admin/jobs/:id` — a single 12-tab Job File (`Summary`, `Quote`, `Terms`, `Payments`, `Appointment & Access`, `Contacts`, `Notes`, `Documents`, `Emails`, `Messages`, `Complaints / Call Log`, `Timeline`) with click-to-edit inline fields and automatic audit history.
- **Simple 6-Counter + 5-Tile Dashboard:** Shows only the 6 operational queues (`Leads not viewed`, `Quotes to submit`, `Terms to send`, `Appointments to book`, `Appointments to confirm`, `Reports to submit`) and 5 core tiles (`Quotes`, `Jobs`, `Contacts`, `Properties`, `Companies`).
- **Two-Stage Customer Emails:** New enquiries receive a welcome email with no price and per-service PDFs first; once you review and issue the quote, the customer receives the formal price email and portal link.
- **Instant Tracker & 3-Dots Payment Verification:** When a customer signs Terms, the tracker updates immediately to **Terms Signed**. When they claim a bank transfer, you verify funds directly from the three-dots (`...`) menu in **My Quotes** (`Verify and mark paid`).
- **Owner vs Staff Security:** Every admin has an individual login with mandatory 2FA (authenticator app + 10 single-use backup codes), activity logging, and `OWNER`/`STAFF` permission separation.

## 2. Deferred to Phase 2 (Not Blocking Cutover)
- Automated SMS reminders (Twilio / Vonage) — email reminders are active.
- Live Local Surveyors Direct (LSD) production webhook switchover (awaiting LSD's `LSD_WEBHOOK_SECRET` confirmation).
- Automated Trustpilot AFS/API invitation triggers (public link & scheduled DB invitation table are ready; awaiting Trustpilot Business credentials).

## 3. Running Costs (Estimated Monthly — No Paid Service Activated Without Your Approval)
- **Frontend Hosting (Netlify):** Free tier / ~£15/mo Pro if needed.
- **Backend + MySQL Hosting (Railway / Managed MySQL):** ~£15–£30/mo depending on plan.
- **Email Delivery (Resend or Hostinger SMTP):** Hostinger SMTP included with existing hosting, or Resend Free tier (up to 3,000 emails/mo) / £16/mo Pro.
- **Domain (`njspropertygroup.com`):** Existing registrar renewal (~£10–£15/yr).
- **Analytics (GA4):** Free (consent-gated).

## 4. Exact Steps to Switch Off SurveyBooker Safely
1. Confirm all real business settings in `system_settings` (RICS number, VAT status, bank details, Trustpilot URL) and upload per-service Stage 1 PDFs in **Admin → Settings**.
2. Export final SurveyBooker CSVs into `backend/data/import/` and run `import_surveybooker.js --dry-run` → `--commit` → `verify_import.js`.
3. Seed real Owner, Staff, and Surveyor accounts (`seed_real_users.js`) and ensure every admin completes 2FA setup.
4. Run `NODE_ENV=production node backend/scripts/golive_check.js` and confirm it passes with zero errors.
5. Switch any remaining SurveyBooker form links/DNS/LSD webhooks to NJS, run one real end-to-end test job, and keep SurveyBooker **read-only** for 3–7 days before cancelling the subscription.
