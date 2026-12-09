# Manual acceptance — local visual smoke reported; individual checks pending

## December 8 manual evidence and integration update

Julian reports successful `pnpm dev:emulator` boot, authenticated browser access
and visual inspection of all feature areas with no obvious errors observed.
This is a **user-reported local visual smoke test**. Individual functional checks,
account isolation, edge cases, retained-database restart and production remain
unverified. The run timestamp and independent terminal HEAD were not supplied;
the referenced terminal output is unavailable for inspection. Review baseline:
`b669309f26fc487adfa9ebeb11a7078a17133fd1`.

See [actual report](manual-smoke-report.md) and
[integration handoff / merge and submission gates](integration-handoff.md).
No individual acceptance row or task is promoted to verified. Earlier checkpoint
statements below retain their historical context; current local boot access
supersedes earlier claims that no local browser could be reached.

- [x] Julian reports successful local boot, authenticated access and visual smoke inspection; see the limited report above.

All individual acceptance boxes below remain unchecked. Automated tests are separate evidence;
these checks require actual human observation. Use synthetic local accounts and
record the SHA, runtime mode, date/time/zone, exact steps, expected and observed
result, supporting capture, tester and reviewer for each attempted check. A failed
or blocked attempt stays failed/blocked; never change a result to fit a script.
Do not expose credentials, real student records or private feeds.

## Runtime and human review gates

- [ ] Team confirms full course instructions, AI policy, submission format, due date and video/link requirements.
- [ ] Human reviewer inspects `96ed820` (including external-review corrections) and prior Sprint 3 changes against `9dba86d`, including transaction races, parser limits and authorization matrix.
- [ ] Approved Make lifecycle and browser preview are available, with correct `$PORT`; restore platform connection through its operator, never dummy EID/secrets or backend reinitialization.
- [ ] Runtime is confirmed as local Firebase emulators (`demo-signal`), with Auth/Firestore/Storage as required. No production data or live Google calls are needed for rehearsal.
- [ ] Generate fresh fixtures with the existing script; inspect real-clock/week readiness and locale conversion. Do not use a synthetic `--as-of` clock to claim current UI success.
- [ ] Five synthetic users are registered; exact-username discovery target has not yet visited the Team directory; credentials entered off camera.

## Product flow checks

- [ ] Signup, login, logout and protected navigation succeed visibly; second account sees its own workspace.
- [ ] `course.ics` first import yields one event/task/detected ITSC 3155 course; reimport yields zero new and one duplicate; completing/reimporting retains completion.
- [ ] Unrecognized `ambiguous.ics` uses explicit owned-course fallback; Quick Add persists selected course and authoritative level.
- [ ] Dashboard task state, score explanation and capacity visuals match saved synthetic data. Do not infer ongoing score freshness from creation-time tests.
- [ ] Advisor sensitive-data notice is visible; Local preview causes no save; Cancel leaves records unchanged; fresh Approve applies once. No live Gemini availability claim.
- [ ] Exam fields default to two hours, preview ten study/two mock blocks with topics, save with approval, and display persisted goals; edit invalidates preview/replacement consent.
- [ ] Conflict fixture is genuinely eligible before local noon/current week; both imported events remain fixed. Only the newly generated, explicitly flexible exam block moves, avoiding imported commitments/task allocations; read old/new times; Undo restores once.
- [ ] Owner creates/edits project/subtask, finds exact username, assigns eligible member, saves description/deadline and displays assignee/status cards.
- [ ] Deadline at the freeze boundary is accepted; a clearly later representable deadline warns/rejects. The +1ms boundary is automated, not necessarily enterable in UI.
- [ ] Second account demonstrates allowed member/assignee status updates and rejection/unavailability of owner-only changes; actual outsider session reveals no private project data.
- [ ] Browser reload and application restart with the **same retained emulator database** preserve work after sign-in. Repository reload tests alone do not satisfy this.
- [ ] Keyboard/focus/dismissal/error/empty states, popup/tab controls and narrow-screen layout are checked; capture actual defects and scope decisions.

## Original acceptance decisions

- [ ] Decide remaining editable syllabus table, row correction/deletion, warning badges and unified review/save flow; keep them partial/outstanding unless implemented and verified.
- [ ] Decide exam modal/weekly-grid design, day−14 kickoff and exact final 48-hour contract; disclose temporary checkbox state.
- [ ] Decide drag/drop and transient undo-toast scope; detection/button coverage alone does not fulfill them.
- [ ] Confirm legacy unmarked study blocks stay fixed; use fresh approved exam generation for movable blocks, and reject RDATE feeds with expanded-event guidance.
- [ ] Decide legacy course linking and directory enrollment policy; no silent migration.

## Deployment and security assurance — separate authorization required

- [ ] Operator reviews actual egress/HTTPS/destination and CPU/memory/DNS limits; retain mock-versus-deployment distinction.
- [ ] Operator verifies actual cloud IAM, deployed Firestore rules/indexes and service credentials; no keys appear in client bundles or evidence.
- [ ] Provider tier/retention/budget/cleanup/clock policies and privacy disclosures are reviewed against actual configuration.
- [ ] With explicit deployment authorization in a connected Make context, run required production delivery verification, inspect route table and visit all generated public routes; record applicable image checks. No deployment authorized in Stage 4.

## Recordings and submission

- [ ] All five members confirm roles and supply genuine contribution evidence/individual reflections.
- [ ] Recording A contains actual successful product operations, all five members and a final length of 5–10 minutes.
- [ ] Recording B contains real discussion/evidence, all five members and a final length of 7–10 minutes.
- [ ] Correct any factual narration that rehearsal disproves; no test-log substitute for a completed product demonstration.
- [ ] Human reviews final report/rubric claims, link permissions, AI attribution and redactions; actual results added without overwriting historical evidence.
- [ ] Julian personally confirms and performs course submission. This package has not been submitted.

Use this result template for every attempt:

| Field | Actual entry to supply |
| --- | --- |
| Check / acceptance IDs | Pending |
| Actual SHA / runtime / data mode | Pending |
| Time / timezone / tester | Pending |
| Inputs and reproduction steps | Pending |
| Expected vs observed result | Pending |
| Result: passed / failed / blocked | Pending |
| Capture / log / reviewer / review date | Pending |
