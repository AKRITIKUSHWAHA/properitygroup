# Property Intelligence Data Sources & Licences (P30)

All data sources used by `GET /api/v1/public/property-intelligence` are official UK public-sector or open-licensed APIs. No commercial scraping or paid APIs are activated without explicit client approval.

| Source | Official API / Dataset | Licence | Auth / API Key | Cost | Attribution Requirement | Update Frequency |
| --- | --- | --- | --- | --- | --- | --- |
| **HM Land Registry** | Price Paid Data & UK HPI Linked Data (`landregistry.data.gov.uk`) | Open Government Licence v3.0 (OGL) | None | Free | "Contains HM Land Registry data © Crown copyright and database right" | Monthly |
| **Office for National Statistics (ONS)** | ONS Beta API / UK House Price Index regional series (`api.beta.ons.gov.uk`) | Open Government Licence v3.0 (OGL) | None | Free | "Source: Office for National Statistics" | Monthly / Quarterly |
| **UK Government EPC Data** | Energy Performance of Buildings Data (`epc.opendatacommunities.org/api/v1/domestic/search`) | Open Government Licence v3.0 (OGL) | `EPC_API_EMAIL` + `EPC_API_KEY` (env) | Free | "Contains public sector information licensed under the Open Government Licence v3.0" | Monthly |
| **Planning Data (MHCLG)** | Planning Data Platform (`planning.data.gov.uk/entity.json`) — Conservation Areas & Listed Buildings | Open Government Licence v3.0 (OGL) | None | Free | "Contains public sector information licensed under the Open Government Licence v3.0" | Daily / Continuous |
| **Environment Agency** | Flood Monitoring & Flood Areas API (`environment.data.gov.uk/flood-monitoring`) | Open Government Licence v3.0 (OGL) | None | Free | "Contains Environment Agency data © Environment Agency copyright and/or database right" | Every 15 minutes |
| **Postcodes.io** | UK Postcode Geolocation (`api.postcodes.io/postcodes/:postcode`) | MIT / OGL v3.0 | None | Free | "Contains OS & Royal Mail open data" | Quarterly |

## Notes
- **Rate Limiting & Caching:** Responses are cached in `property_intelligence_cache` with source-appropriate TTLs (24h for Land Registry/ONS/EPC/Planning; 1h for Environment Agency flood warnings) and fetched with a 4.5s per-provider timeout.
- **Privacy:** Only anonymised outward postcode prefixes (e.g. `W5`) are logged in `property_intelligence_logs`. No personal data or IP addresses are stored.
- **Address Autofill:** Not enabled unless an approved address-lookup provider key (e.g. Ideal Postcodes / OS Places) is explicitly supplied by the client.
