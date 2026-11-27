# Terms of Engagement — Service to Template Mapping

| Service / Tier | Template ID (`templateId`) | Template File (`backend/src/templates/terms/`) | Source Client Document | Version / Date |
| :--- | :--- | :--- | :--- | :--- |
| RICS Level 2 Home Survey (Without Valuation) | `terms_l2_l3_nov_2024` | `terms_l2_l3_nov_2024.md` | `client_requirements/TERMS OF ENGAGEMENT - L2_ L3 - NOV 2024.docx` | `2024-11` |
| RICS Level 2 Home Survey (With Valuation) | `level_2_with_valuation` | `level_2_with_valuation.md` | `client_requirements/NJS_Level_2_With_Valuation_Terms.docx` | `2026-11` |
| RICS Level 2 + Valuation (Alt Draft 07) | `level_2_and_valuation_07` | `level_2_and_valuation_07.md` | `client_requirements/07_Level_2_and_Valuation.docx` | `2026-11` |
| RICS Level 3 Building Survey (Without Valuation) | `terms_l2_l3_nov_2024` | `terms_l2_l3_nov_2024.md` | `client_requirements/TERMS OF ENGAGEMENT - L2_ L3 - NOV 2024.docx` | `2024-11` |
| RICS Level 3 Building Survey (With Valuation) | `level_3_with_valuation` | `level_3_with_valuation.md` | `client_requirements/NJS_Level_3_With_Valuation_Terms.docx` | `2026-11` |
| RICS Red Book / Standard Valuation | `rics_standard_valuation` | `rics_standard_valuation.md` | `client_requirements/RICS Standard Valuation Terms and Conditions.docx` | `2026-11` |
| Damp and Timber Survey | `damp_and_timber` | `damp_and_timber.md` | `client_requirements/Damp And Timber Survey T_Cs (1).docx` | `2026-11` |
| Specific Defect / Snagging Report | `defect_report` | `defect_report.md` | `client_requirements/natasha2798-attachments/Defect Report Terms - Google Docs.html` | `2026-11` |
| Expert Witness (CPR Part 35) | `cpr_part_35_expert_witness` | `cpr_part_35_expert_witness.md` | `client_requirements/NJS_CPR_Part_35_Expert_Witness_Mandate.docx` | `2026-11` |

> **Note:** Legal wording in `backend/src/templates/terms/*.md` is extracted verbatim from the client source documents. Any conflicting business values (phone number, VAT number/status) are documented in `docs/TERMS_QUESTIONS_FOR_CLIENT.md` and injected from `system_settings` / `job` / `quote` data at render time.
