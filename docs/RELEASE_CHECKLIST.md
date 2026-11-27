# NJS Property Group — Release & Rollback Checklist

## 1. Pre-Release Checklist

- [ ] All PR checks pass in GitHub Actions (`.github/workflows/ci-and-release.yml`): backend Vitest suite, frontend `npm run lint`, frontend `npm run build`, and tracked-`.env` check.
- [ ] Changes tested on **Staging** (`staging` branch) with staging DB and staging secrets.
- [ ] `node scripts/golive_check.js` passes against Production configuration (`NODE_ENV=production`, `JWT_SECRET`, email provider, webhook secrets, no `@demo.com`/`@test.local` users, `system_settings` populated).
- [ ] Production secrets confirmed rotated (none reused from local `.env` or shared archives).
- [ ] Manual approval granted in GitHub Actions `production` environment before `main` deploy proceeds.

## 2. Database Migrations & Automated Backups

- **Migration command**: Always use `npx prisma migrate deploy` (never `prisma migrate dev` or `prisma migrate reset` in staging/production).
- **Daily & Pre-Release Backups**:
  - `node backend/scripts/backup_and_restore.js --backup` creates a timestamped MySQL dump (`mysqldump` or Prisma JSON snapshot) + `storage/` documents copy, and automatically prunes backups older than `14` days (`BACKUP_RETENTION_DAYS=14`).
  - Verify backup integrity with `node backend/scripts/backup_and_restore.js --verify <backupDir>`.

## 3. Tested Restore & Rollback Procedure

1. **Application Rollback**: In Railway (backend) and Netlify (frontend), click **Rollback** to the previous verified deployment.
2. **Database Rollback (if a migration or data change caused an issue)**:
   - Put the API in maintenance mode or pause incoming traffic.
   - Restore the pre-release backup from `backend/backups/<timestamp>/database.sql` into MySQL:
     `mysql -h <host> -u <user> -p <db_name> < backend/backups/<timestamp>/database.sql`
   - Restore `storage/` documents from `backend/backups/<timestamp>/storage/`.
   - Re-verify `GET /api/v1/health` returns `200` (`database: "connected"`).
3. **Staging Restore Rehearsal**: Run the restore command above on the Staging MySQL instance after taking a backup with `backup_and_restore.js --backup` and verify `GET /api/v1/health` returns `200`.

## 4. Post-Deploy Verification

- [ ] `GET https://<api-domain>/api/v1/health` returns HTTP `200` with `"status": "healthy"` and `"database": "connected"`.
- [ ] Smoke-test public enquiry form, admin login (with 2FA), and customer portal load.
- [ ] Confirm webhook endpoints (`LSD` and `Resend`) return `200` on signed test events.
