# Backup & Restore Procedure (P43)

## Automated Daily Backup
Run daily via cron / Railway scheduled job:
```bash
cd backend && node scripts/backup_db.js
```
Creates timestamped SQL dump (`--single-transaction`) in `backend/backups/<timestamp>/` (ensure `backend/backups/` is off-site synced to encrypted S3/R2 storage). Also back up `backend/storage/` (protected PDFs and uploaded documents).

## Restore Verification Procedure
1. Create a fresh staging database: `CREATE DATABASE njs_db_restore_test;`
2. Restore dump: `mysql -u root njs_db_restore_test < backend/backups/<timestamp>/njs_db.sql`
3. Verify row counts (`users`, `jobs`, `quotes`, `invoices`, `documents`, `audit_logs`).
