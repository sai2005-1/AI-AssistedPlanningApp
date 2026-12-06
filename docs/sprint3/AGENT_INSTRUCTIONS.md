# Sprint 3 instructions for coding agents

Read root `AGENTS.md`, this file, `progress.json`, the relevant GitHub Issue,
and source at the **current HEAD** before editing. The December 4 baseline is
not a live status feed. Sprint 2 artifacts remain historical evidence, and
their proposed owners and architecture are not current Sprint 3 assignments.

## Authorized external-review follow-up

The latest user explicitly authorized targeted corrections to three findings at
published `c6d7655` and pushing only `sprint3/final-delivery`. Read
`external-review-report.md` and the current final results. S3-06/13/14/17/20 track
this Codex-assisted work; no human owner/approval is inferred. Source corrections
at `96ed820` supersede the earlier frozen-source note. Preserve historical Stage
1–4 evidence; no merge, deployment, force-push or unrelated branch modification.

## Stage 4 authorization and local handoff

The user explicitly authorized Stage 4 on `sprint3/final-delivery`, starting from
clean `0029a09`. Claimed local documentation/evidence scope is S3-04/14/15/16/17/18/20/21;
Codex is the AI assistant, human owners remain unassigned. See `final/README.md`
for the final package. Application source is frozen at `97c4968`; preserve all
historical evidence. Stage 4 ends after verified local documentation commits.
No remote mutations, push, main merge, deployment or submission are authorized.
Named presentation roles are proposed; do not infer authorship or human reviews.
The older Stage 3 authorization paragraph below is historical, superseded only
for the explicitly requested local Stage 4 documentation scope.

## Authorized scope and claiming work

Stage 1 is audit/planning only and stops before application implementation.
After the user requests Stage 2, claim an unassigned `S3-##` task with the team,
record your real identity, feature branch, Issue, exact file scope and blocker.
Do not claim another student's identity or contribution. Do not spawn agents
unless explicitly authorized. The five lanes are a proposal, not assignments.
Respect existing Issue #25's assignee if that stretch work is selected.

Stage 3 was explicitly requested and is now closed locally on
`sprint3/integration-and-verification`. Read `stage3-report.md`,
`stage3-review.md`, `acceptance-matrix.md` and `demonstration-guide.md` for the
latest source/evidence and incomplete acceptance. Existing S3-14/17/20 coordinate
review/reporting; S3-21 keeps delivery pending. Preserve before-fix logs and never
count automated boundary checks as a human/browser demonstration. No Stage 4,
remote push/main merge or deployment is authorized by that Stage 3 task.

Choose the highest priority task whose dependencies have reviewable acceptance
evidence. S3-04 confirms scope, dates, five owners and Issue/board links first.
S3-05, S3-07, S3-09 and S3-11 can then proceed in separate lanes. Split
tracker/board coordination from shared application-file editing.

## File ownership and integration

- Lane A owns URL-fetch security. Extract it from `actions.ts` into a focused
  module; do not refactor unrelated actions. Lane B owns `ics.ts` until S3-08
  merges; only then may A change parser work limits in S3-06.
- Lane B owns parser fixes, then Issue #19's course linkage. Coordinate any
  `app-data.ts` change with C's authorization tests and team work first.
- Lane C owns team repository/actions/UI and authorization integration tests.
- Lane D owns advisor quota/privacy; D and B must schedule sequential edits to
  `signal-app.tsx`, using small PRs to limit conflicts.
- Lane E coordinates integration and shared tracker/report updates. Each owner
  submits evidence for their own task; do not overwrite another owner's state.

Preserve Firebase Auth, Firestore ownership, deny-all client rules, and the
Figma-managed Payload configuration. Only Admins is registered in Payload now.
Retired collection source files do not establish active persistence. Load
required Payload/auth/data skills before corresponding changes; if unavailable,
report the limitation. Read installed Next.js guides before frontend code.
Do not edit managed Payload routes, generated types, platform secrets or
database architecture to bypass environment problems. Never print `.env.local`.

## Evidence and tracker protocol

1. Use a reviewable feature branch and PR. No direct push to main. Recheck HEAD,
   dirty/staged files and relevant Issue before every work session; preserve
   unrelated changes. Record source, mocked tests, emulator tests, manual tests
   and production evidence as distinct levels.
2. Implement only the claimed task and its acceptance criteria. Server-side
   validation, ownership and durable invariants remain authoritative. Use
   synthetic records and mock external services; never probe live infrastructure.
3. Run applicable tests plus relevant quality checks. Capture exact command,
   timestamp, exit code, tested commit, expected failures/skips, and limitations.
   A successful build alone does not prove authorization or production behavior.
4. Update only your task's implementation/verification state, evidence, Issue,
   PR and commit fields; append a factual `change_log` entry and update the date.
   Allowed implementation states: `not_started`, `partial`, `in_progress`,
   `blocked`, `implemented`, `verified`. Verification states: `not_run`, `failed`,
   `blocked`, `local_checks_passed_review_pending`, `passed`.
5. `implemented` means source exists but acceptance proof may be incomplete.
   `verified` requires every acceptance check, passing evidence, named owner,
   commit/PR, verified dependencies and teammate review. A blocker must identify
   the missing decision/access and next action. Do not use passing parser
   characterization/expected-failure tests as proof a defect is fixed.
6. Criterion verification requires all mapped tasks and criterion-specific
   evidence. `points_awarded` always remains `null`. Never manufacture a review,
   student contribution, screenshot, approval, test result, date or commit.
7. Maintain `burndown.csv` on actual observation dates only. Scope is the sum of
   Stage 2 task estimates; completed effort counts verified tasks only. Show
   scope/reestimate changes explicitly in `scope_change_hours` and notes.
   Do not alter initial history to make later progress look smoother. Keep the
   tracker and latest burndown observation synchronized in the same PR.
8. Run `node scripts/validate-sprint3-progress.mjs`, `pnpm lint`, and
   `git diff --check` after tracker/script changes. Commit relevant sanitized
   evidence with the task; logs use `.txt` because `*.log` is globally ignored.

Keep a **Verify production delivery** todo pending for frontend work until
root AGENTS requirements are met, including preview, production route table,
all generated public routes and applicable image checks. S3-21 records this
gate; environment limitations leave it blocked, not complete. Do not change
authenticated app pages to static snapshots to fabricate production proof.

Record AI tool, task/prompt purpose, actual generated artifacts and human review
accurately. Codex assistance does not establish Copilot Agent Mode or Figma MCP
use. Obtain the actual course AI policy and team confirmations before submission.
