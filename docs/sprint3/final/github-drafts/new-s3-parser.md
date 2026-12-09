# Supported calendar semantics and legacy link decisions

Proposal ID **NEW-S3-PARSER** — no GitHub number assigned; **not created remotely**.
Priority **P2**; proposed label `enhancement` (exists in the read-only snapshot).
Human owner **unassigned**, subject to team confirmation. Dependencies: S3-06/07/12; NEW-S3-CALENDAR.
Proposed initial state **open**. Security review does not imply deployed exploitation.

## Context

Local source `97c4968`; evidence `0029a09` and `docs/sprint3/evidence/stage4/`.
See `docs/sprint3/final/report.md`, `security-analysis.md` and the existing
acceptance matrix for implemented controls and unresolved boundaries.

## Acceptance criteria

- [ ] Human review DST, floating/all-day timezone policy and supported DAILY/WEEKLY recurrence contract.
- [ ] Preserve actionable rejection of custom VTIMEZONE/unsupported overrides until explicitly supported.
- [ ] Decide legacy unlinked-course migration and unusual-label confirmation without silent data reinterpretation.
- [ ] Record actual compatibility evidence using synthetic ICS, not production student feeds.

Remote creation/assignment/Project changes require explicit authorization. This
draft creates no contribution credit, human approval, deployment or historical activity.
