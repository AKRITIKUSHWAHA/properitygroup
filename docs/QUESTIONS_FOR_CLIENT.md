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
