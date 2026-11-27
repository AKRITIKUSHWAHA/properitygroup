# NJS Property Group — User Acceptance Testing (UAT) Plan (Staging)

**Environment:** STAGING (see private handover note for URLs and test logins)  
**Testers:** Natasha Shergill (Owner) & NJS Admin / Surveying Team  
**Rule:** Run every script on **Staging** only. Record any issue using [UAT_ISSUES_TEMPLATE.md](./UAT_ISSUES_TEMPLATE.md).

---

### UAT-01: Public Enquiry & Stage 1 Welcome Email
1. Open the Staging public website `/request-quote`.
2. Submit a quote request for a `RICS Level 2 Home Survey` with your test email address.
3. Check the customer inbox and Admin CRM Leads.
- **Expected:** Customer receives the **Stage 1 Welcome email** immediately ("Our RICS Registered Surveying Firm are reviewing...") with **NO price** and **NO portal link**. Admin does **NOT** receive a duplicate welcome email. Lead appears in Admin CRM.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-02: Admin Reviews & Issues Quote + Stage 2 Quote Email
1. Log in as Admin Owner on Staging.
2. Open the new lead's **Job File** (or CRM -> Send Quote), enter a fee, and click **Send Quote**.
3. Check the customer inbox.
- **Expected:** Customer receives the **Stage 2 Quote email** with the confirmed GBP price and secure portal link.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-03: Customer Accepts Quote
1. Open the portal link (or log in as the Staging Customer) and go to **My Quotations**.
2. Click **Accept Quote**.
- **Expected:** Quote status changes to Accepted, a Job + Term + Invoice are created, and Admin receives a Quote Accepted notification.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-04: Customer Signs Terms of Engagement (Phone & Desktop)
1. Open **Terms to Sign** on **Desktop**, review the rendered Terms (verify no `[...]` or `[[...]]` placeholders appear), enter your contact phone number, type/draw signature, and submit.
2. Repeat on a **Mobile Phone** browser with a second test instruction.
3. Click **Download Signed PDF** on both.
- **Expected:** Status immediately updates to **Terms Signed** (no admin approval needed). Signed PDF downloads cleanly and includes the full terms, Order Summary, phone number, signature, timestamp, and IP.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-05: Bank Transfer (BACS) Payment Claim
1. On the Customer Portal **Invoices & Payments** page, view the bank transfer instructions.
2. Upload/submit a payment claim ("I have transferred").
- **Expected:** Invoice status becomes **Payment Claimed**; Admin is notified; no Stripe/card form appears.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-06: Admin Verifies & Marks Payment Paid
1. Log in as Admin and open **Quotations & Payments**.
2. Click the three-dots menu on the claimed item -> **Verify and mark paid**.
- **Expected:** Invoice becomes **Paid**, Job tracker advances to **Paid**, and Customer receives the **Payment Confirmed** email.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-07: Appointment Booking & Access Details Isolation
1. As Admin, open the Job File, enter **Keyholder Name**, **Access Arrangement**, and **Client Access Note**, and book an appointment with the Staging Surveyor.
2. Log in as the **Customer** and inspect the Job/Booking screens.
- **Expected:** Appointment date/time and surveyor name are visible to Customer, while **keyholder/access details and internal notes remain hidden** from Customer.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-08: Surveyor Visit & Report Upload
1. Log in as the Staging **Surveyor**.
2. Open the assigned job, see the access details, mark **Site Visit Completed**, and upload a PDF report draft.
- **Expected:** Job moves to QA Review; Customer still cannot download the draft report.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-09: QA Reject & Revise
1. Log in as Admin Owner, open the QA Review job, click **Reject / Request Revision** with a note.
2. Log in as Surveyor, read the revision note, and upload a revised PDF report.
- **Expected:** Surveyor sees the rejection reason and uploads the revised PDF; Customer still sees no rejected/draft report.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-10: Release Report to Customer
1. As Admin, approve and **Release Report** on the revised PDF.
2. Log in as Customer and download the final report.
- **Expected:** Customer receives the Report Ready email and can download the released PDF.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-11: Two-Way Messages (Customer <-> Admin)
1. Customer sends a message on the job thread.
2. Admin replies in **Messages Inbox**; Customer refreshes and sees the reply.
- **Expected:** Both directions deliver cleanly and unread badges update.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-12: Admin 2FA Login & Team Permissions (OWNER vs STAFF)
1. Log in as **Admin Staff** (set up TOTP 2FA on first login if prompted).
2. Try to open/edit **Admin Settings** or **Delete** a quote.
3. Log in as **Admin Owner** and confirm Owner can manage team users and settings.
- **Expected:** Mandatory 2FA works; STAFF is blocked (`403`) from settings/team management/deletes; OWNER succeeds.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-13: Quotations Table (Columns, Filters, Row Click -> Client File, Delete, Export)
1. Open **Admin > Quotations & Payments**.
2. Check column order (Client name first, Property + service, Quote ref, Fee, Date, Postcode, Status chip).
3. Filter by status, search a column, save a **Table View**, click a row to open **Client File**, test **Export CSV**, and test soft-delete on an unaccepted quote.
- **Expected:** All filters persist in URL, row opens Client File, accepted/invoiced quotes cannot be deleted.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-14: Dashboard Counters
1. Open **Admin Dashboard**.
2. Compare the 6 workflow counters and 5 action tiles against the actual counts in Quotations / Jobs.
- **Expected:** Numbers match 100%.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-15: LSD Test Lead
1. Trigger a test LSD webhook lead on Staging (with Staging `LSD_WEBHOOK_SECRET`).
2. Check Admin CRM Leads and Customer mailbox.
- **Expected:** Lead appears with source `LSD` and Stage 1 Welcome email fires.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-16: Historical Imported Record Search
1. Search for the seeded historical SurveyBooker record (`SB-HIST-...`) in Admin Quotes/Jobs.
2. Verify no login account or email was sent to the historical customer.
- **Expected:** Record is searchable and viewable in Admin, with zero emails sent.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-17: Email Log
1. Open **Admin > Settings > Email Logs**.
2. Check that outgoing emails appear with status (`SENT` / `DELIVERED` / `OPENED` / `FAILED`).
- **Expected:** Every email from UAT-01..UAT-10 is logged per recipient and subject.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-18: Trustpilot Invitation
1. Verify after UAT-10 (Report Released) that a Trustpilot invite is scheduled (and suppressed if a complaint is logged on the job).
- **Expected:** Single invite scheduled per completed job; suppressed on active complaint.
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

### UAT-19: Logout & Session Expiry
1. Click **Log Out** in Admin/Customer portal.
2. Press browser **Back** or replay an API request with the old token.
- **Expected:** Redirected to login; old session token is rejected (`401`).
- **Result:** `[ ] Pass` / `[ ] Fail` — Tester: `________` Date: `________`

---

## Fix & Re-Test Process
1. Client logs any failure in [UAT_ISSUES_TEMPLATE.md](./UAT_ISSUES_TEMPLATE.md).
2. Developer reproduces the bug with a **failing automated test first**.
3. Developer fixes the bug and verifies the new test passes.
4. Full regression (`npm test` including P0 smoke + P44 E2E, plus `npm run lint` and `npm run build`) runs before re-deploying to Staging.
