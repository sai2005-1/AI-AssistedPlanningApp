# Signal — Sprint 3 final report

## December 8 closeout — current status

[PR #29](https://github.com/sai2005-1/AI-AssistedPlanningApp/pull/29) was merged into `main` with history preserved at [`16bdc825`](https://github.com/sai2005-1/AI-AssistedPlanningApp/commit/16bdc8259eeb23b81103a28d8980ae7ceb9708a4). GitHub Issues #2, #3, #4, #9, #18, #19 and #25 were updated and #30–36 created; all 14 were re-read as open with the current evidence. [Signal — Sprint 3](https://github.com/users/robertsjulian/projects/1) was created on December 8, 2026, at 8:46:10 PM EST, according to the user's Codex CLI verification. It contains 14 unique open items with recorded priorities/statuses. The board is private; formal repository linking was rejected because the owners differ. Its overview links the repository and its items reference repository issues. The board is a late-sprint snapshot, not evidence of historical board maintenance. The private board was not independently accessible to this connector.

Recorded verification remains 376 ordinary passes, zero expected failures and 23 separate emulator passes at source `96ed820`; Julian reported successful local boot, authenticated access and visual inspection, not individual functional acceptance. Retained-database restart, production/Make assurance, original acceptance gaps, human review, five-person contribution evidence, team reflections and recording links remain unresolved or unconfirmed. No additional verified hours, rubric points, deployment or coursework submission are claimed.

See [submission page](SUBMISSION.md) and [closeout evidence](closeout.md). Earlier checkpoint statements below describe the state at the time, not current authorization or remote status.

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

Prepared December 5, 2026. Local delivery branch: `sprint3/final-delivery`.
This report consolidates Stages 1–4 against baseline `9dba86d`. Stage 3 closed at `0029a09`; Stage 4 ended at `c6d7655`.
A user-authorized external-review follow-up corrected three reproduced integrity
defects at `96ed820`; [full findings](../external-review-report.md) retain before/after evidence. **The local package is assembled; submission,
manual acceptance and production assurance remain pending.**

## Project and sprint objectives

Signal helps students organize courses, deadlines, study time and collaborative
deliverables. Its existing Next.js/React interface uses Firebase Auth and
Firestore for student accounts and application records. Figma-managed Payload
remains the separate Admin control plane. Sprint 3 preserved this architecture
and visual identity while improving calendar safety, schedule correctness,
account isolation and the four main workflow stories.

Stage 1 established an audit and planning baseline. Stage 2 implemented calendar,
authorization and workflow improvements. Stage 3 critically tested the changes,
reproduced defects and corrected them. Stage 4 consolidates evidence, compares it
with the rubric, and prepares proposed GitHub updates and recording scripts.
These are local engineering checkpoints, not a claim of four team-approved
iterations or historical GitHub board activity.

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
**No criterion has been certified by a current manual demonstration.**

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

Independent review found integration defects that broad passing counts had missed.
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

The authoritative [tracker](../progress.json) contains 21 work items and 13 rubric
criteria. No task is marked fully verified without required human review, and all
awarded-point fields remain null. The [burndown](burndown.svg) plots only the two
recorded observations: 68 estimated core hours remaining on December 4 and 5,
with zero human-verified completion credit. These are provisional scope estimates,
not actual hours spent. Additional exam/rescheduling scope remains unestimated;
sprint dates and capacity are not team-confirmed. The flat chart honestly exposes
the verification gate instead of manufacturing an ideal trend.

The [historical synchronization plan](github-sync-plan.md) recorded nine open issues before closeout. [PR #29](https://github.com/sai2005-1/AI-AssistedPlanningApp/pull/29) was merged into `main` with history preserved at [`16bdc825`](https://github.com/sai2005-1/AI-AssistedPlanningApp/commit/16bdc8259eeb23b81103a28d8980ae7ceb9708a4). GitHub Issues #2, #3, #4, #9, #18, #19 and #25 were updated and #30–36 created; all 14 were re-read as open with the current evidence. [Signal — Sprint 3](https://github.com/users/robertsjulian/projects/1) was created on December 8, 2026, at 8:46:10 PM EST, according to the user's Codex CLI verification. It contains 14 unique open items with recorded priorities/statuses. The board is private; formal repository linking was rejected because the owners differ. Its overview links the repository and its items reference repository issues. The board is a late-sprint snapshot, not evidence of historical board maintenance. The private board was not independently accessible to this connector.

Closed Sprint 2 issues and historical evidence remain preserved. Existing assignments were retained; no item was marked Done without acceptance. See [closeout evidence](closeout.md) for the status/priority mapping.

The supplied roster is Julian, Sai, Tyler, Chris and Cos. Proposed speaking roles
are distinct from contribution evidence. All nine pre-Stage-4 local Sprint 3
commits carry author metadata `robertsjulian`; that is not evidence of five
contributors or a confirmed mapping of GitHub accounts to students. Each member
must supply real meaningful work and traceable commits/reviews under course rules.
The [contribution worksheet](contribution-evidence.md) leaves missing fields open.

## Reflection, next steps and AI attribution

The engineering lesson from the evidence is that meaningful integration tests
must model races and boundaries, not merely count passing functions. Explicit
acceptance gaps prevented closed issues and source presence from being mistaken
for delivered user experiences. Bounded feature scope and existing transactions
kept corrections reviewable, while unavailable platform access limited end-to-end
assurance. These are AI-assisted engineering observations, **not invented team
retrospective statements**. Each student must add their own actual reflection.

Next priorities are human review, restored approved runtime context, synthetic
manual acceptance, original-criteria decisions, five-person contribution evidence
and both recordings. The [personal checklist](julian-checklist.md) and
[submission index](README.md) identify the remaining actions. Remote merge and Issue/Project synchronization are recorded above. Deployment and coursework submission remain separate actions. ChatGPT assisted the authorized merge, Issue synchronization and closeout documentation; Codex assisted the board creation and verification reported by Julian. Review and understand all AI-assisted work.

OpenAI Codex assisted the audit, implementation, test generation/execution,
critical review, synthetic fixtures, evidence consolidation and script drafting
in response to the staged user requests. This report and scripts are AI-assisted
drafts requiring student verification and adaptation. The same assistant helped
Stages 2 and 3; human independent review is still missing. No Copilot Agent Mode,
Figma MCP use, manual demo, teammate authorship or instructor approval is inferred.
The full course AI policy has not been provided and must be checked before use.
