# UAT Issues Log & Severity Scale

## Severity Scale & Target Fix Times

| Severity | Definition | Target Fix Time |
|---|---|---|
| **Blocker** | Cannot complete core workflow, data loss, or security/privacy issue | **Same day** |
| **Major** | Feature broken or degraded, but a manual workaround exists | **2 days** |
| **Minor** | Cosmetic, wording, alignment, or non-blocking UX polish | **Batched** |

## Issue Log

| ID | UAT Script | Severity | Summary | Steps to Reproduce | Expected vs Actual | Status | Automated Test Added? |
|---|---|---|---|---|---|---|---|
| UAT-ISS-01 | | | | | | Open | |
| UAT-ISS-02 | | | | | | Open | |
| UAT-ISS-03 | | | | | | Open | |

## Fix Workflow
1. Log issue above with screenshots/reference ID.
2. Developer writes a failing automated test reproducing the issue.
3. Developer implements minimal fix and verifies test passes.
4. Full P0 smoke + E2E regression runs before deploying fix to Staging for client re-test.
