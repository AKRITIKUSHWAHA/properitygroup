# NJS Property Group — Surveying Platform

Full-stack property surveying platform built with **React 19 + Vite** (`frontend/`) and **Node.js / Express + Prisma + MySQL** (`backend/`).

---

## 1. Architecture & Roles
- **Frontend (`frontend/`)**: React 19, Vite, Tailwind CSS, role-isolated portals and public marketing site.
- **Backend (`backend/`)**: Express REST API (`/api/v1/*`), Prisma ORM (`backend/prisma/schema.prisma`), MySQL, JWT auth (`tokenVersion` session invalidation, optional Admin 2FA), protected file storage (`backend/storage/` outside public web root), and Resend/SMTP email abstraction.
- **Roles (server-enforced via `verifyJWT` + `authorizeRoles`)**:
  - `ADMIN`: Full CRM, leads, quotes, terms, bank transfer reconciliation, surveyor allocation, QA report approval/release, inbox, settings, user management.
  - `SURVEYOR`: Assigned jobs only, diary/calendar & iCal feed, site visit evidence upload, draft/revised report upload.
  - `CUSTOMER`: Own jobs only (`clientId`), quote acceptance, digital Terms of Engagement signing, BACS payment reference/proof upload, portal messaging, released final reports only.

---

## 2. Local Setup
1. **Quick Start (Both Backend + Frontend together)**
   From the repository root, after installing dependencies and configuring `.env` files below:
   ```bash
   npm install
   npm run dev:all
   ```
   This runs both `backend` (`nodemon src/server.js`) and `frontend` (`vite`) with colour-prefixed logs (`BACKEND` / `FRONTEND`).

2. **Backend**
   ```bash
   cd backend
   cp .env.example .env
   # Fill in DATABASE_URL, JWT_SECRET, CLIENT_URL, and email provider variables
   npm install
   npx prisma migrate deploy
   npx prisma generate
   npm run dev
   ```
2. **Frontend**
   ```bash
   cd frontend
   cp .env.example .env
   # Set VITE_API_URL=http://localhost:5000/api/v1
   npm install
   npm run dev
   ```

---

## 3. Creating Real Users (`seed_real_users.js`)
1. Copy `backend/scripts/real_users.example.json` to `backend/scripts/real_users.local.json` (git-ignored).
2. Populate real `ADMIN` and `SURVEYOR` accounts (`name`, `email`, `phone`, `role`, `ricsNumber`, `accreditation`, `piiPolicyNumber`, `piiExpiryDate`, `piiValidated`, `postcodesCovered`).
3. Run:
   ```bash
   cd backend
   node scripts/seed_real_users.js
   ```
   Random 16-character temporary passwords are printed **once** to stdout; `mustChangePassword` is set to `true` so each user must change their password on first login.

---

## 4. Cleaning Test / Demo Data (`cleanup_test_data.js`)
Always take a `mysqldump` backup first. By default the script runs in **dry-run** mode and deletes nothing:
```bash
mysqldump -u <user> -p <db_name> > backup_before_cleanup.sql
cd backend
node scripts/cleanup_test_data.js            # Dry-run: prints matching records/files
node scripts/cleanup_test_data.js --confirm  # Executes deletion after review
```

---

## 5. Production Configuration Checklist
`backend/src/config/env.js` (`validateProductionEnv`) **refuses to boot** when `NODE_ENV=production` unless all required settings are safe:
- [ ] `NODE_ENV=production`
- [ ] `ADMIN_2FA_ENFORCED=true` (mandatory in production; `ADMIN_2FA_ENFORCED=false` is only honoured when `NODE_ENV=development` and causes production startup to fail loudly)
- [ ] `JWT_SECRET` >= 32 random chars (no defaults)
- [ ] `DATABASE_URL` pointing to managed production MySQL (not `localhost`)
- [ ] `CLIENT_URL` & `FRONTEND_URL` set to explicit HTTPS production origins (no `*` or `localhost`)
- [ ] Email provider configured (`RESEND_API_KEY` or `EMAIL_PROVIDER=smtp` with `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`)
- [ ] `LSD_WEBHOOK_SECRET` set to a strong random secret
- [ ] `STORAGE_DIR` pointing to persistent volume outside public web root
- [ ] `ENABLE_BOOKING_REMINDER_JOB=true` (and optional external cron calling `POST /api/v1/messages/admin/reminders/run`)
- [ ] Company & BACS details updated in `system_settings` (via Admin Settings or `node scripts/update_company_settings.js`)
- [ ] `trust proxy` (`app.set('trust proxy', 1)`), `helmet`, HTTPS, and rate limiters verified behind Railway/reverse proxy

---

## 6. Backup & Restore
- **Backup:**
  ```bash
  mysqldump --single-transaction -h <host> -u <user> -p <database> > njs_backup_$(date +%F).sql
  ```
- **Restore:**
  ```bash
  mysql -h <host> -u <user> -p <database> < njs_backup_YYYY-MM-DD.sql
  ```
- Also back up the protected `STORAGE_DIR` volume (`reports/`, `site-photos/`, `documents/`, `payment-proofs/`, `message-attachments/`).

---

## 7. Admin 2FA & Offline Owner Recovery
- All `ADMIN` users are enforced through `/admin/2fa-setup` (QR code + manual key + 10 one-time backup codes) and `/admin/2fa-verify` (6-digit TOTP or backup code) when `ADMIN_2FA_ENFORCED` is active (always mandatory in production).
- **Resetting another admin**: An `OWNER` admin can reset any team member's 2FA from **Admin Settings → Admin Team & Security** (`POST /api/v1/users-and-roles/admin-team/:id/reset-2fa`, audit logged).
- **Offline Owner Recovery**: If an `OWNER` loses both their authenticator app and all 10 backup codes, run the server-access CLI script:
  ```bash
  cd backend
  node scripts/reset_owner_2fa.js --email owner@njspropertygroup.com --confirm
  ```
  This invalidates active sessions, clears the old TOTP secret, writes an `ADMIN_2FA_OFFLINE_RESET` audit entry, and requires fresh 2FA setup on next login.

---

## 8. Production Release & Database Migrations
1. **Always take a full `mysqldump` backup** before any production migration or release.
2. **Pre-flight migration check** (also enforced in CI and `npm test`):
   ```bash
   cd backend && npm run check:migrations
   ```
3. **Apply pending migrations safely** in production:
   ```bash
   cd backend && npx prisma migrate deploy
   ```
4. **NEVER run** `npx prisma migrate dev`, `npx prisma migrate reset`, or `npx prisma db push --force-reset` against staging or production databases — they can drop tables or wipe live data.

---

## 9. Running Tests & Checks
```bash
# Backend integration tests (Vitest + Supertest)
cd backend && npm test

# Frontend lint & production build
cd frontend && npm run lint && npm run build
```

---

## 8. Ownership & Access Handover Checklist (Under NJS Property Group Control)
Confirm all accounts below are transferred to NJS Property Group (`info@njspropertygroup.com`):
- [ ] **Git Repository** (GitHub / GitLab org ownership)
- [ ] **Hosting & Compute** (Railway / Netlify / cloud account)
- [ ] **Managed MySQL Database** & automated snapshot backups
- [ ] **Domain & DNS** (`njspropertygroup.com`, SPF/DKIM/DMARC records)
- [ ] **Business Email / SMTP / Resend** (`info@njspropertygroup.com`)
- [ ] **Local Surveyors Direct (LSD)** partner account & webhook secret
- [ ] **Trustpilot Business Account** (`https://www.trustpilot.com/review/njspropertygroup.com`)
