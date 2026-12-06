# Signal Sprint 3 — Stage 3 completion report

Stage 3 closes locally on December 5, 2026, America/New_York. Started clean at
Stage 2 evidence commit `8ac3d9c`; current branch is
`sprint3/integration-and-verification`. Tested source is
`97c49687b8542b0fbf2fecb38a1a1dd97416caec`. Final commands ran December 6 at
01:19–01:20 UTC (December 5 locally). Closing changes after that source commit
are documentation/evidence only. No push, merge, deployment, publication or
Stage 4 activity occurred.

This is a fresh critical pass by Codex, which also assisted Stage 2, not an
independent human/team approval. Human review and operational acceptance remain
explicit gates. No student contribution, grade, manual demonstration or risk
acceptance is inferred from AI assistance or Git author metadata.

## 1. Review findings

[Full review and severity/evidence ledger](stage3-review.md) records ten confirmed
findings, nine assessed Medium and one Low pending human review. Stage 2 passing
tests did not establish the missing cases. Original GitHub criteria were reread
through the read-only connector and retained in the
[criteria snapshot](evidence/stage3/github-criteria.json).

The review covered logic, authorization, concurrent operations, limits, validation,
error handling, compatibility, test assertions and complexity. Controlled failing
runs are retained separately from corrected runs. No demonstrated authorization
bypass was found; malformed owner fields previously were discarded, not accepted
as ownership. Repository integrity races were reproduced between legitimate
operations, not by attacking production.

## 2. Confirmed defects corrected

| Finding | Result |
| --- | --- |
| V01: task allocations missing from focus collision search | Server transaction and Calendar alert now include scheduled task focus intervals. |
| V02: course deletion between eligibility read and task save | Eligibility/level read and creation are atomic; event creation rechecks its course in its transaction. |
| V03: replanning overwrote concurrent completion | Transactional read/plan/write preserves the completed outcome. |
| V04: EXDATE values bypassed global work budget | Every comma-separated exclusion consumes bounded processing work before timezone conversion. |
| V05: oversized recurring identity amplified work | Explicit 1,024-character UID rejection; no identity truncation/collision workaround. |
| V06: unsupported recurrence override silently misinterpreted | Actionable rejection instead of duplicate/moved occurrence misrepresentation. |
| V07: malformed action inputs/IDs and normalized impossible dates | Runtime allowlists/type/finite-number/ID checks; shared strict civil-date validation for tasks and teams. |
| V08: stale exam preview retained replacement consent | Editing fields clears preview and approval until a fresh preview is generated. |
| V09: topic lists omitted content or silently truncated | Up to twenty areas are distributed across ten days; longer lists are rejected. |
| V10: capacity UI counted fixed exam time as free | Occupied-event predicate now agrees with the scheduler. |

All ten have targeted automated regressions. Race tests use real local Firestore
with controlled read/commit interleaving and stored-outcome assertions. Tests
restore their instrumentation; production code received no test-only bypass.
No dependency, schema migration, Firebase rule weakening, Payload/auth rewrite,
platform-secret change or broad visual redesign was introduced.

## 3. Final automated verification

| Check | Stage 1 | Stage 2 | Stage 3 at 97c4968 |
| --- | --- | --- | --- |
| Ordinary passing tests | 220 | 324 | **368** |
| Expected failures | 5 | 0 | **0** |
| Normal-suite emulator skips | 3 | 13 | **19** |
| Separate Firebase emulator passes | 3 | 13 | **19** |
| Test files in normal invocation | 11 total | 20 total | 22 total; 18 pass / 4 emulator-only skip |
| Lint | Pass | Pass | Pass |
| Formatting check | Pass | Pass | Pass |
| Test isolation | Pass | Pass | Pass; 22 dedicated files |
| TypeScript, no incremental cache | Pass | Pass | Pass |
| Whitespace diff check | Pass | Pass | Pass |
| Sprint 3 tracker validator | Pass | Pass | Pass |
| Production build | Unestablished | Platform-blocked | **Exit 1 before compilation: missing Figma environment context** |

There are 387 distinct cases, 50 more than Stage 2: 44 additional ordinary tests
and six additional emulator cases. The 19 normal-suite skips are exactly the
cases that pass separately against the emulators, not unexecuted acceptance.
No expected-failure marker was added to hide defects. No coverage percentage or
production-readiness percentage was invented.

The final Firebase command used `CI=1 FIREBASE_PROJECT_ID=demo-signal pnpm test:firebase`
outside the sandbox only to permit localhost emulator ports. SDK metadata lookup
warnings were nonfatal; emulators exited normally and synthetic test records were
cleaned. No cloud student data, real calendar endpoint or paid Google call was used.

Evidence: [full local checks/build](evidence/stage3/19-final-checks.txt),
[final Firebase output](evidence/stage3/20-final-firebase.txt),
[machine-readable results](evidence/stage3/final-results.json).
The final documentation gate separately rechecks tracker, links, lint and whitespace.

## 4. Security verification and residual risk

[Stage 3 security review](stage3-review.md#security-regression-assessment) and its
[McCumber coverage](stage3-review.md#mccumbers-cube-implemented-control-coverage)
separate tested controls from deployment assumptions. The current analysis also
links these results from [security-analysis.md](security-analysis.md).

- Destination classification, per-hop scheme/credential/port policy, redirect
  behavior, DNS callback pinning and explicit address-family selection pass
  controlled mocks. Native certificate verification is retained. Actual deployed
  egress/routing/TLS remains unproven; this is not complete SSRF certification.
- Byte/time/output/property/recurrence limits pass; exclusions and identities are
  now bounded as well. OS resolver cancellation and maximum-size database import
  latency are not established. Multi-record imports can partially succeed; retries
  are idempotent, not an all-record atomic rollback guarantee.
- The five parser integrity defects remain corrected under DST/timezone/date and
  recurrence regressions. Full RFC recurrence overrides/custom VTIMEZONE support
  is not implemented; unsupported overrides now fail explicitly.
- Owner/project/role isolation and both signed-in and anonymous client denials
  pass in local emulators. Mocked session negatives are distinct from real browser
  auth, cloud revocation and deployed IAM/rules verification. No bypass is claimed.
- Independent Firestore clients prove shared quota concurrency, rollover and
  account separation; corrupted active state and action store failure fail closed.
  This is not a whole-project billing cap or deployed multi-server HTTP test.
  Provider quotas, clock assumptions, account creation, TTL and data policy need
  operator decisions.
- Sensitive-data notice, allowlisted prompt/history, local-only mutation approval
  and clear-history separation remain intact. Static client/server credential
  boundaries pass, but no successful build means no independent client-bundle
  inspection. Provider availability, tier, retention and legal policy are unknown.

No residual risk was accepted on anyone's behalf. All decisions requiring people
remain unassigned/pending, including the appropriate deployment index and egress
policy. Existing Firebase app data and Figma-managed Payload Admins are preserved.

## 5. User-story acceptance

The [criterion-level acceptance matrix](acceptance-matrix.md) covers all nine
requested areas and the actual original #1/#5, #2, #3, #4, #8 and #19 criteria.
It uses all five requested categories. **Zero rows are Manual.** Automated status
is explicitly scoped to SDK/repository/pure-function or mocked UI boundaries.

Notable incomplete acceptance remains:

- Original syllabus editable preview table, correction/deletion and incomplete-date
  row warnings; closed Issue history does not prove them.
- Requested exam modal, weekly calendar/grid mapping and drag interaction; the
  implementation uses an expandable form and upcoming list.
- Full transient undo toast presentation and durable micro-review checkbox state.
- Exact exam-time-anchored final 48 hours and README day-minus-fourteen kickoff
  interpretation; date-only configuration currently generates ten study days and
  two mock days starting at minus twelve.
- Complete browser signup/workspace/navigation, import/refresh, team visuals and
  retained-database application restart.
- Legacy course-association migration, unconventional course labels and full
  directory prefix coverage before enrollment. Exact username fallback is tested.
- Continuous freshness/reweighting of persisted scores is not certified merely by
  passing creation-time scoring mathematics.

The matrix and backlog keep these distinctions; no broad original story was
closed through source inspection alone.

## 6. Demonstration readiness

[Five-person guide](demonstration-guide.md) supplies setup/preflight, synthetic
accounts without passwords, generated local fixtures, step-by-step actions,
expected visible outcomes, troubleshooting and two separate proposed sequences:

| Recording | Required duration | Proposed sequence | Participation |
| --- | --- | --- | --- |
| Product | 5–10 minutes | 8:30 | Five unassigned slots, each operating/explaining a feature |
| Team process / dynamic presentation | 7–10 minutes | 8:45 | Five unassigned slots with evidence navigation, questions and real reflection |

The [fixture generator](../../scripts/generate-sprint3-demo.mjs) was exercised with
both eligible and blocked synthetic clocks, generating four local files and five
unassigned persona slots. It contacts no backend and marks manual demonstration
as not run. It does not fabricate students, credentials, screenshots or videos.

**Product recording is not operationally ready until the runtime preflight passes.**
Browser setup still reports no browser, localhost refuses connection inside and
outside the sandbox, and Figma CLI is absent. Build fails before compilation;
[observations](evidence/stage3/18-preview-observations.txt) are retained. No server
was started with dummy platform values. No deployed route table, screenshot,
manual walkthrough or recording is claimed. Do not substitute test footage for a
successful product demo. Final five-person assignments require team confirmation.

## 7. Rubric evidence versus grades

All `points_awarded` fields remain **null**. Weights are possible rubric points,
not earned or predicted grades. Automated verification is not a teammate review,
contribution record, Project board update or instructor decision.

| Criterion | Weight | Current evidence | Still needed |
| --- | ---: | --- | --- |
| R01: application-specific concerns | 6 | Supported S01–S06 findings and Stage 3 reproductions | Human review |
| R02: McCumber's Cube | 6 | Goals/states/control-strategy coverage tied to implemented controls | Team acceptance of analysis |
| R03: consequences/severity | 4 | Severity/effects/limits per finding | Human residual-risk decisions |
| R04: mitigation priorities | 4 | Tested corrections and prioritized residual backlog | Operator/deployment review |
| R05: user-story functionality | 20 | Automated functional evidence and criterion-level matrix | Missing criteria and real demonstration |
| R06: quality/integration/testing | 15 | Full local checks and adversarial race/security regressions | Human independent signoff and runtime checks |
| R07: individual contributions | 5 | AI assistance and real local commit provenance recorded | Five confirmed human substantive contributions/reviews; not fabricated |
| R08: backlog/Issues/Project board | 10 | Updated local backlog; read-only original criteria snapshot | Actual authorized board/Issue synchronization |
| R09: burndown | 5 | Two real dates with unchanged 68h remaining; [chart](burndown-stage3.svg) derives from CSV | Approved estimates/dates and later real observations; no invented trend |
| R10: remaining-work management | 5 | Risk-based corrections and explicit incomplete acceptance | Human owners/capacity/decisions |
| R11: progress/evidence | 8 | Before/after logs, acceptance matrix, report and guide | Actual screenshots/recordings/submission packaging |
| R12: engineering decisions | 7 | Transaction/bounds/approval decisions, failures and environmental limits | Team review of tradeoffs and policy |
| R13: reflection/next steps | 5 | AI-labelled process observations and concrete remaining gates | Real team reflection and course policy confirmation |
| Total possible | **100** | Evidence coverage only | **No grade awarded** |

The burndown has an actual December 5 observation: 68 estimated core hours,
zero human-verified completed hours, 68 remaining. The flat line is honest about
acceptance status; it does not mean no code was written. Added scope remains
unestimated, and no approved full-sprint timeline or ideal line was invented.

## 8. Files, commits and blockers

- `97c4968` — verified corrections, regression tests, critical review/reproduction
  evidence and synthetic fixture generator. [Exact changed-file manifest](evidence/stage3/implementation-files.txt).
- A closing documentation/evidence commit follows; its identifier is in `git log`
  and the final chat report. It changes no tested application source.
  [Closing documentation manifest](evidence/stage3/closing-documentation-files.txt).
- Principal source changes: `app-data.ts`, `focus-rescheduler.ts`, `ics.ts`,
  `workflow-planner.ts`, new `user-date.ts`, frontend task/team actions, exam form
  and Calendar/Time views. Associated tests cover previously missing behavior.
- Documentation includes this report, review, acceptance matrix, five-person guide,
  tracker/backlog/security updates, factual burndown/chart and final logs/manifest.
- No managed Payload source, generated type, lockfile/dependency, production secret,
  Firebase rule or Sprint 2 historical artifact was modified in Stage 3.

Blockers: connected Make lifecycle/browser/CLI, complete runtime/build proof,
human review, actual provider policy, deployed index/IAM/egress confirmation,
team assignments/capacity/dates, contribution/board evidence, missing story
criteria and real recordings. The required Payload framework skill remains
unavailable; Payload was untouched. Installed Next.js guidance was used for the
small frontend corrections. No alternate backend or secret workaround was added.

## 9. Remaining actions before final submission

1. Have humans review the corrections, reproduce the retained regressions and
   confirm the acceptance/risk matrix. Do not treat Codex as an independent human
   reviewer or label AI-authored work as five students' contributions.
2. Restore approved Make runtime and browser access; verify full student flows,
   real UI behavior and retained-data application restart using synthetic records.
   Obtain required production-route evidence only under a separately authorized
   workflow; no deployment is performed here.
3. Confirm operational index/rules/IAM/egress, quota/retention/provider handling
   and data policies. Keep unknowns visible until actual evidence exists.
4. Decide scope/ownership for original syllabus, modal/grid/drag, legacy migration,
   priority freshness and exam timing gaps. Estimate additions before treating the
   original 68h core CSV as a full forecast.
5. Confirm five actual participants and meaningful contributions; rehearse and
   record the separate 5–10 and 7–10 minute videos. Collect real review, reflection,
   board and contribution evidence through an authorized later workflow.
6. Check the course AI-use policy, required submission format and rubric evidence.
   Human/instructor acceptance and grades remain unassigned. Re-run checks after
   any subsequent code change and preserve historical evidence.

Stage 3 stops here at local review/verification/documentation. No Stage 4, remote
push, main merge or deployment is initiated.
