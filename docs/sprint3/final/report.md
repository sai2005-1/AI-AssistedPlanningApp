# Signal — Sprint 3 final report

**ITSC 3155 · Fall 2026 · December 8, 2026**

Sprint 3 was integrated into `main` through [PR #29](https://github.com/sai2005-1/AI-AssistedPlanningApp/pull/29) on December 8. The final recorded test run passed 376 ordinary tests and 23 separate Firebase emulator tests, with no expected failures. Julian successfully accessed the authenticated local application and visually inspected its features. Detailed functional browser acceptance and production verification remain open.

## Project and sprint objectives

Signal helps students organize courses, deadlines, study time and collaborative
deliverables. Its existing Next.js/React interface uses Firebase Auth and
Firestore for student accounts and application records. Figma-managed Payload
remains the separate Admin control plane. Sprint 3 preserved this architecture
and visual identity while improving calendar safety, schedule correctness,
account isolation and the four main workflow stories.

Stage 1 established an audit and planning baseline. Stage 2 implemented calendar,
authorization and workflow improvements. Stage 3 critically tested the changes,
reproduced defects and corrected them. Stage 4 consolidated the evidence, prepared recording scripts and organized outstanding work. A subsequent review corrected three further defects at `96ed820` before integration. These stages describe engineering checkpoints, not separate team-approved sprint iterations.

## Implementation progress

| Story or area | Demonstrable automated progress | Remaining acceptance |
| --- | --- | --- |
| Calendar import and courses, Issue #19 | Supported ICS files and mocked URL feeds; course detection and explicit fallback; course-linked Quick Add; concurrent duplicate prevention; completed tasks preserved on reimport | Real signed-in browser upload/refresh; unusual course labels and legacy unlinked records need confirmation |
| Exam planning, Issue #2 | Configurable name/date/hours/topics; ten study days plus two mock-review days; saved review goals; preview and fresh approval before replacement | Form instead of original modal; list instead of weekly grid; actual expansion interaction; clarify day−14 kickoff versus day−12 first study block and exact final 48-hour interpretation |
| Conflict rescheduling, Issue #3 | Detect overlaps including allocated task time; earliest same-week slot; fixed deadlines unchanged; local-noon gate; owner-scoped single-use undo | Actual browser behavior; original drag/drop and transient undo toast remain incomplete |
| Team allocation, Issue #4 | Persistent projects/subtasks; eligible-member assignment; owner/member/outsider checks; deadline at or before final deadline minus 72 hours | Full two-account presentation, design acceptance, legacy profile directory enrollment |
| Authentication, tasks and advisor | Session rejection paths; cross-account isolation; strict input/date validation; creation-time priority math; shared Gemini quota; explicit local-command approval | Browser signup/login/logout and retained-data app restart; deployed configuration; actual provider behavior and score freshness policy |

The original syllabus stories (#1/#5) also require an editable pre-save table,
row deletion and incomplete-date warnings. Current import functionality does
not fulfill those requirements merely because the old issues are closed. The
[62-row acceptance matrix](../acceptance-matrix.md) records 37 automated,
7 implemented but unverified, 10 partial and 8 outstanding/blocked criteria.
The local visual smoke test did not establish individual functional acceptance.

## Security and McCumber's Cube

The [current security analysis](security-analysis.md) evaluates six concerns:
calendar destination enforcement, imported data integrity, shared AI quota,
privacy disclosure, authorization and resource exhaustion. For example, an
untrusted calendar crosses a transmission boundary, is processed as untrusted
input and becomes stored deadlines. Protecting its confidentiality requires
safe destinations; integrity requires strict date/recurrence handling; availability
requires bounded network and parser work. Technology alone does not establish
operator policy or student understanding. The analysis maps all nine goal/state
pairs to technology, practices and education, covering the Cube's 27 intersections.

Implemented controls bind calendar connections to validated addresses and repeat
policy on redirects, preserve TLS hostname identity, reject forbidden address
families and protocols, and limit streaming and parser work. Regression tests
correct all five original expected failures: escaped backslashes, TZID, recurrence
INTERVAL, EXDATE and impossible dates. Atomic Firestore transactions enforce
shared per-account advisor admission and repository relationship invariants.
Existing deny-all public client rules and explicit user approval remain intact.
No authorization bypass was demonstrated; expanded tests increase assurance.

Residual risk remains material. Mock networking does not certify deployed routing,
TLS or egress policy; HTTP imports remain supported. The OS resolver cannot itself
be cancelled. Calendar support is a bounded subset, with unsupported recurrence
overrides rejected. Provider retention, project spending controls, cloud IAM,
index availability and platform resource limits need operator decisions. There is
no claim of complete SSRF prevention, production penetration testing or provider
privacy certification.

## Technical challenges and engineering decisions

An additional AI-assisted review found integration defects that broad passing counts had missed.
A focus block could overlap time already allocated to a task; a course could be
deleted between validation and task creation; general replanning could overwrite
a concurrent completion. Shared schedule inputs and transaction-bound checks
corrected these cases. Parser review found exclusion-list work outside a budget,
oversized UID amplification and silently unsupported recurrence overrides. Limits
now apply before costly work, and unsupported cases produce actionable errors.
Exam edits now invalidate stale preview/overwrite consent, and up to twenty topics
are distributed without silently dropping them. Full failing-before/passing-after
evidence is in the [Stage 3 findings](../stage3-review.md).

The sprint used existing dependencies and Firebase transactions rather than a new
queue, cache or database. Feed identities support idempotent retry; imports may
partially persist before a later record fails, so atomic whole-feed import is not
claimed. The parser deliberately rejects unsupported semantics instead of guessing.
Secrets remain server-side; local advisor commands preview changes and require
approval. No unrelated Sprint 2 history, managed Payload routes or platform
bootstrap configuration was rewritten.

The subsequent external review identified three further Medium integrity defects:
replanning retained obsolete starts when tasks no longer fitted; an imported
“review” title implicitly authorized movement; and RDATE additions were silently
lost. All three reproduced before correction. Replanning now removes obsolete
allocations in the transaction; only explicitly flexible generated study blocks
can move; RDATE feeds reject before saving. Imports and unmarked legacy records
stay fixed. New negative tests and the retained positive ownership/Undo cases
verify those boundaries without adding new features or claiming a manual pass.

## Testing methodology and results

Controlled unit/DOM tests cover parsing, dates, input allowlists, previews and
planner boundaries. Mock transport tests exercise DNS answers, redirect chains,
pinned lookup and streaming failures without probing real hosts. Local Auth and
Firestore emulators test persistence, transactions, concurrent duplicate imports,
independent quota clients, account boundaries, team roles and direct client-rule
denials. Tests use synthetic records and do not contact a real Gemini endpoint.

| Checkpoint | Ordinary passes | Expected failures | Emulator passes |
| --- | ---: | ---: | ---: |
| Stage 1 | 220 | 5 | 3 |
| Stage 2 | 324 | 0 | 13 |
| Stage 3 | 368 | 0 | 19 |
| Stage 4 rerun | 368 | 0 | 19 |
| External-review corrections | 376 | 0 | 23 |

Stored Stage 1 evidence separates 220 ordinary passes from five expected
failures; expected-failure successes are not counted as corrected behavior. Current normal tests skip the 23 emulator-only tests, which pass in their
separate run. Lint, formatting, isolation, TypeScript, whitespace and tracker
validation pass. The [verification record](verification.md) links actual outputs
and their limits. The production build stops before compilation because the
Figma environment ID is unavailable in this shell. Make production-route and
browser checks remain blocked; no dummy secrets or replacement backend were used.

## Sprint management and contributions

The [tracker](../progress.json) contains 21 work items with linked evidence and acceptance criteria. The [burndown](burndown.svg) plots only the two
recorded observations: 68 estimated core hours remaining on December 4 and 5,
with zero human-verified completion credit. These are provisional scope estimates,
not actual hours spent. Additional exam/rescheduling scope remains unestimated;
sprint dates and capacity are not team-confirmed. The flat chart reflects the remaining verification work.

Seven existing Issues were updated and seven follow-up Issues were created. The [Project board](https://github.com/users/robertsjulian/projects/1) was created on December 8 and contains 14 open, prioritized items. Its overview references the repository, although GitHub did not permit formal linking across owners. The board is private and records the outstanding work at closeout, not historical sprint activity. The [closeout record](closeout.md) lists the status and priority of each item. Existing assignments and Sprint 2 history were retained.

The team consists of Julian, Sai, Tyler, Chris and Cos. The inspected pre-Stage-4 commit log lists `robertsjulian` as author of all nine commits. Individual Sprint 3 contributions from all five members have not been established; the [contribution record](contribution-evidence.md) distinguishes commit evidence from presentation roles.

## Reflection, next steps and AI attribution

The most important engineering lesson was that integration testing must exercise concurrency, authorization and data boundaries rather than rely on passing unit tests alone. Additional review exposed scheduling and relationship-integrity problems that the earlier test suite had missed. Using the existing Firebase transactions and limiting the scope of corrections made those changes easier to validate.

The next priorities are individual browser acceptance, independent review of the security controls, and verification in the approved Make environment. Remaining design and compatibility gaps are documented in the acceptance matrix and Project board. These observations summarize the engineering work; individual team reflections remain unconfirmed.

Codex assisted the audit, implementation, test generation and execution, security review, fixtures, documentation and recording preparation. ChatGPT assisted subsequent source review, integration, Issue synchronization and documentation reconciliation. Codex also assisted Project board administration. The same AI-assisted workflow contributed to implementation and review; independent human code review has not been recorded.
