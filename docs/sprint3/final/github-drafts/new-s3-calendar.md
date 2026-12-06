# Calendar deployment policy and resource assurance

Proposal ID **NEW-S3-CALENDAR** — no GitHub number assigned; **not created remotely**.
Priority **P1**; proposed label `bug` (exists in the read-only snapshot).
Human owner **unassigned**, subject to team confirmation. Dependencies: S3-05/07/21.
Proposed initial state **open**. Security review does not imply deployed exploitation.

## Context

Local source `97c4968`; evidence `0029a09` and `docs/sprint3/evidence/stage4/`.
See `docs/sprint3/final/report.md`, `security-analysis.md` and the existing
acceptance matrix for implemented controls and unresolved boundaries.

## Acceptance criteria

- [ ] Review supported HTTP versus mandatory HTTPS and any Canvas-host policy with the operator.
- [ ] Verify pinned transport/TLS behavior in the approved deployment context without production probing.
- [ ] Record available network egress and CPU/memory/time limits; explicitly retain the uncancellable OS DNS caveat.
- [ ] Assess maximum supported synthetic feed latency in an approved local runtime.
- [ ] Retain resource caps, bounded parser subset and idempotent partial-import retry; no complete SSRF claim.

Remote creation/assignment/Project changes require explicit authorization. This
draft creates no contribution credit, human approval, deployment or historical activity.
