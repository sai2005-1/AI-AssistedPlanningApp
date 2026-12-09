# Signal Sprint 3 — Stage 2 implementation report

Stage 2 local implementation ended December 4, 2026, America/New_York. Final
checks ran December 5 at 01:59–02:01 UTC against source commit
`91c79fb98321bea896ca70d7840f54dc648f62b9` on
`sprint3/implementation-and-security`. Subsequent changes are evidence/docs only.
Nothing was pushed, merged, published, or deployed. Human review and production
delivery remain incomplete; no tracker task or rubric criterion is marked verified.

## 1. Implemented behavior and stories

| Package / tracker | Result and traceability | Evidence level |
| --- | --- | --- |
| A / S3-05,06, Issue #5 history | Extracted calendar fetcher; HTTP(S)/credential/port policy at every redirect; public-unicast IPv4/IPv6 checks; DNS answer pinned to each new socket while retaining HTTPS hostname/certificate checks. One 20-second request budget, actual streamed byte limit/cancellation, parser property/recurrence/output budgets. | 40 controlled DNS/transport tests; no external target probes |
| B / S3-07,08 | Correct literal backslashes, TZID conversion, DAILY/WEEKLY INTERVAL, multiple EXDATE values and impossible dates. Five expected failures became ordinary passing regressions after fixes. Added DST, timezone boundaries, repeated/nonexistent wall times, duplicate and malformed-input coverage, and a committed synthetic ICS fixture. | Parser tests and synthetic Firestore import tests |
| C / S3-09,11,12 | Expanded session/profile and cross-account task/course/event/team coverage. Shared Firestore quota admits ten advisor requests/account/window across instances, fails closed on store error, and stores no prompts. Notice warns about passwords, student IDs, private feed links and sensitive information; distinguishes Clear chat from provider deletion. Explicit local mutation approval is retained. | Mocked action/UI/provider tests plus independent-client concurrent quota and client-rule emulator tests |
| D / S3-13, Issue #19 | Detects conservative course-code candidates; reuses owned courses or creates owner-scoped courses. Explicit selector confirms a course for ambiguous/unrecognized events. New imported events and deadline tasks link to the course; Quick Add submits the selected course and uses its authoritative level. Atomic event/task creation prevents concurrent duplicate records and completed-state overwrite. Graduate/lowercase course levels corrected. | Course inference, UI submission and concurrent/repeated import emulator tests |
| D / S3-10, Issue #4 | Existing hierarchy, assignee lanes and freeze warnings were inspected rather than duplicated. Added exact registered-username discovery before a teammate's first workspace visit, using existing username/profile records and returning collaboration fields only. Tests prove allocation, reload, cycles, foreign parents/assignees, roles, and the inclusive 72-hour boundary. | Repository/emulator; full browser/restart/Figma acceptance pending |
| D / S3-19 authorized follow-up, Issue #2 | Structured exam name/date/hours/topics/timezone configuration; chronological preview of ten daily focus sessions and two final mock reviews. Saves topic/micro-review goals for expandable calendar display. Rejects duplicate generation; an explicit replacement warning and approval atomically replace only the owner's matching plan. | Algorithm, UI approval and persistence/replacement emulator tests |
| D/E / S3-19 authorized follow-up, Issue #3 | Calendar overlap alert with Auto-reschedule; earliest complete opening in the current Monday–Sunday week; before-noon gate in the saved block timezone; immutable hard events; no-slot/split-session feedback; owner-scoped, single-use undo. General replanning now includes ongoing events, avoids hard deadlines and leaves existing study-event tasks to the focus workflow. | Algorithm, mocked UI, repository/undo emulator tests |

Existing Firebase Auth/Firestore and Figma-managed Payload Admins are preserved.
No dependencies, platform secrets, generated types, managed Payload routes,
Firebase security rules, or Sprint 2 historical evidence were changed.

## 2. Security disposition and remaining risks

- **S01 destination controls:** identified address, redirect and rebinding gaps
  are addressed at the application socket boundary. The socket uses the vetted
  DNS address and explicit address family, with no connection pool or second DNS
  lookup. HTTPS keeps the original hostname and default certificate verification.
  Reserved, mapped, tunnel and mixed DNS cases are rejected conservatively.
  These tests do **not** prove complete SSRF prevention in deployment. Egress
  firewall/proxy policy, platform routing, unusual network topology and production
  Node behavior still need operator review. Custom ports and HTTPS downgrades are
  intentionally rejected. S3-05 remains open for review/deployment evidence.
- **S02 integrity:** all five demonstrated defects are corrected. Floating and
  DATE values use an explicit UTC convention; IANA TZIDs retain local recurrence
  wall times across DST. Nonexistent DST wall times are skipped; repeated times
  select the first instant. Unsupported recurrence constructs return an error.
  This is a bounded DAILY/WEEKLY subset, not a full RFC 5545 implementation.
  RECURRENCE-ID overrides, embedded custom VTIMEZONE definitions and broader rule
  families remain outside the supported contract.
- **S06 availability:** bounds are 5,000,000 source/stream bytes, 5,000 source
  events, 20,000 properties, 20,000 recurrence-day steps, 100 occurrences/series,
  1,000 output events and a one-year recurrence horizon. The import action rejects
  reported output/series truncation before saving. Oversized/property/work inputs
  fail with useful errors. DNS waiting shares the 20-second budget; the OS resolver
  operation itself cannot be cancelled by this wrapper. Deployment resource/egress
  caps remain unverified.
- **S03 quota:** one SHA-256 account-keyed Firestore document survives action
  restarts and is shared by every instance. Transactions enforce admission;
  missing provider keys/failures still consume an admitted request. Store failures
  prevent provider calls. This does not cap account creation, total project spend,
  Firestore costs, or provider billing. Optional TTL on `expiresAt` cleans inactive
  counters after a day; quota correctness does not depend on TTL. Provider quotas,
  retention, IAM and operating policy require a human decision.
- **S04 privacy:** only submitted text/history crosses the Google boundary;
  stored records and local results remain excluded in mocked payload tests. User
  text can still contain sensitive information. No complete redaction, provider
  retention period, training policy, billing tier or legal compliance is claimed.
- **S05 authorization:** controlled testing demonstrated rejection of foreign
  task/course/event writes, team role/project violations and direct authenticated
  client reads/writes. No authorization bypass was demonstrated. Mocked negative
  session tests supplement the real emulator token/session primitives; deployed
  IAM/rules, full browser auth and cloud revocation behavior remain separate gates.

New-account discovery supports exact usernames before prefix-directory enrollment;
new-account name/prefix search still depends on directory enrollment. Existing
unlinked imports and old exam plans are not silently migrated. Inference can miss
or misidentify unconventional course labels; review courses and use explicit
confirmation. Micro-review checkbox state is temporary, although goals persist.
The calendar remains the existing upcoming list rather than a full week/grid or
drag/drop editor. Undo can intentionally restore the original conflicting slot
and is unavailable after a newer move/replacement or page-state loss.

No human accepted any residual risk during this session. These remain backlog
items, not approved exceptions.

## 3. Before/after verification

| Check | Stage 1 baseline | Final source 91c79fb |
| --- | --- | --- |
| `pnpm test` | 220 ordinary passes, 5 expected failures, 3 skips | **324 ordinary passes, 0 expected failures, 13 skips** |
| `pnpm test:firebase` | 3 passes / 2 files | **13 passes / 4 files** |
| `pnpm lint` | Pass | Pass |
| `pnpm format:check` | Pass | Pass |
| `pnpm test:isolation` | 11 dedicated files | Pass; 20 dedicated files |
| `pnpm exec tsc --noEmit --incremental false` | Pass | Pass |
| `git diff --check` | Pass | Pass |
| Sprint 3 tracker validator | Pass | Pass |
| Build / Make production delivery | Not established | Blocked before compilation; platform environment unavailable |

The 13 normal-suite skips are exactly the emulator-only cases; they run and pass
in the separate emulator suite, rather than representing 13 untested functions.
There are 337 distinct tests versus 228 baseline tests. The emulator uses only
`demo-signal` synthetic data, cleans its records and stops normally. SDK metadata
lookup warnings did not fail assertions. No cloud student data, live calendar
server or paid Google request was used.

Final commands, timestamps, SHA and exit codes:
[normal/quality logs](evidence/20-final-checks.txt),
[Firebase log](evidence/21-final-firebase.txt),
[machine-readable results](evidence/final-results.json).
Earlier package logs are retained separately. A newly added test was initially
registered inside a cleanup hook; the failed run is retained in
[17a](evidence/17a-discovery-test-registration.txt), and registration was corrected
before the passing rerun. A multi-form test helper was corrected to target the
chat form; existing approval and privacy assertions were preserved.

`pnpm build` exits 1 before compilation because Figma's environment ID is absent;
[output](evidence/19-build-context.txt). Browser setup returned no available
browser, and localhost:3000 refused connections both inside and outside the
sandbox. `figma make verify-deploy` exits 127 because the CLI is absent. No dummy
platform configuration, replacement backend or fabricated production proof was
introduced. **Verify production delivery remains pending under S3-21.**
[Preview/CLI observations](evidence/23-preview-blockers.txt) retain the exact observed blockers.

## 4. Files and local commits

| Commit | Purpose |
| --- | --- |
| `ec9841e` | Dedicated Stage 1 planning/security baseline, before branching |
| `9977710` | Pinned calendar destination validation and streamed network limits |
| `12c1a0a` | Calendar timezone, recurrence and escaped-text integrity; global work limits |
| `0a71d85` | Shared advisor quota, privacy notice, authorization matrix |
| `88dd74a` | Imported course linkage, Quick Add levels and atomic import identities |
| `91c79fb` | Configured exam plans, focus conflict/undo, registered-user discovery, integration coverage |

The closing documentation commit follows these source commits; consult `git log`
for its identifier. [Implementation file manifest](evidence/implementation-files.txt)
lists every changed path between the planning commit and tested source HEAD.
Principal modules are `calendar-source.ts`, `ics.ts`, `calendar-time.ts`,
`calendar-course.ts`, `app-data.ts`, `advisor-quota.ts`, `focus-rescheduler.ts`,
`workflow-planner.ts`, `team-deliverables.ts`, frontend actions/screens and the new
exam planner. `firestore.indexes.json` adds the owner/end-time calendar index;
`package.json` adds the new emulator suites to the existing command. Stage 2
reports, tracker, backlog and disposition updates accompany the evidence.

## 5. Tracker and backlog

S3-05–09,11–13 have local implementation/test evidence and await review. S3-10
and S3-19 remain partial because their complete presentation/browser acceptance
is not established. S3-14 has local checks but no reviewed integration signoff.
S3-17/20 contain technical/reporting evidence with missing human/remote evidence
made explicit. S3-21 remains blocked.

No task is `verified`; no points were awarded. Team identities, dates and
assignments are not inferred. The original 68h CSV observation remains unchanged:
zero human-verified hours, 68 estimated core hours remaining. There is no invented
burndown trend. The user's additional #2/#3 scope is explicitly recorded as
unestimated; the team must estimate it before using the core CSV as a total
forecast. This is not a claim that expanded work fits the original estimate.

## 6. Outstanding team tasks and decisions

- S3-04: confirm five real owners, capacity/dates, board access and actual Issue
  mapping. Original Issues were read through GitHub; no remote writes occurred.
- S3-15: five individual substantive contributions and actual review/PR evidence.
  Codex's work must not be attributed as five student contributions.
- S3-16/18: actual later burndown observations and human reflection. No historical
  rows, identities, review signatures or hours were invented.
- S3-17/20: human residual-risk decisions, current architecture/UML reconciliation,
  final rubric review and the course AI-use/submission policy. Current truth is
  `app-auth.ts` + `app-data.ts`/`team-deliverables.ts` on Firebase; managed
  `payload.config.ts` registers Admins. Historical Sprint 2 hybrid descriptions
  and older diagrams do not authorize reverting that architecture.
- S3-21: connected Make preview/build/production verification and dated screenshots.
  The required `payload-framework` and `nextjs-docs` skills were unavailable;
  Payload was left untouched and installed Next.js guides were read directly.
- Operators: egress policy, new index deployment, provider quotas/data policy and
  optional quota TTL. #4 keeps its existing inclusive `<= final minus 72h` rule,
  which matches the Issue's development task; no unapproved semantic change.
- Remaining acceptance: weekly/grid or drag interactions, complete Figma review,
  restart/persistence browser demonstration, durable micro-review check state if
  the team wants it, legacy association migration and usability backlog review.
  Issue #25's existing assignment was not changed.

## 7. Manual presentation walkthrough (not yet executed)

1. In a connected local/Make runtime, sign in with two synthetic accounts. Show
   that the second account has no first-account tasks/courses/events/projects.
2. Import [canvas-synthetic.ics](fixtures/canvas-synthetic.ics). Show the detected
   ITSC 3155 course and linked deadline tasks. Reimport, then mark a task complete
   and reimport again: counts and completed state remain stable. Explain the DST
   instants and the excluded recurrence using the parser regression output.
3. Add a manual course, choose it for an ambiguous feed, then select that course
   in Quick Add and save a task. Refresh and show its association/level.
4. Open Advisor and read the warning. Demonstrate a Local command, cancellation,
   then Approve and apply. Use the mocked provider tests for the Google boundary;
   a paid/live call is not required for this presentation.
5. Expand Configure exam study plan. Enter a date at least 14 days away, two
   topics, two hours/day and the intended IANA timezone. Preview ten study days
   and two mock reviews. Save, expand calendar goals, then try duplicate saving
   and demonstrate the explicit replacement warning/approval.
6. Use a study block and overlapping fixed event in the current week, before noon
   on the conflict day in the block's timezone. Show conflict → Auto-reschedule →
   old/new time → Undo; confirm the fixed event is unchanged. If the demo clock
   leaves no eligible day, show the controlled `focus-rescheduler.test.ts` and
   emulator cases instead. Also show after-noon and no-slot rejection.
7. As a project owner, find a newly registered teammate by exact username. Create
   a project, nested deliverable and assignee. Try the freeze boundary and one
   millisecond later; show the warning/rejection. As a teammate, change an assigned
   status and show rejected owner-only edits.
8. Show the passing final logs, the failed build context and the pending delivery
   task together. Do not describe mocked/emulator evidence as a production demo.

## 8. Recommended Stage 3 work

Obtain human code review and team-owned Issues/PRs before acceptance. In the
connected runtime, authorize and apply the added index, test all changed flows
with retained synthetic data across restart, and capture screenshots. Run
`figma make verify-deploy`, inspect the actual route table and visit generated
public routes. Preserve the intentionally authenticated root behavior rather
than converting it to a static snapshot for a route-table result. Confirm deployed
rules/IAM, TLS/socket behavior and egress policy with approved controlled targets;
set provider quotas/policy and any TTL explicitly. Re-run the final command suite
at the reviewed integration SHA. Estimate remaining story/Figma/usability work,
record actual contributions/reflection, and then reconcile the rubric and
burndown. Stage 3 was not started in this session.

AI assistance: Codex inspected source and original GitHub criteria, implemented
and tested these changes, and drafted the evidence/report. No sub-agents were
used. No teammate identity, human review, risk acceptance, Copilot/Figma MCP usage,
student contribution or instructor approval is inferred. Git uses the workspace's
configured identity; that metadata alone does not establish student authorship.
