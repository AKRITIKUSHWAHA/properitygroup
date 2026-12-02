# Questions for Client — Rate Cards & Quote Engine (P19)

`backend/data/rate_cards.csv` has not been provided yet, so the RateCard and PricingRule tables are seeded empty by default (all unmatched public quote enquiries automatically route to **Manual Review** instead of inventing prices).

Please confirm the following approved NJS fee schedule (all prices **excluding VAT** unless stated) so we can import `backend/data/rate_cards.csv` or enter them in **Admin Settings → Quote Rate Cards**:

## 1. Base Rate Matrix (Service × Property Type × Bedrooms / Value Band)

| Survey Service | Property Type (`flat` / `terraced` / `semi-detached` / `detached` / `bungalow` / `all`) | Bedrooms Min–Max | Property Value Band (if applicable) | Base Fee Excl. VAT (£) |
| --- | --- | --- | --- | --- |
| RICS Level 2 Home Survey | Flat / Terraced / Semi-Detached / Detached / Bungalow | 1–2, 3, 4, 5+ | e.g. Up to £350k, £350k–£500k, £500k–£750k, £750k–£1m, Over £1m | **TODO (Client)** |
| RICS Level 3 Building Survey | Flat / Terraced / Semi-Detached / Detached / Bungalow | 1–2, 3, 4, 5+ | Same bands or separate | **TODO (Client)** |
| Residential Property Valuation (Red Book) | All / Per type | 1–2, 3, 4, 5+ | Value bands | **TODO (Client)** |
| Specialist Damp & Defect Survey | All / Per type | Any | — | **TODO (Client / Manual Review)** |
| New Build Snagging Report | Flat / House | 1–2, 3, 4, 5+ | — | **TODO (Client)** |

## 2. Surcharges & Pricing Rules
1. **Postcode / Regional Surcharges:** Which postcode prefixes (if any) carry a surcharge or are excluded from instant quotes (triggering Manual Review)?
2. **Listed Building / Period Age Surcharges:** Fixed (£) or percentage (%) surcharge for pre-1900 or Listed properties, or should Listed properties always trigger Manual Review?
3. **Extras:** Pricing for optional add-ons (e.g., Valuation add-on to Level 2, Reinstatement Cost Assessment).
4. **VAT & Validity:** Confirm `vat_registered` (`true`/`false`), `vat_rate` (`20`), and `quote_valid_days` (`14`).

---

# Questions for Client — Cancellation & Refund Policy (P21)

Cancellation and refund rules are read dynamically from `system_settings` (`cancellation_fee_percent`, `cancellation_notice_hours`, `cancellation_policy_summary`) rather than hardcoded. Please confirm:

1. **Notice Window (`cancellation_notice_hours`):** How many hours before the scheduled inspection can a customer cancel/reschedule without a fee (e.g. 48h vs 24h)?
2. **Cancellation / Abortive Visit Fee (`cancellation_fee_percent` or fixed amount):** What fee or percentage is retained if the customer cancels inside the notice window or after inspection has started?
3. **Cooling-Off Period:** Confirm wording for statutory 14-day consumer cooling-off rights vs explicit request to start survey work immediately (already flagged in `docs/TERMS_QUESTIONS_FOR_CLIENT.md`).

---

# Questions for Client — Public Website Content (P27)

1. **Team & Surveyor Photos / Bios (`frontend/src/config/teamConfig.js`):**
   - Please supply verified portrait photographs, full names, and RICS/professional credentials for Natasha Shergill and each active surveyor so we can replace the `[Awaiting Client Portrait Photo]` placeholders.
2. **Sample Reports (`/sample-reports/level-2` & `/sample-reports/level-3`):**
   - Currently showing clearly labelled **Specimen Layouts** with neutral placeholder text. Please provide anonymised real Level 2 and Level 3 PDF/text excerpts if you would like real examples published.
3. **Buyer Resources (`/buyer-resources`):**
   - Practical plain-English copy has been prepared and marked `[FOR CLIENT REVIEW]`. Please review and approve the Homebuyer Checklist PDF, Level 2 vs Level 3 comparison, Damp & Condensation guide, and Maintenance advice before launch.
4. **Independence & Construction Services Wording (flagged for P32 legal review):**
   - Unsupported `"zero contractor bias"` / `"free from contractor sales bias"` claims and unverified turnaround promises (`3–5 business days` / `48–72h`) have been removed. Please confirm approved turnaround expectations and independence wording alongside NJS's construction services.

---

# Questions for Client — SEO & Legacy Redirects (P28)

1. **Legacy `njspropertygroup.com` URL List (`docs/SEO_REDIRECTS.md`):**
   - Please export and share the list of old indexed URLs from the previous `njspropertygroup.com` website (Google Search Console / WordPress sitemap) so we can map exact `301` redirects without guessing.
2. **Location Pages Copy (`/locations/london`, `surrey`, `oxfordshire`, `buckinghamshire`, `berkshire`):**
   - Regional surveying pages have been created and marked `[FOR CLIENT REVIEW]`. Please review and approve the local housing context and borough/town lists.
3. **GA4 Measurement ID (`VITE_GA4_MEASUREMENT_ID`):**
   - Please provide the production Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`) for Netlify environment variables.

---

# Questions for Client — SurveyBooker Historical Data Import (P38)

1. **Exports Needed from SurveyBooker (`backend/data/import/`):**
   - Please export the following CSV/Excel files from SurveyBooker and place them in `backend/data/import/` (git-ignored):
     1. **Quotes** ("My quotes" full export — ~13,600 rows)
     2. **Jobs** (active & completed survey jobs)
     3. **Contacts** (clients, agents, solicitors)
     4. **Properties** (addresses & postcodes)
     5. **Companies** (estate agents / partner firms)
     6. **Notes** (internal & access notes, if exportable)
     7. **Documents list** (or archive of historical PDFs/reports, if migrating files)
2. **Historical Data Retention & Consent (UK GDPR):**
   - Please confirm how many years of historical SurveyBooker quotes/enquiries should be migrated vs archived/deleted under NJS's retention policy (`data_retention_months`), and confirm that historical clients will **not** be sent any automated marketing, review, or portal-activation emails unless they actively instruct a new survey.


---

# Questions for Client — Service Welcome Emails & Sample Reports (P84)

1. **Damp Survey Email Subject Line (Assumed):**
   - `WELCOME_EMAIL_-_DAMP_SURVEY.pdf` did not include a subject line. We have used **`Your Damp Survey | {{propertyAddress}}`** as a documented assumption (marked in Admin Settings). Please confirm or provide your preferred subject line.
2. **Missing Expert Witness Institute Logo File:**
   - The `Expert Witness Institute Full Member` logo referenced in the footer of the welcome email PDFs is not in the repository (`frontend/public/images/`). Per policy, no placeholder image is shown; please supply the official logo PNG/SVG file so we can add it to the shared email footer.
3. **Missing Welcome Email Templates (Level 2, Level 3, Homebuyer, Other):**
   - We only have approved welcome email PDFs for **RICS Red Book Valuation**, **Damp Survey**, **Snagging Inspection**, and **Expert Witness**.
   - Services without an approved template (`Level 2 Home Survey`, `Level 3 Building Survey`, `Homebuyer`, `Commercial / Other`) do **not** send an automated welcome email and instead create an admin task (`"Welcome email template missing for <service>"`). Please supply the approved PDFs/wording for these services.
4. **Service-Specific Sample Report PDFs (`docs/client/sample_reports/`):**
   - Please supply the exact sample report PDFs to attach to **Valuation**, **Damp**, and **Snagging** welcome emails (and upload them in **Admin Settings → Stage 1 Email PDF Attachments**). Note: **Expert Witness** has no auto-attachment because the client email offers a sample on request.
