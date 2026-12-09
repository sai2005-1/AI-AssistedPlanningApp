# Sprint 3 user-story acceptance matrix — external-review follow-up

## December 8 manual evidence and integration update

Julian reports successful `pnpm dev:emulator` boot, authenticated browser access
and visual inspection of all feature areas with no obvious errors observed.
This is a **user-reported local visual smoke test**. Individual functional checks,
account isolation, edge cases, retained-database restart and production remain
unverified. The run timestamp and independent terminal HEAD were not supplied;
the referenced terminal output is unavailable for inspection. Review baseline:
`b669309f26fc487adfa9ebeb11a7078a17133fd1`.

See [actual report](final/manual-smoke-report.md) and
[integration handoff / merge and submission gates](final/integration-handoff.md).
No individual acceptance row or task is promoted to verified. Earlier checkpoint
statements below retain their historical context; current local boot access
supersedes earlier claims that no local browser could be reached.

Updated after the external review of `c6d7655`; correction source `96ed820`.
[Current results](evidence/external-review/final-results.json) and
[reproduction report](external-review-report.md) supersede affected claims.
Original Stage 3 evidence remains in [Stage 3 results](evidence/stage3/final-results.json). Original GitHub text
is retained in the [read-only criteria snapshot](evidence/stage3/github-criteria.json).
Closed Issue state is not acceptance proof. README supplies four scenarios;
authentication, workspace, task and security rows also reflect this Stage 3 request.
No extra original acceptance criteria or team approval is invented.

Status meanings:

- **Automated** — verified through automated testing, only at the stated boundary.
- **Manual** — verified through manual demonstration. **There are zero such rows.**
- **Implemented, unverified** — source exists but independent evidence for the
  complete criterion is missing.
- **Partial** — only part of the criterion is implemented or evidenced.
- **Outstanding / blocked** — missing functionality or required runtime/access.

Automated repository, mocked UI and provider tests are not authenticated browser
or production demonstrations. These statuses do not override the tracker's
separate human-review requirements for a fully verified task.

## Authentication and persistent student workspaces

| ID | Criterion | Status | Evidence and limits |
| --- | --- | --- | --- |
| A01 | Firebase account/token/server-session primitives | Automated | `firebase-auth.test.ts`: real local Auth emulator; token and session verify with revocation checks enabled. |
| A02 | Missing/revoked/expired sessions and mismatched UID/profile mapping fail closed | Automated | `app-auth.test.ts`, `advisor-firebase-auth.test.ts`: mocked cookie/Firebase I/O; not a deployed revocation test. |
| A03 | Signed-out task/advisor mutations rejected before persistence/provider access | Automated | `actions-security.test.ts`, `advisor-actions.test.ts`. |
| A04 | Distinct students cannot list or mutate each other's task/course/calendar records | Automated | `app-data.test.ts`: two synthetic owners, foreign writes, empty foreign queries, course eligibility. |
| A05 | Public client SDK cannot read/write private app and quota collections | Automated | Signed-in and anonymous Firestore emulator rule tests. This does not prove deployed IAM/rules. |
| A06 | Browser signup, login, logout and protected workspace navigation | Implemented, unverified | Auth screen/actions and root guard inspected; no connected browser/application runtime. |
| A07 | Student work survives an application restart and subsequent browser sign-in with database retained | Outstanding / blocked | Repository reload tests pass, but no actual Next application restart/browser demonstration was performed. |

## Original syllabus/import story (#1/#5; #6/#7 are duplicate historical work)

| ID | Original criterion | Status | Evidence and limits |
| --- | --- | --- | --- |
| I01 | Paste syllabus text and upload a file, matching Figma | Partial | Separate Local syllabus prompt and Calendar ICS upload exist; unified original surface/Figma match not established. |
| I02 | Loading spinner during submission | Partial | Busy/loading text exists; required spinner and actual browser feedback are not independently demonstrated. |
| I03 | Pre-save table of found tasks, categories, dates and times | Outstanding / blocked | Current upcoming calendar list is not that review table. |
| I04 | Edit text/dates or delete mistakes in the preview table | Outstanding / blocked | No editable preview-row workflow. |
| I05 | Warning icon on each incomplete-date row | Outstanding / blocked | Parser rejection/skipping is not a per-row review warning. |
| I06 | Save all confirmed rows to the student's calendar | Partial | Owner-scoped calendar persistence is automated; distinct review-table confirmation step is missing. |
| I07 | Visible message reporting the saved count | Implemented, unverified | Repository count results are asserted; server/UI count-message source exists, but complete browser visibility is not independently demonstrated. |

## Current ICS import and course linkage (#19)

| ID | Criterion | Status | Evidence and limits |
| --- | --- | --- | --- |
| C01 | Local file parsing and URL/webcal path remain available | Automated | `calendar-source.test.ts`, `ics.test.ts`: local File fixture and mocked transport. No live Canvas server was contacted. |
| C02 | Destination/scheme/redirect/DNS policy and response limits | Automated | Fifty controlled network-policy cases, including shared deadline and IPv6 lookup callback; deployed routing/TLS remains unverified. |
| C03 | Five original parser defects corrected | Automated | Ordinary assertions for backslashes, TZID, INTERVAL, EXDATE and impossible dates; DST and host-zone regressions. |
| C04 | Processing limits cover exclusion lists, identities and recurrence work | Automated | Stage 3 negative fixtures reproduce prior gaps, then pass with bounds. Unsupported recurrence overrides and RDATE additions return actionable errors; action regression rejects RDATE before any persistence. |
| C05 | Sequential/concurrent reimport prevents duplicate events and assignment tasks | Automated | Real emulator creation/count assertions; stable identities and duplicate-input cases. |
| C06 | Reimport preserves completed state | Automated | Repository import/completion/reimport test. |
| C07 | Detect a clear course code and link new imported events/deadline tasks to an owned course | Automated | Inference tests plus real emulator association/level reload. Heuristic coverage is limited to supported labels. |
| C08 | Explicit fallback course for an unrecognized/ambiguous feed | Automated | Selector DOM test; emulator checks association and rejects a foreign course. Entire browser form submission remains unverified. |
| C09 | Quick Add selects imported/owned courses and uses their authoritative level | Automated | Mocked UI submission and emulator task creation; transaction test prevents course deletion from creating an orphan. |
| C10 | Retroactively migrate old unlinked imports or unconventional course labels | Outstanding / blocked | Preserved as a separate migration/confirmation decision; no silent backfill. |
| C11 | Actual upload-to-dashboard/Calendar refresh in a signed-in browser | Implemented, unverified | Wiring inspected, but browser/Make runtime unavailable. |

## Tasks and prioritization

| ID | Criterion | Status | Evidence and limits |
| --- | --- | --- | --- |
| T01 | Validate task fields, dates, scores and identities on the server | Automated | New action tests reject malformed values/unsupported fields before repository writes; `user-date.test.ts` checks civil dates and offsets. |
| T02 | Derive ownership from session and preserve course eligibility | Automated | Action mock asserts session ID; emulator foreign-course and deletion-race tests. |
| T03 | Priority formula produces expected finite scores | Automated | `scoring.test.ts` and course-level classification regressions. This proves creation-time math, not continuous reweighting of stored scores. |
| T04 | Completion synchronizes linked calendar/task state | Automated | Real emulator updates/reloads; foreign changes rejected. |
| T05 | General replanning preserves concurrent task completion and avoids ongoing/hard events | Automated | Controlled lost-update and fixed-event tests; query/write transaction. New real-emulator expiry/no-space cases verify obsolete starts are deleted and eligible tasks reopened, preserving completed/foreign work. |
| T06 | Live dashboard ranking, shortcut behavior and capacity visuals under a real student session | Implemented, unverified | Isolated DOM capacity regression passes; full browser behavior remains a gate. Automatic freshness policy for persisted scores is not certified by formula tests. |

## Exam planning (#2)

| ID | Original criterion / constraint | Status | Evidence and limits |
| --- | --- | --- | --- |
| E01 | Input modal accepts Exam Name, Date, Hours/Day (default 2), Topics | Partial | Fields, preview and approval have automated DOM coverage; implemented as expandable form, not the requested modal/Figma-verified design. |
| E02 | Discrete ten-day chronological breakdown with daily review goals | Automated | `workflow-planner.test.ts`: ten active days, requested duration, all up-to-twenty topics covered, malformed/near dates rejected. |
| E03 | Study focus blocks visually mapped into Calendar | Partial | Twelve persisted calendar records and upcoming list wiring exist; weekly/grid presentation and browser mapping are not verified. |
| E04 | Expandable micro-review check items on each block | Implemented, unverified | Goals persist/reload and expandable checkbox source exists; actual Calendar expansion/check interaction not independently demonstrated. Checkbox state is temporary. |
| E05 | Regeneration prompts before overwriting scheduled blocks | Automated | UI replacement warning/approval, duplicate-plan rejection, owner-scoped atomic replacement and invalidation of stale preview consent. |
| E06 | Final review reservation and two-hour default | Partial | Ten study days plus two final mock days/default duration pass. An exact hour-anchored “final 48 hours” contract needs an exam time; form accepts date only. |
| E07 | README kickoff exactly fourteen days before exam at 08:00 | Partial | Current first active day is minus twelve; clarify the README kickoff interpretation before claiming it complete. |

## Conflict-aware rescheduling and undo (#3)

| ID | Original criterion / constraint | Status | Evidence and limits |
| --- | --- | --- | --- |
| R01 | Detected overlap shows conflict alert and Auto-reschedule button | Automated | Calendar DOM tests cover explicitly flexible block overlap and task-allocated time; negative UI test omits movement controls for imported/legacy study-labelled commitments. |
| R02 | Dragging a calendar event triggers conflict resolution | Outstanding / blocked | No drag/drop interface. Detection coverage does not establish drag behavior. |
| R03 | Scan remainder of current Monday–Sunday week for a complete matching slot | Automated | Boundary/no-slot tests, saved timezone noon gate and emulator persistence. |
| R04 | Move to earliest viable opening without moving hard deadlines | Automated | Real emulator/pure planner tests: only explicitly flexible app-generated study blocks move. Imported study/review titles and legacy unmarked blocks stay fixed; task-allocated time and fixed commitments remain occupied. |
| R05 | Undo toast shows old and new time slots | Partial | Status message and Undo button exist; source returns before/after starts. A transient toast and full browser presentation are not established. |
| R06 | Owner-scoped single-use undo restores the original time | Automated | Emulator tests reject foreign/stale reuse and imported/forged-flexibility legacy Undo; preserve hard events. Undo intentionally can restore the original conflict. |
| R07 | No opening informs user and suggests split sessions | Automated | Pure helper's controlled rejection/message is asserted. Real browser notification remains unverified. |
| R08 | Before-noon constraint applies in conflict block timezone | Automated | Zone-specific and exact-cutoff tests; actual recording must respect the real clock. |

## Team allocation and teammate discovery (#4)

| ID | Original criterion / behavior | Status | Evidence and limits |
| --- | --- | --- | --- |
| D01 | Add/select collaborators by name or username | Partial | Exact new-account username and enrolled name lookup/adding pass in emulator; full UI search/selection and Figma behavior remain unverified. |
| D02 | Create/edit/decompose a master project into sub-deliverables | Automated | Repository tests create nested work, reload parent relation, and perform valid owner project/deliverable edits. Browser modal behavior remains separate. |
| D03 | Distinct assignee, description and deadline persist | Automated | Positive owner edit/reassignment/reload and foreign assignee rejection tests. |
| D04 | Visible flag for deadlines past 72-hour freeze | Implemented, unverified | UI source inspected; helper/repository boundary automated, visual feedback not independently demonstrated. |
| D05 | Assignee swimlanes/status cards | Implemented, unverified | UI source exists; repository status/assignee data passes. No actual board screenshot or browser interaction. |
| D06 | Equality at final deadline minus 72h accepted; +1ms rejected | Automated | Helper and real emulator transactions. Retains Issue development task's inclusive inequality. |
| D07 | Owner/member/assignee/outsider and project isolation | Automated | Allowed status/owner edit cases plus denied detail/member/status/foreign-parent/cycle cases. |
| D08 | Newly registered user discoverable before first team workspace visit | Automated | Synthetic canonical username/profile records, no prior directory record, exact discovery/add/load; complete browser signup-to-invite sequence not verified. |
| D09 | Allocation survives retained-database application restart | Outstanding / blocked | Repository reload is covered, actual application restart is not. |

## Advisor and local commands (#8)

| ID | Criterion / current boundary | Status | Evidence and limits |
| --- | --- | --- | --- |
| G01 | Validate submitted prompt/history, handle bounded replies and provider errors | Automated | SDK/action mocks; no real Google request. |
| G02 | Shared ten-request account budget under concurrency/window rollover | Automated | Independent Firestore clients and corrupt-state rejection; action store-failure test prevents provider access. Not a deployed multi-server HTTP/billing test. |
| G03 | Specific sensitive-data notice and Clear chat handling | Automated | Notice/payload/history DOM/SDK tests; cannot establish provider retention/deletion. |
| G04 | Private records and local results not attached to Gemini | Automated | Captured mocked payloads/context separation tests; no direct client secret reference found in static audit. |
| G05 | Local mutation requires approval; cancellation causes no save | Automated | Existing advisor interaction assertions retained; new exam preview consent regression added. |
| G06 | Live Gemini chatbot availability and arbitrary human-task execution | Partial | Advice-only provider adapter is mocked. Explicit local commands support bounded mutations; arbitrary model-generated execution is not implemented or claimed. |
| G07 | Server credential isolation in deployed build/provider policy | Outstanding / blocked | Source `server-only` and client scans pass; actual bundle, provider tier/retention and deployed environment not independently verified. |

No row is classified Manual. Review these limits before recording; see the
[reproducible five-person guide](demonstration-guide.md). Original criteria that
are partial/outstanding remain in the backlog rather than being auto-closed.
