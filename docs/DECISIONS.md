# Architectural & Product Decisions

## Admin Two-Factor Authentication (2FA)
Admin 2FA removed at the project owner's request; the client mentioned two-factor authentication in the meeting; it can be re-added later.

- Login for all roles (`ADMIN`, `SURVEYOR`, `CUSTOMER`) uses email + password only, protected by per-email and per-IP rate limiting, password policy, `tokenVersion` session invalidation, admin session idle timeout (`admin_session_idle_minutes`, default 60 minutes), and optional admin new sign-in email alerts (`admin_new_signin_alert`, default on).
- Legacy user 2FA columns (`twoFactorSecret`, `twoFactorEnabled`, `require2faSetup`, `twoFactorBackupCodes`) are left in the MySQL schema unused for zero data loss and can be dropped later after a full database backup.


---

## P85: Quote Acceptance & Terms Signing — Single Agreement Checkbox & Single Confirmation Email

### Retained Confirmations (shown once on `/customer/terms-to-sign`)
1. **Single Required Agreement Checkbox (`agreedToTerms`)**: `"I have read and agree to the Terms of Engagement"` (`CustomerModules.jsx`).
2. **Contract Pack Confirmations (3 required items from `REQUIRED_CONFIRMATIONS` in `termsContractPackService.js`)**:
   - *"I have read and accept this Order, the service description and terms, including the scope, exclusions and reliance arrangements."*
   - *"I have supplied accurate information and have authority to instruct and arrange access. All named clients accept, personally or through an authorised representative."*
   - *"I have received the privacy notice. This acknowledgement is not marketing consent."*
3. **Optional Early-Start Request (`earlyStartRequested`)**: Optional checkbox allowing the customer to request work to begin within the 14-day statutory cooling-off period (`Consumer Contracts Regulations 2013`).

### Removed Duplicates
- **No duplicate agreement checkbox**: Never shown on the Quote Acceptance modal (`Review & Accept Proposal`) and never repeated in the digital signature box.
- **No separate `"contract signed"` email**: Removed the secondary `[CONTRACT SIGNED]` email sent to `ENQUIRY_INBOX` inside `sendTermsSignedEmail` (`backend/src/services/emailService.js`).
- **Combined same-session email (`combine_accept_and_sign_email`, default `true`)**: When enabled, accepting a quotation in the portal does not send a separate `"Survey Quotation Accepted"` email; instead, completing accept + sign sends **one** combined `"Terms accepted and signed"` email to the customer (with agreed fee, signed terms PDF attachment/link, and next steps) and **one** allow-listed `TERMS_SIGNED` admin notification, protected by idempotency key `TERMS_SIGNED:job:<jobId>:term:<termId>`.
