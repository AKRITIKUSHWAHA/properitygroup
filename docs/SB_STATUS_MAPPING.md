# SurveyBooker → NJS Status Mapping (P38)

Unknown or unmapped SurveyBooker statuses are **never silently dropped** — they are imported as `QuoteStatus = DRAFT`, `JobStage = QUOTE_ISSUED`, and flagged `needsReview = true` (displayed in the UI as **Imported - needs review**).

| SurveyBooker Status (case-insensitive) | NJS `QuoteStatus` | NJS `JobStage` | NJS `LeadStatus` | Notes |
|---|---|---|---|---|
| `New` | `DRAFT` | `ENQUIRY` | `NEW` | |
| `Viewed` | `SENT` | `QUOTE_ISSUED` | `QUOTE_SENT` | |
| `Quote Sent` / `Quoted` | `SENT` | `QUOTE_ISSUED` | `QUOTE_SENT` | |
| `Quote Accepted` / `Accepted` | `ACCEPTED` | `QUOTE_ACCEPTED` | `CONVERTED` | |
| `Terms Submitted` / `Terms Signed` | `ACCEPTED` | `TERMS_SIGNED` | `CONVERTED` | |
| `Paid` | `ACCEPTED` | `PAID` | `CONVERTED` | |
| `Booked` | `ACCEPTED` | `BOOKED` | `CONVERTED` | |
| `Completed` / `Complete` | `ACCEPTED` | `COMPLETE` | `CONVERTED` | |
| `Cancelled` | `REJECTED` | `QUOTE_ISSUED` | `LOST` | Sets `Job.cancelled = true` |
| *Any unknown status* | `DRAFT` | `QUOTE_ISSUED` | `QUOTE_SENT` | Sets `needsReview = true` |
