# Terms of Engagement vs Settings — Verbatim Comparison (`TERMS_DIFF.md`)

This document compares the verbatim company details inside `client_requirements/07_Level_2_and_Valuation.docx` (version `10 November 2026`) and `client_requirements/NJS_Level_3_With_Valuation_Terms.docx` (version `13 November 2026`) against `system_settings` / `companyConfig.js`. Per client rules, document wording was kept **verbatim** and **not** auto-corrected.

| Item | `07_Level_2_and_Valuation.docx` (10 Nov 2026) | `NJS_Level_3_With_Valuation_Terms.docx` (13 Nov 2026) | Current `system_settings` | Action Required from Client |
|---|---|---|---|---|
| **Phone Numbers** | `07444918809` | `07444918809` **and** `07387607729` (retained from source) | `phone_main`: `0333 305 2777`, `phone_mobile`: `07444 918809` | Confirm whether `07387607729` should be removed and whether `0333 305 2777` should be added inside the contract text. |
| **Registered Office** | `203 West Street, Fareham, PO16 0EN` | `203 West Street, Fareham, PO16 0EN` | `203 West Street, Fareham, PO16 0EN (England)` | Matches (Settings also stores trading address `Belmont House, Uxbridge, UB8 1QS`). |
| **VAT Treatment** | `"VAT no: N/A"` / `"VAT treatment"` | `"VAT no: N/A"` (verified in checklist) | `vat_status` (`""`, `REGISTERED`, `NOT_REGISTERED`), `vat_number` | Confirm live VAT registration status & VAT number in Admin Settings before sending. |
| **RICS Regulation** | `"regulated by RICS"` (no firm number in file) | `"regulated by RICS"` (no firm number in file) | `rics_firm_number` (configurable in Admin Settings) | Confirm official RICS firm registration number and whether it should appear in the contract header. |
| **Payment Reference** | `"Quote your order reference"` / Order Ref | `"YOUR FULL NAME"` | `payment_reference_format` (`UNIQUE_INVOICE_REF` vs `CLIENT_FULL_NAME`) | Confirm whether BACS instructions should tell clients to quote **Unique Invoice Reference** (P9) or **Full Name**. |
