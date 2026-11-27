# Lead Sources Verification & Cutover Inventory (P43)

| # | Lead Source | Target Endpoint / Flow | Owner | Test Status | Fallback if Source Fails |
|---|---|---|---|---|---|
| 1 | **Website Quote & Contact Forms** (`/request-quote`, Homepage Instant Quote, `/contact`, `/expert-witness`) | `POST /api/v1/public/enquiries` → creates `Lead` + sends Stage 1 Welcome Email (P39) | NJS Ops / Dev | Verified (`regression.smoke.test.js`, `p39.two_stage_emails.test.js`) | Netlify Forms backup notification + `info@njspropertygroup.com` |
| 2 | **Local Surveyors Direct (LSD)** | `POST /api/v1/crm-and-leads/lsd` (webhook) & `/lsd/email` + Admin CSV/Email Import (`/lsd/import`) | Natasha / LSD | Tested with sample payloads (`p16.lsd_ingestion.test.js`); live webhook secret pending LSD | Manual CSV/Email paste via Admin Leads → Import LSD |
| 3 | **Phone / Email Enquiries** | Admin → **My Quotes → Add Quote** (`POST /api/v1/quotations-and-payments/quotes`) | Admin Staff | Verified (`p37.quotes_pagination_and_perf.test.js`) | Manual entry in Leads CRM |
| 4 | **SurveyBooker-Hosted Forms / Widgets** | Check `njspropertygroup.com` (WordPress/Netlify) and any external ads/landing pages for links/iframes pointing to `njspropertygroup.surveybooker.co.uk` | Client / Dev | **NEEDS CLIENT AUDIT** (replace any SB embed/link with `https://njspropertygroup.com/request-quote`) | Redirect old link to `/request-quote` |
