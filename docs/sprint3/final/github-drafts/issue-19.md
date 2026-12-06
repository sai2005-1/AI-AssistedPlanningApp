# Proposed Sprint 3 update — Issue #19

**Draft only. No remote change executed.** Target: https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/19
Keep the original title, body, state and assignees unless separately approved.
For nonempty bodies append the block below; for empty bodies use it as the new
body. Original acceptance criteria remain authoritative and must not be erased.

---

## Sprint 3 acceptance/evidence update: Course detection and course-linked Quick Add

Priority: **P1**. Dependencies: S3-12; S3-14; S3-21.
Current state: **open**; proposed state: **remain open, awaiting human/manual acceptance**.
Human implementation owner: unassigned; team confirmation required.

Local work/evidence: application source `97c4968`, Stage 3 evidence `0029a09`,
`docs/sprint3/acceptance-matrix.md`, `docs/sprint3/final/verification.md`.
Stage 4 rerun: 368 ordinary and 19 emulator passes; zero current manual criteria.
Local commits are not remotely published; do not fabricate remote permalinks.

### Acceptance checks still requiring confirmation

- [ ] Import synthetic course.ics in a signed-in browser: one event, one task and detected ITSC 3155 course.
- [ ] Reimport the same file: zero new records and one duplicate; existing completion is preserved.
- [ ] Use explicit owned-course fallback for an unrecognized feed label.
- [ ] Quick Add selects the course and uses its authoritative level; foreign/deleted courses cannot create invalid links.
- [ ] Reload and confirm linked task/event/course persistence.
- [ ] Document legacy unlinked records and unusual-label confirmation as separate migration work; no automatic backfill claimed.

Automated coverage does not mark these checkboxes done. Record actual runtime,
SHA, result and reviewer. Security and production assumptions remain in
`docs/sprint3/final/security-analysis.md`. Proposed owner/status require team
confirmation and any remote writes require explicit authorization.
