# Proposed GitHub synchronization — authorization required

## Execution result — December 8

[PR #29](https://github.com/sai2005-1/AI-AssistedPlanningApp/pull/29) was merged into `main` with history preserved at [`16bdc825`](https://github.com/sai2005-1/AI-AssistedPlanningApp/commit/16bdc8259eeb23b81103a28d8980ae7ceb9708a4). GitHub Issues #2, #3, #4, #9, #18, #19 and #25 were updated and #30–36 created; all 14 were re-read as open with the current evidence. [Signal — Sprint 3](https://github.com/users/robertsjulian/projects/1) was created on December 8, 2026, at 8:46:10 PM EST, according to the user's Codex CLI verification. It contains 14 unique open items with recorded priorities/statuses. The board is private; formal repository linking was rejected because the owners differ. Its overview links the repository and its items reference repository issues. The board is a late-sprint snapshot, not evidence of historical board maintenance. The private board was not independently accessible to this connector.

The proposal-to-Issue mapping and verified current statuses are in [closeout.md](closeout.md). All draft text and pre-write hashes below are historical; do not replay them.

**Historical proposal baseline; no Issue/Project modifications executed.**
Current branch publication and PR #29 are documented in the
[December 8 integration handoff](integration-handoff.md). Existing issue/body
hashes below are historical and must be refreshed before any authorized write. The [read-only snapshot](../evidence/stage4/github-snapshot.json)
was observed at 2026-12-06 01:45 UTC (December 5 local). Repository:
[sai2005-1/AI-AssistedPlanningApp](https://github.com/sai2005-1/AI-AssistedPlanningApp).
There are nine open issues in the retrieved repository issue list. `has_projects`
is enabled, but the actual board URL, item/field IDs and statuses are **unverified**:
no Project tools were exposed and the local `gh` CLI is unavailable.

## Existing issue updates requested

These are append-only acceptance/evidence proposals for nonempty bodies, new
body content for empty ones. Preserve original text, titles, state and assignees.
All checkboxes remain unchecked until the stated evidence is recorded. The
[structured operation plan](github-sync-plan.json) records each target's observed
body hash and update timestamp to avoid overwriting intervening team changes.

| Exact target | Priority | Requested description / acceptance criteria | Proposed status | Ownership |
| --- | --- | --- | --- | --- |
| [#2](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/2) | P2 | [Body draft](github-drafts/issue-2.md) | Keep open; human/manual acceptance pending | Unassigned; confirm |
| [#3](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/3) | P2 | [Body draft](github-drafts/issue-3.md) | Keep open; human/manual acceptance pending | Unassigned; confirm |
| [#4](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/4) | P2 | [Body draft](github-drafts/issue-4.md) | Keep open; human/manual acceptance pending | Unassigned; confirm |
| [#19](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/19) | P1 | [Body draft](github-drafts/issue-19.md) | Keep open; human/manual acceptance pending | Unassigned; confirm |
| [#9](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/9) | P3 | [Body draft](github-drafts/issue-9.md) | Keep open; human/manual acceptance pending | Unassigned; confirm |
| [#18](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/18) | P3 | [Body draft](github-drafts/issue-18.md) | Keep open; human/manual acceptance pending | Unassigned; confirm |
| [#25](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/25) | P3 | [Body draft](github-drafts/issue-25.md) | Keep open; human/manual acceptance pending | Preserve `MichealNotAfton` |

#2/#3/#4 have material original-criteria gaps. #19 has strong automated coverage
but its complete UI flow is unverified. #9/#18/#25 need actual scope/design and
browser acceptance; source presence is insufficient. No immediate closure is
requested. A later close requires evidence, human acceptance and separate approval.

## New issue proposals — no fabricated GitHub numbers

| Local proposal ID | Priority | Exact proposed body/title | Dependencies / tracker references |
| --- | --- | --- | --- |
| NEW-S3-CALENDAR | P1 | [Calendar deployment policy and resource assurance](github-drafts/new-s3-calendar.md) | S3-05/07/21 |
| NEW-S3-PARSER | P2 | [Supported calendar semantics and legacy link decisions](github-drafts/new-s3-parser.md) | S3-06/07/12; NEW-S3-CALENDAR |
| NEW-S3-AI-POLICY | P1 | [Gemini privacy, quota and operator configuration decisions](github-drafts/new-s3-ai-policy.md) | S3-10/11/21 |
| NEW-S3-DELIVERY | P1 | [Synthetic browser acceptance and approved Make delivery assurance](github-drafts/new-s3-delivery.md) | S3-14/21; NEW-S3-CALENDAR; NEW-S3-AI-POLICY |
| NEW-S3-CONTRIBUTIONS | P1 | [Verify five genuine Sprint 3 contributions and GitHub identities](github-drafts/new-s3-contributions.md) | S3-04/15/20 |
| NEW-S3-SYLLABUS | P2 | [Original syllabus review-table acceptance gaps](github-drafts/new-s3-syllabus.md) | Original closed #1/#5; S3-12/13/21 |
| NEW-S3-PACKAGE | P1 | [Team reflection, approved board synchronization and final recordings](github-drafts/new-s3-package.md) | S3-04/16/17/18/20; NEW-S3-CONTRIBUTIONS; NEW-S3-DELIVERY |

P1 means a release/evidence/policy gate, not that every underlying implementation
is absent. P2 covers remaining functionality/compatibility decisions. P3 is
scoped usability work after critical acceptance. Priority stays in the body:
there are no verified `P1` or `security` labels, so do not pretend to apply them.
Existing available labels include `bug`, `documentation` and `enhancement`.
All new human owners remain unassigned; named recording roles are not lane claims.

## Historical items to preserve

Do not modify closed #1/#5/#6/#7 (syllabus/import history), #8 (advisor), #10
(authentication), #15 (Firebase) or #23 (theme) simply to make current tracking
look complete. NEW-S3-SYLLABUS documents unmet original #1/#5 criteria.
Open [#26](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/26)
is a **Sprint 2** contribution audit, assigned `robertsjulian`; leave it unchanged.
Open [#27](https://github.com/sai2005-1/AI-AssistedPlanningApp/issues/27)
is historical testing narrative, not a current manual run; leave it unchanged.
Do not map `MichealNotAfton`, `Mythical84` or another handle to a person by inference.

## Project-board synchronization request

1. A human supplies/confirms the actual Project URL, accessible owner, current
   item IDs, status/iteration/priority fields and allowed values. No values or
   columns are assumed from `has_projects=true`.
2. After authorization, map these exact existing issues and approved newly created
   follow-ups to that board; record newly assigned issue numbers rather than
   guessing them. Proposed semantic states: **awaiting acceptance** for local
   implementation, **blocked by environment/policy** for delivery, **outstanding**
   for missing functionality/evidence. Map them only to real confirmed field values.
3. Confirm human owners, sprint dates/capacity, dependencies and prospective scope
   estimates. Preserve existing assignees, especially #25. Do not backdate moves.
4. Re-fetch issue bodies/state/assignees and board fields immediately before any
   approved edit. Reconcile changes with the team; retain original acceptance text.
5. Execute only the individually authorized issue/body/label/board operations,
   then capture actual resulting URLs/timestamps/snapshot. No closure without
   completed criteria and human acceptance; no board progress inferred from commits.

Local source/evidence is unpushed. Publishing a branch, opening a PR, merging or
deploying is a **separate authorization decision**. Do not place nonexistent
remote commit links in issue bodies. Current draft paths identify local evidence
until approved publication makes real links available.
