# Stage 3 critical implementation and security review

Task date: December 5, 2026, America/New_York. Starting HEAD `8ac3d9c`, clean
working tree, branch `sprint3/integration-and-verification`. Reviewed Sprint 3
history relative to `9dba86d`. This is a fresh adversarial pass by Codex, which also
assisted Stage 2; it is **not** a second human reviewer or teammate signoff.
Original issue criteria were reread through the read-only GitHub connector:
[issue snapshot](evidence/stage3/github-criteria.json). No remote writes occurred.

## Confirmed defects and corrections

Severity is an engineering assessment awaiting human review. “Corrected” below
means the specific regression passes locally, not complete user-story acceptance.
Before-fix runs used the review working tree before correcting the affected
function; other corrections could already be present. They are not claims about
separately committed failing builds.

| ID | Severity | Affected behavior and supporting evidence | Resolution and regression |
| --- | --- | --- | --- |
| V01 | Medium | `rescheduleUserFocus` considered only calendar records. A synthetic scheduled task at 10:00–11:00 was ignored and a study block moved into it. [Failing emulator run](evidence/stage3/03-before-integration-correction.txt). | Read task allocations in the same transaction; shared `scheduledTaskEvents` includes them in server slot search and Calendar conflict detection. Test now expects 11:00 and preserves the existing allocation. |
| V02 | Medium | `createUserTask` checked a course outside its write transaction. Controlled SDK interleaving deleted the checked course before the task write, producing an orphan. [Failure](evidence/stage3/05-before-course-race-correction.txt). | Course eligibility/level read and task creation share a transaction. Event creation also rechecks its course transactionally. The emulator test asserts no missing-course link after the interleaving. This was an integrity race between legitimate operations, not a demonstrated cross-account bypass. |
| V03 | Medium | General replanning read tasks before a batch write; a concurrent completion was overwritten with `scheduled`. [Failure](evidence/stage3/10-before-replan-race.txt). | Read calendar/tasks and write allocations in one bounded Firestore transaction. The same controlled interleaving now leaves the task `done`. |
| V04 | Medium | EXDATE comma values were outside the recurrence work counter. One 20,001-value property bypassed the global processing budget. [Failure](evidence/stage3/02-before-corrections.txt). | Count every exclusion value against the shared 20,000-step work budget before date/timezone conversion; no production load test was attempted. |
| V05 | Medium | A very large UID was copied to recurring output and could amplify hashing/database work despite a byte-limited source. The 1,025-character negative fixture was accepted. [Failure](evidence/stage3/02-before-corrections.txt). | Reject identities longer than the explicit 1,024-character policy, preserving identity meaning rather than silently truncating it. |
| V06 | Medium | Unsupported RECURRENCE-ID overrides were silently interpreted as independent events, potentially retaining both original and moved instances. The negative override fixture was accepted. [Failure](evidence/stage3/02-before-corrections.txt). | Reject unsupported overrides with an actionable error. Full override/custom VTIMEZONE support remains outside the parser contract. |
| V07 | Medium | Task action null/non-string input could throw, non-finite scores or invalid relationship types reached the repository, and JavaScript normalized impossible deadlines. Non-string completion IDs were also accepted or threw. [Failures](evidence/stage3/02-before-corrections.txt). | Runtime object/field allowlists, finite numeric/type/ID checks and shared civil-date validation. Team date parsing uses the same validator. `actions-security.test.ts` verifies structured rejection before writes and session-derived ownership. Extra owner fields previously were discarded; no owner-spoofing bypass was demonstrated. |
| V08 | Medium | Editing an exam configuration left the previous preview and replacement approval active. [Failure](evidence/stage3/04-before-preview-correction.txt). | Form edits invalidate preview and replacement consent. A new preview and explicit approval are required; existing local-command approval tests remain intact. |
| V09 | Medium | Ten active days could omit supplied topic areas 11–19, and lists over twenty were silently sliced. [Failures](evidence/stage3/09-before-topic-coverage.txt). | Distribute up to twenty areas across ten day groups, repeat groups for shorter lists, and reject larger lists explicitly. Regression verifies every supplied area appears in active goals. |
| V10 | Low | Capacity UI omitted fixed exam/deadline time, displaying twelve free hours where the scheduler had eleven. [Failure](evidence/stage3/13-before-capacity-alignment.txt). | Align the forecast's occupied-event predicate with the scheduler. A fixed one-hour exam now produces eleven free hours in the DOM test. |

The three race tests interpose at SDK reads/commits but use the real local
Firestore emulator for storage and transactions. They use synthetic records,
restore spies in `finally`, and assert stored user outcomes rather than merely
checking that a transaction method was called. Ordinary security tests use mocks;
no real provider request, student record or external destination probe is used.
Passing-before and failing-before evidence are retained separately from later
passing verification. Tests were not weakened to hide the reproduced defects.

## Security regression assessment

| Concern | Independently exercised protection | Residual/deployment gate |
| --- | --- | --- |
| Calendar destinations/DNS | Existing address cases plus empty/mixed answers, public IPv6 family pinning, normalized numeric/mapped hosts, redirect scheme changes and callback pinning. | Mock transport establishes policy and lookup contract; actual OS routing/TLS/egress in deployment is not proven. DNS resolver work cannot itself be cancelled. |
| Redirect/time/size bounds | Same timeout signal across hops, stalled response rejection, redirect exhaustion/missing location, exact byte boundary, oversized multibyte streams and uploads. | Native request abort behavior and platform limits require integration evidence; HTTP remains intentionally supported, so HTTPS is not universal. |
| Parser | All five Stage 1 expected failures remain normal passing tests; new exclusion-work, UID and override guards; DST/host-zone/date/interval/exclusion fixtures. | Limited DAILY/WEEKLY recurrence subset; custom zones and override import are unsupported. Maximum-size database import latency and partial-failure retry behavior are not performance-certified. |
| Accounts and teams | Real emulator token/session primitives, mock missing/revoked/mismatched sessions, foreign owner/project writes, owner/member/assignee matrix, signed-in and anonymous direct client denials. | No demonstrated bypass. Browser sign-in/revocation, deployed IAM/rules and retained-data application restart remain unverified. |
| Shared Gemini quota | Two independent Firestore clients concurrently admit exactly ten requests, refuse excess, roll over, separate accounts, and reject corrupted active counters. Mock action store failure prevents provider calls. | Not an end-to-end multi-server HTTP test or a project billing cap. Clock synchronization, account creation, provider quotas and TTL retention remain operator concerns. |
| Privacy/credentials/approval | Existing provider payload/UI tests preserve allowlisted submitted context, clear-history behavior and explicit local approvals. New preview regression closes stale replacement approval. [Static credential-boundary audit](evidence/stage3/12-source-security-boundaries.txt). | Source guards are not a built-client-bundle inspection. Provider tier/retention/legal terms are not established. No live Gemini availability claim. |

No risk acceptance, teammate review, manual demonstration, production route table,
screenshot, or instructor grade is inferred from these tests.

## McCumber's Cube: implemented control coverage

These examples cover the three security goals across information states. The
control-strategy table below separates technology, practices and education;
this is not a claim to exhaust every possible combination or threat.

| Information state | Confidentiality | Integrity | Availability |
| --- | --- | --- | --- |
| Storage | Owner-scoped repositories; member/project checks; deny-all client rules | Atomic course/task and planning writes; parent/assignee boundaries; duplicate IDs | Shared quota state and bounded query sizes; optional counter TTL |
| Transmission | Server-only credentials; explicit Google payload; HTTPS where selected | Validated per-hop destinations, pinned DNS callback and native TLS identity defaults | One calendar deadline, byte accounting and cancellation |
| Processing | No automatic stored-record attachment to Gemini; local commands remain local | Strict input/date parsing, recurrence fixes, complete topic coverage and fresh approval | Exclusion/property/recurrence/output budgets and fail-closed shared quota |

| Control strategy | Implemented/verified examples | Required follow-through |
| --- | --- | --- |
| Technology | Transactional invariants, role/owner checks, server-only guards, DNS pinning, resource budgets and regression tests | Controlled deployed TLS/egress/IAM and complete runtime/browser checks |
| Policies/practices | Synthetic-only testing, retained before/after logs, dependency review, explicit replacement consent, no remote publication, honest tracker states | Human review, provider handling/budget policy, index deployment approval and course AI policy |
| Education | Sensitive-data warnings, Clear chat limits, unsupported-input errors, explicit approval messages and demo labels | Team rehearsal, explain HTTP/privacy and parser limitations, label mocked versus live evidence accurately |

## Acceptance gaps and recommended dispositions

- Preserve the original syllabus criteria as outstanding: the current import is
  not an editable pre-save syllabus table with incomplete-date row warnings.
  Closed Issues #1/#5 do not independently establish those behaviors.
- Calendar is an upcoming list, not a weekly grid or drag/drop editor. Exam input
  is an expandable form rather than the requested modal/Figma-matched surface.
  Micro-review goals persist, but checkbox state is temporary.
- README says kickoff at day minus fourteen; the implemented ten study days plus
  two mock days begin at day minus twelve. Confirm the kickoff interpretation
  before claiming the entire README scenario. Do not silently expand scope.
- Reimport preserves existing associations; legacy unlinked calendar/task data is
  not automatically migrated. Unconventional/ambiguous course labels still need
  explicit confirmation. Exact-username discovery works before prefix enrollment;
  name/prefix lookup needs an enrolled directory record.
- Bounded database imports can still partially succeed across records. Retry is
  idempotent, but no maximum-feed latency guarantee or production capacity claim
  is made. Confirm operational request limits before submission/deployment.
- Build, preview, screenshots, retained-data app restart and manual presentation
  acceptance remain blocked on a connected Make/runtime/browser. No deployment
  is authorized in Stage 3. Human/remote contribution and board evidence remain
  unsupplied rather than fabricated.
