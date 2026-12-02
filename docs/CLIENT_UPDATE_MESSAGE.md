# NJS Property Group CRM — Client Update & 2-Minute Test Guide

Hi Natasha,

All 16 items from your **CRM Changes** list have been implemented and tested. Below is a quick summary of what is live and ready, the few files/confirmations we still need from you, and how you can test everything in 2 minutes.

---

## 1. What Is Completed
- **Service-Specific Welcome Emails (Valuation, Damp, Snagging, Expert Witness)**: Built verbatim from your PDFs with the **Activate Customer Account** and **Login to Book** buttons, your signature, and accreditations footer.
- **Terms & Conditions + Agent Details**: Your 9 approved templates, version control, valuation schedules, and estate agent details on the Terms & Job File are live.
- **Single Tick-Box & Single Signing Confirmation Email**: Removed the duplicate agreement tick-box and the separate `"contract signed"` email; accepting and signing now sends **one** `"Terms accepted and signed"` email (with fee, signed PDF link, and next steps) and **one** Admin notification.
- **Automatic Live Status Updates**: Signing terms, verifying payment, and booking a survey now update Customer, Admin, and Surveyor portals automatically within seconds—without needing to open any bell notification.
- **Admin Scheduling Calendar (`/admin/calendar`)**: Month, Week, Day, and Agenda views in UK time (`Europe/London`), showing booked surveys, unscheduled jobs (drag-and-drop to book/reschedule without double booking), surveyor working hours, and days off.
- **Disappearing Leads, Duplicate Emails, `"fixed rota locked"` Fix, 2FA & Customer Login**: All fixed and verified (`Customer Login` is visible in the public website header; 2FA is enforced for Admin logins; `"fixed rota locked"` is completely removed).
- **SurveyBooker Import Verification (`/admin/import-report`)**: Dry-run, 1:1 field/fee verification report (HTML/CSV), 25-record spot check, rollback, and final sign-off screen are built and tested on a 2,000-row fixture.

---

## 2. What We Are Waiting For From You
1. **Final Sample Report PDFs** (for **Valuation**, **Damp Survey**, and **Snagging Inspection**) so we can upload them into **Admin Settings → Stage 1 Email PDF Attachments** (Expert Witness offers a sample on request, so no auto-attachment is needed).
2. **Welcome Email Templates for Remaining Services**: Approved PDFs/wording for **RICS Level 2 Home Survey**, **RICS Level 3 Building Survey**, **Homebuyer**, and **Other** services (currently these skip auto-send and raise an Admin task).
3. **Damp Survey Email Subject Confirmation**: `WELCOME EMAIL - DAMP SURVEY.pdf` did not include a subject line, so we used **`Your Damp Survey | {{propertyAddress}}`**—please confirm if you'd like to keep or change this.
4. **Expert Witness Institute Logo File**: Please send the official PNG/SVG logo so we can add it to the shared email footer (currently omitted rather than using a placeholder).
5. **SurveyBooker Historical CSV Exports**: When ready, share the CSV exports so we can run `--dry-run`, share the verification report, and complete your 25-record spot check at `/admin/import-report`.
6. **Claims Confirmation (`docs/CLAIMS_QUESTIONS_FOR_CLIENT.md`)**: Quick sign-off on the Trustpilot, price-match, accreditation, and turnaround claims copied verbatim from your welcome email PDFs.

---

## 3. How to Test Everything in 2 Minutes
1. **Public Site & Customer Login**: Open the homepage, confirm **Customer Login** is visible in the top bar, and submit a test **RICS Red Book Valuation** enquiry.
2. **Welcome Email Preview**: Log into `/admin/settings` → **Two-Stage Enquiry & Quote Email Templates**, click **Preview** or **Send test to me** on Valuation, Damp, Snagging, and Expert Witness.
3. **Accept & Sign Flow**: Log in as a test customer, accept a quote, open `/customer/terms-to-sign`, confirm there is **1** agreement tick-box + the 3 contract confirmations, and sign.
4. **Live Status & Calendar**: Keep **Admin Job File** (`/admin/jobs/:id`) and **Customer Dashboard** open in two tabs without clicking the bell icon—watch the status update automatically, then open `/admin/calendar` to view/drag bookings and add a surveyor day off.
