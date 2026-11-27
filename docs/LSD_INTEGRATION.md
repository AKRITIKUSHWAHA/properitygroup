# Local Surveyors Direct (LSD) Integration Guide

## 1. Overview & Supported Ingestion Paths
A plain hyperlink to Local Surveyors Direct (LSD) is **not** an integration. Until LSD confirms whether their partner account supports outbound webhooks/API push or email-only lead notifications, NJS Property Group supports **two ingestion paths behind one shared normalizer** (`backend/src/services/lsdIngestionService.js`):

1. **Webhook / API Push (`POST /api/v1/crm-and-leads/lsd`)**
   - Protected by `LSD_WEBHOOK_SECRET` via `x-lsd-secret`, `x-webhook-secret`, or `Authorization: Bearer <secret>`.
   - Rate-limited via `webhookRateLimiter`.
2. **Email & Manual Import (`POST /api/v1/crm-and-leads/lsd/email` & Admin CRM Import)**
   - **Inbound Email Webhook (`/lsd/email`)**: Accepts `{ text | body | html | rawText }` posted by an inbound mail parser (e.g., Postmark Inbound, Mailgun Routes, SendGrid Inbound Parse, or Zapier/Make forwarding from a dedicated mailbox) protected by `LSD_WEBHOOK_SECRET` / `LSD_INBOUND_EMAIL_SECRET`.
   - **Admin Manual Import (`POST /api/v1/crm-and-leads/lsd/import`)**: Admin CRM → Leads → **Import from LSD Email / CSV** lets staff paste an LSD notification email or upload a CSV export without re-keying customer fields.

---

## 2. Normalizer, Deduplication & Workflow
- Every path passes through `normalizeLsdPayload` + `ingestNormalizedLsdLead`:
  - Sets `source = "Local Surveyors Direct"`.
  - Stores `Lead.externalRef` (unique per `source` via `@@unique([source, externalRef])`).
  - **Deduplication**:
    1. First checks exact `(source, externalRef)` match when `externalRef` is present.
    2. Otherwise checks `(clientEmail, postcode)` within the last **30 days**.
  - Duplicates are **flagged and returned to the caller/admin UI** (with existing lead reference and reason) instead of silently dropping or creating duplicate records.
  - New leads trigger `notifyAdmins('QUOTE_REQUEST', ...)` once (1 in-app notification + 1 business email).
  - Once created, the admin issues a quote in NJS CRM and the lead follows the standard NJS workflow (`Quote -> Accept -> Terms -> Bank Transfer -> Booking -> Surveyor Assignment -> QA -> Report`).

---

## 3. Testing with Sample Payloads

### A. Webhook Test (`curl` using env secret)
Set `LSD_WEBHOOK_SECRET` in `backend/.env`, then run:

```bash
curl -X POST http://localhost:5000/api/v1/crm-and-leads/lsd \
  -H "Content-Type: application/json" \
  -H "x-lsd-secret: $LSD_WEBHOOK_SECRET" \
  -d '{
    "externalRef": "LSD-REF-2026-1001",
    "clientName": "Oliver Bennett",
    "clientEmail": "oliver.bennett@example.com",
    "clientPhone": "07700900456",
    "propertyAddress": "42 Oakwood Avenue, Ealing, London",
    "postcode": "W5 2AA",
    "serviceType": "RICS Level 2 Home Survey",
    "propertyType": "Semi-Detached House",
    "estimatedValue": 650000,
    "notes": "Chain-free purchase, keys with selling agent"
  }'
```

### B. Inbound Email Webhook Test
```bash
curl -X POST http://localhost:5000/api/v1/crm-and-leads/lsd/email \
  -H "Content-Type: application/json" \
  -H "x-lsd-secret: $LSD_WEBHOOK_SECRET" \
  -d '{
    "text": "External Ref: LSD-EMAIL-5001\nName: Clara Hughes\nEmail: clara.hughes@example.com\nPhone: 07700900789\nAddress: 18 Windsor Road, Langley\nPostcode: SL3 8AB\nSurvey Type: RICS Level 3 Building Survey\nNotes: Victorian terrace with loft conversion"
  }'
```

---

## 4. What Is Needed from LSD (Client Action Items)
1. **Confirm integration capability:** Ask LSD account support whether they provide a partner webhook/REST push API or only email lead notifications.
2. **Exact payload / email format:** Request a sample live JSON payload or sample notification email so regex/field aliases in `lsdIngestionService.js` can be verified against production LSD wording.
3. **Customer consent / GDPR:** Confirm LSD's lead submission form includes explicit consent for NJS Property Group Ltd to contact the enquirer and store enquiry data.

## 5. Limitations & Costs
- **Limitations:** If LSD only sends unstructured HTML/plain-text emails, layout changes by LSD may require updating `parseLsdEmailText` patterns. Manual CSV/email paste remains available as a zero-downtime fallback.
- **Costs:** Webhook + Admin Email/CSV Import have **£0 additional software cost**. If an automated inbound email-to-webhook forwarder is used (e.g. Postmark Inbound / Mailgun / Zapier), standard third-party mailbox-forwarding tier fees apply (typically £0–£15/month depending on volume).
