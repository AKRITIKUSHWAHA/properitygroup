# NJS Property Group — 14-Event Email Matrix (P26)

All emails share the NJS header/footer reading company details from `system_settings`, use the public NJS logo URL, contain zero `e.surv` references, and are logged + deduplicated in `email_logs` (`EmailLog.dedupeKey`). Admin-facing event alerts strictly follow the P6/P21 allow-list.

| # | Event Key | Trigger Code Location | Recipient | Template Name | Tested |
| --- | --- | --- | --- | --- | --- |
| 1 | `ENQUIRY_RECEIVED` | `publicEnquiryController.js`, `emailAutomationService.js` | Customer (+ Admin per P6) | New Enquiry Received | Yes |
| 2 | `QUOTE_ISSUED` | `quotationsAndPaymentsController.js`, `emailAutomationService.js` | Customer | Quote Issued | Yes |
| 3 | `QUOTE_ACCEPTED` | `customerQuotationsController.js`, `emailAutomationService.js` | Customer (+ Admin per P6) | Quote Accepted | Yes |
| 4 | `TERMS_READY` | `termsAndDocumentsController.js`, `emailAutomationService.js` | Customer | Terms Ready for Signature | Yes |
| 5 | `TERMS_SIGNED` | `customerTermsToSignController.js`, `emailAutomationService.js` | Customer (+ Admin per P6) | Terms Signed Confirmation | Yes |
| 6 | `PAYMENT_RECEIVED` | `quotationsAndPaymentsController.js`, `emailAutomationService.js` | Customer (+ Admin per P6) | Payment Received & VAT Receipt | Yes |
| 7 | `APPOINTMENT_CONFIRMED` | `availabilityService.js`, `emailAutomationService.js` | Customer | Appointment Confirmed | Yes |
| 8 | `APPOINTMENT_REMINDER` | `bookingReminderJob.js`, `emailAutomationService.js` | Customer & Surveyor | Appointment Reminder | Yes |
| 9 | `SURVEY_COMPLETED` | `surveyorFieldController.js`, `emailAutomationService.js` | Customer | Survey Completed On Site | Yes |
| 10 | `REPORT_BEING_PREPARED` | `surveyorUploadReportsController.js`, `emailAutomationService.js` | Customer | Report Being Prepared | Yes |
| 11 | `REPORT_AVAILABLE` | `reportsAndAnalyticsController.js`, `emailAutomationService.js` | Customer | Report Available for Download | Yes |
| 12 | `NEW_CUSTOMER_MESSAGE` | `conversationsController.js`, `emailAutomationService.js` | Admin (`ADMIN_ALLOWED_EVENTS`) | New Customer Message | Yes |
| 13 | `ADMIN_RESPONSE` | `conversationsController.js`, `emailAutomationService.js` | Customer | Admin Reply Notification | Yes |
| 14 | `REVIEW_INVITATION` | `trustpilotService.js`, `emailAutomationService.js` | Customer | Trustpilot Review Invitation | Yes |
