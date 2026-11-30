# Terms of Engagement — Questions & Decisions for Client

Please review and confirm the following items. Where a source `.docx` document contained a hardcoded value or alternative template, we kept the document text unchanged and flagged the decision here.

1. **Service-to-Template Mapping (Proposed):**
   - **Level 2 & Level 3 Surveys**: `TERMS OF ENGAGEMENT - L2_ L3 - NOV 2024.docx` (`TERMS OF ENGAGEMENT - L2_ L3 - NOV 2024 (1).docx` is byte-for-byte identical, verified by SHA-256).
   - **Level 2 with Valuation**: Proposed `NJS_Level_2_With_Valuation_Terms.docx`. Note: `07_Level_2_and_Valuation.docx` is also present in `client_requirements/` — please confirm which of the two should be active for Level 2 + Valuation (both can be switched in **Admin Settings > Terms**).
   - **Level 3 with Valuation**: `NJS_Level_3_With_Valuation_Terms.docx`.
   - **Standard Valuation (Red Book)**: `RICS Standard Valuation Terms and Conditions.docx`.
   - **Damp & Timber**: `Damp And Timber Survey T_Cs (1).docx`.
   - **CPR Part 35 Expert Witness**: `NJS_CPR_Part_35_Expert_Witness_Mandate.docx`.

2. **Hardcoded Phone Numbers Inside Terms Documents vs P45 Main Phone:**
   - P45 `system_settings` main phone is `0333 305 2777` and terms mobile is `07444 918809`.
   - Several `.docx` templates (`RICS Standard Valuation`, `NJS_Level_2_With_Valuation_Terms`, `NJS_Level_3_With_Valuation_Terms`, `NJS_CPR_Part_35_Expert_Witness_Mandate`, `defect_report`) hardcode `07387607729` in the complaints/contact footer instead of `07444 918809` or `0333 305 2777`.
   - Per rules, the hardcoded numbers inside the document body were left unchanged. Please confirm whether `07387607729` should be replaced with `07444 918809` or `0333 305 2777`.

3. **RICS Firm Registration Number (`[Confirm firm RICS registration number]`):**
   - `07_Level_2_and_Valuation.docx` includes `[Confirm firm RICS registration number]`. Sending that template is blocked while `rics_firm_number` is empty in **Admin Settings**. Please provide your official RICS firm number.

4. **VAT Wording (`VAT "N/A"` vs P45 `vat_status`):**
   - Source documents state `VAT status N/A in existing terms, to be verified` or `[VAT number or not registered]`.
   - The Order Summary VAT line now follows P45 `vat_status` (`"VAT: not registered"` or `"VAT at 20% included"`), and sending terms is blocked while `vat_status` is empty. Please confirm your VAT status and VAT number (if registered).

5. **Client Money Protection Scheme Wording:**
   - Source documents state that advance fees are not protected by the RICS Client Money Protection Scheme. Please confirm this remains accurate for your current banking/regulatory setup.

6. **Payment Reference Format Conflict (`payment_reference_format`):**
   - `NJS_Level_3_With_Valuation_Terms.docx` instructs clients to quote `"YOUR FULL NAME"` as the bank transfer reference, whereas the CRM payment tracker (P9) uses a unique reference per invoice (`INV-2026-XXXX`).
   - Configurable via `payment_reference_format` in `system_settings` (`UNIQUE_INVOICE_REF` vs `CLIENT_FULL_NAME`). Please confirm which format should be active.

7. **14-Day Cooling-Off / Early Start Default Behaviour (`early_start_default_behaviour`):**
   - Configurable via `early_start_default_behaviour` in `system_settings` (`WAIT_14_DAYS` vs `ALLOW_WITH_WARNING`). Please confirm the default policy when a client does not tick the optional early-start request checkbox.
