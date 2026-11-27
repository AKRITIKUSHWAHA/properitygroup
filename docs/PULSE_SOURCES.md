# Property Pulse Approved Sources & Licences (P31)

Property Pulse ingests **only** headlines, short excerpts (strictly under 300 characters), source attribution, publication date, and outbound links to the original official publication. Full articles are never copied.

| Source | Feed / Endpoint | Licence | Attribution | Refresh Interval |
| --- | --- | --- | --- | --- |
| **GOV.UK Housing & Building Regulations** | `https://www.gov.uk/search/news-and-communications.atom?topics%5B%5D=housing-local-and-community` | Open Government Licence v3.0 (OGL) | "GOV.UK (Crown copyright)" | Every 6 hours |
| **Office for National Statistics (ONS)** | `https://www.ons.gov.uk/economy/inflationandpriceindices/bulletins/housepriceindex/rss` (when available) | Open Government Licence v3.0 (OGL) | "Office for National Statistics" | Every 6 hours |
| **HM Land Registry** | `https://www.gov.uk/government/organisations/land-registry.atom` | Open Government Licence v3.0 (OGL) | "HM Land Registry (Crown copyright)" | Every 6 hours |

## Safety & Governance Rules
- **HTML Sanitisation:** All ingested titles, excerpts, and admin commentary bodies are sanitised to strip `<script>`, `<iframe>`, inline event handlers (`on*=`), and `javascript:` URLs.
- **Excerpt Limit:** External feed excerpts are truncated to at most 280 characters (under 300 characters) and always link out to the original URL.
- **Graceful Fallback:** If an external feed times out or returns an HTTP error, the scheduler logs the failure and continues serving the last good items stored in `news_items`.
- **Admin Curation:** External items can be approved or hidden by `ADMIN` users, and original NJS Commentary posts can be published directly to `/property-pulse/:slug`.
