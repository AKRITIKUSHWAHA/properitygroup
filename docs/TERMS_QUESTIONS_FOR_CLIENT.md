# Terms of Engagement — Open Conflicts & Questions for Natasha

During verbatim extraction of the client source documents in `client_requirements/`, the following conflicts and ambiguities were found. Per NJS rules, we have **not** guessed or hardcoded values; please confirm:

1. **Company Telephone Number Conflict (`07444918809` vs `07387607729`):**
   - `NJS_Level_2_With_Valuation_Terms.docx`, `NJS_Level_3_With_Valuation_Terms.docx`, `Damp And Timber Survey T_Cs (1).docx`, and `07_Level_2_and_Valuation.docx` list **`07444918809`** in the Order Form, while `TERMS OF ENGAGEMENT - L2_ L3 - NOV 2024.docx`, `NJS_CPR_Part_35_Expert_Witness_Mandate.docx`, and `Defect Report Terms` contain **both** `07444918809` and `07387607729` (complaints/header), and `RICS Standard Valuation Terms and Conditions.docx` lists **`07387607729`**.
   - **Question:** Which phone number should be used as the primary office/order-form number, and which (if any) is the dedicated complaints number? Please set the confirmed value in Admin Settings (`company_phone`).

2. **VAT Registration / VAT Status Conflict (`N/A` vs `20% VAT`):**
   - `NJS_Level_2_With_Valuation_Terms.docx`, `NJS_Level_3_With_Valuation_Terms.docx`, `RICS Standard Valuation Terms and Conditions.docx`, and `Defect Report Terms` state **`VAT no (if applicable): N/A`** / `"VAT status: N/A as source, subject to verification"`, whereas `Damp And Timber Survey T_Cs (1).docx` mentions **`VAT at 20% where applicable`** and `07_Level_2_and_Valuation.docx` has **`[VAT number or not registered]`**.
   - **Question:** Is NJS Property Group Ltd currently VAT-registered (if yes, what is the VAT Registration Number?), or should quotes/terms show `Not VAT Registered (N/A)`?

3. **Overlapping Level 2 / Level 3 Documents:**
   - There are three Level 2/3 documents: `NJS_Level_2_With_Valuation_Terms.docx`, `07_Level_2_and_Valuation.docx`, and `TERMS OF ENGAGEMENT - L2_ L3 - NOV 2024.docx`.
   - **Question:** Please confirm that `NJS_Level_2_With_Valuation_Terms.docx` / `NJS_Level_3_With_Valuation_Terms.docx` are for "with valuation" instructions and `TERMS OF ENGAGEMENT - L2_ L3 - NOV 2024.docx` is for standard L2/L3 without valuation (or if `07_Level_2_and_Valuation.docx` supersedes one of them).

4. **Typo in `Defect Report Terms` (`info@njspropertygrop.com`):**
   - `Defect Report Terms - Google Docs.html` contains `info@njspropertygrop.com` (missing `u` in `group`) alongside `info@njspropertygroup.com`. Please confirm we may correct that typo to `info@njspropertygroup.com`.
