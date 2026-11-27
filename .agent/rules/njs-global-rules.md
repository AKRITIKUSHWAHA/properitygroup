---
trigger: always_on
---

# NJS Property Group — Global Rules

You are working on the NJS Property Group surveying platform (React 19 + Vite frontend, Node/Express + Prisma + MySQL backend).

## NON-NEGOTIABLE RULES
1. Do NOT break anything that already works. Before editing, read the code you will touch and list what currently works. After editing, re-verify it.
2. Make the smallest change that solves the task. No refactors, renames, formatting sweeps, or dependency upgrades unless the task says so.
3. Never delete or overwrite existing DB data. Schema changes only via a new Prisma migration (additive, with safe defaults). Never run `prisma migrate reset` or `db push --force-reset`.
4. Never hardcode secrets, passwords, bank details, API keys, phone numbers or RICS/VAT numbers. Use env vars or the `system_settings` table.
5. Every change must have a test (`vitest`/`supertest` on backend, or a documented manual test) and must keep existing tests passing. Run: `npm test` (backend), `npm run lint` and `npm run build` (frontend).
6. Authorization is enforced on the SERVER, never only by hiding UI. Roles: `ADMIN`, `SURVEYOR`, `CUSTOMER` only.
7. Customers must never see: access/key details, surveyor-only instructions, internal notes, staff discussions, commission/margins, other customers' data, draft or rejected reports.
8. Buttons must perform the real action against the database. No fake success toasts, no `localStorage` as a data store for business data.
9. Work on a new git branch per task. Commit with a clear message. At the end output: (a) files changed, (b) what was verified, (c) anything you were unsure about, (d) manual test steps.
10. If something is ambiguous or needs client information (phone, RICS number, wording), STOP and list the exact question instead of guessing or inventing values.
