# Environments, Secrets, Monitoring & Security Configuration

## 1. Staging vs Production Separation

| Setting / Resource | Staging (`staging` branch) | Production (`main` branch) |
|---|---|---|
| Hosting | Railway (Staging Service) + Netlify (Staging Site) | Railway (Production Service) + Netlify (Production Site) |
| MySQL Database | Separate Railway MySQL Staging instance (`STAGING_DATABASE_URL`) | Separate Railway MySQL Production instance (`PROD_DATABASE_URL`) |
| `NODE_ENV` | `staging` / `production` (test mode flags enabled) | `production` |
| `JWT_SECRET` | Dedicated 64-char random secret | Dedicated 64-char random secret (never shared with staging) |
| Email Provider | Separate Resend/SMTP sandbox or test-mode sender | Verified production Resend domain (`info@njspropertygroup.com`) |
| Webhook Secrets | Separate `LSD_WEBHOOK_SECRET`, `RESEND_WEBHOOK_SECRET` | Separate `LSD_WEBHOOK_SECRET`, `RESEND_WEBHOOK_SECRET` |
| CORS (`CLIENT_URL`) | Staging Netlify URL only | Confirmed production domains only (`https://njspropertygroup.com,https://www.njspropertygroup.com`) |
| Frontend `VITE_API_URL` | Staging Railway API URL | Production Railway API URL |

## 2. Health Check, Uptime & Error Tracking Options

- **Health Endpoint**: `GET /api/v1/health` executes `SELECT 1` against MySQL and returns `200` (`{ status: 'healthy', database: 'connected', latencyMs }`) or `503` if DB is unreachable.
- **Structured Logging & Owner Alerts**: `backend/src/services/monitoringService.js` logs HTTP 5xx errors as structured JSON and emails `ALERT_EMAIL` / `ENQUIRY_NOTIFICATION_EMAIL` when `>= 5` 5xx errors occur within 5 minutes (15-min cooldown) or when email/webhook processing fails.
- **Optional Error-Tracking Flag**: Controlled by `ENABLE_ERROR_TRACKING=false` (inactive by default; no external tracker activated without client approval):

| Provider | Free Tier | Paid Tier (Approx.) | Notes |
|---|---|---|---|
| **Railway Built-in Logs & Metrics** | Included (`$0`) | Included in Railway Pro (`~$20/mo` seat) | Already available with zero extra SDKs |
| **Sentry** | Developer Free (`5k errors/mo`, 1 user) | Team `$26/mo` (`50k errors/mo`) | Best stack-trace & release correlation |
| **Better Stack (Logtail)** | Free (`1 GB/mo` logs, 3-day retention) | Pay-as-you-go from `$25/mo` | Includes uptime monitor + Slack/email alerts |
| **UptimeRobot (External Ping)** | Free (`50 monitors`, 5-min interval) | Solo `$7/mo` (1-min interval) | Pings `GET /api/v1/health` externally |

## 3. Security Headers, CORS & `npm audit`

- `helmet` enabled with HSTS (`maxAge: 31536000, includeSubDomains: true`) in production.
- `trust proxy` enabled for Railway/Netlify; rate limiters active on auth, public enquiries, and webhooks.
- Production `errorHandler` never returns `stack` traces or raw internal 5xx error details.
- **`npm audit --omit=dev --audit-level=high` status**:
  - `frontend`: **0** high/critical vulnerabilities.
  - `backend`: **1** high vulnerability in `zod <4.6.6` (requires breaking major upgrade to `zod@4.x`; left on `3.23.8` per stability rule — schedule Zod v4 migration separately).

## 4. Secrets & Git History Check

- `git log --all --stat -- "*.env" "*secret*"` confirmed **zero** `.env` or secret files committed in git history.
- Only `.env.example` templates are committed.
- **Rotation rule**: Any secret ever placed in a local `.env` or shared zip must be rotated before production go-live (`JWT_SECRET`, `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `LSD_WEBHOOK_SECRET`, DB password).

## 5. Webhooks (LSD & Email Provider)

- Both `POST /api/v1/public/enquiries` / LSD webhook and `POST /api/v1/webhooks/email` validate provider secrets/signatures, enforce `webhookRateLimiter`, log raw payloads, and process events idempotently (replay-safe).
