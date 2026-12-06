# Gemini privacy, quota and operator configuration decisions

Proposal ID **NEW-S3-AI-POLICY** — no GitHub number assigned; **not created remotely**.
Priority **P1**; proposed label `documentation` (exists in the read-only snapshot).
Human owner **unassigned**, subject to team confirmation. Dependencies: S3-10/11/21.
Proposed initial state **open**. Security review does not imply deployed exploitation.

## Context

Local source `97c4968`; evidence `0029a09` and `docs/sprint3/evidence/stage4/`.
See `docs/sprint3/final/report.md`, `security-analysis.md` and the existing
acceptance matrix for implemented controls and unresolved boundaries.

## Acceptance criteria

- [ ] Confirm provider tier/retention/data handling and review the privacy notice against actual policy.
- [ ] Confirm shared quota IAM, clock assumptions, contention/cost, cleanup/TTL and optional project spending/account-creation controls.
- [ ] Keep credentials server-side and approval before local mutation; inspect authorized deployed bundle/config when available.
- [ ] Do not interpret ten requests/account/minute as a global billing cap or clearing chat as provider deletion.

Remote creation/assignment/Project changes require explicit authorization. This
draft creates no contribution credit, human approval, deployment or historical activity.
