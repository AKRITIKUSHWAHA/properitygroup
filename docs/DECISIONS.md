# Architectural & Product Decisions

## Admin Two-Factor Authentication (2FA)
Admin 2FA removed at the project owner's request; the client mentioned two-factor authentication in the meeting; it can be re-added later.

- Login for all roles (`ADMIN`, `SURVEYOR`, `CUSTOMER`) uses email + password only, protected by per-email and per-IP rate limiting, password policy, `tokenVersion` session invalidation, admin session idle timeout (`admin_session_idle_minutes`, default 60 minutes), and optional admin new sign-in email alerts (`admin_new_signin_alert`, default on).
- Legacy user 2FA columns (`twoFactorSecret`, `twoFactorEnabled`, `require2faSetup`, `twoFactorBackupCodes`) are left in the MySQL schema unused for zero data loss and can be dropped later after a full database backup.
