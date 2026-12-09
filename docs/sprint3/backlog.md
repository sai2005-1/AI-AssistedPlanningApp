# Sprint 3 backlog

## Current status — December 8

Sprint 3 is merged into main through [PR #29](https://github.com/sai2005-1/AI-AssistedPlanningApp/pull/29). Seven existing Issues were updated and seven follow-ups created. The [Project board](https://github.com/users/robertsjulian/projects/1) consolidates the 14 open items at closeout.

| Priority | Status | Issues |
| --- | --- | --- |
| P1 | Awaiting acceptance | #19 |
| P1 | Blocked | #30, #32, #33 |
| P1 | Outstanding | #34, #36 |
| P2 | Awaiting acceptance | #2, #3, #4 |
| P2 | Outstanding | #31, #35 |
| P3 | Outstanding | #9, #18, #25 |

See [closeout evidence](final/closeout.md) for Issue links, assignments and board access limitations. Implementation and acceptance are tracked separately: passing tests and the visual smoke test do not close original user stories. The [tracker](progress.json) preserves all 21 tasks and their evidence; the [burndown](final/burndown.svg) preserves the two recorded observations.

The following sections are historical planning and implementation checkpoints. Their earlier remote status, estimates and proposed actions describe the state at the time.

---

# Current targeted-review disposition

All three external-review hypotheses at published `c6d7655` reproduced and were
corrected locally at `96ed820`; [evidence and limits](external-review-report.md).
S3-06/13/14/17/20 retain human review pending. Current results: 376 ordinary / 23
emulator passes, no expected failures. Imported and legacy unmarked study events
stay fixed; new app exam blocks explicitly opt into movement. RDATE remains
unsupported and rejects before saving; expanded-event export is the workaround.
No migration, imported-event flexibility UI or recurrence expansion is added.
Manual/production/Make assurance, original design gaps and team/submission evidence
remain open. Existing human assignments and prior burndown observations unchanged.

---

# Stage 4 — current remaining work and proposed synchronization

The [final prioritized sync plan](final/github-sync-plan.md) and fourteen exact
body drafts cover existing #2/#3/#4/#9/#18/#19/#25 and seven new follow-up proposals.
No issues were changed or created. Historical #26/#27 and closed Sprint 2 issues
remain untouched. Actual Project URL/field/status mapping is still unavailable.

P1 gates: human review and approved Make/browser delivery (S3-14/17/21), deployment
and provider policy assurance (S3-05/09/11), real five-person contribution evidence,
team ownership/dates/capacity and board confirmation (S3-04/15), actual manual
checks/videos/reflections and personal submission (S3-18/20). P2 functional gaps:
original syllabus preview table, exam design/timing, drag/drop/toast, legacy
associations and directory policy. P3 usability follow-ups remain scoped and
unverified. Dependencies and acceptance criteria are in the proposed issue bodies.

The user supplied the roster Julian/Sai/Tyler/Chris/Cos; GitHub identity mapping,
implementation lane ownership and recording roles require team confirmation.
[Named recording scripts](final/README.md#recordings--scripts-prepared-videos-not-recorded)
are proposals, not contribution credit. The [final chart](final/burndown.svg)
uses the same two actual CSV observations; same-day packaging creates no new
burndown row and no verified completion credit. Core estimate remains 68h;
additional scope unestimated. No tasks are promoted to verified by documentation.
Historical checkpoints follow unchanged.

---

# Sprint 3 backlog and Stage 2 sequence

## Stage 3 current close checkpoint

Ten confirmed review defects were corrected locally at `97c4968`; final checks:
368 ordinary passes / zero expected failures / 19 emulator passes. Read the
[review](stage3-review.md), [acceptance matrix](acceptance-matrix.md) and
[completion report](stage3-report.md). No original story is auto-closed from source
presence, and no task is marked verified without the required human evidence.

| Priority / area | Remaining action | Human owner/status |
| --- | --- | --- |
| P1 delivery, S3-21 | Restore approved Make/browser context; build/runtime/authenticated flows, retained-data restart and required route evidence | Unassigned; blocked; no deployment authorized |
| P1 review, S3-14/17 | Human review of transaction, destination, parser and approval corrections; decide residual risks | Unassigned; local evidence exists |
| P1 operators, S3-05/09/11/12 | Confirm egress/TLS/IAM/rules/index and provider quota/retention/TTL policy | Unassigned; deployment-dependent assumptions retained |
| P1 team, S3-04/15/18/20 | Five confirmed contributions/reviews, real reflection, actual board/Issue and submission evidence | Unassigned; no fabricated activity |
| P2 original import story #1/#5 | Editable syllabus review table, row correction/deletion, incomplete-date warnings and date interpretation acceptance | Outstanding; closed Issue history is not proof |
| P2 #2/#3/#4/#19 | Modal/grid/drag/toast/Figma/browser acceptance; exam kickoff/exact-48h interpretation; legacy linkage and discovery limits | Partial; use matrix rather than broad completion claims |
| P2 recordings, S3-20 | Rehearse and record separate 5–10 and 7–10 minute videos with five confirmed members | Guide prepared; zero recordings/manual demonstrations |
| P2 estimates, S3-16 | Confirm dates/capacity and estimate extra scope; record later observations only | Two actual CSV observations; 68h core remaining; zero human-verified hours |

The [recording guide](demonstration-guide.md) and local-only fixture generator do
not establish that blocked product flows work in a browser. Proposed A–E slots
are not teammate assignments. The flat [chart](burndown-stage3.svg) is derived
from actual dates; additional work remains unestimated. Stage 3 has ended locally;
no Stage 4, push, main merge, publishing or deployment is initiated. Earlier
planning/Stage 2 snapshots below remain historical.



## Stage 2 close checkpoint

The explicitly authorized local work is committed through `91c79fb`. See the
[completion report](stage2-report.md) for code, limitations and demonstration steps.
No item is verified without human review and the required acceptance evidence.
The original proposal below remains historical; this table is the current checkpoint.

| Tasks | Current disposition | Next action / human owner |
| --- | --- | --- |
| S3-05–08 | Implemented and locally passing | Review socket policy/parser subset and prove deployment behavior; human owner unassigned |
| S3-09 | Expanded authorization/rule coverage passes | Human review and deployed IAM/rule verification; unassigned |
| S3-10 / #4 | Partial; allocation tests and new-account exact-username discovery implemented | Browser/Figma and retained-database restart demonstration; unassigned |
| S3-11 | Shared Firestore quota implemented/tested | Confirm operational/provider budgets and optional TTL; unassigned |
| S3-12 | UI/payload checks pass; policy incomplete | Confirm actual provider tier/data handling; unassigned |
| S3-13 / #19 | Detection/confirmation/Quick Add implemented; local tests pass | Review heuristics and preserve legacy association migration as separate work; unassigned |
| S3-19 / #2 | Configured topic/timezone exam preview and approved replacement implemented | Browser/Figma/grid acceptance and durable review-check decision; unassigned |
| S3-19 / #3 | Partial; conflict move/noon/week/undo implemented | Browser/drag acceptance and retained-data demo; unassigned |
| S3-14/17/20 | Local verification and technical report available | Human integration/risk/rubric review and actual PR/board evidence; unassigned |
| S3-21 | Blocked; Verify production delivery pending | Connected Make runtime/browser/CLI; never substitute a dummy environment |
| S3-04/15/16/18 | Team coordination/contribution/reflection evidence outstanding | Confirm five owners, dates/capacity, estimates and policy; record real observations only |

Additional #2/#3 work was explicitly requested by the user and is recorded under
S3-19; its effort is unestimated. The original 68-hour CSV describes estimated
core scope only, with zero human-verified completions and one actual observation.
Do not invent a trend or count pending-review work as verified hours. Nothing was
pushed, deployed, or synchronized to a remote board. Keep SSRF egress assurance,
provider policy, legacy data association and incomplete story acceptance open.



December 4, 2026 planning proposal at `9dba86d`. The JSON tracker is the
actionable task/evidence index; GitHub remains the authority for remote work.
No implementation task has been completed in this stage. All five lane owners
are **unassigned**, and 68 hours are provisional estimates awaiting capacity.
No sprint start/end date was supplied. Do not treat the audit date as an
approved sprint kickoff or manufacture a submission deadline.

## Five separable work lanes

| Lane | Focus | Task sequence | Estimated hours | Main ownership boundary |
| --- | --- | --- | --- | --- |
| A | URL import security and bounds | S3-05 → S3-06 | 10 | Fetch module/actions; parser handoff after B finishes S3-08 |
| B | Calendar correctness and course linkage | S3-07 → S3-08 → S3-13 | 17 | Parser first, then data/UI with C/D coordination |
| C | Authorization and Team Deliverables | S3-09 → S3-10 | 12 | Team repo/actions/UI and emulator authorization tests |
| D | Advisor budget and privacy | S3-11 → S3-12 | 8 | Advisor action/shared quota/UI; coordinate `signal-app.tsx` with B |
| E | Sprint coordination and integration | S3-04/15/16/19 → S3-14/21 → S3-17/18/20 | 21 | Shared reports/tracker, code review, integration and production evidence |

These lanes allow five distinct substantive contributions without a database or
authentication rewrite. E's larger estimate spans the sprint; redistribute
review/demo tasks when actual team capacity is known. Named members proposed
in Sprint 2 (Sai, Julian, Cos, Chris, Tyler) are historical proposals, not
confirmed Sprint 3 identities or assignments. #25's existing GitHub assignee
must be respected if the team chooses that work.

## Recommended order after Stage 2 is explicitly requested

1. **S3-04 kickoff**: confirm five owners, capacity, sprint dates and core scope;
   obtain Project board access; create/link Sprint 3 Issues with task acceptance
   criteria. Claim tasks and branch before editing. Begin S3-15 contribution
   evidence and S3-16 actual burndown observations immediately.
2. **First implementation wave**: A fixes S01 URL enforcement (S3-05); B fixes
   timezone/invalid dates (S3-07), then recurrence/escapes (S3-08); C adds the
   ownership/team role matrix (S3-09); D adds shared advisor budgeting (S3-11).
   These tasks have separate primary files and highest security/test value.
3. **Finish existing stories**: C proves and repairs observed Team Deliverables
   acceptance gaps (S3-10); D improves existing Gemini privacy notice (S3-12);
   A adds streaming/global work bounds after B hands off parser (S3-06); B
   completes import-to-course linkage and Quick Add association (#19, S3-13).
   Keep sequential PRs for `ics.ts` and schedule nonoverlapping `signal-app.tsx`
   edits. B's data-layer changes follow C's ownership tests.
4. **Integrate and demonstrate**: run all regression/quality/emulator checks at
   reviewed HEAD (S3-14), then authenticated/Make production delivery (S3-21).
   Capture before/after behavior using synthetic records and actual screenshots.
   A blocked platform gate must remain visibly blocked.
5. **Close evidence honestly**: record engineering decisions/residual risks
   (S3-17), obtain real team reflection (S3-18), reconcile contribution and
   burndown evidence, and assemble rubric-linked submission (S3-20). Review
   remaining tasks at kickoff and integration checkpoints (S3-19).

## Existing story traceability and scope control

| Issue | Current evidence | Sprint 3 treatment |
| --- | --- | --- |
| [#4 Team Deliverables](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/4) | Open; source for collaborators/hierarchy/deadlines/lanes, but no team repository emulator suite | Core S3-09/10; use the actual Issue acceptance criteria |
| [#19 imported courses + Quick Add](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/19) | Open; manual course CRUD and task selection exist; automatic imported course linkage not established | Core S3-13; no duplicate persistence architecture |
| [#5 import](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/5) | Closed; five parser defects persist despite closed issue status | S3-05/06/07/08 need new Sprint 3 follow-up Issues linked to this history |
| [#8 advisor](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/8) | Closed; integration and mock coverage exist | S3-11/12 are hardening improvements, not a newly invented chatbot |
| [#2 exam plan](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/2) | Open; deterministic generator lacks demonstrated full topic/micro-review contract | Defer broader rewrite; add acceptance work only after core scope and capacity review |
| [#3 rescheduler](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/3) | Open; existing replanner does not prove noon gate, collision trigger, current-week boundary or undo | Defer full rescheduler contract to a separately estimated task |
| [#18 modals](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/18), [#25 close controls](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/25), [#9 UI](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/9) | Open; #25 has an assignee | Stretch only after security/parser/core acceptance; no unsolicited redesign |
| [#26 contributions](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/26), [#27 testing report](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/27) | Historical Sprint 2 evidence and gaps | Link as history; collect new Sprint 3 evidence under S3-15/20 |

Do not count expected-failure tests, closed Issues, old demos or existing source
as newly completed Sprint 3 functionality. Core scope prioritizes safe calendar
import, correct deadlines, real team acceptance and advisor hardening. Avoid
adding a new backend, migrating Firebase accounts, reviving retired Payload
collections or implementing an unrelated feature merely to inflate progress.

## Backlog and board synchronization

Local backlog infrastructure is prepared; remote synchronization is **pending**.
The available connector supports Issues/PRs but no Projects operations; `gh` is
absent and the public Projects URL could not be read. The audit made no remote
writes. S3-04 must obtain the actual board URL/access, create focused follow-up
Issues, retain existing assignees, and record the real board field values.
Suggested workflow to map to those actual fields: ready → in progress → review
→ verified, with blockers visible and linked to dependencies. Suggested values
are not claims about current columns.

Each new Issue should carry the tracker ID, user outcome, file scope, acceptance
criteria, dependencies, priority, estimate and claimed owner. Link its PR and
tested commit after implementation. Never auto-close the broad original story
until all its acceptance criteria have evidence.

## Burndown rules and grading coverage

[burndown.csv](burndown.csv) begins with one December 4 observation: proposed
scope 68h, verified completed 0h, remaining 68h. It is an initial baseline,
not a downward trend or proof of a working sprint cadence. Append real dates
and scope changes as described in the agent instructions; S3-16 generates a
chart once progress observations exist. No future dates or ideal line were
invented without a team-approved sprint duration.

| Rubric category | Criteria | Possible points | Primary tasks |
| --- | --- | --- | --- |
| Security analysis | R01–R04: 6/6/4/4 | 20 | S3-02, mitigations S3-05/06/09/11/12, disposition S3-17 |
| Implementation progress | R05–R07: 20/15/5 | 40 | S3-05–14, S3-15, S3-20/21 |
| Sprint management | R08–R10: 10/5/5 | 20 | S3-03/04, S3-16/18/19/20 |
| Sprint documentation | R11–R13: 8/7/5 | 20 | S3-01/02/03, S3-10/14/15/17/18/20/21 |

The exact bidirectional mapping and per-task acceptance checks are in
`progress.json`. Coverage totals 100; demonstrated completion is not implied.

## Outstanding decisions and limitations

- Confirm sprint dates, team capacity, five owners/identities and core scope.
- Supply actual GitHub Project URL/access and approve Issue/board updates.
- Confirm applicable Gemini provider tier/data handling and operational quota
  policy; choose the shared-limit implementation during S3-11 design review.
- Resolve #4's “precede” wording versus current inclusive `<= freeze` rule
  before intentionally changing deadline semantics. Preserve existing meaning
  unless the team decides otherwise.
- Obtain the required Payload skill before Payload work and connected Make
  runtime for production evidence; never request platform-owned secrets.
- Confirm course submission format and AI-assistance policy. Human reflection,
  independent contributions, teammate reviews and final rubric acceptance are
  not supplied by an AI-drafted plan.

Stage 1 completion review must validate tracker structure and inspect all new
documentation for consistency. Leave Stage 1 task states partial until the
planning artifacts are reviewed and committed; this avoids inventing acceptance
or contribution evidence. Stop after Stage 1.
