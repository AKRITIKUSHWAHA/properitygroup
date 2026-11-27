# Owner Troubleshooting Runbook

Plain-English steps for Natasha (Owner) when something goes wrong.

---

### 1. Customer Cannot Log In
- Check **Users & Roles** to confirm their account status is **ACTIVE** (not `PENDING`).
- If they never clicked their activation link, resend the quote/portal invite or ask them to use **Forgot Password** on the login page.
- If they entered the wrong password 10 times, wait for the lockout window or use **Unlock Account** in **Users & Roles**.

### 2. Customer Did Not Receive an Email
- Open **Admin > Settings > Email Logs** and search their email.
- If **BOUNCED** or **FAILED**, check for a typo in their email address, fix it on the **Client File**, and click **Resend**.
- Ask the customer to check Spam/Junk for `info@njspropertygroup.com`.

### 3. Payment Not Matching
- Ask the customer for the **payment reference** and bank transfer date/screenshot.
- Search the amount or client name in **Quotations & Payments**.
- Once matched in your bank statement, click **three-dots → Verify and mark paid**.

### 4. Tracker Not Updating
- Check the **Job File** stage:
  - Still `QUOTE_ACCEPTED`? Customer hasn’t signed Terms yet (`Terms to Sign`).
  - `TERMS_SIGNED`? Customer hasn’t claimed payment, or Admin hasn’t clicked **Verify and mark paid** yet.
  - `PAID`? Appointment hasn’t been booked yet.

### 5. Report Not Visible to Customer
- Customers **never** see `REPORT_DRAFT` or `QA_REJECTED` files.
- Open the **Job File → QA & Reports** and confirm Admin clicked **Release Report** (stage must be `COMPLETE` / report released).

### 6. Admin Locked Out (Lost Phone / 2FA)
- Ask the **OWNER** to open **Users & Roles → Admin Team** and click **Reset 2FA** for that staff member.
- If the **OWNER** loses their phone, use one of the **10 offline backup codes** saved during 2FA setup.

### 7. Webhook Failing (LSD or Email Status)
- Check `GET /api/v1/health` (must return `status: "healthy"`).
- Check Railway logs for `PIPELINE_FAILURE` or signature errors.
- Confirm `LSD_WEBHOOK_SECRET` and `RESEND_WEBHOOK_SECRET` in Railway match the provider dashboard.
