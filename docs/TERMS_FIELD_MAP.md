# Terms of Engagement — Merge Field & Placeholder Map

All source `.docx` documents in `client_requirements/` are extracted verbatim to `backend/src/templates/terms/<service>.md`.

## 1. Source Document to Template Mapping (Proposed)

| Service Group Key | Proposed Template File | Source `.docx` Document |
|---|---|---|
| `LEVEL_2_AND_3` | `terms_l2_l3_nov_2024.md` | `TERMS OF ENGAGEMENT - L2_ L3 - NOV 2024.docx` (identical SHA-256 to `(1)` copy) |
| `LEVEL_2_VALUATION` | `level_2_with_valuation.md` | `NJS_Level_2_With_Valuation_Terms.docx` (alternative: `07_Level_2_and_Valuation.docx`) |
| `LEVEL_3_VALUATION` | `level_3_with_valuation.md` | `NJS_Level_3_With_Valuation_Terms.docx` |
| `VALUATION` | `rics_standard_valuation.md` | `RICS Standard Valuation Terms and Conditions.docx` |
| `DAMP_TIMBER` | `damp_and_timber.md` | `Damp And Timber Survey T_Cs (1).docx` |
| `DEFECT_SNAGGING` | `defect_report.md` | Specific Defect / Snagging Report Terms |
| `EXPERT_WITNESS` | `cpr_part_35_expert_witness.md` | `NJS_CPR_Part_35_Expert_Witness_Mandate.docx` |

## 2. SurveyBooker Merge Fields (`[[t|...id:xxx]]`)

Present in `terms_l2_l3_nov_2024.md`, `rics_standard_valuation.md`, `damp_and_timber.md`, and `defect_report.md`:

| Merge Field | System Variable | Source | Customer-Supplied at Signing? |
|---|---|---|---|
| `id:customer_name` | `customerName` | `job.clientName` / `term.clientName` | No (editable fallback if blank) |
| `id:second_customer_name` | `secondCustomerName` | `customerSupplied.secondCustomerName` / `'None'` | Optional |
| `id:correspondence_address` | `correspondenceAddress` | `customerSupplied.correspondenceAddress` / `propertyAddress` | Optional |
| `id:customer_number` | `customerPhone` | `customerSupplied.customerPhone` / `job.clientPhone` | **Yes** (input on signing page) |
| `id:customer_email` | `customerEmail` | `job.clientEmail` / `term.clientEmail` | No |
| `id:property_address` | `propertyAddress` | `job.propertyAddress` + `job.postcode` | No |
| `id:purchase_price` | `purchasePrice` | `job.purchasePrice` / `'Not disclosed'` | No |
| `id:property_link` | `propertyLink` | `job.propertyLink` / `'N/A'` | No |
| `id:access_details` | `accessDetails` | `job.keyholderName`, `job.accessArrangement`, `job.clientAccessNote` (from Job File) | No |
| `id:survey_purpose` | `surveyPurpose` | `job.surveyPurpose` / service-specific default | No |
| `id:survey_type` | `surveyType` | `job.serviceType` / `job.reference` | No |
| `id:total_quote` | `totalFee` | `quote.totalAmount` (numeric formatted `0.00`) | No |

## 3. Bracket Placeholders (`[...]`)

| Placeholder Pattern | System Variable / Resolution | Blocking if Missing? |
|---|---|---|
| `[Confirm firm RICS registration number]` | `companyConfig.ricsFirmNumber` (P45) | **Yes** (when template requires it) |
| `[VAT number or not registered]` | `companyConfig.vatNumber` or `'Not VAT registered'` (P45) | **Yes** (if `vat_status` empty or `REGISTERED` without number) |
| `[Client 1]` | `customerName` | No (falls back to `job.clientName`) |
| `[Client 2 or additional clients]` / `[None or names]` | `secondCustomerName` (`'None'` if single client) | No |
| `[Address and postcode]` / `[Full address and postcode]` / `[Property address]` / `[Confirm address, title extent, included land and outbuildings]` | `propertyAddress` | No |
| `[Reference]` / `[Order reference]` | `jobReference` | No |
| `[service]` | `surveyType` | No |
| `[Total fee]` | `£` + `totalFee` | No |
| `[Date]` / `[date]` | `inspectionDate` / current formatted date | No |
| `[Confirm exact date before report issue]` | `reportDate` / `'To be confirmed on inspection'` | No |
| `[Complete here]` / `[Complete]` | `jobReference` / `surveyType` | No |
| `[ ]` (cancellation form boxes) | Filled with `jobReference`, `customerName`, `propertyAddress`, `date` | No |
| `[Full name, verified RICS designation and membership number]` / `[Name, qualifications, RICS number and contact details]` / `[Name, RICS designation and number, Registered Valuer status, contact]` | `surveyorName` | No |
| CPR Part 35 & 07-template case/scope blanks (e.g. `[Court, division or list and number / pre-action]`, `[Question]`, `[Estimate]`, `[Consumer or business]`, etc.) | `job.particulars` / `termsParticulars` overrides or `'To be confirmed in written instruction'` | No (never leaves raw `[...]` on signing page) |
