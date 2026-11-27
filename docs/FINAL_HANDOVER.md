# NJS Property Group — Final Handover Document

## 1. Accounts & Ownership

| System | Provider | Owner / Admin Account | Purpose |
|---|---|---|---|
| **Backend Hosting** | Railway | NJS Owner account | Runs Node/Express API + Prisma migrations |
| **Database** | Railway MySQL | NJS Owner account | Separate Staging and Production MySQL instances |
| **Frontend Hosting** | Netlify | NJS Owner account | Hosts React SPA + prerendered marketing pages |
| **Domain & DNS** | Client Registrar | NJS Owner account | `njspropertygroup.com` + SPF/DKIM/DMARC records |
| **Transactional Email** | Resend | NJS Owner account | Sends stage emails + delivery/open webhooks |
| **Code Repository** | GitHub | NJS Owner / Engineering | Source code + `.github/workflows/ci-and-release.yml` |
| **Reviews** | Trustpilot | NJS Owner account | `https://www.trustpilot.com/review/njspropertygroup.com` |
| **Analytics** | Google Analytics / Search Console | NJS Owner account | Website traffic & SEO indexing |

## 2. Estimated Monthly Running Costs
- **Railway (Backend + Staging/Prod MySQL)**: ~\$10–\$30/month (usage-based).
- **Netlify (Frontend)**: \$0/month (Starter) or \$19/month (Pro if team seats needed).
- **Resend (Email)**: \$0/month up to 3,000 emails/month (Pro \$20/month above that).
- **Optional Error Tracking / Uptime** (currently OFF): See [ENVIRONMENTS.md](./ENVIRONMENTS.md) (\$0–\$26/month).

## 3. Backups & Where They Live
- Automated pre-release & daily backups are created by `backend/scripts/backup_and_restore.js --backup` into `backend/backups/<timestamp>/` (database dump + `storage/` documents) with **14-day retention**.
- Railway also provides platform-level MySQL snapshots.

## 4. How to Rotate Secrets
1. Generate a new random secret (minimum 32 characters for `JWT_SECRET`).
2. Update the variable in **Railway** (and in Resend/LSD if rotating webhook secrets).
3. Restart/redeploy the Railway service. Note: rotating `JWT_SECRET` logs out all active users cleanly.

## 5. Support & Escalation Contacts
- **Business / Operations Owner**: Natasha Shergill (`info@njspropertygroup.com` / `0333 305 2777`)
- **Engineering / Technical Support**: `[Insert primary developer / agency contact before handover]`

## 6. Phase 2 Items (Not in Launch Scope)
- Accounting software sync (Xero / QuickBooks).
- External error tracking activation (Sentry / Better Stack via `ENABLE_ERROR_TRACKING=true`).
- Zod v3 → v4 major dependency upgrade (`npm audit` item).
- Any SurveyBooker historical documents/notes bulk migration beyond the core CSV import.
